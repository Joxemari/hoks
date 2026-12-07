/* hojas — hoja comparativa: una fila por semilla, una columna por opción,
 * la opción actual marcada. Config en JSON:
 *   { "title": "...", "out": "x.png", "format": "horizontal", "algo": "<ruta opcional>",
 *     "rows": [ { "seed": 1, "pal": "auto"|"<nombre>", "params": {}, "note": "" } ],
 *     "cols": [ { "label": "A · hoy", "params": {}, "current": true } ] }
 *   node sketches/plls/verificacion/hojas.mjs config.json
 * Las miniaturas se pintan con grano, al tamaño de la web (760 de lado corto).
 * Necesita Python 3 con Pillow para montar la hoja.
 */
import fs from 'fs'; import path from 'path'; import os from 'os'; import { execFileSync } from 'child_process';
import { open, FORMATS } from './rig.mjs';
const cfg = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const r = await open({ algo: cfg.algo ? fs.readFileSync(cfg.algo, 'utf8') : undefined, plain: true });
const [W, H] = FORMATS[cfg.format || 'horizontal'];
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'plls-hoja-')), cells = [];
for (const [i, row] of cfg.rows.entries()) for (const [j, col] of cfg.cols.entries()) {
  const url = await r.page.evaluate(([s, W, H, P, pal]) => pJpg(s, W, H, P, pal, 0.88), [row.seed, W, H, { ...(row.params || {}), ...(col.params || {}) }, row.pal || 'auto']);
  const f = path.join(tmp, `${i}_${j}.jpg`); fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); cells.push([i, j, f]);
}
await r.close();
const py = `
import json,sys
from PIL import Image, ImageDraw, ImageFont
cfg=json.load(open(sys.argv[1])); cells=json.load(open(sys.argv[2]))
def F(sz,b=False):
    try: return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono%s.ttf'%('-Bold' if b else ''),sz)
    except Exception: return ImageFont.load_default()
f,fb,fs_=F(16),F(17,True),F(14)
nr,nc=len(cfg['rows']),len(cfg['cols'])
tw=int(cfg.get('thumb',380)); im0=Image.open(cells[0][2]); th=int(tw*im0.height/im0.width)
L,P,T,CH=250,14,90,40
img=Image.new('RGB',(L+nc*(tw+P)+P, T+nr*(th+P)+P+40),'#ffffff'); d=ImageDraw.Draw(img)
d.text((P,12),cfg['title'],fill='#111',font=fb)
if cfg.get('subtitle'): d.text((P,36),cfg['subtitle'],fill='#555',font=fs_)
for j,c in enumerate(cfg['cols']):
    x=L+j*(tw+P); lab=c['label']+('   ◀ ACTUAL' if c.get('current') else '')
    d.text((x,T-28),lab,fill='#c0392b' if c.get('current') else '#111',font=fb)
for i,j,fn in cells:
    x=L+j*(tw+P); y=T+i*(th+P); t=Image.open(fn).resize((tw,th),Image.LANCZOS); img.paste(t,(x,y))
    c=cfg['cols'][j]; d.rectangle([x-2,y-2,x+tw+1,y+th+1],outline='#c0392b' if c.get('current') else '#d0d0d0',width=3 if c.get('current') else 1)
for i,r in enumerate(cfg['rows']):
    y=T+i*(th+P)
    d.text((P,y+4),'#%d'%r['seed'],fill='#111',font=f)
    yy=y+28
    import textwrap
    for para in (r.get('note') or '').split('\\n'):
        for line in textwrap.wrap(para,26) or ['']:
            d.text((P,yy),line,fill='#555',font=fs_); yy+=20
import textwrap
fl=[l for para in (cfg.get('footer') or '').split('\\n') for l in (textwrap.wrap(para,int((img.width-2*P)/8.6)) or [''])]
if fl:
    ext=Image.new('RGB',(img.width,img.height+22*len(fl)),'#fff'); ext.paste(img,(0,0)); img=ext; d=ImageDraw.Draw(img)
    for k,l in enumerate(fl): d.text((P,img.height-22*len(fl)-30+22*k),l,fill='#555',font=fs_)
img.save(cfg['out'])
`;
fs.writeFileSync(path.join(tmp, 'm.py'), py); fs.writeFileSync(path.join(tmp, 'cells.json'), JSON.stringify(cells));
execFileSync('python3', [path.join(tmp, 'm.py'), process.argv[2], path.join(tmp, 'cells.json')], { stdio: 'inherit' });
fs.rmSync(tmp, { recursive: true, force: true });
console.log('hoja:', cfg.out);
