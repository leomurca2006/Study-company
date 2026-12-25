// ---------- Pixel art de la déco ----------
// Chaque dessin est une grille : une lettre = une couleur de PXC, '.' = transparent.
// pix() la transforme en SVG (une <rect> par suite de pixels identiques), k = taille d'un pixel à l'écran.
const PXC = {
  k: '#2D1A62', K: '#150B31', u: '#4B1A72', v: '#8E5BB5', V: '#74449B', L: '#C9A6E4', l: '#E7CFF5', w: '#FFF7FE',
  p: '#FF8FE6', P: '#FF4FD8', r: '#FFB8EE', R: '#FF4F6D', c: '#8FF0FF', C: '#4FE3FF', b: '#BFF6FF',
  y: '#FFD99A', o: '#FFC46B', O: '#E8943A', m: '#B0776F', g: '#4FE3B0', G: '#22A783', h: '#B8F5E0', s: '#FFE3D3',
};
function cubeAt(x, y) { // cube casse-tête 16 × 16 vu en 3/4 : face (0 dessus, 1 devant, 2 droite), case (a, b), trait de grille, rangée du haut
  if (y >= 6 && x <= 9) { const r = y - 6; return { fi: 1, a: x / 3 | 0, b: r / 3 | 0, line: x % 3 === 0 || r % 3 === 0, top: r <= 3 }; }
  const j = 6 - y, u = x - j;
  if (y < 6 && u >= 0 && u <= 9) return { fi: 0, a: u / 3 | 0, b: (j - 1) >> 1, line: u % 3 === 0 || j % 2 === 0, top: true };
  const i = x - 9, v = y + i - 6;
  if (i >= 1 && i <= 6 && v >= 0 && v <= 9) return { fi: 2, a: (i - 1) >> 1, b: v / 3 | 0, line: i % 2 === 0 || v % 3 === 0, top: v <= 3 };
  return null;
}
const SPR = {
  livres: ['kkk......', 'kpkkkk...', 'kpkcck...', 'kwkcckkkk', 'kpkwwkyyk', 'kpkcckyyk', 'kpkcckwwk', 'kwkcckyyk', 'kpkcckyyk', 'kkkkkkkkk'],
  bougie: ['..o..', '.oyo.', '.oyo.', '..k..', '.kkk.', '.kwk.', '.kwk.', '.klk.', '.kwk.', 'kkkkk'],
  cactus: ['...kkk...', '..kghgk..', '.kkgGgk..', 'kgkgggkk.', 'kggggGkgk', '.kkgggggk', '..kgGgkk.', '..kgggk..', '.kkkkkkk.', '.kpppppk.', '.kpPPPpk.', '..kpppk..', '..kkkkk..'],
  plante: ['....k...k....', '...kgk.kgk...', '..kggk.kggk..', 'k.kgGgkgGgk.k', 'kgkggGgGggkgk', 'kggkgggggkggk', '.kgGkgGgkGgk.', '..kggkgkggk..', '...kkgggkk...', '....kkGkk....', '..kkkkkkkkk..', '..kvvvvvvvk..', '..kLLLLLLLk..', '...kvvvvvk...', '...kvvvvvk...', '....kkkkk....'],
  suspendue: ['...kkkkk...', '..kvvvvvk..', '..kLLLLLk..', '.kgkvvvkgk.', 'kggkkkkkggk', 'kgk.kgk.kgk', '.kgkgGgkgk.', '.kgk.kgk.k.', '..k..kgk...', '.....kk....'],
  lanterne: ['...kkk...', '..kyyyk..', '.kkkkkkk.', 'kPPPPPPPk', 'kPpPPPpPk', 'kPPPPPPPk', 'kPpPPPpPk', 'kPPPPPPPk', '.kkkkkkk.', '..kyyyk..', '...kok...', '....o....'],
  cadre: ['kkkkkkkkkkkkkk', 'kook', 'kokkkkkkkkkkok', 'kokbbbbbbyykok', 'kokbbbbbbyykok', 'kokbbbbbbbbkok', 'kokbhhbbbbbkok', 'kokhhhhbbhhkok', 'kokhhghhhhhkok', 'kokkkkkkkkkkok', 'kook', 'kkkkkkkkkkkkkk'],
  nounours: ['.kk......kk.', 'kook....kook', 'koyokkkkoyok', '.kooooooook.', '.koKooooKok.', '.kooyyyyook.', '.kooykkyook.', '..kooyyook..', '.kkooooookk.', 'kookyyyykook', '.kkoyyyyokk.', '.kooooooook.', 'kyyok..koyyk', 'kkkk....kkkk'],
  horloge: ['...kkkkkk...', '..kooooook..', '.kowwwwwwok.', 'kowwwkwwwwok', 'kowwwkwwwwok', 'kowwwkwwwwok', 'kowwwkkkkwok', 'kowwwwwwwwok', 'kowwwwwwwwok', '.kowwwwwwok.', '..kooooook..', '...kkkkkk...'],
  lune: ['..kkk..', '.kyyk..', 'kyyk...', 'kyyk...', 'kyyk...', 'kyyyk..', '.kyyykk', '..kkkk.'],
  bocal: ['..kkkkkkkkkk..', '...kwwwwwwk...', '..kbbbbbbbbk..', '.kbbbbbbbbbbk.', 'kbbbbbppbbbbbk', 'kbbbbppppbpbbk', 'kbbbbpKppppbbk', 'kbbbbppppbpbbk', 'kccbbbppbbbbck', 'kcccccccccccck', '.kcgcccccgcck.', '..kkkkkkkkkk..'],
  ampoule: ['.kkk.', 'kyyyk', 'kyoyk', 'kyyyk', '.kyk.', '.kuk.', '..k..'],
  rideau: ['kkkkkkkkkk', 'kpPpkkpPpk', 'kpPpkkpPpk', 'kpPpkkpPpk', 'kpPk..kPpk', 'kpk....kpk', 'kpk....kpk', 'kk......kk'],
  // saisons
  fleur: ['.p.p.', 'ppppp', '.pyp.', 'ppppp', '.p.p.'],
  tulipeMini: ['p.p.p', 'ppppp', 'pPppp', '.ppp.', '..g..', '.g.g.'],
  petale: ['.rr.', 'rppr', '.rp.'],
  flocon: ['..C..', 'C.b.C', '.bwb.', 'C.b.C', '..C..'],
  tulipe: ['.k..k..k.', 'kpkkpkkpk', 'kpppppppk', 'kppPpPppk', '.kpppppk.', '..kkkkk..', '....g....', 'kk..g..kk', 'kgk.g.kgk', '.kgkgkgk.', '..kgggk..', '...kgk...', '..kkkkk..', '.kvvvvvk.', '.kLLLLLk.', '..kvvvk..', '..kkkkk..'],
  pousse: ['.gg.gg.', 'gGgkgGg', '.ggkgg.', '...g...', '...g...', '.vvvvv.', 'vVVVVVv'],
  poussin: ['...kkkk...', '..kyyyyk..', '.kyKyyKyk.', '.kyyooyyk.', '.kyyyyyyk.', 'kwkwkwkwkk', 'kwwwwwwwwk', 'kwwlwwwwwk', '.kwwwwwwk.', '..kkkkkk..'],
  panier: ['...kkkkkk...', '..k......k..', '.k..kpkck.k.', 'kkkkkkkkkkkk', 'kyoyoyoyoyok', 'koyoyoyoyoyk', '.kyoyoyoyok.', '.koyoyoyoyk.', '..kkkkkkkk..'],
  theiere: ['.....kk.....', '....kPPk....', '..kkkkkkkk..', 'kkkppppppk.k', 'k.kprpppppkk', 'kkkppppppPk.', '..kpppppppk.', '...kkkkkkk..'],
  fraise: ['..gkg..', '.kgggk.', 'kRRRRRk', 'kRyRRyk', 'kRRRyRk', '.kRyRk.', '..kRk..', '...k...'],
  papillon: ['kk.....kk', 'kPk...kPk', 'kPPk.kPPk', '.kPPkPPk.', '.kcckcck.', 'kcck.kcck', 'kkk...kkk'],
  fanion: ['kkkkkkk', 'kPPPPPk', '.kPPPk.', '.kPPPk.', '..kPk..', '..kPk..', '...k...'],
  palmier: ['.....ggg..ggg.....', '...ggGGGggGGGgg...', '..gGGggGGGGggGGg..', '.gGg..gGGGGg..gGg.', 'gGg..gG.oo.Gg..gGg', 'gg..gG.oooo.Gg..gg', 'g...g..ovvo..g...g', '........vV........', '........vv........', '........VV........', '.......vv.........', '.......VV.........', '.......vv.........', '.......VV.........', '.......vv.........', '.......VVv........', '.......vvv........', '......vVVVv.......', '....yyyyyyyyy.....', '..yyyyyyyyyyyyy...'],
  ballon: ['..kkk..', '.kwcck.', 'kwwcwwk', 'kcccwwk', 'kwwcwck', '.kwcck.', '..kkk..'],
  bouee: ['....kkkk....', '..kkPPwwkk..', '.kPPPPwwwwk.', '.kPPkkkkwwk.', 'kPPk....kwwk', 'kPPk....kwwk', 'kwwk....kPPk', 'kwwk....kPPk', '.kwwkkkkPPk.', '.kwwwwPPPPk.', '..kkwwPPkk..', '....kkkk....'],
  coquillage: ['...kkk...', '..krrrk..', '.krkrkrk.', 'krrkrkrrk', 'krkrrrkrk', 'krrkrkrrk', '.kkrrrkk.', '...kkk...'],
  tong: ['.kkkk.', 'kcccck', 'kcPPck', 'kPccPk', 'kcccck', 'kcccck', 'kcccck', 'kcccck', '.kcck.', '..kk..'],
  cocktail: ['.....k...', '....k....', 'kkkkkkkkk', 'kwppppppk', '.kwppppk.', '.koooook.', '..kooook.', '...kook..', '....k....', '....k....', '..kkkkk..'],
  pasteque: ['kkkkkkkkkk', 'kRRKRRKRRk', 'kwRRRKRRwk', '.kgwwwwgk.', '..kggggk..', '...kkkk...'],
  erable: ['...R...', '.R.R.R.', 'RRRRRRR', '.RRRRR.', 'RRRRRRR', '...v...', '...v...'],
  feuille: ['....oO', '..oooO', '.oooO.', 'ooOo..', 'oOo...', 'v.....'],
  citrouille: ['.....kk.....', '.....gk.....', '..kkkkkkkk..', '.kooOooOook.', 'kooKKooKKook', 'kooOooooOook', 'kooKoKKoKook', 'kooOKKKKOook', '.koOooooOok.', '..kkkkkkkk..'],
  champignon: ['..kkkk..', '.kRRwRk.', 'kRwRRRRk', 'kRRRRwRk', 'kkkkkkkk', '..kwwk..', '..kwwk..', '..kkkk..'],
  herisson: ['...k.k.k.k....', '..kVkVkVkVk...', '.kVVVVVVVVVk..', 'kVVVVVVVVVkkk.', 'kVVVVVVVVkyyyk', 'kVVVVVVVVkyKyk', '.kVVVVVVVkyyyK', '..kkkkkkkkkkk.', '...kk....kk...'],
  pomme: ['...kgg..', '...k....', '.kkkkkk.', 'kRRwRRRk', 'kRRRRRRk', 'kRRRRRRk', '.kRRRRk.', '..kkkk..'],
  tasse: ['kkkkkkk..', 'kvvvvvk..', 'kwwwwwkkk', 'kwPwPwk.k', 'kwwwwwkkk', '.kwwwk...', 'kkkkkkk..'],
  tarte: ['..kkkkkkkk..', '.kyoyoyoyok.', 'kyoyoyoyoyok', 'kkkkkkkkkkkk', '.kLLLLLLLLk.', '..kkkkkkkk..'],
  cheminee: ['kkkkkkkkkkkkkkkkkkkk', 'kvvvvvvvvvvvvvvvvvvk', 'kkkkkkkkkkkkkkkkkkkk', '.kLLLlLLLLLLLLlLLLk.', '.kLLLLLLLLLLLLLLLLk.', '.kLlLkkkkkkkkkkLlLk.',
    '.kLLLkKKKKKKKKkLLLk.', '.kLlLkKKKKKKKKklLLk.', '.kLLLkKKKoKKKKkLLLk.', '.kLLLkKKoyoKoKkLlLk.', '.klLLkKoyyoKoKkLLLk.', '.kLLLkKoywyooKkLLLk.',
    '.kLLlkoyywyyoKkLLlk.', '.kLLLkoOyyyOoKkLLLk.', '.kLlLkKOOOOOOKkLlLk.', '.kLLLkOOkOOkOOkLLLk.', 'kvvvvvvvvvvvvvvvvvvk', 'kkkkkkkkkkkkkkkkkkkk'],
  // Saint-Valentin
  ballonCoeur: ['.kk...kk.', 'kPPk.kPPk', 'kPwPkPPPk', 'kPwPPPPPk', 'kPPPPPPPk', '.kPPPPPk.', '..kPPPk..', '...kPk...', '....k....', '....u....', '...u.....',
    '...u.....', '....u....', '....u....', '...u.....', '...u.....', '..kkk....', '..kvk....', '..kkk....'],
  roses: ['.kkk.kkk.kkk.', 'kRrRkRrRkRrRk', 'kRRRkRRRkRRRk', '.kkk.kkk.kkk.', '..g...g...g..', '..gG..g..Gg..', '...g..g..g...', '...g..g..g...',
    '..kkkkkkkkk..', '..kbgbgbgbk..', '..kbbgggbbk..', '...kbbgbbk...', '...kbbbbbk...', '....kkkkk....'],
  boiteCoeur: ['.kkk...kkk.', 'kPPPk.kPPPk', 'kPrPPkPPPPk', 'kPPPPyPPPPk', 'kyyyyyyyyyk', '.kPPPyPPPk.', '..kPPyPPk..', '...kPyPk...', '....kkk....'],
  lettre: ['kkkkkkkkkkkkk', 'kLwwwwwwwwwLk', 'kwLwwwwwwwLwk', 'kwwLwPwPwLwwk', 'kwwwPPPPPwwwk', 'kwwwwPPPwwwwk', 'kwwwwwPwwwwwk', 'kwwwwwwwwwwwk', 'kkkkkkkkkkkkk'],
  coeurAile: ['kk...kk.kk...kk', 'kwk.kPPkPPk.kwk', 'kwwkPwPPPPPkwwk', '.kwkPPPPPPPkwk.', '..kkkPPPPPkkk..', '.....kPPPk.....', '......kPk......', '.......k.......'],
  cupcake: ['...k...', '..kRk..', '.kpppk.', 'kppwppk', 'kpppppk', 'kkkkkkk', '.kvVvk.', '.kVvVk.', '.kkkkk.'],
  sapin: ['.......y.......', '......yyy......', '.......y.......', '......kGk......', '.....kGgGk.....', '....kGGPGGk....', '...kGgGGGgGk...', '....kkGGGkk....', '....kGgGGGk....', '...kGGcGGgGk...', '..kGgGGGGoGGk..', '.kkkGGGGGgGkkk.', '...kGGGPGGGk...', '..kGGoGGgGcGk..', '.kGgGGGGGGGgGk.', 'kGGGcGGGPGGGgGk', 'kkkkkkkkkkkkkkk', '......kvk......', '......kvk......', '....kkkkkkk....', '....kLLLLLk....', '.....kkkkk.....'],
  cadeau: ['..kk.kk..', '.kPkkkPk.', 'kkkkkkkkk', 'kcccPccck', 'kcccPccck', 'kPPPPPPPk', 'kcccPccck', 'kcccPccck', 'kkkkkkkkk'],
  pereNoel: ['.....kkkk.....', '...kkRRRRk....', '..kRRRRRRRk.kk', '.kRRRRRRRRRkwk', 'kwwwwwwwwwwwkk', 'kwwwwwwwwwwwk.', '.ksssssssssk..', '.ksKssssKssk..', '.kssrsssrsskk.', 'kwwwwRRwwwwwk.', 'kwwwwwwwwwwwk.', '.kwwwwwwwwwk..', '..kwwwwwwwk...', '...kkkkkkk....'],
  hibou: ['k.....P.....k', 'kk...PyP...kk', 'kvk.PPPPP.kvk', 'kvvkkkkkkkvvk', 'kvoooovoooovk', 'kvoKKovoKKovk', 'kvoKwovoKwovk', 'kvoooovoooovk', 'kvvvvvOvvvvvk', 'kvlllvOvlllvk', '.kvlllllllvk.', '..kkkkkkkkk..'],
  lapinSV: ['..kk.....kk..', '.kwrk...krwk.', '.kwrk...krwk.', '.kwrk...krwk.', '.kwwkkkkkwwk.', 'kwwwwwwwwwwwk', 'kwwkwwwwwkwwk', 'kwwkwwwwwkwwk', 'krrwwwPwwwrrk', '.kwwwwwwwwwk.', '..kRRkRkRRk..', '..kRRRkRRRk..'],
  renardFleurs: ['.k.........k.', 'kOk.......kOk', 'kOOkP.w.pkOOk', 'kOOGPGwGpGOOk', 'kOOOOOOOOOOOk', 'kOkkkOOOkkkOk', 'kOOOOOOOOOOOk', 'ksssOOOOOsssk', '.ksssskssssk.', '..ksskkkssk..', '...ksssssk...', '....kkkkk....'],
  loutre: ['.kk.......kk.', 'kmmkkkkkkkmmk', 'kmmmmmmmmmmmk', 'kPPPPPPPPPPPk', 'kPKwKPPPKwKPk', 'kPKKKPmPKKKPk', 'kmPPPmmmPPPmk', 'kmsssskssssmk', 'kmssskkksssmk', '.kmsssssssmk.', '..kkkkkkkkk..', '.PPwwPPPwwPP.'],
  ecureuil: ['.k...k..kkkk.', 'kOk.kOk.kOOOk', 'kOOkOOkkOOoOk', 'kOOOOOOkOoOOk', 'kOkOOkOkOoOk.', 'kOOOOOOkOoOk.', 'ksskkssk.kOk.', '.kssssk.kOOk.', 'PPyyPPyykOOk.', 'PPyyPPyykOk..', '.kPPOOOkOOk..', '.kyyOOOkkk...'],
  chatCitrouille: ['......G......', '.kk..kGk..kk.', '.kvkoooookvk.', '.kvkOoooOkvk.', '.kkkkkkkkkkk.', '.kkoKkkkoKkk.', '.kkkkkpkkkkk.', 'kOkkkOOOkkkOk', 'kOyyyOyOyyyOk', 'kOOOOOOOOOOOk', 'kOyyOyyyOyyOk', '.kOyyyOyyyOk.', '..kkkkkkkkk..'],
  panda: ['.kk.......kk.', 'kkkkkkkkkkkkk', 'kkkwwwwwwwkkk', '.kwwwwwwwwwk.', 'kwkkkwwwkkkwk', 'kwkwkwwwkwkwk', 'kwkkkwkwkkkwk', 'kwwwwwkwwwwwk', '.kwwwwwwwwwk.', '.ooookkkCCCC.', '.ooookwwCCCC.', '.oooowwwCCCC.'],
  chatNoel: ['......R......', '.....RRR.....', '.kk..RvR..kk.', '.kvk..v..kvk.', '.kvvkkkkkvvk.', '.kkkkkkkkkkk.', 'kkwykkkkkwykk', 'kkyykkkkkyykk', '.kkkkkpkkkkk.', '.kkkkkkkkkkk.', '..RGGoGGCGR..', '..kkkkkkkkk..'],
  bonhomme: ['...kkkk...', '..kKKKKk..', '..kKKKKk..', '.kkkkkkkk.', '..kwwwwk..', '.kwKwwKwk.', '.kwwoowwk.', '..kwwwwk..', '.kPPPPPPk.', 'kwwwPwwwwk', 'kwwwwKwwwk', 'kwwwwwwwwk', 'kwwwwKwwwk', '.kkkkkkkk.'],
  chaussette: ['kkkkk..', 'kwwwk..', 'kkkkk..', 'kRRRk..', 'kRwRk..', 'kRRRk..', 'kRRRRkk', 'kRwRRRk', 'kRRRRRk', '.kkkkk.'],
  cloche: ['....k....', '...kok...', '..kyyok..', '.kyyyyok.', '.kyyyyok.', '.kyyyyok.', 'kyyyyyyok', 'kkkkkkkkk', '...kok...', '....k....'],
  cookie: ['..kkk..', '.kooKk.', 'kKooook', 'kooKook', 'koooKok', '.kKook.', '..kkk..'],
  // Calendrier de l'Avent (objets exclusifs)
  bouleNeige: ['...kkkkk...', '..kbbwbbk..', '.kbwbbbbbk.', 'kbbbbGbbwbk', 'kbwbGGGbbbk', 'kbbGGGGGbwk', 'kbbbbObbbbk', 'kwwwwwwwwwk', '.kwwwwwwwk.', 'kkkkkkkkkkk', 'kPPyPPPyPPk', 'kkkkkkkkkkk'],
  sucresOrge: ['.kkk...kkk.', 'kRwRk.kwRwk', 'kwkRk.kRkwk', 'kkkwk.kwkkk', '..kRk.kRk..', '..kwk.kwk..', '.kkkkkkkkk.', '.kbRbbbRbk.', 'kbbwbbbwbbk', 'kbbRbbbRbbk', 'kPPPPPPPPPk', 'kbbbbbbbbbk', '.kbbbbbbbk.', '..kkkkkkk..'],
  couronneNoel: ['....kkkkk....', '..kkGgGgGkk..', '.kGgRGgGoGgk.', '.kgGkkkkkGGk.', 'kGgk.....kgGk', 'kgok.....kGgk', 'kGgk.....koGk', 'kGRk.....kgGk', '.kgGkkkkkGRk.', '.kGgGkPkGgGk.', '..kkkPPPkkk..', '....kPkPk....', '...kPk.kPk...', '...kk...kk...'],
  renne: ['k.k......k.k', 'kykk....kkyk', '.kyk....kyk.', '..kykkkkyk..', '.kkOOOOOOkk.', 'kOkOKOOKOkOk', '.kkOOyyOOkk.', '..kOyRRyOk..', '..kkOyyOkk..', '.kPPPPPPPPk.', 'kOkPyyyyOkOk', '.kkOyyyyOkk.', '.kOOOOOOOOk.', 'kyyOk..kOyyk', 'kkkk....kkkk'],
  painEpice: ['......k......', '.....kwk.....', '....kwPwk....', '...kwOOOwk...', '..kwOOcOOwk..', '.kwOOOOOOOwk.', 'kwwwwwwwwwwwk', '.kOOOOOOOOOk.', '.kOyykOkyyOk.', '.kOyykPkyyOk.', '.kOOOkOkOOOk.', '.kwPwkOkwPwk.', 'kkkkkkkkkkkkk'],
  etoileNoel: ['.....k.....', '....kyk....', '....kyk....', 'kkkkyyykkkk', '.kyyywyyyk.', '..kyyyyyk..', '...kyoyk...', '..kyokoyk..', '.kyok.koyk.', '.kok...kok.', '.kk.....kk.'],
  boussole: ['....kkk....', '....kyk....', '..kkkokkk..', '.koyyyyyok.', 'koyllPllyok', 'kOllPPPllOk', 'kOkllkllkOk', 'kOlluuullOk', 'koyllullyok', '.kOOyyyOOk.', '..kkOOOkk..', '....kkk....'],
  lanterneNomade: ['....k....', '....k....', '...kyk...', '..kyoyk..', '.kkkkkkk.', 'koPokoPok', 'kyoykyoyk', 'koyokoyok', 'kPoPkPoPk', '.kkkkkkk.', '..kOoOk..', '...kkk...', '....o....', '...oPo...', '....P....'], // laiton ajouré et pompon
};
SPR.cadre[1] = SPR.cadre[10] = 'k' + 'o'.repeat(12) + 'k';
SPR.cadeau2 = SPR.cadeau.map(r => r.replace(/c/g, 'y').replace(/P/g, 'g'));
// ciel de la fenêtre (taille fixée en CSS : .sun, .moon, .cloud)
SPR.soleil = ['...oooo...', '.ooyyyyoo.', '.oyywyyyo.', 'oyywyyyyyo', 'oyyyyyyyyo', 'oyyyyyyyyo', 'oyyyyyyyyo', '.oyyyyyyo.', '.ooyyyyoo.', '...oooo...'];
SPR.croissant = ['...wwww...', '.wwlll....', '.wll......', 'wll.......', 'wll.......', 'wll.......', 'wll.......', '.wll......', '.wwlll....', '...wwww...'];
SPR.nuage = ['.....wwww.......', '...wwwwwwww.ww..', '..wwwwwwwwwwwwww', '.wwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwww', '.llllllllllllll.'];
SPR.perle = ['.k.', 'kkk', 'PPP', 'PwP', 'PPP', '.P.']; // ampoule de la guirlande
// petites émotions au-dessus des compagnons (en CSS : --px-coeur, --px-zed, --px-etoile)
SPR.coeurMini = ['.kk.kk.', 'kPPkPPk', 'kPwPPPk', 'kPPPPPk', '.kPPPk.', '..kPk..', '...k...'];
SPR.zed = ['CCCCCCC', 'CCCCCCC', '....CC.', '...CC..', '..CC...', '.CC....', 'CCCCCCC', 'CCCCCCC']; // Z épais en cyan néon, lisible le jour comme la nuit
SPR.baluchon = ['..p.P.......', '..pPP.......', '...Pmm......', '.rpppPmm....', 'rpwppPP.mm..', 'pppppwPP.mm.', 'pwpppppP..mm', 'ppppwpPP...m', '.pppppP.....', '..PPPP......']; // compagnon en expédition (fxExpe)
SPR.etoile = ['..k..', '.kyk.', 'kyyyk', '.kyk.', '..k..'];
SPR.bulle = ['..CCCCC..', '.CbbbbbC.', 'CbwwbbbbC', 'CbwbbbbbC', 'CbbbbbbbC', 'CbbbbbbbC', 'CbbbbbbcC', '.CbbbccC.', '..CCCCC..']; // mini-jeu « Bulles » (piégée : swap 'buCPcV')
SPR.viseur = ['CC...CC', 'C.....C', '.......', '...C...', '.......', 'C.....C', 'CC...CC'];
// objets de la boutique ajoutés avec les nouvelles chambres
Object.assign(SPR, {
  tourneDisque: ['...kkkkkkk....', '..kKKKKKKKk.k.', '.kKKKPPKKKKkok', '.kKKKPPKKKKk.k', '..kKKKKKKKk..k', 'kkkkkkkkkkkkkk', 'koooooooooooOk', 'kooPoooooooyOk', 'kkkkkkkkkkkkkk'],
  lampeLave: ['..kk..', '.kuuk.', '.kPPk.', 'kPpPPk', 'kPPPpk', 'kpPPPk', 'kPPpPk', 'kPPPPk', '.kPPk.', '.kuuk.', 'kuuuuk', 'kuuuuk', 'kkkkkk'],
  monstera: ['....kkk.kkk..', '...kgggkgggk.', '..kgghgkghggk', '.kggggkgggggk', 'kghggkggghggk', 'kgggkgggggk..', '.kgkggGggk...', '..kkgGGgk....', '....kGGk.....', '....kGk......', '..kkkkkkk....', '..kvvvvvk....', '..kLLLLLk....', '...kvvvk.....', '...kkkkk.....'],
  globe: ['..kkkkk..', '.kccgcck.', 'kcgggccck', 'kcccggcck', 'kgccccggk', '.kccgcck.', '..kkkkk..', '....k....', '...kOk...', '.kkkkkkk.', '.kOOOOOk.', '.kkkkkkk.'],
  telescope: ['..........kk', '........kkck', '......kkLLk.', '....kkLLvk..', '..kkLLLvk...', '.kLLLLvkk...', 'kCLLvkk.....', '.kkkkk......', '...kk.......', '..k.k.......', '..k..k......', '.k...k......', '.k....k.....'],
  arcade: ['.kkkkkkkk.', '.kPPPPPPk.', '.kkkkkkkk.', '.kKKKKKKk.', '.kKCCCCKk.', '.kKCyCCKk.', '.kKCCCCKk.', '.kKKKKKKk.', 'kkkkkkkkkk', 'kuPuuuCuuk', 'kkkkkkkkkk', '.kuuuuuuk.', '.kuuuuuuk.', '.kuPPPPuk.', '.kuuuuuuk.', '.kkkkkkkk.'],
  ordi: ['.kkkkkkkkkk.', '.kwwwwwwwwk.', '.kwKKKKKKwk.', '.kwKgKKKKwk.', '.kwKggKKKwk.', '.kwKKKKKKwk.', '.kwwwwwwwok.', '.kkkkkkkkkk.', '...kwwwwk...', 'kkkkkkkkkkkk', 'kwkwkwkwkwkk', 'kkkkkkkkkkkk'],
  liege: ['kkkkkkkkkkkkkk', 'koOOOOOOOOOOok', 'kOyyyOOOOpppOk', 'kOyyyOcccpppOk', 'kOyyyOcccpppOk', 'kOOOOOcccOOOOk', 'kOpppOOOOyyyOk', 'kOpppOOOOyyyOk', 'koOOOOOOOOOOok', 'kkkkkkkkkkkkkk'],
  neonLune: ['..PPPP..', '.PP.....', 'PP......', 'P.......', 'P.......', 'PP......', '.PP...P.', '..PPPP..'],
  pouf: ['..kkkkkk..', '.kppppppk.', 'kpPppPpppk', 'kppppppppk', 'kpppPppPpk', '.kkkkkkkk.'],
  bonsai: ['..kkk.kkk..', '.kgGgkgGgk.', 'kgGgggggGgk', '.kkgkkkgkk.', '...kOOk....', '....kOk....', '....kOOk...', '.kkkkkkkkk.', '.kRRRRRRRk.', '..kkkkkkk..'],
  planetes: ['kkkkkkkkkkkkk', '.k....k....k.', '.k....k....k.', 'kyk...k...kck', 'kyk..kPk..kck', '.k..kPpPk..k.', '.....kPk.....', '......k......'],
  lampeBureau: ['....kkkk.', '...kyyyyk', '..kyyyyk.', '..kkk.k..', '...k.....', '....k....', '.....k...', '.....k...', '...kkkkk.', '...kuuuk.'],
  disco: ['..kkkkk..', '.kwcwcwk.', 'kcwcwcwck', 'kwcwcwcwk', 'kcwcwcwck', '.kwcwcwk.', '..kkkkk..'],
  biblio: ['kkkkkkkkkkkk', 'kOOOOOOOOOOk', 'kOPCyuPgcuOk', 'kOPCyuPgcuOk', 'kOPCyuPgcCOk', 'kOOOOOOOOOOk', 'kOuyPcgPuyOk', 'kOcyPcgPuyOk', 'kOcyPcgPCyOk', 'kOOOOOOOOOOk', 'kOgPuyCcPuOk', 'kOgPcyCcPuOk', 'kOgPcyCcPpOk', 'kOOOOOOOOOOk', 'kOOOOOOOOOOk', 'kkkkkkkkkkkk'],
  calendrier: ['kkkkkkkkk', 'kPPPPPPPk', 'kkkkkkkkk', 'kwwwwwwwk', 'kwkwkwkwk', 'kwwwwwwwk', 'kwkwPwkwk', 'kwwwwwwwk', 'kkkkkkkkk'],
  radio: ['..k.......k..', '.kkkkkkkkkkk.', 'kuuuuuuuuuuuk', 'kuKKKuCuKKKuk', 'kuKwKuCuKwKuk', 'kuKKKuuuKKKuk', 'kuuPuPuPuuuuk', 'kkkkkkkkkkkkk'],
  fauteuil: ['..kkkkkkk..', '.kPPPPPPPk.', '.kPpppppPk.', 'kkPpppppPkk', 'kPkPPPPPkPk', 'kPkpppppkPk', 'kPPPPPPPPPk', 'kkkkkkkkkkk', '.k.......k.'],
  neonTasse: ['..P..P...', '.P..P....', '..P..P...', 'CCCCCCC..', 'C.....CCC', 'C.....C.C', 'C.....CCC', '.C...C...', '..CCC....'],
});
// deuxième fournée : objets liés au minuteur et à la journée, et motifs des nouvelles chambres
Object.assign(SPR, {
  sablier: ['kkkkkkkkk', 'kOOOOOOOk', '.kbbbbbk.', '.kbbbbbk.', '.kbbbbbk.', '..kbbbk..', '...kbk...', '..kbbbk..', '.kbbbbbk.', '.kbbbbbk.', '.kbbbbbk.', 'kOOOOOOOk', 'kkkkkkkkk'],
  moka: ['....kk....', '..kkLLkk..', '.kLLLLLLk.', 'kkLlLLLLkkk', '.kLlLLLLk.k', '.kLLLLLLk.k', '..kkkkkk..k', '.kVVVVVVkkk', 'kVvVVVVVVk.', 'kVVVVVVVVk.', 'kkkkkkkkkk.'],
  nuageLampe: ['....kkkk......', '..kkwwwwkkk...', '.kwwwwwwwwwkk.', 'kwwwwwwwwwwwwk', 'kwwwwwwwwwwwwk', '.kllllllllllk.', '..kkkkkkkkkk..'],
  ardoise: ['k'.repeat(22), 'k' + 'O'.repeat(20) + 'k', ...Array(8).fill('kO' + 'u'.repeat(18) + 'Ok'), 'kOOOOwwOOOOOOOOOOPPOOk', 'k'.repeat(22)],
  chevalet: ['.....kk.....', 'kkkkkkkkkkkk', ...Array(7).fill('kwwwwwwwwwwk'), 'kkkkkkkkkkkk', 'kOOOOOOOOOOk', 'kkkkkkkkkkkk', '..kOk..kOk..', '..kOk..kOk..',
    '.kOk....kOk.', '.kOk....kOk.', '.kOk....kOk.', 'kOk......kOk', 'kOk......kOk', 'kk........kk'],
  lampadaire: ['..kkkkk..', '.kprrppk.', '.kprpppk.', 'kpppppppk', 'kppppPppk', 'kyyyyyyyk', 'kkkkkkkkk', ...Array(14).fill('...kLk...'), '..kkkkk..', '.kLLLLLk.', 'kkkkkkkkk'],
  torche: ['..p..', '.pop.', '.oyo.', 'poyop', '.oyo.', 'kkkkk', 'kOOOk', '.kOk.', '.kOk.', '..k..'],
  neonSucette: ['..PPPP..', '.P....P.', 'P..PP..P', 'P.P..P.P', 'P.P.PP.P', 'P..P...P', '.P....P.', '..PPPP..', '....C...', '....C...', '....C...', '....C...'],
});
// Halloween, cinéma, plante de série et aquarium
Object.assign(SPR, {
  chauveSouris: ['v.......v', 'vv.v.v.vv', 'vvvvvvvvv', '.v.vvv.v.', '....v....'],
  toile: ['vwwwvwwwv', '.v..v..v.', '.wvwvwvw.', '..v.v.v..', '..wvvvw..', '...vvv...', '....v....'],
  araignee: ['...k...', '...k...', '...k...', 'k.kKk.k', '.kKKKk.', 'k.kKk.k'],
  chaudron: ['.kkkkkkkkkk.', 'kGGGGGGGGGGk', '.kKKKKKKKKk.', 'kKKKKKKKKKKk', 'kKuKKKKKKKKk', 'kKuKKKKKKKKk', '.kKKKKKKKKk.', '..kkkkkkkk..', '..k......k..'],
  percolateur: ['.kkkkkkkk.', 'krpppppppk', 'kppppppCpk', 'kppppppppk', 'kkkkkkkkkk', 'kpKKlKKKpk', 'kpKKKKKKpk', 'kpKwOwKKpk', 'kpKwwwwKpk', 'kpKwwwKKpk', 'kllllllllk', '.kkkkkkkk.'],
  projecteur: ['.kk..kk...', 'kOOkkOOk..', '.kk..kk...', 'kkkkkkkkk.', 'kuuuuuuukk', 'kuPuuuuukC', 'kuuuuuuukk', 'kkkkkkkkk.'],
  // lampe de banquier sur deux gros livres (chambre Bibliothèque) : g, G, h sont repeints en vert (PXANIM.lampeBanquier)
  lampeBanquier: ['....kkkkkkkkkk....', '...khhgggggggGk...', '..khggggggggggGk..', '..kGGGGGGGGGGGGk..', '..kOOOOOOOOOOOOk..', '...kkkkywwykkkk...',
    '.......kOok.k.....', '.......kOok.k.....', '.......kOok.y.....', '.......kOok.......', '.....kkkkkkkk.....', '....kyooooooOk....',
    '..kkkkkkkkkkkkkk..', '..kPPPPPPPPPPPPk..', '..kPPyyyyyyyyPPk..', '..kPPPPPPPPPPPPk..', '.kkkkkkkkkkkkkkkk.', '.kCCCCCCCCCCCCCCk.', '.kCCbCCCCCCCCbCCk.', '.kCCCCCCCCCCCCCCk.', '.kkkkkkkkkkkkkkkk.'],
  pot: ['kkkkkkkkk', 'kvvvvvvvk', 'kLLLLLLLk', '.kvvvvvk.', '.kvvvvvk.', '..kkkkk..'],
  planteSerie: ['....P....', '...PyP...', '....P....', '..g.G....', '..ggG.g..', '....Ggg..', '..g.G....', '..ggG....', '....G....',
    'kkkkkkkkk', 'kvvvvvvvk', 'kLLLLLLLk', '.kvvvvvk.', '.kvvvvvk.', '..kkkkk..'],
  aquariumSol: ['kkkkkkkkkkkkkkkkkkkk', 'kbbbbbbbbbbbbbbbbbbk', 'kccccccccccccccccbck', 'kcccccccccccccccccck', 'kcPPPcccccccccccccck', 'kccccccccccooocccbck', 'kcccccccccccccccgcck',
    'kccgcccccccccccgccck', 'kcggcccccccccccgccck', 'kyyyyyyyyyyyyyyyyyyk', 'kkkkkkkkkkkkkkkkkkkk', '.kuk............kuk.'],
});
// Nouvel an, examens, décos de suivi (pièces, succès, examens, bougie)
Object.assign(SPR, {
  bocalPieces: ['..kkkkk..', '..kvvvk..', '.kkkkkkk.', 'kb.....bk', 'kb.....bk', 'kb..o..bk', 'kb.oOo.bk', 'kbooOoobk', 'kbOooOobk', 'kbooooObk', '.kkkkkkk.'],
  trophees: ['yoo.lww.sOO', 'ooo.lll.OOO', '.o...l...O.', 'kkk.kkk.kkk', 'vvvvvvvvvvv', '.k.......k.'],
  tableauExamens: ['kkkkkkkkkk', 'kwwwwwwwwk', 'kwRRwwccwk', 'kwRRwwccwk', 'kwwwwwwwwk', 'kwoowwwwwk', 'kwoowwwwwk', 'kkkkkkkkkk'],
  bougie: ['..y..', '.yoy.', '..o..', '..k..', '.wwl.', '.wwl.', '.wwl.', '.wwl.', 'ooooo', 'OOOOO'],
  piece: ['...oooo...', '.oyyyyyoO.', '.yywwyooO.', 'oywyooOooO', 'oyyoyyOooO', 'oyyoyyOooO', 'oyooOOOooO', '.oyooooOO.', '.OoooooOO.', '...OOOO...'], // pièce d'or : pluie de pièces
  etoileFete: ['..o..', '.ooo.', 'ooyoo', '.ooo.', '.o.o.'],
  confetti: ['PP', 'P.'],
  feuArtifice: ['P..o..C', '.P.o.C.', '..PoC..', 'oooyooo', '..CoP..', '.C.o.P.', 'C..o..P'],
  chapeauFete: ['.....y.....', '....yoy....', '....PPk....', '...PcPPk...', '...PPPck...', '..PcPPPPk..', '..PPPcPPk..', '.PPPPPPcPk.', '.ooooooooo.'],
  pileLivres: ['..kkkkkkkk..', '..kPPPPPPk..', '..kwwwwwwk..', '.kkkkkkkkkk.', '.kCCCCCCCCk.', '.kwwwwwwwwk.', 'kkkkkkkkkkk.', 'koooooooook.', 'kwwwwwwwwwk.', '.kkkkkkkkkkk', '.kgggggggggk', '.kkkkkkkkkkk'],
  tableauRevision: ['kkkkkkkkkkkkkk', 'kwwwwwwwwwwwwk', 'kwCwCCwPwwwwwk', 'kwwwwwwwwwwwwk', 'kwkkwkwkkkwwwk', 'kwwwwwwwwwwwwk', 'kwPPwwCwCCCwwk', 'kwwwwwwwwwwwwk', 'kkkkkkkkkkkkkk', '.k..........k.'],
});
SPR.bocalVide = SPR.bocalPieces.map(r => r.replace(/[oO]/g, '.'));
Object.assign(SPR, { // saisons Pâques, Rentrée, Fête de la musique, Carnaval ; cabine ; enseigne
  oeufPaques: ['..kk..', '.kppk.', 'kwwwwk', 'kppppk', 'kCwCwk', 'kppppk', '.kkkk.'],
  panierOeufs: ['...kkkkkk...', '..k......k..', '.k..kk.kk.k.', '.kkkppkggkk.', 'kOOOOOOOOOOk', 'kOyOyOyOyOOk', '.kOOOOOOOOk.', '.kOyOyOyOyk.', '..kkkkkkkk..'],
  crayon: ['kkk', 'krk', 'kPk', 'kPk', 'kPk', 'kPk', 'kPk', 'kyk', '.y.', '.k.'],
  cartable: ['....kkkk....', '...k....k...', '.kkkkkkkkkk.', 'kPPPPPPPPPPk', 'kPrrrrrrrrPk', 'kkkkkoOkkkkk', 'kPPPPPPPPPPk', 'kPPPPPPPPPPk', 'kPPPPPPPPPPk', 'kPrPPPPPPrPk', '.kkkkkkkkkk.'],
  noteMus: ['.PPP', '.P.P', '.P..', 'PP..', 'PP..'],
  enceinte: ['kkkkkkkk', 'kVVVVVVk', 'kVVkkVVk', 'kVkbbkVk', 'kVVkkVVk', 'kVVVVVVk', 'kVkkkkVk', 'kkVVVVkk', 'kkVCCVkk', 'kkVVVVkk', 'kVkkkkVk', 'kkkkkkkk'],
  guitare: ['..kk...', '..kk...', '..ok...', '..ok...', '..ok...', '..ok...', '..ok...', '.kOOk..', 'kOOOOk.', 'kOkkOk.', '.kOOk..', 'kOOOOOk', 'kOOkOOk', 'kOOOOOk', '.kOOOk.', '..kkk..'],
  masque: ['kkk......kkk', 'kPPkkkkkkPPk', 'kPkkPPPPkkPk', 'kPkKkPPkKkPk', '.kPkkPPkkPk.', '..kPPkkPPk..', '...kk..kk...'],
  losange: ['..k..', '.kPk.', 'kPPPk', 'kPPPk', '.kPk.', '..k..'],
  hublot: ['...kkkk...', '.kkooookk.', '.kobbbbok.', 'kobwbbbbok', 'kobbbbbbok', 'kobbbbbbok', 'kobbbbbcok', '.kobbbcok.', '.kkooookk.', '...kkkk...'],
  valise: ['....kkkkk....', '....k...k....', 'kkkkkkkkkkkkk', 'krropppppoppk', 'krpopppppoppk', 'kppoppyppopPk', 'kppopppppoPPk', 'kkkkkkkkkkkkk'], // wagon-lit
  liseuse: ['.kkkkk.', '..kok..', '...k...', '...k...', '..kkk..', '.kPPPk.', 'kPPpPPk', 'kkkkkkk', '..yyy..'],
  neonNom: ['CCCCCCCCCCC', 'C.........C', 'C.P.P.PPP.C', 'C.PPP..P..C', 'C.P.P.PPP.C', 'C.........C', 'CCCCCCCCCCC'],
});
Object.assign(SPR, { // déco vivante, Poisson d'avril, Chandeleur
  grue: ['P...P', 'PP.PP', '.PPP.', '..P..'],
  carte: ['kkkkkkkkkkkkkkkkkkkkkk', 'kbbbbbbbbbbbbbbbbbbbbk', 'kbbhhhbbbbbbbhhhhbbbbk', 'kbhhhhhbbbbbhhhhhhhbbk', 'kbhhhhbbbbbbbhhhhhhhbk', 'kbbhhbbbbbbbbhhhbhhbbk', 'kbbbhhbbbbbbbbhhbbbbbk',
    'kbbbbhhbbbbbbbhbbbhhbk', 'kbbbbhhhbbbbbbbbbhhhbk', 'kbbbbbhbbbbbbbbbbbhbbk', 'kbbbbbhbbbbhhbbbbbbbbk', 'kbbbbbbbbbbbbbbbbbbbbk', 'kkkkkkkkkkkkkkkkkkkkkk'],
  polaroid: ['..o...', 'kkkkkk', 'kwwwwk', 'kwPPwk', 'kwkkwk', 'kwPPwk', 'kwwwwk', 'kwwwwk', 'kkkkkk'],
  coucou: ['.....k.....', '....kOk....', '...kOOOk...', '..kOOOOOk..', '.kOOOOOOOk.', 'kkkkkkkkkkk', '.kyyyyyyyk.', '.kyykkkyyk.', '.kyykKkyyk.', '.kyyyyyyyk.',
    '.kywwwwwyk.', '.kywwkwwyk.', '.kywwkkwyk.', '.kywwwwwyk.', '.kyyyyyyyk.', '.kkkkkkkkk.'],
  ventilo: ['...kkkkk...', '..kbbbbbk..', '.kb..P..bk.', 'kb...P...bk', 'kb...P...bk', 'kb...w...bk', 'kb.PP.PP.bk', 'kbPP...PPbk', '.kb.....bk.', '..kbbbbbk..', '...kkkkk...', '.....k.....', '.....k.....', '.....k.....', '...kkkkk...', '..kVVVVVk..', '..kkkkkkk..'],
  terrarium: ['....kkk....', '...kbbbk...', '..kb...bk..', '.kb..g..bk.', '.kb.gGg.bk.', 'kb.g.G.g.bk', 'kb..gGg..bk', 'kbg..G..gbk', 'kOOOOOOOOOk', 'kOyOOyOOyOk', '.kkkkkkkkk.'],
  neonCactus: ['...CC....', '...CC.C..', 'C..CC.C..', 'C..CC.C..', 'C..CCCC..', 'CCCCC....', '...CC....', '.PPPPPP..', '..P..P...', '..PPPP...'],
  bacVinyles: ['.kkkkkkkkkkkkk', '.kPPkCCkookggk', '.kPwkCwkowkgwk', 'kkkkkkkkkkkkkk', 'kOOOOOOOOOOOOk', 'kOyyyyyyyyyyOk', 'kOOOOOOOOOOOOk', 'kOyyyyyyyyyyOk', 'kkkkkkkkkkkkkk'],
  fusee: ['..P..', '.PwP.', '.www.', '.wCw.', '.www.', '.www.', '.wPw.', 'PwwwP', 'P.k.P'],
  machineEcrire: ['...wwwwww...', '...wllllw...', '...wwwwww...', '.kkkkkkkkkk.', 'kVVVVVVVVVVk', 'kVkkkkkkkkVk', 'kVwkwkwkwkVk', 'kVkwkwkwkwVk', 'kVVVVVVVVVVk', 'kkkkkkkkkkkk'],
  hamster: ['....kkkkk....', '..kk.....kk..', '.k.........k.', '.k.........k.', 'k...........k', 'k.....k.....k', 'k...........k', 'k...ookw....k', '.k.ooooow..k.', '.k..s..s...k.', '..kk.....kk..', '..k.kkkkk.k..', '.kk.......kk.', 'kkkkkkkkkkkkk'],
  attrapeReves: ['....k....', '..kkkkk..', '.k.l.l.k.', 'k.l.P.l.k', 'k..lPl..k', 'k.l.P.l.k', '.k.l.l.k.', '..kkkkk..', '.k..k..k.', '.P..y..C.', '.l..l..l.', 'll.ll.ll.', 'll.ll.ll.', '.l..l..l.'],
  cible: Array.from({ length: 13 }, (_, y) => Array.from({ length: 13 }, (_, x) => { const d = Math.hypot(x - 6, y - 6); return d > 6.5 ? '.' : d > 5.6 ? 'k' : d < 1.2 ? 'o' : 'Pw'[Math.floor(d / 1.5) % 2]; }).join('')), // anneaux
  panierChat: ['................', '................', '..k.k...........', '.kLkLk..kkkkk...', '.kLLLLkkLLLLLk..', 'kLkLkLLLLLLLLLk.', 'kLLsLLLLLLvLLLLk', '.kkLLLLLLLLvvvvk',
    'kkkkkkkkkkkkkkkk', 'koOoOoOoOoOoOoOk', 'kOoOoOoOoOoOoOok', '.koOoOoOoOoOoOk.', '..kkkkkkkkkkkk..'],
  boiteMusique: ['...........', '...........', '...........', 'kkkkkkkkkkk', 'krrrrsrrrrk', 'krbbbPbbbrk', 'krbbwwwbbrk', 'krrrrsrrrrk', 'kkkkkokkkkk', 'kPPPPPPPPPk', 'kPoooooooPk', 'kPPPPPPPPPk', 'kPPPPoPPPPk', 'kkkkkkkkkkk'],
  shishi: ['..............', '..............', 'gggggG........', '.....c........', '..............', '....gG........', '.....ggG......', '.......ggGg...', '........v.ggG.', 'LLLLLLLLvLLLLL'],
  bulles: ['..........', '..kkkkkk..', '.kcccccck.', '.kcCCCCck.', '.kcCwwCck.', '.kcCCCCck.', '.kcccccck.', 'kkkkkkkkkk', 'kPPPPPPPPk', 'kPpPPPPpPk', 'kkkkkkkkkk'],
  radiateur: ['.kkkkkkkkkkkkkk.', 'kvkvkvkvkvkvkvkk', 'kVkVkVkVkVkVkVkk', 'kVkVkVkVkVkVkVkk', 'kVkVkVkVkVkVkVkk', 'kVkVkVkVkVkVkVkk', 'kVkVkVkVkVkVkVkk', 'kVkVkVkVkVkVkVkk', 'kvkvkvkvkvkvkvkk', '.kkkkkkkkkkkkkk.', '.k............k.'],
  robot: ['....y.....', '....k.....', '.kkkkkkkk.', 'kVVVVVVVVk', 'kVccVVccVk', 'kVccVVccVk', 'kVVVVVVVVk', 'kVVkkkkVVk', '.kkkkkkkk.', '..kPPPPk..', '.kkPppPkk.', '..kPPPPk..', '..kk..kk..'],
  popcorn: ['..kkkkkkkk..', '.kPpPpPpPpk.', 'kPPPPPPPPPPk', 'kkkkkkkkkkkk', 'kcccccccccck', 'kcccccccccck', 'kcccccccccck', 'kcwwcccccwck', 'kwwwwcwwwwwk', 'kkkkkkkkkkkk', '.kPPPPPPPPk.', '.kPpppppPPk.', '.kPPPPPPPPk.', '.kkkkkkkkkk.', '.k........k.', 'kk........kk'],
  boulier: ['kkkkkkkkkkkkkkk', 'k.............k', 'k.............k', 'k.............k', 'k.............k', 'k.............k', 'k.............k', 'k.............k', 'k.............k', 'kkkkkkkkkkkkkkk', '.k...........k.'],
  fourmiliere: ['kkkkkkkkkkkkkk', 'k............k', 'k............k', 'k............k', 'k............k', 'k............k', 'k............k', 'k............k', 'k............k', 'k............k', 'k............k', 'k............k', 'k............k', 'kkkkkkkkkkkkkk', '.kOOOOOOOOOOk.'],
  lustre: ['.......k.......', '.......k.......', '......kyk......', '.y...kyyyk...y.', '.w...kyyyk...w.', 'kOk..kyyyk..kOk', 'kOkkkkyyykkkkOk', '.kkyyyyyyyyykk.', '...kkkkkkkkk...', '.c..c..c..c..c.', '.c..c..c..c..c.', '....c.....c....'],
  piano: ['kkkkkkkkkkkkkkkkkk', 'kPPPPPPPPPPPPPPPPk', 'kPPPPkwwwwwwkPPPPk', 'kPPPPkwkwwkwkPPPPk', 'kPPPPkkkkkkkkPPPPk', 'kPPPPPPPPPPPPPPPPk', 'kkkkkkkkkkkkkkkkkk', 'kwkwkwwkwkwkwwkwkk', 'kwkwkwwkwkwkwwkwkk', 'kwwwwwwwwwwwwwwwwk', 'kkkkkkkkkkkkkkkkkk', 'kPPPPPPPPPPPPPPPPk', 'kPPPPPPPPPPPPPPPPk', 'kPk............kPk', 'kkk............kkk'],
  microscope: ['...kk.....', '..kVVk....', '..kVVk....', '...kVk....', '...kVkkk..', '....kVVk..', '...kkkVk..', '.kkkkkkVk.', '.kcccck.k.', '.kkkkkk.k.', '....kkkk..', '..kkkkkkk.', '.kVVVVVVVk', '.kkkkkkkkk'],
  coudre: ['....kkkkkkkk....', '...kPPPPPPPPk...', '..kPPkkkkkkPPk..', '..kPk......kPk..', '..kPk......kPk..', '..kPk......kPk..', 'kkkPkkkkkkkkPkkk', 'kwwwwwwwwwwwwwwk', 'kkkkkkkkkkkkkkkk'],
  echecs: ['..............', '..kk......kk..', '..kk......kk..', '.kkkk....kwwk.', '..............', 'kkkkkkkkkkkkkk', 'kwwPPwwPPwwPPk', 'kPPwwPPwwPPwwk', 'kwwPPwwPPwwPPk', 'kPPwwPPwwPPwwk', 'kkkkkkkkkkkkkk'],
  prisme: ['...k...', '..kck..', '.kcwck.', '.kccck.', 'kcccCck', 'kkkkkkk'],
  horlogePalettes: ['kkkkkkkkkkkkkkkkkkkkkkk', 'kLLLLLLLLLLLLLLLLLLLLLk', 'kLuuuuuuuuuLuuuuuuuuuLk', 'kLuuwuuwwwuLuwwwuwwwuLk', 'kLuwwuuwuwukuuuwuwuuuLk', 'kLLKwKKwKwLLLwwwKwwwLLk',
    'kLKKwKKwKwKkKwKKKKKwKLk', 'kLKwwwKwwwKLKwwwKwwwKLk', 'kLKKKKKKKKKLKKKKKKKKKLk', 'kLLLLLLLLLLLLLLLLLLLLLk', 'kkkkkkkkkkkkkkkkkkkkkkk', '..kk...............kk..'], // 10:25
  distributeur: ['.....kkk.....', '....kPPPk....', '....kkkkk....', '...kbwbbbk...', '..kCwoogCCk..', '.kowoopggopk.', '.kppgCCpgpok.', '.kpgpppoCopk.', '.koggCCoCpCk.', '.kCopCpggpok.', '..kgpogopok..', '...kgpopgk...',
    '...kkkkkkk...', '..kPPPPPPPk..', '..kkkkkkkkk..', '.krPPPPPPPPk.', '.krPPkkkPPPk.', '.krPkLlLkPPk.', '.krPPkkkPPPk.', '.krPkKKKkPPk.', '.krPkKKKkPPk.', '.kkkkkkkkkkk.', '..kk.....kk..'], // bonbons : C o g p (seulement dans le globe)
  tortue: ['...kkkkkk.....', '..khgGgGgk....', '.khgGgGgGgk...', '.kgGgGgGgGk.yy', 'kGGGGGGGGGGyKy', '.kkkkkkkkkk.oo', '..oo....oo....'], // tête : colonnes 11 à 13
  matriochka: ['...kkkkk...', '..koooook..', '.koosssook.', '.kosksksok.', '.kopsRspok.', '.koosssook.', '..koooook..', '.kPPoooPPk.', 'kPPwwwwwPPk', 'kPPwwpwwPPk', 'kPPwpypwPPk', 'kPPwwpwwPPk', '.kPPwwwPPk.', '..kkkkkkk..'], // la plus grande ; les autres : MATRIOCHKAS
  petitTrain: ['........kkkkk.kkk.', '........kCCCk.kCk.', '.kkkkk...kbk..kCk.', 'kCCCCCk..kbkkkkkkk', 'kbCbCbk..kPPoPPPPy', 'kCCCCCk..kPPoPPPPk', 'kkkkkkk.kkkkkkkkkk', '.PP.PP...CC...CC..', 'LLLLLLLLLLLLLLLLLL'], // le wagon (colonnes 0 à 6) et la locomotive (8 à 17), tournés vers la droite ; dernière ligne : les rails de l'icône
  barometre: Array.from({ length: 21 }, (_, y) => Array.from({ length: 21 }, (_, x) => { // cadran en bois : nuage (pluie) à gauche, soleil (beau temps) à droite, graduations du cyan à l'ambre ; K = aiguille de l'icône
    const d = Math.hypot(x - 10, y - 10), on = (a, r) => Math.round(10 + r * Math.cos(a)) === x && Math.round(10 + r * Math.sin(a)) === y;
    const cloud = ['.vv.', 'vvvv', '.C.C'][y - 12]?.[x - 4], sun = ['..O..', '.ooo.', 'OoooO', '.ooo.', '..O..'][y - 11]?.[x - 12], tick = [...Array(9)].findIndex((_, i) => on(Math.PI * (1 + i / 8), 6));
    return d > 10.2 ? '.' : d > 9.3 ? 'k' : d > 7.7 ? (x + y < 16 ? 'o' : 'O') : d > 6.9 ? 'k' : d < .5 ? 'o' : [1, 2, 3, 4, 5].some(r => on(Math.PI * 1.7, r)) ? 'K'
      : cloud > '.' ? cloud : sun > '.' ? sun : tick >= 0 ? 'CCCLLLooo'[tick] : 'w';
  }).join('')),
  oiseauBuveur: ['.........kkk......', '........kkkkk.....', '.........ppp......', '......oopkppp.....', '.........ppp......', '..........b.......', '..........b.......', '..........b.......', '..........b.......',
    'L.....L.vvbvv.....', 'L.....L.v.b.v.....', 'LcccccL.v.P.v.....', 'LcccccL.vPPPv.....', 'LcccccLvPwPPPv....', 'LcccccLvPPPPPv....', 'LcccccLv.PPP.v....', 'LLLLLLLvv....vv...'],
  cubeCasseTete: Array.from({ length: 16 }, (_, y) => Array.from({ length: 16 }, (_, x) => { const c = cubeAt(x, y); return !c ? '.' : c.line ? 'k' : (c.a + c.b * 2 + c.fi) % 4 === 0 && !(c.a === 1 && c.b === 1) ? 'oLg'[c.fi] : 'wPC'[c.fi]; }).join('')), // mélangé (icône)
  lampeSel: ['....kk....', '..kkyrk...', '.kyyrrrk..', '.kyrryrrkk', 'kyrrryrrrk', 'kyrrrryrrk', 'krrrrrryk.', 'kyrrrrrrrk', 'krrrrrrrrk', '.krrrrrrk.', 'kkkkkkkkkk', 'kOOOOOOOOk', 'kOoOOOOoOk', 'kkkkkkkkkk'],
  chateauCartes: Array.from({ length: 16 }, (_, y) => Array.from({ length: 24 }, (_, x) => { // 4 étages de cartes en A (4, 3, 2, 1), une carte à plat entre deux étages ; dos rayés p/c
    const st = (15 - y) >> 2, w = (15 - y) % 4, n = 4 - st, u = x - 3 * st;
    if (u < 0 || u >= 6 * n) return '.';
    if (w === 3) return st < 3 && u >= 1 && u <= 6 * n - 2 ? 'k' : '.';
    const r = 2 - w, i = u % 6, out = i === 2 - r || i === 3 + r;
    return i === 2 - r || i === 3 - r || i === 2 + r || i === 3 + r ? ((r + (out ? 0 : 1)) % 2 ? 'p' : 'c') : '.';
  }).join('')),
  diffuseur: ['...kKk...', '..kwwlk..', '.kwwwwlk.', '.kwwwwlk.', 'kwwwwwwlk', 'kwwyyywlk', 'kwyyyyylk', 'kwwyyywlk', '.kwwwwlk.', 'kOOOOOOOk', 'kkkkkkkkk'],
  marionnette: ['.......O.......', '...OOOOOOOOO...', '...v...O...v...', '...v...v...v...', '...v..PPP..v...', '...v..ooo..v...', '...v.okoko.v...', '...v.pooop.v...', '...v.OCCCO.v...', '...vO.PPP.Ov...', '...o..PoP..o...', '......PPP......', '......O.O......', '......O.O......', '......O.O......', '.....kk.kk.....'],
  toupie: ['....k....', '...kPk...', '.kkPPPkk.', 'kPPpPPpPk', 'kpppppppk', '.kPPPPPk.', '..kpppk..', '...kPk...', '....k....'],
  newton: ['...............', '.kkkkkkkkkkkkk.', '.k.v.v.v.v.v.k.', '.k.v.v.v.v.v.k.', '.k.v.v.v.v.v.k.', '.k.v.v.v.v.v.k.', '.k.v.v.v.v.v.k.', '.k.wLwLwLwLwLk.', '.k.LLLLLLLLLLk.', '.k...........k.', 'kkkkkkkkkkkkkkk'],
  cage: ['.....k.....', '.....o.....', '...ooooo...', '..oo.o.oo..', '.o.o.o.o.o.', '.o.o.o.o.o.', '.o.o.o.o.o.', '.o.o.o.o.o.', '.o.o.o.o.o.', '.o.o.o.o.o.', '.o.o.o.o.o.', '.o.o.o.o.o.', '.o.o.o.o.o.', 'ooooooooooo', 'kkkkkkkkkkk', '.k.......k.'],
  plasma: ['...kkkkk....', '..kKKKKKk...', '.kKKKKKKKk..', 'kKKKKwKKKKk.', 'kKKKwwwKKKk.', 'kKKKKwKKKKk.', '.kKKKKKKKk..', '..kKKKKKk...', '...kkkkk....', '...kuuuk....', '..kuuuuuk...', '.kkkkkkkkk..'],
  aspirateur: ['..lllll..', '.lLLcLLl.', 'LLLLLLLLL', 'kkkkkkkkk'],
  metronome: ['....k....', '...kVk...', '...kVk...', '..kVVVk..', '..kVVVk..', '..kVVVk..', '.kVVVVVk.', '.kVVVVVk.', '.kVVVVVk.', 'kVVVVVVVk', 'kOOOOOOOk', 'kkkkkkkkk'],
  bouilloire: ['....kk.....', '...kkkk....', '..kCCCCk...', '.kCbCCCCk.k', '.kCbCCCCkkk', '.kCCCCCCkk.', '.kCCCCCCk..', '..kkkkkk...'],
  consoleTv: ['..k.......k...', '...k.....k....', '....k...k.....', '.kkkkkkkkkkkk.', 'kVVVVVVVVVVVVk', 'kVkkkkkkkkkVVk', 'kVkKKKKKKKkVLk', 'kVkKKKKKKKkVVk',
    'kVkKKKKKKKkVLk', 'kVkKKKKKKKkVVk', 'kVkkkkkkkkkVVk', 'kVVVVVVVVVVVVk', '.kkkkkkkkkkkk.', '.kk........kk.'],
  carillon: ['...k...', 'VVVVVVV', 'C.C.C.C', 'C.C.C.C', 'C.C.C.C', 'C.CLC.C', '..CLC..', '...P...'],
  champignon: ['...kkkk...', '.kkPPPPkk.', 'kPPwPPwPPk', 'kPwwPPPPPk', 'kPPPPwPPPk', '.kkkkkkkk.', '...klwk...', '...kllk...', '...kllk...', '..kkkkkk..'],
  carnivoreBouche: ['.....GG..', '.w.wGggG.', 'GGGGgggG.', 'RRRRRggG.', 'GGGGgggG.', '.w.wGggG.', '.....GG..'],
  carnivoreFermee: ['.........', '.....GG..', '.GGGGggG.', 'GgwgwggG.', '.GGGGggG.', '.....GG..', '.........'],
  carnivoreTige: ['.....gG..', '....G....', '.gG.G....', '..GGG.Gg.', '.kkkkkkk.', '.kOOOOOk.', '..kkkkk..'],
  boite: ['..kkkkkkkk..', '.kPPPPPPPPk.', 'kPPPPPPPPPPk', 'kPrrrrrrrrPk', 'kPkkkkkkkkPk', 'kPPPPPPPPPPk', 'kPPPPPPPPPPk', 'kPPPPPPPPPPk', 'kPPPPPPPPPPk', '.kkkkkkkkkk.',
    '....kVVk....', '....kVVk....', '....kVVk....', '...kkkkkk...'],
  maneki: ['.k....k.', 'kpk..kpk', 'kwwkkwwk', 'kwwwwwwk', 'kwkwwkwk', 'kwwwrwwk', '.kkkkkk.', 'kwwPPwwk', 'kwwwowwk', 'kwwwwwwk', 'kwwwwwwk', '.kkkkkk.'],
  poissonPapier: ['..kkkk.k.', '.kCCCCkCk', 'kCkCCCCCk', '.kCCCCkCk', '..kkkk.k.'],
  crepes: ['....RR....', '.kkkkkkkk.', 'kyyyyyyyyk', 'kOOOOOOOOk', 'kyyyyyyyyk', 'kOOOOOOOOk', '.kkkkkkkk.', 'kwwwwwwwwk', '.kkkkkkkk.'],
  poele: ['.kkkkkk.......', 'kKKKKKKk......', 'kKyyyyKkkkkkkk', 'kKKKKKKkOOOOOk', '.kkkkkk.kkkkkk'],
  coussins: (() => { // trois coussins, celui du milieu posé sur les deux autres
    const g = Array.from({ length: 8 }, () => Array(19).fill('.'));
    const put = (x0, y0, c, h) => ['.kkkkk.', `k${c.repeat(5)}k`, `k${h}${c.repeat(4)}k`, `k${c.repeat(5)}k`, `k${c.repeat(5)}k`, '.kkkkk.']
      .forEach((r, j) => [...r].forEach((ch, i) => ch !== '.' && (g[y0 + j][x0 + i] = ch)));
    put(0, 2, 'P', 'r'); put(12, 2, 'C', 'b'); put(6, 0, 'o', 'y');
    return g.map(r => r.join(''));
  })(),
});
SPR.carnivore = [...SPR.carnivoreBouche, ...SPR.carnivoreTige];
SPR.nuageOrage =SPR.nuage.map(r => r.replace(/w/g, 'u').replace(/l/g, 'K'));
// éclosion : l = coquille, L = son bord, y = taches (recolorés par EGGS[…].px), puis fissure en zigzag et les deux moitiés
SPR.oeuf = ['.....LLLL.....', '....LllllL....', '...LlwllllL...', '..LlwllllllL..', '..LlwlllyylL..', '.LlwlllllyllL.', '.LllllllllllL.', '.LllllllllllL.', 'LlllllllllllLL', 'LllyylllllllLL', 'LlllylllllllLL', 'LllllllllyylLL', 'LllllllllylLLL', '.LlllllllllLL.', '.LllllyyllLLL.', '..LllllylLLL..', '...LllLLLLL...', '....LLLLLL....'];
const zig = x => 8 + [0, 1, 2, 1][x % 4], eggPart = f => SPR.oeuf.map((r, y) => r.replace(/./g, (c, x) => c === '.' ? '.' : f(x, y, c)));
SPR.fente1 = eggPart((x, y) => y === zig(x) && x < 8 ? 'k' : '.');
SPR.fente2 = eggPart((x, y) => y === zig(x) ? 'k' : '.');
SPR.coqHaut = eggPart((x, y, c) => y < zig(x) ? c : '.');
SPR.coqBas = eggPart((x, y, c) => y > zig(x) ? c : '.');
const pxCache = {};
function pix(name, k = 3, swap = '') { // swap = 'ab' : la couleur a devient b (ex. fanions, chaussettes) ; 'abcd' : a→b et c→d
  const key = `${name}|${k}|${swap}`;
  if (pxCache[key]) return pxCache[key];
  const sw = Object.fromEntries((swap.match(/../g) || []).map(p => [...p]));
  const rows = SPR[name].map(r => r.replace(/./g, c => sw[c] ?? c));
  const w = Math.max(...rows.map(r => r.length)), h = rows.length;
  let rects = '';
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length;) {
      let n = 1; while (row[x + n] === row[x]) n++;
      if (PXC[row[x]]) rects += `<rect x="${x}" y="${y}" width="${n}" height="1" fill="${PXC[row[x]]}"/>`;
      x += n;
    }
  });
  return pxCache[key] = `<svg class="px" style="width:${w * k / 16}em;height:${h * k / 16}em" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
}
const thumb = name => { const r = SPR[name]; return pix(name, Math.max(1, Math.floor(48 / Math.max(r.length, ...r.map(x => x.length))))); };
// lit = source de lumière : un halo s'allume la nuit (CSS .lit ; lantern / fish = autre couleur)
const lit = (html, cls = '') => `<span class="lit ${cls}">${html}</span>`;
const sp = (name, style, k = 3, cls = '', swap = '') => `<span class="sd ${cls}" style="${style}">${pix(name, k, swap)}</span>`;
// posé sur le rebord de la fenêtre (--winL = marge entre le mur et la fenêtre, voir .room) ; em = taille d'un dessin
const SILL = 'top:calc(59% - 6px);transform:translateY(-100%)';
const sillL = (i = 0) => `left:calc(var(--winL) + ${2.5 + i * 2.2}em);${SILL}`, sillR = (i = 0) => `right:calc(var(--winL) + ${1 + i * 2.2}em);${SILL}`;

// ---------- Saisons : base (murs, sol, ce qui tombe) choisie avec le menu de la scène ----------
// '' = la chambre achetée, sans saison. Les murs et sols sont en CSS (.scene[data-saison=…]).
const garland = (name, k, swaps) => bunting('', Array.from({ length: 10 }, (_, i) => i === 4 || i === 5 ? '' : pix(name, k, swaps[i % swaps.length]))); // 10 motifs, trou au milieu pour la bulle
const desk = html => `<div class="d ledge desk">${html}</div>`; // posé sur la petite étagère de gauche (emplacement bureau)
const bunting = (cls, items) => `<div class="sd bunting ${cls}">${items.map((x, i) => `<i style="--i:${i}">${x}</i>`).join('')}</div>`;
const falling = (items, n) => Array.from({ length: n }, (_, i) =>
  `<span class="sd fall" style="left:${8 + i * 84 / n}%;animation-duration:${7 + i % 3 * 2}s;animation-delay:-${(i * 2.3).toFixed(1)}s">${items[i % items.length]}</span>`).join(''); // .sd ne capte pas les clics
const LIGHTS = ['#FF4FD8', '#4FE3FF', '#FFC46B', '#4FE3B0'];
const SEASONS = {
  '':        { name: 'Ma chambre', icon: '🛏️', base: '' },
  carnaval:  { name: 'Carnaval', icon: '🎭', base: falling([pix('confetti', 2), pix('losange', 1, 'PC'), pix('confetti', 2, 'Po')], 8) },
  chandeleur:{ name: 'Chandeleur', icon: '🥞', base: '' },
  printemps: { name: 'Printemps', icon: '🌸', base: falling([pix('petale'), pix('petale', 3, 'pw'), pix('petale')], 5) },
  avril:     { name: "Poisson d'avril", icon: '🐟', base: '' },
  paques:    { name: 'Pâques', icon: '🥚', base: '' }, // + 3 œufs cachés chaque jour (eggHunt)
  examens:   { name: 'Examens', icon: '📚', base: '' },
  musique:   { name: 'Fête de la musique', icon: '🎵', base: falling([pix('noteMus', 2), pix('noteMus', 2, 'PC')], 6) },
  ete:       { name: 'Été', icon: '☀️', base: '' },
  rentree:   { name: 'Rentrée', icon: '🎒', base: '' },
  automne:   { name: 'Automne', icon: '🍂', base: falling([pix('feuille', 2), pix('erable', 2), pix('feuille', 2, 'oR')], 6) },
  halloween: { name: 'Halloween', icon: '🎃', base: '' },
  hiver:     { name: 'Hiver', icon: '❄️', base: falling([pix('flocon', 2), pix('flocon', 2, 'CL'), pix('flocon')], 9) },
  nouvelAn:  { name: 'Nouvel an', icon: '🎆', base: falling([pix('confetti', 2), pix('confetti', 2, 'PC'), pix('confetti', 2, 'Po')], 8) },
  valentin:  { name: 'Saint-Valentin', icon: '💘', base: falling([pix('coeurMini', 2), pix('coeurMini', 2, 'Pp'), pix('coeurMini', 2, 'PR')], 7) },
};
const SEASON_KEYS = Object.keys(SEASONS);

// ---------- Objets et vues animés (canvas.pxa, redessinés 8 fois par seconde) ----------
// Chaque animation dessine une image complète à partir du numéro d'image f, de la nuit (n) et de l'état du jeu.
// pxa() pose le canvas (taille en em comme pix(), k = taille d'un pixel), PXA.sync() lance la boucle après un rendu ;
// elle s'arrête seule quand plus aucun canvas.pxa n'est affiché. Avec « réduire les animations », une seule image fixe.
let partyUntil = 0, checkedAt = 0; // fête après une session complète (boule disco), moment où « Je suis là » a été coché (calendrier)
let phaseAt = 0, coinAt = 0; // dernière fin de phase (coucou), dernières pièces gagnées (chat porte-bonheur)
const weekFrom = () => { const d = new Date(); d.setDate(d.getDate() - 6); return d.toLocaleDateString('sv'); }; // premier des 7 derniers jours
const mailWaiting = () => { const m = today().slice(0, 7); return S.mailRead !== m && monthStats(S.sessions, prevMonth(m)).n > 0; }; // lettre du bilan pas encore lue
let vueMode = ''; // pendant le dessin d'une vue : 'work' ou 'pause', tiré au hasard sans regarder le minuteur (voir PXA)
const studying = () => vueMode ? vueMode === 'work' : T.running && T.phase === 'work', onBreak = () => vueMode ? vueMode === 'pause' : T.running && T.phase !== 'work';
const NOTE = ['.PPP', '.P.P', '.P..', 'PP..', 'PP..'];
function pxCtx(cv) { // petites fonctions de dessin au pixel sur un canvas
  const c = cv.getContext('2d'), p = (x, y, col) => { if (col) { c.fillStyle = col; c.fillRect(Math.floor(x), Math.floor(y), 1, 1); } };
  return {
    c, p, clear: () => c.clearRect(0, 0, cv.width, cv.height),
    rect: (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.floor(x), Math.floor(y), w, h); },
    spr: (name, x, y, map = {}) => SPR[name].forEach((r, j) => [...r].forEach((ch, i) => ch !== '.' && p(x + i, y + j, map[ch] || PXC[ch]))),
    halo: (cx, cy, r, col) => { for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) { const d = Math.hypot(x - cx, y - cy); if (d <= r * .5 || (d <= r && (x + y) % 2 === 0)) p(x, y, col); } },
    ell: (cx, cy, r, col) => { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if ((x + .5 - cx) ** 2 + (y + .5 - cy) ** 2 <= r * r) p(x, y, col); },
    line: (x0, y0, x1, y1, col) => { const k = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= k; i++) p(Math.round(x0 + (x1 - x0) * i / k), Math.round(y0 + (y1 - y0) * i / k), col); },
  };
}
const cellsOf = (name, letters) => SPR[name].flatMap((r, y) => [...r].map((ch, x) => letters.includes(ch) ? [x, y] : null).filter(Boolean));
const DIGITS3 = '75557 26227 71747 71317 55711 74717 74757 71111 75757 75717'.split(' '); // chiffres 0 à 9 en 3 × 5 (une ligne = 3 bits, 4 = à gauche), horloge à palettes
console.assert(DIGITS3.length === 10 && new Set(DIGITS3).size === 10 && DIGITS3.every(d => /^[0-7]{5}$/.test(d)), 'chiffres de l\'horloge à palettes');
const BONBONS = cellsOf('distributeur', 'Cogp').sort((a, b) => b[1] - Math.abs(b[0] - 6) * .4 - (a[1] - Math.abs(a[0] - 6) * .4)); // distributeur : du fond du globe vers le haut, en tas
const note = (g, x, f, k) => { // note de musique qui monte en ondulant et pâlit en haut
  const t = (f + k * 6) % 12;
  NOTE.forEach((r, j) => [...r].forEach((ch, i) => ch !== '.' && g.p(x + i + Math.round(Math.sin((f + k * 3) * .5)), j - (t >> 1) + 2, t < 8 ? '#FF4FD8' : '#F4B5E8')));
};
// part de sable encore en haut du sablier : la phase en cours, ou chaque minute en chrono (0 = tout est tombé)
const sandOf = (left, total, elapsed, running) => total ? left / total : running ? 1 - elapsed % 60 / 60 : 0;
const auroreMont = x => Math.min(...[[10, 23], [33, 19], [57, 25], [82, 20]].map(([a, b]) => b + Math.abs(x - a) * .9)); // crêtes de la vue Aurore
// relief de la vue Train de nuit, qui se répète tous les P pixels (pas de raccord visible) : n sommets placés par hash2 (graine s),
// hauts de top à top + dh, pente k ; u = abscisse dans le paysage
const trainRelief = (u, P, n, s, top, dh, k) => {
  u = (u % P + P) % P; let m = 99;
  for (let i = 0; i < n; i++) { const d = Math.abs(u - (i + .5) * P / n - hash2(i, s) % (P / n / 2) + P / n / 4); m = Math.min(m, top + hash2(i, s + 1) % dh + Math.min(d, P - d) * k); }
  return Math.round(m);
};
const MONTGOLFIERE = ['..aba..', '.aabba.', 'aabbbaa', 'aabbbaa', 'aabbbaa', '.aabba.', '..aba..', '...f...', '..k.k..', '..kkk..']; // vue Montgolfières : a, b = rayures, f = flamme
const cascadeBord = y => [34 + Math.round(Math.sin(y * .4) * 2), 62 + Math.round(Math.sin(y * .35 + 1) * 2)]; // vue Cascade : bords de la chute d'eau
const TRAIN_HOUSES = [40, 47, 54, 150, 158, 236]; // maisons des villages (plan du milieu, période 288)
const CHALK = '#FFF7FE';
const FONT3 = Object.fromEntries('A25755 B65656 C34443 D65556 E74647 F74644 G34553 H55755 I72227 J11152 K55655 L44447 M57755 N65555 O25552 P65644 Q25563 R65655 S34216 T72222 U55557 V55552 W55775 X55255 Y55222 Z71247'.split(' ').map(w => [w[0], [...w.slice(1)].map(Number)]));
const rizBord = (x, t) => 14 + t * 8 + Math.round(Math.sin(x * .06 + t * 1.7) * 2); // vue Rizières : haut de la terrasse t
const grotteStal = x => 2 + (hash2(x >> 2, 2) % 9) * (1 - Math.abs(x % 4 - 1.5) / 2); // vue Grotte : bas des stalactites
const CRISTAUX = [[10, 41, 13, 0], [17, 41, 19, 1], [24, 41, 10, 0], [52, 40, 11, 1], [58, 41, 7, 0]]; // vue Grotte : x, pied, hauteur, couleur (à gauche de la bulle)
const MARE = [[10, 31, 5], [24, 36, 6], [36, 29, 4], [50, 35, 5]]; // vue Mare : nénuphars x, y, rayon (à gauche de la bulle)
const VERGER = [[14, 14], [34, 11], [52, 15]]; // vue Verger : centres des pommiers (à gauche de la bulle)
const FLAMANT = { // vue Lagune : le flamant tourné vers la droite, le pied en (3, 15) ; B corps, H reflet, W aile et pattes (L), K pointes noires des ailes, p bec, k bout du bec, e éclaboussures
  haut: ['.....BB', '.....BBpk', '....B...k', '....B', '...B', '...B', '....B', '..HBBB', '.BBBBBB', 'WWWBBBB', '.WWWWB'],
  plonge: ['', '', '', '', '', '', '......BB', '..HBBB..B', '.BBBBBB..B', 'WWWBBBB..B', '.WWWWB...B', '.........B', '.........B', '.........B', '.........B', '........e.e'],
  dort: ['', '', '', '', '', '', '...HH', '..HBBB', '.BBBBBB', 'WWWBBBB', '.WWWWB'], // la tête sous l'aile
  une: ['', '', '', '', '', '', '', '', '', '', '', '.L.L', '..LL', '...L', '...L', '...L'], // l'autre patte repliée
  deux: ['', '', '', '', '', '', '', '', '', '', '', '..L.L', '..L.L', '..L.L', '..L.L', '..L.L'],
  vol: ['', '', '', 'LLLLLHBBBBBBBBp', '.....WWWB.....k'], volHaut: ['....KK', '.....WW', '......BB'], volBas: ['', '', '', '', '', '......WW', '.....KK'],
};
const FLAMANTS = [[6, 38, 1], [21, 41, -1], [29, 37, 1], [43, 39, -1]]; // vue Lagune : pied (x, y) et sens de chaque flamant (à gauche de la bulle)
const GEYSERS = [[40, 34, 8, 2], [8, 39, 6, 1.6], [54, 41, 6, 1.6], [78, 33, 10, 2.2]]; // vue Geysers : bassins (centre, rayons) ; le geyser jaillit du cône en x = 21
const plageBord = x => 30 + Math.round(Math.sin(x * .08) * 1.2); // vue Plage : le bord de l'eau sur le sable
const CRABE = ['P.......P', 'PP.k.k.PP', '.PBBBBBP.', '..BBBBB..']; // vue Plage : P pinces, B carapace, k yeux (les pattes sont dessinées à part)
const ANTENNES = [[16, 35, 11, 42], [37, 33, 6, 37], [57, 30, 4, 33]]; // vue Radiotélescopes : pivot (x, y), rayon de la parabole, sol (à gauche de la bulle)
console.assert(ANTENNES.every(([x, , R, sol]) => x + R + 1 < 63 && sol <= 42) && Array.from({ length: 96 }, (_, x) => plageBord(x)).every(b => b >= 29 && b <= 31), 'vues Plage et Radiotélescopes : à gauche de la bulle, au-dessus du bas coupé');
const FUTUR_VOIES = [[8, 1, .9], [13, -1, .6], [35, 1, 1.3]]; // vue Ville du futur : couloirs des voitures volantes (hauteur, sens, vitesse en px par image)
const FUTUR_FEUX = [[10, 1], [38, 1], [75, 2]]; // vue Ville du futur : pointes des tours (feux la nuit)
const canoBranche = x => 18 + Math.round(Math.sin(x * .1 + .5) * 1.5); // vue Canopée : le dessus de la branche du toucan (x de 8 à 44)
const TOUCAN = ['.KK', 'KKeYYY', 'KWWYYYYk', 'KWWW', 'KKWK', 'KKKK', '.KKR', '.KK', '.f.f']; // vue Canopée : tourné vers la droite, les pattes en (1, 8) ; K plumage, W gorge, e œil, Y bec, k sa pointe, R sous la queue
const TOUCAN_PERCHES = [12, 23, 34]; // vue Canopée : où il se pose sur la branche (à gauche de la bulle)
const PERROQUET = { // vue Canopée : en vol, tourné vers la gauche ; R plumage, Y et C ailes et queue, B bec, e œil
  haut: ['....CC', '....YC', '.RRRYRR', 'BeRRRRRRCC', '.RRRR...CCC'],
  bas: ['', '', '.RRRRRR', 'BeRRRRRRCC', '.RRRYR..CCC', '....YC', '....CC'],
};
const SINGE = ['...a', '.MMa', 'MeFeM', '.FFF', '.MMM', 'MMMMt', 'M..Mt', '....t']; // vue Canopée : suspendu par la main en (3, 0) ; M pelage, F museau, e yeux, t queue
const GRENOUILLE = ['e...e', 'GGGGG', '.GTG', 'g...g']; // vue Canopée : e yeux, G corps, T gorge, g pattes
console.assert(FUTUR_VOIES.every(([y]) => y < 40) && TOUCAN_PERCHES.every(x => x + 8 < 56 && canoBranche(x) > 9), 'vues Ville du futur et Canopée : au-dessus du bas coupé, à gauche de la bulle');
const MARS_SOL = mixHex('#FF8FE6', '#FFC46B', .45), MARS_TRACE = mixHex(MARS_SOL, '#7A2380', .35), MARS_PAD = 7, MARS_ROVER = [16, 34, 13]; // vue Base martienne : le sol rouge-rose, les traces, le milieu de l'aire de la navette, le rover (départ, arrivée la plus proche, écart)
const marsFalaise = x => x < 21 ? 14 + (x % 7 === 3) : x < 25 ? 14 + (x - 20) * 2 : x < 57 ? 21 + Math.round(Math.sin(x * .3) * .8) : x < 61 ? Math.round(21 - (x - 56) * 2.5) : 11 + (x % 9 === 4); // vue Base martienne : haut des falaises (un plateau à gauche, un à-pic à droite)
const NAVETTE = ['...aa...', '..wccs..', '.wwwwss.', 'mmmmmmmm', '.wwwwss.', '.l.ee.l.', 'l......l']; // vue Base martienne : la navette, les pieds en bas ; a feu, c hublot, w et s coque, m bande, e tuyères, l jambes
const ROVER = ['....kk', 'pppp.m', 'bbbbbb', 'BBBBBB', 'w.ww.w']; // vue Base martienne : tourné vers la droite ; k caméra, p panneau solaire, m mât, b et B caisse, w roues
const soukFil = x => 9 + Math.round(Math.sin(x / 58 * Math.PI) * 2.5); // vue Marché aux épices : le fil des lanternes (de x = 0 à 58)
const SOUK_ETALS = [[1, 26], [29, 55], [61, 94]]; // vue Marché aux épices : les étals (poteaux gauche et droit), un auvent rayé chacun
const SOUK_EPICES = [[5, 6, 0], [11, 7, 1], [17, 5, 2], [22, 6, 0], [33, 6, 1], [39, 7, 2], [45, 5, 0], [51, 6, 1], [66, 6, 2], [72, 7, 0], [78, 5, 1], [84, 6, 2], [90, 5, 0]]; // pyramides d'épices : milieu, hauteur, couleur (ambre, rose, menthe)
const SOUK_PANIERS = [[3, 0], [19, 1], [32, 2], [46, 3], [64, 1], [86, 0]], SOUK_LANTERNES = [7, 19, 32, 44], SOUK_FENETRES = [[12, 9], [37, 10], [66, 9], [73, 9]]; // paniers (bord gauche, contenu), lanternes, fenêtres à moucharabieh
const LANTERNE = ['.mmm.', 'mgggm', 'mgmgm', 'mgggm', '.mmm.', '..m..']; // vue Marché aux épices : m métal ajouré, g verre
// Chat de Noël (hiver), d'après un réel de lyazgg : un chat noir assis, emmêlé dans une guirlande, une étoile sur ressort entre les oreilles.
// Silhouette : une plage de colonnes par rangée (à partir de la rangée 10) ; le contour et les ombres sont calculés une fois.
const CHAT_NOEL = (() => {
  const c = 27, on = new Set(), out = [], k = (x, y) => x + ',' + y, span = (a, b, y) => { for (let x = a; x <= b; x++) on.add(k(x, y)); };
  [9, 8, 7, 6, 5, 4].forEach((h, j) => { span(c - 12 + (j ? 0 : 1), c - h, 10 + j); span(c + h, c + 12 - (j ? 0 : 1), 10 + j); }); // oreilles
  [-3, -1, 2].forEach(x => span(c + x, c + x, 15)); // épi entre les oreilles
  [12, 12, 12, 13, 12, 14, 13, 14, 15, 13, 14, 14, 12, 13, 11, 9, 9, 10, 11, 11, 12, 12, 13, 12, 13, 14, 13, 13, 14, 13, 14, 13, 13, 13, 13, 13, 12, 11, 10, 9, 9].forEach((h, j) => span(c - h, c + h, 16 + j)); // tête puis corps, pelage en pointes
  span(c - 8, c - 1, 57); span(c + 1, c + 8, 57); // pattes
  const body = new Set(on), tail = [[45, 47], [44, 51], [43, 52], [43, 53], [43, 53], [44, 54], [45, 54], [46, 55], [47, 55], [47, 55], [47, 55], [46, 55], [46, 54], [45, 54], [44, 54], [43, 53], [42, 53], [41, 52], [40, 51], [39, 49], [38, 47], [38, 45]]; // queue
  tail.forEach(([a, b], j) => span(a, b, 32 + j));
  span(50, 51, 32);
  const inside = (x, y, set) => set.has(k(x - 1, y)) && set.has(k(x + 1, y)) && set.has(k(x, y - 1)) && set.has(k(x, y + 1));
  for (const s of on) {
    const [x, y] = s.split(',').map(Number), dx = Math.abs(x - c), b = body.has(s);
    let col = '#201246';
    if (!inside(x, y, b ? body : on)) col = '#110927';
    else if (b && y < 17 + (dx > 9) * 2 && dx > 6 && dx < 12) col = '#74449B'; // creux des oreilles
    else if (!b && y < 38 + [0, 2, 1, 3][x % 4] && x > 43) col = '#74449B'; // bout de la queue, plus clair
    else if (!b && x + y > 90 && x + y < 94 && y < 49) col = '#2D1A62'; // reflet de la queue
    else if (b && (y === 31 || y === 32 || y === 33 && dx < 7)) col = '#150B31'; // ombre du menton
    else if (b && (dx === 0 && y > 47 || dx === 9 && y > 43 && y < 54 || y > 55 && [3, 6].includes(dx))) col = '#150B31'; // pattes et doigts
    else if (b && (y < 21 && x < c + 3 && (x + y) % 7 < 3 && y > 17 || y > 53 && dx < 9)) col = '#2D1A62'; // reflets du pelage
    out.push([x, y, col]);
  }
  [c - 5, c + 5].forEach(e => ['.aoa.', 'awkka', 'okkko', 'ykkoy', '.yyy.'].forEach((r, j) => [...r].forEach((ch, i) => ch !== '.' && out.push([e - 2 + i, 22 + j, { a: '#E8943A', o: '#FFC46B', y: '#FFD99A', w: '#FFF7FE', k: '#150B31' }[ch]])))); // grands yeux ambre
  [[-1, 27], [0, 27], [1, 27], [0, 28]].forEach(([x, y]) => out.push([c + x, y, '#8E5BB5'])); // museau
  [[-2, 29], [-1, 30], [0, 29], [1, 30], [2, 29]].forEach(([x, y]) => out.push([c + x, y, '#150B31']));
  [-1, 1].forEach(s => [[12, 27], [11, 27], [10, 27], [9, 27], [11, 29], [10, 29], [9, 29]].forEach(([x, y]) => out.push([c + s * x, y, '#C9A6E4']))); // moustaches
  return out;
})();
// ampoules : x, y, couleur (0 rouge, 1 ambre, 2 menthe, 3 cyan), image où elle s'allume (boucle de 28 images, allumée 14)
const CHAT_AMPOULES = [[24, 36, 1, 3], [32, 34, 0, 8], [36, 37, 2, 18], [29, 38, 3, 20], [15, 41, 0, 12], [21, 42, 2, 26], [26, 43, 1, 9], [31, 41, 0, 5], [37, 42, 2, 13],
  [35, 47, 0, 7], [30, 49, 3, 11], [23, 51, 2, 4], [17, 51, 0, 24], [12, 33, 0, 25], [40, 34, 1, 10], [42, 43, 3, 18], [11, 46, 2, 27], [7, 52, 1, 12], [2, 56, 1, 21], [7, 56, 2, 26], [5, 60, 3, 16], [10, 62, 0, 22]];
const CHAT_NUIT = { '#110927': '#8E5BB5', '#201246': '#2D1A62', '#2D1A62': '#4B1A72' }; // la nuit : liseré violet et pelage plus clair, sinon il se fond dans le sol
