// ---------- Pingouin & cosmétiques ----------
const heart = (x, y) => `M${x} ${y + 8}C${x - 14} ${y - 2} ${x - 8} ${y - 14} ${x} ${y - 5}C${x + 8} ${y - 14} ${x + 14} ${y - 2} ${x} ${y + 8}Z`;
const star = (x, y, r) => 'M' + Array.from({ length: 10 }, (_, i) => {
  const a = Math.PI * i / 5 - Math.PI / 2, d = i % 2 ? r / 2.4 : r;
  return `${(x + d * Math.cos(a)).toFixed(1)} ${(y + d * Math.sin(a)).toFixed(1)}`;
}).join('L') + 'Z';
const flowers = pts => pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="7" fill="${['#FF8FE6', '#FFD99A', '#E7CFF5', '#BFF6FF'][i % 4]}"/><circle cx="${x}" cy="${y}" r="2.5" fill="#fff" stroke="none"/>`).join('');
const SLOTS = { tete: '🎩 Chapeaux', yeux: '👓 Lunettes', cou: '🎀 Accessoires' };
const COSMETICS = {
  bonnet: { slot: 'tete', name: 'Bonnet rose', price: 60, get svg() { return cells(4, 1, [
    '..........wwww..........', '.........wwwwww.........', '.........wwwwww.........', '........ppwwwwpp........', '......pppPppPppPpp......', '.....ppPppPppPppPppp....', '.....pPppPppPppPppPp....', '....ppPppPppPppPppPpp...', '....wwwwwwwwwwwwwwww....', '...wwWwwWwwWwwWwwWwww...', '...wwWwwWwwWwwWwwWwww...'],
    { p: '#FF8FC4', P: '#F06FA8', w: '#FFF7FE', W: '#E7CFF5' }); } },
  noeud: { slot: 'tete', name: 'Gros nœud', price: 50, get svg() { return cells(9, 2, [
    'rrrr......rrrr', 'rlrrrr..rrrrlr', 'rllrrrrrrrrllr', 'rrlrrRmmRrrlrr', 'rrrrRmmmmRrrrr', 'rrrrRmmmmRrrrr', 'rrrrrRmmRrrrrr', 'rrrrrr..rrrrrr', '.rrrr....rrrr.'],
    { r: '#FF5FA8', l: '#FFB3DC', R: '#C2327F', m: '#FF8FC8' }); } },
  paille: { slot: 'tete', name: 'Chapeau de paille', price: 90, get svg() { return cells(2, 2, [
    '..........yyyyyyyy..........', '........yyYyyYyyYyyy........', '.......yyyyyyyyyyyyyy.......', '.......yYyyYyyYyyYyyy.......', '.......mmmmmmmmmmmmmm.......', '.......mMmmMmmmMmmMmm.......', '..yyyyyyyyyyyyyyyyyyyyyyyy..', 'yyYyyYyyYyyYyyYyyYyyYyyYyyyy', 'yYyyYyyYyyYyyYyyYyyYyyYyyYyy', '..oooooooooooooooooooooooo..'],
    { y: '#FFE08A', Y: '#F0BE5F', m: '#4FCBA0', M: '#A6F0CE', o: '#D99A4C' }); } },
  grenouille: { slot: 'tete', name: 'Chapeau grenouille', price: 140, get svg() { return cells(4, 0, [
    '....gggg........gggg....', '...gwwwwg......gwwwwg...', '...gwkkwg......gwkkwg...', '...gwkkwg......gwkkwg...', '...ggwwgggggggggggwwgg..', '....gggglgggggggggggg...', '....ggllgggggggggggGg...', '...ggllggggggggggggGGg..', '...pplggkggggggggkgppG..', '...ppggggkkkkkkkkggppG..', '...GGGGGGGGGGGGGGGGGGG..'],
    { g: '#7FD98A', l: '#C9F5C4', G: '#3FA36B', w: '#FFFFFF', k: '#2D1A62', p: '#FF9CCB' }); } },
  couronne: { slot: 'tete', name: 'Couronne', price: 300, get svg() { return cells(5, 1, [
    '..........yy..........', '..yy.....yrry.....yy..', '.ycry....yrry....ycry.', '..yy.....yyyy.....yy..', '..yyy...yyyyyy...yyy..', '..yyyy.yyyyyyyy.yyyy..', '..yhyyyyyhyyyyyyyyyo..', '..yhyyyyyhyyyyyyyyyo..', '..oooooooooooooooooo..', '..ymmyyccyymmyyccyyo..', '..yyyyyyyyyyyyyyyyyo..'],
    { y: '#FFD04F', h: '#FFF3C4', o: '#E8943A', r: '#FF4F8F', c: '#4FE3FF', m: '#B07AF0' }); } },
  rondes: { slot: 'yeux', name: 'Lunettes rondes', price: 60, get svg() { return cells(7, 12, [
    '..kkkk......kkkk..', '.kw...k....kw...k.', 'kw.....kkkkw.....k', 'k......k..k......k', 'k......k..k......k', 'k.....ck..k.....ck', '.k...ck....k...ck.', '..kkkk......kkkk..'],
    { k: '#5B3A96', w: '#FFFFFF', c: '#A6E8FF' }); } },
  soleil: { slot: 'yeux', name: 'Lunettes de soleil', price: 90, get svg() { return cells(6, 12, [
    'kkkkkkkkkkkkkkkkkkkk', 'kkkwwbbbkkkkkwwbbbkk', '.kwwbbbbkkkkwwbbbbk.', '.kwbbbbbmkkkwbbbbbm.', '.kbbbbbmm..kbbbbbmm.', '..kbbbmmk...kbbbmmk.', '...kkkkk.....kkkkk..'],
    { k: '#35206F', b: '#6B4AB0', w: '#D9BDEE', m: '#FF4FD8' }); } },
  coeurs: { slot: 'yeux', name: 'Lunettes cœur', price: 120, get svg() { return cells(6, 11, [
    '.rrr.rrr....rrr.rrr.', 'rwwprpppr..rwwprpppr', 'rwpppppprrrrwppppppr', 'rppppp..r..r..pppppr', 'rppppp..r..r..pppppr', '.rpppppr....rpppppr.', '..rpppr......rpppr..', '...rpr........rpr...', '....r..........r....'],
    { r: '#E8327F', p: '#FF9CC8', w: '#FFFFFF' }); } },
  echarpe: { slot: 'cou', name: 'Écharpe menthe', price: 70, get svg() { return cells(4, 19, [
    '..mmmmmmmmmmmmmmmmmmmm..', '.mMmmMmmMmmMmmMmmMmmMmm.', '.mmmmmmmmmmmmmmmmmmmmmm.', '..ddMmmMmmMmmMmmMmmMdd..', '....dddddddddddmmmmdd...', '...............mMmm.....', '...............wwww.....', '...............mmmm.....', '...............mmMm.....', '...............wwww.....', '...............mmmm.....', '...............m.m.m....'],
    { m: '#6FE0B8', M: '#D0FBE8', d: '#2FA37F', w: '#FFFFFF' }); } },
  papillon: { slot: 'cou', name: 'Nœud papillon', price: 50, get svg() { return cells(8, 19, [
    'vvv..........vvv', 'vlvvv......vvvlv', 'vlwvvvvddvvvvwlv', 'vvvvwvdllvvwvvvv', 'vvvvvvdlldvvvvvv', 'vvwvvvdddvvvwvvv', 'vvvvv......vvvvv', 'vvv..........vvv'],
    { v: '#8F5FE8', l: '#D4B5FA', d: '#5B2E96', w: '#FFFFFF' }); } },
  fleurs: { slot: 'cou', name: 'Collier de fleurs', price: 110, get svg() { return cells(4, 18, [
    '.ccc.................vvv.', 'ccccc...............vvvvv', 'ccycc...............vvyvv', 'ccccc.ppp.......ppp.vvvvv', '.ccc.ppppp.www.ppppp.vvv.', '.....ppyppwwwwwppypp.....', '.....pppppwwywwppppp.....', '......ppp.wwwww.ppp......', '...........www...........'],
    { p: '#FF6FC4', w: '#FFFFFF', c: '#4FCBE8', v: '#B07AF0', y: '#FFD04F' }); } },
  // au pixel près : svg en accesseur, car cells() est déclaré plus bas. La rangée du bord est assombrie par softPx.
  sorcier: { slot: 'tete', name: 'Chapeau de sorcier', price: 180, get svg() { return cells(4, 0, [
    '...........llvvvv.......',
    '..........llvvvvvvv.....',
    '.........llvvvvddvvvv...',
    '.........lvvvvvd.ddvvv..',
    '........llvsvvvd...dvv..',
    '........lvsssvvvd...dv..',
    '.......llvvsvvcvd.......',
    '.......lvvvvvcccvd......',
    '......llvvvvvvcvvdd.....',
    '......mmmmyyyyymmMM.....',
    '.....mmmmmyDDDymmmMM....',
    '...llvvvvvyyyyyvvvvvdd..',
    '.llvvvvvvvvvvvvvvvvvvvd.',
    '..ddddddddddddddddddddd.'], { v: '#8E3FB0', l: '#C07BE0', d: '#6A2A92', m: '#FF4FD8', M: '#C2329F', y: '#FFC46B', D: '#7A2380', s: '#FFD99A', c: '#8FF0FF' }); } },
  beret: { slot: 'tete', name: "Béret d'artiste", price: 90, get svg() { return cells(4, 2, [
    '....................ccc.',
    '...................cCCcc',
    '...................cCcc.',
    '..........rr......ggcc..',
    '....lllrrrrrrr...hhg....',
    '...lllrrrrrrrrrrhhh.....',
    '...lllrrrrrrrrrrhhrrr...',
    '...llrrrrrrrrrrrrrrrr...',
    '...lrrrrrrrrrrrrrrrrdd..',
    '...rrrrrrrrrrrrrrrrddd..',
    '....ddddrrrrrrrrddddd...',
    '.....bbbbbbbbbbbbbb.....'], { r: '#E8438F', l: '#FF9CC8', d: '#B52C7C', b: '#7A2380', c: '#4FE3FF', C: '#D9F7FF', g: '#E7CFF5', h: '#FFC46B' }); } },
  casqueAudio: { slot: 'tete', name: 'Casque audio', price: 160, get svg() { return cells(4, 5, [
    '......vvvvvvvvvvvv......',
    '....vvmmmmmmmmmmmmvv....',
    '...vmmmmvvvvvvvvmmmmv...',
    '..vmmmvvkkkkkkkkvvmmmv..',
    '..vmmvv..........vvmmv..',
    '.vvmmv............vmmvv.',
    '.vmmv..............vmmv.',
    '.vmmv..............vmmv.',
    'ppppp..............ppppp',
    'pPPPpk............kpPPPp',
    'pPccpk............kpccPp',
    'pPcCpk............kpCcPp',
    'pPccpk............kpccPp',
    'pPPPpk............kpPPPp',
    'ppppp..............ppppp'], { v: '#5B2E96', m: '#FF4FD8', p: '#FF4FD8', P: '#FF8FE6', c: '#4FE3FF', C: '#D9F7FF', k: '#4B1A72' }); } },
  diplome: { slot: 'tete', name: 'Toque de diplômé', price: 200, get svg() { return cells(4, 3, [
    '.........llllll.........',
    '......lllttttttlll......',
    '...llltttttttttttttll...',
    '.lltttttttyyyyttttttttl.',
    '.bbtttttttttttyyyytttbb.',
    '...bbbttttttttttttyyyy..',
    '.....bbbbttttttbbbbyYy..',
    '.....edddbbbbbbdddbyYy..',
    '.....eddddddddddddbyYy..',
    '.....eeddddddddddddyYyy.',
    '.....mmmmmmmmmmmmmyYYYYy',
    '..................yYyYYy',
    '..................yYyYYy'], { t: '#6A4FC4', l: '#A591F0', b: '#35206F', d: '#4A3196', e: '#5D42B4', m: '#FF4FD8', y: '#FFC46B', Y: '#FFD99A' }); } },
  champignon: { slot: 'tete', name: 'Chapeau champignon', price: 140, get svg() { return cells(4, 2, [
    '.........pppppp.........',
    '......lppppppppppp......',
    '.....lllppppwwwpppp.....',
    '...llpppppppwwwwpppppp..',
    '..lppwwwppppwwwwppppppp.',
    '.lppwwwwwppppwwpppwwwpp.',
    '.lppwwwwwpppppppppwwwwd.',
    'pppppwwwppppwwppppwwwwpd',
    'pwwpppppppppwwwppppwwddd',
    'pwwppppppppwwwwpppppdddd',
    '.dddddddddddddddddddddd.',
    '...ggGggGggGgGggGggGg...'], { p: '#FF6FB8', l: '#FFB3DC', d: '#D9489A', w: '#FFF7FE', g: '#FBE9FF', G: '#D9BDEE' }); } },
  // en pixels ; `get` parce que cells() est déclaré plus bas. Le bord de chaque accessoire est assombri par softPx : la couleur vive va à l'intérieur
  visiere: { slot: 'yeux', name: 'Visière néon', price: 150, get svg() { return cells(7, 13, [
    '.nnnnnnnnnnnnnnnn.', 'nccwwcccccccccwccn', 'nCwwCCCCCCCCCwCCCn', 'mmmmmmmmmmmmmmmmmm', '.mmmmmm....mmmmmm.'],
    { n: LINE, w: '#FFFFFF', c: '#8FF0FF', C: '#4FE3FF', m: '#FF4FD8' }); } },
  etoiles: { slot: 'yeux', name: 'Lunettes étoiles', price: 130, get svg() { return cells(7, 12, [
    '....e........e....', '...eae......eae...', 'eeeaaaeeeeeeaaaeee', '.eawaaae..eawaaae.', '..eaaae....eaaae..', '.eaaeaae..eaaeaae.', '.ee...ee..ee...ee.'],
    { e: '#FF4FD8', w: '#FFF7FE', a: '#FFC46B' }); } },
  monocle: { slot: 'yeux', name: 'Monocle', price: 110, get svg() { return cells(16, 13, [
    '.gggg....', 'g....g...', 'g....g...', 'g....gg..', 'g....ggg.', '.gggg.g..', '......g..', '.......g.', '.......g.', '........g', '........g'],
    { g: '#FFBE00' }); } },
  cape: { slot: 'cou', name: 'Cape de héros', price: 180, get svg() { return cells(1, 19, [
    '......mmm............mmm......', '....mmmmmmmm......mmmmmmmm....', '...mmhhmmmmmmmyymmmmmmmmmmm...', '...mhmmvmmmmmyYYymmmmmvmmmm...',
    '..mmhmv......yYYy......vmmmm..', '..mhmmv.......yy.......vmmmm..', '..mhmvv................vvmmm..', '.mmhmvv................vvmmmm.', '.mhmmvv................vvmmmm.',
    '.mhmmvvv..............vvvmmmm.', '.mhmmvvv..............vvvmmmm.', 'mmhmvvvvv............vvvvvmmmm', 'mhmmvvvvv............vvvvvmmmm', 'mhmmvvvv..............vvvvmmmm', 'mmmmmvv................vvmmmmm'],
    { h: '#FF8FE6', m: '#FF4FD8', v: '#7A2380', y: '#FFC46B', Y: '#FFD99A' }); } },
  clochette: { slot: 'cou', name: 'Collier à clochette', price: 80, get svg() { return cells(6, 20, [
    'mmmmm..........mmmmm', 'mhmmmmmmmmmmmmmmmmmm', 'mmmmmmmmyyyymmmmmmmm', '...mmmmyYwYyymmmm...', '.......ywYYyy.......', '.......yyllyy.......', '........yyyy........'],
    { h: '#FF8FE6', m: '#FF4FD8', y: '#FFC46B', Y: '#FFD99A', w: '#FFF7FE', l: LINE }); } },
  cravate: { slot: 'cou', name: 'Cravate rayée', price: 70, get svg() { return cells(10, 20, [
    'wwww....wwww', 'wwwwvvvvwwww', '.wwwvccvwww.', '..w.vvvv.w..', '....cccv....', '...ccvvvv...', '...cvvvcc...', '...vvvccv...', '...vvccvv...', '...vccvvv...', '....cvvv....', '.....vv.....'],
    { w: '#FFFFFF', c: '#4FE3FF', v: '#7A2380' }); } },
  bandana: { slot: 'cou', name: 'Bandana', price: 90, get svg() { return cells(6, 20, [
    'cccccccccccccccccccc', 'ccccccccwcccwccccccc', '.cwccmccccccccmccwc.', '..ccccccwccwcccccc..', '...ccwccccccccwcc...', '....cmccccccccmc....', '.....cccwccwccc.....', '......cccccccc......', '.......ccwccc.......', '........cccc........', '.........cc.........'],
    { c: '#4FE3FF', w: '#FFF7FE', m: '#FF4FD8' }); } },
  pirate: { slot: 'tete', name: 'Tricorne de pirate', price: 150, get svg() { return cells(4, 1, [
    '.........yyyyyy.........', '.......yykkkkkkyy.......', '......ykkkwwwwkkky......', '.....ykkkwkwwkwkkky.....', 'yy..ykkkkwwwwwwkkkky..yy', 'ykyykkkkkkwwwwkkkkkkyyky', '.kkkkkkkwkkkkkkwkkkkkkk.', '..kkkkkkkwwkkwwkkkkkkk..', '...kkkkkkkkwwkkkkkkkk...', '....yykkkkwkkwkkkkyy....', '......yyykkkkkkyyy......', '.........yyyyyy.........'],
    { k: '#5B2E96', w: '#FFF7FE', y: '#FFC46B' }); } },
  bonnetNuit: { slot: 'tete', name: 'Bonnet de nuit', price: 100, get svg() { return cells(4, 1, [
    '.........llvvv..........', '.......llvvvvvvv........', '......lvvvyvvvvvvv......', '.....lvvvvvvvvvvvvvv....', '.....lvvvvvvyvvvvvvvv...', '....lvvyvvvvvvvvvddvvv..', '....lvvvvvvvvvvvvd.dvvv.', '....vvvvvvvyvvvvvd..dvv.', '...wwwwwwwwwwwwwwwwwwdvv', '..wwwwwwwwwwwwwwwwwwwwww', '..swwswwswwswwswwswwwwww', '...sssssssssssssssss.wws'],
    { v: '#7A5FE0', l: '#A591F0', d: '#4A3196', y: '#FFD99A', w: '#FFF7FE', s: '#D9BDEE' }); } },
  chef: { slot: 'tete', name: 'Toque de chef', price: 110, get svg() { return cells(4, 0, [
    '......wwww..wwwww.......', '....wwwwwwwwwwwwwww.....', '...wwwwwwwwwwwwwwwwww...', '...wwwwwwwwwwwwwwwwss...', '...wwwwswwwwswwwwswss...', '....wwwswwwwswwwwsss....', '.....wwwswwwswwwsss.....', '......wwswwwswwwss......', '......wwswwwswwwss......', '......ppppppppppPP......', '......wwwwwwwwwwss......', '......wwwwwwwwwwss......'],
    { w: '#FFFFFF', s: '#E0CCF2', p: '#FF8FE6', P: '#FF4FD8' }); } },
  loup: { slot: 'yeux', name: 'Masque de bal', price: 120, get svg() { return cells(7, 12, [
    'yy..............yy', 'ymmm...yyyy...mmmy', 'mmmmmmmmyymmmmmmmm', 'mmmm....mm....mmmm', '.mmm....mm....mmm.', '..mmmmmm..mmmmmm..'],
    { m: '#8E3FB0', y: '#FFC46B' }); } },
  plongee: { slot: 'yeux', name: 'Masque de plongée', price: 140, get svg() { return cells(7, 12, [
    '..oooooooooooooo..', '.owwccccccccccccc.', 'oowcccccccccccccoo', 'ooccc..cccc..cccoo', 'ooccc..cccc..cccoo', '.occccccoocccccco.', '..oooooo..oooooo..'],
    { o: '#FF4FD8', c: '#8FF0FF', w: '#FFFFFF' }) + cells(25, 5, ['ooo', 'ooo', 'yyy', 'yyy', 'yyy', 'yyy', 'yyy', 'yyy', 'yyy', 'yyy', 'yyy', 'yyy', 'yyy', 'yy.'], { o: '#FF4FD8', y: '#FFC46B' }); } },
  perles: { slot: 'cou', name: 'Collier de perles', price: 100, get svg() { return cells(6, 20, [
    'www..............www', 'wwPwp..........pwPww', '.pwwPwp......pwPwwp.', '...pwPwwPwwPwwPwp...', '.....pwwwwwwwwp.....', '........cccc........', '.......cCCccc.......', '........cccc........'],
    { w: '#FFFFFF', p: '#F4B5E8', P: '#FF8FE6', c: '#4FE3FF', C: '#FFFFFF' }); } },
  marin: { slot: 'cou', name: 'Foulard marin', price: 90, get svg() { return cells(5, 20, [
    'bbbbbbbbbbbbbbbbbbbbbb', 'bwwwwwwwwwwwwwwwwwwwwb', 'bbbbbbbbbbrrbbbbbbbbbb', '.bwwwwbbbrRRrbbbwwwwb.', '..bbbbbb.rRRr.bbbbbb..', '...bbb..rrrrrr..bbb...', '........rr..rr........', '.......rrr..rrr.......', '.......rr....rr.......'],
    { b: '#3F8FE0', w: '#FFFFFF', r: '#FF4FD8', R: '#FF8FE6' }); } },
  cowboy: { slot: 'tete', name: 'Chapeau de cow-boy', price: 130, get svg() { return cells(4, 1, [
    '.........bbbb.bbb.......', '........bllbbbbbbb......', '........blbbbbbbdb......', '.......bblbbbbbbddb.....', '.......bllbbbbbbddb.....', 'bbb....bbbbbbbbbbdd..bbb', 'bbbb...mmmmyymmmmmm.bbbb', '.bbbb..mmmmyymmmmmmbbbb.', '.lbbbbbbbbbbbbbbbbbbbbd.', '..lbbbbbbbbbbbbbbbbbbd..', '....dddddddddddddddd....'],
    { b: '#C98A5C', l: '#F0C090', d: '#9A5A4A', m: '#FF4FD8', y: '#FFC46B' }); } },
  hautDeForme: { slot: 'tete', name: 'Haut-de-forme', price: 170, get svg() { return cells(4, 0, [
    '......kkkkkkkkkkkk......', '......klkkkkkkkkdk......', '......klkkkkkkkkdk......', '......klkkkkkkkkdk......', '......klkkkkkkkkdk......', '......klkkkkkkkkdk......', '......klkkkkkkkkdk......', '......mhmmmmmmmmMm......', '......mhmmmmmmmmMm......', '.kk...kkkkkkkkkkkk...kk.', '.klkkkkkkkkkkkkkkkkkkdk.', '...dddddddddddddddddd...'],
    { k: '#4A3196', l: '#8573DE', d: '#35206F', m: '#FF4FD8', h: '#FF8FE6', M: '#C2329F' }); } },
  helice: { slot: 'tete', name: 'Casquette à hélice', price: 140, get svg() { return cells(4, 1, [
    '....ccccc..y..rrrrr.....', '....cccccyyyyyrrrrr.....', '...........yy...........', '.......mmmmbbbgggg......', '......mhmmmbbbggggg.....', '.....mhmmmbbbbbggggg....', '.....mhmmmbbbbbggggg....', '....mmmmmmbbbbbgggggg...', '....mmmmmmbbbbbgggggg...', '..vvvvvvvvvvvvvvvvvvvv..', '...vvvvvvvvvvvvvvvvvv...'],
    { c: '#4FE3FF', r: '#FF4FD8', y: '#FFC46B', m: '#FF6FB8', h: '#FFD9F4', b: '#FFD06B', g: '#4FCB9C', v: '#7A4FC0' }); } },
  pixels: { slot: 'yeux', name: 'Lunettes de pixel', price: 120, get svg() { return cells(7, 14, [
    'kkkkkkkkkkkkkkkkkk', '.kkwkkkk..kkwkkkk.', '.kwkwkkk..kwkwkkk.', '..kkkkk....kkkkk..'],
    { k: LINE, w: '#FFFFFF' }); } },
  ailes: { slot: 'cou', name: 'Ailes de fée', price: 190, get svg() { const a = cells(0, 15, ['.cc....', 'cwwc...', 'cwwwc..', 'cwPwwc.', 'cwPPwwc', '.cwPwwc', '.cwwwww', '..cwwwc', '.cwwwc.', 'cwPwwc.', 'cwwwc..', '.ccc...'], { c: '#4FE3FF', w: '#D9F7FF', P: '#FF8FE6' }); return a + `<g transform="matrix(-1 0 0 1 200 0)">${a}</g>`; } },
  longueEcharpe: { slot: 'cou', name: 'Longue écharpe rayée', price: 110, get svg() { return cells(5, 20, [
    'mmmcccmmmcccmmmcccmmmc', 'mmmcccmmmcccmmmcccmmmc', '.mmcccmmmcccmmmcccmmm.', '.............mmmmm....', '.............ccccc....', '.............ccccc....', '.............mmmmm....', '.............mmmmm....', '.............ccccc....', '.............ccccc....', '.............m.m.m....'],
    { m: '#FF4FD8', c: '#FFD99A' }); } },
  antennes: { slot: 'tete', name: "Antennes d'abeille", price: 90, get svg() { return cells(4, 0, [
    '...yyy............yyy...', '..yhyyy..........yhyyy..', '..yyyyy..........yyyyy..', '...yyy............yyy...', '....kk............kk....', '.....kk..........kk.....', '......kk........kk......', '......kk........kk......', '.....mmmmmmmmmmmmmm.....', '....mmmmmmmmmmmmmmmm....'],
    { y: '#FFC46B', h: '#FFF0C4', k: '#5B2E96', m: '#FF4FD8' }); } },
  oreillesLapin: { slot: 'tete', name: 'Oreilles de lapin', price: 120, get svg() { return cells(4, 0, [
    '....wwww........wwww....', '...wwwwww......wwwwww...', '...wwppww......wwppww...', '...wwppww......wwppww...', '...wwppww......wwppww...', '...wwppww......wwppww...', '...wwppwww....wwwppww...', '....wwppww....wwppww....', '....wwwwww....wwwwww....', '.....wwwwwwwwwwwwww.....', '....mmmmmmmmmmmmmmmm....'],
    { w: '#FFF7FE', p: '#FF8FE6', m: '#D9BDEE' }); } },
  aviateur: { slot: 'tete', name: "Bonnet d'aviateur", price: 160, get svg() { return cells(4, 3, [
    '........bbbbbbbb........', '......bbbbbbbbbbbb......', '.....blbbbbbbbbbbbb.....', '....bggggggbbgggggggb...', '....gcccwcggggcccwcg....', '....gccccwcggcccccwg....', '....bgggggggggggggGb....', '....bbbbbbbbbbbbbbbb....', '...bbwwwwwwwwwwwwwwbb...', '...bbww..........wwbb...', '...bbww..........wwbb...', '...bbb............bbb...', '...bb..............bb...'],
    { b: '#A8603F', l: '#D9935C', g: '#FFC46B', G: '#E8943A', c: '#4FE3FF', w: '#FFF3DC' }); } },
  cacheOeil: { slot: 'yeux', name: 'Cache-œil de pirate', price: 80, get svg() { return cells(6, 11, [
    'kk..................', '..kkk...............', '.....kkkk...........', '.........kkkk.......', '..........kkkkkkkk..', '..........kvkkkkkkkk', '..........kvkkkkkk.k', '...........kkkkkk...', '............kkkk....'],
    { k: '#35206F', v: '#7A5FB0' }); } },
  sacoche: { slot: 'cou', name: "Sacoche d'écolier", price: 130, get svg() { return cells(5, 20, [
    'bb....................', 'bbb...................', '.bbb..................', '..bbbb................', '....bbbb..............', '......bbbbccccccccc...', '.........ccccccccccc..', '.........cClcccccccc..', '.........dddddddddDd..', '.........cccccyycccc..', '.........cccccyycccc..', '.........ccccccccccc..', '..........ddddddddd...'],
    { b: '#A8603F', c: '#D9935C', C: '#F5C48F', l: '#F5C48F', d: '#8A4B4A', D: '#8A4B4A', y: '#FFC46B' }); } },
  lampions: { slot: 'cou', name: 'Guirlande lumineuse', price: 140, get svg() { return cells(5, 20, [
    'gg..................gg', '.ggg..............ggg.', '.mmgggg........ggggcc.', '.mmm..gggggggggg..ccc.', '.mm..yyy..gg..mmm..cc.', '.....yYy..cc..mMm.....', '......y..cCcc..m......', '.........cccc.........', '..........cc..........'],
    { g: '#22A783', m: '#FF4FD8', M: '#FFD9F4', c: '#4FE3FF', C: '#FFFFFF', y: '#FFC46B', Y: '#FFF7D9' }); } },
  viking: { slot: 'tete', name: "Casque de viking", price: 170, get svg() { return cells(4, 1, [
    'ww....................ww', 'www..................www', 'wwww................wwww', '.wwww....gggggg....wwww.', '.wwwww.ggggmmgggg.wwwww.', '..wwwwgllggmmggggGwwww..', '...wwwgllggmmggggGwww...', '.....gglgggmmggggGG.....', '....oooooooooooooooo....', '....yoyyoyyooyyoyyoy....', '....oooooooooooooooo....'],
    { w: '#FFF3DC', g: '#A9B4E0', l: '#E2E8FF', G: '#7F88C0', m: '#FFC46B', o: '#E8943A', y: '#FFE9A8' }); } },
  pasteque: { slot: 'tete', name: "Chapeau pastèque", price: 110, get svg() { return cells(4, 3, [
    '.........rrrrrr.........', '.......rrrrrrrrrr.......', '......rrkrrrrrkrrr......', '.....rrrrrrkrrrrrrr.....', '.....rrkrrrrrrrkrrr.....', '....rrrrrrrkrrrrrrrr....', '....wwwwwwwwwwwwwwww....', '..gggGGgggGGgggGGggggg..', '.ggGGgggGGgggGGgggGGggg.'],
    { r: '#FF5F86', k: '#4B1A3E', w: '#F4FFE0', g: '#4FCB7C', G: '#22905F' }); } },
  troisD: { slot: 'yeux', name: "Lunettes 3D", price: 80, get svg() { return cells(7, 11, [
    'wwwwwwwwwwwwwwwwww', 'wrrrrrrwwwwcccccCw', 'wrRRrrrwwwwcCCcccw', 'wrRrrrrwwwwcCccccw', 'wrrrrrrwwwwccccccw', 'wwwwwwww..wwwwwwww'],
    { w: '#FFFFFF', r: '#FF3F6F', R: '#FF9CB4', c: '#2FB8F0', C: '#A6EBFF' }); } },
  moustache: { slot: 'yeux', name: "Lunettes à moustache", price: 90, get svg() { return cells(7, 12, [
    '.kkkkkk....kkkkkk.', 'kk....kkkkkk....kk', 'k......kssk......k', 'k......kssk......k', 'kk....kssssk....kk', '.kkkkk.ssSs.kkkkk.', '....bbbbbbbbbb....', '..bbbbbbbbbbbbbb..', '.bbbbbb....bbbbbb.', '..bbb........bbb..'],
    { k: '#35206F', s: '#F7B48A', S: '#E8906A', b: '#7A4A3E' }); } },
  pendentifLune: { slot: 'cou', name: "Pendentif de lune", price: 130, get svg() { return cells(6, 20, [
    'g..................g', 'gg................gg', '.ggg............ggg.', '...gggg......gggg...', '......gg.yyygg......', '........yyyY........', '.......yyy..........', '.......yyy...c......', '.......yyyy..y......', '........yyyyyy......', '..........yyy.......'],
    { g: '#E8943A', y: '#FFD06B', Y: '#FFF3CC', c: '#4FE3FF' }); } },
  bouee: { slot: 'cou', name: "Bouée canard", price: 180, get svg() { return cells(1, 20, [
    '....yyyy......................', '...yyyyyy.....................', '...ykyyyy.....................', '.oooyyyyy.....................', '..ooyyyyy.....................', '....yyyyyyyyyyyyyyyyyyyyy.....', '...yyhhhyyyyyyyyyyyyyyyyyyy...', '..yyyyyyyyyyyyyyyyyyyyyyyyyyy.', '..yyyyyyyyyyyyyyyyyyyyyyyyyyyy', '..YYyyyyyyyyyyyyyyyyyyyyyyyYY.', '...YYYYYYYYYYYYYYYYYYYYYYYYY..', '.....YYYYYYYYYYYYYYYYYYYYY....'],
    { y: '#FFD04F', Y: '#F0A83E', h: '#FFF3CC', o: '#FF7F3F', k: '#2D1A62' }); } },
  sombrero: { slot: 'tete', name: "Sombrero", price: 150, get svg() { return cells(0, 1, [
    '............yyyyyyyy............', '...........yyyyyyyyyy...........', '...........yyyyyyyyyy...........', '..........yyyyyyyyyyyy..........', '..........mcmcmcmcmcmc..........', '..........cmcmcmcmcmcm..........', '.yyy.....yyyyyyyyyyyyyy.....yyy.', 'yyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy', 'ymmymmymmymmymmymmymmymmymmymmyy', '.oooooooooooooooooooooooooooooo.', '....oooooooooooooooooooooooo....'],
    { y: '#FFD06B', m: '#FF4FD8', c: '#4FE3FF', o: '#E8943A' }); } },
  pompier: { slot: 'tete', name: "Casque de pompier", price: 160, get svg() { return cells(4, 1, [
    '.........yyyyyy.........', '.......rryyyyyyrr.......', '......rlryyyyyyrrr......', '.....rllrryyyyrrrrr.....', '.....rllrrrrrrrrrrR.....', '....rllrryyyyyyrrrRR....', '....rlrrryrryryrrrRR....', '....rrrrryyyyyyrrrRR....', '....rrrrrryyyyrrrrRR....', '..rrrrrrrrrrrrrrrrrrrr..', '.RRRRRRRRRRRRRRRRRRRRRR.'],
    { r: '#FF4F6D', l: '#FFB0BE', R: '#B82F5E', y: '#FFC93C' }); } },
  nid: { slot: 'tete', name: "Nid d'oiseau", price: 140, get svg() { return cells(4, 1, [
    '..........bbbb..........', '.........bbbbbb.........', '.........bbkbbbo........', '.........bbbbbboo.......', '......ww.bwwwbbb.cc.....', '.....wwwwwwwwwbbcccc....', '...nnnmnnnnmnnnnnmnnnn..', '..nnmnnnnmnnnnmnnnnnmnn.', '...nnnnmnnnnnnnnmnnnnn..', '....NnnnnnNnnnnnnnNnN...', '.....NNnNNNNNnNNNNNN....'],
    { b: '#4FCBE8', k: '#2D1A62', o: '#FF9A4C', w: '#FFF7FE', c: '#FFB3EC', n: '#C98F5C', m: '#E8B87F', N: '#8A5A4A' }); } },
  masqueSki: { slot: 'yeux', name: "Masque de ski", price: 120, get svg() { return cells(6, 11, [
    '..mmmmmmmmmmmmmmmm..', '.mmmmmmmmmmmmmmmmmm.', 'bmmoooooooooooooommb', 'bmowwooooooppppppomb', 'bmowooooopppppppppmb', 'bmoooooopppppppppcmb', '.mmoooopppppppppcmm.', '..mmmmmmm..mmmmmmm..'],
    { m: '#FFF7FE', b: '#FF4FD8', o: '#FFA347', w: '#FFFFFF', p: '#FF4FD8', c: '#B07AF0' }); } },
  bonbons: { slot: 'cou', name: "Collier de bonbons", price: 100, get svg() { return cells(5, 20, [
    'pp..................cc', 'ppyy..............yycc', '..yyccc........pppyy..', '....cccpp....yyppp....', '......pppyyyccyy......', '.........yyycc........', '........rrrrrr........', '......r.rRwrrr.r......', '......rrrwrrRrrr......', '......r.rrrRrr.r......', '........rrrrrr........'],
    { p: '#FF8FE6', c: '#4FE3FF', y: '#FFD06B', r: '#FF5F7F', R: '#C2405E', w: '#FFFFFF' }); } },
  jabot: { slot: 'cou', name: "Jabot de dentelle", price: 150, get svg() { return cells(6, 20, [
    '..mm............mm..', '...mmmm......mmmm...', '......mmmyymmm......', '.....wwwmyymwww.....', '....wwlwwmmwwlww....', '....wwwlwwwwlwww....', '.....l.llwwll.l.....', '.....wwwwllwwww.....', '.....wwlwwwwlww.....', '......l.lwwl.l......', '......wwwllwww......', '.......wlwwlw.......', '........l..l........'],
    { w: '#F3EAFF', l: '#A98BD0', m: '#FF4FD8', y: '#FFC46B' }); } },
  capucheDino: { slot: 'tete', name: "Capuche de dino", price: 170, get svg() { return cells(6, 3, ['........oooo........', '.......oooooo.......', '....gggooooooggg....', '..ggggggooooggggGg..', '.gglgggggggggggggGg.', '.glwkggggggggggwkgG.', 'gglkkggggggggggkkggG', 'ggggggggggggggggggGG', 'ggwwwwwwwwwwwwwwwwGG', 'ggw.w..w....w..w.wGG', 'ggg..............gGG', 'ggg..............gGG', '.ggg............gGG.'], { g: '#5FD9A8', l: '#C4F9DF', G: '#2F9A7F', o: '#FF8FE6', w: '#FFFFFF', k: '#2D1A62' }); } },
  tasseThe: { slot: 'tete', name: "Tasse de thé", price: 120, get svg() { return cells(6, 0, ['......v....v........', '.....v....v.........', '......v....v........', '...wwwwwwwwwwww.....', '...wttttttttttwwww..', '...wwwwwwwwwwwww.ww.', '...wlwwpwwwpwwWw.ww.', '...wlwpypwpypwWwww..', '....wwwpwwwpwwW.....', '.....wwwwwwwWW......', '.cccccccccccccccccc.', '...CCCCCCCCCCCCCC...'], { v: '#D9BDEE', w: '#FFFFFF', l: '#D9F7FF', W: '#C9B2EA', t: '#C97F4E', p: '#FF6FB8', y: '#FFC93C', c: '#8FD6EA', C: '#4F9FC9' }); } },
  loupe: { slot: 'yeux', name: "Grosse loupe", price: 90, get svg() { return cells(15, 10, ['..oooooo.....', '.ooccccoo....', 'oocwwccccoo..', 'ocwwkkkkcco..', 'occkwwkkcco..', 'occkwwkkcco..', 'occkkkkkcco..', 'oocckkkccoo..', '.oocccccoo...', '..ooooooob...', '.......obbb..', '........bbbb.', '.........bbb.'], { o: '#FFC46B', c: '#D9F7FF', w: '#FFFFFF', k: '#2D1A62', b: '#A8329F' }); } },
  poncho: { slot: 'cou', name: "Poncho", price: 160, get svg() { return cells(4, 19, ['.....mmmmmmmmmmmmmm.....', '...rrrrrrrrrrrrrrrrrr...', '..ryyryyryyryyryyryyrr..', '.rrrrrrrrrrrrrrrrrrrrrr.', '.cccccccccccccccccccccc.', '.cwccwccwccwccwccwccwcc.', 'cccccccccccccccccccccccc', 'yyyyyyyyyyyyyyyyyyyyyyyy', '.rrrryrrrryyrrrryrrrrrr.', '..rryyyrryyyyrryyyrrrr..', '....rrrrryyyyrrrrrrr....', '.......mmmmmmmmmm.......', '........m.mm.mm.........'], { m: '#A8329F', r: '#FF5F8F', y: '#FFD04F', c: '#4FCBC9', w: '#FFFFFF' }); } },
  ananas: { slot: 'tete', name: "Chapeau ananas", price: 130, get svg() { return cells(6, 0, ['....g....gg....g....', '....gg..gggg..gg....', '.....gggGggGggg.....', '....gggGggggGggg....', '......yyyyyyyy......', '....yyoyyoyyoyyy....', '...yoyyoyyoyyoyyo...', '...yyoyyoyyoyyoyy...', '..yoyyoyyoyyoyyoyy..', '..yyoyyoyyoyyoyyoo..', '..yoyyoyyoyyoyyoyo..', '..oooooooooooooooo..'], { g: '#4FCB7C', G: '#22905F', y: '#FFD04F', o: '#E8943A' }); } },
  lunettesPapillon: { slot: 'yeux', name: "Lunettes papillon", price: 110, get svg() { return cells(4, 10, ['kkk..................kkk', 'kvvkk....k....k....kkvvk', 'kvcvvkkkk.k..k.kkkkvvcvk', '.kvccvvvvkkkkkkvvvvccvk.', '.kvvc......kk......cvvk.', '..kvc......kk......cvk..', '..kkvpp...kkkk...ppvkk..', '.kppywpppkk..kkpppwyppk.', '.kpywwppkk....kkppwwypk.', '..kppppkk......kkppppk..', '...kkkkk........kkkkk...'], { k: '#4B2A7A', v: '#B07AF0', c: '#8FF0FF', p: '#FF6FC4', y: '#FFD04F', w: '#FFFFFF' }); } },
  appareilPhoto: { slot: 'cou', name: "Appareil photo", price: 150, get svg() { return cells(6, 20, ['bb................bb', '.bb..............bb.', '..bbb..........bbb..', '....bb..rr....bb....', '...kkkkkkkkkkwwkk...', '...lllllllllllllk...', '...kkkkgggggkkkkk...', '...kkkgcccccgkkkk...', '...kkkgcwwccgkykk...', '...kkkgcwcccgkkkk...', '...kkkgcccccgkkkk...', '...kkkkgggggkkkkk...'], { b: '#A8603F', k: '#4B3A8E', l: '#8E7FD0', r: '#FF4F6D', w: '#FFFFFF', g: '#D9D3EA', c: '#2D8FC0', y: '#FFC46B' }); } },
  boisRenne: { slot: 'tete', name: "Bois de renne", price: 140, get svg() { return cells(4, 0, ['.nnn.nnn........nnn.nnn.', '.nNn.nNn........nNn.nNn.', '.nNnnnNn........nNnnnNn.', '.nnNNNnn........nnNNNnn.', '..nnnNNnn......nnNNnnn..', '....nnNNn......nNNnn....', '......rrrrrrrrrrrr......', '.....rrgrrrrgrrrgrr.....', '.....rrrrrrrrrrrrrr.....', '....wwwwwwwwwwwwwwww....'], { n: '#A8603F', N: '#D9956B', r: '#F0506F', g: '#FFD04F', w: '#FFFFFF' }); } },
  bonnetLutin: { slot: 'tete', name: "Bonnet de lutin", price: 120, get svg() { return cells(4, 0, ['..................yy....', '..........gggggg.yyyy...', '.........gggggggggyy....', '........gggGGgggggg.....', '.......gggggGGggggg.....', '......rrrrrrrrrrrrr.....', '......gggggggggGGggg....', '.....ggggggggggGGggg....', '....rwrwrwrwrwrwrwrw....', '....wwwwwwwwwwwwwwww....', '....wwwwwwwwwwwwwwww....'], { g: '#3FC98A', G: '#22956B', r: '#F0506F', w: '#FFFFFF', y: '#FFD04F' }); } },
  masqueBal: { slot: 'yeux', name: "Masque de bal", price: 130, get svg() { return cells(7, 9, ['..............ff..', '.............fFFf.', '.yy.....rr...fFf..', 'vvvyy..yrry..yyvvv', 'vvvvvyyyyyyyyvvvvv', 'vvv....vvvv....vvv', 'vvv....vvvv....vvv', 'vvv....vvvv....vvv', 'vvvv..vvvvvv..vvvv', '.vvvvvv.yy.vvvvvv.', '..vvvv......vvvv..'], { v: '#8F4FD9', y: '#FFD04F', r: '#FF4FD8', f: '#4FCBF0', F: '#BFF6FF' }); } },
  ukulele: { slot: 'cou', name: "Ukulélé", price: 160, get svg() { return cells(5, 20, ['...oooo.oooo..........', '..oOOOOoOOOOo......yyy', '.oOOOOOOOOOOOnnnnnnkkk', '.oOOOOkkOOOOOwnwnwnkkk', '.oOOOOkkOOOOOnnnnnnkkk', '..oOOOOoOOOOo......yyy', '...oooo.oooo..........'], { o: '#C9743F', O: '#FFB56B', n: '#8A4B4A', w: '#FFE9C4', k: '#4B2A5E', y: '#FFD04F' }); } },
  bob: { slot: 'tete', name: "Bob à pâquerettes", price: 90, get svg() { return cells(4, 2, ['........bbbbbbbb........', '......bbbbbbbbbbbb......', '.....bbfbbbbbbfbbbb.....', '.....bfyfbbbbfyfbbb.....', '.....bbfbbbbbbfbbbb.....', '.....ssssssssssssss.....', '...bbbbbbbbbbbbbbbbbb...', '..bbdbbdbbdbbdbbdbbdbb..', '..dddddddddddddddddddd..'], { b: '#5FC9E8', d: '#2D8FC0', s: '#FFFFFF', f: '#FFFFFF', y: '#FFD04F' }); } },
  chapeauFusee: { slot: 'tete', name: "Chapeau fusée", price: 150, get svg() { return cells(8, 0, ['.......rr.......', '......rrrr......', '.....rrrrrr.....', '.....wwwwww.....', '....wwccccww....', '....wccwcccw....', '....wwccccww....', '...rwwwwwwwwr...', '..rrwwwwwwwwrr..', '..rr.oyyyyo.rr..', '.ssssssssssssss.', 'ssssssssssssssss'], { r: '#FF4F7F', w: '#F1EBFA', c: '#4FCBF0', o: '#FF8F3F', y: '#FFD04F', s: '#C9BDEB' }); } },
  lunettesFlocon: { slot: 'yeux', name: "Lunettes flocon", price: 120, get svg() { return cells(7, 11, ['....ff......ff....', '.ff.ff.f..f.ff.ff.', '..ffffff..ffffff..', 'fff....ffff....fff', 'fff....ffff....fff', 'fff....ffff....fff', '..ffffff..ffffff..', '.ff.ff.f..f.ff.ff.', '....ff......ff....'], { f: '#4FB5F0' }); } },
  clefDoree: { slot: 'cou', name: "Clé dorée", price: 110, get svg() { return cells(9, 20, ['cc..........cc', '.cc........cc.', '..cccyyyyccc..', '...yyyyyyyy...', '...yyy..yyy...', '...yyyyyyyy...', '.....yyyy.....', '.....yyyy.....', '.....yyyyyyy..', '.....yyyyyyy..', '.....yyyy.....', '.....yyyyyyy..', '.....yyyyyyy..'], { c: '#B07AF0', y: '#FFD04F' }); } },
  chapeauFete: { slot: 'tete', name: "Chapeau de fête", price: 80, get svg() { return cells(8, 0, ['......ypyp......', '.....pyyyyp.....', '......yyyy......', '......mmmm......', '.....mmmcmm.....', '.....mcmmmm.....', '....mmmmmmym....', '....mymmcmmm....', '...mmmmmmmmcm...', '...mcmmymmmmm...', '..mmmmmmmmmmmm..', '..ywywywywywyw..'], { m: '#FF6FC4', p: '#4FCBF0', y: '#FFD04F', c: '#BFF6FF', w: '#FFFFFF' }); } },
  casqueChantier: { slot: 'tete', name: "Casque de chantier", price: 100, get svg() { return cells(4, 2, ['.........yyyyyy.........', '.......yyylllyyyy.......', '......yyyyylyyyyyy......', '.....yylyyylyyyyyyy.....', '.....ylyyyylyyyyyyy.....', '.....yyyyyylyyyyyyy.....', '.....oooooooooooooo.....', '...yyyyyyyyyyyyyyyyyy...', '...oooooooooooooooooo...'], { y: '#FFC93C', l: '#FFF0B8', o: '#E8943A' }); } },
  casqueVR: { slot: 'yeux', name: "Casque virtuel", price: 160, get svg() { return cells(6, 10, ['....wwwwwwwwwwww....', '..wwwwwwwwwwwwwwww..', 'bbwkkkkkkkkkkkkkkwbb', 'bbwkccckkkkkkkkkkwbb', 'bbwkcckkkkkkmmkkkwbb', 'bbwkkkkkkkkmmmkkkwbb', 'bbwkkkkkwwkkkkkkkwbb', '..wwwwwww..wwwwwww..', '...wwwww....wwwww...'], { w: '#F1EBFA', k: '#35206F', c: '#4FE3FF', m: '#FF4FD8', b: '#8F6FE0' }); } },
  collierCoquillages: { slot: 'cou', name: "Collier de coquillages", price: 110, get svg() { return cells(6, 19, ['cc................cc', '.ccc............ccc.', '..ppp..........ppp..', '..plpccwwwwwwccplp..', '...ppcwllwwllwcpp...', '......wlwwwwlw......', '......wwwyywww......', '.......wwyyww.......', '........wwww........'], { c: '#C9A06F', p: '#FF9CC4', l: '#FFE3F0', w: '#FFC9A0', y: '#FF8F6F' }); } },
  tiare: { slot: 'tete', name: "Tiare", price: 170, get svg() { return cells(4, 3, ['...........cc...........', '......y...yccy...y......', '.....ypy.yyppyy.ypy.....', '....yyyyyyppppyyyyyy....', '....ycyyycyyyycyyycy....', '....yyyyyyyyyyyyyyyy....', '....oooooooooooooooo....'], { y: '#FFD04F', o: '#E09A2F', c: '#8FF0FF', p: '#FF6FC4' }); } },
  cerises: { slot: 'tete', name: "Cerises", price: 90, get svg() { return cells(10, 0, ['......gg....', '....ggGGg...', '....b.b.....', '...bb..b....', '..bb...bb...', '.rrr...rrr..', 'rwrrr.rwrrr.', 'rrrrR.rrrrR.', 'rrrRR.rrrRR.', '.rRR...rRR..'], { g: '#5FCB7C', G: '#2F9A62', b: '#8A4B4A', r: '#FF4F73', R: '#C22F5B', w: '#FFC4D4' }); } },
  lunettesCitron: { slot: 'yeux', name: "Lunettes citron", price: 100, get svg() { return cells(7, 11, ['..yyyy......yyyy..', '.ywwwwy....ywwwwy.', 'ywlwwlwy..ywlwwlwy', 'ylllwllyyyylllwlly', 'ylllwllyyyylllwlly', 'ywlwwlwy..ywlwwlwy', '.ywwwwy....ywwwwy.', '..yyyy......yyyy..'], { y: '#F5B82F', w: '#FFF9D6', l: '#FFE05F' }); } },
  boa: { slot: 'cou', name: "Boa à plumes", price: 140, get svg() { return cells(4, 18, ['.pPp................pPp.', 'pPppPp............pPppPp', '.pppPppp........pppPppp.', '..PpppPpppPpppPpppPppp..', '...pPpppPpppPpppPpppP...', '.....pppp.pppp.pppp.....', '....pPp.................', '....ppPp................', '...pPppp................', '....ppp.................'], { p: '#FF6FC4', P: '#FFB5E3' }); } },
  bouffon: { slot: 'tete', name: "Bonnet de bouffon", price: 130, get svg() { return cells(4, 1, ['....y..............y....', '...yyy............yyy...', '....ppp..........ccc....', '...ppppp.pppccc.ccccc...', '..ppppppppppcccccccccc..', '..pp.pppppppccccccc.cc..', '.....pppppppccccccc.....', '....yyyyyyyyyyyyyyyy....', '....oooooooooooooooo....'], { p: '#FF5FB5', c: '#5B8FF0', y: '#FFD04F', o: '#E09A2F' }); } },
  poussinTete: { slot: 'tete', name: "Poussin sur la tête", price: 120, get svg() { return cells(10, 0, ['...yyyyyy...', '..yyyyyyyy..', '..ykyyyyky..', '..yyyooyyy..', '.yyyyooyyyy.', 'yyyyyyyyyyyy', 'yyllllllllyy', '.yyllllllyy.', 'nnnNnnNnnNnn', '.nnnnnnnnnn.'], { y: '#FFD04F', l: '#FFF0B8', k: '#2D1A62', o: '#FF8F3F', n: '#A8694F', N: '#D9A06B' }); } },
  lunettesHublot: { slot: 'yeux', name: "Lunettes d'inventeur", price: 130, get svg() { return cells(7, 12, ['...bbbb....bbbb...', '.bbyyyybbbbyyyybb.', 'byy....bbbb....yyb', 'byy....bbbb....yyb', 'byy....bbbb....yyb', '.bbyyyybbbbyyyybb.', '...bbbb....bbbb...'], { b: '#9A5B3F', y: '#FFC93C' }); } },
  noeudCadeau: { slot: 'cou', name: "Nœud de cadeau", price: 100, get svg() { return cells(5, 19, ['..rrrr..........rrrr..', '.rRRRrrr......rrrRRRr.', '.rRRRRrrrrwwrrrrRRRRr.', '.rRRRRrrrrwwrrrrRRRRr.', '.rRRRrrr.rrrr.rrrRRRr.', '..rrrr..rrrrrr..rrrr..', '.......rrr..rrr.......', '......rrrr..rrrr......', '......rr......rr......'], { r: '#F0406F', R: '#FF8FB0', w: '#FFD04F' }); } },
  laurier: { slot: 'tete', name: "Couronne de laurier", price: 110, get svg() { return cells(4, 5, ['...gg..............gg...', '..gGg.gg........gg.gGg..', '..ggggGg.gg..gg.gGgggg..', '...gGggggGgyygGggggGg...', '....gggg.ggoogg.gggg....'], { g: '#5FCB7C', G: '#C4F5B5', y: '#FFD04F', o: '#E8943A' }); } },
  gateauTete: { slot: 'tete', name: "Gâteau d'anniversaire", price: 140, get svg() { return cells(8, 0, ['...f...f...f....', '...y...y...y....', '...w...b...w....', '...w...b...w....', '..pppppppppppp..', '..pwppwpppwppp..', '..cccccccccccc..', '.pppppppppppppp.', '.ppwppppwpppwpp.', '.cccccccccccccc.', 'wwwwwwwwwwwwwwww'], { f: '#FF7F3F', y: '#FFD04F', w: '#FFFFFF', b: '#4FCBF0', p: '#FF8FC4', c: '#FFE3B5' }); } },
  masqueHeros: { slot: 'yeux', name: "Masque de héros", price: 90, get svg() { return cells(7, 12, ['vv..............vv', 'vvvvvv..vv..vvvvvv', 'vvv....vvvv....vvv', 'vvv....vvvv....vvv', 'vvv....vvvv....vvv', '.vvvvvvvvvvvvvvvv.', '..vvvvv....vvvvv..'], { v: '#FF4F73' }); } },
  collerette: { slot: 'cou', name: "Collerette", price: 120, get svg() { return cells(4, 18, ['..wwww............wwww..', '.wlwwlww........wwlwwlw.', 'wwlwwlwwlwwwwwwlwwlwwlww', '.wwlwwlwwlwwlwwlwwlwwlw.', '..w.ww.ww.ww.ww.ww.ww...'], { w: '#FFFFFF', l: '#C9BDEB' }); } },
  bigoudis: { slot: 'tete', name: "Bigoudis", price: 100, get svg() { return cells(6, 3, ['...pppp..cccc..pppp.', '...pwwp..cwwc..pwwp.', '.ppppppppccccppppppp', '.pwwpcccccwwcccccwwp', '.pppccwwcppppcwwccpp', '.pwwpcwwcpwwpcwwcwwp', '.ppp.cccc.pppp.ccc..'], { p: '#FF8FC4', c: '#6FD3F2', w: '#FFFFFF' }); } },
  papillonTete: { slot: 'tete', name: "Papillon posé", price: 120, get svg() { return cells(8, 1, ['vv.....kk.....vv', 'vccv..k..k..vccv', 'vcwcv..kk..vcwcv', 'vccccv.kk.vccccv', '.vccccvkkvccccv.', '..vvvvvkkvvvvv..', '..vpppvkkvpppv..', '..vpwppvvppwpv..', '...vppv..vppv...'], { v: '#5B3FC0', c: '#4FCBF0', w: '#FFFFFF', p: '#FF7FD0', k: '#3A2470' }); } },
  lunettesNeon: { slot: 'yeux', name: "Lunettes néon", price: 110, get svg() { return cells(7, 12, ['mmmmmmmmmmmmmmmmmm', 'mMMMMMMmmmmMMMMMMm', 'm......mmmm......m', 'm......m..m......m', 'c......c..c......c', 'cCCCCCCc..cCCCCCCc', '.cccccc....cccccc.'], { m: '#FF4FD8', M: '#FFB5EE', c: '#4FCBF0', C: '#C9F4FF' }); } },
  collierFleurs: { slot: 'cou', name: "Collier de fleurs", price: 110, get svg() { return cells(4, 17, ['.pp..................vv.', 'pppp................vvvv', 'pyyp.bb..........oo.vyyv', 'ppppbbbb.ppp.vvvoooovvvv', '.ppbbyybpppppvvvvoyyovv.', '....bbbbppyypvyyvoooo...', '.....bb.pppppvvvv.oo....', '.........ppp.vvv........'], { p: '#FF6FB0', y: '#FFF0A6', o: '#FF9F4F', b: '#5FD0F5', v: '#B98CFF' }); } },
  rameauCerisier: { slot: 'tete', name: "Rameau de cerisier", price: 110, get svg() { return cells(5, 2, ['.................pp...', '................pyyp..', '..pp.......pp...pyyp..', '.pyyp.....pyyp.b.pp...', '.pyyp.bb..pyyp.bb.....', '..pp.bbb...pp.bb..gg..', '.gg.bbbbbbbbbbbbbggG..', '.gGgbbbbbbbbbbbbbbg...'], { p: '#FF9FCF', y: '#FFF3B8', b: '#8A5038', g: '#5FCB7C', G: '#A6E89A' }); } },
  casqueGladiateur: { slot: 'tete', name: "Casque de gladiateur", price: 160, get svg() { return cells(7, 0, ['.....rrrrrrrr.....', '...rrRrRrRrRrrr...', '..rRrRrRrRrRrRrr..', '.rrRr.oooooo.rRrr.', '.rRr.oyyyyyyo.rRr.', '....oywwyyyyyo....', '...oywyyyyyyyyo...', '..oyyyyyyyyyyyyo..', '..oyyyyyyyyyyyyo..', '.oooooooooooooooo.'], { r: '#E8405F', R: '#FF8A9A', o: '#D98F35', y: '#FFC93C', w: '#FFF6D0' }); } },
  lunettesChat: { slot: 'yeux', name: "Lunettes œil de chat", price: 110, get svg() { return cells(6, 11, ['ppp..............ppp', 'pwppp..........pppwp', '.pppppppp..pppppppp.', '..pp....pppp....pp..', '..pp....p..p....pp..', '..pp....p..p....pp..', '...pppppp..pppppp...'], { p: '#FF5FA8', w: '#FFFFFF' }); } },
  foulardPois: { slot: 'cou', name: "Foulard à pois", price: 90, get svg() { return cells(6, 18, ['rrrrrrrrrrrrrrrrrrrr', '.rrwwrrrrwwrrrrwwrr.', '..rwwrrrrwwrrrrwwr..', '...rrrrrrrrrrrrrr...', '.....rrwwrrwwrr.....', '.......rrrrrr.......', '.........rr.........'], { r: '#4F9FE8', w: '#FFFFFF' }); } },
  nuagePluie: { slot: 'tete', name: "Petit nuage", price: 130, get svg() { return cells(6, 0, ['......wwwww.........', '...wwwwwwwwww.www...', '..wwwwwwwwwwwwwwww..', '.wwwwwwwwwwwwwwwwww.', '.wwwwwwwwwwwwwwwwww.', '..lllllllllllllllll.', '...b....b....b...b..', '...b....b....b...b..'], { w: '#FFFFFF', l: '#C9D3F5', b: '#4FBFF0' }); } },
  livreOuvert: { slot: 'tete', name: "Livre ouvert", price: 100, get svg() { return cells(6, 3, ['..wwwwwww..wwwwwww..', '.wwwwwwwwwwwwwwwwww.', '.wggggggwwwwggggggw.', '.wwwwwwwwggwwwwwwww.', 'rwggggwwwggwwggggwwr', 'rwwwwwwwwggwwwwwwwwr', 'rrrrrrrrrrrrrrrrrrrr'], { w: '#FFFDF2', g: '#B9AEE0', r: '#E8508F' }); } },
  pansement: { slot: 'yeux', name: "Pansement", price: 60, get svg() { return cells(16, 6, ['.pp.....pp.', 'pppp...pppp', '.pppp.pppp.', '..ppwwwpp..', '...wwrww...', '..ppwwwpp..', '.pppp.pppp.', 'pppp...pppp', '.pp.....pp.'], { p: '#FF9FC4', w: '#FFFFFF', r: '#FF4F7F' }); } },
  stethoscope: { slot: 'cou', name: "Stéthoscope", price: 120, get svg() { return cells(5, 17, ['bbb................bbb', '.bbbb............bbbb.', '...bbbbb......bbbbb...', '......bbbbbbbbbb......', '.........bbbb.........', '...........bbb........', '............bbb.......', '...........sssss......', '..........sswwwss.....', '..........swwpwws.....', '..........sswwwss.....', '...........sssss......'], { b: '#4F7FF0', s: '#A9B5DE', w: '#FFFFFF', p: '#FF8FC4' }); } },
  corneLicorne: { slot: 'tete', name: "Corne de licorne", price: 140, get svg() { return cells(8, 0, ['.......ww.......', '.......wy.......', '......wyyy......', '......yypp......', '......pwwy......', '.....wwyyyp.....', '.....yyyppw.....', '.....yppwwy.....', '.rr.pwwwyyyp.bb.', 'rwrrryyyyyyblbbb', '.rrgggrrbbgggbb.'], { w: '#FFFFFF', y: '#FFE08A', p: '#FFB5DA', r: '#FF8FC4', b: '#B98CFF', l: '#FFFFFF', g: '#7FD98A' }); } },
  detective: { slot: 'tete', name: "Chapeau de détective", price: 130, get svg() { return cells(5, 1, ['.........rr..rr.......', '.........rrrrrr.......', '......aaabbrrbbaaa....', '.....abbbabbbbabbba...', '....aaaaaaaaaaaaaaaa..', '....abbbabbbbbbabbba..', '....abbbabbbbbbabbba..', '....aaaaaaaaaaaaaaaa..', '.ddddddddddddddddddddd', 'dddd.bba........abb.dd', '.....bba........abb...', '.....bba........abb...', '......b..........b....'], { a: '#7F72BA', b: '#C9BDEB', d: '#5B4A95', r: '#FF6F9F' }); } },
  lunettesFraise: { slot: 'yeux', name: "Lunettes fraise", price: 110, get svg() { return cells(9, 11, ['..ggg....ggg..', '.ggGgg..ggGgg.', 'rrrrrrrrrrrrrr', 'rwppprrrwpppyr', 'rppppprrpppppr', 'rpppppRRpppppr', '.rpppR..rpppR.', '..RRR....RRR..'], { g: '#5FCB7C', G: '#C4F5B0', r: '#F2456F', R: '#B52A5A', w: '#FFFFFF', y: '#FFE27A' }); } },
  giletSauvetage: { slot: 'cou', name: "Gilet de sauvetage", price: 120, get svg() { return cells(7, 18, ['.oooo........oooo.', 'ooOooo......oooOoo', 'ooOoooo....ooooOoo', 'ooOooooo..oooooOoo', 'wwwwwwwwkkwwwwwwww', 'ooOooooo..oooooOoo', 'ooOooooo..oooooOoo', 'wwwwwwwwkkwwwwwwww', 'ooOooooo..oooooOoo', '.oooooo....oooooo.'], { o: '#FF8A3C', O: '#FFC08A', w: '#FFF6E0', k: '#4B3A95' }); } },
  coquille: { slot: 'tete', name: "Coquille d'œuf", price: 90, get svg() { return cells(7, 2, ['.......wwww.......', '.....wwwwwwww.....', '....wwWWwwwwwww...', '...wwWWwwpppwwww..', '..wwwWwwwpppwwwww.', '..wbbwwwwpppwwwww.', '.wwbbwwwwwwwwbbww.', '.wwwwwwwwwwwwbbwww', '.ww.wwww.wwww.wwww', '.w...ww...ww...ww.'], { w: '#FFF3E0', W: '#FFFFFF', p: '#FFB5DA', b: '#8FDCF2' }); } },
  burgerTete: { slot: 'tete', name: "Chapeau burger", price: 130, get svg() { return cells(6, 1, ['.....bbbbbbbbbb.....', '...bbsbbbbsbbbbbb...', '..bbbbbsbbbbbsbbbb..', '.bbbbbbbbbbbbbbbbbb.', '.bbbbbbbbbbbbbbbbbb.', 'gggGgggggGggggGggggg', '.g.rrrrrrrrrrrrr.gg.', '.mmmmmmmmmmmmmmmmmm.', '.myyyymmmyyyymmmyym.', '.BBByBBBBByyBBBBBBB.', '..BBBBBBBBBBBBBBBB..'], { b: '#F2A85C', s: '#FFF3D3', g: '#6FCB6A', G: '#B5F0A0', r: '#F2456F', m: '#8A4B4A', y: '#FFD04F', B: '#E3914A' }); } },
  masqueSommeil: { slot: 'yeux', name: "Masque de sommeil", price: 80, get svg() { return cells(8, 13, ['.pppppppppppppp.', 'pPPpppppppppPPpp', 'pppppppppppppppp', 'pkpppkpppkpppkpp', 'ppkkkpppppkkkppp', '.pppppp..pppppp.', '..pppp....pppp..'], { p: '#8F6FE0', P: '#C9B0FF', k: '#FFFFFF' }); } },
  echarpeSerpent: { slot: 'cou', name: "Écharpe serpent", price: 140, get svg() { return cells(6, 18, ['..gggggggggggggggg..', '.gGgyygGGgyygGGgyyg.', 'gggggggggggggggggggg', '.gyygGGgyygGGgyygGg.', '..gggggggggggggggg..', '...ggg.......gggg...', '..gkggg......gGGg...', '..ggggg......yyyg...', '..kgggg......ggg....', '...ggg.......gg.....', '....r........g......', '...r.r..............'], { g: '#4FB57C', G: '#8FE3A0', y: '#FFD04F', k: '#2D1A62', r: '#FF4F7F' }); } },
  chapeauSapin: { slot: 'tete', name: "Chapeau sapin", price: 120, get svg() { return cells(8, 0, ['.......yy.......', '......yyyy......', '.......yy.......', '......gGgg......', '.....gGgrgg.....', '....gGggggbg....', '......gGgg......', '....gGgyggggg...', '...gGggggggrgg..', '.....gGgggg.....', '..gGgrggggybggg.', '.gGggggbggggggrg'], { y: '#FFD84F', g: '#3FA56A', G: '#8FE3A0', r: '#FF5F7F', b: '#6FD0F5' }); } },
  sushiTete: { slot: 'tete', name: "Sushi crevette", price: 110, get svg() { return cells(6, 3, ['...ooooooooooooooo..', '..oowwoowwoowwoowoor', '.oowwoowwoowwoowwoor', '.owwoowwnnnnowwoowrr', '.oooooownnnnooooooo.', '.wwwwwwwnnnnwwwwwww.', 'wwwWwwwwnnnnwwwWwwww', '.wwwwwWwnnnnwWwwwww.'], { o: '#FF934F', w: '#FFF3E6', W: '#D9CDEB', n: '#2F3F5F', r: '#FF4F6F' }); } },
  nezClown: { slot: 'yeux', name: "Nez de clown", price: 50, get svg() { return cells(14, 17, ['wrrr', 'rrrr', 'rrrR', '.RR.'], { r: '#FF3F5F', w: '#FFE3E8', R: '#C41F4F' }); } },
  plastron: { slot: 'cou', name: "Plastron de chevalier", price: 170, get svg() { return cells(8, 18, ['.ss..........ss.', 'sWWs........sWWs', 'sWssssssssssssss', 'ssWWsssyysssssss', '.sWsssyyyysssss.', '.sWssyyrryyssss.', '.sWsssyyyysssss.', '.sssWssyyssssss.', '..ddddddddddddd.', '..ssssssssssss..', '...dd.dddd.dd...'], { s: '#A9B5DE', W: '#F4F7FF', d: '#6B75B8', y: '#FFC93C', r: '#FF4F7F' }); } },
  // exclusifs : pas en vente, débloqués par l'amitié ou les succès (lock = comment les obtenir)
  fleursTete: { slot: 'tete', name: 'Couronne de fleurs', lock: 'Amitié niveau 6', get svg() { return cells(7, 5, [
    '.........www.........', '.....pppwwwwwppp.....', '....ppppwwywppppp....', '....ppypwwwwppypp....', '.cccpppppwwwpppppvvv.', 'cccccppp.....pppvvvvv', 'ccycc...........vvyvv', 'ccccc...........vvvvv', '.ccc.............vvv.'],
    { p: '#FF6FC4', w: '#FFFFFF', c: '#4FCBE8', v: '#B07AF0', y: '#FFD04F' }); } },
  aureole: { slot: 'tete', name: 'Auréole étoilée', lock: 'Amitié niveau 9', get svg() { return cells(5, 0, [
    '.....yyyyyyyyyyyy.....', '..yyyyhhhhhhhhyyyyyy..', '.yyy..............yyy.', '.yyy..............yyy.', 's.oyyyyyyyyyyyyyyyo..s', 'sss.oooooooooooooo.sss', '.s..................s.'],
    { y: '#FFD04F', h: '#FFF7D0', o: '#E8943A', s: '#4FE3FF' }); } },
  amitie: { slot: 'cou', name: "Écharpe de l'amitié", lock: 'Amitié niveau 3', get svg() { return cells(4, 19, [
    '..pppppppppppppppppppp..', '.pPppPppPppPppPppPppPpp.', '.pppppppppppppppppppppp.', '..ddPppPppPppPppPppPdd..', '....dddddrrddrrdddddd...', '........rwrrrrrr........', '........rwrrrrrr........', '........rrrrrrRr........', '.........rrrrRr.........', '..........rrRr..........', '...........rr...........'],
    { p: '#FF9CCB', P: '#FFE0F0', d: '#D95F9F', r: '#FF3F7F', R: '#B8245F', w: '#FFFFFF' }); } },
  colEtoile: { slot: 'cou', name: 'Col étoilé', lock: 'Succès « Un mois de constance »', get svg() { return cells(4, 19, [
    'yyyyyyyyyyyyyyyyyyyyyyyy', 'bbbbbbbbbbbbbbbbbbbbbbbb', '.bbybbbbbbbbbbbbbbbbybb.', '.byyybbbbbbybbbbbbbyyyb.', '..bybbbybbyyybbybbbbyb..', '...bbbyyybbybbyyybbbb...', '.....bbybbbbbbbybbb.....', '.......bbbbybbbbb.......', '.........byyyb..........', '..........yyy...........'],
    { b: '#4F5FC9', y: '#FFD04F' }); } },
  medaille: { slot: 'cou', name: 'Médaille de quête', lock: 'Succès « Quêteur »', svg: `<path d="M76 124L90 124L106 158L96 163Z" fill="#FF4FD8"/><path d="M124 124L110 124L94 158L104 163Z" fill="#4FE3FF"/><circle cx="100" cy="170" r="15" fill="#FFC46B"/><path d="${star(100, 170, 9)}" fill="#FFD99A"/>` },
  arcEnCiel: { slot: 'yeux', name: 'Lunettes arc-en-ciel', lock: 'Succès « Collection complète »', get svg() { return cells(6, 11, [
    'kkkkkkkkk..kkkkkkkkk', 'krrrrrrrkkkkrrrrrrrk', 'koooooookkkkoooooook', 'kywwyyyyk..kywwyyyyk', 'kgwgggggk..kgwgggggk', 'kccccccck..kccccccck', '.kvvvvvk....kvvvvvk.', '..kkkkk......kkkkk..'],
    { k: '#5B2E96', r: '#FF4F6D', o: '#FF9A4C', y: '#FFE27A', g: '#4FCB7C', c: '#4FCBE8', v: '#B07AF0', w: '#FFFFFF' }); } },
};

// ---------- Animaux (style doodle : contour dessiné) ----------
// Tous partagent la même silhouette, donc les cosmétiques vont à tout le monde.
const LINE = '#2D1A62';
const beak = '<path d="M93 114Q100 109 107 114Q100 124 93 114Z" fill="#f9c9a0" stroke="#2D1A62" stroke-width="3" stroke-linejoin="round"/>';
const pengBelly = '<path d="M100 90C126 90 142 118 142 148C142 180 124 198 100 198C76 198 58 180 58 148C58 118 74 90 100 90Z" fill="#fffdf8"/>';
const tummy = fill => `<ellipse cx="100" cy="166" rx="36" ry="36" fill="${fill}"/>`;
// Détail posé case par case sur la grille des 32 × 35 pixels (une lettre = une case de pal, '.' = vide), pour ce qui est trop fin
// pour le dessin vectoriel. Yeux : colonnes 12-13 et 18-19, lignes 15-16 ; joues : ligne 19, colonnes 10-11 et 20-21 ; le milieu passe entre 15 et 16.
// 200 / 32 et 220 / 35 en dur : PET_N et PET_M sont déclarés plus bas.
const cells = (c0, r0, rows, pal) => `<g stroke="none">${rows.map((s, j) => [...s].map((ch, i) => pal[ch] ?
  `<rect x="${(c0 + i) * 6.25}" y="${((r0 + j) * 220 / 35).toFixed(3)}" width="6.25" height="6.286" fill="${pal[ch]}"/>` : '').join('')).join('')}</g>`;
const smile = (r = 18) => cells(14, r, ['x..x', '.xx.'], { x: LINE });
const SPECIES = {
  pingouin: { name: 'Pingouin', dflt: 'Plume', price: 0, rarity: 'commun',
    story: ["Plume vient d'une banquise où il faisait trop froid pour lire dehors.", "Il a traversé l'océan sur un glaçon, un livre de poésie sous l'aile.", 'Depuis, il rêve d\'ouvrir une bibliothèque pour tous les animaux du jardin.'], body: '#a9b4d4', feet: '#f9c9a0', belly: pengBelly, face: beak },
  chat: { name: 'Chat', dflt: 'Mochi', price: 120, rarity: 'commun',
    story: ["Mochi dormait sur les piles de copies d'une vieille prof de maths.", 'À force de siestes sur les cahiers, il a appris les tables de multiplication par cœur.', "Il ne l'avouera jamais, mais il adore quand tu réussis un exercice difficile."], body: '#f8d6ad', feet: '#f8d6ad',
    back: '<path d="M140 190Q190 194 184 146Q182 130 170 134Q174 172 138 176Z" fill="#f8d6ad"/>',
    ears: '<path d="M52 96L56 40L96 64ZM148 96L144 40L104 64Z" fill="#f8d6ad"/><path d="M62 84L63 56L84 68ZM138 84L137 56L116 68Z" fill="#f9cdd9"/>',
    belly: tummy('#fff6ea'),
    face: '<path d="M88 64Q100 70 112 64M91 74Q100 78 109 74" stroke="#e2a874" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="100" cy="118" rx="16" ry="10" fill="#fff6ea"/><path d="M96 112H104L100 117Z" fill="#f2a3bb" stroke="#2D1A62" stroke-width="2" stroke-linejoin="round"/><path d="M100 117Q96 123 91 120M100 117Q104 123 109 120M56 110L74 113M56 120L74 117M144 110L126 113M144 120L126 117" stroke="#2D1A62" stroke-width="2" fill="none" stroke-linecap="round"/>' },
  lapin: { name: 'Lapin', dflt: 'Praline', price: 150, rarity: 'commun',
    story: ['Praline a grandi dans un potager rempli de carottes et de dictionnaires.', "Elle collectionne les mots compliqués comme d'autres collectionnent les trèfles.", 'Son mot préféré du moment : « persévérance ». Elle trouve qu\'il te va bien.'], body: '#e4d6ee', feet: '#e4d6ee',
    back: '<circle cx="160" cy="186" r="13" fill="#fff"/>',
    ears: '<ellipse cx="78" cy="42" rx="14" ry="38" transform="rotate(-12 78 42)" fill="#e4d6ee"/><ellipse cx="122" cy="42" rx="14" ry="38" transform="rotate(12 122 42)" fill="#e4d6ee"/><ellipse cx="78" cy="44" rx="6" ry="26" transform="rotate(-12 78 44)" fill="#f9cdd9" stroke-width="2"/><ellipse cx="122" cy="44" rx="6" ry="26" transform="rotate(12 122 44)" fill="#f9cdd9" stroke-width="2"/>',
    belly: tummy('#fdf8fc') + cells(11, 20, ['.......g.g', '......gggg', '.....oogg.', '....ooOg..', '...oOooo..', '..ooooO...', '.oOooo....', '.oooO.....', 'ooOo......', 'oo........'], { g: '#4FCB7C', o: '#FFA347', O: '#E07A2F' }),
    face: '<ellipse cx="100" cy="114" rx="5" ry="3.5" fill="#f2a3bb" stroke="#2D1A62" stroke-width="2"/><path d="M100 117Q96 123 91 120M100 117Q104 123 109 120" stroke="#2D1A62" stroke-width="2" fill="none" stroke-linecap="round"/>' },
  renard: { name: 'Renard', dflt: 'Caramel', price: 200, rarity: 'commun',
    story: ['Caramel connaît tous les raccourcis de la forêt, mais aucun pour les devoirs.', 'Petit, il voulait tout réussir sans effort… et ça n\'a jamais marché.', "Aujourd'hui, il préfère réviser avec toi, un petit pas à la fois."], body: '#FF9F5C', feet: '#6B3F62',
    back: cells(22, 13, ['.....www..', '....wwwww.', '...wwwwwww', '..rwwwwwww', '..rrwwrwwr', '.rrrrrrrrr', '.rrrRrrrrr', 'rrrRrrrrrr', 'rrRRrrrrr.', 'rrRrrrrrr.', 'rrrrrrrr..', 'rrrrrrr...', 'rrrrr.....'], { r: '#FF9F5C', R: '#E07A3F', w: '#FFF6EC' }),
    ears: cells(6, 3, ['.k.......', '.kk......', '.krk.....', '.rrrk....', '.rprrr...', '.rpprrr..', '.rppprrr.', '.rrpprrrr', '.rrrrrrrr'], { r: '#FF9F5C', p: '#FFD3C0', k: '#6B3F62' }) + cells(17, 3, ['.......k.', '......kk.', '.....krk.', '....krrr.', '...rrrpr.', '..rrrppr.', '.rrrpppr.', 'rrrrpprr.', 'rrrrrrrr.'], { r: '#FF9F5C', p: '#FFD3C0', k: '#6B3F62' }),
    belly: tummy('#FFF6EC') + cells(7, 17, ['.ww............ww.', 'wwwww........wwwww', 'wwwwwww....wwwwwww', '.wwwwwwwwwwwwwwww.', '..wwwwwwwwwwwwww..', '....wwwwwwwwww....'], { w: '#FFF6EC' }) + cells(17, 23, ['...g.', '.ggGg', 'gGggg', 'ggg..', 'm....'], { g: '#F2B53F', G: '#FFE27A', m: '#A8612F' }),
    face: cells(13, 17, ['..nn..', 'wwnnww', 'xwwwwx', '.xxxx.'], { w: '#FFF6EC', n: '#4B2A5E', x: '#4B2A5E' }) },
  hamster: { name: 'Hamster', dflt: 'Noisette', rarity: 'rare', body: '#f3c58f', feet: '#f9c9a0',
    story: ['Noisette range ses graines par ordre alphabétique dans ses joues.', "Elle a déjà couru l'équivalent de trois tours du monde dans sa roue.", 'Son secret, dit-elle : un petit tour de roue chaque jour.'],
    ears: '<circle cx="62" cy="70" r="16" fill="#f3c58f"/><circle cx="138" cy="70" r="16" fill="#f3c58f"/><circle cx="62" cy="70" r="8" fill="#f9cdd9" stroke-width="2"/><circle cx="138" cy="70" r="8" fill="#f9cdd9" stroke-width="2"/>',
    belly: tummy('#fff4e4') + cells(13, 23, ['..kk..', '.kwkk.', '.kwkk.', 'kwkkwk', 'kwkkwk', '.kkkk.'], { k: '#5B3A56', w: '#F1E4FB' }) + cells(11, 26, ['pp......pp', 'pp......pp'], { p: '#F9A9A0' }),
    hair: cells(12, 8, ['..bbbb..', '.bbllbb.', '.bbllbb.', '..bbbb..'], { b: '#D9935C', l: '#FFF4E4' }),
    face: '<ellipse cx="68" cy="124" rx="13" ry="10" fill="#fff4e4"/><ellipse cx="132" cy="124" rx="13" ry="10" fill="#fff4e4"/><ellipse cx="100" cy="114" rx="5" ry="3.5" fill="#f2a3bb" stroke="#2D1A62" stroke-width="2"/><path d="M100 117Q96 123 91 120M100 117Q104 123 109 120" stroke="#2D1A62" stroke-width="2" fill="none" stroke-linecap="round"/>' },
  ours: { name: 'Ourson', dflt: 'Cannelle', rarity: 'rare', body: '#c9a07a', feet: '#b88a64',
    story: ['Cannelle hiberne tout l\'hiver, mais garde toujours un livre près de son oreiller.', 'Il prépare le meilleur chocolat chaud de la forêt, idéal pour les soirs de révision.', "Pour lui, une bonne pause vaut autant qu'une heure de travail."],
    ears: '<circle cx="64" cy="66" r="17" fill="#c9a07a"/><circle cx="136" cy="66" r="17" fill="#c9a07a"/><circle cx="64" cy="66" r="8" fill="#ecd3b8" stroke-width="2"/><circle cx="136" cy="66" r="8" fill="#ecd3b8" stroke-width="2"/>',
    belly: tummy('#ecd3b8') + cells(11, 22, ['..mmmmmm..', '.mmhhmmmm.', 'oooooooooo', '.ohooooOo.', 'ohowwwwoOo', 'ohowmmwoOo', 'ohowwwwoOo', '.ohooooOo.', '..OOOOOO..'], { m: '#FFC93C', h: '#FFE9A8', o: '#E8873F', O: '#B85F2E', w: '#FFF7E6' }),
    hair: cells(14, 7, ['.b..', 'bb.b', '.bbb'], { b: '#A8734F' }),
    face: '<ellipse cx="100" cy="121" rx="17" ry="12" fill="#ecd3b8" stroke="#2D1A62" stroke-width="2.5"/><ellipse cx="100" cy="115" rx="6" ry="4" fill="#2D1A62"/><path d="M100 119V124M94 126Q100 130 106 126" stroke="#2D1A62" stroke-width="2" fill="none" stroke-linecap="round"/>' },
  rainette: { name: 'Rainette', dflt: 'Pistache', rarity: 'rare', body: '#a8d89a', feet: '#a8d89a',
    story: ['Pistache vit sur un nénuphar et compte les gouttes de pluie pour s\'entraîner au calcul.', 'Elle chante une petite chanson chaque fois qu\'elle apprend quelque chose.', "Son rêve : sauter d'un nénuphar à l'autre jusqu'à la lune."],
    ears: [72, 128].map(x => `<circle cx="${x}" cy="64" r="20" fill="#a8d89a"/><circle cx="${x}" cy="62" r="10" fill="#E3F7C9" stroke="none"/>`).join(''),
    belly: '<ellipse cx="100" cy="170" rx="38" ry="36" fill="#F6FBD9"/>' + cells(8, 17, ['.d............d.', 'ddd..........d..', '.d............d.', '................', 'd..............d', 'dd............dd', '................', '.d............d.'], { d: '#6FB56F' }),
    hair: cells(12, 2, ['...pp...', '.p.pp.p.', '.ppwwpp.', 'pppwwppp', '.pppppp.', 'gggggggg', '.gggggg.'], { p: '#FF8FC8', w: '#FFE27A', g: '#4FA86F' }),
    face: '<path d="M80 118Q100 134 120 118" stroke="#2D1A62" stroke-width="3" fill="none" stroke-linecap="round"/>' },
  panda: { name: 'Panda', dflt: 'Bambou', rarity: 'rare', body: '#fbfaf7', feet: '#8E5BB5', // pieds plus clairs que le contour, sinon on ne les voit pas
    story: ['Bambou mâche lentement : il dit que ça l\'aide à réfléchir.', "Il a appris la calligraphie avec une tige de bambou trempée dans l'encre.", 'Il trouve que tu avances à ton rythme, et que c\'est le meilleur.'],
    ears: '<circle cx="62" cy="68" r="16" fill="#2D1A62"/><circle cx="138" cy="68" r="16" fill="#2D1A62"/>',
    belly: '<ellipse cx="84" cy="105" rx="11" ry="13" transform="rotate(20 84 105)" fill="#2D1A62" stroke="none"/><ellipse cx="116" cy="105" rx="11" ry="13" transform="rotate(-20 116 105)" fill="#2D1A62" stroke="none"/><path d="M46 138Q100 128 154 138L156 160Q100 146 44 160Z" fill="#35206F" stroke="none"/>' + cells(14, 21, ['..GG...', '.GGgg.g', '...ggG.', '..GggGG', '.GGgg..', '..Gggl.', '...gg..', '...ll..', '...gg..', '...gg..', '...ll..', '...gg..'], { g: '#6FD98A', G: '#2F9F6A', l: '#C4F5B5' }),
    face: '<circle cx="85.5" cy="102.5" r="1.8" fill="#fff"/><circle cx="117.5" cy="102.5" r="1.8" fill="#fff"/><ellipse cx="100" cy="117" rx="5" ry="3.5" fill="#2D1A62"/><path d="M100 120Q96 126 91 123M100 120Q104 126 109 123" stroke="#2D1A62" stroke-width="2" fill="none" stroke-linecap="round"/>' },
  axolotl: { name: 'Axolotl', dflt: 'Corail', rarity: 'epique', body: '#f7bfd6', feet: '#f7bfd6',
    story: ["Corail vient d'un lac caché où l'eau brille comme du verre.", 'Elle peut faire repousser ses nageoires, mais elle préfère faire pousser des idées.', 'Elle sourit tout le temps, même quand les exercices sont difficiles.'],
    back: '<path d="M136 194Q180 212 198 172Q200 150 188 146Q184 168 148 172Z" fill="#F48FB9"/>' + cells(1, 9, ['....mm..', '...mmmm.', 'mm..mmmm', 'mmmm.mmm', '.mmmmmmm', '....mmmm', 'mm....mm', 'mmmmmmmm', '.mmmmmmm', '........', '..mmmmmm', '.mmmmmmm', 'mmmm.mmm', 'mm..mmm.'], { m: '#F0609F' }) + cells(23, 9, ['..mm....', '.mmmm...', 'mmmm..mm', 'mmm.mmmm', 'mmmmmmm.', 'mmmm....', 'mm....mm', 'mmmmmmmm', 'mmmmmmm.', '........', 'mmmmmm..', 'mmmmmmm.', 'mmm.mmmm', '.mmm..mm'], { m: '#F0609F' }),
    // trois branches fines de chaque côté, bien séparées
    ears: '',
    belly: tummy('#fde3ee') + cells(9, 10, ['...d......d...', '.d..........d.', '..............', '..............', '..............', '..............', '..............', '..............', '..............', 'd............d', '.d..........d.'], { d: '#F07FB0' }),
    face: smile() },
  koala: { name: 'Koala', dflt: 'Eucalyptus', rarity: 'epique', body: '#b9bfcc', feet: '#a3a9b8',
    story: ['Eucalyptus dort vingt heures par jour, mais les quatre autres sont très productives.', "Il a lu tous les livres de la bibliothèque de son arbre, deux fois.", 'Il dit que se reposer fait partie du travail, et il a bien raison.'],
    ears: [0, 1].map(m => `<g${m ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}><circle cx="50" cy="74" r="28" fill="#b9bfcc"/><path d="M26 66L18 56L34 56L34 44L46 52L54 42L60 54Z" fill="#F4F0FF" stroke="none"/><circle cx="52" cy="80" r="14" fill="#F7BFD6" stroke="none"/></g>`).join(''),
    belly: tummy('#eceef3') + cells(9, 22, ['.......gg.....', '..gg..gggg....', '.gGgg.gGg.....', '.ggGg.bgg.gg..', '...gb.b..gGgg.', '.....bb.bggGg.', '......bb..gg..', '......b.......', '.....bb.......'], { g: '#5FCB9C', G: '#2F9A7F', b: '#8A5A4A' }),
    face: '<ellipse cx="100" cy="118" rx="9" ry="12" fill="#5b5372" stroke="#2D1A62" stroke-width="2"/><path d="M92 135Q100 139 108 135" stroke="#2D1A62" stroke-width="2" fill="none" stroke-linecap="round"/>' },
  hibou: { name: 'Hibou', dflt: 'Sage', rarity: 'epique', egg: false, body: '#b99a7e', feet: '#f3c95e',
    story: ["Sage n'apparaît qu'aux élèves qui reviennent jour après jour.", 'Il a veillé sur des générations d\'élèves pendant leurs soirées de révision.', 'Son conseil le plus précieux : « Dors bien la veille de l\'examen. »'],
    ears: '<path d="M58 90L54 44L86 66ZM142 90L146 44L114 66Z" fill="#b99a7e"/>',
    belly: tummy('#f3e4cf') + '<circle cx="82" cy="102" r="18" fill="#FFFAF0" stroke="none"/><circle cx="118" cy="102" r="18" fill="#FFFAF0" stroke="none"/>' + cells(11, 22, ['..b....b..', '.bbb..bbb.', '..........', 'b...bb...b', 'bb.bbbb.bb', '..........', '..b....b..', '.bbb..bbb.', '..........', '....bb....', '...bbbb...'], { b: '#C08F66' }),
    back: [0, 1].map(m => `<g${m ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}><path d="M56 112Q16 124 10 176Q22 174 24 186Q34 178 38 190Q52 178 60 160Z" fill="#8E6A56"/><path d="M52 122Q28 134 24 162Q38 160 54 142Z" fill="#D9B896" stroke="none"/></g>`).join(''),
    hair: cells(9, 7, ['ww..........ww', '.www......www.', '..wwww..wwww..', '....wwwwww....', '......ww......'], { w: '#F3E4CF' }),
    face: '<path d="M94 116L106 116L100 128Z" fill="#f3c95e" stroke="#2D1A62" stroke-width="2.5" stroke-linejoin="round"/>' },
  dragonnet: { name: 'Dragonnet', dflt: 'Braise', rarity: 'legendaire', body: '#a8dcc0', feet: '#8cc9a8',
    story: ["Braise est née d'un œuf tombé d'une étoile filante.", 'Ses flammes sont tièdes et sentent la cannelle, parfaites pour réchauffer le thé.', 'On raconte qu\'elle ne choisit que les élèves au cœur patient.'],
    back: [0, 1].map(m => `<g${m ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}><path d="M56 132Q34 128 24 146L16 126L4 128Q2 84 22 58Q44 74 58 104Z" fill="#B99AF5"/><path d="M52 118Q36 112 28 122L20 108Q18 88 26 74Q42 88 54 108Z" fill="#E7D9FF" stroke="none"/></g>`).join('') + '<path d="M138 198Q182 210 188 176L198 170L186 152L170 164L178 172Q172 186 140 184Z" fill="#a8dcc0"/>',
    ears: [0, 1].map(m => `<g${m ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}><path d="M78 66Q54 58 56 28Q74 36 92 60Z" fill="#FFC93C"/></g>`).join(''),
    belly: '<ellipse cx="100" cy="174" rx="36" ry="32" fill="#fdeaa9"/>' + cells(11, 24, ['dddddddddd', '..........', 'dddddddddd', '..........', 'dddddddddd', '..........', '.dddddddd.'], { d: '#F0BE5F' }) + cells(8, 11, ['.....d....d.....', '................', '................', '................', '................', '................', '................', '................', 'dd............dd', '.d............d.', '................', 'd..............d'], { d: '#5FBF96' }),
    hair: cells(13, 5, ['..oo..', '.oooo.', '.oooo.', 'oooooo', '..oo..', '..oo..'], { o: '#FF9A6B' }),
    face: cells(13, 17, ['.n..n.', 'x....x', '.xxxx.', '.w..w.'], { n: '#6FAE8C', x: LINE, w: '#FFF7FE' }) }, // narines, sourire, deux canines
  souris: { name: 'Souris', dflt: 'Gruyère', rarity: 'commun', body: '#d6cfe0', feet: '#f9c9a0',
    story: ['Gruyère habite derrière les étagères de la bibliothèque municipale.', 'La nuit, elle lit les livres que personne n\'emprunte, pour qu\'ils ne se sentent pas seuls.', 'Elle dit que les petits efforts, comme les petites souris, vont très loin.'],
    back: '<path d="M150 192Q198 198 186 158" fill="none" stroke-width="4"/>',
    ears: '<circle cx="56" cy="64" r="25" fill="#d6cfe0"/><circle cx="144" cy="64" r="25" fill="#d6cfe0"/><circle cx="56" cy="64" r="13" fill="#F4B5E8" stroke-width="2"/><circle cx="144" cy="64" r="13" fill="#F4B5E8" stroke-width="2"/>',
    belly: tummy('#f6f1fa') + cells(11, 22, ['.......yy.', '.....yyyy.', '...yyyoyy.', '.yyyyyyyy.', 'OOOOOOOOO.', 'yyoyyyyyy.', 'yooyyoyyy.', 'yyoyyyyoy.', 'yyyyyyyyy.'], { y: '#FFD04F', o: '#E8A53A', O: '#FFEDA8' }) + cells(9, 25, ['pp.........pp', 'pp.........pp'], { p: '#F4B5E8' }),
    face: cells(14, 17, ['.pp.'], { p: '#FF4FD8' }) + smile(18) },
  mouton: { name: 'Mouton', dflt: 'Nuage', rarity: 'peuCommun', body: '#fbf7ff', feet: '#5b5372',
    story: ['Nuage compte les étudiants pour s\'endormir, au lieu de l\'inverse.', 'Sa laine est si douce qu\'on en fait des coussins pour les longues soirées de révision.', 'Il croit que tout s\'apprend en douceur, une boucle après l\'autre.'],
    ears: '<ellipse cx="42" cy="98" rx="20" ry="9" transform="rotate(-20 42 98)" fill="#5b5372"/><ellipse cx="158" cy="98" rx="20" ry="9" transform="rotate(20 158 98)" fill="#5b5372"/>',
    hair: '<g fill="#fbf7ff"><circle cx="66" cy="70" r="14"/><circle cx="134" cy="70" r="14"/><circle cx="82" cy="58" r="15"/><circle cx="118" cy="58" r="15"/><circle cx="100" cy="50" r="16"/></g>' + cells(19, 6, ['.p.p.', 'ppypp', '.ppp.', '..p..'], { p: '#FF8FC9', y: '#FFD04F' }),
    belly: '<ellipse cx="100" cy="112" rx="32" ry="26" fill="#E7CFF5"/>' + tummy('#fffdfd') + cells(9, 22, ['.cc....cc...', 'c..c..c..c..', 'c.....c.....', '....cc....cc', '...c..c..c..', '...c.....c..', '.cc....cc...', 'c..c..c..c..'], { c: '#D9C6EE' }),
    back: [0, 1].map(m => `<g${m ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}><g fill="#fbf7ff"><circle cx="50" cy="88" r="15"/><circle cx="38" cy="114" r="17"/><circle cx="34" cy="144" r="17"/><circle cx="42" cy="174" r="17"/><circle cx="58" cy="194" r="14"/></g></g>`).join(''),
    face: '<path d="M94 116Q100 122 106 116" stroke="#2D1A62" stroke-width="2.5" fill="none" stroke-linecap="round"/>' },
  cochon: { name: 'Cochon', dflt: 'Rosette', rarity: 'peuCommun', body: '#FFCCE0', feet: '#FF9EC4',
    story: ['Rosette adore se rouler dans… les fiches de révision bien rangées.', 'Elle a une tirelire en forme d\'humain, pour changer.', 'Son astuce : récompenser chaque chapitre fini par une petite fraise.'],
    back: '<path d="M146 186Q172 196 180 180Q184 164 170 164Q160 168 168 178Q178 186 190 172" fill="none" stroke="#FF9EC4" stroke-width="8" stroke-linecap="round"/>',
    ears: '<path d="M56 86L56 44L92 66ZM144 86L144 44L108 66Z" fill="#FFCCE0"/><path d="M62 76L62 54L82 66ZM138 76L138 54L118 66Z" fill="#FF9EC4" stroke-width="2"/>',
    belly: tummy('#FFE6F0') + cells(8, 21, ['dd............', 'ddd...........', '.dd..........d', '............dd', '............dd', '..............', 'd.............', 'dd............'], { d: '#F28BB8' }),
    // groin : un rectangle arrondi plus foncé, deux narines verticales
    hair: cells(17, 6, ['.w.w..', 'wwwww.', '.wyyw.', 'wwyyww', '.wwww.', '..ww..'], { w: '#FFFFFF', y: '#FFD04F' }),
    face: cells(13, 17, ['.gggg.', 'gnggng', 'gnggng', '.gggg.'], { g: '#FF9EC4', n: '#B84A86' }) },
  poussin: { name: 'Poussin', dflt: 'Citron', rarity: 'peuCommun', body: '#FFD99A', feet: '#FFC46B',
    story: ['Citron est sorti de sa coquille un lundi matin, déjà prêt à apprendre.', 'Il pépie l\'alphabet à l\'envers pour impressionner ses amis.', 'Il trouve que chaque jour est une petite éclosion.'],
    hair: cells(9, 3, ['......www.....', '...wwwwwwww...', '..wlwwwwwwww..', '.wlwwcwwwwwww.', '.wlwwwwwcwwwW.', 'wwwwwwwwwwwwWW', 'wwwwwwwwwwwwWW', 'w.ww.www.ww.WW', '...w..w...w..W'], { w: '#FFF7E6', l: '#FFFFFF', W: '#E7CFE0', c: '#FFC9A0' }),
    belly: tummy('#fff3d6'),
    back: [0, 1].map(m => `<g${m ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}><path d="M54 128Q24 134 16 158Q30 158 32 166Q48 164 58 150Z" fill="#FFC46B"/></g>`).join(''),
    face: cells(14, 17, ['bbbb', '.dd.'], { b: '#FFA347', d: '#F07F2E' }) },
  chien: { name: 'Chien', dflt: 'Biscuit', rarity: 'peuCommun', body: '#e8c39e', feet: '#e8c39e',
    story: ['Biscuit rapporte les stylos que tu fais tomber sous le bureau.', 'Il a suivi un cours d\'obéissance et a fini premier de sa promo.', 'Pour lui, réviser c\'est comme une balade : on y va tous les jours.'],
    back: cells(23, 17, ['....bbb.', '...bbbbb', '...bbbbb', '...bbbbb', '..bbbbb.', '.bbbbb..', 'bbbbbb..', 'bbbbb...'], { b: '#a87a5a' }),
    belly: '<ellipse cx="100" cy="176" rx="34" ry="30" fill="#fbeedd"/>' + cells(17, 10, ['..bbb.', '.bbbbb', 'bbbbbb', 'bbbbbb', 'bbbbbb', 'bbbbbb', '.bbbb.'], { b: '#C99570' }) + cells(8, 23, ['rrrrrrrrrrrrrrrr', '.rrrrrrrrrrrrrr.', '......yyyy......', '......ywyy......', '.......yy.......'], { r: '#F2557F', y: '#FFC93C', w: '#FFF6D0' }),
    // oreilles tombantes devant la tête (dessinées après le corps), un os dans la gueule
    face: '<path d="M80 62Q50 50 30 72Q14 96 22 128Q36 132 44 114Q54 86 80 62Z" fill="#a87a5a"/><path d="M120 62Q150 50 170 72Q186 96 178 128Q164 132 156 114Q146 86 120 62Z" fill="#a87a5a"/>'
      + cells(12, 17, ['...xx...', '........', 'oo....oo', '.oooooo.', 'oo....oo'], { x: LINE, o: '#FFF7FE' }) },
  abeille: { name: 'Abeille', dflt: 'Miel', rarity: 'peuCommun', body: '#FFD99A', feet: '#4B1A72',
    story: ['Miel butine les fleurs du jardin et les idées de tes cahiers.', 'Elle connaît une danse pour dire où trouver les meilleures formules.', 'Sa devise : travailler ensemble, c\'est plus sucré.'],
    back: [0, 1].map(m => `<g${m ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}><path d="M58 120Q18 110 6 80Q8 56 30 60Q54 74 64 108Z" fill="#BFF0FF"/><path d="M58 124Q28 128 14 150Q18 170 36 164Q54 152 62 136Z" fill="#D9F7FF"/><path d="M50 106Q28 92 20 74Q36 76 52 100Z" fill="#FFFFFF" stroke="none"/></g>`).join(''),
    ears: '<path d="M86 60Q78 36 66 30M114 60Q122 36 134 30" fill="none" stroke-width="6"/><circle cx="64" cy="28" r="9" fill="#FFC46B"/><circle cx="136" cy="28" r="9" fill="#FFC46B"/>',
    belly: '<path d="M46 142H154V154H46ZM48 168H152V180H48ZM58 193H142V202H58Z" fill="#4B2A6E" stroke="none"/>' + cells(9, 20, ['w.ww.ww.ww.ww.', 'wwwwwwwwwwwwww', '.ww.ww.ww.ww.w'], { w: '#FFF7E0' }),
    face: smile() },
  loutre: { name: 'Loutre', dflt: 'Galet', rarity: 'epique', body: '#b08a6e', feet: '#8e6a52',
    story: ['Galet garde toujours son caillou préféré dans sa poche de fourrure.', 'Il fait la planche sur la rivière en relisant ses notes.', 'Il te tient la main quand les révisions font des vagues.'],
    back: '<path d="M146 190Q192 196 190 168Q170 184 148 178Z" fill="#b08a6e"/>',
    ears: '<circle cx="64" cy="70" r="10" fill="#b08a6e"/><circle cx="136" cy="70" r="10" fill="#b08a6e"/>',
    belly: tummy('#f2e1cc') + cells(11, 23, ['...llll...', '..lpppppp.', '.lppPppPpp', '.ppPppPppp', '.pPppPpppo', '..ppPppoo.', '...pppoo..'], { l: '#FFE3F0', p: '#FF9CC4', P: '#FFD0E4', o: '#D95F9F' }) + cells(9, 25, ['bb..........bb', 'bb..........bb', 'bb..........bb'], { b: '#8E6A52' }),
    hair: cells(14, 8, ['.b..', 'bb.b', '.bbb'], { b: '#8E6A52' }),
    face: '<ellipse cx="100" cy="121" rx="18" ry="12" fill="#f2e1cc" stroke="#2D1A62" stroke-width="2.5"/><ellipse cx="100" cy="116" rx="6" ry="4" fill="#2D1A62"/><path d="M66 118L80 120M66 126L80 124M134 118L120 120M134 126L120 124" stroke="#2D1A62" stroke-width="2" fill="none" stroke-linecap="round"/>' },
  raton: { name: 'Raton laveur', dflt: 'Filou', rarity: 'epique', body: '#a9a3b8', feet: '#5b5372',
    story: ['Filou lave soigneusement chaque idée avant de la ranger dans sa tête.', 'Son masque n\'est pas pour se cacher : c\'est pour réviser incognito.', 'Il ne vole qu\'une chose : les minutes perdues, pour te les rendre.'],
    back: '<path d="M136 200Q196 214 198 158Q198 122 178 122Q160 128 168 150Q172 176 138 180Z" fill="#a9a3b8"/>' + cells(24, 20, ['..kkkkkk', '..kkkkkk', '........', '........', '..kkkkkk', '..kkkkkk', '........', '........', '.kkkkkkk', 'kkkkkkk.', '........', 'kkk.....'], { k: '#4B3A6E' }),
    ears: '<path d="M54 92L58 46L92 66ZM146 92L142 46L108 66Z" fill="#a9a3b8"/><path d="M62 80L64 58L80 68ZM138 80L136 58L120 68Z" fill="#5b5372" stroke-width="2"/>',
    belly: tummy('#ecebf1') + '<path d="M62 102Q84 86 100 100Q116 86 138 102Q130 116 116 113Q100 106 84 113Q70 116 62 102Z" fill="#4B1A72" stroke="none"/>',
    hair: cells(12, 8, ['ww....ww', '.ww..ww.', '..wwww..', '...ww...'], { w: '#ECEBF1' }),
    face: '<circle cx="85.5" cy="102.5" r="1.8" fill="#fff"/><circle cx="117.5" cy="102.5" r="1.8" fill="#fff"/><ellipse cx="100" cy="120" rx="5" ry="3.5" fill="#2D1A62"/><path d="M100 123Q96 129 91 126M100 123Q104 129 109 126" stroke="#2D1A62" stroke-width="2" fill="none" stroke-linecap="round"/>' },
  licorne: { name: 'Licorne', dflt: 'Opaline', rarity: 'legendaire', body: '#FFFAFF', feet: '#BFF6FF',
    story: ['Opaline est née au bout d\'un arc-en-ciel, entre deux nuages de craie.', 'Sa corne s\'allume doucement quand quelqu\'un comprend enfin un exercice.', 'Elle n\'apparaît qu\'à ceux qui croient en leurs rêves… et en leurs fiches.'],
    ears: '<circle cx="64" cy="66" r="15" fill="#FFFAFF"/><circle cx="136" cy="66" r="15" fill="#FFFAFF"/><circle cx="64" cy="66" r="7" fill="#F4B5E8" stroke-width="2"/><circle cx="136" cy="66" r="7" fill="#F4B5E8" stroke-width="2"/>',
    // corne cyan rayée et mèche arc-en-ciel sur le front
    hair: cells(13, 0, ['...bb.', '...lb.', '..lbb.', '..bbl.', '..blb.', '.lbbb.', '.bbbl.', '.bblbb', '.lbbbb'], { b: '#4FCBF0', l: '#E3FBFF' }) + cells(6, 7, ['.......rrrroo', '....rrrooooyy', '..rrrooyyyygg', '.rrooyygggbb.', '.rrooyggbbb..', 'rrooyygbb....', 'rrooygb......', 'rrooygb......', '.rrooyg......', '..rrooyg.....', '..rrooyg.....', '...rrooy.....', '....rroo.....'], { r: '#FF6FA8', o: '#FFA94D', y: '#FFE27A', g: '#8EE08A', b: '#4FE3FF', v: '#B98CFF' }),
    belly: tummy('#ffffff'),
    back: '<path d="M136 200Q190 214 190 166Q188 150 174 148Q180 180 140 184Z" fill="#FF8FC8"/>' + cells(24, 26, ['...bb', '..bbv', '.yygv', 'ooyg.', 'ooy..'], { o: '#FFA94D', y: '#FFE27A', g: '#8EE08A', b: '#4FE3FF', v: '#B98CFF' }),
    face: smile() },
  phenix: { name: 'Phénix', dflt: 'Étincelle', rarity: 'legendaire', body: '#FF9A3C', feet: '#FFC46B',
    story: ['Étincelle renaît de ses cendres, et toi de tes mauvaises notes.', 'Ses plumes réchauffent la chambre les soirs d\'hiver.', 'Il sait qu\'un échec n\'est qu\'un nouveau départ, plus fort.'],
    // ailes levées en V et flammes à ses pieds
    back: cells(0, 3, ['r.........', 'rr........', 'ror..r....', 'rorr.rr...', 'royr.ror..', 'royorroyr.', 'rooyorroyr', '.royyooyyr', '.rooyyyyyo', '..rroyyyoo', '...rrooyoo', '....rroooo', '......rroo'], { r: '#F2453F', o: '#FF8A3C', y: '#FFD04F' }) + cells(22, 3, ['.........r', '........rr', '....r..ror', '...rr.rror', '..ror.ryor', '.ryorroyor', 'ryorroyoor', 'ryyooyyor.', 'oyyyyyoor.', 'ooyyyorr..', 'ooyoorr...', 'oooorr....', 'oorr......'], { r: '#F2453F', o: '#FF8A3C', y: '#FFD04F' }) + cells(22, 22, ['.......rr.', '......royr', '.....roybr', '...rrooyyr', '..rroooyr.', '.rrooyorr.', 'rroooorr..', 'rrrrrr....'], { r: '#F2453F', o: '#FF8A3C', y: '#FFD04F', b: '#4FCBF0' }),
    hair: cells(12, 1, ['...r....', '..rr.r..', 'r.rorrr.', 'rrroyrr.', '.royyor.', '.royyor.', '..oyyo..'], { r: '#F2453F', o: '#FF8A3C', y: '#FFE27A' }),
    belly: tummy('#FFD99A'),
    face: cells(14, 17, ['bbbb', '.dd.'], { b: '#FFE9A0', d: '#FFC46B' }) },
  kitsune: { name: 'Kitsune', dflt: 'Lumen', rarity: 'mythique', body: '#FBE9FF', feet: '#BFF6FF',
    story: ['Lumen est un esprit-renard qui veille sur les lanternes des bibliothèques.', 'Chaque queue représente cent ans de sagesse… et elle en a déjà quatre.', 'Elle te prête un peu de sa lumière quand tes yeux fatiguent.'],
    back: [0, 1].map(m => `<g${m ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}><g fill="#FBE9FF"><path d="M140 196Q200 196 194 140Q184 120 168 144Q166 180 140 186Z"/><path d="M140 196Q206 176 182 120Q168 104 160 132Q170 170 140 186Z" transform="rotate(-24 150 190)"/></g><path d="M194 140Q184 120 172 136Q182 142 194 140Z" fill="#4FE3FF" stroke-width="2.5"/></g>`).join(''), // deux queues de chaque côté
    ears: '<path d="M52 96L52 32L96 64ZM148 96L148 32L104 64Z" fill="#FBE9FF"/><path d="M58 80L58 46L80 62ZM142 80L142 46L120 62Z" fill="#8FF0FF" stroke-width="2"/>',
    belly: tummy('#ffffff') + cells(9, 17, ['m............m', 'mm..........mm', '..............', '..............', '.c..........c.', '.cc........cc.', '..cc..mm..cc..', '...ccmmmmcc...', '....cmwwmc....', '.....mmmm.....', '......mm......'], { m: '#FF4FD8', c: '#4FCBF0', w: '#FFFFFF' }),
    hair: cells(14, 5, ['..c...', '.cc...', '.ccc..', 'cclcc.', 'clwlc.', 'clwwc.', '.cllc.'], { c: '#4FCBF0', l: '#A6F0FF', w: '#FFFFFF' }),
    face: '<path d="M74 92L66 86M126 92L134 86" stroke="#FF4FD8" stroke-width="3" stroke-linecap="round"/>'
      + cells(13, 17, ['..pp..', 'x.xx.x', '.x..x.'], { p: '#FF4FD8', x: LINE }) }, // museau de chat en « w »
  nebuleuse: { name: 'Chat cosmique', dflt: 'Nébuleuse', rarity: 'mythique', body: '#5B2E96', feet: '#7A2380',
    story: ['Nébuleuse est tombée d\'une étoile filante, un soir de grande révision.', 'Elle ronronne à la fréquence exacte de la concentration.', 'Dans sa fourrure, on peut voir toutes les constellations que tu as apprises.'],
    back: '<path d="M140 194Q198 200 194 146Q190 118 166 128Q180 164 138 176Z" fill="#5B2E96"/>' + cells(0, 6, ['...y........................c...', '..yyy......................ccc..', '...y........................c...', '................................', '................................', '................................', '.p..............................', '................................', '................................', '................................', '.c..............................', 'ccc.............................', '.c............................y.', '................................', '................................', '................................', '................................', '................................', '..y.............................'], { y: '#FFE27A', c: '#4FE3FF', p: '#FF8FE6' }),
    ears: '<path d="M52 96L56 40L96 64ZM148 96L144 40L104 64Z" fill="#4B1A72"/><path d="M62 84L63 56L84 68ZM138 84L137 56L116 68Z" fill="#FF4FD8"/>',
    belly: cells(9, 10, ['...p......w...', '.pp...........', 'p...........c.', '..............', '..............', '..............', '..............', '..............', 'w............c', '...mmmmmm...cc', '..mmppppmmm..c', '.mppwwppppmm..', '.mpwyywpppcmm.', 'mmpwyywwppccm.', 'mmpppwwwppcccm', '.mmppppppccvcm', '.mccppppccvvm.', 'c.mccccccvvmm.', 'cc.mmcccvvmm.w', '.c...mmmmmm...'], { m: '#A8329F', p: '#FF6FD8', w: '#FFFFFF', y: '#FFE27A', c: '#4FCBF0', v: '#8F6FF0' }),
    face: '<circle cx="84" cy="104" r="7" fill="#4FE3FF"/><circle cx="116" cy="104" r="7" fill="#4FE3FF"/><path d="M96 113H104L100 118Z" fill="#FF8FE6"/><path d="M100 118Q96 124 91 121M100 118Q104 124 109 121M56 111L74 114M56 121L74 118M144 111L126 114M144 121L126 118" stroke="#D9BDEE" stroke-width="2" fill="none" stroke-linecap="round"/>' },
  sylve: { name: 'Esprit du jardin', dflt: 'Sylve', rarity: 'mythique', body: '#BFF6FF', feet: '#8FF0FF',
    story: ['Sylve est née dans un pot de fleurs oublié sur le rebord de ta fenêtre.', 'Chaque minute de révision fait grandir le petit champignon sur sa tête.', 'Le jour où tu réussiras ton examen, elle fleurira en entier.'],
    back: [0, 1].map(m => `<g${m ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}><path d="M58 122Q26 78 4 78Q0 110 22 128Q4 132 8 154Q30 166 60 146Z" fill="#8FE8A8"/><path d="M54 122Q34 96 16 90Q18 108 34 120Q48 128 54 130Z" fill="#E3FFD9" stroke="none"/></g>`).join('') + cells(0, 5, ['...y............................', '................................', '................................', '................................', 'y...............................', '...............................y', '................................', '................................', '................................', '................................', '................................', '................................', '................................', '................................', '................................', '................................', '................................', '.p............................y.', 'ppp.............................', '.p..............................'], { y: '#FFD04F', p: '#FF8FE6' }),
    hair: cells(12, 3, ['..mmmm..', '.mmwmmmm', 'mmmmmmwm', 'mwmmmmmm', '...ss...', '...ss...'], { m: '#FF4FD8', w: '#FFF7FE', s: '#FFF7FE' }), // petit champignon
    belly: tummy('#eafcff') + cells(8, 20, ['g..............g', 'gg.p........y.gg', '.ggppg..gggyygg.', '..ggpgggg..gyg..', '....gg..gg......', '.......pp.......', '......pwwp......', '......pwwp......', '.......pp.......'], { g: '#4FCB8A', p: '#FF6FC4', y: '#FFD04F', w: '#FFF7FE' }),
    face: '<path d="M90 118Q100 126 110 118" stroke="#2D1A62" stroke-width="3" fill="none" stroke-linecap="round"/>' },
  // compagnons d'événement (month : adoptables seulement pendant l'événement de ce mois) et de série (escargot, 60 jours)
  luciole: { name: 'Luciole', dflt: 'Lueur', rarity: 'peuCommun', egg: false, month: 7, price: 300, body: '#C9A6E4', feet: '#8E5BB5',
    story: ["Lueur s'est perdue un soir d'été en suivant la lumière d'une lampe de bureau.", 'Sa lanterne brille plus fort quand quelqu\'un apprend quelque chose de nouveau.', 'Elle dit que chaque heure de révision allume une étoile de plus dans le ciel.'],
    back: '<ellipse cx="36" cy="100" rx="40" ry="20" transform="rotate(32 36 100)" fill="#BFF6FF"/><ellipse cx="164" cy="100" rx="40" ry="20" transform="rotate(-32 164 100)" fill="#BFF6FF"/><ellipse cx="36" cy="146" rx="28" ry="14" transform="rotate(-22 36 146)" fill="#E3FBFF"/><ellipse cx="164" cy="146" rx="28" ry="14" transform="rotate(22 164 146)" fill="#E3FBFF"/>' + cells(1, 2, ['..y..........................', '.yyy.........................', '..y..........................', '.............................', '.............................', '..........................y..', 'y............................'], { y: '#FFD04F' }),
    ears: '<path d="M86 64Q78 38 64 30M114 64Q122 38 136 30" stroke="#2D1A62" stroke-width="5" fill="none"/><circle cx="64" cy="30" r="8" fill="#FFC46B"/><circle cx="136" cy="30" r="8" fill="#FFC46B"/>',
    belly: tummy('#FFF0A8') + cells(10, 20, ['..yyyyyyyy..', '............', '............', 'yyyyyyyyyyyy', '............', '............', '.yyyyyyyyyy.', '............', '............', '...yyyyyy...'], { y: '#FFC93C' }),
    face: '<path d="M93 117Q100 124 107 117" stroke="#2D1A62" stroke-width="3" fill="none" stroke-linecap="round"/>' },
  chauveSouris: { name: 'Chauve-souris', dflt: 'Minuit', rarity: 'rare', egg: false, month: 10, price: 400, body: '#8E5BB5', feet: '#74449B',
    story: ['Minuit dort la tête en bas dans le clocher, juste au-dessus de la salle d\'étude.', 'Elle révise la nuit et connaît tous les cours par cœur… à l\'envers.', 'Elle t\'a choisi parce que tu travailles même quand il fait nuit dehors.'],
    back: [0, 1].map(m => `<g${m ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}><path d="M58 104Q32 58 2 50Q10 78 2 100Q14 98 18 114Q28 110 34 128Q46 126 58 154Z" fill="#6B3FB5"/><path d="M52 112Q34 78 16 68Q20 82 16 92Q26 94 28 106Q38 106 42 120Q48 122 52 130Z" fill="#B58FF0" stroke="none"/></g>`).join(''),
    ears: '<path d="M56 92L48 28L92 62ZM144 92L152 28L108 62Z" fill="#8E5BB5"/><path d="M60 78L56 44L80 62ZM140 78L144 44L120 62Z" fill="#F4B5E8" stroke-width="2"/>',
    belly: tummy('#D3B5F5') + cells(12, 21, ['...yyy..', '..yy....', '.yy...w.', '.yy.....', '.yy.....', '..yy..y.', '...yyy..'], { y: '#FFD04F', w: '#FFFFFF' }),
    face: '<ellipse cx="100" cy="113" rx="5" ry="3.5" fill="#FF8FE6" stroke="#2D1A62" stroke-width="2"/><path d="M90 120L95 131L100 120ZM100 120L105 131L110 120Z" fill="#FFF7FE" stroke="#2D1A62" stroke-width="2"/>' },
  renardNeige: { name: 'Renard des neiges', dflt: 'Flocon', rarity: 'rare', egg: false, month: 12, price: 400, body: '#EEF3FF', feet: '#8F9FD6',
    story: ['Flocon est né pendant la plus grande tempête de neige de l\'hiver.', 'Il laisse des traces de pattes partout, même sur tes fiches de révision.', 'Il ne vient qu\'en décembre, quand les premiers flocons tombent.'],
    back: cells(22, 13, ['.....www..', '....wwwww.', '...wwwwwww', '..bwwwwwww', '..bbwwbwwb', '.bbbbbbbbb', '.bbbBbbbbb', 'bbbBbbbbbb', 'bbBBbbbbb.', 'bbBbbbbbb.', 'bbbbbbbb..', 'bbbbbbb...', 'bbbbb.....'], { b: '#DCE6FA', B: '#B5C4EB', w: '#FFFFFF' }),
    ears: cells(6, 3, ['.k.......', '.kk......', '.kwk.....', '.wwwk....', '.wpwww...', '.wppwww..', '.wpppwww.', '.wwppwwww', '.wwwwwwww'], { w: '#EEF3FF', p: '#FFC4E0', k: '#8F9FD6' }) + cells(17, 3, ['.......k.', '......kk.', '.....kwk.', '....kwww.', '...wwwpw.', '..wwwppw.', '.wwwpppw.', 'wwwwppww.', 'wwwwwwww.'], { w: '#EEF3FF', p: '#FFC4E0', k: '#8F9FD6' }),
    belly: tummy('#FFFFFF') + cells(7, 20, ['rrrrrrrrrrrrrrrrrr', 'RrRrRrRrRrRrRrRrRr', '.rrrrrrrrrrrrrrrr.', '............rrrr..', '............rRrR..', '............rrrr..', '............r.r...'], { r: '#6F8FE8', R: '#FFFFFF' }),
    face: cells(14, 17, ['nnnn', '.nn.', 'x..x', '.xx.'], { n: '#4B4A95', x: '#4B4A95' }) },
  escargot: { name: 'Escargot', dflt: 'Patience', rarity: 'legendaire', egg: false, body: '#B8F5E0', feet: '#4FE3B0',
    story: ["Patience n'a jamais été le plus rapide, mais il n'a jamais abandonné.", 'Sur sa coquille, chaque tour de spirale est une semaine de révision.', 'Il ne rejoint que les élèves qui reviennent 60 jours de suite : lentement, mais sûrement.'],
    back: '<path d="M120 196Q176 214 196 194L150 184Z" fill="#8FE8CF"/><circle cx="150" cy="138" r="48" fill="#FF9CD6"/><path d="M150 138Q158 130 160 142Q158 156 142 152Q128 142 138 124Q154 108 172 122Q186 144 172 166Q160 178 144 176" fill="none" stroke="#D94FA8" stroke-width="7" stroke-linecap="round"/>' + cells(26, 14, ['.w..', 'www.', '.w..', '....', '...w'], { w: '#FFFFFF' }),
    ears: '<path d="M84 66L72 28M116 66L128 28" stroke="#B8F5E0" stroke-width="10" stroke-linecap="round"/><circle cx="72" cy="26" r="9" fill="#B8F5E0"/><circle cx="128" cy="26" r="9" fill="#B8F5E0"/>',
    belly: tummy('#E6FFF6'),
    face: '<path d="M93 117Q100 124 107 117" stroke="#2D1A62" stroke-width="3" fill="none" stroke-linecap="round"/>' },
  herisson: { name: 'Hérisson', dflt: 'Noisette', rarity: 'peuCommun', egg: false, month: 11, price: 300, body: '#FFE3D3', feet: '#E8943A',
    story: ['Noisette ramasse les feuilles mortes pour en faire des marque-pages.', "Quand un examen approche, ses piquants se dressent… mais il reste calme pour toi.", "Il ne sort qu'en novembre, quand il fait assez frais pour réviser bien au chaud."],
    back: '<path d="M36 150L24 128L40 118L28 96L48 88L42 64L66 64L70 40L90 52L100 28L110 52L130 40L134 64L158 64L152 88L172 96L160 118L176 128L164 150Z" fill="#8E5BB5"/>' + cells(3, 12, ['.oo......................gg.', 'oooo....................gggg', '.ooo....................ggG.', '..o......................G..', '............................', '............................', '............................', '.gg.........................', 'ggG......................oo.', '.G......................oooo', '.........................oo.'], { o: '#FFA347', g: '#7FD98A', G: '#3FAF72' }),
    ears: '<circle cx="64" cy="72" r="11" fill="#FFE3D3"/><circle cx="136" cy="72" r="11" fill="#FFE3D3"/>',
    belly: tummy('#FFF7FE'),
    hair: cells(13, 2, ['...b.gg.', '...bgg..', '.rrbrrr.', 'rrrrrrrr', 'rwrrrrrr', 'rwrrrrrR', 'rrrrrrRR', '.rrrrRR.'], { b: '#7A3F4A', g: '#5FCB7C', r: '#FF5F7F', R: '#C93A62', w: '#FFC4D4' }),
    face: '<ellipse cx="100" cy="114" rx="6" ry="4.5" fill="#2D1A62"/>' },
  meduse: { name: 'Méduse', dflt: 'Opale', rarity: 'epique', egg: false, month: 8, price: 500, body: '#FFB8EE', feet: '#FF8FE6',
    story: ["Opale vient des abysses, là où la seule lumière est celle qu'on fabrique soi-même.", 'Elle brille un peu plus à chaque pomodoro terminé.', "Elle ne remonte à la surface qu'en août, pour voir le soleil et réviser avec toi."],
    back: '<path d="M56 140Q18 160 32 202M70 168Q48 192 62 216M130 168Q152 192 138 216M144 140Q182 160 168 202" stroke="#FF4FD8" stroke-width="10" fill="none" stroke-linecap="round"/>',
    ears: '<path d="M40 100Q100 -10 160 100Z" fill="#FF8FE6"/><circle cx="78" cy="56" r="7" fill="#FFF7FE"/><circle cx="118" cy="48" r="5" fill="#FFF7FE"/><circle cx="132" cy="70" r="6" fill="#FFF7FE"/>',
    belly: tummy('#FFE3F6') + cells(7, 20, ['pp..pp..pp..pp..pp', 'pppppppppppppppppp', '.pp..pp..pp..pp.p.', '..................', '...c.....w....c...', '..................', '......w.....c.....', '..................', '....c....c....w...'], { p: '#E07FE0', c: '#4FD0F5', w: '#FFFFFF' }),
    face: '<path d="M93 117Q100 124 107 117" stroke="#2D1A62" stroke-width="3" fill="none" stroke-linecap="round"/>' },
  phoque: { name: 'Phoque', dflt: 'Givre', rarity: 'peuCommun', egg: false, month: 1, price: 300, body: '#DCE3F2', feet: '#B9B4D0',
    story: ["Givre a grandi sur la banquise, là où les nuits d'hiver durent presque toute la journée.", "Il glisse sur le ventre jusqu'à son coin de lecture préféré, un igloo rempli de livres.", "Il ne nage jusqu'à toi qu'en janvier, pour commencer l'année en révisant ensemble."],
    back: '<path d="M146 192Q178 214 194 190Q180 188 174 174Q166 190 146 184Z" fill="#B9B4D0"/>',
    belly: tummy('#FBFCFF') + cells(8, 20, ['ss............s.', 'ss.............s', '...............s', 's...............', 'ss..............', '..............ss', '.s............ss'], { s: '#B0B4D6' }),
    hair: cells(12, 0, ['..ppyy..', '.pppyyy.', 'pppwyyyy', 'ppwwwyyy', 'cccwwbbb', 'ccccwbbb', '.cccbbb.', '..ccbb..'], { p: '#FF6FA8', y: '#FFD04F', c: '#4FCBF0', b: '#8F6FE0', w: '#FFFFFF' }),
    face: cells(13, 17, ['..xx..', '.wwww.', 'wpwwpw', '.wwww.'], { x: LINE, w: '#FBFCFF', p: '#9C95BE' }) }, // truffe et museau à points de moustaches
  inseparable: { name: 'Inséparable', dflt: 'Bisou', rarity: 'rare', egg: false, month: 2, price: 400, body: '#9FE6BC', feet: '#F4B5E8',
    story: ["Bisou ne supporte pas d'être seule : elle révise toujours à deux, et c'est toi qu'elle a choisi.", 'Elle glisse des petits cœurs dans les marges de tes cahiers quand tu as bien travaillé.', "Elle ne vient qu'en février, quand on fête ceux qu'on aime… et les fiches bien faites."],
    back: '<path d="M140 188Q176 212 192 194Q172 190 166 174Z" fill="#4FE3FF"/>',
    belly: tummy('#E2FAEA') + '<ellipse cx="100" cy="100" rx="44" ry="32" fill="#FF8FE6"/>' // masque rose de l'inséparable, cœur sur le ventre
      + cells(13, 24, ['.mm.mm', 'mmmmmm', '.mmmm.', '..mm..'], { m: '#FF4FD8' }),
    face: cells(14, 17, ['bbbb', '.dd.'], { b: '#FFD99A', d: '#FFA347' }) },
  hirondelle: { name: 'Hirondelle', dflt: 'Brise', rarity: 'peuCommun', egg: false, month: 3, price: 300, body: '#6F62C4', feet: '#C9A6E4',
    story: ["Brise a passé l'hiver au soleil, de l'autre côté de la mer.", 'Elle revient chaque année au même nid, comme toi à ton bureau chaque matin.', "Elle n'arrive qu'en mars : une hirondelle ne fait pas le printemps, mais chaque jour de révision le rapproche."],
    back: '<path d="M52 118L6 176L30 170L16 194L58 150Z" fill="#4B3D96"/><path d="M148 118L194 176L170 170L184 194L142 150Z" fill="#4B3D96"/>', // ailes pointues
    belly: '<ellipse cx="100" cy="168" rx="44" ry="38" fill="#FFF7FE"/>' + cells(15, 12, ['xx'], { x: '#FF6F91' }) + cells(11, 22, ['wwwwwwwwww', 'wlwwwwwwlw', 'wwlwwwwlww', 'wwwlrrlwww', 'wwwwrrwwww', 'wwwwwwwwww', 'bbbbbbbbbb'], { w: '#FFE9B8', l: '#D9A35F', r: '#FF4F8F', b: '#D9A35F' }),
    face: cells(13, 17, ['..xx..', '.rrrr.', '..rr..'], { x: LINE, r: '#FF6F91' }) }, // petit bec, gorge rousse
  faon: { name: 'Faon', dflt: 'Mousse', rarity: 'rare', egg: false, month: 4, price: 400, body: '#E3A77E', feet: '#8a6a7e',
    story: ['Mousse est né au fond des bois, un matin couvert de rosée.', "Ses taches blanches s'effacent un peu chaque fois qu'il apprend quelque chose : il grandit avec toi.", "Il ne sort de la forêt qu'en avril, quand les premières fleurs annoncent le printemps."],
    ears: '<ellipse cx="40" cy="80" rx="28" ry="12" transform="rotate(25 40 80)" fill="#E3A77E"/><ellipse cx="160" cy="80" rx="28" ry="12" transform="rotate(-25 160 80)" fill="#E3A77E"/><ellipse cx="40" cy="80" rx="16" ry="5" transform="rotate(25 40 80)" fill="#F4B5E8" stroke-width="2"/><ellipse cx="160" cy="80" rx="16" ry="5" transform="rotate(-25 160 80)" fill="#F4B5E8" stroke-width="2"/>',
    belly: tummy('#FBEEDD') + cells(7, 12, ['...ww........ww...', '...ww........ww...', '..................', '..................', '..................', '..................', '..................', '.ww............ww.', '.ww............ww.', '..................', 'ww..............ww', 'ww..............ww', '..................', '.ww............ww.', '.ww............ww.'], { w: '#FFF7FE' }),
    back: '<path d="M144 196Q172 200 176 174Q160 166 142 178Z" fill="#E3A77E"/><path d="M160 192Q172 190 172 178Q162 176 156 184Z" fill="#FFF7FE" stroke="none"/>',
    hair: cells(8, 3, ['..t..........t..', '..tt........tt..', '...t........t...', '...tt.pp.p..t...', '.bb.gpyyp.g.vv..', 'byybgpyypgyvyyv.', 'byyb.gpp.g.vyyv.', '.bb..g..g...vv..'], { t: '#A8694F', p: '#FF8FC9', y: '#FFE27A', b: '#8FD9FF', v: '#C9A6FF', g: '#5FCB7C' }),
    face: '<ellipse cx="100" cy="120" rx="15" ry="11" fill="#FBEEDD"/><ellipse cx="100" cy="115" rx="6" ry="4" fill="#2D1A62"/><path d="M100 119V124M94 126Q100 130 106 126" stroke="#2D1A62" stroke-width="2" fill="none" stroke-linecap="round"/>' },
  coccinelle: { name: 'Coccinelle', dflt: 'Grenadine', rarity: 'peuCommun', egg: false, month: 5, price: 300, body: '#35206F', feet: '#7A2380',
    story: ["Grenadine s'est posée un jour sur ta trousse, et elle n'en est jamais repartie.", 'Elle compte les points sur son dos pour réviser ses tables de multiplication.', "On dit qu'elle porte bonheur : elle ne vient qu'en mai, juste avant les examens."],
    ears: '<path d="M86 62Q80 40 68 34M114 62Q120 40 132 34" fill="none" stroke-width="4"/><circle cx="68" cy="32" r="7" fill="#FF5A7A"/><circle cx="132" cy="32" r="7" fill="#FF5A7A"/>',
    // tête sombre (les yeux deviennent clairs, comme le panda), élytres rouges à points
    belly: '<ellipse cx="100" cy="166" rx="56" ry="42" fill="#FF5A7A"/>' + cells(9, 20, ['.......kk.....', '..lll..kk.....', '.ll.kk.kk.kk..', '.l..kk.kk.kk..', '.......kk.....', '.......kk.....', '.kk....kk...kk', '.kk....kk...kk', '....kk.kk.kk..', '....kk.kk.kk..', '.......kk.....'], { k: '#2D1A62', l: '#FFB5C4' }),
    back: cells(0, 17, ['..ww.......', '.wllww.....', 'wllllww....', 'wlllllww...', 'wllwlllww..', '.wllwlllww.', '.wwllwllllw', '..wwllllllw', '....wwwwwww'], { w: '#FFFFFF', l: '#C9EDFF' }) + cells(21, 17, ['.......ww..', '.....wwllw.', '....wwllllw', '...wwlllllw', '..wwlllwllw', '.wwlllwllw.', 'wllllwllww.', 'wllllllww..', 'wwwwwww....'], { w: '#FFFFFF', l: '#C9EDFF' }),
    face: smile(18).replace(/#2D1A62/g, '#FF8FE6') },
  crabe: { name: 'Crabe', dflt: 'Sable', rarity: 'rare', egg: false, month: 6, price: 400, body: '#FF8F70', feet: '#E86A55',
    story: ["Sable vit dans une flaque au pied d'un phare, entre deux coquillages.", "Il avance de côté, mais il avance toujours : c'est ce qui compte.", "Il ne quitte la plage qu'en juin, pour t'aider à tenir jusqu'aux vacances."],
    back: '<path d="M46 170L14 178M48 186L18 200M154 170L186 178M152 186L182 200" stroke="#E86A55" stroke-width="8" fill="none" stroke-linecap="square"/>' + cells(0, 5, ['.rrr...rr.', 'rlrr...rrr', 'rlrr..rrrr', 'rrrr..rrrr', 'rrrrrrrrrr', 'rrrrrrrrr.', '.rrrrrrr..', '...rrrr...', '....rrr...', '.....rrr..', '......rrr.'], { r: '#FF7F62', l: '#FFD9C4' }) + cells(22, 5, ['.rr...rrr.', 'rrr...rrlr', 'rrrr..rrlr', 'rrrr..rrrr', 'rrrrrrrrrr', '.rrrrrrrrr', '..rrrrrrr.', '...rrrr...', '...rrr....', '..rrr.....', '.rrr......'], { r: '#FF7F62', l: '#FFD9C4' }),
    belly: tummy('#FFE3CF') + cells(9, 10, ['d...........d.', '.............d', '..............', '..............', '..............', '..............', '..............', 'd............d', '.d..........d.'], { d: '#FFC2A3' }),
    hair: cells(12, 3, ['...yy...', '...yy...', 'yyyyyyyy', '.yyooyy.', '..yyyy..', '.yyyyyy.', '.yy..yy.'], { y: '#FFD04F', o: '#FF9A3C' }),
    face: smile() },
  castor: { name: 'Castor', dflt: 'Brindille', rarity: 'epique', egg: false, month: 9, price: 500, body: '#A86F52', feet: '#6E4A5E',
    story: ['Brindille construit son barrage brindille par brindille, comme toi tes révisions.', "Il garde toujours un crayon sur l'oreille, au cas où une idée passerait.", "Il ne vient qu'en septembre, à la rentrée, quand tout est encore à construire."],
    back: '<path d="M138 196Q146 166 180 156Q206 160 198 188Q180 214 138 196Z" fill="#6E4A5E"/><path d="M156 196L188 164M170 200L196 176M160 172L194 196" stroke="#8E6A7E" stroke-width="5"/>', // queue plate quadrillée
    ears: '<circle cx="64" cy="70" r="11" fill="#A86F52"/><circle cx="136" cy="70" r="11" fill="#A86F52"/>',
    hair: cells(17, 6, ['....ee', '...yye', '..yyy.', '.yyy..', 'wyy...', 'xw....'], { e: '#FF8FE6', y: '#FFC46B', w: '#FFD99A', x: LINE }), // crayon sur l'oreille
    belly: tummy('#E8C9A8') + cells(6, 24, ['.oooooooooooooooooo.', 'oeobbbbbbbbbbbbbboeo', 'oooebbbkbbbbbkbbbeoo', 'oeobbbbbbbkbbbbbboeo', '.oooooooooooooooooo.'], { o: '#C98F5F', b: '#D9A878', k: '#A8694F', e: '#FFE3B5' }),
    face: cells(13, 17, ['..xx..', 'x....x', '.xxxx.', '..ww..', '..ww..'], { x: LINE, w: '#FFFDF8' }) },
  canard: { name: 'Canard', dflt: 'Plouf', rarity: 'commun', body: '#D8C8E6', feet: '#FF9A3C',
    story: ["Plouf a quitté sa mare le jour où il a découvert qu'on pouvait aussi plonger dans un livre.", "En surface, il a l'air tranquille ; sous l'eau, ses petites pattes révisent à toute vitesse.", 'Les mauvaises notes glissent sur ses plumes : il se secoue un peu, et il recommence.'],
    back: '<path d="M138 192Q172 204 188 176Q194 156 176 152Q180 168 166 170Q152 172 142 170Z" fill="#8F78B8"/>', // queue en croc
    // tête verte de colvert et collier blanc
    belly: '<path d="M100 59C132 59 152 92 157 126Q100 138 43 126C48 92 68 59 100 59Z" fill="#4DB79A"/><path d="M43 124Q100 136 157 124L159 137Q100 154 41 137Z" fill="#FFF7FE"/><ellipse cx="100" cy="178" rx="36" ry="27" fill="#F6EEFB"/>',
    hair: cells(12, 3, ['....vv..', '..wvvv..', '.wwvvvv.', '.wuuvuuv', '..uuuuu.', '..uuuu..'], { v: '#4DB79B', u: '#4CB699', w: '#9BE0CC' }), // houppette
    face: cells(12, 17, ['.hooooo.', 'hooooooo', 'oooooooo', '.dddddd.'], { h: '#FFD08A', o: '#FF9A3C', d: '#D9692E' })
      + [['#FFAC58', '#FF9A3D'], ['#FFA950', '#FF973A']].map(([h, o], m) => cells(m ? 17 : 8, 31, ['.hhhhh.', 'hhhhhhh', 'odoodoo', 'o.ooo.o'], { h, o, d: '#D9692E' })).join('') }, // pattes palmées (moins de 16 pixels par teinte : softPx ne les ombre pas)
  tortue: { name: 'Tortue', dflt: 'Olive', rarity: 'peuCommun', body: '#D3E08C', feet: '#B4C86A',
    story: ["Olive transporte toute sa bibliothèque dans sa carapace, et il reste de la place pour toi.", "Elle est arrivée dernière à une course célèbre… parce qu'elle s'était arrêtée pour lire.", "Elle le sait mieux que personne : une page par jour, et on finit par faire le tour du monde."],
    // carapace en dôme derrière lui, une écaille par lettre (moins de 16 pixels par teinte : softPx ne les ombre pas)
    back: '<ellipse cx="100" cy="116" rx="90" ry="86" fill="#2F8F8A"/>' + [['#A6F0DA', '#9DEBD3', '#93E4CB', '#88DCC2'], ['#86DAC1', '#7CD2B8', '#72C9AF', '#68C0A6']].map(([a, b, c, d], m) =>
      `<g${m ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}>${cells(3, 6, ['..........aaa', '.........aaaa', '.....bb......', '....bbbb.....', '...bbbb......', '....bb.......', '.............', '.ccc.........', 'cccc.........', 'cccc.........', 'ccc..........', '.............', 'dd...........', 'dd...........', 'dd...........', 'dd...........', '.............', '.aa..........', '.aa..........'], { a, b, c, d })}</g>`).join(''),
    belly: '<ellipse cx="100" cy="172" rx="42" ry="34" fill="#FFF0C4"/><path d="M100 140V206M60 162H140M60 184H140" stroke="#E3C078" stroke-width="5"/>', // plastron
    face: cells(13, 10, ['.gg...', 'ggg.gg', '.g..gg'], { g: '#A9C060' }) + smile(18) },
  capybara: { name: 'Capybara', dflt: 'Yuzu', rarity: 'rare', body: '#C48A5C', feet: '#7A4E4A',
    story: ["Yuzu a passé son enfance dans une source chaude, à regarder tomber la neige.", "Tout le monde vient s'asseoir à côté de lui : même les fiches les plus difficiles s'y sentent bien.", "La mandarine sur sa tête n'est jamais tombée. Son secret : respirer, et faire une chose à la fois."],
    ears: '<circle cx="55" cy="72" r="11" fill="#C48A5C"/><circle cx="145" cy="72" r="11" fill="#C48A5C"/>',
    hair: cells(11, 1, ['......lll.', '....kllll.', '..ohookoo.', '.ohhooooo.', 'ohhppppppp', 'pppppppqqs', 'qqqqqqqsss', '.qqqqssss.'], { k: '#7A4E4A', l: '#6CCB8E', o: '#FFAA4E', p: '#FFA347', q: '#FB9A3E', s: '#E8803A', h: '#FFE0A8' }), // mandarine
    belly: '<ellipse cx="100" cy="184" rx="38" ry="22" fill="#E0B488"/>',
    // gros museau carré, paupières lourdes
    face: cells(10, 14, ['.ddd....ddd.'], { d: '#8A5A4C' })
      + cells(10, 17, ['..mmmmmmmm..', '.mmmmmmmmmm.', 'mmmmxmmxmmmm', 'mmmmmmmmmmmm', 'mmmxmmmmxmmm', 'mmmmxxxxmmmm', '.mmmmmmmmmm.', '..mmmmmmmm..'], { m: '#9A6650', x: LINE }) },
  paresseux: { name: 'Paresseux', dflt: 'Tilleul', rarity: 'epique', body: '#B8977C', feet: '#8A6A58',
    story: ['Tilleul a mis trois jours à descendre de son arbre pour venir te voir.', "Il lit une page par heure, mais il n'en a jamais oublié une seule.", 'Sa devise : « Doucement, c\'est déjà avancer. »'],
    // longs bras qui pendent jusqu'aux pieds, trois griffes au bout
    back: [0, 1].map(m => `<g${m ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}><path d="M60 104Q18 116 12 192Q22 204 38 196Q40 160 62 150Z" fill="#B8977C"/>${cells(1, 30, ['kkkkkk', 'kwkwkw', 'kwkwkw', '.w.w.w'], { k: '#8A6A58', w: '#FFF3DC' })}</g>`).join(''),
    hair: '<path d="M70 72Q74 46 92 52Q96 36 106 48Q124 42 128 70Q114 62 108 70Q100 60 92 70Q82 62 70 72Z" fill="#8A6A58"/>' + cells(16, 4, ['..vvv', '.vlvv', '.vvvv', 'vvv..', 'v....'], { v: '#5FC79A', l: '#B8F5E0' }), // frange en bataille, une feuille oubliée dedans
    belly: tummy('#CDB296'),
    // masque clair, bandes sombres qui descendent des yeux vers les joues, grosse truffe et large sourire
    face: cells(8, 11, ['....cccccccc....', '..cccccccccccc..', '.cccccccccccccc.', '.cccbbbccbbbccc.', '.ccbbbbccbbbbcc.', '.cbbbbbccbbbbbc.', 'bbbbbccnnccbbbbb', 'bbbcccnnnncccbbb', '.cccccccccccccc.', '..cccxccccxccc..', '...cccxxxxccc...', '...cccccccccc...'],
      { c: '#F6E6CF', b: '#8F6650', n: '#4B2A4A', x: LINE }) },
  griffon: { name: 'Griffon', dflt: 'Aurèle', rarity: 'legendaire', body: '#E0A05E', feet: '#FFC46B',
    story: ['Aurèle gardait un trésor dans la montagne : une bibliothèque entière.', 'Il a la patience du lion et le regard de l\'aigle : aucune faute ne lui échappe.', "Il a quitté son nid d'or pour toi, car le plus beau trésor, c'est ce que tu apprends."],
    // queue de lion à toupet, puis ailes déployées
    back: '<path d="M144 196Q190 204 186 180" fill="none" stroke-width="20"/><path d="M144 196Q190 204 186 180" fill="none" stroke="#E0A05E" stroke-width="9"/><path d="M184 188Q160 174 182 146Q206 168 184 188Z" fill="#FF4FD8"/>'
      + [0, 1].map(m => `<g${m ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}>${cells(0, 9, ['.a', 'aaa', 'aaaa', 'maaaa', 'mmaaaaa', 'mlaaaaaa', 'mlmaaaaaa', 'mlmaaaaaa', 'mlmmaaaaa', 'mlmlmaaaa', '.mmlmmaaa', '.mmlmlmaa', '...lmlmma', '...mmlmma', '.....lmmm', '.....mmmm'], { a: '#FFC46B', m: '#FF4FD8', l: '#FF8FE6' })}</g>`).join(''),
    ears: '<path d="M54 92L46 44L84 64ZM146 92L154 44L116 64Z" fill="#FFF3DC"/><path d="M60 78L56 58L74 68ZM140 78L144 58L126 68Z" fill="#FF8FE6" stroke="none"/>',
    hair: '<path d="M84 64Q74 44 84 30Q92 38 94 44Q92 24 102 14Q110 28 107 44Q112 36 122 32Q126 50 116 64Z" fill="#FF4FD8"/><path d="M94 62Q92 44 101 32Q108 46 106 62Z" fill="#FFC46B" stroke="none"/>',
    // tête d'aigle ivoire, dont les plumes tombent en pointes sur le poitrail fauve
    belly: tummy('#FFD99A') + cells(7, 10, ['.....wwwwwwww.....', '...wwwwwwwwwwww...', '..wwwwwwwwwwwwww..', '..wwwwwwwwwwwwww..', '.wwwwwwwwwwwwwwww.', '.wwwwwwwwwwwwwwww.', '.wwwwwwwwwwwwwwww.', 'wwwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwwwww', '.wwwwwwwwwwwwwwww.', '.www.wwwwwwww.www.', '..w...wwwwww...w..', '.......w..w.......'], { w: '#FFF6E8' }),
    face: cells(13, 17, ['.aaaa.', 'ahhaaa', 'aaaaaa', '.dddd.', '..dd..', '..dd..'], { a: '#FFB03A', h: '#FFE9A0', d: '#D97A2E' }) }, // bec crochu
  cerfEtoile: { name: 'Cerf des étoiles', dflt: 'Orion', rarity: 'mythique', body: '#3B2788', feet: '#8FF0FF',
    story: ['Orion traverse le ciel chaque nuit, sans jamais éteindre une seule étoile.', 'Une étoile naît au bout de ses bois à chaque leçon que tu comprends.', "S'il s'est arrêté chez toi, c'est qu'il a vu ta lampe allumée de très loin."],
    // grands bois lumineux : cœur clair, halo cyan, une étoile à chaque pointe
    ears: [0, 1].map(m => `<g${m ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}>${cells(0, 0, [
      '...t', '..tst......t', '.tswst....trt', '..tsco...trwrt', '...toco...trt', '..t..oco..oco', '.tptooccooco', 'tpwpddoododo', '.tptoo..oddo', '..t......oeo', '..........oeo', '...........oeo', '............o'],
      { c: '#F2FDFF', d: '#C4F7FF', e: '#8FF0FF', o: '#4FE3FF', t: '#4FE3FF', s: '#FFDD8A', r: '#FFE9A0', p: '#FF8FE6', w: '#FFFFFF' })}<ellipse cx="38" cy="86" rx="24" ry="11" transform="rotate(20 38 86)" fill="#3B2788"/><ellipse cx="38" cy="86" rx="13" ry="4" transform="rotate(20 38 86)" fill="#FF8FE6" stroke="none"/></g>`).join(''),
    belly: tummy('#5C4BC4') + cells(7, 10, ['........s.........', '.......sws........', '........s.........', '..................', '..................', '..................', '..................', '..................', '..................', '..................', '.................c', 'c.................', '...s.........c....', '..................', '.......c....s.....', 's...............s.', '....s.....c.......', '..................', '..c......s....c...', '.......c..........'],
      { s: '#FFD99A', w: '#FFFFFF', c: '#8FF0FF' }),
    face: cells(8, 13, ['...lll....lll...', '..llllllllllll..', '..llllllllllll..', '..llllllllllll..', '..llllmmmmllll..', '...lmmnnnnmml...', '....mmmnnmmm....', '....mmxmmxmm....', '.....mmxxmm.....', '......mmmm......'],
      { l: '#8573DE', m: '#F1E2FA', n: '#FF4FD8', x: LINE }) },
  vache: { name: 'Vache', dflt: 'Pâquerette', rarity: 'commun', body: '#FFF3FA', feet: '#8E5BB5',
    story: ["Pâquerette regardait passer les trains ; elle connaît tous les horaires par cœur.", "Elle rumine chaque leçon deux fois : c'est comme ça qu'on n'oublie rien.", "Elle t'a gardé la meilleure place du pré, à l'ombre, juste à côté d'elle."],
    back: '<path d="M150 180Q188 176 182 138" fill="none" stroke-width="13"/><path d="M150 180Q188 176 182 138" fill="none" stroke="#FFF3FA" stroke-width="6"/><circle cx="182" cy="134" r="10" fill="#8E5BB5"/>',
    ears: '<path d="M66 72Q46 60 52 38Q64 46 80 60ZM134 72Q154 60 148 38Q136 46 120 60Z" fill="#FFD99A"/><ellipse cx="42" cy="88" rx="20" ry="11" transform="rotate(16 42 88)" fill="#8E5BB5"/><ellipse cx="158" cy="88" rx="20" ry="11" transform="rotate(-16 158 88)" fill="#FFF3FA"/>',
    belly: '<path d="M52 82Q66 60 92 60Q98 92 82 112Q58 116 44 104Z" fill="#8E5BB5"/><path d="M161 132Q136 138 138 162Q144 180 156 176Q163 160 161 132Z" fill="#8E5BB5"/><ellipse cx="62" cy="178" rx="17" ry="14" fill="#8E5BB5"/>',
    hair: cells(17, 6, ['.ww.ww.', 'wwwwwww', '.wyyyw.', 'wwyyyww', '.wwwww.', '.ww.ww.'], { w: '#FF8FE6', y: '#FFC46B' }), // une pâquerette
    face: cells(10, 18, ['..pppppppp..', '.pppppppppp.', 'ppxppppppxpp', 'pppppppppppp', 'pppxppppxppp', '.pppxxxxppp.', '..pppppppp..'], { p: '#FFB3C7', x: LINE }) },
  lion: { name: 'Lion', dflt: 'Soleil', rarity: 'rare', body: '#FFCB7A', feet: '#E8A25C',
    story: ["Soleil avait le trac avant chaque rugissement ; il s'entraînait en cachette, le soir.", "Un jour, il a compris que le courage, c'est de commencer même quand on tremble.", "Avant tes contrôles, il rugit tout doucement pour te porter chance."],
    back: '<path d="M144 194Q186 196 184 164" fill="none" stroke-width="16"/><path d="M144 194Q186 196 184 164" fill="none" stroke="#FFCB7A" stroke-width="8"/><circle cx="184" cy="158" r="12" fill="#B5583F"/>'
      + `<g fill="#D9713F">${Array.from({ length: 14 }, (_, i) => { const a = i * Math.PI / 7; return `<circle cx="${(100 + 62 * Math.sin(a)).toFixed(1)}" cy="${(100 - 60 * Math.cos(a)).toFixed(1)}" r="20"/>`; }).join('')}</g><g fill="#D9713F" stroke="none"><circle cx="100" cy="100" r="66"/></g>`,
    ears: '<circle cx="56" cy="58" r="13" fill="#FFCB7A"/><circle cx="144" cy="58" r="13" fill="#FFCB7A"/>',
    belly: tummy('#FFF0D2'),
    hair: '<path d="M62 78Q66 50 100 44Q134 50 138 78Q126 70 118 80Q110 68 100 80Q90 68 82 80Q74 70 62 78Z" fill="#B5583F"/>',
    face: cells(11, 18, ['.wwwwwwww.', 'wwwnnnnwww', 'wwwwnnwwww', 'wxwwxxwwxw', 'wwxxwwxxww', '.wwwwwwww.'], { w: '#FFF6E8', n: '#A8487F', x: LINE }) },
  robot: { name: 'Robot', dflt: 'Boulon', rarity: 'epique', body: '#B9C6F2', feet: '#7F8CC9',
    story: ["Boulon a été construit pour calculer, mais il préfère de loin les histoires.", "Son bouton rose ne sert à rien : il aime juste qu'on appuie dessus après une bonne séance.", "Il a rangé ton prénom dans sa mémoire, juste à côté du mot « ami »."],
    back: '<rect x="14" y="96" width="24" height="26" fill="#7F8CC9"/><rect x="162" y="96" width="24" height="26" fill="#7F8CC9"/><rect x="4" y="102" width="14" height="14" fill="#FF4FD8"/><rect x="182" y="102" width="14" height="14" fill="#FF4FD8"/>',
    hair: cells(13, 2, ['..mm..', '.mhmm.', '.mmmm.', '..mm..', '..gg..', '..gg..', '.gggg.'], { m: '#FF4FD8', h: '#FFD9F4', g: '#7F8CC9' }), // l'antenne
    belly: cells(8, 12, ['.cccccccccccccc.', ...Array(8).fill('cddddddddddddddc'), '.cccccccccccccc.'], { c: '#4FE3FF', d: '#241050' }) // l'écran où s'allume son visage
      + cells(10, 24, ['gggggggggggg', 'gmmgwwwwwwwg', 'gmmgwcccccwg', 'ggggwwwwwwwg', 'gyygcwcwcwcg', 'gggggggggggg'], { g: '#8E9ADB', m: '#FF4FD8', w: '#EEF2FF', c: '#4FE3FF', y: '#FFC46B' }),
    face: cells(13, 18, ['c....c', '.cccc.'], { c: '#4FE3FF' }) },
  triceratops: { name: 'Tricératops', dflt: 'Trio', rarity: 'legendaire', body: '#7FDCC0', feet: '#4FB89A',
    story: ["Trio s'est endormi sur son livre un soir du Crétacé ; à son réveil, le monde avait bien changé.", "Avec trois cornes, il peut porter trois marque-pages à la fois.", "Soixante-six millions d'années d'attente, et il dit que ça valait le coup de te rencontrer."],
    back: '<path d="M140 198Q192 210 194 172Q196 150 180 156Q176 176 146 166Z" fill="#7FDCC0"/>'
      + `<g fill="#FF8FE6">${Array.from({ length: 9 }, (_, i) => { const a = (i - 4) * .4; return `<circle cx="${(100 + 80 * Math.sin(a)).toFixed(1)}" cy="${(98 - 68 * Math.cos(a)).toFixed(1)}" r="13"/>`; }).join('')}</g><ellipse cx="100" cy="94" rx="80" ry="62" fill="#4FB89A"/>`
      + '<g stroke="none" fill="#FFD99A"><circle cx="38" cy="82" r="7"/><circle cx="58" cy="56" r="7"/><circle cx="142" cy="56" r="7"/><circle cx="162" cy="82" r="7"/></g>', // la collerette
    belly: tummy('#E9FFD9'),
    hair: '<path d="M54 84Q46 56 54 28Q78 44 84 74ZM146 84Q154 56 146 28Q122 44 116 74Z" fill="#FFF3DC"/>',
    face: cells(13, 16, ['..ww..', '..ww..', '.wwww.', 'pppppp', 'xppppx', '.xxxx.'], { w: '#FFF3DC', p: '#A6F0DA', x: LINE }) },
  girafe: { name: 'Girafe', dflt: 'Céleste', rarity: 'peuCommun', body: '#FFD98A', feet: '#A8603F',
    story: ["Céleste voit arriver les vacances trois semaines avant tout le monde.", "Dans la savane, elle lisait les livres posés tout en haut des étagères, ceux que personne n'attrape.", "Quand tu bloques sur un exercice, elle te souffle : « Prends de la hauteur. »"],
    back: '<path d="M146 184Q182 186 182 150" fill="none" stroke-width="13"/><path d="M146 184Q182 186 182 150" fill="none" stroke="#FFD98A" stroke-width="6"/><circle cx="182" cy="144" r="9" fill="#A8603F"/>',
    ears: '<path d="M78 66L74 30M122 66L126 30" stroke-width="16" fill="none"/><path d="M78 66L74 30M122 66L126 30" stroke="#FFD98A" stroke-width="9" fill="none"/><circle cx="73" cy="24" r="10" fill="#A8603F"/><circle cx="127" cy="24" r="10" fill="#A8603F"/><ellipse cx="44" cy="80" rx="18" ry="10" transform="rotate(24 44 80)" fill="#FFD98A"/><ellipse cx="156" cy="80" rx="18" ry="10" transform="rotate(-24 156 80)" fill="#FFD98A"/>',
    belly: tummy('#FFF3D6') + cells(7, 10, ['.....tttt.........', '.....tttt...ttt...', '............ttt...', '..................', '..................', 't.................', 'tt..............tt', 'tt..............tt', '................t.', '..................', '..................', '..................', '.tt............tt.', 'ttt...........tttt', 'ttt...........tttt', '..............ttt.', '..................', 'tt................', 'ttt............ttt', '.tt............ttt'], { t: '#D9935C' }),
    face: cells(10, 18, ['..mmmmmmmm..', '.mmxmmmmxmm.', '.mmmmmmmmmm.', '.mmxmmmmxmm.', '..mmxxxxmm..'], { m: '#FFF0D0', x: LINE }) },
  elephant: { name: 'Éléphant', dflt: 'Mémo', rarity: 'rare', body: '#B4BEE8', feet: '#8C97CC',
    story: ["Mémo n'oublie jamais rien : ni les dates d'histoire, ni les anniversaires.", "Sa grand-mère lui a appris à tout répéter trois fois, le soir, en regardant les étoiles.", "Il se souvient de ta toute première session. Il en parle encore avec fierté."],
    back: '<path d="M58 72Q10 44 4 96Q4 146 48 140Q62 110 58 72ZM142 72Q190 44 196 96Q196 146 152 140Q138 110 142 72Z" fill="#B4BEE8"/><path d="M52 84Q20 66 18 98Q20 128 46 126Q54 106 52 84ZM148 84Q180 66 182 98Q180 128 154 126Q146 106 148 84Z" fill="#FFB8EE" stroke="none"/>', // grandes oreilles
    belly: tummy('#DCE2FA'),
    hair: '<path d="M88 60Q84 42 96 36Q98 46 102 48Q104 38 114 38Q112 50 114 60Z" fill="#8C97CC"/>',
    face: cells(11, 18, ['...tttt...', '...dddd...', 'ww.tttt.ww', '.w.dddd.w.', '...tttt...', '...tttt.t.', '....tttttt', '.....tttt.'], { t: '#8F9BD2', d: '#7480BE', w: '#FFFDF5' }) },
  fantome: { name: 'Fantôme', dflt: 'Bouh', rarity: 'epique', body: '#EDE4FF', feet: '#EDE4FF',
    story: ["Bouh hante une vieille bibliothèque, mais il a peur du noir : il laisse toujours une lampe allumée.", "Il essaie de faire peur aux gens ; tout le monde lui répond « oh, qu'il est mignon ! ».", "La nuit, il range tes fiches dans l'ordre. C'est pour ça que tu les retrouves toujours."],
    back: '<path d="M40 150Q20 190 30 212Q44 200 54 214Q64 200 76 214Q88 202 100 214Q112 202 124 214Q136 200 146 214Q156 200 170 212Q180 190 160 150Z" fill="#EDE4FF"/>',
    ears: '',
    belly: '<ellipse cx="100" cy="186" rx="44" ry="18" fill="#D2C2F5"/>' + cells(9, 25, ['c............c', '..............', '....c...c.....', '.c.........c..'], { c: '#8FF0FF' }),
    hair: cells(17, 6, ['mm...mm', 'mhm.mhm', 'mmmPmmm', 'mmm.mmm', 'mm...mm'], { m: '#FF4FD8', h: '#FFD9F4', P: '#C2329F' }), // un gros nœud
    face: cells(14, 18, ['.xx.', 'xmmx', 'xmmx', '.xx.'], { x: LINE, m: '#FF8FE6' }) },
  yeti: { name: 'Yéti', dflt: 'Himalaya', rarity: 'legendaire', body: '#DDF3FF', feet: '#7FB8E8',
    story: ["On cherche Himalaya depuis cent ans ; il se cachait simplement pour finir son livre.", "Il tricote des écharpes pour tous les explorateurs qui se perdent dans sa montagne.", "Il est descendu de son sommet pour toi. En échange, il aimerait juste un chocolat chaud."],
    back: [0, 1].map(m => `<g${m ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}><path d="M58 104Q14 112 10 160L4 172L16 172L14 188L28 182L38 194Q46 160 62 150Z" fill="#DDF3FF"/><circle cx="26" cy="190" r="13" fill="#7FB8E8"/></g>`).join(''),
    ears: '<path d="M56 78Q30 66 36 34Q46 52 72 60ZM144 78Q170 66 164 34Q154 52 128 60Z" fill="#FFD99A"/>', // cornes
    hair: '<path d="M60 82L58 60L72 64L76 46L90 56L100 36L110 56L124 46L128 64L142 60L140 82L126 74L114 82L100 72L86 82L74 74Z" fill="#DDF3FF"/>',
    belly: cells(8, 23, ['...w....w....w..', '................', '.w....w....w....', '................', '...w....w.....w.', '................', '.....w.....w....'], { w: '#A8D4F5' }),
    face: cells(9, 13, ['..bbbb..bbbb..', '.bbbbbbbbbbbb.', 'bbbbbbbbbbbbbb', 'bbbbbbbbbbbbbb', 'bbbbbbbbbbbbbb', 'bbbbbnnnnbbbbb', '.bbbbbnnbbbbb.', '.bbbxxxxxxbbb.', '..bbbwbbwbbb..', '...bbbbbbbb...'], { b: '#8FC6F2', n: '#3F6FB5', x: LINE, w: '#FFFFFF' }) },
  cactus: { name: 'Cactus', dflt: 'Piquette', rarity: 'commun', body: '#6FCB94', feet: '#D9935C',
    story: ["Piquette a passé trois ans sur un rebord de fenêtre, à écouter quelqu'un réviser tout haut.", "Il a l'air piquant, mais il a surtout peur qu'on oublie de l'arroser.", "Il n'a fleuri qu'une fois : le jour où tu l'as choisi."],
    back: '<path d="M48 142Q12 144 12 108Q12 92 24 92Q36 92 35 110Q36 120 50 118ZM152 128Q190 130 190 92Q190 76 178 76Q166 76 167 94Q166 104 150 102Z" fill="#6FCB94"/>',
    belly: cells(7, 10, ['....d.......d.....', '....d.......d.....', '....d.......d.....', 'w...d.......d...w.', '..................', '..................', '..................', '..................', '..................', '..................', '...d..........d...', '.w.d...w......d.w.', '...d...d...d..d...', '...d...d.w.d..d...', 'w..d...d...d..d..w', '...d.w.d...d.wd...', '...d...d...d..d...', '.w.d...d.w.d..d.w.', '...d...d...d..d...', '...d...d...d..d...'], { d: '#4FAF7C', w: '#F4FFE9' }),
    hair: cells(12, 3, ['..pp.pp.', '.pppppp.', 'ppPyyPpp', '.pPyyPp.', 'pppppppp', '.pp..pp.'], { p: '#FF8FE6', P: '#FF4FD8', y: '#FFC46B' }),
    face: smile(18) },
  perroquet: { name: 'Perroquet', dflt: 'Coco', rarity: 'peuCommun', body: '#FF6F8F', feet: '#8E97C9',
    story: ["Coco répète tout ce qu'il entend : c'est le meilleur partenaire pour réciter une leçon.", "Il parle sept langues, mais il mélange un peu les verbes irréguliers.", "Le premier mot qu'il a appris chez toi, c'est « bravo »."],
    back: '<path d="M120 190L160 218L182 206L150 172Z" fill="#4FCBE8"/>' + [0, 1].map(m => `<g${m ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}><path d="M50 106Q14 124 16 184Q30 190 46 172Q56 150 60 130Z" fill="#4FCBE8"/><path d="M49 106Q24 118 21 146Q38 152 58 130Z" fill="#FFC46B" stroke="none"/></g>`).join(''),
    hair: '<path d="M86 64Q70 46 74 26Q88 32 94 46Q92 24 104 12Q114 28 108 46Q118 34 130 34Q130 52 114 64Z" fill="#FFC46B"/>',
    belly: '<ellipse cx="72" cy="104" rx="26" ry="25" fill="#FFF7FE"/><ellipse cx="128" cy="104" rx="26" ry="25" fill="#FFF7FE"/><ellipse cx="100" cy="176" rx="36" ry="28" fill="#FFA9B8"/>',
    face: cells(13, 16, ['.kkkk.', 'klkkkk', 'kkkkkk', '.kkkk.', '..kkk.', '..kk..'], { k: '#4B3A6E', l: '#A98BD0' }) },
  pieuvre: { name: 'Pieuvre', dflt: 'Encre', rarity: 'rare', body: '#C78AF0', feet: '#C78AF0',
    story: ["Encre prend ses notes avec huit stylos à la fois, un par couleur.", "Quand elle est gênée, elle change de teinte ; quand elle est fière aussi, d'ailleurs.", "Elle a trois cœurs, et elle dit que l'un des trois est pour toi."],
    back: [0, 1].map(m => `<g${m ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}><path d="M54 150Q14 152 12 124Q14 110 26 116Q28 134 56 132ZM50 176Q8 188 6 164Q10 154 20 160Q28 168 52 158ZM60 194Q30 216 18 202Q18 192 30 192Q42 190 52 178Z" fill="#C78AF0"/><g stroke="none" fill="#FFD9F4"><circle cx="18" cy="126" r="4"/><circle cx="32" cy="142" r="4"/><circle cx="16" cy="172" r="4"/><circle cx="34" cy="172" r="4"/></g></g>`).join(''),
    belly: cells(8, 24, ['.p..p..p..p..p..', '................', '..p..p..p..p..p.', '................', '.p..p..p..p..p..', '................'], { p: '#FFD9F4' }) + '<ellipse cx="74" cy="76" rx="9" ry="6" fill="#DDB4F8"/><ellipse cx="126" cy="70" rx="7" ry="5" fill="#A768D6"/><ellipse cx="138" cy="82" rx="4" ry="4" fill="#A768D6"/>',
    hair: cells(16, 5, ['....oo', '...oyo', '.ooyyo', 'oyyyo.', '.ooo..'], { o: '#FFA347', y: '#FFD99A' }), // un coquillage
    face: smile(18) },
  lapinLune: { name: 'Lapin de lune', dflt: 'Séléné', rarity: 'mythique', body: '#E9E4FF', feet: '#C4B8F5',
    story: ["Séléné habite sur la lune ; c'est elle qui l'éteint le matin et la rallume le soir.", "Elle broie de la poussière d'étoiles dans un petit mortier : c'est l'ingrédient secret des bonnes idées.", "La nuit où tu as le plus travaillé, elle est descendue voir qui avait encore sa lampe allumée."],
    // la pleine lune et ses cratères derrière elle
    back: '<circle cx="100" cy="104" r="90" fill="#FFE9A8"/><g stroke="none" fill="#F5C878"><circle cx="28" cy="86" r="8"/><circle cx="22" cy="122" r="5"/><circle cx="172" cy="74" r="7"/><circle cx="178" cy="118" r="9"/><circle cx="156" cy="52" r="4"/></g>',
    ears: [0, 1].map(m => `<g${m ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}><path d="M66 74Q42 40 54 4Q80 8 88 62Z" fill="#E9E4FF"/><path d="M68 62Q54 38 60 18Q74 26 80 58Z" fill="#8FB4FF" stroke="none"/></g>`).join(''),
    belly: tummy('#FFFFFF') + cells(7, 24, ['.s..............c.', '..................', 'c...............s.', '..................', '.s............c...'], { s: '#FFC46B', c: '#4FE3FF' }),
    hair: cells(14, 9, ['yy....', 'yYy...', '.yYy..', '.yYYyy', '..yyy.'], { y: '#FFC46B', Y: '#FFF0C4' }),
    face: cells(13, 18, ['..pp..', 'x....x', '.xxxx.'], { p: '#FF8FE6', x: LINE }) },
  crocodile: { name: 'Crocodile', dflt: 'Quenotte', rarity: 'commun', body: '#8FCF6A', feet: '#6FB04F',
    story: ["Quenotte compte sur ses dents : il en a soixante-douze, c'est pratique pour les multiplications.", "Tout le monde le croit féroce, alors qu'il pleure dès que l'histoire finit bien.", "Il a gardé une dent de lait dans une boîte, pour te la donner un jour."],
    back: '<path d="M134 184Q178 200 192 158Q198 206 160 216Q136 218 124 206Z" fill="#8FCF6A"/>' + cells(25, 28, ['...o..', '..oo..', '......']  , { o: '#FFC46B' }),
    ears: [68, 132].map(x => `<circle cx="${x}" cy="72" r="15" fill="#8FCF6A"/>`).join(''),
    hair: cells(13, 7, ['..o..o..', '.oo..oo.', 'ooo..ooo'].map(r => r.slice(0, 3) + 'oo' + r.slice(5)), { o: '#FFC46B' }),
    belly: tummy('#F4F7C4') + cells(12, 25, ['dddddddd', '........', 'dddddddd', '........', 'dddddddd'], { d: '#DDE59A' }) + '<ellipse cx="100" cy="128" rx="42" ry="20" fill="#B2E38C"/>',
    face: cells(10, 18, ['....x..x....', '............', 'x..........x', '.xxxxxxxxxx.', '..w.w..w.w..'], { x: LINE, w: '#FFFFFF' }) },
  hippopotame: { name: 'Hippopotame', dflt: 'Barbotine', rarity: 'rare', body: '#B7A6E6', feet: '#9A86CF',
    story: ["Barbotine relit ses fiches dans le bain ; elles sont toutes un peu gondolées.", "Elle bâille très grand, mais c'est sa façon de dire qu'elle est bien avec toi.", "Elle flotte mieux quand on lui raconte quelque chose de nouveau."],
    ears: [0, 1].map(m => `<g${m ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}><circle cx="62" cy="66" r="14" fill="#B7A6E6"/><circle cx="62" cy="66" r="7" fill="#FFB3DC" stroke="none"/></g>`).join(''),
    belly: tummy('#E4DAFA') + '<ellipse cx="100" cy="132" rx="46" ry="24" fill="#F0C4E8"/>',
    hair: cells(13, 7, ['..c..c..', '.cwc.cc.', '..c..c..'], { c: '#4FCBE8', w: '#FFFFFF' }), // des bulles de bain
    face: cells(10, 18, ['....x..x....', '............', 'x..........x', '.xxxxxxxxxx.', '...ww..ww...', '...ww..ww...'], { x: '#5B3A93', w: '#FFFFFF' }) },
  narval: { name: 'Narval', dflt: 'Boréal', rarity: 'epique', body: '#8FB8F5', feet: '#6F96DC',
    story: ["Boréal s'est fait une spécialité : percer les mystères, un par un, bien au milieu.", "Il dit que sa corne capte les bonnes idées, comme une antenne sous la glace.", "Un hiver, il a brisé la banquise pour ouvrir un passage ; depuis, il recommence avec tes révisions."],
    back: '<path d="M132 186Q160 196 168 172Q152 158 156 142Q172 142 178 158Q186 144 200 148Q200 166 184 176Q178 212 134 210Z" fill="#6F96DC"/>' + [0, 1].map(m => `<path${m ? ' transform="matrix(-1 0 0 1 200 0)"' : ''} d="M54 122Q22 134 20 170Q40 172 58 156Z" fill="#6F96DC"/>`).join(''),
    belly: '<ellipse cx="100" cy="170" rx="44" ry="42" fill="#F4F9FF"/>' + cells(9, 11, ['.....d......d.', '..............', 'd.............', '..............', '..............', '..............', '..............', '.............d', 'd.............'], { d: '#5F86CC' }),
    hair: cells(13, 0, ['...ww...', '...wy...', '...yo...', '..wyyo..', '..yooy..', '..oyyo..', '.wyyoo..', '.yyooyy.', '.oowyyo.', '.wyyyoo.', '.yyyooy.'], { w: '#FFF7D9', y: '#FFD06B', o: '#E8943A' }),
    face: smile(18) },
  sphinx: { name: 'Sphinx', dflt: 'Énigme', rarity: 'legendaire', body: '#F5CE8A', feet: '#E0A85E',
    story: ["Énigme pose toujours une question avant de dire bonjour. La réponse est souvent « toi ».", "Il garde la porte d'une bibliothèque ensevelie, dont tu as visiblement la clé.", "En quatre mille ans, personne n'était resté aussi longtemps pour chercher avec lui."],
    // la coiffe rayée des pharaons, qui descend de chaque côté du visage
    back: '<path d="M140 190Q176 192 178 160Q188 158 188 170Q184 206 140 206Z" fill="#F5CE8A"/>' + cells(4, 9, ['.....ooooooooooooo......', '....bbbbbbbbbbbbbbbb....', '...oooooooooooooooooo...', '...bbbbbbbbbbbbbbbbbb...', '..oooooooooooooooooooo..', '..bbbbbbbbbbbbbbbbbbbb..', '..oooooooooooooooooooo..', '.bbbbbbbbbbbbbbbbbbbbbb.', '.oooooooooooooooooooooo.', '.bbbbbbbbbbbbbbbbbbbbbb.', 'oooooooooooooooooooooooo', 'bbbbbbbbbbbbbbbbbbbbbbbb', 'oooooooooooooooooooooooo', 'bbbbbbbbbbbbbbbbbbbbbbbb', 'oooooooooooooooooooooooo', '.bbbbbbbbbbbbbbbbbbbbbb.'], { o: '#FFC46B', b: '#3F6FD0' }),
    hair: cells(8, 7, ['.......yy.......', '......ycyy......', '......yyyy......', '...bbbbyybbbb...', '..oooooyyooooo..', '.bbbbbbyybbbbbb.', 'oooooooooooooooo'], { o: '#FFC46B', b: '#3F6FD0', y: '#FFE27A', c: '#FF4FD8' }),
    belly: tummy('#FFF0CF') + cells(9, 21, ['ocobocobocobco', '.bocobocoboco.', '...ocobocob...'], { o: '#FFC46B', b: '#3F6FD0', c: '#4FE3FF' }),
    face: cells(13, 17, ['..pp..', 'x.xx.x', '.x..x.'], { p: '#C2604E', x: LINE }) },
  tigre: { name: 'Tigre', dflt: 'Zébulon', rarity: 'peuCommun', body: '#FFB061', feet: '#E8943A',
    story: ["Zébulon surligne tout au feutre noir ; c'est comme ça qu'il a eu ses rayures.", "Il rugit très fort, mais seulement quand un exercice est terminé.", "Chaque rayure de sa queue raconte une matinée où il s'est levé avant le réveil."],
    back: '<path d="M138 186Q168 192 168 158Q168 136 184 138Q196 142 192 166Q188 208 142 206Z" fill="#FFB061"/>' + cells(26, 23, ['.kkkk', '.....', 'kkkk.', '.....', '.kkk.'], { k: '#5B2E5E' }),
    ears: [0, 1].map(m => `<g${m ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}><circle cx="64" cy="62" r="17" fill="#FFB061"/><circle cx="64" cy="62" r="9" fill="#FFF3E0" stroke="none"/></g>`).join(''),
    belly: tummy('#FFF3E0') + '<ellipse cx="100" cy="118" rx="24" ry="15" fill="#FFF3E0"/>' + cells(8, 11, ['.......kk.......', '.....k.kk.k.....', '.....kk..kk.....', '................', '................', '................', '................', 'kk............kk', '.kk..........kk.', '................', 'kkk..........kkk', '................', '................', 'kkk..........kkk', '.kk..........kk.', '................', 'kkk..........kkk'], { k: '#5B2E5E' }),
    face: cells(13, 17, ['..pp..', 'x.xx.x', '.x..x.'], { p: '#FF6F9C', x: LINE }) },
  flamant: { name: 'Flamant rose', dflt: 'Pilou', rarity: 'peuCommun', body: '#FF9CCB', feet: '#F0609A',
    story: ["Pilou révise toujours sur une patte ; il dit que l'autre se repose pour la suite.", "Il est devenu rose à force d'être complimenté.", "Quand tu perds l'équilibre, il te montre comment on tient : en regardant loin devant."],
    back: cells(1, 17, ['....pppp', '..ppppPp', '.ppPpppp', 'pppppPpp', 'pPppPppp', 'ppppppPp', '.pPppppp', '.dpppPpp', '..ddpppp', '...dddpp'], { p: '#FF8FC4', P: '#FFC4E0', d: '#E8508F' }) + cells(23, 17, ['pppp....', 'pPpppp..', 'ppppPpp.', 'ppPppppp', 'pppPppPp', 'pPpppppp', 'pppppPp.', 'ppPpppd.', 'ppppdd..', 'ppddd...'], { p: '#FF8FC4', P: '#FFC4E0', d: '#E8508F' }),
    hair: cells(12, 5, ['.....pp.', '...pppd.', '.ppPpd..', 'ppPppp..', '.pppppp.', '..pppp..'], { p: '#FF7FBB', P: '#FFC4E0', d: '#E8508F' }),
    belly: cells(9, 21, ['....wwwwww....', '..wwwwwwwwww..', '.wwpwwwwwwpww.', 'wwwwwwppwwwwww', 'wwpwwwwwwwwpww', 'wwwwwpwwpwwwww', '.wwwwwwwwwwww.', '.wwpwwwwwwpww.', '..wwwwwwwwww..'], { w: '#FFE3F0', p: '#FFAFD3' }),
    face: cells(12, 16, ['..wwww..', '.wwwwww.', '.wwwwwww', '..wwwwkk', '....wkkk', '.....kk.'], { w: '#FFF3DC', k: '#2D1A62' }) },
  morse: { name: 'Morse', dflt: 'Bernache', rarity: 'rare', body: '#C99A86', feet: '#A87668',
    story: ["Bernache communique en code, évidemment : trois points, trois traits, et un gros câlin.", "Il trie ses moustaches chaque matin, puis tes fiches, puis de nouveau ses moustaches.", "Il a traversé une mer gelée avec un seul livre, qu'il connaît désormais par cœur."],
    back: [0, 1].map(m => `<path${m ? ' transform="matrix(-1 0 0 1 200 0)"' : ''} d="M54 130Q16 146 10 188Q34 194 60 166Z" fill="#A87668"/>`).join(''),
    belly: tummy('#E8C9B5') + '<ellipse cx="82" cy="120" rx="22" ry="17" fill="#F5E0CF"/><ellipse cx="118" cy="120" rx="22" ry="17" fill="#F5E0CF"/>',
    hair: cells(12, 6, ['...cccc.', '.ccccccc', 'cccccccc', 'wwwwwwww'], { c: '#4F8FE0', w: '#FFFFFF' }), // un petit bonnet de marin
    face: cells(11, 17, ['...kkkk...', '....kk....', '.x.x..x.x.', 'x.x....x.x', '..ww..ww..', '..ww..ww..', '..ww..ww..', '..ww..ww..', '..w....w..'], { k: LINE, x: '#A87668', w: '#FFFFFF' }) },
  baleineCeleste: { name: 'Baleine céleste', dflt: 'Orion', rarity: 'mythique', body: '#7F8CF0', feet: '#5B63C9',
    story: ["Orion nage entre les étoiles ; quand il plonge, on appelle ça le crépuscule.", "Son chant met cent ans à traverser le ciel. Le premier couplet parle déjà de toi.", "Il a déplacé une constellation, juste un peu, pour qu'elle brille au-dessus de ton bureau."],
    // une queue et des nageoires de nuit, et un jet d'étoiles
    back: '<path d="M132 188Q160 198 166 170Q146 160 146 136Q166 138 174 154Q180 134 198 134Q200 158 184 172Q182 214 134 212Z" fill="#5B63C9"/>' + [0, 1].map(m => `<path${m ? ' transform="matrix(-1 0 0 1 200 0)"' : ''} d="M54 126Q18 138 12 178Q36 182 60 162Z" fill="#5B63C9"/>`).join(''),
    belly: '<ellipse cx="100" cy="172" rx="44" ry="40" fill="#E3E8FF"/>' + cells(10, 23, ['d..d..d..d..', 'd..d..d..d..', 'd..d..d..d..', 'd..d..d..d..', 'd..d..d..d..', 'd..d..d..d..'], { d: '#B5BDF8' }) + cells(8, 10, ['.......y........', '....w.....w.....', '..............y.', '................', '................', '................', '................', '................', '.w............w.', '................', 'y..............y'], { y: '#FFE27A', w: '#FFFFFF' }),
    hair: cells(10, 0, ['.yy.......c.', 'yyyy..w..ccc', '.yy......wc.', 'cc...yy...cc', 'ccc..yy..ccc', '.ccc.cc.ccc.', '..cccccccc..', '....cccc....', '.....cc.....'], { y: '#FFE27A', c: '#8FF0FF', w: '#FFFFFF' }),
    face: smile(18) },
  ane: { name: 'Âne', dflt: 'Chardon', rarity: 'commun', body: '#A9A3C4', feet: '#6B5F8E',
    story: ["Chardon n'est pas têtu : il est persévérant, et il a préparé un exposé pour le prouver.", "Il porte tes livres sans se plaindre, à condition qu'on lui gratte l'oreille gauche.", "Le bonnet d'âne ? Il l'a échangé contre une carotte et n'a jamais regretté."],
    ears: [0, 1].map(m => `<g${m ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}><path d="M70 72Q38 44 48 8Q78 14 90 62Z" fill="#A9A3C4"/><path d="M70 60Q50 42 56 22Q72 30 80 56Z" fill="#FFC4DC" stroke="none"/></g>`).join(''),
    back: '<path d="M140 190Q174 196 180 160" fill="none"/>' + cells(27, 22, ['kkk', 'kkk', 'kk.'], { k: '#4B3A6E' }),
    hair: cells(14, 7, ['.kk.', 'kkkk', 'kkkk', '.kkk', '.kk.'], { k: '#4B3A6E' }),
    belly: tummy('#D9D3EA') + '<ellipse cx="100" cy="124" rx="34" ry="20" fill="#F1EBFA"/>',
    face: cells(12, 18, ['.xx..xx.', '........', 'x......x', '.xxxxxx.'], { x: '#4B3A6E' }) },
  taupe: { name: 'Taupe', dflt: 'Galerie', rarity: 'commun', body: '#6E5F96', feet: '#F7A8B8',
    story: ["Galerie n'y voit pas grand-chose, alors elle apprend tout par cœur.", "Elle a creusé un tunnel secret entre le canapé et ton bureau.", "Elle sort toujours la tête au bon moment : juste quand tu allais abandonner."],
    back: [0, 1].map(m => `<g${m ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}><path d="M52 140Q28 136 14 150L8 158L18 160L12 170L24 170L24 180L34 174Q50 172 58 160Z" fill="#F7A8B8"/></g>`).join(''),
    hair: cells(9, 4, ['...yyyyyyyy...', '..yyyylyyyyy..', '.yyyylwlyyyyy.', '.yyyyylyyyyyy.', 'oooooooooooooo'], { y: '#FFC93C', l: '#FFF3C4', w: '#FFFFFF', o: '#E8943A' }), // un casque de mineur
    belly: tummy('#9A8BC4'),
    face: cells(12, 16, ['..pppp..', '.pPpppp.', '..pppp..', '........', '.x.xx.x.', '..x..x..'], { p: '#FF8FA8', P: '#FFD9E3', x: LINE }) },
  cameleon: { name: 'Caméléon', dflt: 'Arlette', rarity: 'epique', body: '#7FD9A0', feet: '#4FAF8A',
    story: ["Arlette change de couleur selon la matière : bleu pour les maths, rose pour la poésie.", "Un œil sur la leçon, l'autre sur le goûter : elle ne rate jamais rien.", "Elle peut se fondre dans n'importe quel décor, mais près de toi elle choisit d'être vue."],
    back: '<path d="M134 194Q178 206 188 172Q192 146 170 146Q154 148 156 164Q160 176 170 168" fill="none" stroke="#4FAF8A" stroke-width="12" stroke-linecap="round"/>',
    ears: [62, 138].map(x => `<circle cx="${x}" cy="76" r="18" fill="#A6F0B5"/>`).join(''),
    hair: cells(12, 2, ['...oo...', '..oooo..', '.ooppoo.', '.oppppo.', 'ooppppoo', 'oppppppo'], { o: '#4FAF8A', p: '#FF8FC8' }),
    belly: '<ellipse cx="100" cy="172" rx="34" ry="34" fill="#E3FFD9"/>' + cells(8, 11, ['................', '................', '................', '................', '................', '................', 'pp............cc', '.pp..........cc.', '................', 'yy............vv', '.yy..........vv.', '................', 'cc............pp', '.cc..........pp.', '................', 'vv............yy'], { p: '#FF8FC8', c: '#4FCBE8', y: '#FFD04F', v: '#B07AF0' }),
    face: cells(11, 18, ['x........x', '.xx....xx.', '...xxxx...', '.....rr...', '.....rr...'], { x: LINE, r: '#FF4F8F' }) },
  pegase: { name: 'Pégase', dflt: 'Zéphyr', rarity: 'legendaire', body: '#F4F0FF', feet: '#FFC46B',
    story: ["Zéphyr pourrait partir à l'autre bout du ciel ; il préfère faire les cent pas dans ta chambre.", "Là où ses sabots se posent, il pousse des idées.", "Il a promis de t'emmener au-dessus des nuages le jour où tu auras fini ton grand projet."],
    back: [0, 1].map(m => `<g${m ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}><path d="M58 118Q30 70 2 66Q2 92 12 104Q2 108 6 124Q12 134 20 134Q18 146 28 154Q44 160 60 150Z" fill="#BFE3FF"/><path d="M56 122Q34 92 16 86Q20 104 30 110Q26 120 36 126Q40 138 56 142Z" fill="#FFFFFF" stroke="none"/></g>`).join('') + '<path d="M136 194Q170 214 186 190Q176 190 176 178Q164 184 150 172Z" fill="#8FB4FF"/>',
    ears: [0, 1].map(m => `<path${m ? ' transform="matrix(-1 0 0 1 200 0)"' : ''} d="M64 74L62 38L90 60Z" fill="#F4F0FF"/>`).join(''),
    hair: cells(12, 4, ['...bbb..', '..bbbcb.', '.bbccbbb', '.bcbbbcb', 'bbcbbccb', 'bb..bbbb', '.....bbb', '......b.'], { b: '#5F8FF0', c: '#A6D9FF' }),
    belly: tummy('#FFFFFF') + '<ellipse cx="100" cy="124" rx="28" ry="16" fill="#FFE3F0"/>',
    face: cells(13, 18, ['x....x', '......', '.x..x.', '..xx..'], { x: LINE }) },
  ecureuil: { name: 'Écureuil', dflt: 'Noisette', rarity: 'commun', body: '#EFA06B', feet: '#B5623F',
    story: ["Noisette a caché ses réserves dans douze endroits. Elle se souvient de trois.", "Elle révise en grignotant : une page, une noisette, une page, une noisette.", "À l'automne, elle a retrouvé une vieille cachette : il y avait tes fiches dedans, bien au chaud."],
    back: '<path d="M138 200Q204 204 198 128Q194 74 164 74Q140 80 150 104Q166 106 162 132Q156 162 136 174Z" fill="#EFA06B"/><path d="M150 188Q188 186 184 130Q182 94 166 90Q180 126 174 146Q168 172 146 182Z" fill="#FFDDB8" stroke="none"/>',
    ears: '<path d="M56 86L50 36L90 64ZM144 86L150 36L110 64Z" fill="#EFA06B"/><path d="M62 76L58 52L80 66ZM138 76L142 52L120 66Z" fill="#FFDDB8" stroke-width="2"/>',
    belly: tummy('#FFF3E0') + cells(11, 20, ['...bbbb...', '..bbbbbb..', '.bBbBbBbb.', '.bbbbbbbb.', 'ppoOOooopp', 'ppoOooodpp', 'ppooooddpp', '...oodd...', '....dd....'], { b: '#8A4B4A', B: '#B5707A', o: '#D98A4F', O: '#FFC48F', d: '#B5623F', p: '#EFA06B' }),
    face: cells(14, 17, ['.nn.', 'xwwx', '.ww.'], { n: '#8A3F4A', x: LINE, w: '#FFFFFF' }) },
  kangourou: { name: 'Kangourou', dflt: 'Rebond', rarity: 'peuCommun', body: '#D9A27A', feet: '#A8705F',
    story: ["Rebond ne monte pas les escaliers : elle les survole.", "Dans sa poche, il y a son petit, deux stylos et un goûter pour la pause.", "Son petit a dit son premier mot hier. C'était « pomodoro »."],
    back: '<path d="M138 188Q176 196 192 168Q198 176 192 188Q172 212 134 202Z" fill="#D9A27A"/>',
    ears: [0, 1].map(m => `<g${m ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}><path d="M66 74Q42 40 58 8Q86 20 90 62Z" fill="#D9A27A"/><path d="M70 60Q56 40 62 22Q78 34 81 56Z" fill="#FFC4DC" stroke="none"/></g>`).join(''),
    belly: tummy('#F7E3CB') + cells(11, 21, ['.ee....ee.', '.ep....pe.', '..bbbbbb..', '..bkbbkb..', '..bbnnbb..', '..bbbbbb..', 'pppppppppp', 'PPPPPPPPPP', '.PPPPPPPP.'], { e: '#8F5A4F', p: '#FFC4DC', b: '#B5785F', k: '#2D1A62', n: '#8A3F4A', P: '#D9A27A' }),
    face: '<ellipse cx="100" cy="118" rx="17" ry="12" fill="#F7E3CB" stroke="none"/>' + cells(14, 17, ['nnnn', '.nn.', '.xx.'], { n: '#4B2A5E', x: '#4B2A5E' }) },
  paon: { name: 'Paon', dflt: 'Saphir', rarity: 'rare', body: '#4F8FE8', feet: '#FFC46B',
    story: ["Saphir ouvre sa roue à chaque bonne réponse. Même les tiennes.", "Il a compté ses plumes : une par chapitre terminé.", "La nuit, il replie tout très doucement pour ne pas réveiller les autres."],
    back: [-84, -63, -42, -21, 0, 21, 42, 63, 84].map(a => `<g transform="rotate(${a} 100 138)"><path d="M100 138L82 44Q100 14 118 44Z" fill="#3FBF9A"/><circle cx="100" cy="46" r="13" fill="#FFD04F" stroke="none"/><circle cx="100" cy="47" r="9" fill="#4FE3FF" stroke="none"/><circle cx="100" cy="49" r="5" fill="#4B2FA8" stroke="none"/></g>`).join(''),
    hair: cells(13, 4, ['c.cc.c', 'c.cc.c', '.b..b.', '..bb..'], { c: '#4FE3FF', b: '#2F5FC0' }),
    belly: tummy('#8FD9FF') + cells(11, 22, ['cc..cc..cc', '.cccccccc.', '..........', '..cc..cc..', '...cccc...', '..........', '....cc....'], { c: '#3F8FD9' }),
    face: cells(14, 17, ['bbbb', '.dd.'], { b: '#FFC46B', d: '#E8943A' }) },
  dodo: { name: 'Dodo', dflt: 'Sieste', rarity: 'epique', body: '#8FA6D3', feet: '#FFC46B',
    story: ["Tout le monde le croyait disparu. Il faisait juste une très, très longue sieste.", "Il ne sait pas voler, mais il a un excellent coussin et il le prête volontiers.", "Avec lui, les pauses durent exactement le temps qu'il faut."],
    back: '<path d="M144 170Q186 176 194 146Q180 150 178 136Q166 146 162 134Q158 154 142 156Z" fill="#F1F5FF"/>' + [0, 1].map(m => `<g${m ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}><path d="M50 126Q22 134 20 162Q34 158 40 168Q52 160 58 146Z" fill="#6F86B8"/></g>`).join(''),
    hair: cells(13, 5, ['.f..f.', 'ff.ff.', '.ffff.', '..ff..'], { f: '#F1F5FF' }),
    belly: tummy('#E3EBFA') + cells(12, 23, ['f..ff..f', '.ff..ff.', '........', 'f..ff..f', '.ff..ff.'], { f: '#B5C4E8' }),
    face: cells(11, 16, ['..yyyyyy..', '.yyyyyyyy.', 'yyynyynyyy', 'yyyyyyyyyy', '.oooooooo.', '...oooo...', '....oo....'], { y: '#FFD98A', o: '#F0A04F', n: '#A8604F' }) },
  golem: { name: 'Golem de mousse', dflt: 'Galet-Doux', rarity: 'legendaire', body: '#A39CC4', feet: '#6E6590',
    story: ["Il garde la bibliothèque depuis mille ans. Il n'a jamais mis d'amende à personne.", "Des fleurs poussent sur sa tête quand tu apprends quelque chose de nouveau.", "La rune sur son cœur s'allume à chaque séance terminée. Elle dit : « encore une »."],
    back: [0, 1].map(m => `<g${m ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}><path d="M56 112L22 116L8 140L14 176L30 190L48 182L56 160Z" fill="#8B83AE"/><path d="M12 142L24 118L52 116L46 128L30 130L24 146Z" fill="#6FCB8A"/></g>`).join(''),
    hair: cells(8, 5, ['....p...........', '...pyp.....w....', '....p.....wyw...', '...ggg.gg..w....', '..gGgggggGggg...', '.gggggGggggggg..', 'ggGg.gggg.gGggg.', '.gg...gg...gg.g.'], { g: '#6FCB8A', G: '#3FA872', p: '#FF8FC9', w: '#FFFFFF', y: '#FFD04F' }),
    belly: cells(8, 13, ['...............k', '..............kk', '................', '................', '................', '................', '................', '.....cccccc.....', 'k...c......c....', 'kk..c..cc..c....', '.k..c.c..c.c....', '....c..cc..c...k', '.....c....c...kk', '......cccc....k.', '................', '.gg..........g..', 'gggg........ggg.'], { k: '#7A719F', c: '#4FE3FF', g: '#6FCB8A' }),
    face: smile(18) },
  fennec: { name: 'Fennec', dflt: 'Dune', rarity: 'peuCommun', body: '#F7D9A8', feet: '#D9A06B',
    story: ["Dune entend tout : le vent, les étoiles et le papier du gâteau que tu ouvres.", "Elle vient d'un désert où l'on révise la nuit, parce qu'il y fait plus frais.", "Ses oreilles bougent quand elle réfléchit. En ce moment, elles bougent beaucoup."],
    back: '<path d="M140 196Q200 198 190 144Q180 118 162 142Q162 178 140 186Z" fill="#F7D9A8"/><path d="M190 144Q180 118 166 134Q176 146 190 144Z" fill="#8A5A4A" stroke-width="2.5"/>',
    ears: [0, 1].map(m => `<g${m ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}><path d="M88 66Q58 8 14 6Q12 66 54 102Z" fill="#F7D9A8"/><path d="M76 66Q54 28 26 20Q28 60 56 86Z" fill="#FFB8CF" stroke="none"/></g>`).join(''),
    belly: tummy('#FFF6E3') + '<ellipse cx="100" cy="118" rx="30" ry="15" fill="#FFF6E3" stroke="none"/>',
    face: cells(14, 17, ['.nn.', 'x..x', '.xx.'], { n: '#4B2A5E', x: '#4B2A5E' }) },
  cygne: { name: 'Cygne céleste', dflt: 'Lyre', rarity: 'mythique', body: '#F4F0FF', feet: '#8F7FE0',
    story: ["Lyre glisse sur la Voie lactée comme d'autres sur un étang.", "Chacune de ses plumes connaît le nom d'une étoile. Elle te les apprend, une par une.", "Quand tu doutes, elle replie son aile autour de toi. On y voit tout le ciel."],
    back: [0, 1].map(m => `<g${m ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}><path d="M58 118Q36 60 4 34Q-2 92 12 124Q2 128 6 150Q14 156 16 172Q38 182 60 168Z" fill="#E3DAFF"/><path d="M40 92Q26 58 8 44Q4 84 16 112Q28 112 40 92Z" fill="#6F5FE0" stroke="none"/></g>`).join('') + cells(1, 6, ['..w.........................w.', '..............................', '.....w..................w.....', '.w..........................c.', '....c....................w....', '..w........................w..'], { w: '#FFFFFF', c: '#8FF0FF' }),
    hair: cells(11, 3, ['....yy....', 'y..yyyy..y', 'yy.yccy.yy', 'yyyyyyyyyy', '.yoyyyyoy.'], { y: '#FFD04F', c: '#4FE3FF', o: '#FF6FC4' }),
    belly: tummy('#FFFFFF') + cells(11, 21, ['....b.....', '...bbb..c.', '....b.....', '.c......b.', '.......bbb', '..b.....b.', '.bbb..c...', '..b.......'], { b: '#A89BF0', c: '#5FD9F5' }),
    face: cells(12, 17, ['..kook..', '.oooooo.', '..dddd..'], { k: '#2D1A62', o: '#FFA347', O: '#FFA347', d: '#E0782F' }) },
  toucan: { name: 'Toucan', dflt: 'Mango', rarity: 'rare', body: '#4B4591', feet: '#5FC9E8',
    story: ["Mango a goûté tous les fruits de la jungle. Il a rédigé un classement, avec des notes.", "Son bec est si coloré qu'on le retrouve même dans le brouillard.", "Il répète tes leçons à voix haute. Très haute. Les voisins ont eu leur examen."],
    back: [0, 1].map(m => `<g${m ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}><path d="M54 118Q20 126 12 168Q28 166 32 180Q50 172 60 152Z" fill="#332D70"/></g>`).join('') + '<path d="M138 192Q170 214 190 200L182 186L158 178Z" fill="#332D70"/>',
    hair: cells(13, 5, ['..v..v', '.vv.vv', 'vvvvv.', '.vvv..'], { v: '#332D70' }),
    belly: '<ellipse cx="100" cy="150" rx="42" ry="34" fill="#FFF3C4"/><ellipse cx="100" cy="184" rx="30" ry="16" fill="#FF6F7F" stroke="none"/>',
    face: cells(11, 16, ['..yyyyyy..', '.yyyyoooo.', 'yyyyooooor', 'yyyooooorr', '.yyoooorr.', '...ooorr..', '.....rr...'], { y: '#FFD04F', o: '#FF9A3C', r: '#E8405F' }) },
  salamandre: { name: 'Salamandre de feu', dflt: 'Tison', rarity: 'legendaire', body: '#FF8F66', feet: '#C9406F',
    story: ["Tison garde ton thé à la bonne température. C'est tout un art.", "Elle dort dans la cheminée et se réveille avec des idées lumineuses.", "Sa flamme grandit avec ta motivation. Ce soir, on voit clair dans toute la chambre."],
    back: '<path d="M138 200Q196 212 188 158Q184 136 170 132Q176 152 168 164Q156 180 136 180Z" fill="#FF8F66"/>' + cells(26, 11, ['...o..', '..oo..', '..oyo.', '.oyyo.', '.oyyoo', 'oyywyo', 'oywwyo', 'oywwyo', '.oyyo.', '..oo..'], { o: '#FF6F3F', y: '#FFC93C', w: '#FFF7D6' }),
    hair: cells(11, 1, ['......o...', '..o..oo...', '..oo.oyo..', '.oyo.oyyo.', '.oyyooyyoo', 'ooyyyoywyo', 'oyywyyywyo', '.oywwyywo.'], { o: '#FF6F3F', y: '#FFC93C', w: '#FFF7D6' }),
    belly: tummy('#FFE3B5') + cells(8, 14, ['yy............yy', 'yy............yy', '................', '................', '................', '................', '................', '.y............y.', 'yy............yy', '................', '................', 'yy..............', 'yy............yy'], { y: '#FFD04F' }),
    face: smile(17) },
  alpaga: { name: 'Alpaga', dflt: 'Nougat', rarity: 'peuCommun', body: '#F7E6D0', feet: '#A8786A',
    story: ["Nougat prête sa laine à tous ceux qui ont froid pendant les révisions.", "Il fredonne en mâchant, et ça aide à se concentrer. Personne ne sait pourquoi.", "Sa coiffure change chaque lundi. Il appelle ça « repartir du bon pied »."],
    back: cells(3, 15, ['...www..............www...', '..wwww..............wwww..', '.wwwww..............wwwww.', 'wwwwww..............wwwwww', 'wwwwww..............wwwwww', '.wwwww..............wwwww.', 'wwwwww..............wwwwww', 'wwwwww..............wwwwww', '.wwwww..............wwwww.', '..wwww..............wwww..'], { w: '#FFF6E8' }),
    ears: cells(6, 4, ['.ww..............ww.', 'wwww............wwww', 'wppw............wppw', 'wppw............wppw', 'wppww..........wwppw', '.wpww..........wwpw.', '.wwwww........wwwww.', '..wwwww......wwwww..'], { w: '#F7E6D0', p: '#FFB5CF' }),
    hair: cells(10, 3, ['...www.www..', '..wwwwwwwww.', '.wwWwwwWwwww', 'wwwwwWwwwwww', '.wWwwwwwwWw.', '.wwwwWwwwww.', '..wwwwwwwww.', '..wwWwwwWww.', '...wwwwwww..'], { w: '#FFF6E8', W: '#EBCFB0' }),
    belly: tummy('#FFF6E8') + cells(9, 23, ['.dd...dd...dd.', 'd..d.d..d.d..d', '..............', '...dd...dd....', '..d..d.d..d...', '..............', '.....dd.......', '....d..d......'], { d: '#EBCFB0' }),
    face: cells(12, 16, ['.mmmmmm.', 'mmmkkmmm', 'mkmmmmkm', 'mmkkkkmm', '.mmmmmm.'], { m: '#FFFDF8', k: '#2D1A62' }) },
  hippocampe: { name: 'Hippocampe', dflt: 'Corail', rarity: 'epique', body: '#FFB84F', feet: '#F2785C',
    story: ["Corail nage tout droit, tout doucement, et arrive toujours à l'heure.", "Il s'accroche aux algues avec sa queue pour ne pas dériver de son programme.", "On dit que les hippocampes tiennent la promesse des chevaux de mer : ne jamais abandonner."],
    back: cells(22, 8, ['..ff.....', '.fFFf....', 'fFFFFf...', 'fFfFFFf..', '.fFFfFFf.', 'fFFFFfFf.', 'fFfFFFf..', '.fFFFf...', '..fff....', '.........', '.........', '.....bbb.', '....bbbbb', '...bb..bb', '.......bb', 'bb...bbb.', 'bbbbbbb..', '.bbbb....'], { f: '#F2785C', F: '#FFB5A0', b: '#FFB84F' }),
    hair: cells(11, 5, ['....f.....', '.f.fFf.f..', '.fffFfff..', 'fFFfFfFFf.', '.fFFFFFf..', '..fFFFf...'], { f: '#F2785C', F: '#FFB5A0' }),
    belly: tummy('#FFF0C4') + cells(11, 24, ['dddddddddd', '..........', 'dddddddddd', '..........', 'dddddddddd', '..........', '.dddddddd.'], { d: '#F2C06B' }),
    face: cells(12, 16, ['..oooo..', '.oooooo.', '.oOOOOo.', '.oOkkOo.', '..oooo..'], { o: '#FFA23F', O: '#FFD98A', k: '#2D1A62' }) },
  zebre: { name: 'Zèbre', dflt: 'Marelle', rarity: 'rare', body: '#F7F3FF', feet: '#4B3F85',
    story: ["Marelle raye les tâches terminées. Elle a commencé par elle-même.", "Personne ne sait si elle est blanche à rayures ou violette à rayures. Elle non plus.", "Elle ne court jamais avant une épreuve : elle garde ses forces pour la ligne d'arrivée."],
    back: cells(23, 20, ['bbbb....', '...bb...', '....bb..', '.....bb.', '.....bb.', '....bb..', '.....kk.', '....kkkk', '....kkk.'], { b: '#F7F3FF', k: '#4B3F85' }),
    ears: cells(6, 4, ['..kk..', '.kwwk.', '.wppw.', '.wppww', '.wppww', '..wpww', '..wwww'], { w: '#F7F3FF', p: '#FFB5CF', k: '#4B3F85' }) + cells(20, 4, ['..kk..', '.kwwk.', '.wppw.', 'wwppw.', 'wwppw.', 'wwpw..', 'wwww..'], { w: '#F7F3FF', p: '#FFB5CF', k: '#4B3F85' }),
    hair: cells(12, 2, ['...kk...', '..kkkk..', '.kkwwkk.', '.kwkkwk.', 'kkwkkwkk', 'kwkkkkwk', '.kkwwkk.', '..kkkk..', '..k..k..', '...kk...'], { k: '#4B3F85', w: '#8F7FD0' }),
    belly: tummy('#FFFFFF') + cells(8, 10, ['.kk..........kk.', '................', 'kk............kk', '................', '................', '................', '................', '................', 'kk............kk', '................', '................', '.kkk........kkk.', 'kkkk........kkkk', '................', 'kkkk........kkkk', '.kkk........kkk.', '................', '.kkkk......kkkk.', '...kk......kk...'], { k: '#4B3F85' }),
    face: cells(12, 17, ['.gggggg.', 'gkggggkg', 'gggggggg', '.ggppgg.'], { g: '#8F82C8', k: '#2D1A62', p: '#FF9FC4' }) },
  loupBrume: { name: 'Loup des brumes', dflt: 'Brumaire', rarity: 'epique', body: '#8E9CCB', feet: '#5F6BA3',
    story: ["Brumaire apparaît les matins de brouillard, toujours à l'heure du premier chapitre.", "Il hurle à la lune quand une fiche est enfin apprise. La lune lui répond parfois.", "Sa meute, c'est toi. Il ne laisse jamais personne réviser seul."],
    back: cells(22, 14, ['.....ww...', '....wwww..', '...wwwwww.', '..bwwwwww.', '..bbbwwbbb', '.bbbbbbbbb', '.bbbBbbbbb', 'bbbbBbbbbb', 'bbbBBbbbb.', 'bbbBbbbbb.', 'bbbbbbbb..', 'bbbbbbb...', '.bbbb.....'], { b: '#8E9CCB', B: '#6F7DB5', w: '#F1F5FF' }),
    ears: cells(7, 3, ['.B......', '.BB.....', '.BbB....', '.BpbB...', '.BppbB..', 'BbppbbB.', 'BbbpbbbB', 'BbbbbbbB'], { B: '#5F6BA3', b: '#8E9CCB', p: '#FFB5DA' }) + cells(17, 3, ['......B.', '.....BB.', '....BbB.', '...BbpB.', '..BbppB.', '.BbbppbB', 'BbbbpbbB', 'BbbbbbbB'], { B: '#5F6BA3', b: '#8E9CCB', p: '#FFB5DA' }),
    hair: cells(13, 8, ['..BB..', '.BBBB.', '..BB..', '..BB..'], { B: '#5F6BA3' }),
    belly: tummy('#F1F5FF') + cells(7, 17, ['.ww............ww.', 'wwwww........wwwww', 'wwwwwww....wwwwwww', '.wwwwwwwwwwwwwwww.', '..wwwwwwwwwwwwww..', '...w.wwwwwwww.w...', '.....w.wwww.w.....'], { w: '#F1F5FF' }),
    face: cells(12, 13, ['BB....BB', '........', '........', '........', '...nn...', '..wnnw..', '.xwwwwx.', '..xxxx..'], { B: '#F1F5FF', n: '#2D1A62', x: '#2D1A62', w: '#F1F5FF' }) },
  rhinoceros: { name: 'Rhinocéros', dflt: 'Granit', rarity: 'rare', body: '#A9B0D0', feet: '#7A80AD',
    story: ["Granit fonce tête baissée dans les exercices difficiles. Les faciles, il les contourne poliment.", "Un petit oiseau lui lit ses fiches à l'oreille pendant qu'il marche.", "Il a la peau dure et le cœur tout mou. Ne le répète pas."],
    back: cells(23, 24, ['...bb.', '....b.', '...bb.', '..bb..', 'bbb...'], { b: '#A9B0D0' }),
    ears: cells(7, 5, ['.bbb.', 'bbpbb', 'bppbb', 'bppbb', '.bpbb', '.bbbb'], { b: '#A9B0D0', p: '#FFB8D6' }) + cells(20, 5, ['.bbb.', 'bbpbb', 'bbppb', 'bbppb', 'bbpb.', 'bbbb.'], { b: '#A9B0D0', p: '#FFB8D6' }),
    hair: cells(17, 3, ['...yy..', '..yyyyo', 'y.yxyo.', 'yyyyyy.', '.yyyy..', '..y.y..'], { y: '#FFD04F', x: '#2D1A62', o: '#FF8A3C' }),
    belly: tummy('#D9DDF0') + cells(7, 22, ['dd..............dd', '.ddd..........ddd.', '....d........d....', '..................', 'dd..............dd', '.ddd..........ddd.'], { d: '#7A80AD' }),
    face: cells(11, 11, ['....ww....', '....ww....', '...wwwW...', '...wwwW...', '...wwWW...', '..wwwwWW..', '.mmmmmmmm.', 'mmmmmmmmmm', 'mmkmmmmkmm', 'mmmmmmmmmm', '.mmxxxxmm.'], { w: '#FFF6E0', W: '#E3CFB5', m: '#C4CAE6', k: '#5F6498', x: '#2D1A62' }) },
  dragonJade: { name: 'Dragon de jade', dflt: 'Longévité', rarity: 'legendaire', body: '#4FC49A', feet: '#E8A83F',
    story: ["Longévité garde une perle qui brille un peu plus à chaque heure de travail.", "Il vole sans ailes : il suffit, dit-il, de ne jamais regarder l'heure.", "Ses moustaches frémissent quand une bonne idée approche. Reste concentré, elles bougent."],
    back: cells(22, 9, ['......rr..', '.....rggr.', '....rgGgg.', '.....rgGgg', '......rgGg', '.....rggGg', '....rggGg.', '...rggGgg.', '..rggGgg..', '.rggGgg...', '.rgGgg....', 'rggGg.....', '.rgGgg....', '..rgGgg...', '...gggg...'], { g: '#4FC49A', G: '#A6F0D0', r: '#FF7F5F' }),
    ears: cells(5, 1, ['.y..y....', '.yy.yy...', '..yyyy...', '...yyy...', '....yyy..', '.gg..yyy.', 'gggg..yy.', '.ggGg.yy.', '..gggggy.'], { y: '#FFC93C', g: '#4FC49A', G: '#A6F0D0' }) + cells(18, 1, ['....y..y.', '...yy.yy.', '...yyyy..', '...yyy...', '..yyy....', '.yyy..gg.', '.yy..gggg', '.yy.gGgg.', '.yggggg..'], { y: '#FFC93C', g: '#4FC49A', G: '#A6F0D0' }),
    hair: cells(12, 4, ['...rr...', '.r.rr.r.', '.rrOOrr.', 'rrOOOOrr', '.rrOOrr.', '..rrrr..'], { r: '#FF7F5F', O: '#FFC08F' }),
    belly: tummy('#FFE9A8') + cells(10, 21, ['.yyyyyyyyyy.', '............', 'yyyyyyyyyyyy', '.....pp.....', '....pPPp....', 'yyypPWPPpyyy', '...pPPPPp...', '....pPPp....', 'yyyyyppyyyyy', '............', '.yyyyyyyyyy.'], { y: '#F2C45F', p: '#B98CFF', P: '#E3CDFF', W: '#FFFFFF' }),
    face: cells(5, 15, ['yy..................yy', '.yy................yy.', '..yy...gggggggg...yy..', '...yyyGgnggggngGyyy...', '......gggggggggg......', '......gxwxxxxwxg......', '.......gggggggg.......'], { y: '#FFC93C', g: '#8FE8C4', G: '#C9FAE3', n: '#1F6F68', x: '#2D1A62', w: '#FFFFFF' }) },
  // la petite amie du pingouin (pas adoptable, se débloque à part)
  pingouine: { name: 'Pingouine', dflt: 'Perle', body: '#cbbde6', feet: '#f9c9a0', belly: pengBelly,
    face: beak + '<path d="M78 100L74 96M81 98L79 93M122 100L126 96M119 98L121 93" stroke="#3b3550" stroke-width="2.2" stroke-linecap="round"/>',
    hair: '<g transform="translate(128 68)" fill="#f9cdd9" stroke="#2D1A62" stroke-width="2.5"><circle cx="-7" r="7"/><circle cx="7" r="7"/><circle cy="-7" r="7"/><circle cy="7" r="7"/><circle r="5" fill="#fde49a"/></g>' },
};
const PARTNER_PRICE = 250;
const RARITY = {
  commun: { name: 'Commun', color: '#D9F7FF' }, peuCommun: { name: 'Peu commun', color: '#8FF0FF' }, rare: { name: 'Rare', color: '#4FE3FF' },
  epique: { name: 'Épique', color: '#FF4FD8' }, legendaire: { name: 'Légendaire', color: '#FFC46B' }, mythique: { name: 'Mythique', color: '#FF8FE6' },
};
const RARITY_KEYS = Object.keys(RARITY);
const COLL = Object.keys(SPECIES).filter(k => SPECIES[k].rarity) // la collection (sans Perle), rangée par rareté
  .sort((a, b) => RARITY_KEYS.indexOf(SPECIES[a].rarity) - RARITY_KEYS.indexOf(SPECIES[b].rarity));
// px : couleurs du dessin de l'œuf (swap de pix : coquille, bord, taches)
// Un œuf par rareté : il éclot après min minutes de révision (cumulées sur tous les œufs à la fois) et donne un compagnon de cette rareté
const EGGS = {
  commun:     { name: 'Œuf commun',     price: 100, min: 180,  color: RARITY.commun.color,     odds: { commun: 1 }, px: 'lbLcyC' },
  peuCommun:  { name: 'Œuf peu commun', price: 180, min: 360,  color: RARITY.peuCommun.color,  odds: { peuCommun: 1 }, px: 'lcLCyb' },
  rare:       { name: 'Œuf rare',       price: 300, min: 600,  color: RARITY.rare.color,       odds: { rare: 1 }, px: 'lCLvyb' },
  epique:     { name: 'Œuf épique',     price: 450, min: 900,  color: RARITY.epique.color,     odds: { epique: 1 }, px: 'lPLVyy' },
  legendaire: { name: 'Œuf légendaire', price: 650, min: 1200, color: RARITY.legendaire.color, odds: { legendaire: 1 }, px: 'loLOyw' },
  mythique:   { name: 'Œuf mythique',   price: 900, min: 1440, color: RARITY.mythique.color,   odds: { mythique: 1 }, px: 'lpLPyC' },
};
// Chaque niveau d'amitié ajoute une réplique, et un souvenir (histoire), un accessoire ou une animation
const LEVEL_UNLOCKS = {
  2: { story: 0, line: 'Tu veux connaître mon histoire ? Regarde ma fiche 📖' },
  3: { cos: 'amitie', line: 'On forme une super équipe, toi et moi 🤝' },
  4: { anim: 'calin', line: "Clique sur moi, j'ai un câlin pour toi 🤗" },
  5: { story: 1, line: 'Je me sens tellement bien ici avec toi 🏡' },
  6: { cos: 'fleursTete', line: "J'ai cueilli des fleurs pour fêter notre amitié 🌸" },
  7: { anim: 'danse', line: "J'ai inventé une danse de la réussite, clique pour voir ! 💃" },
  8: { story: 2, line: "Je ne t'ai jamais raconté la fin de mon histoire… 📖" },
  9: { cos: 'aureole', line: 'Tu brilles plus fort que mon auréole ✨' },
  10: { anim: 'etoiles', line: 'Meilleurs amis pour toujours 💗' },
};
const ANIMS = { calin: 'Câlin', danse: 'Danse', etoiles: "Pluie d'étoiles" };
const unlockText = u => u.story != null ? 'un souvenir dans sa fiche' : u.cos ? COSMETICS[u.cos].name : `l'animation « ${ANIMS[u.anim]} »`;
const animOf = sp => Object.entries(LEVEL_UNLOCKS).filter(([l, u]) => u.anim && levelOf(S.friend[sp] || 0) >= l).map(([, u]) => u.anim).pop();
const storyLevel = i => +Object.keys(LEVEL_UNLOCKS).find(l => LEVEL_UNLOCKS[l].story === i);
const nameOf = sp => S.names[sp] || SPECIES[sp].dflt;

