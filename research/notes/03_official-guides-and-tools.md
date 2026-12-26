# 03 公式の手引きと、門に使える道具

調査日: 2026-12-26（URL の確認日はすべて同日）。担当: 調査 3

- 読み方: 「推測」と付けた文は、文書の記述を組み合わせたこちらの判断。付けていない文は、挙げた出典に書いてある
- 確かめた範囲: 文書とリポジトリを読んだだけで、道具は動かしていない（`claude plugin eval --help` の表示を除く）。「文書に見つからない」は、読んだ範囲に無かったという意味で、できないという意味ではない
- pit-crew は、タグ `v1.0.0`（commit `848c5006a`）を読んだ
- 出典の記号（[CC-1] など）は末尾の「出典」に対応する

## 結論

1. **あり・なしの比較と 3 試行は、公式の道具でもうできる。** `claude plugin eval` は、既定で「あり 3 回、なし 3 回」を隔離した環境で回し、差を出す [CC-2]。
2. **合否は「あり」の点だけで決まり、差（Δ）は終了コードを変えない** [CC-2]。この作りは、pit-crew の門（なしは比較だけに使い、合否に入れない）と同じ向きである。どちらも「合格＝効果あり」にはならない。
3. **公式の道具だけでは埋まらない部品がある。** 自作の採点コード（文書が「無い」と明記）、台本を採点器だけに流す対照、「規則は 3/3、振る舞いは 2/3」の線、検証役の分離。後ろの 3 つは、専用の機能が文書に見つからない。
4. **Anthropic の手引きは「手順を採点するな」とは言っていない。** 退けているのは、決まった道具の列を順番どおりに確かめる採点。成果の採点を勧める文にも「多くの場合」という限定がある [AN-1]。
5. **pit-crew も手順だけを採点してはいない。** 合格は「準拠 ∧ 害なし」。違いは、主な量を準拠に置いたことにある。
6. **下調べへの補足**: Thoughtworks の Radar が名前を挙げる PluginEval は、`claude plugin eval` とは別物（第三者の OSS）である。

## 1. Claude Code の公式文書

### 1.1 スキルの文書が勧めること [CC-1]

節「Evaluate and iterate on a skill」。

- 分けて測るものは 2 つ。使ってほしい依頼でスキルが呼ばれるか。呼ばれたとき、出力が期待どおりか
- どちらも、あり・なしの比較で確かめる。現実的な依頼をいくつか集め、毎回新しいセッションで、ありとなしを走らせる。スキルを書いたときの文脈が残ると、指示の抜けが隠れるため
- なしの作り方: 個人・プロジェクトのスキルは `skillOverrides` で `"off"`。プラグインのスキルは `claude plugin eval`
- 自動化の道具は 2 つ。プラグインなら `claude plugin eval`、会話の中で 1 つのスキルを直すなら skill-creator。ケースの形式に互換は無い

### 1.2 `claude plugin eval` [CC-2]

必要な版は Claude Code v2.1.269 以上。git を入れている場合は 2.31 以上。手元の CLI は v2.1.358 で、`--help` の内容は文書と合っていた [CC-3]。

| 項目 | 文書の記述 |
| --- | --- |
| 対象 | manifest のあるプラグイン、または skills-directory プラグイン |
| ケース | `evals/<ケース>/` に `prompt.md` と `graders/*.md`。採点器が 1 つも無いケースは読み込みに失敗する |
| ケースの作成 | `claude plugin eval init` が聞き取りをし、呼ばれるべき依頼と呼ばれるべきでない依頼、採点器を提案する |
| あり・なし | プラグインが見つかれば、既定で両方を走らせる。`--ablation none` で片方だけ |
| 試行数 | 既定は 3（片方あたり）。ケースごとに 1〜50 |
| 点の付け方 | 試行の点 = 通った採点器の割合（重みつき）。ケースの点 = 試行の平均 |
| 採点器 | 6 種類。`regex`・`tool_used`・`tool_order`・`file_exists` はモデルを呼ばない。`llm`・`baseline` は判定用のモデルを呼ぶ |
| 自作の採点コード | 無い（"There are no custom-code graders."） |
| `llm` の判定 | 3 票のうち 2 票以上で合格 |
| しきい | `--threshold`。既定は 1.0。ありの点が下回るケースが 1 つでもあれば終了コード 1 |
| Δ | 報告はするが、終了コードは変えない |
| CI | `--json`・`--trust-plugin`・`--model`・`--judge-model`・`--max-cost-usd` を使う。0 = 合格、1 = 不合格、2 = 途中まで（費用の上限か、認証の拒否） |
| 費用 | 実際のモデル呼び出しで、契約の利用枠か API の請求に入る。目安は、ケース × 試行 × 2 回の実行と、`llm`・`baseline` の採点器 1 つにつき 1 試行あたり短い判定 3 回。表示額は定価での見積もり |
| 1 試行の上限 | 既定は 10 ターン・300 秒。最大は 200 ターン・3,600 秒 |
| 基盤の失敗 | API のエラーで終わった試行は、採点せずに 0 点。終了コードも 0 以外になる（採点しない扱いは v2.1.299 から） |

