# -*- coding: utf-8 -*-
"""Build the static web-slide viewer (GitHub Pages: /docs) from the exported slide PNGs and the PPTX speaker notes.

    python tools/build_web_slides.py

Input : .tmp/slides/guide/export/png/sNNN.png (scripts/slides/export.ps1), .tmp/slides/guide/guide.pptx,
        .tmp/slides/guide/slidemap.txt (titles), brand/dist/tokens.flat.json (colours)
Output: docs/index.html, docs/slides/sNNN.webp, docs/slides.json, docs/.nojekyll

Copied from agent-orchestration-guide tools/build_web_slides.py. Colours come from the kusaka-brand tokens.
"""
import os, json, html, glob
from PIL import Image
from pptx import Presentation

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPO = 'https://github.com/Takenori-Kusaka/harness-release-gate-guide'
NAME = 'harness-release-gate-guide'
TITLE = 'スキルを出す前の「出荷の門」'
LEAD = '自作のスキルと規則を、出す前に自分で確かめるための、設計と運用の手引き。複数の AI コーディングエージェントを動かしている実務者に向けた、根拠つきのスライド'
DESC = '契約ケースの表・場面・台本・採点・試行・検証役で「出荷の門」を作り、小さく始める手引き。合格と効果の違い、採点の読み違い、結果を見た後の変更、期間と費用を、公開プロジェクトの記録と公式文書・論文から整理した。'

TOK = json.load(open(os.path.join(ROOT, 'brand/dist/tokens.flat.json'), encoding='utf-8'))
C = {k: TOK[f'color.{v}'] for k, v in dict(bg='paper.100', card='paper.200', rule='paper.400', fg='ink.900', muted='ink.600', acc='ai.800', link='ai.700').items()}

def titles():
    out = {}
    for line in open(os.path.join(ROOT, '.tmp/slides/guide/slidemap.txt'), encoding='utf-8'):
        p = line.rstrip('\n').split('\t')
        if len(p) >= 4 and p[0].startswith('S') and p[0][1:].isdigit():
            out[int(p[0][1:])] = (p[2], p[3])
    return out

