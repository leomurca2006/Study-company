# Construit la vitrine de présentation dans vitrine/dist : le vrai site + demo.js (avant js/) + vitrine.js/.css.
# Lancer depuis n'importe où : python vitrine/build.py ; puis publier le dossier dist comme artefact.
import shutil
from pathlib import Path

here = Path(__file__).resolve().parent
site, dist = here.parent, here / 'dist'
shutil.rmtree(dist, ignore_errors=True)
dist.mkdir()
for name in ['style.css', 'favicon.svg']:
    shutil.copy(site / name, dist / name)
for folder in ['fonts', 'sons', 'js']:
    shutil.copytree(site / folder, dist / folder)
for name in ['demo.js', 'vitrine.js', 'vitrine.css']:
    shutil.copy(here / name, dist / name)

html = (site / 'index.html').read_text(encoding='utf-8')
swaps = [
    ('<title>Chambre d\'Étude</title>', '<title>Chambre d\'Étude, la vitrine</title>\n<meta name="claude:search" content="Vitrine jouable de Chambre d\'Étude, un minuteur pomodoro en pixel art avec un compagnon. On y voit tous les compagnons, accessoires, décorations, saisons, chambres, vues et animations, et on peut tout essayer sans attendre. Ambiance de ville la nuit, violets et néons magenta et cyan.">'),
    ('<link rel="stylesheet" href="style.css">', '<link rel="stylesheet" href="style.css">\n<link rel="stylesheet" href="vitrine.css">'),
    ('<link rel="manifest" href="manifest.webmanifest">\n', ''),  # la vitrine ne s'installe pas comme appli
    ('<script src="js/donnees.js"></script>', '<script src="demo.js"></script>\n<script src="js/donnees.js"></script>'),
    ('<script src="js/demarrage.js"></script>', '<script src="js/demarrage.js"></script>\n<script src="vitrine.js"></script>'),
]
for old, new in swaps:
    assert html.count(old) == 1, old
    html = html.replace(old, new)
(dist / 'index.html').write_text(html, encoding='utf-8', newline='')
print('vitrine/dist prêt :', sum(1 for _ in dist.rglob('*') if _.is_file()), 'fichiers')
