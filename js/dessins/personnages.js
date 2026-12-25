// ---------- Animaux de saison (Chat de Noël et sa bande) ----------
// Corps immobile, calculé une fois ; seul l'objet de saison s'anime. Une couche = [forme (x, y) => bool, [contour, ombre, base, reflet]] ou [x, y, grille de PXC].
const ovale = (cx, cy, rx, ry, poils = 0) => (x, y) => ((x - cx) / (rx + [0, .9, -.3, 1.3, .2][y % 5] * poils)) ** 2 + ((y - cy) / ry) ** 2 < .97; // poils : bords en mèches
const poly = (...pts) => (x, y) => pts.reduce((d, [x1, y1], i) => { const [x2, y2] = pts[(i + 1) % pts.length]; return y1 > y !== y2 > y && x < (x2 - x1) * (y - y1) / (y2 - y1) + x1 ? !d : d; }, false);
const ou = (...f) => (x, y) => f.some(g => g(x, y)), sauf = (a, b) => (x, y) => a(x, y) && !b(x, y), et = (a, b) => (x, y) => a(x, y) && b(x, y);
const miroir = (c, f) => (x, y) => f(x, y) || f(2 * c - x, y);
const sculpte = (w, h, couches) => {
  const px = new Map();
  couches.forEach(([a, b, c]) => {
    if (c) return c.forEach((r, j) => [...r].forEach((ch, i) => ch !== '.' && px.set((b + j) * w + a + i, PXC[ch])));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (a(x, y)) px.set(y * w + x, b[!(a(x - 1, y) && a(x + 1, y) && a(x, y - 1) && a(x, y + 1)) ? 0 : !(a(x + 2, y + 1) && a(x + 1, y + 3)) ? 1 : !(a(x - 2, y - 1) && a(x - 1, y - 2)) ? 3 : 2]);
  });
  return [...px].map(([k, c]) => [k % w, k / w | 0, c]);
};
const poseBete = (g, l, n, dy = 0) => l.forEach(([x, y, c]) => g.p(x, y + dy, n && CHAT_NUIT[c] || c)); // la nuit, seuls les pelages sombres changent
const ombreSol = (g, cx, cy, rx) => { for (let x = cx - rx; x <= cx + rx; x++) for (let y = cy - 3; y <= cy + 3; y++) if (((x - cx) / rx) ** 2 + ((y - cy) / 3) ** 2 < .97) g.p(x, y, '#2D1A6250'); };
const grille = (g, x, y, rows, map = {}) => rows.forEach((r, j) => [...r].forEach((ch, i) => ch !== '.' && g.p(x + i, y + j, map[ch] || PXC[ch])));
const eclat = (g, x, y, a, c = '#FFD99A') => { if (a < 0 || a > 4) return; const r = 2 - Math.abs(a - 2); g.rect(x - r, y, 2 * r + 1, 1, c); g.rect(x, y - r, 1, 2 * r + 1, c); g.p(x, y, '#FFF7FE'); }; // étincelle en croix, 5 images
const CREME = ['#C9A6E4', '#E7CFF5', '#FBE9FF', '#FFF7FE'], NUIT_POIL = ['#110927', '#150B31', '#201246', '#2D1A62'];

const HIBOU = sculpte(64, 72, (P => [
  [miroir(32, poly([12, 14], [14, 36], [29, 25])), P], [ovale(32, 45, 19, 22), P],
  [miroir(32, poly([15, 20], [17, 28], [23, 25])), ['#4B1A72', '#4B1A72', '#4B1A72', '#4B1A72']],
  [ovale(32, 53, 12, 13), CREME],
  [25, 47, ['.v...v...v.', 'v.v.v.v.v.v']], [27, 53, ['.v...v...', 'v.v.v.v..']], [28, 59, ['..v...v..', '.v.v.v.v.']],
  [miroir(32, ovale(12, 49, 5, 14)), ['#4B1A72', '#4B1A72', '#74449B', '#8E5BB5']],
  [miroir(32, ovale(23, 34, 9.5, 9.5)), CREME], [miroir(32, ovale(23, 34, 7, 7)), ['#E8943A', '#FFC46B', '#FFC46B', '#FFD99A']], [miroir(32, ovale(23, 34, 5, 5)), ['#150B31', '#150B31', '#150B31', '#150B31']],
  [30, 37, ['.ooo.', '.ooO.', '.oOO.', '..O..']],
  [miroir(32, ovale(25, 67, 4.5, 2.4)), ['#E8943A', '#E8943A', '#FFC46B', '#FFD99A']],
  [23, 67, ['O..O', 'O..O']], [37, 67, ['O..O', 'O..O']],
  [poly([32, 2], [23, 24], [42, 24]), ['#A3205A', '#A3205A', '#FF4FD8', '#FFB8EE']],
]) (['#4B1A72', '#74449B', '#8E5BB5', '#C9A6E4']));
const LAPIN = sculpte(68, 78, (P => [
  [ovale(43, 65, 5, 5, .5), P], [ou(ovale(20, 20, 4.8, 15), ovale(35, 20, 4.8, 15)), P], [ou(ovale(20, 21, 2, 11), ovale(35, 21, 2, 11)), ['#FFB8EE', '#FF8FE6', '#FFB8EE', '#FFB8EE']],
  [ovale(28, 61, 15.5, 13), P], [miroir(28, ovale(20, 72, 7, 3.6)), P], [ovale(28, 42, 15.5, 12.5), P], 
  [18, 38, ['.kk..............kk.', 'kwwk............kwwk', 'kwKk............kwKk', 'kKKk............kKKk', '.kk..............kk.']],
  [15, 45, ['rrr....................rrr', '.r......................r.']], [26, 43, ['PPPPP', '.PPP.', '..v..', 'v.v.v', '.v.v.']],
  [miroir(28, ovale(22, 60, 3.4, 5)), P],
])(['#B58AD1', '#E7CFF5', '#FFF7FE', '#FFFFFF']));
const RENARD = sculpte(76, 58, ((P, B) => [
  [ovale(44, 38, 28, 15.5, .6), P],
  [ou(ovale(48, 48, 24, 7.5, .6), ovale(26, 50, 14, 6)), P], [et(ou(ovale(48, 48, 24, 7.5), ovale(26, 50, 14, 6)), (x, y) => x < 27 + y % 3 * 2), B],
  [miroir(24, poly([9, 14], [8, 34], [22, 27])), P], [miroir(24, poly([11, 19], [11, 29], [18, 27])), ['#7A2350', '#7A2350', '#7A2350', '#7A2350']],
  [ou(ovale(24, 34, 16, 10, .7), poly([9, 37], [40, 37], [25, 50])), P], [miroir(24, poly([8, 37], [19, 38], [23, 48], [17, 45])), B], [ovale(24, 43, 5, 5), B],
  [13, 35, ['k....k', '.kkkk.']], [30, 35, ['k....k', '.kkkk.']], [22, 40, ['kkkkk', '.kkk.', '..k..']], [12, 39, ['rrr', '...']], [35, 39, ['rrr']],
])(['#A8433F', '#D9703A', '#F2924A', '#FFC46B'], ['#FFD9C4', '#FFD9C4', '#FFF1E6', '#FFF7FE']));
const LOUTRE_RAYURE = (x, y) => Math.floor((Math.atan2((y - 44) * 2, x - 36) + Math.PI) / Math.PI * 5) % 2; // rayures de la bouée
const [LOUTRE_FOND, LOUTRE] = ((P, B) => {
  const bouee = ovale(36, 45, 27, 12.5), trou = ovale(36, 40, 17, 5), rose = ['#A3205A', '#D93BB0', '#FF4FD8', '#FFB8EE'];
  const anneau = f => [[f, rose], [et(f, (x, y) => LOUTRE_RAYURE(x, y) && f(x - 1, y) && f(x + 1, y) && f(x, y - 1) && f(x, y + 1)), ['#FFF7FE', '#E7CFF5', '#FFF7FE', '#FFFFFF']]];
  return [sculpte(72, 66, [...anneau(sauf(bouee, trou))]), sculpte(72, 66, [
    [poly([12, 40], [3, 30], [5, 25], [11, 29], [20, 41]), P], [ovale(36, 36, 12.5, 15), P], [ovale(36, 38, 8, 10), B],
    ...anneau(et(sauf(bouee, trou), (x, y) => y > 41)),
    [miroir(36, ovale(22.5, 12, 3.4, 3.4)), P], [ovale(36, 19.5, 15, 10.5), P], [ou(ovale(31, 25, 6.5, 5), ovale(41, 25, 6.5, 5)), B],
    [34, 20, ['kkkkk', 'kkkkk', '.kkk.', '..k..', 'k.k.k', '.k.k.']], [27, 25, ['v............v', '..............', '.v..........v.']],
    [ou(ovale(21, 41, 6, 3.6), ovale(54, 35, 3.6, 6), poly([44, 32], [52, 41], [57, 39], [46, 27])), P],
    [miroir(36, ovale(28, 53, 4.6, 5)), P], [miroir(36, ovale(28, 53.5, 2, 2.4)), ['#FF8FE6', '#FF8FE6', '#FFB8EE', '#FFB8EE']],
  ])];
})(['#5E2F5C', '#8F5468', '#B0776F', '#D6A48C'], ['#D9A58F', '#FFD9C4', '#FFE9DB', '#FFF7FE']);
const ECUREUIL = sculpte(68, 72, ((P, B) => [
  [sauf(ou(ovale(48, 46, 12, 18, .8), ovale(51, 24, 13, 13, .8)), ovale(40, 29, 5, 6)), P], [ou(ovale(49, 45, 4, 12), ovale(52, 24, 5.5, 6.5)), ['#F2A45F', '#F2A45F', '#FFC46B', '#FFD99A']],
  [ovale(27, 53, 14, 14.5, .5), P], [ovale(26, 55, 8, 10), B], [miroir(26, ovale(18, 66, 7, 3.4)), P],
  [miroir(26, poly([15, 9], [13, 24], [22, 19])), P], [miroir(26, poly([16, 15], [15, 20], [18, 19])), ['#7A2350', '#7A2350', '#7A2350', '#7A2350']],
  [ovale(26, 28, 14.5, 11, .4), P], [miroir(26, ovale(18, 33, 5.5, 4.5)), B], [ovale(26, 33, 6, 4), B],
  [17, 25, ['.kk............kk.', 'kwwk..........kwwk', 'kwKk..........kwKk', 'kKKk..........kKKk', '.kk............kk.']], [24, 30, ['kkkk', '.kk.', 'k..k', '.kk.']], [13, 32, ['ppp']], [37, 32, ['ppp']],
  [21, 47, ['.....kk....', '....kk.....', '..kkkkkkk..', '.kVvVvVvVk.', 'kVvVvVvVvVk', 'kkkkkkkkkkk', '.koyooooOk.', '.koyooooOk.', '.kooooooOk.', '..koooOOk..', '...koOOk...', '....kkk....']],
  [ou(ovale(19, 57, 3.6, 3), ovale(33, 57, 3.6, 3)), P],
])(['#8A3350', '#B85543', '#D97A4A', '#F2A45F'], ['#FFD9C4', '#FFD9C4', '#FFE9DB', '#FFF7FE']));
const CITROUILLE = sculpte(66, 78, (P => [
  [ou(ovale(12, 60, 11, 14), ovale(54, 60, 11, 14)), P], [ou(ovale(21, 60, 11, 15.5), ovale(45, 60, 11, 15.5)), P], [ovale(33, 60, 11, 16.5), ['#D9702F', ...P.slice(1)]],
])(['#9C3F2E', '#D9702F', '#F2924A', '#FFC46B']));
const LANTERNE_FACE = (() => { // découpe de la citrouille : deux yeux, un nez, un sourire à dents
  const f = ou(miroir(33, poly([24, 51], [18, 59], [29, 59])), poly([33, 58], [30, 62], [37, 62]), sauf(sauf(ovale(33, 60, 18, 12), ovale(33, 57, 21, 8)), (x, y) => y < 67 && [23, 24, 25, 41, 42, 43].includes(x) || y > 68 && [28, 29, 37, 38].includes(x))), l = [];
  for (let y = 48; y < 76; y++) for (let x = 10; x < 58; x++) if (f(x, y)) l.push([x, y]);
  return l;
})();
const CHAT_CITROUILLE = (() => {
  const l = CHAT_NOEL.filter(([x, y]) => y < 36 && x < 43).map(([x, y, c]) => [x + 6, y + 11, c]);
  return [...l, ...sculpte(66, 78, [[miroir(33, ovale(23, 48, 5, 3.6)), NUIT_POIL], [20, 49, ['.K.K.K..............K.K.K.']], [ovale(33, 24, 9, 4.4), ['#9C3F2E', '#D9702F', '#F2924A', '#FFC46B']], [28, 21, ['O...O....O', 'O...O....O', '.O...O..O.']], [33, 14, ['.GGg', '.GG.', 'GGG.', '.GG.', '.GGG', 'GGGG']]])];
})();
const PANDA = sculpte(76, 76, ((N, B) => [
  [miroir(38, ovale(24, 20, 5.6, 5.6)), N], [ovale(38, 58, 20, 14), N], [ovale(38, 33, 17.5, 14, .3), B],
  [ovale(30, 33, 5, 5.5), N], [ovale(46, 33, 5, 5.5), N], [28, 31, ['www', 'wKK', '.KK']], [45, 31, ['www', 'wKK', '.KK']],
  [36, 37, ['kkkkk', '.kkk.', '..k..', 'k.k.k', '.k.k.']], [22, 39, ['ppp']], [51, 39, ['ppp']],
])(NUIT_POIL, ['#B58AD1', '#E7CFF5', '#FFF7FE', '#FFFFFF']));
// feuilles : coins, couleur ; du fond vers le devant
const PANDA_TAS = sculpte(76, 76, [
  [[6, 58], [36, 50], [40, 66], [8, 72], 0], [[70, 57], [42, 49], [36, 66], [69, 73], 0], [[15, 53], [38, 58], [34, 74], [9, 70], 1], [[62, 54], [40, 58], [42, 74], [68, 70], 2], [[26, 56], [51, 54], [53, 73], [25, 74], 0],
].flatMap(([a, b, c, d, k]) => [[poly(a, b, c, d), [['#8E5BB5', '#E7CFF5', '#FFF7FE', '#FFF7FE'], ['#8E5BB5', '#F4B5E8', '#FFD9F5', '#FFE9FA'], ['#3A8FB8', '#BFF6FF', '#D9F7FF', '#EFFDFF']][k]]]).concat([
  [29, 59, ['PPPPPPPPP....', '.............', 'LLLLLLLLLLLLLLLLLL', '..', 'LLLLLLLLLLLLLLL', '..', 'LLLLLLLLLLLLLLLLL', '..', 'LLLLLLLLL..CCCC']], [12, 60, ['LLLLLLLL', '..', 'LLLLLLLLL', '..', 'LLLLLLL']], [56, 61, ['VVVVVVV', '..', 'VVVVVVVV', '..', 'VVVVV']],
  [miroir(38, ovale(20, 54, 6, 4)), NUIT_POIL],
]));
const CHAT = { // vue Marché aux épices : tourné vers la droite ; k pelage, e œil, t queue
  a: ['t.......k.k', '.t......kek', '..kkkkkkkkk', '..kkkkkkk..', '..k.k..k.k.'],
  b: ['t.......k.k', '.t......kek', '..kkkkkkkkk', '..kkkkkkk..', '...k....k..'],
  assis: ['....k.k', '....kek', '...kkk.', '..kkkk.', '.kkkkk.', 'tkkkkk.'],
  assis2: ['....k.k', '....kek', '...kkk.', 't.kkkk.', 't.kkkk.', '.kkkkk.'],
};
console.assert(MARS_ROVER[0] > 13 && MARS_ROVER[1] + MARS_ROVER[2] + 6 < 56 && SOUK_LANTERNES.every(x => x + 3 < 56 && soukFil(x) + 7 < 21), 'vues Base martienne et Marché aux épices : à gauche de la bulle, hors du croisillon');
const MOULIN_ROUE = [33, 26, 9], MOULIN_EAU = 37; // vue Moulin à eau : la roue (centre, rayon ; les aubes dépassent de 2), la surface de la rivière
const CANARD = ['....hh.', '....heb', 'c...hh.', 'ccwwcc.', '.cccc..']; // vue Moulin à eau : tourné vers la droite ; h tête, e œil, b bec, c corps, w aile
const BARQUE = ['.....hh.....', '.....rr.....', '....rrrr....', 'BBBBBBBBBBBB', '.bbbbbbbbbb.', '..bbbbbbbb..']; // vue Moulin à eau : h tête, r rameur, B plat-bord, b coque
const FEUILLE = ['.lll.', 'lvvll', '.lll.', '...v.']; // vue Moulin à eau : la feuille qui dérive ; v nervure et queue
const ENFANT = { // vue Cour d'école : c cheveux, h visage, a bras, S haut, j bas, l jambes, B livre
  debout: ['.c.', '.h.', 'aSa', '.S.', '.j.', 'l.l'],
  bras: ['aca', 'aha', '.S.', '.S.', '.j.', 'l.l'],
  pied: ['.c.', '.h.', 'aSa', '.S.', '.j.', '.l.'],
  assis: ['.c..', '.h..', 'BBS.', '.SS.', '.jjj', '...l'],
};
const ECOLE_MARELLE = [6, 10, 14, 18, 22, 26, 30, 34], ECOLE_FEN = [17, 23, 34, 40]; // vue Cour d'école : bords des cases de la marelle (y = 35 à 41 ; 4/5 et 7/8 doubles, puis le ciel), colonnes des fenêtres (rangées y = 16 et 24)
console.assert(MOULIN_ROUE[0] + MOULIN_ROUE[2] + 3 < 56 && MOULIN_ROUE[1] + MOULIN_ROUE[2] + 2 >= MOULIN_EAU && MOULIN_ROUE[1] - MOULIN_ROUE[2] - 2 > 13 && ECOLE_MARELLE.at(-1) < 38, 'vues Moulin à eau et Cour d\'école : la roue trempe dans la rivière sous le bief, à gauche de la bulle');
const vigneTop = x => 20 + Math.round(Math.sin(x * .05 + 1) * 2), vigneChemin = x => 30 + Math.round(Math.sin(x * .05)); // vue Vignoble : crête du coteau, chemin (2 rangées)
const VIGNE_RANGS = [[0, 1], [2, 1], [5, 2], [9, 2], [14, 3], [20, 3], [27, 4], [35, 4]], VIGNE_FEN = [[7, 20], [13, 20], [17, 13]]; // vue Vignoble : rangs de vigne (écart sous la crête, épaisseur ; de plus en plus larges vers le bas), fenêtres du mas
const TRACTEUR = ['....ccc..', '....cgc..', '.e..cgc..', '.bbbbbbb.', 'bbbbbbbbb', '.bb..WWW.', '.ww..WtW.', '.ww..WWW.']; // vue Vignoble : tourné vers la gauche ; c cabine, g vitre, e pot, b carrosserie, w/W roues, t moyeu
const REMORQUE = ['.rRr.rRr.', 'rrrrrrrrr', 'kkkkkkkkk', 'kkkkkkkkk', '.WW...WW.', '.WW...WW.']; // r/R raisin, k caisse, W roues
const VENDANGEUR = { // vue Vignoble : H chapeau de paille, h visage, a bras, S chemise, l jambes ; B hotte, g raisin (tournés vers la gauche)
  debout: ['HHH', '.h.', 'aSa', '.S.', '.S.', 'l.l'], cueille: ['...', 'HHH', '.hS', 'aSS', '.S.', 'l.l'],
  hotte: ['...gg', 'HHHBB', '.h.BB', 'aSSBB', '.SS..', 'l..l.'], hotte2: ['...gg', 'HHHBB', '.h.BB', 'aSSBB', '.SS..', '.ll..'],
};
const RUINES_COL = 25, RUINES_HAUT = [11, 10, 10, 11, 12]; // vue Ruines antiques : la grande colonne brisée (x de gauche, sommet de chaque pixel de large)
const LEZARD = { pose: ['.hh.l..l...', 'hehbbbbbttt', '....l..l...'], court: ['.hh..l..l..', 'hehbbbbbttt', '...l..l....'] }; // tourné vers la gauche ; h tête, e œil, b corps et pattes, t queue
const CHOUETTE = ['o...o', 'ooooo', 'oEoEo', 'obbbo', '.bbb.']; // o plumes, E yeux, b ventre
console.assert([...Array(96).keys()].every(x => vigneTop(x) + 6 < vigneChemin(x) && vigneChemin(x) + 1 < 42) && [TRACTEUR, REMORQUE, CHOUETTE, ...Object.values(VENDANGEUR), ...Object.values(LEZARD)].every(s => s.every(r => r.length === s[0].length)) && RUINES_COL + RUINES_HAUT.length < 56 && Math.min(...RUINES_HAUT) - CHOUETTE.length >= 0, 'vues Vignoble et Ruines antiques : le chemin sous les rangs, au-dessus du bas coupé ; la colonne à gauche de la bulle');
const oasisDune = x => 20 + Math.round(Math.sin(x * .07) * 2.5 + Math.sin(x * .19 + 1)); // vue Oasis : la crête des dunes du fond, où passe la caravane
const OASIS_PALMIERS = [[14, 14, 12], [38, 12, 41]], OASIS_BASSIN = [27, 34, 11, 3]; // vue Oasis : haut du tronc (x, y) et pied (x, au sol y 36) des palmiers ; bassin (centre, demi-largeur, demi-hauteur)
const oasisEau = (x, y, d = 0) => ((x + .5 - OASIS_BASSIN[0]) / (OASIS_BASSIN[2] + d)) ** 2 + ((y + .5 - OASIS_BASSIN[1]) / (OASIS_BASSIN[3] + d * .4)) ** 2 <= 1; // dans le bassin (d > 0 : sa berge d'herbe)
const DROMADAIRE = { // vue Oasis : tourné vers la gauche ; h tête et cou, s couverture sur la bosse, b corps, t queue, l pattes
  a: ['.hh.......', 'hhh...ss..', '..h..bbbb.', '..hbbbbbbb', '...bbbbbbt', '...bbbbbb.', '...l.l.l.l', '...l.l.l.l'],
  b: ['.hh.......', 'hhh...ss..', '..h..bbbb.', '..hbbbbbbb', '...bbbbbbt', '...bbbbbb.', '....l.ll..', '....l.ll..'],
};
const CHAMELIER = { a: ['.H.', '.h.', 'SSS', '.S.', '.S.', 'l.l'], b: ['.H.', '.h.', 'SSS', '.S.', '.S.', '.l.'] }; // H turban, h visage, S robe, l jambes
const RUCHES = [[16, '#BFF6FF'], [27, '#F4B5E8'], [38, '#FFD99A']]; // vue Rucher : bord gauche et couleur de jour de chaque ruche (8 de large, toit en y 25, planche d'envol en y 36)
const HERISSON = { a: ['...ssss.', '.sSsSsss', 'nffsssss', '..l..l..'], b: ['...ssss.', '.sSsSsss', 'nffsssss', '.l..l...'] }; // vue Rucher, la nuit : tourné vers la gauche ; s/S piquants, f museau, n nez, l pattes
console.assert([...Array(96).keys()].every(x => oasisDune(x) >= 16 && oasisDune(x) <= 24) && OASIS_PALMIERS.every(([x, y, b]) => x + 9 < 48 && (b < OASIS_BASSIN[0] - OASIS_BASSIN[2] - 1 || b > OASIS_BASSIN[0] + OASIS_BASSIN[2] + 1)) && [...Object.values(DROMADAIRE), ...Object.values(CHAMELIER), ...Object.values(HERISSON)].every(s => s.every(r => r.length === s[0].length)) && RUCHES.every(([x]) => x + 9 < 48), 'vues Oasis et Rucher : la caravane sur les dunes, les palmiers hors du bassin et à gauche du croisillon, les ruches à gauche');
const FOURMIS = [[6, 1], [6, 4], [10, 4], [10, 7], [3, 7], [3, 10], [11, 10], [11, 12], [2, 12]].reduce((a, [x, y], i, l) => { if (i) { const [px, py] = l[i - 1]; for (let k = 1, n = Math.abs(x - px) + Math.abs(y - py); k <= n; k++) a.push([px + Math.sign(x - px) * k, py + Math.sign(y - py) * k]); } else a.push([x, y]); return a; }, []); // fourmilière : le tracé des galeries, case par case
const ponTablier = x => x < 12 ? 8 + (12 - x) * 1.2 : x > 44 ? 8 + (x - 44) * 1.2 : 8 + 14 * (1 - ((x - 28) / 16) ** 2); // vue Pont : hauteur du câble porteur
const MOULINS = [[16, 18], [38, 22], [80, 20]]; // vue Moulins à vent : moyeu des ailes (x, y)
const MATRIOCHKAS = [SPR.matriochka, ['...kkk...', '..kgggk..', '.kgsssgk.', '.gsksksg.', '.gpsRspg.', '.kgsssgk.', '.kogggok.', 'koowwwook', 'koowPwook', 'koowwwook', '.koooook.', '..kkkkk..'],
  ['..kkk..', '.kPPPk.', '.PkskP.', '.PpspP.', '.kPPPk.', 'kCCwCCk', 'kCwywCk', 'kCCwCCk', '.kkkkk.'], ['.kkk.', 'koook', 'oksko', 'kpspk', 'kgggk', 'kgwgk', '.kkk.'], ['.k.', 'ksk', 'kPk', 'kPk', '.k.']]; // matriochkas, de la plus grande à la plus petite
