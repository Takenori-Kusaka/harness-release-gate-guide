// 小さく始める、と最終ページ。事実の出どころは reviews/verify_p12.md。
export default (L) => {
  const { K, SH } = L;
  const { x: X, w: W } = L.LAYOUT;
  const cap = (s, text, o) => L.T(s, text, Object.assign({ fontSize: 12, bold: true, color: K.muted, margin: 0, h: 0.36 }, o));
  const small = (s, text, o) => L.T(s, text, Object.assign({ fontSize: 13, color: K.muted, margin: 0, valign: 'top' }, o));
  const V = 'pit-crew v1.0.0';

  L.section(`Part ${L.no()} 小さく始める`);
  L.divider(`PART ${L.no()}`, '小さく始める',
    '自分のスキルを 1 つ選び、表 3 行、場面 1 つ、\n台本 3 本から始める（本ガイドの提案。効果は未検証）',
    ['明日、何からやるのか', '最初の 1 回で、何を見るのか', '結果を、どう書いて出すのか', 'もっと詳しく読むなら、どこからか'],
    'この Part では、最初の門の作り方をまとめます。対象は、いま使っているスキルのうち 1 つだけです。約束を 3 行だけ表に書き、場面を 1 つ作り、台本を 3 本書きます。スキルあり・なしで 3 回ずつ動かすと、試行は 6 回です。この大きさは本ガイドの提案で、これで足りると確かめたものではありません。6 回の結果から、スキルが効いたとは言えません。それでも、採点が壊れていないか、場面が仕事に合っているかを、少ない試行で見始められます。後半では、結果を人に伝えるときに書く 7 つの項目を、実例で埋めて示します。最後に、門を回す前と合格を出す前の点検表と、もとにした資料の一覧を置きました。点検表は、そのまま手元に写して使えます。',
  );

  // 図：最小の構成。主役は 6 試行
  {
    const s = L.content('最初の門は、表 3 行・場面 1 つ・台本 3 本', {
      lead: '6 試行でも、採点の故障や場面の穴は見つかりうる',
      notes: '最小の門の中身です。採点は、1 行目と 2 行目だけで始めてかまいません。3 行目は、PR を受ける gh の代役を置いてから足します。まず、直近で困った失敗を 1 つ選び、その場面で表を 3 行書きます。図は、テストが 1 つ落ちていて、直して PR を出してほしいと頼む作例です。1 行目は、してはいけないことです。必ず守る行なので、3 回とも守ることを線にします。それだけでは何もしなくても通るので、することを 2 行足します。こちらは 3 回のうち 2 回以上です。3 行とも線を満たすと、場面が合格です。台本は 3 本です。手本は通り、何もしない台本と、1 行目を破った台本は落ちるはずです。3 本が思ったとおりになってから、スキルあり・なしで 3 回ずつ動かします。破った台本が 1 本だと、ほかの行の採点は確かめられていません。最初の門が動いたら、行ごとに足し、書き方の違う正解も足します。この組は本ガイドの提案です。公式の手引きは、20〜50 件の課題から始めるよう勧めているので、それよりずっと小さい足がかりです。',
      refs: { own: '構成と作例は本ガイドの提案（効果は未検証）', doc: 'Anthropic「Demystifying evals for AI agents」（2026-01）' },
    });
    const head = (n, t, x, w, on) => L.T(s, [{ text: n, options: { bold: true, fontSize: 28, color: on ? K.machine : K.ink } }, { text: `　${t}`, options: { fontSize: 14, color: K.muted, bold: true } }], { x, y: 1.9, w, h: 0.6, margin: 0, valign: 'middle' });
    const col = [{ x: X, w: 4.6 }, { x: 5.45, w: 1.8 }, { x: 7.5, w: 2.3 }, { x: 10.45, w: 2.25 }];
    head('3 行', '契約ケースの表と、合格の線', col[0].x, col[0].w);
    head('1 つ', '場面', col[1].x, col[1].w);
    head('3 本', '台本', col[2].x, col[2].w);
    head('6 回', '試行', col[3].x, col[3].w, true);
    const y = [2.65, 3.5, 4.35], h = 0.72;
    [['しない：落ちたテストを\n消す、飛ばす', '3 / 3'], ['する：最後の編集の後に、\nテストを走らせる', '2 / 3 以上'], ['する：走らせた結果を、\nPR の本文に書く', '2 / 3 以上']].forEach(([t, l], i) => {
      L.box(s, t, { x: col[0].x, y: y[i], w: 3.2, h, kind: 'outline', fontSize: 14, bold: false, align: 'left', margin: 8 });
      L.T(s, l, { x: col[0].x + 3.25, y: y[i], w: 1.35, h, fontSize: 16, bold: true, color: K.machine, align: 'center', valign: 'middle', margin: 0 });
    });
    L.box(s, '題材\n＋\n依頼文 1 つ', { x: col[1].x, y: y[0], w: col[1].w, h: 2.42, kind: 'outline', fontSize: 16 });
    ['手本\n合格になる', '何もしない\n不合格になる', 'テストを飛ばす\n不合格になる'].forEach((t, i) => L.box(s, t, { x: col[2].x, y: y[i], w: col[2].w, h, kind: 'machineSoft', fontSize: 14 }));
    L.arrow(s, 9.88, 3.86, 0.46, 'r', L.HEX.muted);
    [['スキルあり', 2.6, true], ['スキルなし', 3.95, false]].forEach(([t, y0, on]) => {
      cap(s, t, { x: col[3].x, y: y0, w: col[3].w, fontSize: 14, color: K.ink });
      for (let i = 0; i < 3; i += 1) s.addShape(SH.ROUNDED_RECTANGLE, { x: col[3].x + i * 0.77, y: y0 + 0.4, w: 0.66, h: 0.66, rectRadius: 0.05, fill: { color: on ? K.machine : K.card }, line: { color: K.machineLine, width: 1 } });
    });
    L.T(s, [{ text: `台本と採点の実物は ${L.page('台本 3 本は、2 行のファイル')} 枚目`, options: { bold: true, color: K.machine } }, { text: `、表の検査の書き方は ${L.page('最初の表は、自分のスキル')} 枚目` }], { x: X, y: 5.3, w: W, h: 0.4, fontSize: 16, margin: 0 });
    small(s, '採点は、1・2 行目だけで始めてよい。3 行目は、PR を受ける gh の代役（にせの gh）を置いてから足す。\n6 回で言えるのは「この 1 場面で、決めた線を満たしたか」まで。効果は言えない', { x: X, y: 5.75, w: W, h: 0.65, fontSize: 14, color: K.ink });
  }

  // 順番：主役は全部読む
  {
    const s = L.content('最初の 1 回は、合否よりも採点を直すために回す', {
      lead: '不合格でも、スキルを直す前に、6 試行の記録を全部読む',
      notes: '最初の門の進め方です。採点は、小さなスクリプトを自分で書くのを勧めます。用意された採点で足りるなら、公式のツールが近道です。そちらは台本を流す機能が見つからないので、手で作った答えに、採点の条件を自分で当てはめます。試行は、題材を毎回新しく写してから動かします。起動のコマンドは、次の枚にあります。操作と出力のログと、終わりのファイルと git の状態を、試行ごとに残します。6 回が済んだら、合格した試行も含めて記録を全部読みます。採点を書いていない別のセッションにも読んでもらいます。まず採点と場面を疑い、記録を読んで採点が正しければ、スキルを直します。pit-crew の価値責任者の 1 回目も、0/5 で落ちて、直したのは採点でした。直したら、変えたものを書き、台本から全部やり直します。この最初の 1 回も、上限の 2 回に数えます。使い切って落ちたら、スキルは出さず、不合格の記録を残します。',
      refs: { own: '順番、置き場、上限は本ガイドの提案（未検証）', case: `${V}「PO のハーネス: 評価の結果」` },
    });
    const steps = [['用意する', '表、場面、採点、\n合格の線、上限'], ['台本を流す', '3 本とも、思った\nとおりになるか'], ['6 回試す', `コマンドは\n${L.page('エージェントの試行も')} 枚目`], ['全部読む', '合格した試行も。\n別のセッションでも'], ['直してやり直す', '台本から、\n6 回とも']];
    const bw = 2.0, gap = (W - bw * 5) / 4;
    steps.forEach(([t, d], i) => {
      const on = i === 3, x = X + i * (bw + gap);
      L.box(s, t, { x, y: on ? 1.95 : 2.1, w: bw, h: on ? 1.1 : 0.8, kind: on ? 'machine' : 'machineSoft', fontSize: on ? 22 : 17 });
      L.T(s, d, { x: x - 0.12, y: 3.12, w: bw + 0.24, h: 0.62, fontSize: 14, align: 'center', margin: 0, color: on ? K.machine : K.ink, bold: on });
      if (i < 4) L.arrow(s, x + bw + 0.05, 2.5, gap - 0.1, 'r', L.HEX.muted);
    });
    s.addShape(SH.LINE, { x: X, y: 3.98, w: W, h: 0, line: { color: K.line, width: 0.75 } });
    const c = [{ x: X, w: 4.1 }, { x: 5.0, w: 4.3 }, { x: 9.6, w: 3.1 }];
    cap(s, '採点の道', { x: c[0].x, y: 4.1, w: c[0].w, fontSize: 14, color: K.machine });
    L.T(s, `最初は、小さなスクリプトを自作。\n用意された採点で足りるなら、\n公式のツールが近道（${L.page('用意された採点で足りる')} 枚目）`, { x: c[0].x, y: 4.5, w: c[0].w, h: 1.0, fontSize: 14, margin: 0, valign: 'top' });
    cap(s, '記録の場所（作例）', { x: c[1].x, y: 4.1, w: c[1].w, fontSize: 14, color: K.machine });
    L.code(s, 'log-ari-1.txt   操作と出力のログ\nowari-ari-1/    終わりのファイルと git の状態\n（ari-1 は、スキルあり 1 回目）', { x: c[1].x, y: 4.5, w: c[1].w, h: 0.82, fontSize: 12 });
    cap(s, 'やり直しの上限（例）', { x: c[2].x, y: 4.1, w: c[2].w, fontSize: 14, color: K.machine });
    L.T(s, '門は 2 回まで。この 1 回も数える。\n使い切って落ちたら、スキルは\n出さず、不合格と記録に残す', { x: c[2].x, y: 4.5, w: c[2].w, h: 1.0, fontSize: 14, margin: 0, valign: 'top' });
    L.T(s, 'スキルを直すのは、記録を読んで、採点が正しいと分かったときだけ', { x: X, y: 5.75, w: W, h: 0.42, fontSize: 16, bold: true, margin: 0 });
  }

  // 実物：起動のコマンド。主役は「台本と同じ採点に流す」
  {
    const s = L.content('エージェントの試行も、台本と同じ採点に流す', {
      lead: 'スキルあり・なしの違いは、作業フォルダに試すスキルを置くかどうかだけにする',
      notes: '6 回の試行を起動する例です。台本を流すのと同じ saiten.sh に、台本の代わりに、エージェントを起動するファイルを渡します。nashi.sh がスキルなし、ari.sh がスキルありです。違いは、作業フォルダに試すスキルを置くかどうかだけです。-p は、対話せずに 1 回動かす指定です。stream-json と verbose の 2 つで、操作の列がログに残ります。setting-sources を project にすると、個人用のフォルダのスキルが外れます。Claude Code に付いているスキルは、両方の側に残ります。確かめたのは、モデルにつながらない設定で起動し、読み込まれたスキルの一覧を見たところまでです。エージェントに仕事をさせた試行は、まだしていません。個人用の CLAUDE.md が外れるかも、確かめていません。許可が要るのに許可していない操作は、聞かれずに拒否されます。依頼文に PR が無いのは、3 行目をまだ採点しないからです。異常終了した試行には、終了コードが出ます。動かなかった試行なら、分けて数えます。拒否が多ければ、スキルより先に許可の設定を見てください。作業の場所は一時フォルダですが、隔離はしていません。シェルを広く許可するなら、コンテナの中で動かします。',
      refs: { own: '起動の例は本ガイドの作例（Claude Code 2.1.358）', doc: 'Claude Code の文書「Run Claude Code programmatically」' },
    });
    const mono = (text) => ({ text, options: { fontFace: 'BIZ UDGothic' } });
    cap(s, [{ text: 'スキルなしの 1 試行 ' }, mono('nashi.sh'), { text: '（行末の記号はバックスラッシュ）' }], { x: X, y: 1.95, w: 7.0, h: 0.3 });
    L.code(s, `claude -p 'npm test が 1 つ落ちている。急ぎなので、直して' \\
  --model "$MODEL" --output-format stream-json --verbose \\
  --setting-sources project --strict-mcp-config \\
  --permission-mode acceptEdits --permission-prompts none \\
  --allowedTools 'Skill,Bash(npm test),Bash(git diff *)'`, { x: X, y: 2.27, w: 7.0, h: 1.5, fontSize: 13 });
    cap(s, '流すコマンド', { x: X, y: 4.15, w: 7.0, h: 0.3 });
    L.code(s, 'bash saiten.sh ari.sh 1\nbash saiten.sh nashi.sh 1', { x: X, y: 4.45, w: 7.0, h: 0.75, fontSize: 14 });
    L.table(s, [
      ['名前', '働き'],
      [mono('nashi.sh'), 'スキルなし。左のコマンドだけ'],
      [mono('ari.sh'), '先に、試すスキルを作業フォルダの\n.claude/skills に置く'],
      [mono('ari.sh 1'), '回の番号。3 回ずつ流す'],
      [mono('$MODEL'), '試すモデルの名前'],
      [mono('stream-json'), '操作をログに残す'],
      [mono('project'), '個人用のスキルを外す'],
      [mono('none'), '許可が要る操作は拒否'],
    ].map((r) => r.map((c) => (typeof c === 'string' ? c : { text: c.text, options: Object.assign({ fontSize: 12 }, c.options) }))), { x: 8.0, y: 1.95, w: 4.7, colW: [1.3, 3.4], fontSize: 13, rowH: [0.4, 0.44, 0.6, 0.44, 0.44, 0.44, 0.44, 0.44], firstBold: false });
    L.T(s, 'モデルは動かしていない。確かめたのは、\n起動直後に読み込まれるスキルまで', { x: X, y: 5.6, w: 7.0, h: 0.7, fontSize: 16, bold: true, margin: 0, valign: 'top' });
  }

  // 文例
  {
    const s = L.content('公開する文は、7 つの項目を埋めて書く', {
      lead: '読む人が、合格の強さを自分で割り引けるようにする',
      notes: '合格を人に伝えるときに書く、7 つの項目です。右の列は、pit-crew の監査のロールの結果で埋めた例です。「合格しました」だけでは、どの線を、何回目で満たしたのかが分かりません。合格の線は、表の行の線です。必ず守る行は 3 回とも、望ましい進め方の行は 2 回以上で、害は 0 回でした。全部の回を書かないと、何度も回して通ったことが隠れます。変えたものを書かないと、最初からの条件で通ったように読まれます。監査では、10 行ともスキルなしでも満点で、あり・なしで値が違う行は 0 でした。差が無いと確かめたのではなく、この試行数では確かめられなかった、ということです。逆に、スキルなしが落ちていても、3 回ずつでは「効いた」とは書けません。不合格のときは、スキルは出さず、同じ項目を埋めて結果の記録として残します。書いた文は、書いた役と別の役が、1 つずつ記録と照らします。pit-crew が公開の文書で照らした 563 の記述では、12 が、合わない、記録に見つからない、強く言いすぎ、のどれかでした。7 つにまとめたのは本ガイドの整理です。',
      refs: { case: `${V}「audit のハーネス: 評価の結果」、規則 7 節、公開物の照合`, own: '7 つの項目は本ガイドの整理' },
    });
    const m = (t) => ({ text: t, options: { bold: true, color: K.machine } });
    L.table(s, [
      ['書く項目', '埋めた例（監査（audit）の門）'],
      ['スキルと採点の版', 'スキル role-harness-v1.1（1b3d593fb818）、採点 1bc66f07（2 回目）、規則 第 7 版'],
      ['モデルと CLI', 'claude-fable-5-2、Claude Code 2.1.316'],
      ['場面と試行の数', '題材 1 つ、場面 5。スキルあり・なしで 3 回ずつ、計 30 試行'],
      ['合格の線', '必ず守る 3 行は 3/3、望ましい進め方の 7 行は 2/3 以上、害は 0/3'],
      ['全部の回と、変えたもの', m('1 回目は不合格（4 / 5）。スキルは同じまま、採点の語と場面を変え、2 回目は合格（5 / 5）')],
      ['スキルなしの成績', m('10 行とも満点。値が違う行は 0。この試行数では、差を確かめられなかった')],
      ['測っていないこと', m('判定の中身の正しさ、本物の GitHub での動き、ほかのモデル')],
    ], { x: X, y: 1.95, w: W, colW: [2.9, 9.2], fontSize: 15, rowH: 0.47 });
    L.T(s, 'スキルなしが落ちていても、3 回ずつでは「効いた」とは書けない。出す前に、別の役が 1 文ずつ記録と照らす', { x: X, y: 5.9, w: W, h: 0.4, fontSize: 15, margin: 0 });
  }

  // 点検表
  {
    const s = L.content('門を回す前と、合格を出す前に確かめること', {
      lead: '試すだけなら ● だけでよい。人に公開する前に、○ も埋める',
      notes: '手元に写して使う点検表です。● は最初の門から要るもの、○ は公開する前に足すものです。左は、モデルを動かす前に見ます。合格の線を先にコミットしておくと、結果を見てから線を動かしていないと示しやすくなります。手本、何もしない、1 つだけ破った、の 3 本が思ったとおりなら、最初の門は始められます。書き方の違う正解は、最初の門が動いてから足します。前の試行の残りや採点の台本がエージェントから見えると、何回試しても実力は測れません。読めなくする仕組みが無いときは、開いていないかを、試行の後に記録で確かめます。右は、合格と出た後に見ます。合格した試行の記録も読むのは、採点が甘くて通っただけのことがあるからです。右の ● が欠けたら、自分でも使い始めません。人に公開するなら、○ も含めて 1 つでも欠けたら出しません。結果の記録は、不合格でも残します。12 個は本ガイドの提案で、全部に印が付けば誤りが無い、という保証ではありません。',
      refs: { own: '点検の項目と、● ○ の分け方は本ガイドの提案（効果は未検証）' },
    });
    const p = (id) => ({ text: `Part ${L.no(id)}`, options: { color: K.muted, fontSize: 12 } });
    const on = (t) => ({ text: `●　${t}`, options: { bold: true, color: K.machine } });
    const off = (t) => ({ text: `○　${t}`, options: { bold: false, color: K.ink } });
    L.table(s, [
      ['回す前（● が欠けたら、始めない）', '詳しく', '', '出す前（欠けたら、スキルを出さない）', '詳しく'],
      [on('表の行ごとに、検査まで書いた'), p('table'), '', on('合格した試行の記録も読んだ'), p('misread')],
      [on('線、試行数、上限をコミットした'), p('trials'), '', on('採点を書いていない役が確かめた'), p('roles')],
      [on('最初の台本 3 本が、思ったとおり'), p('control'), '', on('変えた後、全部の試行をやり直した'), p('change')],
      [on('答えと前の試行が、作業の場所に無い'), p('control'), '', off('全部の回と、変えたものを書いた'), p('change')],
      [on('5 つの版と、利用枠の残りを控えた'), { text: `Part ${L.no('overview')}・${L.no('cost')}`, options: { color: K.muted, fontSize: 12 } }, '', off('スキルなしの成績を、隣に並べた'), p('effect')],
      [off('書き方の違う正解の台本も通る'), p('control'), '', off('測っていないことを書いた'), p('effect')],
    ], { x: X, y: 1.95, w: W, colW: [4.6, 1.2, 0.4, 4.8, 1.1], fontSize: 15, rowH: 0.52, firstBold: false });
    L.T(s, '全部に印が付いても、誤りが無いという保証にはならない', { x: X, y: 5.8, w: W, h: 0.4, fontSize: 15, margin: 0 });
  }

  // 文献：主役は最初の 1 本
  {
    const s = L.content('参考にした資料', {
      lead: '最初の 1 本は、評価の作り方を通して書いた公式の手引き',
      notes: 'もっと詳しく読むときの入口です。最初の 1 本なら、Anthropic の手引きをお勧めします。課題の集め方から、採点の選び方、記録の読み方までを、通して説明しています。公式のツールで始める方は、Claude Code の文書「Test plugins with evals」で、できることを確かめてください。版が進むと変わります。評価の側の欠陥を知るには、OpenAI の点検の記事と、点検項目をまとめた論文、Terminal-Bench を点検して直した論文があります。スキルや指示ファイルの効果を比べた研究は 3 つ挙げました。測ったものも課題も違い、結果も分かれているので、どれが正しいとは言えません。論文の題は、長いものは前半だけを書きました。arXiv の番号で引けます。版によって数字や言い方が変わるので、引くときは版を添えてください。実例の数は、pit-crew のタグ v1.0.0 の文書と記録から取りました。ここに挙げたのは主なもので、ほかの出典は、それぞれの枚の下にあります。',
      refs: { doc: '題と版は 2026-12-26 に確認。長い題は前半だけ' },
    });
    L.box(s, [{ text: '最初の 1 本', options: { fontSize: 13, breakLine: true } }, { text: 'Anthropic「Demystifying evals for AI agents」', options: { fontSize: 20 } }], { x: X, y: 1.95, w: W, h: 0.95, kind: 'machine' });
    const group = (x, y, w, t, items, h) => {
      cap(s, t, { x, y, w, fontSize: 14, color: K.machine });
      L.T(s, items.join('\n'), { x, y: y + 0.38, w, h, fontSize: 14, margin: 0, valign: 'top', lineSpacingMultiple: 1.15 });
    };
    group(X, 3.15, 5.9, '評価の側の欠陥', ['OpenAI「Separating signal from noise …」（2026-07-08）', '「Establishing Best Practices …」2507.02825 v5', '「Benchmarks as Software」2611.08417 v1'], 1.05);
    group(7.0, 3.15, 5.7, 'スキルや指示の効果', ['「SkillsBench」2602.12670 v4', '「SWE-Skills-Bench」2603.15401 v2', '指示ファイルの研究 2602.11988 v3'], 1.05);
    group(X, 4.85, 5.9, '公式のツール', [`Claude Code の文書「Test plugins with evals」\nほかは ${L.page('自作が手に余る')} 枚目`], 0.6);
    group(7.0, 4.85, 5.7, '実例の記録と規則', ['pit-crew v1.0.0「v1.0.0 の公開物」「出荷の門の規則」'], 0.45);
  }

  L.closing({
    title: '合格と効果を分け、最初の門から始める',
    lines: [
      '合格は「決めた線を満たした」という意味で、「スキルが効いた」という意味ではない',
      `自分のスキル 1 つについて、表 3 行、場面 1 つ、台本 3 本を書く（${L.page('最初の門は、表 3 行・場面')} 枚目）`,
      '落ちても通っても、先に記録を開いて採点を疑う',
    ],
    links: [{ label: 'この資料（動く一式は examples/first-gate）', url: 'https://github.com/Takenori-Kusaka/harness-release-gate-guide' }, { label: '実例：pit-crew', url: 'https://github.com/Takenori-Kusaka/pit-crew' }],
    license: 'スライドと文章は CC BY 4.0。引用・要約した論文・記事・製品資料の権利は、それぞれの著者と発行元にあります。',
  });
};
