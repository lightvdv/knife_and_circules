from pathlib import Path
root=Path(__file__).resolve().parent
sky=(root.parent/'brain/sky.js').read_text()
galaxy=sky[:sky.index('function halo')]
icons=sky[sky.index('const art='):sky.index('function stroke')]
music=(root.parent/'src/music.js').read_text()
page=(root/'page.html').read_text()
film_css='#film{'+(root.parent/'brain/style.css').read_text().split('#film{')[1]
computer=(root/'computer.js').read_text()
workshop=(root.parent/'brain/style.css').read_text().split('/* Computer workshop */')[1].split('.stream #preview{')[0]
(root/'index.html').write_text(page.replace('/*css*/',workshop+film_css+(root/'style.css').read_text()).replace('/*js*/','\n'.join([galaxy,icons,music,computer,(root/'planet.js').read_text(),(root/'world.js').read_text(),(root/'projects.js').read_text(),(root/'surgery.js').read_text(),(root/'lab.js').read_text(),(root/'model.js').read_text(),(root/'scenes.js').read_text(),(root/'intro.js').read_text(),(root/'panels.js').read_text(),(root/'app.js').read_text()])))