def build():
    src = os.path.join(ROOT, '.tmp/slides/guide/export/png')
    docs = os.path.join(ROOT, 'docs'); sl = os.path.join(docs, 'slides')
    os.makedirs(sl, exist_ok=True)
    for f in glob.glob(os.path.join(sl, 's*.webp')): os.remove(f)
    pngs = sorted(glob.glob(os.path.join(src, 's*.png')))
    for p in pngs:
        Image.open(p).convert('RGB').resize((1920, 1080), Image.LANCZOS).save(os.path.join(sl, os.path.basename(p)[:-4] + '.webp'), 'WEBP', quality=84, method=6)
    tt = titles()
    prs = Presentation(os.path.join(ROOT, '.tmp/slides/guide/guide.pptx')); slides = []
    for i, s in enumerate(prs.slides, 1):
        texts = []
        for sh in s.shapes:
            if sh.has_text_frame and sh.text_frame.text.strip(): texts.append(sh.text_frame.text.strip())
            if getattr(sh, 'has_table', False) and sh.has_table:
                for row in sh.table.rows: texts.append(' | '.join(c.text for c in row.cells))
        kind, title = tt.get(i, ('content', f'スライド {i}'))
        if kind == 'divider': title = f'Part {sum(1 for k in range(1, i + 1) if tt.get(k, ("",))[0] == "divider") - 1}　{title}'
        notes = s.notes_slide.notes_text_frame.text.strip() if s.has_notes_slide else ''
        slides.append(dict(n=i, kind=kind, title=title, text='\n'.join(texts), notes=notes))
    assert len(slides) == len(pngs), (len(slides), len(pngs))
    json.dump(slides, open(os.path.join(docs, 'slides.json'), 'w', encoding='utf-8'), ensure_ascii=False)

    items = '\n'.join(
        f'<section class="slide" id="s{d["n"]}"><img src="slides/s{d["n"]:03d}.webp" loading="{"eager" if d["n"] <= 2 else "lazy"}" width="1920" height="1080" alt="{html.escape(d["title"])}">'
        f'<details><summary>スライド {d["n"]} のテキストと解説</summary><div class="tx">{html.escape(d["text"])}</div>'
        + (f'<div class="nt"><b>解説</b><p>{html.escape(d["notes"])}</p></div>' if d['notes'] else '') + '</details></section>'
        for d in slides)
    toc = ''.join(f'<li class="{d["kind"]}"><a href="#s{d["n"]}">{d["n"]}. {html.escape(d["title"])}</a></li>' for d in slides)
    page = f'''<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{TITLE}</title>
<meta name="description" content="{DESC}">
<meta property="og:title" content="{TITLE}">
<meta property="og:description" content="{DESC}">
<meta property="og:image" content="slides/s001.webp">
<style>
:root{{--bg:{C['bg']};--fg:{C['fg']};--muted:{C['muted']};--card:{C['card']};--rule:{C['rule']};--acc:{C['acc']};--link:{C['link']}}}
*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);color:var(--fg);font-family:"BIZ UDPGothic","Hiragino Sans","Noto Sans JP",sans-serif;line-height:1.8}}
header,main,footer{{max-width:1100px;margin:0 auto;padding:16px}}h1{{font-size:1.45rem;margin:.4em 0;color:var(--acc)}}a{{color:var(--link)}}
.bar{{position:sticky;top:0;z-index:2;background:var(--bg);display:flex;gap:8px;align-items:center;padding:8px 16px;border-bottom:1px solid var(--rule)}}
.bar button{{font:inherit;padding:4px 12px;border-radius:4px;border:1px solid var(--rule);background:var(--card);color:var(--fg);cursor:pointer}}
.bar span{{color:var(--muted);font-size:.9rem}}
.slide{{background:var(--card);margin:0 0 24px;border:1px solid var(--rule);overflow:hidden}}
.slide img{{display:block;width:100%;height:auto}}details{{padding:8px 14px}}summary{{cursor:pointer;color:var(--muted)}}
.tx{{white-space:pre-wrap;font-size:.85rem;color:var(--muted)}}.nt p{{margin:.3em 0;font-size:.95rem}}
body.present{{overflow:hidden}}body.present header,body.present footer,body.present details{{display:none}}
body.present main{{max-width:none;padding:0}}body.present .slide{{display:none;margin:0;border:0;background:var(--bg)}}
body.present .slide.on{{display:flex;align-items:center;justify-content:center;height:calc(100vh - 49px)}}
body.present .slide.on img{{max-height:100%;width:auto;max-width:100%}}
ol{{columns:2;font-size:.9rem;padding-left:1.6em}}ol li.divider{{font-weight:700;margin-top:.4em}}@media (max-width:700px){{ol{{columns:1}}}}
</style></head><body>
<div class="bar"><button id="mode">1 枚ずつ表示</button><button id="prev" aria-label="前のスライド">←</button><button id="next" aria-label="次のスライド">→</button><span id="pos"></span></div>
<header><h1>{TITLE}</h1>
<p>{LEAD}（全 {len(slides)} 枚、2026-12 時点）。</p>
<p><a href="{REPO}">GitHub リポジトリ</a>／<a href="{REPO}/raw/main/slides/{NAME}.pdf">PDF</a>／<a href="{REPO}/raw/main/slides/{NAME}.pptx">PowerPoint（発表者ノートつき）</a>／<a href="{REPO}/tree/main/examples/first-gate">最初の門の、動く一式</a></p>
<details><summary>目次</summary><ol>{toc}</ol></details></header>
<main>{items}</main>
<footer><p>スライドと文章は CC BY 4.0、コードは MIT ライセンスです。引用・要約した論文・記事・製品資料の権利は、それぞれの著者と発行元にあります。この資料は、生成AIを使って作成し、筆者が内容を確認・修正したうえで公開しています。</p></footer>
<script>
const S=[...document.querySelectorAll('.slide')];let i=0;const pos=document.getElementById('pos');
function show(n){{i=Math.max(0,Math.min(S.length-1,n));S.forEach((s,k)=>s.classList.toggle('on',k===i));pos.textContent=(i+1)+' / '+S.length;
 if(!document.body.classList.contains('present'))S[i].scrollIntoView();history.replaceState(null,'','#s'+(i+1));}}
document.getElementById('mode').onclick=()=>{{document.body.classList.toggle('present');show(i);}};
document.getElementById('prev').onclick=()=>show(i-1);document.getElementById('next').onclick=()=>show(i+1);
addEventListener('keydown',e=>{{if(['ArrowRight','PageDown'].includes(e.key)){{e.preventDefault();show(i+1)}}if(['ArrowLeft','PageUp'].includes(e.key)){{e.preventDefault();show(i-1)}}if(e.key==='Escape')document.body.classList.remove('present')}});
let x0=null;addEventListener('touchstart',e=>x0=e.touches[0].clientX);addEventListener('touchend',e=>{{if(x0===null||!document.body.classList.contains('present'))return;const d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>50)show(i+(d<0?1:-1));x0=null}});
const h=parseInt((location.hash||'#s1').slice(2))||1;i=h-1;pos.textContent=h+' / '+S.length;S[i]&&S[i].classList.add('on');
</script></body></html>'''
    open(os.path.join(docs, 'index.html'), 'w', encoding='utf-8', newline='\n').write(page)
    open(os.path.join(docs, '.nojekyll'), 'w').close()
    print('slides', len(slides), 'size MB', round(sum(os.path.getsize(f) for f in glob.glob(sl + '/*')) / 1e6, 1))

if __name__ == '__main__':
    build()
