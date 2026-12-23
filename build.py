from pathlib import Path
src = Path('src')
page = (src/'page.html').read_text()
scripts = '\n'.join((src/(name+'.js')).read_text() for name in ['scene','music','model','ui'])
Path('index.html').write_text(page.replace('/*css*/',(src/'style.css').read_text()).replace('/*js*/',scripts))

mode = Path('cosmos')
page = (mode/'page.html').read_text()
scripts = '\n'.join(p.read_text() for p in [src/'music.js', mode/'model.js',mode/'scene.js',mode/'tree.js',mode/'ui.js'])
Path('cosmos.html').write_text(page.replace('/*css*/',(mode/'style.css').read_text()).replace('/*js*/',scripts))
