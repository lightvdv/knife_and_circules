"""Build the complete visual game as one release. Run with python brain/build.py."""
import json
import re
from pathlib import Path

root = Path(__file__).resolve().parent
def read(name):
    return (root / name).read_text(encoding='utf-8')

version = re.search(r"BRAIN_VERSION = '([0-9.]+)'", read('version.js'))[1]
bundle = f'// Living brain v{version}\n'
bundle += """const style = document.createElement('style')
style.textContent = %s
document.head.append(style)
document.getElementById('launch').outerHTML = %s
""" % tuple(json.dumps(read(name), ensure_ascii=False) for name in ('style.css', 'layout.html'))
bundle += '\n'.join(read(name + '.js') for name in ('version', 'model', 'sky', 'updater', 'scenes', 'stream', 'computer', 'intro', 'app'))
(root / 'game.js').write_text(bundle, encoding='utf-8')
(root / 'play.html').write_text(read('index.html'), encoding='utf-8')