**隔離**

- 試行ごとに、一時的なホーム・作業ディレクトリ・設定を作る。個人の設定、`CLAUDE.md`、ほかのプラグイン、メモリは読み込まれない
- 作業ディレクトリの `.claude/` と `CLAUDE.md` も読み込まれない。準備の台本（`scaffold_script`）が書いたものでも同じ
- ケースの定義（依頼文と採点器）は、試されるエージェントから見えない
- Bash を許可すると、全コマンドが OS の砂場で動く。**Windows ネイティブには砂場が無いので、Bash を使うケースは WSL2 で回す**
- プラグイン自身のフックや本物の MCP サーバーは、砂場の外で動く。文書は、合格がプラグインの安全を示すものではないとも書く

**門を作る人が見落としやすい点**

- 「スキルが呼ばれたか」（`tool_used: Skill`）は、両方を走らせると点に入らず、目印として出るだけ。なしでは必ず落ち、差が水増しされるため
- 「呼ばれてはいけない」を点に入れるには、`arm: both` と `min: 0`・`max: 0` を付ける
- `--ablation none` ではこの除外が無くなる。同じケースでも、点の絶対値が変わりうる
- Δ が 0 に近く、スキルも呼ばれていないなら、まず説明文（description）を疑う。スキルは呼ばれているのに Δ が負なら、先に判定用のモデルを疑う
- 文書は、成果に 1 つ、手順に 1 つの採点器を付けるよう勧める。**公式の道具の文書も、手順の採点を併用している**

**規則（`CLAUDE.md`）は、この道具ではそのまま試せない。** 読み込まれないと文書が明記している。`append_system_prompt` に規則の文面を入れる手は考えられるが、届き方が本番と変わり、あり・なしの差にもならない見込み（推測。未確認）。

### 1.3 pit-crew が門に使わなかった理由

pit-crew は、初期の設計では `claude plugin eval` を一次の実行基盤にしていた。その後、砂場の中で `.git` に書けず、commit や PR で成果を戻す契約を確かめられないと分かり、門を docker（Harbor）に決めた（`docs/kit-guide.md`「測れなかったこと」の 3、`docs/planning/48-evaluated-release-plan.md` §8）。

これは pit-crew が 2026-11 に観測したこと。`plugin-evals` と砂場の公式文書には、`.git` への書き込みを禁じる記述が見つからなかった。いまの版でも同じかは未確認。

### 1.4 skill-creator

[CC-1] と、プラグインの SKILL.md [SC-1]、解説 [SC-2]、発表 [SC-3] から。

- ケースごとにサブエージェントを立て、ありとなしを同時に始める。既存のスキルを直すときの「なし」は、直す前の版
- 合格率・時間・トークンを `benchmark.json` にまとめる。どちらが新しい版かを伏せた A/B 比較もできる
- 説明文の調整では、問いを 60% と 40% に分け、各問いを 3 回試す
- 最初は 2〜3 ケースで始める [SC-2]
- **あり・なしの両方でいつも通る検査は、外すか取り替える** [SC-2]。スキルの価値を示さないため

最後の点は、改善のための助言である。必ず守る規則の検査は、なしで満点でも門に残す意味がある（推測）。「効果を見る表」と「守られているかを見る表」は、分けて考えるとよい。

発表は、スキルを 2 種類に分けている [SC-3]。

| 種類 | 例 | 評価で確かめること |
| --- | --- | --- |
| 能力を足すスキル | 文書の作成 | モデルが進歩して、要らなくなっていないか |
| 自分たちの進め方を書いたスキル | 決まった基準での NDA の確認 | 実際の進め方に忠実か |

