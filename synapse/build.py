from pathlib import Path
root=Path(__file__).resolve().parent
sky=(root.parent/'brain/sky.js').read_text()
galaxy=sky[:sky.index('function halo')]
icons=sky[sky.index('const art='):sky.index('function stroke')]
music=(root.parent/'src/music.js').read_text()
page=(root/'page.html').read_text()
(root/'index.html').write_text(page.replace('/*css*/',(root/'style.css').read_text()).replace('/*js*/','\n'.join([galaxy,icons,music,(root/'model.js').read_text(),(root/'app.js').read_text()])))