const MATRIO_X = [0, 9, 16, 22, 26]; // leur place sur l'étagère : les grandes se chevauchent un peu, les petites se touchent
console.assert(MATRIOCHKAS.every((d, i) => d.every(r => r.length === d[0].length && [...r].every(ch => ch === '.' || PXC[ch])) && (!i || d.length < MATRIOCHKAS[i - 1].length && MATRIO_X[i] < MATRIO_X[i - 1] + MATRIOCHKAS[i - 1][0].length)), 'matriochkas : de plus en plus petites, côte à côte');
const TRAIN_OVAL = (() => { // petit train : un point par pixel parcouru sur l'ovale (centre 15, 13), dans le sens de la marche (vers la gauche sur la voie du fond)
  const pts = []; let d = 0, o = [25, 13];
  for (let i = 0; i <= 720; i++) { const a = -i * Math.PI / 360, q = [15 + 10 * Math.cos(a), 13 + 3 * Math.sin(a)]; d += Math.hypot(q[0] - o[0], q[1] - o[1]); o = q; if (d >= pts.length) pts.push(q); }
  return pts;
})();
const TRAIN_STOP = TRAIN_OVAL.findIndex(([x, y]) => y < 13 && x < 10.5); // la locomotive sous l'auvent de la gare
console.assert(TRAIN_OVAL.length > 40 && TRAIN_STOP > 0, 'petit train : circuit et gare');
// Chambres à pignon (chalet, tente, mansarde) : un seul dessin de 136 × h pixels en haut du mur, aussi large que lui ; la nuit, un second calque de lumières scintille.
// Caché pendant une saison, qui change le mur, mais visible sur la pastille de la Boutique.
const pignon = (sel, h, t, lumieres) => {
  const mur = `${sel}:is([data-saison=""], .room-swatch) .wall`, fond = f => `content: ""; position: absolute; left: 0; right: 0; top: 0; height: ${h * PX_EM}em; background: ${pxURL(136, h, (x, y) => f(x < 68 ? x : 135 - x, y, x))} 0 0 / 100% 100%;`; // f(m, y, x) : m = distance au bord le plus proche
  return `${mur}::before { ${fond(t)} }` + (lumieres ? ` ${mur}::after { ${fond(lumieres)} filter: drop-shadow(0 0 .3em #FFC46B); animation: twinkle 3.2s ease-in-out infinite; }` : '');
};
const CHALET_COEUR = ['.k.k.', 'kkkkk', '.kkk.', '..k..'];
const chaletBas = m => Math.floor((67.5 - m) * .62) - 4; // dessous du chevron ; les deux pentes se rejoignent juste au-dessus du cadre, pour que le minuteur reste lisible
const chaletGuirlande = m => Math.floor(1.5 + chaletBas(m) + 2.6 * Math.sin((m + 3) * Math.PI / 16) ** 2); // branche de sapin en festons sous le chevron
const chaletAmpoule = (m, y) => m > 3 && m < 54 && (m - 4) % 8 < 2 && [2, 3].includes(y - chaletGuirlande(m - (m - 4) % 8));
const tenteBord = m => 4 + 36 * ((67.5 - m) / 67.5) ** .85; // la toile du toit : raide au mât, plus molle vers les bords
const tenteFeston = m => Math.round(tenteBord(m)) + Math.round(4 + 4.5 * Math.sqrt(1 - (((m + 2) % 11 - 5) / 5.6) ** 2)); // bas des festons
const TENTE_ETOILES = [[8, 9], [22, 14], [34, 5], [15, 25], [4, 32], [45, 8]]; // brodées sur la toile
const mansardeBord = m => m > 40 ? (67.5 - m) * .44 - 3 : 9 + (40 - m) * 1.2; // le brisis (raide) puis le terrasson (doux)
const MANSARDE_ETOILES = [[20, 9], [31, 9], [16, 12], [24, 14], [12, 18], [21, 19], [28, 11], [17, 14], [9, 21]];
// Chambres à pignon (sorciere, clocher, pagode) : un seul dessin de toit, de 160 pixels de large et centré, donc les pentes se rejoignent toujours au milieu de la pièce.
// Visible sans saison et, réduit (--k), dans la pastille de la Boutique. t(u, y) = couleur ; u = 0 au milieu du mur
const pignonSel = sel => `${sel}:is([data-saison=""], .room-swatch) .wall`;
const pignonCSS = (sel, h, t) => `${sel}.room-swatch { --k: .62; } ${pignonSel(sel)}::after { content: ""; position: absolute; inset: 0 auto auto 50%; transform: translateX(-50%); width: calc(${160 * PX_EM}em * var(--k, 1)); height: max(calc(${h * PX_EM}em * var(--k, 1)), ${(h / 73 * 100).toFixed(2)}%); /* sur téléphone le mur est plus haut que large : le dessin s'étire jusqu'au sol, comme la fenêtre */
      background: ${pxURL(160, h, (x, y) => t(x - 80, y))} 0 0 / 100% 100%; image-rendering: pixelated; }`;
const pignonAt = (u, y) => `left:calc(50% + ${u * .1875}em);top:max(${y * .1875}em, ${(y / 73 * 74).toFixed(2)}%)`; // un objet accroché au toit (pixels du dessin)
const SORCIERE_TOIT = (p => Array.from({ length: 160 }, (_, i) => { const u = i - 80, k = p.findIndex(q => q[0] >= u), [a, b] = p[k - 1], [c, d] = p[k]; return Math.round(b + (d - b) * (u - a) / (c - a)); }))(
  [[-81, 48], [-58, 36], [-49, 26], [-24, 13], [-16, 3], [5, -7], [13, 3], [28, 11], [40, 27], [57, 34], [80, 53]]); // bas des planches : deux pentes cassées, le faîte de travers
const SORCIERE_HERBES = [ // bouquets la tête en bas : [u, longueur de la ficelle, dessin] ; t ficelle, r ruban, a/b feuilles, f fleurs
  [-41, 2, ['...t...', '..rrr..', '..aba..', '..aba..', '.aabaa.', '.abaab.', 'fabfbaf', 'faffaff', '.ff.ff.', '..f..f.']],
  [-24, 1, ['...t...', '..rrr..', '..aba..', '.aabaa.', 'aabaaba', 'ab.b.ab', 'a.ab..a', '...a...']],
  [23, 1, ['...t...', '..rrr..', '..aba..', '.aabaa.', '.abbab.', 'fafbafa', 'ff.f.ff', '.f...f.']],
];
const SORCIERE_PAPIER = [[3, 3, ['...mm.', '..mm..', '.mm...', '.mm...', '.mmm..', '..mmmm']], [21, 4, ['....hh.', '...hh..', '...hh..', '..hhhh.', '..rrrr.', 'hhhhhhhh']],
  [5, 22, ['..kk..', '..mm..', '..mm..', '.m..m.', 'mrrrrm', 'mrrrrm', '.mmmm.']], [23, 23, ['.hhhh.', 'hhphph', 'hhhhhh', '..mm..', '..mm..', '..mm..']]]; // lune, chapeau, fiole et champignon
const sorFiole = (rows, liq, cl) => ({ w: 9, h: 14, draw(g, f, n) { // une fiole au bout de sa ficelle : le liquide frémit, des bulles montent
  const L = n ? liq[1] : liq[0], X = n ? '#E7CFF5' : '#74449B', top = 14 - rows.length;
  g.rect(4, 0, 1, top, '#8E5BB5');
  rows.forEach((r, j) => [...r].forEach((ch, i) => ch !== '.' && g.p(i, top + j, ch === 'k' ? X : ch === 'b' ? '#E8943A' : ch === 'l' ? L : ch === 's' ? ((i + (f >> 2)) % 3 ? L : cl) : ch === 'w' ? '#FFF7FE' : (n ? '#35206F' : '#FFF7FE'))));
  const t = f % 24; if (t < 10) g.p(3 + (f / 24 | 0) % 3, 12 - (t >> 1), cl);
} });
const clocherToit = u => Math.round(-4 + Math.abs(u) * .7);
const pagodeToit = d => Math.round(12 + 20 * (1 - (1 - Math.min(d, 56) / 56) ** 1.6) - Math.max(0, d - 56) ** 2 * .075); // le faîte, la pente qui s'adoucit, puis le bord qui se relève (d = distance au milieu)
// Chambres rondes, en losange, en ogive et la pyramide : même dessin centré que pignonCSS, u = 0 au milieu, a = distance au milieu
const losange = (a, y, l = 68, h = 56) => a / l + Math.abs(y - 41) / h; // < 1 dans le losange, qui entoure la fenêtre
const cristalPx = (u, y, [x0, y0, ang, len, w]) => { // un cristal pointu planté en (x0, y0) : -1 dehors, sinon 0 reflet, 1 face claire, 2 face sombre
  const c = Math.cos(ang), s = Math.sin(ang), l = (u - x0) * c + (y - y0) * s, t = -(u - x0) * s + (y - y0) * c, k = l < len * .7 ? w : w * (len - l) / (len * .3);
  return l < 0 || l > len || Math.abs(t) > k ? -1 : Math.abs(t + k * .35) < .6 ? 0 : t < k * .2 ? 1 : 2;
};
const GEODE = [ // [x, y, angle, longueur, demi-largeur, couleur] : ceux du bas poussent, ceux du haut pendent
  [66, 74, -2.1, 26, 3.6, 1], [70, 74, -1.65, 34, 4, 0], [57, 75, -1.75, 15, 3, 2], [63, 75, -1.45, 12, 2.4, 0],
  [62, -2, 1.75, 17, 3.2, 2], [68, -2, 1.5, 25, 3.6, 1], [54, -2, 1.95, 10, 2.6, 0]];
const PYRA_GLYPHES = [['.kkk.', 'k.o.k', '.kkk.', '..k..', '.kk..'], ['.kk.', 'k..k', '.kk.', 'kkkk', '.kk.', '.kk.'], ['..kk.', '.kok.', '..kkk', '.kkk.', 'kkk..', '.k.k.'], ['k.k.k', 'okoko', '.kkk.', '..k..', '..k..'], ['.....', 'k.k..', '.k.k.', 'k.k.k', '.....'], ['..o..', '.ooo.', '..o..', 'kkkkk', '.kkk.']]; // œil, croix de vie, ibis, papyrus, eau, soleil
const pyraDemi = y => 22 + Math.floor(y / 9) * 10; // demi-largeur de la galerie à chaque assise
const ogive = (a, y, d = 0) => Math.hypot(a + 17, y - 72) - 73 + d; // < 0 sous l'arc brisé
console.assert(losange(36, 24) < 1 && pyraDemi(24) > 37 && ogive(36, 25) < 0 && Math.hypot(36, 24 - 68) < 62, 'chambres rondes, losange, ogive et pyramide : la fenêtre tient dans la forme');
const hexa = (a, y) => 66 - a - Math.abs(y - 41) * .6; // > 0 dans l'hexagone, qui entoure la fenêtre
const PALAIS_ARC = [[-1, 10], [4, 19], [9, 28], [15, 39], [22, 48], [31, 55], [41, 57], [52, 54], [62, 48], [74, 45]]; // l'arc en bulbe : [y, demi-largeur]
const palaisDemi = y => { const i = Math.max(1, PALAIS_ARC.findIndex(q => q[0] >= y)), [a, b] = PALAIS_ARC[i - 1], [c, d] = PALAIS_ARC[i]; return b + (d - b) * (y - a) / (c - a); };
const palaisVu = {}, palaisLoin = (a, y) => palaisVu[a + ',' + y] ??= (() => { let m = 99; for (let v = -1; v <= 74; v++) m = Math.min(m, Math.hypot(a - palaisDemi(v), y - v)); return a < palaisDemi(y) ? -m : m; })(); // distance à l'arc, négative dedans ; gardée, car lente à calculer (4 fois le même point : gauche, droite, jour, nuit)
const POISSON_BULLE = ['.ccc.c', 'cwcccc', '.ccc.c'];
console.assert(hexa(37, 24) > 0 && palaisDemi(24) > 37 && Math.hypot(36, 24 - 41) < 41, 'chambres hexagone, palais et porte de lune : la fenêtre tient dans la forme');
const fleurLoin = (u, y, n = 5, o = 0) => Math.hypot(u / 66, (y - 41) / 56) / (.86 + .17 * Math.abs(Math.cos(Math.atan2((y - 41) / 56, u / 66) * n + o))); // < 1 dans la fleur aux pétales ronds
const chatLoin = (a, y) => { // < 0 dans la tête de chat, qui entoure la fenêtre
  const tete = (Math.hypot(a / 62, (y - 47) / 47) - 1) * 50, k = (y + 12) / 34, oreille = k > 0 && k < 1.4 ? Math.max(a - (49 + k * 10), 49 - k * 24 - a) * .8 : 99;
  return Math.min(tete, oreille); };
const PATTE = ['.k.k.', 'k.k.k', '.....', '.kkk.', 'kkkkk', '.k.k.'], ABEILLE = ['..ww..', '.wwww.', 'ykykyk', 'ykykyk', '.kyky.'], RAISIN = ['..v..', '.vv..', 'ggggg', 'gGggg', '.ggg.', '.gGg.', '..g..'], ROSE = ['.rrr.', 'rRRrr', 'rRdRr', 'rrRrr', '.rrr.'];
console.assert(fleurLoin(36, 24) < .85 && chatLoin(36, 24) < 0 && chatLoin(36, 58) < 0, 'chambres Fleur et Chat : la fenêtre tient dans la forme');
const COCON = [[0, 16, 33], [31, 24, 27], [49, 45, 20], [44, 64, 19], [0, 52, 44]]; // chambre Cocon : les boules du nuage [a, y, rayon]
const coconLoin = (a, y) => Math.min(...COCON.map(([x, v, r]) => Math.hypot(a - x, y - v) - r)); // < 0 dans le nuage
const potiron = (a, y) => Math.hypot(a / 67, (y - 40) / 52); // chambre Carrosse : < 1 dans la citrouille
const GEMME = ['..w..', '.wcc.', 'wcccd', '.ccd.', '..d..'];
console.assert([[36, 24], [36, 58]].every(([a, y]) => coconLoin(a, y) < -2 && potiron(a, y) < .74), 'chambres Cocon et Carrosse : la fenêtre tient dans la forme');
const GRUE_PAPIER = ['......a..........', '......aa.........', '......aab........', '.......aab.......', '.......aaab......', 'cc.....aaabb...cb', 'cbb....aaabb..cb.', '..bb...aaabb.cbb.', '...bbb.aabbbcbb..', '....bbbabbbcbb...', '.....bbbbbccb....', '......bbbcc......', '.......bcc.......']; // chambre Origami
const gueule = (a, y) => (a / 57) ** 2.6 + (Math.abs(y - 38) / 39) ** 2.6; // chambre Gueule de dragon : < 1 dans la bouche
const ferACheval = (a, y) => y < 42 ? Math.hypot(a / 58, (y - 42) / 46) : a / (58 - Math.max(0, y - 42) * .32); // chambre Riad : < 1 sous l'arc
console.assert([[36, 24], [36, 58]].every(([a, y]) => gueule(a, y) < .9 && ferACheval(a, y) < .9), 'chambres Dragon et Riad : la fenêtre tient dans la forme');
const CARTES = { coeur: ['.rr.rr.', 'rrrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'], pique: ['...k...', '..kkk..', '.kkkkk.', 'kkkkkkk', '.kk.kk.', '...k...'], trefle: ['..kkk..', '..kkk..', 'kkkkkkk', 'kkk.kkk', '...k...', '..kkk..'], carreau: ['...r...', '..rrr..', '.rrrrr.', '..rrr..', '...r...', '.......'] }; // chambre Château de cartes
const panse = (x, y) => Math.hypot(x / 60, (y - 42) / 47); // chambre Théière : < 1 dans la panse
console.assert(Object.values(CARTES).every(s => s.every(r => r.length === 7)) && [[36, 24], [36, 58]].every(([x, y]) => panse(x, y) < .8), 'chambres Cartes et Théière');
const OISEAU_CAGE = ['...bbb...', '..bbbkb..', '..bbbbboo', 'bbllbbbb.', '.dbllbbb.', '..ddbbb..', '...o.o...']; // chambre Cage dorée
const ARAIGNEE = ['v.vvv.v', '.vvvvv.', 'vwkvwkv', '.vvvvv.', 'v.vpv.v', '..v.v..']; // chambre Toile d'araignée
const CADRAN = [[['xxxxx', '.x.x.', '.x.x.', '.x.x.', '.x.x.', '.x.x.', 'xxxxx'], 46, 17], [['xxxxxxx', '.x.x.x.', '.x.x.x.', '.x.x.x.', '.x.x.x.', '.x.x.x.', 'xxxxxxx'], 53, 41], [['xxxxxxxxx', '.x.x.x.x.', '.x.x.x.x.', '.x.x.x.x.', '.x.x.x.x.', '.x.x.x.x.', 'xxxxxxxxx'], 46, 65], [['x...x', 'x...x', '.x.x.', '..x..', '.x.x.', 'x...x', 'x...x'], -46, 17], [['x.x...x', 'x.x...x', 'x..x.x.', 'x...x..', 'x..x.x.', 'x.x...x', 'x.x...x'], -53, 41], [['x...x.x.x.x', 'x...x.x.x.x', 'x...x.x.x.x', '.x.x..x.x.x', '.x.x..x.x.x', '..x...x.x.x', '..x...x.x.x'], -46, 65]]; // chambre Horloge : le chiffre, son centre
// des pierres craquelées : [distance à la fissure, numéro de la pierre] ; W, H : pour un motif qui se répète
const fissures = (x, y, g, W, H) => { let a = 99, b = 99, k = 0; const X = Math.floor(x / g), Y = Math.floor(y / g), m = (v, t) => t ? ((v % t) + t) % t : v + 9; for (let j = Y - 1; j < Y + 2; j++) for (let i = X - 1; i < X + 2; i++) { const h = hash2(m(i, W && W / g), m(j, H && H / g)), d = Math.hypot(x - (i + .2 + h % 7 / 10) * g, y - (j + .2 + (h >> 3) % 7 / 10) * g); if (d < a) { b = a; a = d; k = h; } else if (d < b) b = d; } return [b - a, k]; }; // chambre Volcan
// les tentacules de la chambre Pieuvre : des ronds qui se touchent [a, y, rayon], puis les ventouses [a, y, 0, rayon]
const TENTACULES = (() => { const P = [], V = []; const bras = (x0, y1, amp, w0, r0, s) => { let i = 0; const X = y => x0 + amp * Math.sin((y - y1) * .11), W = [w0, w0 * .62]; for (let y = 78; y > y1; y -= .8, i++) { const w = W[1] + (W[0] - W[1]) * (y - y1) / (78 - y1); P.push([X(y), y, w]); if (i % 6 === 3) V.push([X(y) - s * w * .45, y, .01, Math.max(1.2, w * .3)]); } for (let t = 0; t < 1; t += .012, i++) { const r = r0 * (1 - t * .78), A = t * 8.2, w = W[1] * (1 - t * .6); P.push([x0 - s * r0 + s * Math.cos(A) * r, y1 - Math.sin(A) * r, w]); if (i % 10 === 3 && t < .7) V.push([x0 - s * r0 + s * Math.cos(A) * (r - w * .4), y1 - Math.sin(A) * (r - w * .4), .01, Math.max(1, w * .3)]); } }; bras(64, 17, 3, 8, 10, 1); bras(43, 66, 0, 4.4, 4.5, -1); return [...V, ...P]; })();
// le chat assis sur le toit (chambre Toits aux chats)
const CHAT_TOIT = ['.b..b.......', '.bbbb.......', '.bybyb......', '.bbbbb......', '..bbb.....b.', '..bbbb....b.', '..bbbbb...b.', '..bbbbbb.bb.', '..bbbbbbbb..', '..bbbbbbb...', '..bb.bbbb...', '..bb.bbbb...', '..bb.bbbb...', '..bb.bbb....'];
const vuePx = (g, rows, x, y, pal) => rows.forEach((r, j) => [...r].forEach((c, i) => pal[c] && g.p(x + i, y + j, pal[c]))); // un petit dessin posé sur la vue
// vue Sur la Lune : des caractères 3 × 3 (9 bits), du plus léger au plus dense, et les deux amis assis de dos
const LUNE_CAR = [[0], [16, 128, 2], [130, 56, 84], [273, 84, 146, 56], [186, 341, 455], [381, 214, 471], [495, 511, 507]];
const LUNE_AMIS = [[['.....hh.hhh.......', '...hhhhhhhhhh.....', '..hhHhhhhhhhhh....', '..hHhhhhhhhhhhh...', '...hhhhhhhhhhh....', '...hhhhhhhhhh.....', '....hhhhhhhh......', '.....hsssshh......', '.....Yssyy........', '...YYYyyyyoo......', '..YYYYyyyyyyoo....', '..YYyyyyyyyyyoo...', '..YywwwwwwwwyoO...', '.YYywCCCCCCwyyoO..', '.YyowwwwwwwwOyyO..', '.YyoyyyyyyyyOyyO..', '.YyOyyyyyyyyOyyO..', '.YyOyyyyyyyyOyyO..', '.YyOYyyyyyyoOyyO..', '..yyOoooooooOyO...', '..kkkkkkkkkkkkk...', '.kkkkkkkkkkkkkkk..', '.kkkkkk...kkkkkk..'], 106],
  [['.....ppppp......', '...PPPPpppppp...', '..PPPPPppppppp..', '..PPPPppppppppq.', '.PPPPPppppppppq.', '.PPPppppppppppq.', '.PPppppppppppqq.', '.cPpppppppppqqm.', '.ccpppppppppqmm.', '..c.ppssspp..m..', '....BBbbbbbd....', '...BBbbbbbbbd...', '..BBbbbbbbbbdd..', '..BbbbbCCbbbbd..', '..BbdbbCCbbdbd..', '..BbdbbbbbbdbD..', '..BbdDbbbbDdbD..', '..BbbDbbbbDbbD..', '.BBbbddbbddbbdD.', '.BbbbbbddbbbbbD.', '.kkddddddddddkk.', 'kkkkkkkkkkkkkkkk', '.kkkkk....kkkkk.'], 160]];
