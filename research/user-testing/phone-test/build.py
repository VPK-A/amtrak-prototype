"""Builds the phone user test: out/index.html (the test page) and out/proto.html (the prototype plus the bridge).
Usage: python3 build.py [artifact-url]   (the URL is drawn as the QR code on wide screens)"""
import os, sys, subprocess
H = os.path.dirname(os.path.abspath(__file__)); r = lambda f: open(os.path.join(H, f)).read()
url = sys.argv[1] if len(sys.argv) > 1 else ''
qr = ''
if url:
    js = "const q=require(process.argv[1]);const c=q(0,'M');c.addData(process.argv[2]);c.make();process.stdout.write(c.createSvgTag({cellSize:4,margin:0,scalable:true}));"
    qr = subprocess.run(['node', '-e', js, os.path.join(H, 'qrgen.cjs'), url], capture_output=True, text=True, check=True).stdout
os.makedirs(os.path.join(H, 'out'), exist_ok=True)
body = r('body.html').replace('<!--QR-->', qr).replace('<!--URL-->', url)
page = ('<title>Train booking test</title>\n<meta name="claude:search" content="User test of the train booking prototype: Sprint 5 results and Sprint 6 accommodations, phone tasks and questions">\n'
        '<meta name="claude:viewport-fit-sides" content="cover">\n<style>\n' + r('shell.css') + '@media (min-width:760px){#task{align-items:center}.bar,.frame{width:430px}}\n</style>\n'
        + body + '\n<script>\n' + r('tasks.js') + '\n' + r('app.js') + '\n</script>\n')
open(os.path.join(H, 'out', 'index.html'), 'w').write(page)
proto = open(os.path.join(H, '..', '..', '..', 'prototypes', 'sprint4', 'index.html')).read()
i = proto.rfind('</body>'); assert i > 0
proto = proto[:i] + '<script>' + r('bridge.js') + '</script>' + proto[i:]
open(os.path.join(H, 'out', 'proto.html'), 'w').write(proto.replace('<title>Sprint 4 Exploration</title>', '<title>Train booking test</title>'))
print(len(page), len(proto), 'AIza:', (page + proto).count('AIza'))
