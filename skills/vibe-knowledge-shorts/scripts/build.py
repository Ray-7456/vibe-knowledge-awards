"""Bundle the studio and one or more trusted local scene scripts. No network."""
from pathlib import Path
import argparse, html, json, re
root = Path(__file__).resolve().parents[1] / 'assets'
p = argparse.ArgumentParser()
p.add_argument('output', type=Path)
p.add_argument('scripts', nargs='+', type=Path)
p.add_argument('--title', required=True)
p.add_argument('--portrait', action='store_true')
p.add_argument('--wipe',type=float,default=0)
p.add_argument('--force',action='store_true')
args = p.parse_args()
def read(path):
    return path.read_text(encoding='utf-8-sig')
if args.output.suffix.lower() != '.html':
    p.error('Expected an .html output')
if not all(path.suffix.lower()=='.js' for path in args.scripts):
    p.error('Supply .js files')
cfg = dict(w=900,h=1600,width=1080) if args.portrait else dict(w=1600,h=900,width=1920)
cfg['wipe']=args.wipe
src = ['const film='+json.dumps(cfg),read(root/'pen.js'),read(root/'stage.js'),*(read(s) for s in args.scripts),read(root/'player.js')]
code = re.sub(r'</script',lambda m:r'<\/script',';\n'.join(src),flags=re.I)
page = read(root/'player.html').replace('FILM_TITLE',html.escape(args.title)).replace('/*STUDIO*/',code)
with args.output.open('w' if args.force else 'x',encoding='utf-8') as f:
    f.write(page)
print(args.output.resolve())
