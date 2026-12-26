# Part 11 の事実の出どころ

書き手が、公式の文書を 2026-12-26 に開いて確かめた。評価は動かしていない（`claude --version` と `claude plugin eval --help` の表示だけ見た）。照合は別の担当が行う。

| 枚 | 事実 | 出どころ | 結果 |
| --- | --- | --- | --- |
| 11-1 | 既定であり 3 回・なし 3 回、1 ケース 6 回。2.1.269 以降 | code.claude.com/docs/en/plugin-evals「Requirements」「Create your first eval suite」 | 一致 |
| 11-1 | 採点は 6 種類、自作のコードは無い。上限 200 ターン・3,600 秒 | 同「Choose and weight graders」「prompt.md fields」 | 一致 |
| 11-1 | プラグインが見つからないと、なしの側は動かない | 同「Score against the no-plugin baseline」 | 一致 |
| 11-1 | シェルの許可はサンドボックスが要る。Windows には無く、試行は拒まれ、たいてい 0 点。WSL2 で回す。Linux は bubblewrap と socat | 同「Shell grants need a sandbox」 | 一致 |
| 11-1 | 差は終了コードを変えない | 同「Run evals in CI」 | 一致 |
| 11-2 | CLAUDE.md は、個人のものも題材のものも読み込まれない | 同「How runs are isolated」 | 一致 |
| 11-2 | setting_sources で CLAUDE.md を読む。版ごとに working_dir を分ける | promptfoo 0.128.0 の providers/claude-agent-sdk、guides/test-agent-skills | 一致 |
| 11-2 | 採点は tests/test.sh。環境を分けるとエージェントの変更は引き継がれず、artifacts で渡す | Harbor v0.31.0 の tasks/verifier | 一致 |
| 11-2 | at_least_{k} | Inspect AI の metrics | 一致 |
| 11-2 | .git に書けない（2026-11 の観測）。門は Harbor | pit-crew v1.0.0 `docs/kit-guide.md` 465 行、`docs/planning/48-evaluated-release-plan.md` 128 行 | 一致。今の版では未確認 |
| 11-3 | -k と n_samples（既定 1）、oracle、nop、平均と metric.py | Harbor v0.31.0 の jobs/configs、tasks/solution、agents、datasets/metrics、nop.py | 一致 |
| 11-3 | epochs、自作の scorer | Inspect AI の metrics、custom-scorers | 一致 |
| 11-3 | --repeat、--model-outputs（出力の文字列の一覧）、全体の合格率、JavaScript・Python | promptfoo 0.128.0 の usage/command-line、expected-outputs | 一致 |
| 11-3 | 版 | GitHub のリリース: Harbor v0.31.0（12-21）、Inspect AI 0.3.298（12-16）、promptfoo 0.128.0（12-13）。Claude Code は手元の版 2.1.358 | 一致。Inspect AI の文書は公開ページで、版の指定は無い |
| 11-3 | 「推測」「見つからない」 | 読んだ範囲の文書からの判断 | 面にそう書いた |
| 11-4 | 5 つの一覧 | 本ガイドの提案 | 面にそう書いた |

## 1 回目の全体点検の後に足した・直した事実（2026-12-26）

| 枚 | 事実 | 出どころ | 結果 |
| --- | --- | --- | --- |
| 11-1 | init がケースと採点の案を出し、試し、書く | plugin-evals の冒頭、「Create your first eval suite」 | ノートを直した |
| 11-1 | 既定は 10 ターン・300 秒、設定できる最大は 200 ターン・3,600 秒 | 同「prompt.md fields」 | 面で分けた |
| 11-1 | 台本を流す機能は見つからない。手で作った答えに採点の条件を当てる | 読んだ文書に無い。代わり方は本ガイドの提案（未検証） | 面にそう書いた |
| 11-2 | init で作った課題は、採点の環境がはじめから分かれる | Harbor v0.31.0 の tasks/verifier「Separate verifier environment」 | ノートを直した |
| 11-3 | claude plugin eval の線は既定 1.0、promptfoo は既定 100% | plugin-evals「Command options」、promptfoo の usage/command-line | 面とノートを直した |
