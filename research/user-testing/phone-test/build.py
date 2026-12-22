"""Builds the phone user test: out/index.html (the test page), out/img (the design screens) and out/test.html (local preview).
Usage: python3 build.py [artifact-url]   (the URL is drawn as the QR code on wide screens)"""
import os, sys, subprocess
H = os.path.dirname(os.path.abspath(__file__)); r = lambda f: open(os.path.join(H, f)).read()
url = sys.argv[1] if len(sys.argv) > 1 else ''
BROWSER = '#no_universal_links'  # claude.ai's iPhone link rules leave links with this ending in the browser instead of the Claude app
qr = ''
if url:
    js = "const q=require(process.argv[1]);const c=q(0,'M');c.addData(process.argv[2]);c.make();process.stdout.write(c.createSvgTag({cellSize:4,margin:0,scalable:true}));"
    qr = subprocess.run(['node', '-e', js, os.path.join(H, 'qrgen.cjs'), url + BROWSER], capture_output=True, text=True, check=True).stdout
os.makedirs(os.path.join(H, 'out'), exist_ok=True)
body = r('body.html').replace('<!--QR-->', qr).replace('<!--URL-->', url)
page = ('<title>Train booking test</title>\n<meta name="claude:search" content="User test of the train booking prototype: Sprint 5 results and Sprint 6 accommodations, phone tasks and questions">\n'
        '<meta name="claude:viewport-fit-sides" content="cover">\n<style>\n' + r('shell.css') + '@media (min-width:760px){#task{align-items:center}.bar,.frame{width:430px}}\n</style>\n'
        + body + '\n<script>\nvar ART_URL = ' + __import__('json').dumps(url) + ';\n' + r('qrgen.cjs') + '\n' + r('tasks.js') + '\n' + r('app.js') + '\n</script>\n')
open(os.path.join(H, 'out', 'index.html'), 'w').write(page)
import shutil
shutil.copytree(os.path.join(H, 'img'), os.path.join(H, 'out', 'img'), dirs_exist_ok=True)
proto = open(os.path.join(H, '..', '..', '..', 'prototypes', 'sprint4', 'index.html')).read()
i = proto.rfind('</body>'); assert i > 0
proto = proto[:i] + '<style>' + r('figlayer.css') + r('figlayer2.css') + r('figlayer3.css') + '</style><script>' + r('figlayer.js') + '\n' + r('figlayer2.js') + '\n' + r('figlayer3.js') + '\n' + r('bridge.js') + '</script>' + proto[i:]
open(os.path.join(H, 'out', 'proto.html'), 'w').write(proto.replace('<title>Sprint 4 Exploration</title>', '<title>Train booking test</title>'))
open(os.path.join(H, 'out', 'test.html'), 'w').write('<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>' + page + '</body></html>')
print(len(page), len(proto), 'AIza:', (page + proto).count('AIza'))