Agent Skills の作り方の文書は、長い説明を書く前に評価を作り、3 つの場面から始めることを勧める [SC-4]。

## 2. Anthropic「Demystifying evals for AI agents」[AN-1]

2026-01-09 公開。

### 2.1 用語

| 原語 | 意味 | 本ガイドの部品 |
| --- | --- | --- |
| task | 入力と成功の条件を決めた 1 つのテスト | 場面 |
| trial | task への 1 回の挑戦 | 試行 |
| grader | 出来の一面に点を付ける仕組み | 採点 |
| transcript | 1 試行の全記録（道具の呼び出しや途中の結果を含む） | 記録 |
| outcome | 試行が終わったときの環境の状態。「予約しました」という発言ではなく、予約が実在するか | 成果 |
| evaluation harness | 評価を端から端まで回す基盤 | 門の仕組み |
| agent harness | モデルをエージェントとして動かす仕組み | 本ガイドの「スキルと規則」より広い |

「ハーネス」は、この記事の中だけでも 2 つの意味で使われる。

### 2.2 勧めていること

| 論点 | 内容 | 節 |
| --- | --- | --- |
| 最初の件数 | 実際の失敗から取った単純な課題 20〜50 件。初期は変更の効果が大きいので、少ない件数で足りる | Step 0 |
| 良い課題 | 専門家 2 人が、別々に見ても同じ合否になる。採点する内容は、依頼文から分かる | Step 2 |
| 参照解 | 全部の採点器を通る既知の答えを作る。課題が解けることと、採点器の設定が正しいことを示せる | Step 2 |
| 合格率 0% | 多く試して 0% なら、多くは課題の壊れ。能力不足と決めない | Step 2 |
| 両方向 | すべき場面と、すべきでない場面の両方を試す | Step 3 |
| 隔離 | 毎回まっさらな環境から始める。前の試行の git 履歴を読んで有利になった例がある | Step 4 |
| 採点器の選び方 | できる限り決定的な採点。必要な所だけモデル。人は確認に | Step 5 |
| 部分点 | 複数の要素がある課題では、途中までの出来も表す | Step 5 |
| モデルの採点 | 人の専門家と突き合わせる。「分からない」と答える逃げ道を与える | Step 5 |
| 記録を読む | 記録を読まないと、採点器が正しく働いているか分からない | Step 6 |
| 飽和 | 100% の評価は後退を見つけられるが、改善の手がかりにはならない | Step 7 |

件数の目安は出典ごとに違う。単位と目的が違うので、並べるときは混ぜない。

| 出典 | 目安 |
| --- | --- |
| [AN-1] | エージェントの評価を始めるとき、20〜50 件 |
| [SC-2] | スキルの最初の 1 周、2〜3 件 |
| [SC-4] | スキルを書く前、3 場面 |
| [OA-1] | 1 つのスキルに、依頼文 10〜20 件 |
| [TW-2] | チームの基準となる仕事、20〜30 件 |

「表 3 行・場面 1 つ・対照 3 本」と同じ勧めは、どれにも無い。この案は、本ガイドの提案のままにする。

### 2.3 手順と成果の採点

引用（1 か所だけ）: "it's often better to grade what the agent produced, not the path it took."（Step 5）

正確な条件は次のとおり。

- 退けているのは、決まった道具の呼び出しを決まった順で確かめる採点。設計者が思いつかなかった正しいやり方を落とし、もろくなるため
- 成果の採点は「多くの場合」によい、という限定つき
- 同じ記事は、成果のテストを揃えた後に記録も採点すると役立つことが多い、とも書く。例には、必須の道具の呼び出しも入っている（説明用の例だと断っている）

### 2.4 pass@k と pass^k

- pass@k: k 回のうち、少なくとも 1 回成功する確率。1 回当たればよい道具に向く
- pass^k: k 回すべて成功する確率。毎回の安定が要るものに向く。1 回の成功率が 75% なら、3 回とも成功するのは約 42%

門への当てはめ（こちらの計算。各試行が独立で、成功率が同じと仮定）。

| 1 回の成功率 | 3/3 で合格 | 2/3 以上で合格 |
| --- | --- | --- |
| 75% | 42.2% | 84.4% |
| 80% | 51.2% | 89.6% |
| 90% | 72.9% | 97.2% |
| 95% | 85.7% | 99.3% |