const LUNE_PAL = Object.fromEntries(Object.entries({ h: '#4B2F8F', H: '#8E6BC0', s: '#D9A58F', Y: '#FFE9A8', y: '#FFC93C', o: '#D98A2B', O: '#8A4A3A', w: '#FFF7FE', C: '#4FE3FF', k: '#150B31', P: '#FFFFFF', p: '#E7CFF5', q: '#B690D6', c: '#8FF0FF', m: '#FF8FE6', B: '#7FA8FF', b: '#3F5BC8', d: '#2B3488', D: '#1B1550' }).map(([k, c]) => [k, [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))]));
function toile(ciel, H = 144) { // image de 288 × H pour les vues en caractères et la chambre Ruelle néon : px (mêlé au ciel), sur (posé sur le dessin), car (un caractère par case de 4 × 4)
  const d = new Uint8ClampedArray(288 * H * 4), dans = (x, y) => x >= 0 && y >= 0 && x < 288 && y < H;
  for (let i = 0; i < d.length; i += 4) { d[i] = ciel[0]; d[i + 1] = ciel[1]; d[i + 2] = ciel[2]; d[i + 3] = 255; }
  const px = (x, y, c, k = 1) => { if (dans(x, y)) for (let i = (y * 288 + x) * 4, j = 0; j < 3; j++) d[i + j] = ciel[j] + (c[j] - ciel[j]) * k; };
  const sur = (x, y, c, k = 1) => { x = Math.floor(x); y = Math.floor(y); if (dans(x, y)) for (let i = (y * 288 + x) * 4, j = 0; j < 3; j++) d[i + j] += (c[j] - d[i + j]) * k; };
  const car = (x, y, c, l, h, fond) => { const L = LUNE_CAR[Math.max(0, Math.min(6, Math.round(l * 6)))], b = L[h % L.length];
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) px(x + i, y + j, c, i < 3 && j < 3 && b >> (8 - j * 3 - i) & 1 ? Math.min(1, .45 + l * .6) : l * fond); };
  return { d, px, sur, car, pose: g => g.c.putImageData(new ImageData(d, 288, H), 0, 0),
    cases: (fn, dx = 0) => { for (let y = 0; y < 36; y++) for (let x = 0; x < 72 + dx / 4; x++) { const c = fn(x, y, hash2(x, y)); if (c) car(x * 4 - dx, y * 4, c[0], c[1], c[3] ?? hash2(x, y), c[2] ?? .5); } }, // fn rend [couleur, force, fond, caractère] ; dx : glissement vers la gauche
    rect: (x, y, w, h, c, k) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) sur(x + i, y + j, c, k); },
    ami: (a, x, y, k = 2, lignes = 99) => LUNE_AMIS[a][0].slice(0, lignes).forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') for (let m = 0; m < k * k; m++) sur(x + i * k + m % k, y + j * k + (m / k | 0), LUNE_PAL[ch]); })) };
}
// vue Derniers néons : six scènes A = toile, t = avancée de 0 à 1, d'après le cadrage et les lumières de six plans du clip
const NEON_C = { am: [255, 196, 107], mg: [255, 79, 216], cy: [79, 227, 255], bl: [255, 247, 254], vi: [122, 90, 200], te: [120, 232, 196], ja: [246, 204, 70], jo: [176, 124, 44], br: [128, 150, 52], nu: [24, 18, 56], cl: [191, 246, 255] };
const neonPlume = (A, dx = 0, dy = 0) => ({ // dessins en pixels pleins, décalés de dx, dy
  f(c, p, k) { // une forme : [x, y, x, y…]
    const Y = p.filter((_, i) => i % 2);
    for (let y = Math.floor(Math.min(...Y)); y < Math.max(...Y); y++) { const X = [], m = y + .5;
      for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) if (p[i + 1] > m !== p[j + 1] > m) X.push(p[i] + (m - p[i + 1]) / (p[j + 1] - p[i + 1]) * (p[j] - p[i]));
      X.sort((a, b) => a - b); for (let i = 0; i < X.length; i += 2) for (let x = Math.round(X[i]); x < Math.round(X[i + 1]); x++) A.sur(x + dx, y + dy, c, k); } },
  t(c, p) { // un trait épais : [x, y, rayon, x, y, rayon…]
    for (let i = 0; i < p.length - 3; i += 3) { const [x, y, r, X, Y, R] = p.slice(i, i + 6), n = Math.ceil(Math.hypot(X - x, Y - y)) || 1;
      for (let j = 0; j <= n; j++) { const u = j / n, a = x + (X - x) * u, b = y + (Y - y) * u, q = r + (R - r) * u; if (q < .8) { A.sur(a + dx, b + dy, c); continue; }
        for (let v = Math.ceil(b - q - .5); v <= b + q - .5; v++) { const l = Math.sqrt(q * q - (v + .5 - b) ** 2); for (let w = Math.round(a - l); w < Math.round(a + l); w++) A.sur(w + dx, v + dy, c); } } } },
});
const neonLueur = (A, x, y, rx, ry, c, k) => { for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) { const q = 1 - Math.hypot(i / rx, j / ry); if (q > 0) A.sur(x + i, y + j, c, q * q * k); } };
const neonDans = (x, y, a, b, c, d) => x >= a && x < c && y >= b && y < d;
const NEONS = [
  (A, t, f, n) => { // la ville : tours serrées, fenêtres vert d'eau et ambre, un lampadaire cyan, des écrans magenta en bas à gauche
    const o = Math.round(t * 10), O = Math.round(t * 18), TOURS = [[0, 10, 2, 3], [12, 23, 3, 5], [27, 43, 1, 4], [45, 53, 3, 7], [55, 63, 1, 2], [65, 80, 5, 4]];
    A.cases((x, y, h) => {
      const T = TOURS.find(([a, b, top]) => x >= a && x < b && y >= top + (x === a || x === b - 1 ? 2 : 0) && !(a === 27 && y < 7 && (x < 30 || x > 39))), L = Math.max(0, 1 - Math.hypot(x - 49.5, (y - 13) * .9) / 11), m = x > 26 && x < 43;
      if (Math.hypot(x - 17.5, y - 7) < 1.8) return [NEON_C.am, f % 50 < 2 ? .6 : 1, .9]; // l'enseigne ronde
      if (neonDans(x, y, 56, 0, 60, 2)) return [NEON_C.cy, f % 37 < 2 ? .4 : 1, .8];
      if (y > 7 && y < 26 && Math.abs(x - 56 - (y - 8) * .17) < .9) return [NEON_C.cl, (f + y * 3) % 60 < 3 ? .5 : .95, .7]; // la longue barre de lumière
      if (m && (y === 18 || y === 20)) return [NEON_C.am, .55 + h % 3 * .15, .5, 3];
      if (m && y > 14 && y < 18 && (x === 28 || x === 41 || x === 33 || x === 35)) return [NEON_C.am, .9, .6];
      if (neonDans(x, y, 22, 23, 36, 26)) return [NEON_C.te, h % 7 ? .6 : .2, .4, 3]; // les longues lignes
      if (y > 25) return x > 33 && y % 2 ? [NEON_C.te, .3 + L * .5, .7, 1] : [[28, 62, 84], .35 + L, .9]; // les grilles au bord du quai
      if (!T) return [[62, 122, 176], .3 + y * .016 + L * .4, .95];
      if (x === T[0] || x === T[1] - 1) return [[20, 36, 62], .4 + L * .5, .95];
      const g = hash2((x + (y >> 2)) >> 1, y + T[0] * 7);
      if ((y + T[0]) % 2 && (y >> 2) % 5 !== T[0] % 5 && g % 10 < T[3] + 2) return [g % 7 < 4 ? NEON_C.te : g % 7 < 6 ? [226, 214, 110] : NEON_C.am, (g + (f >> 4)) % 13 ? .5 : .17, .4, 3];
      return [L > .25 ? NEON_C.cy : [22, 40, 66], L > .25 ? L * .75 : .2, .95]; }, o);
    neonLueur(A, 71 - o, 29, 17, 13, NEON_C.am, .55); neonLueur(A, 232 - o, 4, 22, 14, NEON_C.cy, .5);
    const P = neonPlume(A, -O);
    P.f(NEON_C.cl, [10, 26, 27, 40, 26, 50, 9, 36], f % 45 < 2 ? .4 : .95); P.f([255, 200, 225], [30, 41, 41, 50, 39, 60, 29, 51], .85); // panneaux en biais
    P.f([14, 14, 34], [-10, 72, 40, 80, 72, 100, 140, 102, 140, 106, -10, 106]); // le pont dans l'ombre
    for (const [x, y, w, h, c, d] of [[-12, 105, 42, 26, NEON_C.mg, 0], [62, 105, 52, 26, NEON_C.mg, 1], [56, 127, 38, 17, [255, 120, 110], 2], [102, 127, 39, 17, [170, 240, 236], 3], [147, 127, 42, 17, [150, 90, 240], 4]]) { // les écrans
      A.rect(x - O - 1, y - 1, w + 2, h + 2, [70, 90, 150]);
      for (let j = 0; j < h; j += 4) for (let i = 0; i < w; i += 4) { const q = Math.sin((x + i) * .13 + j * .2 + d * 2 + f * .03) + Math.sin(j * .31 - i * .09 + d); for (let k = 0; k < 16; k++) if (i + k % 4 < w && j + (k >> 2) < h) A.sur(x - O + i + k % 4, y + j + (k >> 2), q > .75 ? NEON_C.bl : c, k % 4 < 3 && k < 12 ? 1 : (f + d * 17) % 70 < 3 ? .35 : .78); } }
    P.t([80, 110, 104], [134, 66, 1, 133, 127, 1.2]); // un poteau, puis le lampadaire
    P.t([60, 110, 130], [193, 62, 1.6, 199, 142, 2.6]); P.t(NEON_C.cl, [192, 58, 1.4, 196, 104, 1]);
    const v = f % 29 < 2 ? .7 : 1; neonLueur(A, 192 - O, 52, 58, 50, NEON_C.cy, .95 * v); neonLueur(A, 192 - O, 53, 16, 15, NEON_C.bl, .9 * v); P.f(NEON_C.bl, [188, 47, 196, 48, 195, 60, 187, 59]);
    neonLueur(A, 197 - O, 143, 60, 9, NEON_C.cy, .6 * v);
    P.f(NEON_C.ja, [211, 121, 214, 121, 216, 132, 209, 132]); P.f(NEON_C.nu, [210, 132, 215, 132, 215, 142, 211, 142]); P.t([60, 40, 70], [212, 119, 1.6, 212, 119, 1.6]); // deux passants
    P.t(NEON_C.bl, [224, 121, 1.8, 224, 121, 1.8]); P.f([70, 60, 120], [222, 123, 227, 123, 227, 142, 222, 142]);
  },
  (A, t, f, n) => { // le métro : deux silhouettes face à face devant les portes éblouissantes, un passager de chaque côté
    const e = Math.round(Math.sin(f * .2) * 1.2), P = neonPlume(A, e - 8, -17), Q = neonPlume(A, -e, -17), pas = f * .7;
    A.cases((x, y, h) => {
      const porte = y > 0 && y < 30 && (neonDans(x, y, 32, 0, 41, 36) || neonDans(x, y, 43, 0, 52, 36)), vitre = y < 15 && (x < 18 || x > 58);
      if (porte || vitre) { const X = Math.floor(x + pas), b = (Math.sin(X * .16) + Math.sin(X * .07 + 1)) * .5, k = hash2(X >> 1, 4), l = Math.min(1, .86 + b * .22); // la lumière défile
        if (porte && y === 16) return [NEON_C.ja, .7, .8, 3];
        if (vitre && x > 58 && y > 5 && y < 8) return [[255, 170, 180], .7, .8];
        return b < -.62 && y > 3 + k % 5 ? [[120, 180, 160], .5 + k % 3 * .1, .85] : [k % 5 ? [250, 255, 252] : [214, 252, 222], l - (y > 22 && k % 3 === 0 ? .12 : 0), 1]; }
      if (y > 14 && y < 27 && (x < 18 || x > 58)) return [[120, 108, 150], x % 2 ? .32 : .2, .8, 2]; // les dossiers
      if (y > 26 && y < 29 && (x < 18 || x > 58)) return [[190, 200, 215], .75, .7];
      return [[84, 72, 124], neonDans(x, y, 31, 0, 53, 36) ? .5 : y > 31 ? .22 : .32, .9]; });
    neonLueur(A, 166, 60, 62, 72, [235, 255, 245], .55);
    A.rect(80, 0, 32, 43, [60, 40, 70]); A.rect(81, 0, 30, 3, [206, 226, 70]); // l'affiche orange
    for (let j = 0; j < 38; j++) for (let i = 0; i < 30; i++) { const h = hash2(i, j + 5), r = Math.sin(i * .5 + Math.sin(j * .3) * 2) + Math.sin(j * .7 - i * .2); A.sur(81 + i, 4 + j, r > .6 && h % 3 ? NEON_C.am : h % 9 === 0 ? [255, 140, 60] : [168, 66, 20]); }
    for (const x of [71, 231]) { A.rect(x - (x > 99 ? 8 : -3), 0, 8, 144, [120, 150, 156]); A.rect(x - (x > 99 ? 6 : -5), 0, 3, 144, [70, 84, 104]); A.rect(x, 0, 3, 92, NEON_C.ja); A.rect(x, 0, 1, 92, NEON_C.bl, .5); }
    // le passager de gauche, de dos
    Q.f([98, 116, 176], [7, 100, 44, 100, 43, 128, 39, 145, 30, 145, 27, 112, 21, 145, 9, 145, 6, 125]); Q.f(NEON_C.bl, [31, 145, 38, 145, 38, 156, 32, 156]); Q.f(NEON_C.bl, [10, 145, 17, 145, 17, 156, 10, 156]); Q.f(NEON_C.nu, [28, 155, 41, 155, 42, 164, 28, 164]); Q.f(NEON_C.nu, [6, 155, 18, 155, 18, 164, 5, 164]);
    Q.f([30, 20, 62], [2, 58, 14, 48, 36, 48, 50, 62, 56, 84, 46, 102, 6, 102, -6, 70]); Q.f([92, 124, 152], [-6, 72, 4, 52, 16, 42, 32, 42, 44, 52, 52, 74, 47, 74, 41, 58, 30, 60, 22, 64, 12, 60, 6, 60, 0, 76]); Q.t([112, 146, 170], [24, 42, 9, 23, 48, 9]); Q.t([64, 74, 150], [23, 34, 7.5, 23, 34, 7.5]); Q.f([190, 80, 80], [16, 35, 31, 35, 31, 38, 16, 38]);
    // le passager de droite, assis
    Q.f([92, 108, 184], [240, 116, 286, 116, 290, 132, 282, 146, 272, 146, 270, 130, 256, 130, 253, 146, 242, 146]); Q.f(NEON_C.nu, [242, 144, 253, 144, 253, 164, 241, 164]); Q.f(NEON_C.nu, [272, 144, 282, 144, 284, 164, 273, 164]);
    Q.f([40, 28, 88], [256, 78, 268, 77, 282, 84, 289, 118, 276, 124, 246, 124, 240, 118, 246, 86]); Q.f([90, 130, 170], [254, 92, 264, 92, 258, 106, 250, 110]); Q.t([214, 160, 170], [262, 74, 7, 262, 80, 6]); Q.f([214, 150, 60], [255, 71, 259, 62, 263, 58, 266, 63, 268, 71, 262, 68]); Q.f([50, 30, 60], [255, 79, 269, 79, 269, 82, 255, 82]); Q.t([214, 160, 170], [258, 120, 2.5, 266, 122, 2.5]);
    // la veste jaune
    P.f([44, 52, 112], [97, 100, 127, 100, 128, 130, 126, 153, 114, 153, 113, 118, 110, 153, 98, 153, 96, 126]); P.t([150, 180, 240], [98, 108, .5, 98, 150, .5]); P.f([20, 14, 44], [97, 152, 110, 152, 111, 164, 96, 164]); P.f([20, 14, 44], [115, 152, 127, 152, 130, 164, 115, 164]); P.f(NEON_C.cl, [97, 159, 111, 159, 111, 162, 97, 162]); P.f(NEON_C.cl, [115, 159, 129, 159, 129, 162, 115, 162]);
    P.f(NEON_C.ja, [90, 62, 99, 52, 122, 52, 131, 60, 138, 63, 141, 57, 146, 61, 143, 72, 134, 75, 130, 73, 130, 94, 127, 105, 88, 105, 84, 92]); P.f(NEON_C.jo, [84, 92, 88, 78, 98, 84, 108, 88, 108, 105, 88, 105]); P.f(NEON_C.jo, [122, 74, 130, 73, 130, 94, 127, 105, 120, 105]); P.f([124, 170, 240], [87, 71, 109, 75, 109, 80, 86, 77]); P.f([124, 170, 240], [127, 60, 133, 62, 131, 71, 125, 66]);
    P.f([20, 14, 40], [106, 55, 118, 55, 122, 78, 121, 104, 110, 104, 109, 76]); P.f([150, 200, 255], [98, 53, 104, 48, 109, 60, 112, 76, 107, 70]); P.f([150, 200, 255], [118, 50, 124, 52, 126, 62, 121, 74, 118, 60]);
    P.t([150, 104, 112], [143, 59, 2.4, 142, 52, 2.6]); P.f([150, 104, 112], [103, 40, 117, 40, 118, 48, 114, 55, 108, 56, 103, 50]); P.f([104, 66, 92], [103, 40, 108, 40, 109, 56, 103, 50]); P.f([28, 18, 56], [100, 45, 99, 37, 103, 32, 109, 29, 113, 28, 115, 22, 118, 27, 122, 24, 122, 36, 118, 41, 108, 41, 105, 47]);
    // les cheveux clairs
    P.f([34, 24, 76], [166, 88, 192, 88, 194, 112, 193, 134, 197, 164, 187, 164, 183, 128, 180, 104, 177, 130, 178, 164, 169, 164, 165, 128, 163, 104]); P.t([104, 100, 190], [165, 104, .5, 168, 134, .5, 171, 163, .5]); P.f([196, 222, 255], [164, 90, 193, 90, 194, 98, 163, 98]);
    P.f([30, 20, 62], [170, 53, 192, 53, 193, 66, 190, 78, 192, 92, 166, 92, 172, 78, 168, 64]);
    P.f([150, 196, 255], [172, 51, 164, 54, 152, 57, 142, 50, 140, 56, 150, 65, 163, 63, 166, 73, 173, 71, 176, 58]); P.f(NEON_C.cl, [172, 51, 164, 54, 152, 57, 146, 53, 151, 60, 164, 58, 174, 56]); P.f([150, 196, 255], [189, 57, 195, 62, 196, 86, 193, 96, 190, 88, 190, 72]); P.t([246, 214, 224], [141, 52, 2.2, 138, 46, 2.4]);
    P.f([240, 206, 220], [175, 38, 186, 38, 186, 50, 180, 53, 176, 49]); P.f([172, 186, 255], [172, 38, 174, 30, 180, 26, 187, 26, 193, 31, 194, 40, 192, 48, 187, 56, 186, 44, 183, 39, 177, 41, 175, 49, 172, 46]); P.f([222, 236, 255], [175, 32, 180, 27, 187, 27, 191, 31, 184, 32, 177, 36]);
  },
  (A, t, f, n) => { // les faisceaux : le couple de dos, la ville dans la brume verte
    const FA = [[9, 12], [20, 23], [36, 41], [54, 57]], S = Math.round(Math.sin(f * .16)), P = neonPlume(A, 0, -18 + (S > 0 ? 1 : 0));
    A.cases((x, y, h) => {
      const b = FA.findIndex(([a, z]) => x >= a && x < z), top = 19 + [2, 0, 3, 1][b < 0 ? 0 : b], k = hash2(x >> 2, 9), toit = 22 + k % 5 - (x > 52 || x > 38 && x < 44 ? 3 : 0) - (x === 20 || x === 21 || x === 57 ? 6 : 0);
      if (b >= 0 && y < Math.min(top, toit) && !(b === 2 && x === 38)) { const r = y + Math.floor(f * .35), g = hash2(b * 9 + (b === 2 ? x > 38 : 0), r >> 1); return [[NEON_C.cl, [96, 140, 255], [120, 190, 255], [190, 130, 255], [190, 240, 190], [96, 140, 255]][g % 6], g % 6 === 0 ? 1 : .72, .85]; }
      const br = (Math.sin(x * .13 + f * .025) + Math.sin(x * .06 - f * .018 + y * .3)) * .07, pres = FA.some(([a, z]) => x === a - 1 || x === z) && y < top;
      if (pres) return [[70, 130, 220], .5, .8];
      if (y >= toit) { const g = hash2(x, y), c = [[210, 230, 90], [120, 232, 150], [150, 210, 70], NEON_C.te][g % 4]; return y === toit ? [[60, 110, 80], .5, .8] : g % 5 < 2 ? [c, ((g + (f >> 3)) % 11 ? .55 : .3) + y * .008, .55] : [y > 31 ? [120, 150, 40] : [26, 66, 62], .42 + br, .95]; }
      return [NEON_C.br, Math.max(.08, .14 + y * .021 + br), .95]; });
    for (const [x, y, w] of [[6, 88, 11], [21, 89, 7], [212, 79, 14], [235, 83, 6], [252, 93, 6]]) { neonLueur(A, x + w / 2 | 0, y + 1, w, 6, NEON_C.cy, .5); A.rect(x, y, w, 3, NEON_C.cl); }
    if (f % 16 < 11) { neonLueur(A, 63, 72, 7, 7, NEON_C.mg, .8); A.rect(62, 71, 3, 3, NEON_C.bl); }
    // elle : la tête penchée contre lui
    P.f([26, 32, 84], [170, 126, 184, 120, 204, 118, 214, 130, 226, 126, 234, 136, 240, 166, 176, 166]); P.f([150, 164, 214], [212, 133, 220, 127, 227, 126, 234, 133, 239, 164, 233, 158, 230, 142, 224, 137]); P.t([70, 90, 180], [188, 128, .5, 200, 134, .5, 207, 164, .5]);
    P.f([48, 66, 168], [160, 112, 204, 112, 208, 128, 200, 126, 194, 130, 180, 126, 172, 130, 164, 122]);
    P.f([164, 176, 240], [156, 102, 163, 90, 173, 83, 184, 81, 196, 85, 205, 95, 209, 110, 209, 124, 206, 128, 203, 115, 198, 121, 188, 112, 178, 122, 173, 112, 168, 119, 160, 112]); P.f([128, 186, 240], [161, 100, 172, 99, 188, 97, 206, 98, 209, 110, 209, 124, 206, 128, 203, 115, 198, 121, 188, 112, 178, 122, 173, 112, 168, 119, 160, 112]); P.t([222, 230, 255], [166, 91, .5, 176, 85, .5, 188, 84, .5]);
    P.t([90, 116, 200], [174, 100, .5, 175, 111, .5]); P.t([90, 116, 200], [192, 90, .5, 197, 108, .5]);
    // lui : la grande veste au col relevé
    const V = [198, 196, 92], O = [116, 122, 66], I = [46, 52, 76];
    P.f([88, 114, 176], [89, 60, 131, 60, 132, 90, 88, 90]); P.t([120, 144, 204], [87, 86, 2, 87, 86, 2]); P.t([120, 144, 204], [133, 82, 2.4, 133, 82, 2.4]); P.f([58, 78, 140], [89, 60, 95, 60, 96, 90, 89, 90]);
    P.f([30, 26, 70], [88, 66, 89, 58, 95, 51, 104, 44, 109, 38, 110, 33, 115, 39, 117, 46, 121, 40, 125, 50, 133, 47, 131, 56, 135, 63, 128, 63, 122, 73, 116, 70, 110, 79, 106, 74, 100, 77, 96, 72]); P.t([88, 92, 180], [97, 51, .5, 107, 43, .5, 111, 36, .5]);
    P.f(V, [40, 166, 40, 146, 52, 134, 66, 124, 92, 110, 134, 108, 166, 126, 184, 135, 191, 150, 191, 166]); P.f(I, [161, 166, 168, 146, 170, 128, 184, 135, 191, 150, 191, 166]); P.f(O, [54, 160, 62, 148, 67, 136, 64, 152, 60, 166, 52, 166]);
    P.f([130, 176, 250], [54, 130, 66, 123, 84, 114, 95, 110, 91, 119, 78, 126, 66, 133]); P.f([130, 176, 250], [132, 109, 146, 113, 160, 121, 170, 126, 166, 130, 150, 124, 136, 118]); P.t([58, 84, 170], [60, 131, .5, 76, 123, .5, 90, 114, .5]); P.t([58, 84, 170], [136, 114, .5, 152, 120, .5, 166, 128, .5]);
    P.f([92, 124, 200], [59, 106, 66, 97, 82, 88, 100, 83, 120, 81, 140, 86, 156, 95, 163, 102, 161, 118, 152, 114, 134, 109, 92, 111, 67, 124]); P.f(V, [62, 106, 69, 98, 84, 90, 101, 85, 120, 84, 139, 89, 154, 97, 160, 103, 158, 115, 150, 112, 134, 107, 92, 109, 69, 121]); P.f(I, [110, 108, 126, 104, 144, 99, 156, 98, 160, 103, 158, 115, 150, 112, 134, 107]);
    P.t(O, [75, 116, .5, 70, 105, .5, 86, 95, .5, 104, 90, .5, 121, 89, .5, 137, 93, .5, 150, 100, .5]); P.t(O, [113, 110, .5, 113, 165, .5]); P.t([236, 232, 150], [63, 104, .5, 70, 98, .5, 85, 90, .5, 101, 85, .5, 119, 84, .5]);
    for (let y = 26; y < 36; y++) for (let x = 0; x < 72; x++) { const b = Math.sin(x * .17 + f * .03) + Math.sin(x * .07 - f * .02); if (b > .3 && (x < 10 || x > 60)) for (let k = 0; k < 16; k++) A.sur(x * 4 + k % 4, y * 4 + (k >> 2), [150, 180, 60], (b - .3) * .2); } // la brume passe devant la ville
  },
  (A, t, f, n) => { // la rue à l'arbre rose : un lampadaire orange, une lueur violette derrière l'arbre, le sol mouillé
    A.cases((x, y, h) => {
      const L = Math.max(0, 1 - Math.hypot(x - 38.5, (y - 6) * .7) / 13);
      if (y >= 28) { // le sol : dalles claires à droite, bitume et reflets à gauche
        const w = x + Math.round(Math.sin(y * 1.7 + f * .3) * 1.2), dalle = x > 37 + (y - 28) * .1;
        if (Math.abs(w - 38) < 2 + (y - 28) * .3) return [[255, 176, 84], .85 - (y - 28) * .05, .6];
        if (dalle) return [[178, 150, 170], Math.abs(x - 40 - (y - 28) * 2.6) < 1 || y === 31 ? .18 : .5 + h % 3 * .04, .85];
        if (Math.abs(w - 5) < 4 && h % 4) return [[70, 226, 140], .62 - (y - 28) * .03, .6];
        if (Math.abs(w - 14) < 2.5 && h % 3) return [[255, 150, 70], .5, .6]; if (Math.abs(w - 23) < 3 && h % 3) return [[80, 130, 255], .45, .6]; if (Math.abs(w - 31) < 2 && h % 2) return [[70, 226, 140], .5, .6];
        return [[74, 52, 92], y === 33 && x > 14 && x < 31 || y > 32 && (x + y * 2) % 6 === 0 && x > 14 && x < 31 ? .62 : .3, .9]; }
      if (y > 18 && y < 24) { if (x % 6 === 0 && x < 60) return [[150, 120, 120], .45, .9]; const c = x < 25 ? [60, 130, 255] : x < 36 ? [70, 226, 140] : x > 42 && x < 56 ? [130, 70, 230] : [90, 60, 80]; return [c, y % 2 ? .24 : x < 25 && y === 22 ? .95 : .55, .75, 1]; } // la rambarde
      if (y >= 24) return [y === 27 ? [190, 70, 70] : [84, 60, 92], y === 27 ? .45 : .28, .9];
      if (neonDans(x, y, 0, 1, 5, 6)) return [NEON_C.am, y === 1 || y === 5 || x === 4 ? .6 : .85 + h % 3 * .07, .7]; // enseignes de gauche
      if (neonDans(x, y, 0, 12, 6, 17)) return [[80, 226, 140], x % 2 ? .75 : .4, .6];
      if (y < 9 && x > 12 + y * 1.6 && x < 25 + y * .7) return [[255, 66, 84], .72 - y * .06, .8]; // l'auvent rouge
      if (neonDans(x, y, 44, 0, 57, 19)) return y === 15 && x < 56 && x > 44 ? [NEON_C.cl, .9, .7] : [x > 52 ? [255, 110, 255] : [176, 80, 246], .92 - Math.abs(x - 52) * .035 - (y > 12 ? .1 : 0), .85]; // la lueur violette
      if (L > .15) return [[255, 160, 74], L * .85, .85];
      if (x < 37 && (y === 10 || y === 17) && x > 5) return [[120, 60, 84], .4, .9];
      if (x > 7 && x < 34 && y > 10 && y < 17 && x % 7 > 1) return [[96, 70, 124], (x + y) % 7 === 3 ? .5 : .28, .9];
      return h % 17 === 0 && y % 2 && x > 5 ? [x < 30 ? [90, 200, 130] : NEON_C.am, .45, .5] : [[70, 44, 78], x > 57 ? .24 : .2, .95]; });
    neonLueur(A, 154, 24, 34, 44, [255, 170, 80], .75); A.rect(149, 40, 7, 76, [70, 46, 62]); A.rect(154, 40, 2, 76, [255, 170, 90], .6); A.rect(147, 56, 11, 5, [110, 74, 78]); A.rect(151, 2, 7, 38, [255, 214, 130]); A.rect(153, 3, 3, 36, [255, 250, 230]); A.rect(149, 0, 11, 3, [90, 60, 70]);
    const P = neonPlume(A, 0, -12), B = [86, 48, 74], C = [190, 118, 134];
    P.f([112, 92, 122], [212, 121, 222, 118, 288, 118, 288, 146, 224, 146, 212, 138]); P.f([206, 180, 196], [210, 119, 220, 116, 288, 116, 288, 123, 222, 123]); P.f([78, 60, 94], [212, 124, 222, 125, 222, 146, 212, 138]); // le bac
    for (const [c, d, r] of [[B, 0, 0], [C, -1.5, 1.6]]) { const T = p => P.t(c, p.map((v, i) => i % 3 === 0 ? v + d : i % 3 === 2 ? Math.max(.6, v - r - (r && 1)) : v));
      T([243, 120, 8, 243, 108, 5.5, 236, 98, 5, 232, 86, 5, 238, 74, 5, 238, 64, 4, 246, 52, 3.4, 254, 38, 3, 254, 18, 2.6, 248, 4, 2]); T([237, 66, 3.4, 228, 58, 2.6, 214, 60, 1.8, 204, 60, 1.4]); T([240, 60, 3, 234, 50, 2.4, 230, 38, 2, 212, 26, 1.6, 196, 30, 1.2]); T([246, 54, 2.4, 258, 52, 1.8, 264, 48, 1.4]); }
    [[190, 27, 19, 9], [184, 37, 13, 6], [198, 57, 21, 7], [214, 64, 13, 6], [234, 43, 19, 10], [248, 53, 14, 7], [222, 13, 24, 11], [262, 14, 27, 12], [264, 50, 8, 6], [238, 22, 14, 7]].forEach(([X, Y, a, b], m) => { // le feuillage, en petites touffes
      for (let j = -b; j < b; j += 2) for (let i = -a; i < a; i += 2) { const h = hash2(X + i, Y + j), q = Math.hypot(i / a, j / b) + (h % 10) * .045; if (q > 1.08) continue;
        const l = -j / b - i / a * .4 + (h % 7) * .13; A.rect(X + i, Y + j - 12 + (Math.sin(f * .09 + m) > .5 && j > 0 ? 1 : 0), 2, 2, l > .85 ? [255, 190, 214] : l > .2 ? m < 2 ? [255, 140, 120] : [255, 110, 160] : l > -.35 ? [214, 62, 122] : [134, 36, 92]); } });
    for (let i = 0; i < 26; i++) { const h = hash2(i, 21), u = (f * (.006 + h % 5 * .001) + h % 100 / 100) % 1, x = 176 + h % 112 - u * 46 + Math.sin(u * 9 + h) * 5, y = 14 + h % 40 + u * 118; A.rect(Math.round(x), Math.round(y), 2, i % 3 ? 1 : 2, i % 2 ? [255, 143, 180] : [255, 200, 220]); } // les pétales
    for (let i = 0; i < 46; i++) { const h = hash2(i, 7), x = h % 296 - 4, y = (h % 144 + f * (11 + h % 5)) % 150; for (let j = 0; j < 5; j++) A.sur(x - (j >> 2), y + j, NEON_C.cl, .32); } // une pluie fine
  },
  (A, t, f, n) => { // la fusée devant la Lune : le couple reste immobile au bord du toit ; le tout à gauche de la croisée de la fenêtre
    const R = 98, a = 126, b = -12, Y = Math.round(54 - t * 26);
    A.cases((x, y, h) => { const X = x * 4 + 2 - a, Z = y * 4 + 2 - b, q = Math.hypot(X, Z) / R;
      if (q < 1.03) { const m = Math.sin(X * .05 + 2) + Math.sin(Z * .06 + X * .03) + Math.sin(X * .11 - Z * .08) * .5; return [m > .75 ? [176, 236, 255] : m > .3 ? [222, 246, 255] : [255, 250, 255], .97 - (h % 9 === 0 ? .06 : 0), 1]; }
      const k = Math.max(0, 1.45 - q) / .45; return h % 41 === 0 && k < .1 ? [[170, 200, 255], (f + h) % 50 < 6 ? .55 : .3, .16] : [[70, 134, 255], .06 + k * k * .85, .9]; });
    for (let y = 0; y < 92; y++) for (let x = 20; x < 232; x++) { const q = Math.hypot(x + .5 - a, y + .5 - b); if (q > R && q < R + 6) A.sur(x, y, [120, 190, 255], 1 - (q - R) * .1); } // bord net, liseré bleu
    const v = .8 + (f % 3) * .1; for (let x = 0; x < 288; x++) { const k = Math.max(0, 1 - Math.abs(x - a) / 140); A.sur(x, Y + 15, [255, 226, 110], k * .8 * v); if ((x + f) % 3) { A.sur(x, Y + 14, [255, 226, 110], k * .4 * v); A.sur(x, Y + 16, [255, 226, 110], k * .4 * v); } } // le fin halo jaune
    for (let y = Y + 13; y < 100; y++) { const u = (y - Y - 13) / 46, l = 2 + Math.min(6, u * 6) + Math.sin(y * .55 - f * .35) * .8 + Math.sin(y * .23 + f * .2) * .7; for (let x = Math.round(a - l); x < a + l; x++) A.sur(x, y, u < .16 ? [255, 255, 236] : u < .5 ? [255, 232, 120] : u < .85 ? [206, 190, 120] : [122, 140, 160], x > a + l * .3 ? .7 : .95); } // la traînée
    neonLueur(A, a, Y + 15, 26, 13, [255, 236, 130], .9 * v);
    const P = neonPlume(A, a - 144); P.f([92, 82, 124], [144, Y - 5, 146, Y + 1, 147, Y + 8, 147, Y + 14, 141, Y + 14, 141, Y + 8, 142, Y + 1]); P.t([190, 170, 214], [142.5, Y + 2, .5, 142, Y + 12, .5]); A.rect(a - 4, Y + 11, 8, 3, [66, 54, 100]);
    P.f([6, 3, 16], [56, 128, 100, 125, 144, 124, 188, 125, 232, 128, 240, 145, 48, 145]); P.t(NEON_C.mg, [56, 128, .5, 48, 144, .5]); P.t([150, 255, 110], [232, 128, .5, 240, 144, .5]); // le toit noir
    P.f([62, 74, 178], [128, 105, 137, 103, 144, 109, 146, 125, 119, 125, 121, 115]); P.f([40, 34, 110], [124, 116, 134, 112, 146, 119, 146, 125, 120, 125]); P.t([150, 190, 255], [131, 107, 1.4, 139, 112, 1.6, 145, 109, 1.4]); P.t(NEON_C.mg, [127, 105, .5, 121, 115, .5, 119, 124, .5]); P.t(NEON_C.mg, [122, 120, .5, 133, 118, .5, 141, 123, .5]); // elle
    P.f(NEON_C.jo, [142, 104, 150, 102, 156, 110, 158, 125, 143, 125]); P.f(NEON_C.ja, [148, 102, 153, 105, 157, 112, 158, 125, 152, 125, 153, 112]); P.f([110, 150, 220], [143, 112, 156, 112, 157, 115, 143, 115]); P.t([190, 255, 110], [152, 103, .5, 157, 112, .5, 158, 124, .5]); // lui
    P.t([134, 90, 110], [143, 100, 3.2, 143, 100, 3.2]); P.f([24, 16, 52], [140, 98, 141, 93, 145, 94, 147, 90, 149, 95, 152, 95, 149, 102, 145, 101]); P.t([206, 214, 255], [135, 98, 5, 135, 100, 4.4]); P.t(NEON_C.bl, [132, 95, 1, 135, 94, 1]); P.t(NEON_C.mg, [130, 97, .5, 131, 103, .5]);
  },
  (A, t, f, n) => { // la chambre : ils se sont assoupis devant la baie vitrée ; à la fin, la veste jaune part en poussière dorée
    const ENSEIGNES = [[26, 8, 'am'], [29, 8, 'cy'], [30, 8, 'cy'], [33, 8, 'cy'], [34, 8, 'cy'], [36, 8, 'am'], [37, 8, 'am'], [46, 9, 'vi'], [46, 11, 'mg'], [46, 14, 'am'], [46, 16, 'am'], [58, 14, 'te'], [57, 14, 'te'], [57, 15, 'te'], [58, 15, 'te'], [27, 12, 'te'], [27, 14, 'mg'], [68, 14, 'mg'], [68, 15, 'cy']];
    A.cases((x, y, h) => { const g = hash2(x, y + 40), z = (g + (f >> 4)) % 17 ? 1 : .35, lit = (c, l = .6, k) => [c, l * z, .5, k];
      if (y < 23 && x > 0 && x < 70) { // la ville
        const s = ENSEIGNES.find(s => s[0] === x && s[1] === y);
        if (s) return [NEON_C[s[2]], (f + x * 7) % 90 < 3 ? .3 : 1, .85];
        if (x === 48 && y > 3 && y < 14 || (x === 60 || x === 61) && y > 1 - (x - 61) && y < 9) return [NEON_C.cy, (f + x) % 110 < 3 ? .4 : 1, .85]; // enseignes verticales
        if (x < 9 && x > 3) return y % 5 && h % 5 ? lit(NEON_C.te, .5, 3) : [[30, 50, 130], .35, .9];
        if (x === 9 && h % 3) return lit(NEON_C.cy, .7);
        if (x > 10 && x < 26 && y > 6 - (x < 18 ? 9 : 0)) { if (y === 13 && x < 18 && x > 11) return [x % 2 ? NEON_C.mg : NEON_C.cl, .95, .8]; return (y === 8 || y === 10 || y === 12 || y > 14 && y < 20 && x > 13 && x < 25) && h % 9 ? lit(y > 14 ? NEON_C.am : [255, 232, 120], .6, 3) : x < 18 && y < 7 && h % 4 === 0 ? lit(NEON_C.am, .6, 3) : [[26, 32, 98], .4, .9]; }
        const k = hash2(x >> 2, 3), top = 10 + k % 7 - (x > 44 && x < 54 ? 5 : 0);
        if (y >= top) return h % 5 === 0 ? lit(x > 54 && x < 66 && y < 16 ? [200, 240, 110] : k % 2 ? NEON_C.te : NEON_C.cy, .5, 3) : [[30, 38, 112], .42, .9];
        return [[36, 48, 150], .24 + y * .012, .9]; }
      if (y < 25) return [y === 23 || x < 1 || x > 69 ? [110, 214, 255] : [80, 140, 240], y === 24 ? .6 : .95, .9]; // le cadre lumineux et le rebord
      const bras = x < 7 - (y - 26) * .25 || x > 64 + (y - 26) * .25;
      if (bras) return y === 27 && (x > 2 && x < 6 || x > 65 && x < 69) ? [[255, 214, 255], 1, .9] : [[74, 104, 232], .72 - (y - 25) * .022, .9]; // les accoudoirs
      if (y === 25) return [[90, 130, 255], .8, .85]; if (y === 33) return [[96, 130, 250], .62, .85];
      return [[44, 60, 186], (x % 10 === 5 ? .22 : .52) - (y - 26) * .02 + (y > 33 ? .16 : 0), .95]; }); // la banquette
    for (let k = 0; k < 3; k++) for (let y = 0; y < 92; y++) for (let w = 0; w < [16, 5, 9][k]; w++) { const x = 60 + [0, 24, 130][k] + t * 26 - y * .5 + w; if (x > 4 && x < 280) A.sur(x, y, [150, 200, 255], .11); } // reflets sur la vitre
    const P = neonPlume(A, 0, -16);
    P.f([86, 170, 246], [232, 112, 246, 96, 262, 97, 275, 104, 264, 111]); P.f([54, 112, 220], [236, 112, 264, 106, 275, 104, 264, 111]); P.f([120, 212, 255], [208, 108, 222, 91, 240, 84, 260, 84, 250, 98, 236, 112]); P.f([74, 154, 246], [208, 108, 230, 104, 246, 94, 260, 84, 250, 98, 236, 112]); P.t([214, 246, 255], [212, 103, .5, 223, 91, .5, 240, 85, .5, 258, 84, .5]); // les coussins
    P.f([44, 36, 92], [277, 116, 277, 100, 280, 96, 280, 88, 284, 88, 284, 96, 287, 100, 287, 116]); P.f(NEON_C.am, [278, 103, 286, 103, 286, 110, 278, 110]);
    const E = neonPlume(A, 14, -16); // le couple, à droite de la croisée de la fenêtre
    // elle, allongée le long de la vitre, la tête sur son épaule
    E.t([46, 34, 98], [54, 108, 4, 78, 107, 5, 100, 104, 6]); E.t([96, 82, 176], [98, 103, 6, 112, 95, 8, 130, 93, 10, 150, 98, 10]); E.t([170, 150, 236], [98, 97, .6, 112, 87, .8, 124, 83, .8, 134, 83, .8]);
    E.t([206, 218, 255], [146, 97, 9, 164, 96, 10, 172, 102, 8]); E.t([140, 154, 232], [150, 103, 5, 168, 106, 5]); E.t([206, 218, 255], [176, 98, 5, 178, 108, 4, 166, 111, 3.4]); E.t([110, 120, 210], [172, 98, .5, 173, 107, .5]);
    E.t([238, 206, 226], [160, 80, 6, 160, 86, 5]); E.f([206, 192, 255], [153, 80, 155, 70, 162, 64, 171, 64, 178, 70, 180, 80, 178, 92, 173, 88, 168, 92, 166, 80, 160, 74, 156, 82]); E.f([250, 232, 255], [157, 70, 163, 65, 171, 65, 177, 70, 168, 69, 161, 72]); E.t([255, 143, 230], [178, 78, .5, 178, 90, .5]);
    const avant = A.d.slice();
    E.f([32, 38, 104], [112, 152, 124, 138, 166, 138, 178, 152, 176, 164, 114, 164]); E.t([58, 68, 160], [120, 152, 6, 144, 157, 5]); E.t([58, 68, 160], [170, 152, 6, 146, 158, 5]); E.t(NEON_C.mg, [113, 158, .5, 117, 147, .5]); E.t(NEON_C.mg, [176, 158, .5, 173, 147, .5]); // lui, assis au pied de la banquette
    E.f(NEON_C.ja, [122, 112, 132, 103, 160, 103, 169, 112, 173, 134, 168, 148, 124, 148, 117, 134]); E.f(NEON_C.jo, [117, 134, 122, 120, 130, 128, 132, 148, 124, 148]); E.f(NEON_C.jo, [173, 134, 167, 120, 160, 128, 158, 148, 168, 148]); E.f([26, 18, 54], [137, 104, 156, 104, 154, 130, 150, 144, 140, 144, 136, 124]); E.f([124, 170, 240], [119, 124, 130, 127, 130, 131, 118, 129]); E.f([124, 170, 240], [172, 124, 161, 127, 161, 131, 173, 129]); E.t([255, 240, 170], [122, 112, .6, 132, 103, .6]); E.f([150, 200, 255], [131, 103, 137, 98, 141, 112, 138, 122]); E.f([150, 200, 255], [161, 103, 156, 98, 152, 112, 154, 122]);
    E.t([158, 110, 122], [134, 142, 4, 146, 146, 3.4]); E.t([112, 74, 104], [147, 88, 8, 146, 98, 6]); E.t([158, 110, 122], [149, 86, 7, 148, 95, 5]); E.f([30, 20, 62], [135, 88, 135, 76, 139, 71, 137, 64, 144, 68, 149, 62, 151, 68, 158, 68, 156, 74, 159, 82, 153, 80, 147, 84, 141, 82, 139, 90]); E.t([104, 86, 190], [138, 74, .5, 144, 69, .5]);
    const k = (t - .7) / .17;
    if (k > 0) { const lui = A.d.slice(); A.d.set(avant); // il se défait de haut en bas, grain par grain
      for (let y = 44; y < 144; y += 2) for (let x = 122; x < 196; x += 2) { const i = (y * 288 + x) * 4; if (lui[i] === avant[i] && lui[i + 1] === avant[i + 1] && lui[i + 2] === avant[i + 2]) continue;
        const h = hash2(x, y), u = (k * 1.5 - (y - 44) * .006 - h % 100 * .003) / .6; if (u >= 1) continue;
        if (u <= 0) A.rect(x, y, 2, 2, lui.slice(i, i + 3)); else if ((f + h) % 9 >= u * 4) A.rect(Math.round(x + Math.sin(u * 5 + h % 7) * u * 8 + u * 22), Math.round(y - u * u * (24 + h % 40)), u < .5 ? 2 : 1, u < .5 ? 2 : 1, u < .3 ? [255, 233, 168] : NEON_C.am, 1 - u * .5); } }
    P.f([84, 120, 214], [89, 164, 89, 146, 92, 141, 92, 134, 97, 134, 97, 141, 100, 146, 100, 164]); P.t([200, 230, 255], [91, 147, .5, 91, 160, .5]); P.f([214, 226, 255], [90, 149, 99, 149, 99, 156, 90, 156]); P.f([150, 190, 90], [64, 155, 72, 155, 72, 164, 64, 164]); P.f(NEON_C.am, [64, 154, 72, 154, 72, 156, 64, 156]); // la bouteille et la canette, au premier plan
  },
];
// vue Nuit néon : six scènes originales de 20 s en pixel art plein ; K = outils, s = secondes depuis le début de la scène (0 à 20)
const rvb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mele = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u), borne = v => Math.max(0, Math.min(1, v));
const NUIT_C = Object.fromEntries(Object.entries({ n0: '#110927', n1: '#1B0D3D', n2: '#241050', n3: '#4B1A72', n4: '#7A2380', b0: '#150B31', b1: '#201246', b2: '#2D1A62', b3: '#35206F', b4: '#4A2F8C', mg: '#FF4FD8', ro: '#FF8FE6', cy: '#4FE3FF', cl: '#BFF6FF', am: '#FFC46B', ac: '#FFD99A', bl: '#FFF7FE', ve: '#4FE3B0', vf: '#2A7A6E', la: '#E7CFF5', li: '#B690D6', bo: '#8A4B6A', co: '#FF7A6B', pe: '#D99A86' }).map(([k, h]) => [k, rvb(h)]));
const NUIT_CIEL = [['#110927', '#1B0D3D', '#241050', '#35155F', '#4B1A72', '#621E79', '#7A2380'], ['#35206F', '#4B2A8A', '#6E3A9E', '#9A4BAE', '#C865B8', '#EE86BE', '#FFB49A'], ['#6E5FC0', '#9A78D0', '#C993DC', '#F4B5E8', '#FFC4C8', '#FFD0A6', '#FFE3B0']].map(l => l.map(rvb)); // nuit, crépuscule (de jour), aube
const NUIT_TULIPE = ['m.M.m', 'mMmMm', 'mmmmm', '.mmm.', '..v..', 'v.v.v', '.vvv.', '..v..'];
const nuitKit = (A, f, n) => { // f : images écoulées, n : nuit
  const C = NUIT_C, H = hash2, { sur, rect } = A, { f: poly, t: trait } = neonPlume(A), B = i => n ? C['b' + i] : mele(C['b' + i], [150, 74, 160], .28);
  const K = { A, C, H, B, n, fr: f, sur, rect, poly, trait,
    ciel(T, y1, y0 = 0) { const h = (y1 - y0) / T.length; T.forEach((c, i) => { const y = Math.round(y0 + i * h); rect(0, y, 288, Math.ceil(h) + 1, c); if (i) for (let x = 0; x < 288; x++) { if (x % 2) sur(x, y - 1, c); if (x % 4 === 0) sur(x, y - 2, c); } }); },
    etoiles(N, bas) { for (let i = 0; i < N; i++) { const h = H(i, 5), x = h % 288, y = (h >>> 9) % bas, v = (f + h) % 44; sur(x, y, i % 4 ? C.la : C.cl, v < 5 ? 1 : .5); if (v < 3 && i % 5 === 0) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) sur(x + a, y + b, C.la, .5); } },
    halo(x, y, R, c, k, ry = R) { for (let j = -ry; j <= ry; j++) for (let i = -R; i <= R; i++) { const q = Math.hypot(i / R, j / ry); if (q < 1) sur(x + i, y + j, c, k * (q < .35 ? 1 : q < .65 ? .55 : (i + j) & 1 ? .34 : .14)); } }, // lumière en paliers nets
    disque(x, y, R, c, k) { for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j < R * R + R * .4) sur(x + i, y + j, c, k); },
    dessin(rows, x, y, pal, z = 1) { rows.forEach((r, j) => [...r].forEach((ch, i) => { if (pal[ch]) rect(Math.round(x) + i * z, Math.round(y) + j * z, z, z, pal[ch]); })); },
    nuage(x, y, w, c, k = 1) { x = Math.round(x); rect(x, y, w, 3, c, k); rect(x + 5, y - 3, w - 16, 3, c, k); rect(x + 10, y - 5, w * .3 | 0, 2, c, k); rect(x + w * .55 | 0, y - 5, w * .16 | 0, 2, c, k); rect(x + 8, y + 3, w - 14, 1, c, k); },
    tour(x, y, w, bas, c, g, { al = 1, px = 4, py = 5, l = 2, h = 2, d = 6 } = {}) { // une tour ; al : part des fenêtres allumées
      x = Math.round(x); if (x > 288 || x + w < 0) return;
      rect(x, y, w, bas - y, c); rect(x, y, 1, bas - y, mele(c, C.mg, .3)); rect(x + w - 2, y, 2, bas - y, mele(c, C.n0, .35)); rect(x, y, w, 1, mele(c, C.la, .3));
      const m = mele(c, C.n0, .28); for (let j = y + 4, r = 0; j < bas - 2; j += py, r++) for (let i = x + 3, q = 0; i < x + w - 3; i += px, q++) { const z = H(q + g * 37, r + g), on = z % 10 < d && (z >>> 5) % 100 < al * 100 && (z + (f >> 4)) % 41; rect(i, j, l, h, on ? [C.am, C.ac, C.am, C.cy, C.ro][(z >>> 8) % 5] : m); } },
    enseigne(x, y, w, h, c, g, on = 1) { // une enseigne debout, avec des signes inventés
      const v = on > 0 && (on >= 1 ? (f + g * 17) % 70 > 2 : (f * 7 + g) % 5 > 2), m = v ? c : mele(C.b1, c, .25); x = Math.round(x);
      if (v) K.halo(x + (w >> 1), y + (h >>> 1), w + 9, c, .3, (h >>> 1) + 9); rect(x, y, w, h, C.b0); rect(x, y, w, 1, m); rect(x, y + h - 1, w, 1, m); rect(x, y, 1, h, m); rect(x + w - 1, y, 1, h, m);
      for (let j = y + 3, k = 0; j < y + h - 5; j += 6, k++) for (let b = 0; b < 12; b++) if (H(g * 9 + k, b) % 5 < 3) rect(x + 2 + b % 3 * ((w - 4) / 3), j + (b / 3 | 0), Math.max(1, (w - 4) / 3 | 0), 1, v ? (k % 2 ? C.bl : c) : m); },
    pluie(N, k, p = .18) { for (let i = 0; i < N; i++) { const h = H(i, 77), y = ((h >>> 4) % 170 + f * (8 + h % 5)) % 170 - 14, x = h % 330 - y * p; for (let j = 0; j < 6; j++) sur(x - j * p, y + j, C.cl, k * (.25 + j * .14)); } },
    vapeur(x, y, N, h, c, k = .3) { for (let i = 0; i < N; i++) { const q = (f * .018 + i / N) % 1, r = 2 + q * 5 | 0; K.halo(Math.round(x + Math.sin(q * 6 + i * 2) * 4 + q * 5), Math.round(y - q * h), r + 2, c, k * Math.sin(q * Math.PI)); } },
    reflet(y0, y1, k, c, e = 1, amp = .06) { // le sol mouillé ou l'eau renvoie ce qui est au-dessus de y0
      const d = A.d; for (let y = y0; y < y1; y++) { const q = y - y0, Y = Math.max(0, y0 - 1 - Math.round(q * e)), dx = Math.round(Math.sin(y * .8 + f * .3) * (.4 + q * amp) + Math.sin(y * .31 - f * .13) * q * amp * .6); for (let x = 0; x < 288; x++) { const o = (Y * 288 + Math.max(0, Math.min(287, x + dx))) * 4; sur(x, y, [d[o], d[o + 1], d[o + 2]]); sur(x, y, c, 1 - k); } } },
    passant(x, y, sens, i) { // un passant sous son parapluie, pieds en y
      const [p, m, q] = [[C.mg, C.b4, C.ro], [C.cy, C.bo, C.cl], [C.am, [60, 80, 160], C.ac], [C.ve, C.n4, C.bl], [C.li, [44, 90, 110], C.la]][i % 5], a = f * .75 + i * 2, b = Math.abs(Math.sin(a)) > .7 ? 1 : 0, t = (dx, dy) => [x + dx * sens, y + dy - b], P = l => l.flatMap(([u, v]) => t(u, v)), pas = Math.sin(a) * 4;
      trait(C.b0, [x, y - 11, 1.3, x + pas * sens, y - 1, 1.1]); trait(C.b1, [x, y - 11, 1.3, x - pas * sens, y - 1, 1.1]); rect(x + pas * sens - 1, y - 1, 3, 1, p); rect(x - pas * sens - 1, y - 1, 3, 1, p);
      poly(m, P([[-4, -23], [3, -23], [5, -9], [-6, -9]])); poly(mele(m, C.n0, .4), P([[-4, -23], [-2, -23], [-3, -9], [-6, -9]])); trait(C.pe, [...t(0, -26), 2.6, ...t(0, -26), 2.6]); poly(C.b0, P([[-4, -27], [-2, -30], [3, -30], [3, -27], [-1, -27], [-2, -23], [-4, -23]]));
      trait(m, [...t(1, -20), 1.2, ...t(5, -17), 1.1]); trait(C.la, [...t(5, -17), .5, ...t(5, -37), .5]);
      poly(p, P([[-9, -31], [-7, -36], [-1, -40], [8, -40], [15, -36], [18, -31]])); poly(q, P([[1, -39], [6, -39], [4, -33], [0, -33]])); poly(mele(p, C.n0, .35), P([[-9, -31], [-7, -33], [16, -33], [18, -31]])); },
  };
  return K;
};
const NUIT = [
  (K, s) => { // les toits : la ville s'allume quartier par quartier sous une grande lune
    const { C, H, B, n, fr, rect, sur, poly, trait } = K, al = d => borne((s - d) / 2.5);
    K.ciel(NUIT_CIEL[n ? 0 : 1], 120); if (n) K.etoiles(46, 66);
    K.halo(208, 40, 58, n ? C.mg : C.bl, .3); K.disque(208, 40, 26, C.la); K.disque(204, 37, 21, C.bl, .55); [[198, 30, 5], [216, 46, 7], [201, 50, 3], [220, 28, 3], [208, 38, 2]].forEach(([x, y, r]) => K.disque(x, y, r, C.li, .55));
    [[30, 24, 56, 1.6], [150, 47, 70, 2.4], [250, 18, 44, 1.2]].forEach(([x, y, w, v]) => K.nuage((x + s * v) % 340 - 30, y, w, n ? [92, 34, 124] : [255, 196, 214], .85));
    for (let i = 0; i < 24; i++) { const h = H(i, 21), y = 64 + h % 22; K.tour(i * 12.6 - 6, y, 11 + h % 5, 124, mele(B(4), n ? C.n4 : [238, 134, 190], .45), i, { al: al(1 + i * .3), px: 3, py: 4, l: 1, h: 2, d: 5 }); if (h % 3 === 0) rect(i * 12.6 | 0, y - 7, 1, 7, B(4)); }
    [[-6, 62, 28], [24, 48, 22], [48, 76, 27], [77, 56, 20], [99, 82, 25], [122, 44, 19], [148, 78, 24], [174, 88, 29], [205, 72, 24], [231, 50, 22], [255, 66, 38]].forEach(([x, y, w], i) => { K.tour(x, y, w, 126, B(2 + i % 2), 60 + i, { al: al(4 + (i * 5 % 11) * .7), px: 5, py: 6, l: 3, h: 3 }); if (i % 3 === 1) { rect(x + 6, y - 5, w - 12, 5, B(1)); rect(x + (w >> 1), y - 16, 1, 11, B(1)); if (fr % 14 < 7) { sur(x + (w >> 1), y - 17, C.co); K.halo(x + (w >> 1), y - 17, 4, C.co, .5); } } });
    [[30, 58, 9, 32, C.mg, 5], [84, 64, 8, 26, C.cy, 7], [127, 78, 8, 26, C.am, 8.5], [237, 60, 9, 38, C.cy, 10], [212, 80, 8, 20, C.mg, 11.5]].forEach(([x, y, w, h, c, d], i) => K.enseigne(x, y, w, h, c, i + 1, (s - d) * 1.2));
    { const x = Math.round(318 - s * 19), y = 26 + Math.round(Math.sin(s * .8) * 2), D = mele(C.b4, C.li, .35); // le dirigeable à la tulipe
      poly(D, [x, y + 9, x + 6, y + 3, x + 18, y, x + 38, y, x + 50, y + 3, x + 57, y + 9, x + 50, y + 15, x + 38, y + 18, x + 18, y + 18, x + 6, y + 15]); poly(mele(D, C.n0, .4), [x + 3, y + 12, x + 54, y + 12, x + 48, y + 16, x + 38, y + 18, x + 18, y + 18, x + 8, y + 16]); poly(mele(D, C.bl, .35), [x + 12, y + 3, x + 19, y + 1, x + 37, y + 1, x + 42, y + 3]);
      poly(C.n4, [x + 50, y + 5, x + 62, y - 2, x + 62, y + 5, x + 57, y + 9, x + 62, y + 13, x + 62, y + 20, x + 50, y + 13]); rect(x + 22, y + 18, 16, 4, C.b1); for (let i = 0; i < 4; i++) rect(x + 24 + i * 4, y + 19, 2, 2, C.am);
      K.halo(x + 28, y + 9, 13, C.mg, .4); K.dessin(NUIT_TULIPE, x + 21, y + 1, { m: C.mg, M: C.ro, v: C.ve }, 2); if (fr % 10 < 5) sur(x, y + 9, C.bl); }
    // les toits du premier plan
    rect(0, 116, 118, 28, B(1)); rect(0, 114, 120, 3, B(3)); rect(0, 114, 120, 1, C.li, .7); rect(118, 126, 170, 18, C.b0); rect(116, 124, 172, 3, B(2)); rect(116, 124, 172, 1, C.mg, .5);
    for (let x = 4; x < 112; x += 9) rect(x + (x % 2), 121 + x % 3 * 7, 6, 1, B(2)); for (const [x, y] of [[126, 131], [160, 137], [206, 133], [250, 138]]) rect(x, y, 14, 1, B(1));
    rect(18, 90, 27, 20, C.bo); for (let x = 18; x < 45; x += 4) rect(x, 90, 1, 20, mele(C.bo, C.n0, .4)); rect(18, 95, 27, 1, C.b1); rect(18, 104, 27, 1, C.b1); poly(mele(C.bo, C.n0, .35), [15, 90, 31, 81, 48, 90]); trait(C.b0, [21, 110, .8, 19, 116, .8]); trait(C.b0, [42, 110, .8, 44, 116, .8]); rect(18, 91, 2, 18, C.ro, .4); // le réservoir
    rect(66, 104, 18, 11, B(3)); rect(68, 106, 9, 7, C.b0); for (let i = 0; i < 4; i++) sur(72 + Math.round(Math.cos(fr * .7 + i * 1.57) * 2.4), 109 + Math.round(Math.sin(fr * .7 + i * 1.57) * 2.4), C.li); K.vapeur(80, 102, 4, 30, C.la, .22);
    trait(C.b0, [100, 92, .6, 100, 115, .6]); trait(C.li, [100, 95, .4, 160, 101, .4, 214, 96, .4]); trait(C.b0, [214, 92, .6, 214, 125, .6]); // la corde à linge
    [[110, C.mg, 9, 12], [124, C.la, 11, 9], [158, C.cy, 8, 13], [172, C.am, 10, 10], [190, C.ro, 9, 12]].forEach(([x, c, w, h], i) => { const y = Math.round(96 + 5 * Math.sin((x - 100) / 114 * Math.PI)); for (let j = 0; j < h; j++) rect(x + Math.round(Math.sin(fr * .22 + i + j * .25) * j * .16), y + j, w, 1, j > h - 3 ? mele(c, C.n0, .3) : mele(c, C.b2, .25)); });
    poly(C.b1, [234, 124, 240, 108, 268, 108, 274, 124]); const v = al(7); poly(mele(C.b2, C.am, .15 + v * .8), [238, 122, 243, 110, 253, 110, 253, 122]); poly(mele(C.b2, C.ac, .15 + v * .8), [255, 122, 255, 110, 265, 110, 270, 122]); if (v) K.halo(254, 114, 26, C.am, .28 * v, 16); // la verrière
    for (const [x, d] of [[12, 3], [36, 9], [74, 5], [96, 12]]) { const v = al(d); rect(x - 1, 121, 14, 17, C.b0); rect(x, 122, 12, 15, mele(C.b2, C.am, v * .75)); rect(x, 122, 12, 4, mele(C.b2, C.ac, v * .9)); rect(x + 6, 122, 1, 15, C.b0); rect(x, 129, 12, 1, C.b0); rect(x - 2, 138, 16, 2, B(3)); if (v) K.halo(x + 6, 130, 13, C.am, .2 * v); }
    for (let i = 0; i < 5; i++) { const x = 130 + i * 17, c = [C.mg, C.cy, C.am, C.ro, C.mg][i]; K.halo(x + 4, 121, 9, c, .3); K.dessin(NUIT_TULIPE, x + 2 + Math.round(Math.sin(fr * .09 + i) * .6), 117, { m: c, M: C.bl, v: C.ve }); rect(x, 125, 9, 5, C.bo); rect(x, 125, 9, 1, mele(C.bo, C.ac, .4)); }
    rect(118, 134, 170, 1, B(2)); for (let i = 0; i < 12; i++) { const x = 122 + i * 14, y = 134 + Math.round(3 * Math.sin(i * 1.57 + .8)), v = s > 9 + i * .15, c = [C.am, C.mg, C.cy][i % 3]; if (v) K.halo(x, y + 2, 6, c, .4); rect(x - 1, y + 1, 3, 3, v ? ((fr >> 2) + i) % 7 ? c : C.bl : C.b3); }
    K.dessin(CHAT_TOIT, 50, 101, { b: C.b0, y: C.am }); trait(C.b0, [60, 113, 1, 63 + Math.round(Math.sin(fr * .18) * 1.5), 108, .8]);
  },
  (K, s) => { // le marché de nuit : trois étals, des lanternes, des passants sous leurs parapluies
    const { C, H, B, fr, rect, sur, poly, trait } = K;
    rect(0, 0, 288, 118, B(1)); for (let k = 0; k < 6; k++) { const x = k * 50 - 8; rect(x, 0, 48, 108, B(k % 2 ? 2 : 1)); rect(x, 0, 1, 108, B(3)); rect(x + 46, 0, 4, 108, C.b0); for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const h = H(k * 2 + i, j + 40), on = h % 3 && (h + (fr >> 5)) % 9; rect(x + 7 + i * 19, 4 + j * 26, 14, 16, C.b0); rect(x + 8 + i * 19, 5 + j * 26, 12, 14, on ? mele(C.b2, h % 2 ? C.am : C.ro, .55) : C.b2); rect(x + 13 + i * 19, 5 + j * 26, 1, 14, C.b0); rect(x + 8 + i * 19, 11 + j * 26, 12, 1, C.b0); if (on && h % 5 === 0) K.dessin(CHAT_TOIT.slice(0, 9), x + 9 + i * 19, 10 + j * 26, { b: C.b0, y: C.am }); rect(x + 6 + i * 19, 20 + j * 26, 16, 2, B(3)); } }
    K.enseigne(92, 8, 10, 40, C.cy, 21); K.enseigne(190, 4, 10, 44, C.mg, 24); K.enseigne(4, 14, 9, 30, C.ve, 27); K.enseigne(276, 10, 9, 34, C.am, 29);
    for (const [y0, d, r] of [[20, 0, 0], [33, 60, 1]]) { let a = null; for (let x = 0; x <= 288; x += 4) { const u = ((x + d) % 96) / 96, y = y0 + Math.sin(u * Math.PI) * 9; if (a) trait(C.b0, [a[0], a[1], .5, x, y, .5]); a = [x, y]; } for (let x = 12 + r * 14; x < 288; x += 30) { const u = ((x + d) % 96) / 96, y = Math.round(y0 + Math.sin(u * Math.PI) * 9), o = Math.round(Math.sin(fr * .12 + x) * .8), c = [C.co, C.am, C.mg][(x / 30 | 0) % 3]; K.halo(x + o, y + 6, 12, c, .32); poly(c, [x + o - 3, y + 2, x + o + 3, y + 2, x + o + 5, y + 5, x + o + 5, y + 8, x + o + 3, y + 11, x + o - 3, y + 11, x + o - 5, y + 8, x + o - 5, y + 5]); rect(x + o - 1, y + 3, 2, 7, C.ac); rect(x + o - 2, y + 1, 4, 1, C.b0); rect(x + o, y + 11, 1, 3, c); } }
    rect(0, 108, 288, 10, mele(B(3), C.am, .12)); for (let x = -4; x < 288; x += 16) { rect(x, 112, 1, 6, B(2)); rect(x + 8, 108, 1, 4, B(2)); } rect(0, 112, 288, 1, B(2)); rect(0, 117, 288, 1, C.li, .5);
    [[12, C.mg, 0], [105, C.cy, 1], [200, C.am, 2]].forEach(([x, c, k]) => { const w = 76, X = x + 38; // un étal : lumière chaude, marchand, comptoir, auvent
      rect(x + 3, 66, w - 6, 28, mele(C.bo, C.am, .5)); rect(x + 3, 66, w - 6, 5, mele(C.bo, C.n0, .3)); rect(x + 3, 80, w - 6, 1, mele(C.bo, C.n0, .2)); for (let i = 0; i < 9; i++) { const h = H(i, k + 60); rect(x + 7 + i * 7, 80 - 3 - h % 3, 4, 3 + h % 3, [C.ve, C.co, C.cl, C.ro, C.n4][h % 5]); }
      const g = Math.round(Math.sin(fr * .25 + k * 2)), M = [[236, 230, 250], C.ve, C.ro][k]; poly(M, [X - 8, 96, X - 7, 85, X - 3, 82, X + 4, 82, X + 8, 85, X + 9, 96]); trait(C.pe, [X + g * .5, 77, 4, X + g * .5, 78, 3.6]); poly([C.bl, C.b0, C.n4][k], [X - 5, 75, X - 4, 70, X + 4, 70, X + 5, 75]); if (!k) poly(C.bl, [X - 6, 71, X - 4, 66, X + 4, 66, X + 6, 71]); sur(X - 2 + g, 78, C.b0); sur(X + 2 + g, 78, C.b0); trait(M, [X + 7, 87, 1.6, X + 12 + g, 91, 1.5]); trait(C.pe, [X + 13 + g, 91, 1.4, X + 13 + g, 91, 1.4]);
      rect(x, 94, w, 14, mele(C.bo, C.b1, .35)); for (let i = 0; i < w; i += 6) rect(x + i, 96, 1, 12, mele(C.bo, C.n0, .5)); rect(x - 1, 93, w + 2, 2, mele(C.bo, C.ac, .5));
      if (k === 0) for (let i = 0; i < 4; i++) { const u = x + 8 + i * 17 - (i > 1 ? 0 : 0); [[0, 0], [4, 0], [8, 0], [2, -3], [6, -3], [4, -6]].forEach(([a, b]) => K.disque(u + a, 90 + b, 2, [C.co, C.am, C.ve, C.mg][i])); }
      if (k === 1) { rect(x + 9, 84, 18, 9, C.li); rect(x + 9, 84, 18, 2, C.la); rect(x + 7, 86, 2, 2, C.la); rect(x + 27, 86, 2, 2, C.la); for (let i = 0; i < 3; i++) { poly([C.mg, C.cl, C.co][i], [x + 54 + i * 7 - 3, 89, x + 54 + i * 7 + 3, 89, x + 54 + i * 7 + 2, 93, x + 54 + i * 7 - 2, 93]); } K.vapeur(x + 18, 82, 6, 44, C.bl, .4); }
      if (k === 2) for (let i = 0; i < 6; i++) { const u = x + 5 + i * 12, m = [C.mg, C.am, C.cy][i % 3]; if (i === 3) continue; rect(u, 88, 7, 5, C.b3); K.dessin(NUIT_TULIPE, u + 1, 80, { m, M: C.bl, v: C.ve }); }
      for (const u of [x, x + w - 2]) rect(u, 60, 2, 48, mele(C.bo, C.n0, .3)); poly(c, [x + 2, 50, x + w - 2, 50, x + w + 4, 64, x - 4, 64]); for (let i = 0; i < 6; i++) poly(C.bl, [x + 2 + i * 12.6, 50, x + 8 + i * 12.6, 50, x + 6.5 + i * 13.4, 64, x - 1 + i * 13.4, 64]); for (let i = 0; i < 12; i++) K.disque(x - 1 + i * 7, 65, 3, i % 2 ? c : C.bl); poly(C.n0, [x + 2, 50, x + w - 2, 50, x + w - 1, 53, x + 1, 53], .25);
      K.halo(X, 80, 46, C.am, .16, 26); });
    K.dessin(CHAT_TOIT, 88, 104, { b: C.b0, y: C.ve }); sur(94, 117, C.cl);
    [[0, 1, 13, -30], [1, -1, 11, 300], [2, 1, 9, -120], [3, -1, 14, 420], [4, 1, 12, -190]].forEach(([i, d, v, x]) => K.passant(Math.round(x + d * v * s), 118, d, i));
    K.reflet(118, 144, .62, C.n2, 2.6, .03); for (let i = 0; i < 26; i++) { const h = H(i, 90 + (fr >> 2) % 7), q = fr % 4; sur(h % 288 - q, 119 + (h >>> 9) % 25, C.cl, .5 - q * .1); sur(h % 288 + q, 119 + (h >>> 9) % 25, C.cl, .5 - q * .1); }
    K.pluie(70, .5);
  },
  (K, s) => { // le tram aérien : il glisse sur son câble, la ville défile derrière lui
    const { C, H, B, n, fr, rect, sur, poly, trait } = K, b = Math.round(Math.sin(fr * .11) * 1.4), X = 72, Y = 40 + b;
    K.ciel(NUIT_CIEL[n ? 0 : 1], 146); if (n) K.etoiles(34, 40);
    { const x = Math.round(252 - s * 1.5), y = 62, R = 34; K.halo(x, y, 52, C.mg, .22); for (let a = 0; a < 48; a++) { const q = a / 48 * 6.283; sur(x + Math.cos(q) * R, y + Math.sin(q) * R, C.li); sur(x + Math.cos(q) * (R - 3), y + Math.sin(q) * (R - 3), B(4)); } for (let i = 0; i < 12; i++) { const q = i / 12 * 6.283 + fr * .012, a = x + Math.cos(q) * R, u = y + Math.sin(q) * R, c = [C.mg, C.cy, C.am][i % 3]; trait(mele(B(4), C.li, .3), [x, y, .4, a, u, .4]); rect(Math.round(a) - 2, Math.round(u), 5, 4, c); rect(Math.round(a) - 1, Math.round(u) + 1, 3, 1, C.bl); } K.disque(x, y, 3, C.ro); trait(B(4), [x, y, 1, x - 16, 118, 1.2]); trait(B(4), [x, y, 1, x + 16, 118, 1.2]); } // la grande roue
    for (const [v, w, y0, dy, c, o] of [[4, 15, 78, 20, mele(B(4), n ? C.n4 : [238, 134, 190], .4), { px: 3, py: 4, l: 1, h: 2, d: 5 }], [13, 27, 62, 34, B(3), { px: 5, py: 6, l: 3, h: 3 }]]) { const S = s * v + 400; for (let i = Math.floor(S / w) - 1; i * w - S < 290; i++) { const h = H(i, w), y = y0 + h % dy; K.tour(i * w - S, y, w - 1 - h % 4, 146, c, i, o); if (w > 20 && h % 4 === 1) K.enseigne(i * w - S + 7, y + 8, 9, 30, [C.mg, C.cy, C.am, C.ve][(h >>> 6) % 4], i); if (w > 20 && h % 4 === 2) { const x = Math.round(i * w - S + 11); rect(x, y - 9, 1, 9, B(2)); if (fr % 14 < 7) K.halo(x, y - 10, 4, C.co, .7); } } }
    for (let x = 0; x < 288; x += 2) for (const [y, k] of [[122, .25], [129, .45], [136, .7]]) rect(x, y + Math.round(Math.sin(x * .05 + s + y) * 2), 2, 12, n ? C.n4 : C.ro, k * .5); // la brume entre les tours
    trait(C.b0, [0, 16, .9, 144, 20 + b * .5, .9]); trait(C.b0, [144, 20 + b * .5, .9, 288, 14, .9]); trait(C.li, [0, 15, .4, 144, 19 + b * .5, .4]); trait(C.li, [144, 19 + b * .5, .4, 288, 13, .4]);
    { const x = Math.round(330 - (s * 40 + 60) % 420); rect(x - 3, 0, 8, 144, C.b0); rect(x - 3, 0, 1, 144, C.mg, .6); for (let y = 24; y < 144; y += 12) { trait(B(3), [x - 2, y, .5, x + 4, y + 10, .5]); } rect(x - 14, 10, 30, 4, C.b0); rect(x - 14, 10, 30, 1, C.li, .6); if (fr % 8 < 4) { K.halo(x + 1, 6, 8, C.co, .6); rect(x, 5, 3, 3, C.co); } } // un pylône passe
    // le tram
    trait(C.b0, [144, 19 + b * .5, 1.2, 144, Y - 4, 1.6]); rect(134, 17 + Math.round(b * .5), 21, 4, C.b0); K.disque(137, 18 + Math.round(b * .5), 2, C.li); K.disque(151, 18 + Math.round(b * .5), 2, C.li);
    K.halo(144, Y + 30, 96, C.am, .2, 44); poly(C.b0, [X + 4, Y - 5, X + 140, Y - 5, X + 148, Y + 6, X - 4, Y + 6]); poly(C.n3, [X + 8, Y - 4, X + 136, Y - 4, X + 143, Y + 3, X + 1, Y + 3]); rect(X + 10, Y - 4, 124, 1, C.ro, .7); rect(X + 34, Y - 8, 30, 4, C.b1); rect(X + 88, Y - 8, 22, 4, C.b1);
    poly(C.b0, [X - 4, Y + 5, X + 148, Y + 5, X + 152, Y + 14, X + 152, Y + 52, X + 144, Y + 64, X, Y + 64, X - 8, Y + 52, X - 8, Y + 14]); poly(C.n4, [X - 3, Y + 6, X + 147, Y + 6, X + 151, Y + 14, X + 151, Y + 51, X + 143, Y + 63, X + 1, Y + 63, X - 7, Y + 51, X - 7, Y + 14]); poly(mele(C.n4, C.n0, .4), [X - 6, Y + 53, X + 150, Y + 53, X + 143, Y + 63, X + 1, Y + 63]);
    rect(X - 6, Y + 44, 156, 4, C.am); rect(X - 6, Y + 44, 156, 1, C.ac); rect(X - 6, Y + 49, 156, 1, C.ro); rect(X - 2, Y + 7, 148, 1, C.ro, .7);
    [[X - 4, 32], [X + 31, 32], [X + 81, 32], [X + 116, 32]].forEach(([x, w], i) => { const c = mele(C.am, C.bo, .32); rect(x - 1, Y + 10, w + 2, 31, C.b0); rect(x, Y + 11, w, 29, c); rect(x, Y + 11, w, 5, C.ac); rect(x, Y + 32, w, 8, mele(c, C.b2, .45)); for (let j = 0; j < 20; j++) { const u = (H(j, i) % w), z = ((fr * 2 + H(j, i + 9)) % 30); if (j < 3) rect(x + (u + w * 9 - fr) % w, Y + 17 + j * 4, 1, 10, C.bl, .16); } });
    rect(X + 66, Y + 8, 12, 50, C.b0); rect(X + 67, Y + 9, 5, 48, mele(C.n4, C.mg, .25)); rect(X + 73, Y + 9, 4, 48, mele(C.n4, C.mg, .25)); rect(X + 68, Y + 12, 3, 26, C.ac); rect(X + 74, Y + 12, 2, 26, C.ac); // la porte
    const tete = (x, y, h, c, d = 0) => { trait(c, [x, y + 14, 4.6, x, y + 18, 5.4]); trait(C.pe, [x + d, y + 5, 3.4, x + d, y + 6, 3.2]); K.disque(x, y + 3, 4, h); rect(x + (d > 0 ? 1 : d < 0 ? -4 : -3), y + 4, d ? 4 : 7, 3, C.pe); if (d) sur(x + d * 3, y + 5, C.b0); };
    tete(X + 9, Y + 17, C.b0, C.cy, 1); rect(X + 15, Y + 32, 7, 5, C.bl); rect(X + 18, Y + 32, 1, 5, C.li); // une lectrice
    tete(X + 42, Y + 16, C.n3, C.ve, 1); K.dessin(NUIT_TULIPE, X + 50, Y + 25, { m: C.mg, M: C.bl, v: C.vf }, 1); K.dessin(NUIT_TULIPE, X + 54, Y + 28, { m: C.cy, M: C.bl, v: C.vf }, 1); // un bouquet
    tete(X + 91, Y + 17, C.co, C.b3, -1); { const u = Math.sin(fr * .3) > .6 ? 1 : 0; tete(X + 104, Y + 23, C.am, C.mg, 1); trait(C.mg, [X + 107, Y + 38, 1, X + 111, Y + 31 - u, 1]); }
    K.dessin(CHAT_TOIT.slice(0, 11), X + 125, Y + 27, { b: C.b0, y: C.ve }); rect(X + 116, Y + 38, 32, 3, C.b0);
    for (const x of [X - 4, X + 31, X + 81, X + 116]) for (let j = 0; j < 14; j++) for (const d of [4, 5, 13]) sur(x + d + (14 - j) * .8, Y + 13 + j * 1.8, C.bl, .3); // reflet des vitres
    K.halo(X + 153, Y + 54, 22, C.ac, .6, 12); rect(X + 146, Y + 52, 6, 5, C.bl); for (let i = 0; i < 60; i++) for (let j = -Math.ceil(i * .22); j <= i * .22; j++) sur(X + 153 + i, Y + 54 + j + i * .12, C.ac, .3 * (1 - i / 60)); rect(X - 8, Y + 53, 3, 4, C.co); K.halo(X - 7, Y + 55, 9, C.co, .5);
    for (const x of [X + 20, X + 52, X + 96, X + 128]) { rect(x - 3, Y + 64, 7, 2, C.b0); rect(x - 2, Y + 65, 5, 1, C.cy); K.halo(x, Y + 67, 9, C.cy, .4, 6); }
    { const p = (s + 3) % 9, x = Math.round(330 - p * 170), g = (s + 3) / 9 | 0; if (x > -70) { rect(x, 0, 58, 144, C.n0); rect(x, 0, 2, 144, C.mg, .6); rect(x + 55, 0, 3, 144, C.b1); // une tour toute proche
      for (let j = 0; j < 5; j++) for (let i = 0; i < 2; i++) { const h = H(i + g * 7, j + 3), u = x + 7 + i * 25, v = 6 + j * 29, c = h % 4 ? [C.am, C.ro, C.ac][h % 3] : C.b2; rect(u, v, 19, 20, C.b0); rect(u + 1, v + 1, 17, 18, mele(C.b1, c, .6)); rect(u + 1, v + 1, 17, 4, mele(C.b1, c, .8)); if (h % 5 === 1) K.dessin(CHAT_TOIT.slice(0, 9), u + 4, v + 10, { b: C.b0, y: C.am }); if (h % 5 === 2) K.dessin(NUIT_TULIPE, u + 7, v + 11, { m: C.mg, M: C.bl, v: C.vf }); if (h % 5 === 3) { K.disque(u + 9, v + 9, 3, C.b0); rect(u + 5, v + 12, 9, 7, C.b0); } rect(u + 9, v + 1, 1, 18, C.b0, .6); rect(u - 1, v + 20, 21, 2, C.b3); } } }
    K.pluie(46, .4, .5);
  },
  (K, s) => { // le canal : un pont, des enseignes dans l'eau, une barque et des tulipes-lanternes
    const { C, H, B, n, fr, rect, sur, poly, trait } = K, E = 86;
    K.ciel(NUIT_CIEL[n ? 0 : 1], E); if (n) K.etoiles(30, 40); K.halo(150, 22, 34, n ? C.la : C.bl, .25); K.disque(150, 22, 11, C.la); K.disque(154, 20, 10, NUIT_CIEL[n ? 0 : 1][1]); // un croissant
    for (let i = 0; i < 12; i++) { const h = H(i, 31); K.tour(92 + i * 9, 40 + h % 18, 8 + h % 4, E, mele(B(4), n ? C.n4 : [238, 134, 190], .4), i + 90, { px: 3, py: 4, l: 1, h: 2, d: 6 }); }
    [[-4, 20, 34, 3, C.bo], [30, 34, 30, 2, C.n3], [60, 14, 28, 3, C.b4], [206, 28, 30, 3, C.n3], [236, 12, 26, 2, C.bo], [262, 32, 30, 3, C.b4]].forEach(([x, y, w, b, t], i) => { // les maisons du quai
      rect(x, y, w, E - y, B(b)); rect(x + w - 3, y, 3, E - y, B(1)); poly(mele(t, C.n0, .15), [x - 3, y + 1, x + 4, y - 9, x + w - 4, y - 9, x + w + 3, y + 1]); for (let k = 0; k < w; k += 5) trait(mele(t, C.n0, .45), [x + 4 + k * .8, y - 8, .4, x + k, y, .4]); rect(x - 3, y, w + 6, 2, mele(t, C.li, .4));
      for (let j = y + 8, r = 0; j < E - 16; j += 15, r++) for (let k = 0; k < 2; k++) { const h = H(i * 4 + k, r + 70), on = h % 4 && (h + (fr >> 5)) % 11, u = x + 4 + k * (w > 28 ? 14 : 12); rect(u - 1, j - 1, 10, 10, C.b0); rect(u, j, 8, 8, on ? [C.am, C.ac, C.ro][h % 3] : C.b1); rect(u + 4, j, 1, 8, C.b0, .7); if (on && h % 3 === 0) K.disque(u + 2, j + 6, 1, C.b0); rect(u - 2, j + 9, 12, 1, mele(C.bo, C.li, .3)); if (h % 5 < 2) for (let q = 0; q < 5; q++) sur(u - 1 + q * 2, j + 8, q % 2 ? C.mg : C.ve); }
      rect(x + 6, E - 11, 8, 11, C.b0); rect(x + 7, E - 10, 6, 10, mele(C.b2, C.am, .6)); });
    K.enseigne(22, 30, 9, 34, C.mg, 41); K.enseigne(80, 26, 9, 32, C.cy, 43); K.enseigne(206, 38, 9, 30, C.am, 45); K.enseigne(254, 22, 10, 36, C.ve, 47);
    rect(0, E - 4, 98, 4, mele(B(3), C.li, .25)); rect(196, E - 4, 92, 4, mele(B(3), C.li, .25)); rect(0, E - 4, 98, 1, C.li); rect(196, E - 4, 92, 1, C.li); for (let x = 3; x < 288; x += 11) if (x < 96 || x > 196) rect(x, E - 3, 1, 3, B(1));
    for (let x = 88; x <= 204; x++) { const q = (x - 146) / 58, y = Math.round(62 + q * q * 20), a = Math.abs(x - 146) < 42 ? Math.round(E - Math.sqrt(1 - ((x - 146) / 42) ** 2) * 17) : E; rect(x, y, 1, Math.max(0, a - y), mele(C.bo, C.b2, .35)); rect(x, y, 1, 2, C.li); if (a < E) rect(x, a - 1, 1, 1, C.b0); if (x % 7 === 0) rect(x, y - 8, 1, 8, C.b0); rect(x, y - 8, 1, 1, C.b0); if ((x + 3) % 9 === 0) rect(x, y + 3, 1, Math.max(0, Math.min(8, a - y - 4)), mele(C.bo, C.n0, .35)); }
    for (const x of [98, 122, 170, 194]) { const q = (x - 146) / 58, y = Math.round(62 + q * q * 20); rect(x, y - 17, 1, 17, C.b0); K.halo(x, y - 18, 11, C.am, .5); rect(x - 2, y - 21, 5, 5, C.ac); rect(x - 2, y - 22, 5, 1, C.b0); rect(x - 2, y - 16, 5, 1, C.b0); }
    { const x = Math.round(84 + (s * 5) % 124), q = (x - 146) / 58; if (Math.abs(q) < 1) K.passant(x, Math.round(62 + q * q * 20), 1, 1); }
    K.reflet(E, 144, .66, n ? C.n1 : C.n3, 1.25, .018);
    for (let i = 0; i < 34; i++) { const h = H(i, 12), y = E + 3 + (h >>> 9) % 54, x = (h % 320 + fr * (.1 + (y - E) * .006)) % 320 - 16, l = 3 + ((y - E) >> 3) + h % 4; if ((fr + h) % 26 < 18) rect(Math.round(x), y, l, 1, [C.cl, C.ro, C.ac][h % 3], .35); }
    for (let i = 0; i < 9; i++) { const h = H(i, 55), y = 98 + i * 5 % 40, z = y > 118 ? 2 : 1, x = Math.round((h % 330 + s * (2 + z * 1.6)) % 330 - 20), o = Math.round(Math.sin(fr * .14 + i * 2) * .8), c = [C.mg, C.am, C.cy][i % 3]; K.halo(x + 3 * z, y - 4 * z + o, 9 * z, c, .4); K.dessin(NUIT_TULIPE.slice(0, 4), x + z * .5, y - 7 * z + o, { m: c, M: C.bl }, z); rect(x - z, y - 3 * z + o, 8 * z, z, C.bo); rect(x, y - 2 * z + o, 6 * z, z, mele(C.bo, C.n0, .4)); for (let k = 1; k < 4; k++) rect(x + 1 + (fr + k + i >> 2) % 2, y + o + k * 2 - z, 5 * z - k, 1, c, .55 - k * .12); } // les tulipes-lanternes
    { const x = Math.round(316 - s * 19), y = 116 + Math.round(Math.sin(fr * .16) * 1), r = Math.sin(fr * .28) * 6, M = mele(C.bo, C.n0, .2); // la barque
      poly(M, [x - 6, y - 4, x + 4, y + 7, x + 62, y + 7, x + 74, y - 6, x + 62, y - 1, x + 6, y - 1]); trait(mele(C.bo, C.ac, .5), [x - 6, y - 4, .7, x + 6, y, .7, x + 62, y, .7, x + 74, y - 6, .7]); poly(mele(M, C.n0, .4), [x + 2, y + 4, x + 64, y + 4, x + 62, y + 8, x + 4, y + 8]);
      poly(C.b0, [x + 26, y, x + 26, y - 12, x + 30, y - 17, x + 46, y - 17, x + 50, y - 12, x + 50, y]); rect(x + 28, y - 11, 20, 11, mele(C.am, C.bo, .25)); poly(C.n4, [x + 23, y - 11, x + 29, y - 19, x + 47, y - 19, x + 53, y - 11]); trait(C.ro, [x + 24, y - 11, .4, x + 52, y - 11, .4]); K.dessin(CHAT_TOIT.slice(0, 10), x + 32, y - 10, { b: C.b0, y: C.am });
      trait(C.b3, [x + 62, y - 1, 2.2, x + 61, y - 13, 2.6]); trait(C.cy, [x + 61, y - 6, 2.4, x + 60, y - 14, 2.6]); trait(C.pe, [x + 60, y - 20, 2.8, x + 60, y - 20, 2.8]); poly(C.am, [x + 53, y - 21, x + 60, y - 27, x + 67, y - 21]); trait(C.li, [x + 56 + r * .3, y - 26, .7, x + 70 + r, y + 14, .8]); trait(C.pe, [x + 60, y - 13, 1.1, x + 58 + r * .3, y - 16, 1.1]);
      rect(x - 4, y - 19, 1, 16, C.b0); rect(x - 4, y - 19, 6, 1, C.b0); K.halo(x + 2, y - 14, 16, C.am, .5); rect(x, y - 17, 5, 6, C.am); rect(x + 1, y - 16, 3, 4, C.bl); for (let k = 0; k < 9; k++) rect(x + 2 + Math.round(Math.sin(k + fr * .4) * 2) - 2, y + 9 + k * 2, 5, 1, C.am, .6 - k * .06); for (let k = 0; k < 14; k++) rect(x + 70 + k * 3, y + 6 + (k + (fr >> 1)) % 3, 2, 1, C.cl, .5 - k * .03); rect(x + 2, y + 8, 60, 2, C.n0, .5); }
    for (let i = 0; i < 9; i++) { const l = 26 + H(i, 3) % 34; for (let j = 0; j < l; j++) { const x = -2 + i * 7 + Math.sin(j * .07 + fr * .06 + i) * j * .1, c = mele(C.vf, C.n0, .45 - j / l * .3); sur(x, j, c); if (j % 3 === 0) { sur(x + 1, j + 1, c); sur(x - 1, j, mele(c, C.ve, .3)); } } } rect(0, 0, 66, 3, mele(C.vf, C.n0, .5)); // le saule
  },
  (K, s) => { // la serre sur le toit : les tulipes lumineuses s'ouvrent sous la pluie
    const { C, H, B, n, fr, rect, sur, poly, trait } = K;
    K.ciel(NUIT_CIEL[n ? 0 : 1], 112); for (let i = 0; i < 16; i++) { const h = H(i, 71); K.tour(i * 19 - 8, 46 + h % 34, 16 + h % 5, 116, mele(B(3), n ? C.n4 : [238, 134, 190], .28), i + 130, { px: 4, py: 5, l: 2, h: 2, d: 5 }); } K.pluie(60, .4);
    rect(0, 0, 288, 116, C.cy, .05); for (let i = 0; i < 26; i++) { const h = H(i, 81), v = (fr * (.25 + h % 5 * .12) + (h >>> 5) % 130) % 130, x = h % 288; for (let j = 0; j < 7; j++) sur(x + Math.round(Math.sin((v - j) * .2 + i) * 1.2), v - j, C.cl, .5 - j * .06); sur(x + Math.round(Math.sin(v * .2 + i) * 1.2), v + 1, C.bl, .8); } // les gouttes sur le verre
    const F = mele(B(4), C.li, .25), G = C.b1; for (let i = 0; i <= 8; i++) { const x = i * 36, y = Math.round(16 + ((x - 144) / 144) ** 2 * 26); rect(x - 1, y, 3, 118 - y, G); rect(x - 1, y, 1, 118 - y, F); } for (const [y0, k] of [[14, 26], [0, 22]]) { let a = null; for (let x = 0; x <= 288; x += 6) { const y = y0 + 2 + ((x - 144) / 144) ** 2 * k; if (a) { trait(G, [a[0], a[1], 1.5, x, y, 1.5]); trait(F, [a[0], a[1] - 1, .5, x, y - 1, .5]); } a = [x, y]; } } for (let i = 1; i < 8; i++) { const x = i * 36, q = ((x - 144) / 144) ** 2; trait(G, [x, 2 + q * 22, 1, x, 16 + q * 26, 1]); } rect(0, 84, 288, 2, G); rect(0, 84, 288, 1, F);
    for (const [x, l, c] of [[54, 34, C.am], [126, 26, C.ro], [198, 26, C.am], [252, 34, C.ro]]) { const o = Math.round(Math.sin(fr * .07 + x)); rect(x, 18, 1, l - 18, C.b0); K.halo(x + o, l + 4, 20, c, .3); poly(C.b0, [x + o - 5, l + 2, x + o - 2, l - 2, x + o + 3, l - 2, x + o + 6, l + 2]); rect(x + o - 2, l + 2, 5, 3, C.bl); }
    rect(0, 112, 288, 32, C.b0); rect(0, 112, 288, 3, mele(C.bo, C.b2, .3)); rect(0, 112, 288, 1, C.li, .6); for (let x = 0; x < 288; x += 24) { rect(x, 115, 23, 15, mele(C.bo, C.b1, .5)); rect(x, 115, 23, 1, mele(C.bo, C.ac, .25)); rect(x + 11, 116, 1, 14, C.b1); } rect(0, 130, 288, 14, C.n0); rect(0, 130, 288, 1, C.b3);
    const tulipe = (x, y, z, c, o, i) => { // o : 0 = bouton, 1 = ouverte
      const v = Math.sin(fr * .07 + i) * 2, X = x + v, Y = y - 38 * z, w = (7 + o * 5) * z, h = 15 * z, L = mele(c, C.bl, .45), D = mele(c, C.n3, .4), V = mele(C.vf, C.ve, .2 + o * .35);
      if (o > .15) K.halo(Math.round(X), Math.round(Y), Math.round(34 * z), c, .5 * o); trait(V, [x, 113, 1.1 * z, x + v * .3, y - 18 * z, z, X, Y + h * .6, .9 * z]);
      poly(V, [x, 113, x - 9 * z, y - 12 * z, x - 11 * z, y - 25 * z, x - 5 * z, y - 14 * z]); poly(mele(V, C.n0, .3), [x, 113, x + 8 * z, y - 9 * z, x + 12 * z, y - 21 * z, x + 5 * z, y - 11 * z]);
      poly(D, [X - w * .55, Y - h * .55 - o * 2, X, Y - h * .8, X + w * .55, Y - h * .55 - o * 2, X + w * .5, Y + 2, X - w * .5, Y + 2]); if (o > .4) { K.halo(Math.round(X), Math.round(Y - h * .35), Math.round(7 * z), C.ac, .9 * o); for (const d of [-2, 0, 2]) rect(X + d * z, Y - h * (.5 + (d ? 0 : .12)), 1, h * .4, C.am); }
      poly(c, [X - w, Y - h * (.55 + (1 - o) * .2), X - w * .35, Y - h * .1, X, Y + h * .62, X - w * .55, Y + h * .5, X - w * .95, Y + h * .08]); poly(mele(c, C.n3, .18), [X + w, Y - h * (.55 + (1 - o) * .2), X + w * .35, Y - h * .1, X, Y + h * .62, X + w * .55, Y + h * .5, X + w * .95, Y + h * .08]); poly(mele(c, C.bl, .16), [X, Y - h * (.72 - o * .3), X + w * .52, Y + h * .05, X + w * .3, Y + h * .5, X, Y + h * .64, X - w * .3, Y + h * .5, X - w * .52, Y + h * .05]);
      trait(L, [X - w * .82, Y - h * .28, .5, X - w * .78, Y + h * .1, .5]); trait(L, [X - w * .1, Y - h * .2, .5, X - w * .16, Y + h * .25, .5]);
      if (o > .8) for (let k = 0; k < 4; k++) { const q = (fr * .012 + k / 4 + i * .13) % 1; sur(X + Math.sin(q * 7 + k * 2) * 8 * z, Y - h - q * 34, k % 2 ? C.ac : L, Math.sin(q * 3.14)); } };
    [[18, .9, C.am, 9], [44, 1.15, C.mg, 3], [76, .85, C.cy, 6], [104, 1.25, C.ro, 1], [131, .8, C.am, 7.5], [168, 1.3, C.mg, 2], [200, .9, C.cy, 5], [228, 1.15, C.am, 4], [262, 1, C.ro, 8]].forEach(([x, z, c, d], i) => tulipe(x, 114, z, c, borne((s - d) / 4), i));
    K.reflet(131, 144, .5, C.n0, 3.4, .05);
    { const x = Math.round(-30 + s * 17), y = 138, b = fr % 4 < 2 ? 0 : 1, k = Math.sin(fr * .2) > -.2; // le petit robot jardinier
      poly(C.la, [x, y - 18 + b, x + 18, y - 18 + b, x + 20, y - 4, x - 2, y - 4]); rect(x + 15, y - 17 + b, 3, 13, C.li); rect(x + 5, y - 15 + b, 11, 6, C.b0); rect(x + 8, y - 13 + b, 2, (fr % 40) < 3 ? 1 : 3, C.cy); rect(x + 12, y - 13 + b, 2, (fr % 40) < 3 ? 1 : 3, C.cy); rect(x + 1, y - 7, 16, 1, C.mg); K.disque(x + 3, y - 2, 3, C.b3); K.disque(x + 14, y - 2, 3, C.b3); sur(x + 3 + Math.round(Math.cos(fr) * 1.6), y - 2 + Math.round(Math.sin(fr) * 1.6), C.li); sur(x + 14 + Math.round(Math.cos(fr) * 1.6), y - 2 + Math.round(Math.sin(fr) * 1.6), C.li);
      rect(x + 8, y - 24 + b, 1, 6, C.li); K.dessin(NUIT_TULIPE.slice(0, 4), x + 6, y - 28 + b, { m: C.mg, M: C.ro }); trait(C.li, [x + 18, y - 12, 1, x + 26, y - 20, 1, x + 30, y - 20, 1]); poly(C.ve, [x + 27, y - 23, x + 35, y - 21, x + 34, y - 14, x + 27, y - 14]); trait(C.ve, [x + 34, y - 17, .7, x + 39, y - 22, .7]); if (k) for (let j = 0; j < 7; j++) sur(x + 40 + j * .7 + (fr + j) % 2, y - 22 + ((fr * 2 + j * 3) % 14), C.cl, .9); K.halo(x + 9, y, 16, C.cy, .3, 5); }
    for (const [i, c] of [[0, C.ro], [1, C.cl], [2, C.ac]]) { const q = fr * .045 + i * 2.1, x = Math.round(144 + Math.sin(q) * (70 + i * 24)), y = Math.round(56 + Math.sin(q * 2.3) * 14 + i * 6), a = fr % 4 < 2; rect(x, y, 1, 3, C.b0); if (a) { rect(x - 3, y - 2, 3, 3, c); rect(x + 1, y - 2, 3, 3, c); rect(x - 2, y + 1, 2, 2, mele(c, C.mg, .3)); rect(x + 1, y + 1, 2, 2, mele(c, C.mg, .3)); } else { rect(x - 1, y - 2, 1, 4, c); rect(x + 1, y - 2, 1, 4, c); } } // des papillons
  },
  (K, s) => { // l'aube : les néons s'éteignent un à un, le ciel passe au rose
    const { C, H, B, n, fr, rect, sur, poly, trait } = K, p = borne((s - 1) / 13), N = NUIT_CIEL[n ? 0 : 1], T = N.map((c, i) => mele(c, NUIT_CIEL[2][i], borne(p * 1.5 - (6 - i) * .08))), b = (c, k = 1) => mele(c, [214, 140, 190], p * .5 * k), al = 1 - borne(p * 1.25);
    K.ciel(T, 108); if (n && p < .7) for (let i = 0; i < 40; i++) { const h = H(i, 5); if (h % 100 > p * 140) sur(h % 288, (h >>> 9) % 50, C.la, .8 - p); }
    { const y = Math.round(118 - p * 58); K.halo(92, y, 74, C.ac, .1 + p * .45); K.disque(92, y, 19, mele(C.co, C.ac, p)); K.disque(92, y - 2, 15, mele(C.am, C.bl, p * .8)); for (let j = 0; j < 4; j++) rect(74, y + 5 + j * 4, 38, 1, T[5], .7); }
    [[20, 22, 62, 1.1], [180, 34, 78, 1.6], [110, 14, 50, .8], [250, 48, 60, 2]].forEach(([x, y, w, v]) => K.nuage((x + s * v) % 340 - 30, y, w, mele(n ? [92, 34, 124] : [200, 110, 190], [255, 226, 214], p), .85));
    for (let i = 0; i < 26; i++) { const h = H(i, 121), y = 70 + h % 20; K.tour(i * 11.6 - 6, y, 10 + h % 5, 128, b(mele(B(4), C.n4, .3), 1.3), i + 160, { al, px: 3, py: 4, l: 1, h: 2, d: 6 }); } for (let y = 84; y < 118; y++) for (let x = y % 2; x < 288; x += 2) if (H(x >> 3, y) % 50 < y - 84) sur(x, y, T[6], .3 + p * .2); // la brume
    [[-8, 72, 34], [27, 58, 22], [50, 86, 24], [112, 82, 26], [139, 62, 23], [163, 80, 28], [192, 48, 24], [217, 74, 26], [244, 60, 22], [267, 80, 30]].forEach(([x, y, w], i) => { K.tour(x, y, w, 130, b(B(2 + i % 2)), 190 + i, { al, px: 5, py: 6, l: 3, h: 3 }); if (p > .2) rect(x < 92 ? x + w - 1 : x, y + 1, 2, 128 - y, C.ac, (p - .2) * .8); if (i % 4 === 1) { rect(x + (w >> 1), y - 13, 1, 13, b(B(1))); } });
    [[32, 66, 9, 32, C.mg, 3], [120, 88, 9, 26, C.cy, 5], [146, 70, 9, 34, C.am, 7], [198, 56, 10, 38, C.mg, 9], [224, 82, 9, 26, C.ve, 6], [250, 68, 9, 32, C.cy, 11]].forEach(([x, y, w, h, c, d], i) => { const r = d - s; K.enseigne(x, y, w, h, c, i + 61, r > .8 ? 1 : r > 0 ? .5 : 0); });
    for (let i = 0; i < 7; i++) { const x = Math.round(-40 + s * 17 - i * 11 - (i % 2) * 4), y = Math.round(44 - s * .9 + Math.abs(i - 3) * 4 + Math.sin(fr * .1 + i)), a = (fr + i * 2) % 6 < 3 ? -2 : 1; if (p > .1) { trait(C.b1, [x - 4, y + a, .5, x, y, .6, x + 4, y + a, .5]); } } // les oiseaux
    const S = b(B(1), .7); rect(0, 116, 288, 28, S); rect(0, 116, 288, 3, b(B(4), 1)); rect(0, 116, 288, 1, mele(C.li, C.ac, p)); K.reflet(119, 144, .5, S, 1.5, .02); // le fleuve
    for (let i = 0; i < 26; i++) { const h = H(i, 141), y = 121 + (h >>> 9) % 22; if ((fr + h) % 24 < 16) rect((h % 320 + fr * .12) % 320 - 16, y, 3 + ((y - 119) >> 3) + h % 4, 1, i % 3 ? mele(C.li, C.ac, p) : C.bl, .4); }
  },
];
const NUIT_DEVANT = { 5: (K, s) => { // posés à l'intérieur, sur le rebord : dessinés devant le cadre de la fenêtre
  const { C, fr, rect, sur, poly, trait } = K, p = borne((s - 1) / 13), o = borne((p - .3) * 1.8), v = Math.sin(fr * .06) * 2, x = 226, X = x + v, Y = 74, w = 13 + o * 8;
  K.halo(Math.round(X), Y, 42, C.mg, .32 * (1 - p * .5)); // la tulipe de la serre
  trait(C.vf, [x, 122, 2, x + v * .3, 102, 1.7, X, Y + 14, 1.5]); poly(mele(C.vf, C.ve, .35), [x - 1, 123, x - 18, 105, x - 22, 82, x - 9, 102]); poly(C.vf, [x + 1, 123, x + 17, 108, x + 23, 89, x + 9, 106]);
  poly(mele(C.mg, C.n3, .4), [X - w * .5, Y - 15, X, Y - 20, X + w * .5, Y - 15, X + w * .5, Y + 4, X - w * .5, Y + 4]); if (o > .4) K.halo(Math.round(X), Y - 9, 11, C.ac, .8 * o);
  poly(C.mg, [X - w, Y - 18 + o * 4, X - w * .35, Y - 3, X, Y + 17, X - w * .55, Y + 14, X - w * .95, Y + 3]); poly(mele(C.mg, C.n3, .2), [X + w, Y - 18 + o * 4, X + w * .35, Y - 3, X, Y + 17, X + w * .55, Y + 14, X + w * .95, Y + 3]); poly(C.ro, [X, Y - 18 + o * 9, X + w * .52, Y + 1, X + w * .3, Y + 14, X, Y + 17, X - w * .3, Y + 14, X - w * .52, Y + 1]); trait(C.bl, [X - w * .8, Y - 6, .7, X - w * .76, Y + 3, .7]); trait(mele(C.ro, C.bl, .6), [X - 3, Y - 5, .7, X - 4, Y + 5, .7]);
  poly(C.bo, [x - 17, 125, x + 17, 125, x + 13, 144, x - 13, 144]); poly(mele(C.bo, C.n0, .3), [x + 8, 125, x + 17, 125, x + 13, 144, x + 6, 144]); rect(x - 19, 121, 38, 5, mele(C.bo, C.ac, .3)); rect(x - 19, 121, 38, 1, mele(C.bo, C.ac, .6)); rect(x - 14, 128, 3, 13, C.ro, .35);
  const a = u => 8 + (u - 8) * 1.4, e = u => 144 - (117 - u) * 1.4, q = Math.sin(fr * .08) > 0 ? 1 : 0, c = mele(C.b0, C.n3, p * .45), l = mele(C.li, C.ac, p), forme = (co, P) => poly(co, P.map((u, i) => i % 2 ? e(u) : a(u))); // le chat dort sur son coussin
  forme(C.n4, [8, 117, 11, 112, 46, 112, 49, 117]); rect(a(11), e(112), 49, 1, C.ro); forme(c, [13, 113, 14, 107 - q, 18, 103 - q, 27, 102 - q, 34, 105, 38, 113]); K.disque(Math.round(a(37)), Math.round(e(109)), 6, c); for (const [u, z] of [[33, 1], [41.4, -1]]) { forme(c, [u - z * .6, 108, u, 99, u + z * 4.4, 105]); forme(C.li, [u + z * .7, 105, u + z * .7, 101.6, u + z * 2.6, 104.4]); }
  trait(l, [a(15), e(106 - q), .6, a(19), e(102 - q), .6, a(27), e(101 - q), .6, a(32), e(103), .6]); rect(a(35) - 1, e(109), 3, 1, l); rect(a(39), e(109), 3, 1, l); rect(a(37.4), e(110.6), 2, 1, C.mg); trait(mele(c, C.li, .3), [a(14), e(112), 1.5, a(22), e(113), 1.4, a(30), e(112), 1.1]);
  for (let i = 0; i < 2; i++) { const z = (fr + i * 24) % 48; if (z < 36) K.dessin(['zzzz', '..z.', '.z..', 'zzzz'], 60 + z * .3, 118 - z * .6, { z: mele(C.bl, C.n3, p * .5) }); }
  rect(106, 132, 12, 12, C.la); rect(115, 132, 3, 12, C.li); rect(106, 132, 12, 2, C.bo); rect(118, 134, 4, 2, C.la); rect(120, 134, 2, 7, C.la); rect(118, 139, 4, 2, C.la); K.dessin(['m.m', 'mmm', '.v.', '.v.'], 109, 136, { m: C.mg, v: C.vf }); K.vapeur(112, 130, 4, 26, C.bl, .4); // une tasse
} };
const vitre = A => { // rend la toile transparente : seul ce qu'on y dessine couvre la fenêtre
  const d = A.d.fill(0); A.sur = (x, y, c, k = 1) => { x = Math.floor(x); y = Math.floor(y); if (!neonDans(x, y, 0, 0, 288, 144)) return; const o = (y * 288 + x) * 4, u = d[o + 3] ? k : 1; for (let j = 0; j < 3; j++) d[o + j] += (c[j] - d[o + j]) * u; d[o + 3] = Math.max(d[o + 3], k * 255); };
  A.rect = (x, y, w, h, c, k) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) A.sur(x + i, y + j, c, k); }; return A;
};
const nuitFilm = (g, f, n, devant) => { // six scènes de 20 s ; la suivante tombe en averse, colonne par colonne ; devant : le calque posé sur le cadre de la fenêtre
  const ms = PXA.still ? 13000 : Date.now() % 120000, i = Math.floor(ms / 20000), t = ms % 20000 / 1000 + 1.6, p = (t - 20) / 1.6, L = devant ? NUIT_DEVANT : NUIT; // chaque scène commence pendant l'averse de la précédente
  if (!L[i] && !(p > 0 && L[(i + 1) % 6])) return;
  const scene = (k, s) => { const A = toile(NUIT_C.n0); if (devant) vitre(A); L[k]?.(nuitKit(A, f, n), s); return A; };
  const A = scene(i, t); if (p <= 0) return A.pose(g);
  const B = scene((i + 1) % 6, p * 1.6);
  for (let x = 0; x < 288; x += 3) { const h = Math.min(144, Math.floor((p * 1.5 - hash2(x, 3) % 50 / 100) * 150)); for (let y = 0; y < h; y++) { const o = (y * 288 + x) * 4; A.d.set(B.d.subarray(o, o + 12), o); } if (h < 144 && !devant) for (let j = 0; j < 12; j++) A.rect(x + 1, h - j, 1, 1, j < 3 ? NUIT_C.bl : NUIT_C.cy, 1 - j * .08); }
  A.pose(g);
};
// chambre Ruelle néon : la ruelle de la vue Nuit néon, en 288 × 195 (mur 144, sol 51) ; le milieu reste calme sous le minuteur et autour de la fenêtre
const ruelle = (f, n, fixe) => { // fixe : l'image du mur et du sol (CSS), sans la pluie
  const A = toile(NUIT_C.n0, 195), K = nuitKit(A, f, n), { C, H, rect, sur, poly, trait } = K, c = (nuit, jour) => n ? nuit : rvb(jour);
  const noir = c(C.b0, '#7A5AA8'), clair = c(C.li, '#FFF7FE'), mur = c(C.b1, '#F6E8FC'), joint = c(mele(C.b1, C.b3, .55), '#EAD6F5'), cote = c(C.b2, '#DCC3EF'), creux = c(C.b1, '#CBA9E4'), bois = c(C.bo, '#D99AB0');
  K.ciel(n ? NUIT_CIEL[0] : ['#D9F7FF', '#E6F3FF', '#F2EDFF', '#FBE9FF', '#FFDDF3', '#FFD0EA'].map(rvb), 48); if (n) K.etoiles(26, 26);
  K.halo(204, 13, 22, c(C.mg, '#FFFFFF'), .28); K.disque(204, 13, 8, c(C.la, '#FFF3D0')); K.disque(202, 11, 5, C.bl, .6);
  for (let i = 0; i < 18; i++) { const h = H(i, 21), x = 54 + i * 10, y = 20 + h % 12 + (Math.abs(x - 144) < 78 ? 6 : 0); rect(x, y, 9 + h % 4, 30, c(mele(C.b4, C.n4, .5), '#E9CDF0')); rect(x, y, 1, 30, c(C.n4, '#F6E3FA')); if (Math.abs(x - 144) > 68) for (let j = 0; j < 8; j++) if (H(i, j) % 3) sur(x + 2 + j % 3 * 3, y + 3 + (j / 3 | 0) * 4, c(C.am, '#FFF7FE')); } // les tours au loin
  // la maison du milieu : crépi à briques, auvent de tuiles, guirlande d'ampoules
  rect(56, 42, 176, 100, creux); rect(60, 42, 168, 100, mur); for (let y = 46, r = 0; y < 118; y += 6, r++) for (let x = 62; x < 226; x += 14) if (H(x, y) % 5 < 2) { rect(x + r % 2 * 5, y, 8, 3, joint); }
  rect(72, 48, 144, 66, c(mele(C.n3, C.mg, .35), '#FFC4EE')); // caché par la fenêtre : sa lumière, pour le reflet
  rect(60, 118, 168, 24, c(mele(C.bo, C.b1, .45), '#F2CBD8')); for (let x = 60; x < 228; x += 8) rect(x, 119, 1, 22, c(C.b0, '#DFAEC0'), .7); rect(60, 117, 168, 2, c(mele(C.bo, C.ac, .4), '#FFF7FE'));
  poly(c(C.n3, '#D98AC4'), [56, 42, 66, 33, 222, 33, 232, 42]); for (let i = 0; i < 28; i++) { const u = 66 + i * 5.8, v = 56 + i * 6.52; trait(c(C.n2, '#B565A8'), [u, 34, .4, v, 42, .4]); } rect(66, 33, 156, 1, c(C.li, '#FFE3F5'), .8); for (let x = 56; x < 232; x += 6) { rect(x, 41, 5, 2, c(C.n4, '#F2A9DA')); } rect(56, 43, 176, 1, noir, .8);
  for (let i = 0; i < 12; i++) { const x = 65 + i * 14 + (i > 5 ? 3 : 0), k = [C.am, C.mg, C.cy][i % 3]; if (n) K.halo(x, 45, 5, k, .4); rect(x - 1, 44, 3, 2, ((f >> 2) + i) % 7 || fixe ? k : C.bl); }
  // les deux immeubles : fenêtres, enseignes, lanternes et étals
  [[0, C.mg, C.cy], [230, C.cy, C.mg]].forEach(([X, k, k2], s) => {
    rect(X, 0, 58, 142, cote); rect(s ? X : 57, 0, 1, 142, c(C.b4, '#F3E3FA')); rect(s ? X + 1 : 54, 0, s ? 2 : 3, 142, creux); for (let y = 3; y < 84; y += 7) for (let x = 0; x < 54; x += 11) if (H(x + X, y) % 4 === 0) rect(X + x + 2, y, 6, 1, creux);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 2; i++) { if (r === 2 && i === s) continue; const x = X + (s ? 18 : 4) + i * 19, y = r * 23 - 4, h = H(r * 2 + i + s * 9, 43), on = h % 4 && (h + (f >> 5)) % 9;
      if (r === 1 && i === s) { rect(x, y + 4, 16, 13, c(C.b3, '#F3E3FA')); rect(x, y + 4, 16, 1, clair, .6); rect(x + 2, y + 6, 9, 9, noir); for (let q = 0; q < 4; q++) for (let z = 1; z < 4; z++) sur(x + 6 + Math.round(Math.cos(f * .7 + q * 1.57) * z), y + 10 + Math.round(Math.sin(f * .7 + q * 1.57) * z), clair); rect(x + 13, y + 7, 1, 7, noir); continue; } // un climatiseur
      rect(x, y, 15, 18, noir); rect(x + 1, y + 1, 13, 16, on ? n ? mele(C.b2, h % 2 ? C.am : C.ro, .72) : rvb(h % 2 ? '#FFF0C8' : '#D9F7FF') : c(C.b1, '#BFE9FA')); if (on) rect(x + 1, y + 1, 13, 5, c(h % 2 ? C.ac : C.ro, '#FFFFFF'), .5); if (on && h % 3 === 0) K.dessin(CHAT_TOIT.slice(0, 9), x + 2, y + 8, { b: C.b0, y: C.am }); rect(x + 7, y + 1, 1, 16, noir); rect(x + 1, y + 8, 13, 1, noir); rect(x - 1, y + 18, 17, 2, c(C.b4, '#FFF7FE')); }
    K.enseigne(s ? X + 3 : 44, 14, 11, 46, k, 31 + s * 3); K.enseigne(s ? 270 : 7, 38, 9, 25, k2, 53 + s * 4);
    let p = null; for (let u = 0; u <= 58; u += 4) { const y = 66 + Math.sin(u / 58 * Math.PI) * 5; if (p) trait(noir, [p[0], p[1], .5, X + u, y, .5]); p = [X + u, y]; }
    [8, 29, 50].forEach((u, i) => { const x = X + u + Math.round(Math.sin(f * .12 + u + s) * .8), y = 67 + (i % 2) * 4, o = [C.co, C.am, C.mg][(i + s) % 3]; K.halo(x, y + 5, 13, o, .34); poly(o, [x - 3, y + 1, x + 4, y + 1, x + 6, y + 4, x + 6, y + 8, x + 4, y + 11, x - 3, y + 11, x - 5, y + 8, x - 5, y + 4]); rect(x - 1, y + 2, 3, 8, C.ac); rect(x - 2, y, 5, 1, noir); rect(x, y + 11, 1, 3, o); });
    rect(X + 1, 98, 56, 28, c(mele(C.bo, C.am, .55), '#FFE3B8')); rect(X + 1, 98, 56, 7, c(mele(C.bo, C.n0, .15), '#F2C9A8')); rect(X + 3, 113, 52, 1, c(mele(C.bo, C.n0, .3), '#D9A07A')); for (let i = 0; i < 7; i++) { const h = H(i, s + 60); rect(X + 5 + i * 7, 113 - 3 - h % 4, 4, 3 + h % 4, [C.ve, C.co, C.cl, C.ro, C.n4][h % 5]); }
    if (s) for (let i = 0; i < 5; i++) { const x = X + 4 + i * 11; rect(x, 121, 7, 5, C.b3); K.dessin(NUIT_TULIPE, x + 1, 113, { m: [C.mg, C.am, C.cy][i % 3], M: C.bl, v: n ? C.ve : C.vf }); }
    else { rect(X + 8, 115, 18, 10, C.li); rect(X + 8, 115, 18, 2, C.la); rect(X + 6, 118, 2, 2, C.la); rect(X + 26, 118, 2, 2, C.la); for (let i = 0; i < 3; i++) poly([C.mg, C.cl, C.co][i], [X + 33 + i * 8, 120, X + 39 + i * 8, 120, X + 38 + i * 8, 125, X + 34 + i * 8, 125]); K.vapeur(X + 17, 113, 6, 40, C.bl, n ? .4 : .7); }
    rect(X, 125, 58, 17, c(mele(C.bo, C.b1, .3), '#D9A0B4')); for (let i = 2; i < 58; i += 6) rect(X + i, 128, 1, 14, c(mele(C.bo, C.n0, .5), '#B97A98')); rect(X - 1, 124, 60, 2, c(mele(C.bo, C.ac, .5), '#FFE9C8'));
    for (const u of [X, X + 56]) rect(u, 92, 2, 50, c(mele(C.bo, C.n0, .3), '#B97A98')); poly(k, [X + 2, 84, X + 56, 84, X + 59, 97, X - 1, 97]); for (let i = 0; i < 5; i++) poly(C.bl, [X + 2 + i * 10.8, 84, X + 7.4 + i * 10.8, 84, X + 5 + i * 12, 97, X - 1 + i * 12, 97]); for (let i = 0; i < 10; i++) K.disque(X + 2 + i * 6, 98, 3, i % 2 ? k : C.bl); poly(C.n0, [X + 2, 84, X + 56, 84, X + 57, 87, X + 1, 87], .22); if (n) K.halo(X + 29, 114, 34, C.am, .16, 20);
  });
  K.dessin(CHAT_TOIT, 266, 70, { b: C.b0, y: f % 40 < 2 ? C.b0 : C.am }); trait(C.b0, [276, 83, 1, 279 + Math.round(Math.sin(f * .18) * 1.5), 77, .8]); // le chat sur l'auvent
  [64, 73, 82, 199, 208, 217].forEach((x, i) => { const k = [C.mg, C.cy, C.am][i % 3]; if (n) K.halo(x + 3, 131, 8, k, .3); K.dessin(NUIT_TULIPE, x + 1 + Math.round(Math.sin(f * .09 + x) * .6), 127, { m: k, M: C.bl, v: n ? C.ve : C.vf }); rect(x, 135, 7, 6, bois); rect(x, 135, 7, 1, c(mele(C.bo, C.ac, .4), '#FFE3D3')); });
  rect(0, 141, 288, 7, c(mele(C.b3, C.am, .12), '#EFE0F8')); rect(0, 141, 288, 1, clair, .7); rect(0, 147, 288, 1, c(C.cy, '#FFFFFF'), .8); for (let x = -4; x < 288; x += 16) rect(x, 142, 1, 5, c(C.b2, '#CDB3E3'));
  if (n && !fixe) K.pluie(130, .6);
  K.reflet(148, 195, n ? .6 : .5, c(C.n2, '#F0E0FA'), 2.1, .03);
  for (let i = 0; i < 10; i++) { const h = H(i, 8), x = 80 + i * 14 + h % 7, w = 2 + (h >>> 4) % 4, b = 172 + (h >>> 7) % 20; for (let y = 160; y < b; y++) { const l = H(i + y * 11, f >> 3) % (w + 2); if (l) rect(x - l, y, l * 2, 1, [C.am, C.cy, C.mg][i % 3], (n ? .6 : .32) * (1 - (y - 160) / (b - 156))); } } // les lumières de la fenêtre, hachées par l'eau
  if (n) for (let i = 0; i < 30; i++) { const h = H(i, 90 + (f >> 2) % 7), q = f % 4; for (const z of [-q, q]) sur(h % 288 + z, 150 + (h >>> 9) % 44, C.cl, .5 - q * .1); } // la pluie dans les flaques
  return A;
};
const ruelleURL = (n, y, h) => { const cv = document.createElement('canvas'); cv.width = 288; cv.height = h; cv.getContext('2d').putImageData(new ImageData(ruelle(0, n, true).d, 288, 195), 0, -y); return `url(${cv.toDataURL()}) 0 0 / 100% 100%`; };
const vueEvent = ms => { const t = (Date.now() - phaseAt) / ms; return t < 1 ? t : Date.now() % 30000 / ms; }; // événement d'une vue : à chaque fin de phase, sinon toutes les 30 s ; joué tant que < 1
const vueCycle = ms => Math.floor((ms + 13000) / 30000); // les scènes d'une vue changent 17 s après chaque tranche de 30 s : jamais pendant un événement (16 s au plus)
const vueTirage = w => (w + hash2(w >> 1, 48)) % 2 ? 'work' : 'pause'; // au hasard, mais les deux passent dans chaque paire de tranches (60 s de suite au plus)
const vueDepuis = () => Math.min(Date.now() - phaseAt, Date.now() % 30000); // ms depuis le dernier événement d'une vue
const CHAMPIS = [ // vue Champignons géants : [centre, haut du chapeau, demi-largeur, hauteur du chapeau, demi-pied, sol, couleur]
  [79, 7, 15, 10, 3, 41, 1], [59, 17, 9, 7, 2, 39, 2], [20, 4, 19, 13, 6, 42, 0], [42, 26, 6, 5, 1.5, 42, 1], [92, 28, 6, 5, 1.5, 44, 2]];
