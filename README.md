# スキルを出す前の「出荷の門」（ガイド）

AI コーディングエージェントに渡すスキルや規則を自作している実務者に向けた、根拠つきのスライド資料（88 枚、2026 年 12 月時点）と、手元で動かせる最初の門の一式。

- Web 版（発表者ノートつき）：<https://takenori-kusaka.github.io/harness-release-gate-guide/>
- Docswell：<https://www.docswell.com/s/takenori_kusaka/KVJGW2-harness-release-gate-guide>
- スライド（PDF）：[slides/harness-release-gate-guide.pdf](slides/harness-release-gate-guide.pdf)
- スライド（PowerPoint、発表者ノートつき）：[slides/harness-release-gate-guide.pptx](slides/harness-release-gate-guide.pptx)
- 最初の門の、動く一式：[examples/first-gate/](examples/first-gate/)

## 何の資料か

スキルを直すと、良くなった気がする。けれども、気がすることと、確かめたことは違う。この資料は、スキルや規則を出してよいかを、出す前に決める検査（出荷の門）の作り方と動かし方をまとめた。

実例には、公開プロジェクト [pit-crew](https://github.com/Takenori-Kusaka/pit-crew) の v1.0.0 の記録を使う。うまくいった所だけでなく、落ちた回や、採点を読み違えた回も扱う。

結論を先に言うと、こうなる。

- 合格は「決めた線を満たした」という意味で、「スキルが効いた」という意味ではない
- モデルを動かす前に、答えの分かっている操作の列（台本）を採点に流す。採点の故障の一部が、利用枠を使わずに見つかる
- 落ちたら、スキルを直す前に記録を読む。悪いのは採点の側かもしれない
- 結果を見て何かを変えてもよい。変えたことを全部書き、全部の試行をやり直す
- 最初の門は、表 3 行・場面 1 つ・台本 3 本・6 試行から始める（この資料の提案。効果は未検証）

## 読者

複数の AI コーディングエージェントをすでに動かし、スキルや規則を自作している人。頭から読まなくてもよい。困りごとから開く枚を選べる（5 枚目）。

## 構成（13 Part）

| Part | 題 | 枚数（扉を含む） |
| --- | --- | --- |
| 0 | この資料の使い方 | 6 |
| 1 | 門の全体像 | 4 |
| 2 | 契約ケースの表 | 9 |
| 3 | 場面と、台本での確かめ | 9 |
| 4 | 採点の作り方 | 8 |
| 5 | 試行と判定 | 7 |
| 6 | 役の分離 | 5 |
| 7 | 採点の読み違い | 9 |
| 8 | 合格と効果 | 9 |
| 9 | 結果を見た後の変更 | 6 |
| 10 | 期間と費用 | 5 |
| 11 | ツールの選び方 | 3 |
| 12 | 小さく始める | 8 |

Part 0 の枚数は表紙を、Part 12 は最終ページを含む。

## 根拠の読み方

各スライドの下の行が根拠。ラベルは 3 つ。

- **実例**：pit-crew のタグ `v1.0.0` の文書と記録。書いてある名前は、pit-crew のリポジトリの中の文書の題
- **公式・論文**：製品の公式の文書、論文（査読前のものを含む）
- **本ガイド**：この資料の計算・作例・整理・提案

## 限界（使う前に読んでほしいこと）

- **この資料の進め方の効果は、測っていない。** 「本ガイドの提案」と書いた所は、未検証である
- **pit-crew の 6 ロールは門に合格したが、スキルの効果は、どのロールでも確定していない。** 開発以外の 5 ロールは、題材 1 つ、場面 4〜5、各 3 試行で、開発より粗い
- **実例は 1 つのプロジェクトで、指定したモデルも 1 つ。** 所要時間や利用枠の数字は、そのまま自分の見積もりには使えない
- **ツールの機能は、2026 年 12 月に公式の文書で読んだもの。** 動かして比べてはいない
- `examples/first-gate/` で動かして確かめたのは、台本 3 本と、スキルあり・なし 3 試行ずつ（Windows の Git Bash、1 回だけ）。試行の結果からスキルの効果は言えない（[記録](research/first-gate-trial-2026-12-27.md)）

## リポジトリの中身

| 場所 | 中身 |
| --- | --- |
| `slides/` | 書き出した PDF と PowerPoint |
| `slides/guide/deck/` | スライドの原稿（Part ごと）。設定は `slides/guide/deck.json`、語と言い回しは `slides/guide/plain-terms.md` |
| `slides/guide/reviews/` | 書き手が原文で確かめた記録と、別の担当の点検の記録（事実の照合・読者役・見た目） |
| `examples/first-gate/` | 最初の門の、動く一式 |
| `research/` | 依頼の整理、計画、調査メモ。途中の記録なので、スライドと違う所はスライドが正しい |
| `docs/` | Web 版（GitHub Pages 用） |
| `scripts/`、`brand/`、`lint/`、`docs-src/`、`tools/` | スライドの道具 |

## 作り方

```bash
npm ci
node scripts/slides/build.mjs guide --check     # .tmp/slides/guide/guide.pptx
node scripts/slides/check.mjs guide             # 密度・型の偏り・色などの検査
powershell -File scripts/slides/qa.ps1 -Topic guide       # はみ出しと重なり（PowerPoint が要る）
powershell -File scripts/slides/export.ps1 -Topic guide   # PDF と PNG
python tools/build_web_slides.py                # docs/ に Web 版
```

道具の出どころ：`scripts/slides/`、`docs-src/slide-deck/`、`lint/policies/` は publishing-hub の slide-deck スキル（コミット `bcf2fde`）、`brand/` は [kusaka-brand](https://github.com/Takenori-Kusaka/kusaka-brand) 0.2.0、Web 版のスクリプトは agent-orchestration-guide から複製した。

## ライセンス

文章とスライドは [CC BY 4.0](LICENSE-CONTENT.md)、コードは [MIT](LICENSE)。書体は `brand/fonts/` の各 LICENSE（OFL 1.1）。引用・要約した論文・記事・製品資料の権利は、それぞれの著者と発行元にある。

## 生成 AI の利用

この資料は、生成 AI（Claude）を使って調査・執筆し、別の担当（同じく生成 AI）による点検と、著者の確認を経ている。