「規則は 3/3」は pass^3 の考え方にあたる。「振る舞いは 2/3 以上」は、pass@3 とも pass^3 とも違う。

## 3. ほかの提供元と業界の見方

### 3.1 OpenAI

**スキルの評価の記事**（2026-01-22 [OA-1]）

- スキルを書く前に、成功の条件を決める。観点は、成果・手順・書き方・効率の 4 つ。必ず通すべき検査に絞る
- 手順の観点には、スキルを呼んだか、意図した道具と手順に従ったかが入る
- 依頼文は 10〜20 件。呼ばれてはいけない例を、少なくとも 1 件入れる
- まず、記録（JSONL）に対する決定的な検査。次に、書き方などを決まった形の回答で採点させる
- 手で直した点は、テストの候補にする
- 読んだ範囲に、スキルなしとの比較の勧めは見つからなかった

**エージェントの評価の文書** [OA-2]: 最後の返答と、重要な途中の行為の両方に検査を置き、変更の前後で走らせる。

**評価の作り方の文書** [OA-3]: 自動の採点を人の評価で校正し、変更のたびに評価を回す。

**注意**: OpenAI の Evals の API と画面は、2026-11-30 に終了した。公式の移行先は promptfoo [OA-4][OA-5]。古い記事の「OpenAI Evals を使う」という案内は、もう使えない。

### 3.2 Thoughtworks Technology Radar Vol. 35 [TW-1]

- 「Harness quality evaluation」は、2026-11-04 公開、位置は Assess（調べる価値がある段階）。「採用を勧める」とは書かない
- 対象は、スキル、プラグイン、AGENTS.md、決定的なガードレール。効くのは、実際に働いている場合だけだとする
- 決定的でない部分には PluginEval、決定的なガードレールにはテスト駆動のテスト群を使う。夜間や CI で定期的に回すことを勧める

**PluginEval は wshobson/agents の OSS で、Anthropic の `claude plugin eval` ではない。** リンク先の文書によると、静的な検査・モデルの判定・シミュレーションの 3 層で、後ろの 2 層は実験的、人の評価での検証はまだ。プラグイン単位の点は静的な検査だけから出る。静的な検査はスキルを動かさないので、役に立つかは分からない、とも書いている [TW-3]。

関連記事は、実際の仕事から取った 20〜30 件をハーネスと一緒に版管理し、意味のある変更のたびに回すことを勧める [TW-2]。

## 4. OSS の道具

候補の 3 つは、そのまま採れる。どれも保守が続いている。版と更新日は GitHub API で確認した。

| | Harbor | Inspect AI | promptfoo |
| --- | --- | --- | --- |
| 最新版 | v0.31.0（2026-12-21） | 0.3.298（2026-12-16） | 0.128.0（2026-12-13） |
| 最後の push | 2026-12-25 | 2026-12-25 | 2026-12-26 |
| ライセンス | Apache-2.0 | MIT | MIT |
| 主体 | harbor-framework | 英国 AISI（UKGovernmentBEIS） | OpenAI の一部になった [OA-6][PF-1] |
| 向く仕事 | コンテナの中でエージェントに作業をさせ、終わりの状態を採点する | Python で評価を組み、集計や採点し直しを細かく決める | 設定ファイルで、版や条件の違いを並べて比べる |
| 隔離 | 試行ごとに隔離した環境。Docker のほかクラウドも選べる [HB-1] | Docker を内蔵。k8s などは追加 [IN-1] | `copy_working_dir` で毎回新しい写し。ただし砂場ではないと明記 [PF-3] |
| 繰り返し | `-k`（設定名は `n_samples`）。既定 1 [HB-2] | `epochs`。まとめ方に `pass_at_k`・`pass_k_k`・`at_least_k` がある [IN-2] | `--repeat` [PF-2][PF-4] |
| 採点 | `tests/test.sh` が点を書く。中身は自由 [HB-3] | 組み込みと自作 [IN-3]。砂場の中も見られる [IN-1] | JavaScript・Python・モデル・手順（道具の列、呼び出しの引数）・`skill-used` [PF-5] |
| スキルの渡し方 | `--skill` [HB-4] | 別パッケージ `inspect_swe` の `claude_code(skills=...)` [IN-4] | `setting_sources` か `plugins` [PF-6] |
| 採点し直し | `harbor job regrade`。検証用の環境を分けた課題が対象 [HB-5] | `inspect score` [IN-5] | 保存した出力を渡せる（`--model-outputs`） [PF-4] |