const ESCARGOT = { a: ['..ccc...k', '.cCCcc.k.', 'cCcCcc.bb', 'cCCccc.bb', '.ccccbbb.', 'bbbbbbb..'], b: ['..ccc..k.', '.cCCcc..k', 'cCcCcc.bb', 'cCCccc.bb', '.ccccbbbb', '.bbbbbbb.'] };
const LUTIN = ['..m..', '.mmm.', '.mmm.', '.sss.', 'cwwwc', '.ccc.', '.k.k.'];
const TOURS = [[8, 13, 7, 1], [22, 6, 8, 0], [36, 16, 7, 2]]; // vue Château au dragon : [gauche, haut du mur, largeur, couleur du toit]
const DRAGON = { // tourné vers la gauche, comme le sens du vol
  haut: ['..........aa.........', '.........aaaa........', '.k......aaAaaa.......', 'kvvk....aAaAaa.......', 'vwvvv..aaAaaA........', 'vvvvvv.vvvvvvv.......', '...vvvvvvvvvvvvv...k.', '....lllllllvvvvvvvkk.', '.......v..v...vvvvk..'],
  bas: ['.....................', '.....................', '.k...................', 'kvvk.................', 'vwvvv................', 'vvvvvv.vvvvvvv.......', '...vvvaAaavvvvvv...k.', '....llaaAaavvvvvvvkk.', '......aaAaaA..vvvvk..', '.......aaaa..........', '........aa...........'],
};
const DRAGON_DORT = ['........k...k.........', '.......vvvvvvv........', '.....vvvvvvvvvvv...k..', '.k.kvvvvvvvvvvvvv.kk..', 'vvvvvvvvvvvvvvvvvvvvk.', 'vxxvvlllllllllvvvvvv..', 'vvvvvvvvvvvvvvvvvv....'];
const ASTRO = ['.www.', 'wCCcw', 'wCccw', '.www.', 'wwmww', 'w.w.w', '.w.w.'];
const JONGLEUR = ['.m.', 'sss', 'ccc', 'cwc', 'ccc', 'k.k'], ELEPHANT = ['...ggggg...', 'gGggggggg..', 'gGGgggggggg', 'ggGggggggg.', 'g.ggggggg..', 'g.gg..ggg..', '..kk..kk...']; // vue Cirque
const NUAGETTE = ['...www...', '.wwwwwww.', 'wwwwwwwww', '.sswwwss.'];
const BARQUE_FRUITS = ['......ooooo......', '.....opopopo.....', '........k........', '........k........', '..h.....k........', '..s.AABBCCDDA....', '.ccc.ABBCCDD....b', 'bbbbbbbbbbbbbbbb.', '.bbbbbbbbbbbbbb..'];
const BARQUE_DRAGON = ['.y.y.........................', 'yrrr.........................', 'rwrr.s..s..s..s..s..s........', 'yrrr.c..m..c..m..c..m......r.', '..rrrrrrrrrrrrrrrrrrrrrrrrrr.', '...yryryryryryryryryryryryr..', '....rrrrrrrrrrrrrrrrrrrrrr...'];
console.assert([JONGLEUR, ELEPHANT, NUAGETTE, BARQUE_FRUITS, BARQUE_DRAGON].every(s => s.every(r => r.length === s[0].length)), 'vues Cirque, Fabrique et Marché flottant : dessins rectangulaires');
const LIVRE_VOLE = { a: ['cc.....cc', 'cwcc.ccwc', '.wwwcwww.', '..wwcww..', '....c....'], b: ['.........', '..cc.cc..', 'ccwwcwwcc', 'cwwwcwwwc', '....c....'] }; // vue Bibliothèque magique
const CHAT_LIT = ['k.k......', 'kkk......', 'xkx.kkk..', 'kkkkkkkk.', '.kkkkkkkk', '.kkkkkkkk'], HIBOU_VOLE = { a: ['b.......b', 'bb.bbb.bb', '.bbwbwbb.', '..bbybb..', '...bbb...'], b: ['.........', '...bbb...', '.bbwbwbb.', 'bbbbybbbb', 'b..bbb..b'] };
const SIRENE = { a: ['..rrr........', '.rrsss.......', '.rrsks.......', 'rrrsss.......', 'rr.pspcc.....', '.s.ssscccc..t', '....s.ccccctt', '.........cctt', '...........t.'], b: ['..rrr........', '.rrsss.......', '.rrsks.......', 'rrrsss.......', 'rr.pspcc.....', '.s.sssccccc..', '....s.cccccct', '........ccctt', '..........ttt'] }; // vue Palais des sirènes
const HIPPOCAMPE = ['.yy..', 'yyky.', 'y.yyy', '..yy.', '.yyyy', '.yyy.', '..yy.', 'y..y.', '.yy..'];
const TRAIN_EPICE = ['....p...................', '...ww...................', '...bb..bbbb..mmmmm.ccccc', '..bbbb.bwwb..mwmwm.cwcwc', 'bbbbbbbbbbbbbmmmmmbccccc', 'bybbybbbybbb.mmmmm.ccccc', '.ww..ww..ww...w.w...w.w.']; // vue Pays des gâteaux
const OURSON = ['b.b', 'bbb', 'bkb', 'bbb', 'bpb', 'b.b'];
console.assert([...Object.values(LIVRE_VOLE), CHAT_LIT, ...Object.values(HIBOU_VOLE), ...Object.values(SIRENE), HIPPOCAMPE, TRAIN_EPICE, OURSON].every(s => s.every(r => r.length === s[0].length)), 'vues Bibliothèque, Sirènes et Gâteaux : dessins rectangulaires');
const AVION_JOUET = { a: ['..........y..', 'mm......cccy.', 'mmmccccccwcyy', '.cccccccccccy', '...yyyycccc..', '......k..k...'], b: ['.............', 'mm......ccc..', 'mmmccccccwcyy', '.ccccccccccyy', '...yyyycccc..', '......k..k...'] }; // vue Royaume des jouets
const TRAIN_JOUET = ['..k.............', '..k..mm.........', '.cccmwwm.yyy.bbb', 'ccccmmmm.yyy.bbb', 'cycccccmkyyykbbb', '.w.w..w...w...w.'], CLOWN = ['...y...', '..mmm..', '.mmmmm.', '.wkwkw.', 'rwwrwwr', '.wkkkw.', '..www..', '.cycyc.'];
const SORCIERE = ['......kk.......', '.....kkkk......', '....mmmmmm.....', '..kkkkkkkkk....', '....orgr.......', '...okgggg......', '..kkkkg........', 'yykkkkkkg......', 'yyybbbbbbbbbbbb', 'yy..k..........']; // vue Manoir hanté
const SPECTRE = { a: ['..www..', '.wwwww.', '.wkwkw.', '.wwwww.', 'wwwkwww', '.wwwww.', '.wwwww.', '.w.w.w.'], b: ['..www..', '.wwwww.', '.wkwkw.', 'wwwwwww', '.wwkww.', '.wwwww.', '.wwwww.', 'w.w.w..'] }, CHIROPTERE = { a: ['k.....k', 'kk.k.kk', '.kkkkk.', '...k...'], b: ['.......', '..k.k..', 'kkkkkkk', 'k..k..k'] };
const TOURNESOL = ['...yyy...', '.yyYyYyy.', '.yYbbbYy.', 'yYbkbkbYy', 'yybbkbbyy', 'yYbkbkbYy', '.yYbbbYy.', '.yyYyYyy.', '...yyy...']; // vue Champ de tournesols
const TRACTEUR_ROUGE = ['......rrrrr...', '.k....rcccr...', '.k....rcccr...', '.rrrrrrcccr...', 'yrrrrrrrrrrr..', 'rrrrrrrrkkkkk.', '.kkk.rrkkwwwkk', 'kkwkk.rkwwywwk', 'kwywk..kkwwwkk', '.kkk....kkkkk.'], CORBEAU = ['.kk...', 'ykwk..', '.kkkk.', '..kkkk', '..k...'], EPOUVANTAIL = ['...bbb...', '..bbbbb..', '.yyyyyyy.', '...skk...', '...sss...', 'yrrrrrrry', '...rcr...', '...rrr...', '...ccc...', '....b....', '....b....', '....b....'];
console.assert([...Object.values(AVION_JOUET), TRAIN_JOUET, CLOWN, SORCIERE, ...Object.values(SPECTRE), ...Object.values(CHIROPTERE), TOURNESOL, TRACTEUR_ROUGE, CORBEAU, EPOUVANTAIL].every(s => s.every(r => r.length === s[0].length)), 'vues Jouets, Manoir et Tournesols : dessins rectangulaires');
const VOILIER = ['......p......', '.....wa......', '....wwaa.....', '...wwwaaa....', '..wwwwaaaa...', '.wwwwwaaaaa..', 'wwwwwwaaaaaa.', '......b......', 'cccccccccccc.', '.cwcwcwcwccc.', '..ccccccccc..']; // vue Régate
const DAUPHIN = ['....ddd.....', '...dddddd...', '.dddddddkdd.', 'dddddwwwwwdd', 'dd..ww......', 'd...........'], MOUETTE_REG = { a: ['w...w', '.w.w.', '..w..'], b: ['.....', 'ww.ww', '..w..'] };
const SINGE_JUNGLE = { a: ['..bbb...', '.bssbb..', '.bkskb..', '.bsssb.b', '..bbb..b', '.bbbbbbb', 'b.bbb...', '..b.b...'], b: ['..bbb..b', '.bssbb.b', '.bkskb.b', '.bsssbb.', 'b.bbb...', '.bbbb...', '..bbb...', '..b.b...'] }, TOUCAN_2 = { a: ['kk....kk....', '.kkkkkk.....', '..kkkwkooo..', '...kkwwooooy', '....kk......'], b: ['............', '..kkkkk.....', '.kkkkwkooo..', 'kk.kkwwooooy', '....kk......'] }; // vue Temple de la jungle
const SKIEUR = ['..mm...', '.mmmm..', '..sk...', '.ccccb.', 'bcccc.b', '..ppp..', '..p.pp.', 'yyyyyyy'], BONHOMME = ['...kkkk...', '...kkkk...', '..mmmmmm..', '...wwww...', '..wkwwkw..', '..wwoooo..', '...wwww...', '..mmmmmm..', '.wwwwmmww.', 'wwwwwkmwww', 'wwwwwwwwww', '.wwwwkwww.', '..wwwwww..']; // vue Station de ski
const DAMEUSE = ['....rrrr.....', '....rccr.....', '.rrrrccrrr...', 'yrrrrrrrrrr.b', '.kkkkkkkkk.bb', 'kwkwkwkwkwkbb', '.kkkkkkkkk.b.'];
console.assert([VOILIER, DAUPHIN, ...Object.values(MOUETTE_REG), ...Object.values(SINGE_JUNGLE), ...Object.values(TOUCAN_2), SKIEUR, BONHOMME, DAMEUSE].every(s => s.every(r => r.length === s[0].length)), 'vues Régate, Jungle et Ski : dessins rectangulaires');
const KART = ['....hhh......', '....hkkh.....', '....hhhh.....', 'c..ccccc.....', 'cccccccccccc.', '.cwccccccwccc', '.kkk.cccc.kkk', 'kkwkk....kkwk', 'kwwkk....kwwk', '.kkk......kkk']; // vue Course de karts
const COCCINELLE = ['...kk..kk..', '....rrrr...', '..rrkrrkrk.', '.rrrrkrrrkk', '.rkrrkrrkkk', '.rrrkkkrrk.', '..k.k.k.k..'], ESCARGOT_VUE = ['....ooo....t.t', '...oyyyo...t.t', '..oyoooyo..ttt', '..oyoyoyo.tktt', '..oyyooyo.tttt', '.ttoyyyottttt.', 'tttttttttttt..'], FOURMI = ['........k.k', '.kk.kk.kkk.', 'kkkkkkkkwk.', '.kk.kk.kkk.', '.k.k.k.k...'], PAPILLON_GEANT = { a: ['mm......mm', 'mcmm..mmcm', 'mccmkkmccm', '.mmmkkmmm.', '..mmkkmm..', '.myykkyym.', '.mym..mym.', '..m....m..'], b: ['..........', '...mm.mm..', '...mmkmm..', '...mckcm..', '...mmkmm..', '...mykym..', '....m.m...', '..........'] }; // vue Monde minuscule
const NAGEUR_BOUEE = ['...hhh....', '...sks....', '...sss....', 'bbwwssbbww', 'wwbbbbwwbb', '.bwwbbwwb.'];
console.assert([KART, COCCINELLE, ESCARGOT_VUE, FOURMI, ...Object.values(PAPILLON_GEANT), NAGEUR_BOUEE].every(s => s.every(r => r.length === s[0].length)), 'vues Karts, Minuscule et Aquaparc : dessins rectangulaires');
const VOYAGEUR = ['.hh.', '.ss.', 'cccc', 'cccc', 'cccc', '.pp.', '.pp.', '.kk.'], CHAT_METRO = ['o..o....', 'oooo...o', 'okok...o', 'oooooooo', '.ooooooo', '.o.o.o.o']; // vue Station de métro
const CRABE_SABLE = { a: ['r.......r', 'rr.w.w.rr', '.r.rrr.r.', '..rrrrr..', '.rrrrrrr.', 'r.r...r.r'], b: ['.r.....r.', 'rr.w.w.rr', '.r.rrr.r.', '..rrrrr..', 'rrrrrrrrr', '.r.r.r.r.'] }; // vue Château de sable
console.assert([VOYAGEUR, CHAT_METRO, ...Object.values(CRABE_SABLE)].every(s => s.every(r => r.length === s[0].length)), 'vues Métro et Château de sable : dessins rectangulaires');
const RADEAU = ['...h.....g....', '..sss...sss...', '.ccccc.vvvvv..', '.ccccc.vvvvv..', 'yyyyyyyyyyyyyy', 'oyyyyyyyyyyyyo', '.oooooooooooo.'], OURS_PECHE = ['.bb...bb...', '.bbbbbbb...', '.bkbbbkb...', '.bbwwwbb...', '..bwkwb....', '.bbbbbbbb..', 'bbbbbbbbbb.', 'bbbbbbbbbbb', 'bbb.bbb.bbb'], SAUMON = ['.....pp..', 'p..pppppp', 'ppppppkpp', 'p..wwwww.']; // vue Rafting
const GUITARISTE = { a: ['.hh...', '.ss..n', 'cccann', 'cccaa.', '.pp...', '.p.p..'], b: ['.hh..n', '.ss.nn', 'cccan.', 'cccaa.', '.pp...', 'p..p..'] }; // vue Festival
console.assert([RADEAU, OURS_PECHE, SAUMON, ...Object.values(GUITARISTE), OISEAU_CAGE].every(s => s.every(r => r.length === s[0].length)), 'vues Rafting et Festival, chambre Cage : dessins rectangulaires');
const CHAT_BOULE = ['.b...b.....', '.bbbbb.....', '.bkbkb...bb', '.bbpbb....b', '..bbbbb...b', '..bbbbbb.bb', '..bwbbbbbb.', '..bwbbbbb..', '..bbwbbbb..'], CADEAU_BOULE = ['..rr.rr...', '...rrr....', 'cccrrcccc.', 'dddrrdddd.', 'cccrrcccc.', 'cccrrcccc.', 'cccrrcccc.', 'cccrrcccc.']; // vue Boule à neige
const CHEF_SUSHI = ['...wwwwww...', '..wwwwwwww..', '..rrrrrrrr..', '..hssssssh..', '..ssksskss..', '..ssssssss..', '...ssmmss...', '.wwwwwwwwww.', 'wwwwbbbbwwww', 'wwwwwbbwwwww', 'wwwwwwwwwwww', 'ss.wwwwww.ss'], SUSHIS = [['..oooo..', '.ooLooL.', '.wwwwww.'], ['..kkkk..', '.kwggwk.', '.kwwwwk.'], ['.yyyyyy.', '.yykkyy.', '.wwkkww.'], ['..pppp..', '.pLpLpp.', '.wwwwww.']], NAVIRE_SUSHI = ['.........b..........', '.........brrrr......', '.........brwrr......', '.........brrrr......', '.........b..........', 'b..oo.kk.b.oo.kk..bb', 'bb.oo.kw.b.oo.kw.bbb', 'bbbbbbbbbbbbbbbbbbbb', '.llllllllllllllllll.', '..bbbbbbbbbbbbbbbb..'], CHAT_GOURMAND = ['b..........b', 'bb........bb', 'bbbbbbbbbbbb', 'bbbbdbbdbbbb', 'bbbbdbbdbbbb', 'bbbbbbbbbbbb', 'bbbbbbbbbbbb', '.bbbbbbbbbb.', 'bbbbbbbbbbbb']; // vue Tapis à sushis
console.assert([CHAT_BOULE, CADEAU_BOULE, CHEF_SUSHI, ...SUSHIS, NAVIRE_SUSHI, CHAT_GOURMAND].every(s => s.every(r => r.length === s[0].length)), 'vues Boule à neige et Tapis à sushis : dessins rectangulaires');
const SOUCOUPE = ['.......cccccccc.......', '......ccwwcccccc......', '......cccggggccc......', '......ccgkggkgcc......', '....mmmmmmmmmmmmmm....', '..mmmmmmmmmmmmmmmmmm..', 'dddydddydddydddydddydd', '..dddddddddddddddddd..', '......dddddddddd......'], VACHE_PRE = ['k.......w.w..', 'k.wwwwwwwwww.', 'kwwkkwwwwkww.', '.wkkkwwwwppp.', '.wwkkwwkww...', '.wwwwwwkww...', '.w.w...w.w...'], EXTRATERRESTRE = ['g.....g', '.g...g.', '.ggggg.', 'gkkgkkg', 'ggggggg', '.ggggg.', '..vvv..', '..g.g..']; // vue Soucoupe
const PIECES_ECHECS = { t: ['w.ww.ww.w', 'wwwwwwwww', '.wwwwwww.', '..wwwww..', '..wkwkw..', '..wwwww..', '..wwwww..', '.wwwwwww.', 'wwwwwwwww', 'ddddddddd'], c: ['...w.w...', '..wwwww..', '.wwkwwww.', 'wwwwwwww.', 'www.wwww.', '...wwww..', '..wwwww..', '.wwwwwww.', 'wwwwwwwww', 'ddddddddd'], d: ['y.y.y.y.y', '.yyyyyyy.', '..wwwww..', '..wkwkw..', '..wwwww..', '...www...', '..wwwww..', '..wwwww..', '.wwwwwww.', 'wwwwwwwww', 'ddddddddd'], r: ['....y....', '...yyy...', '....y....', '.yyyyyyy.', '..wwwww..', '..wkwkw..', '..wwwww..', '...www...', '..wwwww..', '.wwwwwww.', 'wwwwwwwww', 'ddddddddd'], p: ['..www..', '.wwwww.', '.wkwkw.', '.wwwww.', '..www..', '.wwwww.', 'wwwwwww', 'ddddddd'] }; // vue Échiquier
console.assert([SOUCOUPE, VACHE_PRE, EXTRATERRESTRE, ...Object.values(PIECES_ECHECS), ARAIGNEE, ...CADRAN.map(c => c[0])].every(s => s.every(r => r.length === s[0].length)), 'vues Soucoupe et Échiquier, chambres Toile et Horloge : dessins rectangulaires');
const ENSEIGNE = ['x...x..x.x.xxx.x.xx.', 'x..x.x.x.x.x.x.x.x.x', 'x..xxx.x.x.x.x.x.xx.', 'x..x.x.x.x.x.x.x.x.x', 'xx.x.x..x..xxx.x.x.x']; // « LAVOIR », vue Laverie
const SQUELETTE = ['.................oooooo...', '................oowooooo..', '................oooooooo..', '................ooooo.o...', '...............oo.oooo....', '..............oo..........', '............ooooo.........', 'o.........oo.o.o.oo.......', 'oo......ooo.o.o.o..oo.....', '.oo...ooo..o.o.o..........', '..ooooo...oooo............', '..........oo.oo...........', '.........oo...oo..........', '..........oo...oo.........', '..........o.....o.........', '.........ooo...ooo........'], LINGE = [['.cccccc.', 'cccccccc', 'cc.cc.cc', '..cccc..', '..cccc..', '..cccc..'], ['ccc.....', 'wcc.....', 'ccc.....', 'cccccc..', 'wccccccw', '.cccccw.'], ['cccccc..', 'cccccc..', 'ccccccc.', 'cc...cc.', 'cc...cc.', 'cc...cc.']]; // vues Musée et Laverie
console.assert([SQUELETTE, ENSEIGNE, ...LINGE].every(s => s.every(r => r.length === s[0].length)), 'vues Musée et Laverie : dessins rectangulaires');
const QUILLE = ['.ww.', '.ww.', '.rr.', 'wwww', 'kwkw', 'wwww', '.ww.']; // vue Bowling
const CANARD_CHAR = ['....yyyyy.....', '...yyyyyyy....', '...yykyyyooo..', '...yyyyyyoo...', '....yyyyy.....', 'y..yyyyyyyy...', 'yyyyyyyyyyyy..', 'yyywwwwyyyyy..', '.yyyyyyyyyyy..', '..yyyyyyyyy...'], COURONNE_CHAR = ['..p...p...p...', '..y..yyy..y...', '..yy.yyy.yy...', '..yyyyyyyyy...', '..ycyypyycy...', '..yyyyyyyyy...', '..ooooooooo...'], CHAT_BALLON = ['...m....m.................', '...mm..mm.............mm..', '..mmmmmmmm...........mm...', '..mkmmmmkm..mmmmmm...mm...', '..mmmppmmmmmmmmmmmmmmm....', '..mmmmmmmmlmmlmmlmmmm.....', '...mmmmmmmlmmlmmlmmm......', '....mmmmmmmmmmmmmmm.......', '....mm.mm....mm.mm........']; // vue Carnaval
console.assert([CANARD_CHAR, COURONNE_CHAR, CHAT_BALLON].every(s => s.every(r => r.length === s[0].length)), 'vue Carnaval : dessins rectangulaires');
const RAIL = x => 21 + 9 * Math.sin(x * .125 + .6) + 4 * Math.sin(x * .055 + 2); // vue Montagnes russes : hauteur du rail
const GALERIES = [[[34, 9], [34, 17], [16, 21], [12, 34], [30, 39]], [[34, 17], [52, 21], [56, 32], [30, 39]], [[74, 9], [72, 17], [52, 21]], [[72, 17], [86, 24], [78, 37], [56, 32]]], SALLES = [[16, 21, 8, 4], [30, 39, 10, 5], [52, 21, 9, 4], [86, 23, 7, 5], [77, 38, 11, 6]]; // vue Fourmilière
const DANSEUSE = [['.s.....s.', '..s.h.s..', '..shhhs..', '...sks...', '...sss...', '....s....', '...ppp...', '..ppppp..', '.wwwwwww.', 'wwwwwwwww', '....s....', '....s....', '....s....', '....p....'], ['.........', '....h....', '...hhh...', '...sks...', '...sss...', 'ss..s..ss', '..spppss.', '...ppp...', '.wwwwwww.', 'wwwwwwwww', '...s.ss..', '...s...s.', '...s....p', '...p.....']], ESCARGOT_COURSE = ['..ccc..b.b', '.cCCCc.bbb', '.cCcCc.bkb', '.cCCCcbbb.', 'bbbbbbbbb.']; // vues Théâtre et Course d'escargots
const BATEAU_PAPIER = ['.....w......', '....www.....', '...wwwww....', '..wwwwwll...', 'cccwwwllccc.', '.cccccccccc.', '..cccccccc..'], CHAUDRON_VUE = ['..kkkkkkkkkkkk..', '.kllllllllllllk.', 'kkkkkkkkkkkkkkkk', '.kkklkkkkkkkkkk.', '.kklkkkkkkkkkkk.', '.kkkkkkkkkkkkkk.', '..kkkkkkkkkkkk..', '...kkkkkkkkkk...', '...kk......kk...']; // vues Bateaux en papier et Cuisine de sorcière
const HEROS_JEU = ['..kkkk..', '.kkkkkk.', '.kwwwwk.', '.kxwwxk.', '.kwoowk.', 'rrrrrrr.', '.kwwwwkr', '.kwwwwk.', '.kkwwkk.', '..o..o..'], GELEE_JEU = ['..pppp..', '.pwpppp.', 'ppppppPp', 'pxppxpPp', 'pppppPPp', 'pPPPPPPp']; // vue Jeu de plateforme
const DANSEUR = ['b....b.', 'bb..bb.', 'bbbbbb.', 'bxbbxb.', 'bbnnbb.', '.bbbb..', 'bwwwwb.', '.wwww..', '.b..b..']; // vue Piste de danse
const terreCol = (x, y) => { const v = Math.sin(x * .13) * 2 + Math.sin(x * .31 + y * .5) * 1.4 + Math.sin(y * .7 + x * .05) * 1.6; return v > 1.3 ? 1 : 0; }; // vue En orbite : continents
const terreHaut = x => 33 + ((x - 47.5) / 47.5) ** 2 * 6; // l'horizon arrondi
const TRAINEAU = ['................................mm.', 'b.b...b.b...b.b................mwmm', '.b.....b.....b.................mss.', 'rbb...bbb...bbb....l.........o.mmm.', '.bbbbb.bbbbb.bbbbb..lllll.r.ooommmr', '..bbbb..bbbb..bbbb......lrrrrrrrrrr', '..b..b..b..b..b..b.......rrrrrrrrr.', '.b..b..b..b..b..b.......y.y....y..y', '........................yyyyyyyyyy.'];
const NOEL_MAISONS = [[2, 25, 14, '#FF8FE6'], [66, 22, 15, '#FFC46B'], [82, 26, 12, '#4FE3FF']]; // [gauche, bas du toit, largeur, couleur]
const sapinDemi = y => { const k = (y - 9) % 9; return y < 9 || y > 38 ? -1 : 1.5 + ((y - 9) / 9 | 0) * 2.4 + k * .95; }; // le grand sapin, trois étages, centré en 32
console.assert([...Object.values(ESCARGOT), ...Object.values(DRAGON), LUTIN, DRAGON_DORT, ASTRO, TRAINEAU].every(s => s.every(r => r.length === s[0].length)), 'vues Champignons, Dragon, Orbite et Noël : dessins rectangulaires');
const dinoTrait = (pts, k = 8) => pts.slice(1).flatMap(([x, y, r], i) => { const [a, b, q] = pts[i]; return Array.from({ length: k }, (_, j) => { const t = (j + 1) / k; return [a + (x - a) * t, b + (y - b) * t, q + (r - q) * t]; }); }); // vue Vallée des dinosaures : un tube de boules entre des points [x, y, rayon]
const dinoModele = boules => { // boules [x, y, rayon, recul] → bandes [x, y, largeur, ton] ; ton 0 reflet, 1 clair, 2 base, 3 ombre, 4 membres du fond, 5 taches du dos
  const px = {};
  for (const [cx, cy, r, z0 = 0] of boules) for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
    const dx = x + .5 - cx, dy = y + .5 - cy, d = r * r - dx * dx - dy * dy, k = x + ',' + y; if (d < 0) continue;
    const z = Math.sqrt(d) + z0, l = z0 === 3 ? -dx / r * .7 - .1 : -(dx * .5 + dy * .85) / r; if (px[k] && px[k][2] >= z) continue;
    px[k] = [x, y, z, z0 < 0 ? 4 : l > .62 ? 0 : l > .12 ? 1 : l > -.5 ? 2 : 3];
  }
  const out = [];
  for (const [x, y, , t] of Object.values(px).sort((a, b) => a[1] - b[1] || a[0] - b[0])) { const q = out.at(-1); if (q && q[1] === y && q[3] === t && q[0] + q[2] === x) q[2]++; else out.push([x, y, 1, t]); }
  return out;
};
const DINO_CORPS = [[33, 27, 6.6], [37, 27, 7], [40, 28, 6.4], ...dinoTrait([[42, 28, 5.5], [49, 30, 3], [56, 30, 1.8], [62, 26.5, 1.1], [65, 22.5, .7]])];
const DINO_PATTES = [[31, 1], [42, 1], [27.5, 0], [37.5, 0]].flatMap(([x, loin]) => Array.from({ length: 11 }, (_, j) => [x + (j > 8 ? -.4 : 0), 29 + j, 2.1 - (j > 2 && j < 8 ? .3 : 0), loin ? -20 : 3])); // au fond, puis devant
const DINO_POSES = Array.from({ length: 9 }, (_, i) => { // le long cou : 0 tout en haut dans le feuillage, 8 penché vers le petit
  const t = i / 8, m = (a, b) => a + (b - a) * t, hx = m(13, 13), hy = m(10.5, 27);
  return { hx, hy, px: dinoModele([...DINO_CORPS, ...DINO_PATTES, ...dinoTrait([[31, 26, 5.6], [m(24, 24), m(21, 24.5), 3.3], [m(20, 19), m(14, 22.5), 2.3], [hx + 2.6, hy - .4, 2]]), [hx + 1, hy, 2.6, 2], [hx - 1.2, hy + .7, 2.1, 2]]) };
});
const DINO_DORT = [0, .5].map(b => dinoModele([[34, 33.5 - b, 6 + b], [38, 33 - b, 6.4 + b], [42, 34, 5.4], ...dinoTrait([[44, 35, 4.6], [51, 37, 2.8], [57, 39.6, 1.8], [53, 41.4, 1.3, 8], [46, 41.4, .8]]), ...dinoTrait([[32, 32, 5], [27, 26 - b, 3.2], [23, 20 - b, 2.5], [18, 18.5 - b, 2.3], [14.5, 22.5 - b, 2.2]]), [13, 25.5 - b, 2.8, 3], [10.8, 27.4 - b, 2.2, 3], [43, 39, 2.5, 6.1], [40.6, 39.8, 1.9, 6.1]])); // couché, le cou replié et la tête qui pend, il respire
const dinoPetit = (p, q) => dinoModele([[7, 6, 2.7], [9, 6.2, 2.7], ...dinoTrait([[10, 6, 2], [13, 5.4 - p * .7, 1]], 4), ...dinoTrait([[6, 5.5, 2], [3.8, 3, 1.5]], 4), [3, 2.6, 2.3, 2], [1.9, 3.2, 1.7, 2], ...[[6 + q, 0], [10 - q, 0], [7.4 - q, -20], [8.6 + q, -20]].flatMap(([x, z]) => [[x, 8.5, 1.2, z], [x, 9.6, 1.2, z]])]); // regard à gauche, pieds en bas (y 11)
const DINO_BEBE = { pose: dinoPetit(0, 0), trotA: dinoPetit(1, 1), trotB: dinoPetit(0, -.6), dort: dinoModele([[9, 8.6, 2.6], [11, 8.8, 2.4], ...dinoTrait([[13, 9.4, 1.5], [15.5, 9, .9], [16.5, 7.5, .6]], 4), [4, 7.4, 3, 3.1], [2, 8.8, 2.1, 3.1]]) };
const PTERO = { // tourné vers la gauche ; a ailes, A leur ombre, c corps, k crête, b bec
  haut: ['.........aa......', '........aaa......', 'kk.....aaaA......', '.kkcc.aaaaA......', 'bbbeccaaaAA......', '...bcccccccc.....', '......cAcccccc...', '.......A......c..'],
  plat: ['.................', '.................', 'kk...............', '.kkcc....aaaaaaa.', 'bbbeccaaaaaaaAA..', '...bcccccccAA....', '......cAcccccc...', '.....AAA......c..'],
  bas: ['.................', '.................', 'kk...............', '.kkcc............', 'bbbecc...........', '...bcccccccc.....', '......aaacccccc..', '......aaaA....c..', '.......aaaA......', '........aaA......'],
};
const DINO_LUMIERES = [[1, 37, '#FF4FD8'], [11, 44, '#4FE3FF'], [55, 33, '#4FE3B0'], [62, 41, '#FF4FD8'], [69, 36, '#4FE3B0'], [83, 38, '#FF4FD8'], [95, 37, '#4FE3FF']]; // les plantes qui luisent
const dinoVolcan = y => 3 + (y - 11) * .75 + ((y - 11) / 9) ** 2 * 1.6; // demi-largeur du volcan (sommet en 58, 11)
console.assert(DINO_POSES.every(p => p.px.length < 400 && p.hx - 4 > 0) && Object.values(PTERO).every(s => s.every(r => r.length === s[0].length)) && DINO_DORT.flat().every(([, y]) => y < 43), 'vue Vallée des dinosaures : modelés légers, dans le cadre');
const CINE_ECRAN = [7, 7, 38, 19]; // vue Ciné en plein air : la toile (x, y, largeur, hauteur)
const CINE_AUTOS = [[0, 31, '#FF4FD8', '#FF8FE6', '#7A2380'], [42, 31, '#4FE3FF', '#BFF6FF', '#2D7FB5'], [80, 31, '#FFC46B', '#FFE3B0', '#B5703A']]; // autos rétro vues de dos : x, y, caisse, reflet, ombre
const AUTO_DOS = ['....llllllll....', '...cvvvvvvvvc...', '..cvvvvvvvvvvc..', '..cvvvvvvvvvvc..', 'l.cccccccccccc.l', 'llccccccccccccll', 'cRllllllllllllRc', 'cRcccccPPcccccRc', 'kkkkkkkkkkkkkkkk', '.ssssssssssssss.', '.ww..........ww.']; // v lunette arrière, R feux sur les ailerons, k pare-chocs chromé
const CINE_GUIRLANDE = Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [Math.round(48 + t * 46), Math.round(8 + t * 3 + Math.sin(t * Math.PI * 2) ** 2 * 5)]; });
const CINE_TOILE = { sol: ['#110927', '#CDB9EF'], ciel: ['#241050', '#BFF6FF'], ros: ['#FF4FD8', '#FFB3EC'], ros2: ['#7A2380', '#F4B5E8'], cyan: ['#4FE3FF', '#8FF0FF'], bleu: ['#2D7FB5', '#A5E6F7'], amb: ['#FFC46B', '#FFDDA3'], blanc: ['#FFF7FE', '#FFFFFF'], viol: ['#4B1A72', '#D9BDEE'], mauve: ['#8E5BB5', '#8E5BB5'], enc: ['#2D1A62', '#8E5BB5'], vert: ['#22A783', '#8FE8CC'] }; // les couleurs du film : [nuit, jour délavé]
const POPCORN_VENDEUR = { // de profil vers la gauche ; t toque rayée, h peau, r / w veste rayée, p pantalon, b cornets, m maïs
  a: ['.....tww.', '.....twt.', '.....hhh.', '.....ehh.', '.m.m.hhh.', 'mmmmmrwr.', 'bwbwhhwrr', 'bwbw.rwr.', 'kkkkkrwr.', '.....ppp.', '.....p.p.', '....kk.kk'],
  b: ['.....tww.', '.....twt.', '.....hhh.', '.....ehh.', 'm.m..hhh.', 'mmmmmrwr.', 'bwbwhhwrr', 'bwbw.rwr.', 'kkkkkrwr.', '.....ppp.', '.....pp..', '.....kkk.'],
};
const CINE_PUBLIC = { // assis sur le plaid, vus de dos
  chat: ['p....p..', 'pp..pp..', 'pppppp..', 'pppppp..', '.pppp...', 'pppppp..', 'ppPPpp.p', 'pppppppp'],
  lapin: ['.p..p..', '.p..p..', '.p..p..', '.pppp..', 'pppppp.', 'pppppp.', '.pppp..', 'pppppp.', 'pppwwp.', 'pppwwp.'],
};
console.assert([AUTO_DOS, ...Object.values(POPCORN_VENDEUR), ...Object.values(CINE_PUBLIC)].every(s => s.every(r => r.length === s[0].length)) && CINE_ECRAN[0] + CINE_ECRAN[2] < 48, 'vue Ciné en plein air : dessins réguliers, écran à gauche de la bulle');
const FJORD_MAISONS = [[1, 9, 19, '#FF8FE6'], [12, 8, 21, '#FFC46B'], [22, 9, 18, '#4FE3FF'], [33, 8, 21, '#FF4FD8']]; // vue Fjord : bord gauche, largeur, haut du mur, couleur de jour (plancher du quai en y 29)
const FJORD_CRETE = (pts => [...Array(96).keys()].map(x => { const i = pts.findIndex(p => p[0] > x), [a, b] = pts[i - 1], [c, d] = pts[i]; return Math.round(b + (d - b) * (x - a) / (c - a) + Math.sin((x >> 1) * 2.4) * .9); }))([[0, 9], [7, 5], [13, 1], [18, 5], [23, 4], [30, 10], [35, 12], [40, 20], [45, 28], [51, 28], [55, 17], [60, 11], [66, 7], [73, 1], [80, 5], [87, 3], [96, 10]]); // les falaises : le haut de chaque colonne, le chenal entre x 45 et 51
const FJORD_FERRY = ['.......cc...........', '.......kk...........', '....wwwwwwwwww......', '....wvwvwvwvww......', '.wwwwwwwwwwwwwwww...', '.wvvwvvwvvwvvwvvww..', 'bbbbbbbbbbbbbbbbbbbb', '.bbbbbbbbbbbbbbbbbb.', '..kkkkkkkkkkkkkkkk..']; // tourné vers la droite ; c, k cheminée, w ponts, v hublots, b coque
const FJORD_PECHEUR = ['.bb..', 'bbbb.', '.sss.', '.mm..', '.mmms', '.mm..', '.mm..', '.jj..', '.j.j.', '.j.j.']; // debout au bout du ponton ; b bonnet, s peau, m manteau, j jambes
console.assert(FJORD_CRETE.length === 96 && FJORD_CRETE.every(y => y >= 0 && y <= 29) && FJORD_MAISONS.every(([x, w, y], i, l) => y < 29 && x + w < (l[i + 1] || [44])[0]) && [FJORD_FERRY, FJORD_PECHEUR].every(s => s.every(r => r.length === s[0].length)), 'vue Fjord : les falaises dans l\'image, les maisons côte à côte et à gauche du croisillon');
const GALION_X = 21, GALION_Y = 8; // vue Pirates : coin du galion (34 de large), sa flottaison en y 35
const GALION = (() => { // le galion, tourné vers la droite, en segments horizontaux [x, y, longueur, matière], précalculés
  const G = Array.from({ length: 28 }, () => Array(35).fill('')), p = (x, y, c) => { if (G[y] && x >= 0 && x < 35) G[y][x] = c; };
  for (const [x, y] of [[7, 5], [16, 0], [25, 4]]) for (let j = y; j < 22; j++) p(x, j, 'm'); // les mâts
  for (let i = 0; i < 6; i++) p(29 + i, 20 - (i >> 1), 'm'); // le beaupré
  for (let i = 0; i < 9; i++) p(26 + i, 9 + i, 'c'); // l'étai
  const voile = (cx, y0, h, w) => { for (let j = 0; j < h; j++) { const o = Math.round(Math.sin(j / (h - 1) * Math.PI) * 1.4), l = w + (j > h / 2 ? 1 : 0); for (let i = 0; i < l; i++) p(cx - (w >> 1) + i + o, y0 + j, j === h - 1 || i === 0 ? 'o' : i % 4 < 2 ? 'r' : 'v'); } for (let i = -(w >> 1) - 1; i <= w >> 1; i++) p(cx + i, y0 - 1, 'm'); }; // voile rayée et gonflée, sous sa vergue
  voile(7, 7, 8, 7); voile(16, 3, 5, 7); voile(16, 10, 8, 10); voile(25, 6, 4, 5); voile(25, 12, 6, 7);
  for (let y = 17; y < 28; y++) for (let x = 0; x < 31; x++) { // la coque, le château arrière et la proue relevée
    const d = 21 - (x < 10 ? 4 : x > 25 ? 2 : 0), g = y > 25 ? 2 : y > 23 ? 1 : 0, r = 30 - Math.max(0, y - 20) * .8;
    if (y < d || x < g || x > r) continue;
    p(x, y, y === d || y === 24 ? 'd' : y > 25 ? 'n' : (y - 17) % 3 === 0 ? 'j' : 'b');
  }
  for (const x of [2, 5]) for (const y of [19, 20]) { p(x, y, 'w'); p(x + 1, y, 'w'); } // les fenêtres du capitaine
  for (const x of [11, 15, 19, 23]) p(x, 23, 'k'), p(x + 1, 23, 'k'); // les sabords
  return G.flatMap((r, y) => r.flatMap((c, x) => { if (!c || x && r[x - 1] === c) return []; let l = 1; while (r[x + l] === c) l++; return [[x, y, l, c]]; }));
})();
const GALION_J = { m: '#4B1A72', c: '#B58AD6', r: '#FF4FD8', v: '#FFF7FE', o: '#F4B5E8', b: '#A8487F', j: '#8A3478', d: '#FFC46B', n: '#4B1A72', w: '#BFF6FF', k: '#2D1A62' };
const GALION_N = { m: '#150B31', c: '#35206F', r: '#7A2380', v: '#A98BD0', o: '#4B1A72', b: '#6A2A8E', j: '#4B1A72', d: '#FF4FD8', n: '#2D1A62', w: '#FFC46B', k: '#110927' };
const PIRATE_CREUSE = { a: ['.bbb...', 'bbbbb..', '.sks..p', '.rrr.p.', '.vvssp.', '.rrrp..', '.j.j...'], b: ['.bbb...', 'bbbbb..', '.sks...', '.rrr...', '.vvsp..', '.rrssp.', '.j.j.p.'] }; // b bandana, s peau, k bandeau, r/v marinière, p pelle, j jambes
const PIRATE_PAVILLON = ['.........', '..wwwww..', '..w.w.w..', '..wwwww..', '...w.w...', '.........']; // w crâne
const PIRATE_PERROQUET = { pose: ['.rr.', 'crer', '.rrb', '..rb', '...j'], vol: ['.r..b.', 'crerbb', '..rrrj'], vol2: ['.r....', 'crerrr', '..rbbj', '....b.'] }; // c bec, e œil, r plumes, b aile, j queue
const PIRATE_COFFRE = { ferme: ['.bbbbb.', 'bbbbbbb', 'dddkddd', 'bbbbbbb', 'bbbbbbb'], ouvert: ['.bbbbb.', 'bkkkkkb', 'kdddddk', 'dddkddd', 'bbbbbbb', 'bbbbbbb'] }; // b bois, d or, k ombre et serrure
console.assert(GALION.length > 60 && GALION.every(([x, y, l, c]) => x + l <= 35 && y < 28 && GALION_J[c] && GALION_N[c]) && [...Object.values(PIRATE_CREUSE), ...Object.values(PIRATE_PERROQUET), ...Object.values(PIRATE_COFFRE)].every(s => s.every(r => r.length === s[0].length)), 'vue Pirates : le galion et ses lutins');