// Dessin vectoriel d'une couche : 'base' (le corps et le visage, sans yeux ni joues), 'cos' (accessoires) ou 'book'.
// Le contour est tracé en MAGIC : pixPet() le reconnaît et le remplace par une teinte plus sombre de la couleur voisine.
const MAGIC = '#010203', PET_N = 32, PET_M = 35, PET_SS = 8; // 32 × 35 pixels, 8 × 8 points mesurés par pixel
function petVec(sp, eq, layer, wrap = true) {
  const P = SPECIES[sp], cos = s => eq[s] ? COSMETICS[eq[s]].svg : '', W = PET_N + 2, H = PET_M + 2;
  const g = {
    // les pieds passent devant le corps : en pixels, derrière, il n'en restait qu'une rangée cachée par le contour
    base: `<g stroke="${MAGIC}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">${P.back || ''}${P.ears || ''}
      <path d="M46 118Q22 150 40 172Q52 160 56 140Z" fill="${P.body}"/><path d="M154 118Q178 150 160 172Q148 160 144 140Z" fill="${P.body}"/>
      <path d="M100 56C140 56 162 100 162 140C162 186 136 208 100 208C64 208 38 186 38 140C38 100 60 56 100 56Z" fill="${P.body}"/></g>
      <g stroke="none">${P.belly}</g><g stroke="${MAGIC}" stroke-width="6"><ellipse cx="76" cy="206" rx="17" ry="8" fill="${P.feet}"/><ellipse cx="124" cy="206" rx="17" ry="8" fill="${P.feet}"/></g>${P.face}<g stroke="${MAGIC}" stroke-width="4" stroke-linejoin="round">${eq.tete ? '' : P.hair || ''}</g>`,
    cos: `<g stroke="${MAGIC}" stroke-width="4" stroke-linejoin="round">${cos('cou')}${cos('yeux')}${cos('tete')}</g>`,
    // livre ouvert : couverture magenta autour des pages, pour qu'il se voie sur tous les ventres clairs. Profondeur : pages qui
    // plongent vers le creux de la reliure, tranche des pages en bas, épaisseur de la couverture (lumière en haut à gauche)
    book: cells(8, 26, ['..wwwww..wwwww..', 'hmwwwwwsswwwwwmd', 'hmwwwwsggswwwwmd', 'hmwwwwsggswwwwmd', 'hmwwwwwggwwwwsmd', 'hmeeeeeggeeeeemd', 'hmmmmmmmmmmmmmmd', '.dddddddddddddd.'],
      { h: '#FF8FE6', m: '#FF4FD8', d: '#C2329F', w: '#FFF7FE', s: '#F1E2FA', g: '#C9A6E4', e: '#D9BDEE' }),
  }[layer];
  if (!wrap) return g;
  // une case de marge autour des 200 × 220 du dessin, pour le contour
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W * PET_SS}" height="${H * PET_SS}" viewBox="${-200 / PET_N} ${-220 / PET_M} ${200 * W / PET_N} ${220 * H / PET_M}" preserveAspectRatio="none">${g}</svg>`;
}
const mixHex = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const luma = c => [1, 3, 5].reduce((s, i, k) => s + parseInt(c.slice(i, i + 2), 16) * [.3, .59, .11][k], 0);
const loadImg = src => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; });
function petCells(img) { // chaque pixel prend la couleur la plus présente dans sa case ; le contour et l'encre du visage passent en priorité
  const W = PET_N + 2, H = PET_M + 2, k = PET_SS, cv = document.createElement('canvas');
  cv.width = W * k; cv.height = H * k;
  const cx = cv.getContext('2d'); cx.drawImage(img, 0, 0);
  const d = cx.getImageData(0, 0, W * k, H * k).data, out = [], ink = LINE.toLowerCase();
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const n = {}; let op = 0;
    for (let y = j * k; y < j * k + k; y++) for (let x = i * k; x < i * k + k; x++) {
      const o = (y * W * k + x) * 4;
      if (d[o + 3] < 128) continue;
      op++;
      if (d[o + 3] === 255) { const c = '#' + (1 << 24 | d[o] << 16 | d[o + 1] << 8 | d[o + 2]).toString(16).slice(1); n[c] = (n[c] || 0) + 1; }
    }
    const all = k * k, best = Object.keys(n).sort((a, b) => n[b] - n[a])[0];
    out.push(op < all / 2 ? null : (n[MAGIC] || 0) >= .4 * all ? MAGIC : (n[ink] || 0) >= .25 * all ? LINE : best || null);
  }
  return out;
}
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], N8 = [...N4, [1, 1], [1, -1], [-1, 1], [-1, -1]];
function softPx(g, shade) { // style doux : pas de trait foncé, le bord prend une teinte plus sombre de sa couleur ; ombre violette en bas à droite
  const W = PET_N + 2, at = (i, j) => i < 0 || j < 0 || i >= W || j * W + i >= g.length ? null : g[j * W + i], count = {};
  g.forEach(c => c && (count[c] = (count[c] || 0) + 1));
  return g.map((c, n) => {
    if (!c || c === LINE) return c;
    const i = n % W, j = Math.floor(n / W), out = (a, b) => { const v = at(i + a, j + b); return !v || v === MAGIC; };
    if (c === MAGIC) {
      const near = {};
      N8.forEach(([a, b]) => { const v = at(i + a, j + b); if (v && v !== MAGIC && v !== LINE) near[v] = (near[v] || 0) + 1; });
      const base = Object.keys(near).sort((a, b) => near[b] - near[a])[0];
      return base ? mixHex(base, LINE, .45) : '#4B1A72';
    }
    if (N4.some(([a, b]) => !at(i + a, j + b))) return mixHex(c, LINE, .45);
    if (!shade || count[c] < 16) return c;
    if (out(2, 2) || out(1, 1)) return mixHex(c, '#4B1A72', .3);
    if (out(-1, -1)) return mixHex(c, '#FFFFFF', .5);
    return c;
  });
}
function pxRects(g) { // une <rect> par suite de pixels identiques sur une ligne
  const W = PET_N + 2; let s = '';
  for (let n = 0; n < g.length;) {
    let r = 1; while (g[n + r] === g[n] && (n + r) % W) r++;
    if (g[n]) s += `<rect x="${n % W}" y="${Math.floor(n / W)}" width="${r}" height="1" fill="${g[n]}"/>`;
    n += r;
  }
  return s;
}
// Chromatique : chaque couleur du corps prend la couleur de la ville de même luminosité (violets → magenta → cyan) ;
// si elle change à peine (chat cosmique, déjà violet), elle vire au cyan néon
const SHINY_RAMP = [[0, '#150B31'], [60, '#4B1A72'], [110, '#7A2380'], [160, '#FF4FD8'], [205, '#FF8FE6'], [235, '#BFF6FF'], [256, '#D9F7FF']];
function shinyHex(c) {
  const l = luma(c), i = SHINY_RAMP.findIndex(([v]) => v > l), [a, ca] = SHINY_RAMP[i - 1], [b, cb] = SHINY_RAMP[i], s = mixHex(ca, cb, (l - a) / (b - a));
  const far = [1, 3, 5].reduce((t, k) => t + Math.abs(parseInt(c.slice(k, k + 2), 16) - parseInt(s.slice(k, k + 2), 16)), 0);
  return far < 90 ? mixHex(c, '#4FE3FF', .55) : s;
}
async function pixPet(sp, eq, shiny) {
  const [base, cos, book] = await Promise.all(['base', 'cos', 'book'].map(async l =>
    petCells(await loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(petVec(sp, eq, l))))));
  // recoloré avant softPx, pour que le bord, l'ombre et le reflet suivent ; l'encre du visage (LINE) ne bouge pas
  const W = PET_N + 2, g = softPx(shiny ? base.map(c => c && c !== MAGIC && c !== LINE ? shinyHex(c) : c) : base, true), set = (i, j, c) => { if (g[j * W + i]) g[j * W + i] = c; };
  const px = X => 1 + Math.floor(X * PET_N / 200), py = Y => 1 + Math.floor(Y * PET_M / 220);
  const ex = px(84), ey = py(104), kx = px(68), ky = py(122), shut = g.map(() => null);
  for (const x0 of [ex - 1, W - 1 - ex]) { // yeux 2 × 2 avec un reflet ; clairs sur une tache foncée (panda, raton)
    const under = g[ey * W + (x0 < W / 2 ? x0 + 1 : x0)], dark = under && luma(under) < 90; // la case intérieure des deux côtés, sinon les deux yeux diffèrent
    for (const a of [0, 1]) { // yeux fermés (clignement, sommeil) : la couleur d'en dessous, puis un trait
      const k = (ey - 1) * W + x0 + a;
      if (g[k]) { shut[k] = g[k]; shut[k + W] = dark ? mixHex(under, '#FFFFFF', .45) : LINE; }
    }
    [[0, -1], [1, -1], [0, 0], [1, 0]].forEach(([a, b]) => set(x0 + a, ey + b, dark ? '#FFF7FE' : LINE));
    if (!dark) set(x0, ey - 1, '#FFF7FE');
  }
  for (const x0 of [kx, W - 2 - kx]) { set(x0, ky, '#FF8FE6'); set(x0 + 1, ky, '#FF8FE6'); } // joues
  const bk = softPx(book), top = Math.floor(bk.findIndex(Boolean) / W), mid = W / 2;
  // page qui se tourne pendant le travail : 3 images (droite, debout, gauche), montrées l'une après l'autre en CSS
  const page = (x, h) => { const p = g.map(() => null); for (let y = top - h; y < top; y++) for (const a of [0, 1]) p[y * W + x + a] = y === top - h ? '#C9A6E4' : a ? '#D9BDEE' : '#FFF7FE'; return pxRects(p); }; // côté éclairé, côté ombre, tranche
  const delay = [...sp + eq.tete + eq.yeux + eq.cou].reduce((s, ch) => s + ch.charCodeAt(0), 0) % 50 / 10; // les compagnons ne clignent pas tous ensemble
  return `<svg viewBox="0 0 ${W} ${PET_M + 2}" shape-rendering="crispEdges" aria-hidden="true" style="--bd:-${delay}s">${pxRects(g)}<g class="blink">${pxRects(shut)}</g>${pxRects(softPx(cos))}`
    + `<g class="book">${pxRects(bk)}${top > 3 ? `<g class="pf">${page(mid + 2, 2)}</g><g class="pf">${page(mid - 1, 4)}</g><g class="pf">${page(mid - 4, 2)}</g>` : ''}</g></svg>`;
}
// Les compagnons sont dessinés une fois pour toutes (en tâche de fond) : en attendant, une case vide de la même taille.
const pxPets = {}, pxWait = new Set();
function petSVG(sp, eq = {}, shiny = S.shiny.includes(sp)) {
  const key = [sp, eq.tete, eq.yeux, eq.cou, shiny ? 'chroma' : ''].join('|');
  if (pxPets[key]) return pxPets[key];
  if (!pxWait.has(key)) {
    pxWait.add(key);
    pixPet(sp, eq, shiny).catch(() => // navigateur qui refuse de relire le canvas : le dessin vectoriel d'origine (sans chromatique)
      `<svg viewBox="0 0 200 220" aria-hidden="true">${(petVec(sp, eq, 'base', false) + petVec(sp, eq, 'cos', false)).replaceAll(MAGIC, LINE)}<circle cx="84" cy="104" r="4.5" fill="${LINE}"/><circle cx="116" cy="104" r="4.5" fill="${LINE}"/><g class="book">${petVec(sp, eq, 'book', false).replaceAll(MAGIC, LINE)}</g></svg>`).then(svg => {
      pxPets[key] = svg; pxWait.delete(key);
      [document, pip?.document].forEach(d => d?.querySelectorAll(`svg[data-pk="${CSS.escape(key)}"]`).forEach(el => { el.outerHTML = svg; })); // la fenêtre 📌 aussi
    });
  }
  return `<svg data-pk="${esc(key)}" viewBox="0 0 ${PET_N + 2} ${PET_M + 2}" aria-hidden="true"></svg>`;
}
const petsHTML = (sp = S.species, partner = S.partner, eqMain = S.equip, eqPartner = S.partnerEquip, shiny = S.shiny) => `<button class="pet main" data-talk aria-label="Parler à ${esc(nameOf(sp))}">${petSVG(sp, eqMain, shiny.includes(sp))}</button>` +
  (partner ? `<div class="pet partner">${petSVG('pingouine', eqPartner)}</div><span class="love" aria-hidden="true"></span>` : '');