**Harbor の補足**

- 参照解を流す `oracle` と、何もしない `nop` のエージェントがある [HB-6][HB-7]。通るはずの台本と、何もしない台本の対照に、そのまま使える
- 参照解は、環境変数で複数を切り替えられる [HB-7]。落ちるはずの台本も同じ仕組みで流せる見込み（推測）
- ロックファイルに、スキルの SHA-256、git の commit、課題の digest、Harbor の版を残す [HB-4][HB-8]
- 自動の再試行は既定で 0 回 [HB-2]。集計は既定で平均、点の欠けは 0 [HB-9]
- `harbor analyze` は、採点のすり抜けと、課題のあいまいさを、別のエージェントに点検させる [HB-10]
- 小さい版の更新にも、互換を壊す変更が入りうる [HB-11]。版を固定して使う。pit-crew の調査記録にある版は 0.25.0

**Inspect AI の補足**

- `at_least_2` と `pass_k_3` があり、「2/3 以上」と「3/3」を設定で書き分けやすい [IN-2]。`pass_k_3` は確率の推定なので、3 試行での値の読み方は、使う前に確かめる（未確認）
- `inspect_swe` の `claude_code()` は、想定外の異常終了を既定で 3 回まで再試行する [IN-4]。「再試行をしない」門では、設定を変える
- 記録の書き換えを見つける機能は、実験的な段階。守るのは各試行の出来事と試行の集まりで、集計値などは対象外 [IN-6]

**promptfoo の補足**

- スキルの版を比べる公式の手引きがあり、モデル・ファイル・権限を揃え、`SKILL.md` だけを替える [PF-2]。スキルを置かない条件を足せば、あり・なしにも使える見込み（推測）
- 終了コードは、失敗があるか、合格率がしきいを下回ると 100 [PF-4]。しきいは全体の合格率で、行ごとの線ではない
- 比べる相手のモデルの提供元が主体である点は、利用者が知っておくとよい。MIT のままで、OSS を続けると公表している [PF-1]

## 5. 門の部品 × 道具

○ = 文書にある。△ = 組み合わせや条件つき。× = できないと文書にある。? = 読んだ範囲の文書に見つからない。

| 部品 | `claude plugin eval` | Harbor | Inspect AI | promptfoo |
| --- | --- | --- | --- | --- |
| 契約ケースの表 | △ ケースと採点器で書く。必須・禁止・出どころの列は無い | △ 課題ごとに書く。表の形は無い | △ データセットに列を足して書く（推測） | △ `tests` に並べる。`not-` で禁止を書ける |
| 場面 | ○ 準備の台本、MCP の代役。× `CLAUDE.md` は読み込まれない | ○ コンテナで自由に作る | ○ 課題ごとの砂場 | ○ フォルダを用意する。`CLAUDE.md` も読める |
| 対照（台本を採点器に流す） | ? | ○ `oracle`・`nop`。△ 落ちるはずの台本 | △ 自作の solver で台本を流す（推測） | △ 保存した出力か、自作の台本を流す |
| 採点 | ○ 6 種類。× 自作のコード | ○ 自由 | ○ 自由 | ○ 自由 |
| あり・なしの比較 | ○ 既定で両方と Δ | △ `--skill` の有無で 2 回回す（推測）。差の集計は ? | △ 条件を 2 つ作る（推測） | △ 条件を 2 つ並べる |
| 試行 | ○ 既定 3 | ○ 既定 1 | ○ `epochs` | ○ `--repeat` |
| 判定（行ごとに 3/3 と 2/3） | △ しきいはケースの平均点。JSON を自分で読む | △ 集計を自作する | ○ まとめ方を選ぶか自作。CI の終了コードは ? | △ 全体の合格率。行ごとは自作 |
| 検証役 | ? 役を分ける機能 | △ 検証環境の分離と `harbor analyze`。人や役の分離ではない | △ 記録を読む scanner | △ エージェントによる採点。役の分離ではない |
| 記録の固定 | △ 結果の JSON に設定・採点器・CLI の版。材料の digest は ? | ○ ロックファイル | △ git の版とパッケージの版 [IN-7]。改変の検出は実験的 | △ 結果の書き出し。材料の digest は ? |

**表の読み方**

