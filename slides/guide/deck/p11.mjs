// ツールの選び方。事実の出どころは reviews/verify_p11.md。公式の文書を 2026-12-26 に開いて確かめた。ツールは動かしていない。
export default (L) => {
  const { K, SH } = L;
  const { x: X, w: W } = L.LAYOUT;
  const cap = (s, text, o) => L.T(s, text, Object.assign({ fontSize: 12, bold: true, color: K.muted, margin: 0, h: 0.36 }, o));
  const vline = (s, x, y, h) => s.addShape(SH.LINE, { x, y, w: 0, h, line: { color: K.line, width: 0.75 } });
  const small = (s, text, o) => L.T(s, text, Object.assign({ fontSize: 13, color: K.muted, margin: 0, valign: 'top' }, o));
  const MONO = 'BIZ UDGothic';
  const UNRUN = '文書で確かめた（2026-12-26）。動かしていない';

  L.section(`Part ${L.no()} ツールの選び方`);
  L.divider(`PART ${L.no()}`, 'ツールの選び方',
    '用意された採点で足りるなら、公式のツールが近道。\nどのツールでも、何を合格とするかは自分で決める',
    ['公式のツールで足りるのは、どんなときか', '足りないとき、次に何を見るか', 'ツールを使っても、自分で作るものは何か'],
    'この Part では、門を作るときのツールの選び方を扱います。先に結論を言います。最初の門は、小さな採点スクリプトを自分で書く道を既定にします。返答やファイル、ツールの呼び方を、用意された採点で確かめられるときは、Claude Code の公式のツール、claude plugin eval が近道です。これは本ガイドの提案です。公式のツールは、スキルあり・なしを 3 回ずつ動かして比べるところまで、既定でしてくれます。ただし、何を合格とするか、採点が正しいかは、どのツールも決めてくれません。ここで見るのは 4 つです。claude plugin eval、Harbor、Inspect AI、promptfoo です。機能は、2026-12-26 に公式の文書を開いて確かめました。どれも、門を動かして試したものではありません。更新が速いので、使う前に、自分の版の文書で確かめてください。どのツールが優れているかの順位も付けていません。');

  // 始め方と条件：主役は 1 つ目の条件（題の主張）
  {
    const s = L.content('用意された採点で足りるなら、公式のツールが近道', {
      lead: '当てはまらなければ、小さな採点スクリプトを自分で書く',
      notes: 'claude plugin eval は、プラグインに入れたスキルを試す、Claude Code の公式のコマンドです。ケースは、依頼文と採点の条件の組で、この資料の場面に当たります。1 ケースにつき、既定で、スキルあり 3 回、なし 3 回が動きます。ケースと採点の条件は、init に案を作らせることもできますが、中身が正しいかは自分で確かめます。台本を流す機能は、読んだ文書に見つかりませんでした。代わりに、通るはずの答えと落ちるはずの答えを手で作り、採点の条件を自分で当てはめて、合否が思ったとおりかを見ます。採点だけを動かす機能も見つかりませんでした。init も案を 1 度ずつ試すので、利用枠を使います。1 試行の上限は、既定で 10 ターンと 300 秒です。設定で 200 ターンと 3,600 秒まで上げられるので、短ければ先に上げます。シェルを許可したケースは、Windows のままでは試行が拒まれ、たいてい 0 点になります。スキルが悪いのではありません。Linux と WSL2 では、bubblewrap と socat も入れます。合格の線は、既定で 1.0、3 回とも満点です。この資料の、3 回のうち 2 回以上とは違います。差は合否を変えません。5 つへの絞り込みと、台本の代わり方は、本ガイドの提案です。',
      refs: { doc: 'Claude Code「Test plugins with evals」', own: '条件の絞り込みと、台本の代わり方は本ガイドの提案' },
    });
    cap(s, '始め方（Claude Code 2.1.269 以降）', { x: X, y: 2.0, w: 5.5 });
    L.code(s, 'claude plugin eval init\nclaude plugin eval .', { x: X, y: 2.4, w: 5.5, h: 0.82, fontSize: 16 });
    L.T(s, '1 行目で、依頼文と採点の条件の案を作る。\n2 行目で、1 ケースにつき、あり 3 回・なし 3 回を回す\n合格の線は、既定では 3 回とも満点', { x: X, y: 3.4, w: 5.5, h: 1.05, fontSize: 15, margin: 0, valign: 'top', lineSpacingMultiple: 1.1 });
    L.T(s, UNRUN, { x: X, y: 4.6, w: 5.5, h: 0.4, fontSize: 14, margin: 0, valign: 'middle' });
    vline(s, 6.45, 2.05, 3.1);
    cap(s, '次の全部に当てはまるとき', { x: 6.8, y: 2.0, w: 5.9 });
    const conds = [
      [2.35, 0.5, '返答・ファイル・ツールの呼び方で採点できる', true],
      [2.88, 0.45, '自作の採点コードが要らない'],
      [3.36, 0.45, 'スキルを、プラグインに入れられる'],
      [3.84, 0.68, '1 試行が、200 ターンと 1 時間までに収まる\n（既定は 10 ターンと 5 分。短ければ先に上げる）'],
      [4.55, 0.68, 'シェルを使う場面は、Windows のままでは拒まれる\n（WSL2 などで動かす）'],
    ];
    conds.forEach(([y, h, c, on], i) => {
      L.T(s, c, { x: 6.8, y, w: 5.9, h, fontSize: on ? 18 : 15, bold: !!on, color: on ? K.machine : K.ink, margin: 0, valign: 'middle' });
      if (i) s.addShape(SH.LINE, { x: 6.8, y: y - 0.01, w: 5.9, h: 0, line: { color: K.line, width: 0.75 } });
    });
    L.note(s, 'key', '台本を流す機能は、文書に見つからない。答えを手で作り、\n採点の条件を自分で当てはめると、合否が分かる', { x: X, y: 5.35, w: 9.4, h: 1.0, size: 15, label: '台本の代わり' });
  }

  // つながり：理由 → 候補
  {
    const s = L.content('自作が手に余るようになったら、理由で次のツールを選ぶ', {
      lead: '公式のツールで足りなければ、まず小さな採点を自作する。その次に選ぶのがこの表',
      notes: '次に見るツールの案です。先に見るのは自作です。claude plugin eval は、CLAUDE.md を、個人のものも、題材に置いたものも読み込みません。promptfoo は、Claude Agent SDK を使う設定で、setting_sources に project を指定すると、CLAUDE.md を読みます。claude plugin eval では、git の状態は、準備のスクリプトで用意はできますが、自作の採点コードが無いので、コミットの中身などを直接は調べられません。pit-crew も、2026-11 の時点で、サンドボックスの中から .git に書けないと分かり、門には Harbor を使いました。今の版でも同じかは確かめていません。Harbor の init で作った課題は、採点の環境が、はじめから分かれています。その場合は、見たいファイルを渡す指定も要ります。Harbor には、手本の解答を流す oracle と、何もしない nop も、初めから入っています。規則を 1 つだけ破った台本は、どのツールでも自分で書きます。理由が重なるときは、自作の採点コードが要るかを先に見て、要るなら Harbor から当たります。下の 5 つを設定の中だけに書くと、ツールを替えるときに書き直しです。候補の選び方は本ガイドの判断で、動かして比べた結果ではありません。',
      refs: { doc: 'Claude Code、Harbor、Inspect AI、promptfoo の公式文書', own: '候補の選び方は本ガイドの判断' },
    });
    cap(s, '移る理由', { x: X, y: 1.95, w: 5.6 });
    cap(s, '候補と、使う機能（文書で確かめた。動かしていない）', { x: 7.1, y: 1.95, w: 5.6 });
    const rows = [
      ['規則そのものを試す（claude plugin eval は\nCLAUDE.md を読み込まない）', 'promptfoo', [{ text: 'setting_sources', options: { fontFace: MONO } }, { text: ' で、題材の CLAUDE.md を読ませる' }], true],
      ['コミットやテストの結果を、自作のコードで採点する', 'Harbor', 'コンテナの中で動かし、採点のスクリプトを走らせる', false],
      ['「3 回のうち 2 回以上」を、設定で書く', 'Inspect AI', [{ text: '集計の方法に ' }, { text: 'at_least_2', options: { fontFace: MONO } }, { text: ' を選ぶ' }], false],
      ['スキルの版どうしを、並べて比べる', 'promptfoo', '版ごとにフォルダを分けて、同じ依頼を流す', false],
    ];
    rows.forEach(([why, tool, how, on], i) => {
      const y = 2.32 + i * 0.9;
      L.box(s, why, { x: X, y, w: 5.4, h: 0.74, kind: on ? 'machine' : 'machineSoft', fontSize: 15 });
      L.arrow(s, 6.1, y + 0.37, 0.8, 'r', L.HEX.muted);
      L.T(s, tool, { x: 7.1, y: y - 0.02, w: 5.6, h: 0.42, fontSize: 18, bold: true, color: K.machine, margin: 0, valign: 'middle' });
      L.T(s, how, { x: 7.1, y: y + 0.38, w: 5.6, h: 0.38, fontSize: 14, margin: 0, valign: 'middle' });
    });
    L.T(s, 'どれを選んでも、表・台本・合格の線・検証役・変更の決まりは自分で作り、ツールの設定とは別の文書に書く', { x: X, y: 5.92, w: W, h: 0.4, fontSize: 15, bold: true, margin: 0, valign: 'middle' });
  }

};