- どの道具も「検証役の分離」はしない。検証の環境を分けることと、採点器を書いていない役が記録を読むことは別。後者は運用で決める
- 「合格の線を先に固定し、材料が変わったら全数を回し直す」という決まりを丸ごと強制する道具は、読んだ範囲に無かった

**`claude plugin eval` で「3/3」と「2/3」を書くとき**（推測。動かしていない）

- しきい 1.0 は、全試行で、点に入る全採点器が通ることを求める。「規則 3/3」はこれで書ける
- 「2/3 以上」を 0.66 と書くと、途中まで通った試行の平均でも届きうる。採点器を 1 つにするか、JSON で試行ごとに数える
- 1 回の実行に、しきいは 1 つ。規則と振る舞いをタグで分け、別々に回す

## 6. 公式の道具で足りる場合、自作が要る場合

ここは、上の事実からの判断（推測）。

**`claude plugin eval` で始めてよい**: 次がすべて当てはまるとき

- 試すものがプラグインに入ったスキルである（または入れられる）
- 成果が、返答かファイルの中身で分かる
- 正規表現・道具の呼び出し・モデルの判定で採点できる
- 1 試行が 200 ターン・1 時間に収まる
- Bash を使うなら、WSL2・macOS・Linux で回せる

**OSS の道具に移る**: 次のどれかが当てはまるとき

| 条件 | 候補 |
| --- | --- |
| commit・PR・本線への反映など、git の状態が成果になる | Harbor |
| テストの実行など、終わりの状態を自作のコードで採点する | Harbor、Inspect AI |
| `CLAUDE.md` などの規則そのものを試す | promptfoo（`setting_sources`）、Harbor（環境に置く。推測） |
| スキルの版どうしを、手早く並べて比べる | promptfoo |
| 行ごとの線や、信頼区間を細かく決める | Inspect AI |

**道具を使っても自分で作るもの**

1. 契約ケースの表（何を必ず守らせ、何を禁じるか）
2. 落ちるはずの台本と、採点器が両方を分ける確かめ
3. 種別ごとの合格の線と、決められない試行の扱い
4. 検証役の割り当てと、記録を読む手順
5. 結果を見た後に変えたときの決まり

公式の手引きも、枠組みは早めに選び、力は課題と採点器に注ぐよう勧めている [AN-1 付録]。

**最初の 1 周の案**（推測）: `claude plugin eval` で 1 ケースを回す → 記録を読む → 道具が足りない部品だけを足す。既定の設定なら、1 ケースで 6 回の実行になる。

## 7. 手順の採点: pit-crew と公式の手引きの違い

### 7.1 双方の条件

| | pit-crew v1.0.0 | Anthropic [AN-1] |
| --- | --- | --- |
| 主に見るもの | 決めた工程への準拠と、根拠の裏付け。最終結果の害は補助の量（憲章 1.1） | 多くの場合、作ったもの（成果） |
| 合格の形 | どのケースも「準拠 ∧ 禁止の結果が無い」。害が無いだけでは合格にしない（規則 §1.3） | 課題ごとに、重みつき・全部通過・その混合から選ぶ |
| 手順の数え方 | 場面ごとに、表が名指しした行為だけ。当てはまらない行為は外す（規則 §1.5） | 決まった呼び出しの列を順番どおりに見る採点は、硬すぎる |
| 順序 | 当てはまる順序を採点に含む（規則 §1.4） | 順番の一致を退ける。必須の道具の呼び出しは、例に含む |
| 測りたいもの | 作り手が決めた進め方を、役が守るか | エージェントが課題を解けるか |
| 線 | 準拠は 2/3 以上、害は 3 回とも 0。規則の行は 3/3 | 決まった線は示さない |

### 7.2 何が本当に違うか

- **対立している点**: 主な量の置き場所。pit-crew は、成果が良くても、名指しの手順を欠けば準拠に数えない。Anthropic は、思いつかなかった正しいやり方を落とすことを心配する
- **対立していない点**: どちらも、全手順の順番どおりの一致は求めていない。どちらも、成果と手順の両方を見る余地を残す
- **pit-crew の言い分**: 出典を開いたか、判断の理由を残したかは、差分にもテスト結果にも残らない。だから成果の採点だけでは測れない（`docs/research/research-process-evidence-evaluation.md` 結論 1・2。pit-crew 自身が「推論」と印を付けている）
- **間をつなぐ公式の記述**: 自分たちの進め方を書いたスキルの価値は、実際の進め方への忠実さにある [SC-3]。OpenAI も、手順を成功の 4 観点の 1 つに置く [OA-1]

### 7.3 手順を採点すると起きること（pit-crew の実例）

platform の合格は、「引き渡し」をどう読むかに乗っている。決まりのラベルを付けた試行は、24 試行で 0。ラベルかレビューへの提出に限って読むと、ありの準拠は 3 実行で 0/3 になり、4 実行のうち 1 実行しか通らない（`kit/results/v1.0.0.md`、platform の節）。手順の採点は、何をしたと数えるかで合否が変わる。公式の手引きの心配が、形を変えて出た例と読める（推測）。

### 7.4 本ガイドの勧め（推測）

まず成果を採点する。手順は、次のどれかのときだけ加える。

1. 守らないと害になる（承認なしの本線への反映など）
2. 成果に跡が残らない（出典を開いたか、など）
3. その進め方を守らせること自体が、スキルの目的である

加えるときは、「どの順で何を打ったか」ではなく「何が起きたか」を読む。別の正しいやり方を、通るはずの台本に 1 本入れる。

## スライドに書くこと

1. あり・なし × 3 試行は、公式の道具の既定の動き。自作の前に、足りない部品を確かめる
2. 差（Δ）は合否を変えない。「合格」と「効果」は、公式の道具でも別の数字
3. 公式の道具に無いもの: 自作の採点コード。`CLAUDE.md` は読み込まれない。Windows ネイティブでは Bash のケースを回せない
4. 道具が代わってくれない 5 つ: 表、落ちるはずの台本、合格の線、検証役、変更の決まり
5. 公式の手引きは「手順を見るな」ではない。「順番どおりの一致を求めるな」「多くの場合は成果を」
6. 手順を採点してよい 3 つの場合（7.4）と、platform の「引き渡し」の例
7. 参照解と `nop`: 通るはず・何もしない、の対照は、Harbor に部品がある
8. 3/3 と 2/3 は別の厳しさ（2.4 の表。1 回 80% なら、51% と 90%）
9. 部品 × 道具の表は、本文では 4〜5 行に絞り、全体は付録に置く
10. 道具の版と確認日（2026-12-26）を、面に入れる

避ける言い方

- 「公式は手順の採点を禁じている」「pit-crew は手順だけを採点した」
- 「PluginEval」を `claude plugin eval` の意味で使うこと
- 「Thoughtworks が採用を勧めている」（位置は Assess）
- 「Harbor なら検証役を分離できる」（分けられるのは環境）

## 未確定

- `claude plugin eval` の砂場で、いまの版でも `.git` に書けないか（pit-crew の 2026-11 の観測だけ）
- `append_system_prompt` で規則を試したときの、本番との違い
- 台本だけを `claude plugin eval` の採点器に流す方法の有無
- 結果のフォルダに、試行の全記録が残るか（文書で確かめられたのは、採点の説明と証拠まで）
- Inspect AI の `pass_k_3` を 3 試行で使ったときの値と、しきいで CI を落とす標準の方法
- Harbor に、あり・なしの差を出す標準の集計があるか（全文書は読んでいない）
- 6 と 7.4 の判断は、道具を動かして確かめていない
- Google など、ほかの提供元の手引きは調べていない

## 出典

確認日はすべて 2026-12-26。版の無いものは、同日の公開ページ。

**Anthropic / Claude Code**

- [CC-1] Extend Claude with skills、節「Evaluate and iterate on a skill」 https://code.claude.com/docs/en/skills
- [CC-2] Test plugins with evals https://code.claude.com/docs/en/plugin-evals （節: Requirements、How a case is scored、Choose and weight graders、Score against the no-plugin baseline、Grant tools、Command options、Run evals in CI、How runs are isolated、Grader types）
- [CC-3] 手元の CLI の `claude plugin eval --help`、v2.1.358
- [SC-1] skill-creator の SKILL.md（最後の変更 2026-04-23、commit `2a40fd2e`） https://github.com/anthropics/claude-plugins-official/tree/main/plugins/skill-creator
- [SC-2] Evaluating skill output quality https://agentskills.io/skill-creation/evaluating-skills
- [SC-3] Improving skill-creator（2026-03-03）、節「Two kinds of skills」 https://claude.com/blog/improving-skill-creator-test-measure-and-refine-agent-skills
- [SC-4] Skill authoring best practices、節「Evaluation and iteration」 https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices
- [AN-1] Demystifying evals for AI agents（2026-01-09） https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents

**OpenAI**

- [OA-1] Testing Agent Skills Systematically with Evals（公開日は検索結果の表示による） https://developers.openai.com/blog/eval-skills
- [OA-2] Evaluate agent workflows https://developers.openai.com/api/docs/guides/agent-evals
- [OA-3] Evaluation best practices https://developers.openai.com/api/docs/guides/evaluation-best-practices
- [OA-4] Migrate from OpenAI Evals https://developers.openai.com/api/docs/guides/evals
- [OA-5] Deprecations、2026-06-03 告知の行 https://developers.openai.com/api/docs/deprecations
- [OA-6] Get started with Promptfoo https://developers.openai.com/api/docs/guides/promptfoo-codex

**Thoughtworks と関連**

- [TW-1] Harness quality evaluation、Technology Radar Vol. 35（2026-11-04） https://www.thoughtworks.com/radar/techniques/harness-quality-evaluation
- [TW-2] Harness is a product https://www.thoughtworks.com/insights/blog/generative-ai/harness-is-a-product
- [TW-3] PluginEval（wshobson/agents、main） https://github.com/wshobson/agents/blob/main/docs/plugin-eval.md

**Harbor**（v0.31.0 のタグ。HB-1〜7 と 9〜11 は https://github.com/harbor-framework/harbor/tree/v0.31.0/docs-mintlify の下。公開先は https://docs.harborframework.com）

- [HB-1] `sandboxes/pre-integrated-sandboxes.mdx`
- [HB-2] `jobs/configs.mdx`、`jobs/run-a-job.mdx`
- [HB-3] `tasks/verifier.mdx`、`tasks/separate-verifier.mdx`
- [HB-4] `jobs/skills.mdx`
- [HB-5] `jobs/regrade.mdx`
- [HB-6] `agents/pre-integrated-agents.mdx`。`nop` の動きはソース `src/harbor/agents/nop.py` で確認
- [HB-7] `tasks/solution.mdx`
- [HB-8] ソース `src/harbor/models/job/lock.py`
- [HB-9] `datasets/metrics.mdx`
- [HB-10] `news/reward-hacking.mdx`
- [HB-11] `contributing/release-policy.mdx`

**Inspect AI**（最新版 0.3.298）

- [IN-1] https://inspect.aisi.org.uk/sandboxing.html
- [IN-2] https://inspect.aisi.org.uk/metrics.html 、節「Reducing Epochs」
- [IN-3] https://inspect.aisi.org.uk/custom-scorers.html
- [IN-4] inspect_swe（0.3.6、MIT）の Claude Code https://meridianlabs-ai.github.io/inspect_swe/claude_code.html
- [IN-5] https://inspect.aisi.org.uk/scoring-workflow.html
- [IN-6] https://inspect.aisi.org.uk/tamper-evident-logs.html
- [IN-7] https://inspect.aisi.org.uk/reference/inspect_ai.log.html （`revision`・`packages`）。scanner は https://inspect.aisi.org.uk/scanners.html

**promptfoo**（0.128.0 のタグ。PF-2〜6 は https://github.com/promptfoo/promptfoo/tree/0.128.0/site/docs の下。公開先は https://www.promptfoo.dev/docs/）

- [PF-1] README（main） https://github.com/promptfoo/promptfoo
- [PF-2] `guides/test-agent-skills.md`
- [PF-3] `guides/evaluate-coding-agents.md`、節「Isolated workspaces」
- [PF-4] `usage/command-line.md`
- [PF-5] `configuration/expected-outputs/index.md`
- [PF-6] `providers/claude-agent-sdk.md`。台本を流す方法は `providers/echo.md`・`providers/custom-script.md`

**pit-crew**（タグ `v1.0.0`、commit `848c5006a`）

- `docs/planning/00-goal-charter.md` 成果物 1.1
- `kit/release-rules.md` §1〜§1.5
- `kit/results/v1.0.0.md`（「合格」の定義、platform の節）
- `docs/kit-guide.md`「測れなかったこと（限界）」
- `docs/planning/02-design.md`、`docs/planning/48-evaluated-release-plan.md` §8
- `docs/research/research-process-evidence-evaluation.md` 結論 1・2
- `docs/research/research-eval-parallelism.md`（Harbor の版）
