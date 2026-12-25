const PXANIM = {
  souffle: { w: 84, h: 84, draw(g, f, n) { // respiration guidée : le halo s'ouvre quand on inspire, se referme quand on expire
    const { up, open } = breathPos(performance.now() - breathAt), R = 19 + (PXA.still ? 11 : open * 21), bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const [bord, vif, doux] = n ? ['#4FE3FF', '#BFF6FF', 'rgba(79, 227, 255, .34)'] : ['#4FE3FF', '#FFF7FE', 'rgba(79, 227, 255, .42)'];
    for (let y = 0; y < 84; y++) for (let x = 0; x < 84; x++) {
      const d = Math.hypot(x - 41.5, y - 41.5);
      if (d >= R - 2 && d < R) g.p(x, y, x + y < 76 && d >= R - 1 ? vif : bord);
      else if (d < R && (d / R) ** 2.2 * 15 > bayer[y % 4 * 4 + x % 4]) g.p(x, y, doux); // trame de plus en plus serrée vers le bord
    }
    if (!PXA.still) for (let i = 0; i < 10; i++) { // l'air entre ou sort
      const a = i * .628 + i % 3 * .2, q = (f * .05 + i * .37) % 1, r = R + 2 + (up ? 1 - q : q) * 12;
      if (r < 41) g.rect(41.5 + Math.cos(a) * r, 41.5 + Math.sin(a) * r, 1 + i % 2, 1 + i % 2, i % 3 ? bord : '#FF8FE6');
    }
  } },
  cheminee: { w: 20, h: 18, draw(g, f) { // le feu danse : chaque colonne de flamme monte et descend à son rythme
    g.spr('cheminee', 0, 0); g.rect(6, 6, 8, 8, '#150B31');
    [2, 4, 6, 7, 7, 5, 4, 2].forEach((b, i) => {
      const h = Math.max(1, Math.min(8, b + [0, 1, 0, -1][(f + i * 5) % 4] * (S.vol.feu > 0 ? 2 : 1))); // flammes plus vives avec le son Feu
      for (let j = 0; j < h; j++) g.p(6 + i, 13 - j, j === h - 1 ? '#FF4FD8' : j >= h - 3 ? '#FFC46B' : '#FFD99A');
    });
  } },
  tourneDisque: { w: 18, h: 18, draw(g, f) { // pendant le travail : le disque tourne, des notes s'envolent
    g.spr('tourneDisque', 2, 9);
    if (!studying()) return;
    const a = f * .7; g.p(2 + 6.5 + Math.cos(a) * 3.5, 9 + 2.6 + Math.sin(a) * 1.2, '#FFF7FE');
    note(g, 0, f, 0); note(g, 13, f, 1);
  } },
  lampeLave: { w: 6, h: 13, draw(g, f) { // bulles qui montent et redescendent
    g.spr('lampeLave', 0, 0); cellsOf('lampeLave', 'Pp').forEach(([x, y]) => g.p(x, y, '#FF4FD8'));
    [[0, 1], [5, 2], [9, 1]].forEach(([k, x]) => { const t = (f + k) % 12, y = 2 + (t < 6 ? 6 - t : t - 6); g.rect(x, y, 2, 1, '#FFB8EE'); });
  } },
  borne: { w: 10, h: 16, draw(g, f) { // pendant la pause : une balle rebondit entre deux raquettes ; le bouton clignote
    g.spr('arcade', 0, 0);
    if (onBreak()) {
      g.rect(3, 4, 4, 3, '#150B31');
      const bx = [0, 1, 2, 3, 2, 1][f % 6], by = [0, 1, 2, 1][f % 4];
      g.p(3 + bx, 4 + by, '#FFD99A'); g.p(3, 4 + Math.min(2, by), '#4FE3FF'); g.p(6, 4 + Math.max(0, by - 1), '#FF4FD8');
    }
    g.p(2, 9, f % 4 < 2 ? '#FF4FD8' : '#FFB8EE');
  } },
  ordi: { w: 12, h: 12, draw(g, f) { // pendant le travail : du code vert défile ; le curseur clignote toujours
    g.spr('ordi', 0, 0); g.rect(3, 2, 6, 4, '#150B31');
    if (studying()) for (let r = 0; r < 4; r++) { const l = (r + f) % 7, len = 1 + (l * 5) % 5; for (let i = 0; i < 6; i++) if (i < len && (l + i) % 3) g.p(3 + i, 2 + r, '#4FE3B0'); }
    if (f % 4 < 2) g.p(studying() ? 8 : 3, 5, '#4FE3B0');
  } },
  disco: { w: 33, h: 20, draw(g, f) { // scintille ; après une session complète, des taches de lumière tournent autour
    g.spr('disco', 12, 0); cellsOf('disco', 'wc').forEach(([x, y]) => g.p(12 + x, y, (x + y + (f >> 2)) % 2 ? '#FFF7FE' : '#8FF0FF'));
    if (Date.now() < partyUntil) ['#FF4FD8', '#4FE3FF', '#FFD99A', '#4FE3B0'].forEach((c, k) => { const a = f * .35 + k * Math.PI / 2; g.rect(Math.round(15 + Math.cos(a) * 14), Math.round(9 + Math.sin(a) * 8), 2, 2, c); });
  } },
  planetes: { w: 17, h: 10, draw(g, f) { // chaque planète se balance à son rythme
    g.rect(2, 0, 13, 1, LINE);
    [[3, 5, '#FFD99A'], [8, 7, '#FF4FD8'], [13, 4, '#4FE3FF']].forEach(([x, len, c], k) => {
      const dx = Math.round(Math.sin(f * .3 + k * 2) * 1.4);
      g.line(x, 1, x + dx, len, LINE); g.ell(x + dx + .5, len + 1.5, 1.5, c);
    });
  } },
  monstera: { w: 15, h: 15, draw(g, f) { // les feuilles ondulent quand le vent souffle (son Vent ou vue Forêt)
    const wind = S.vol.wind > 0 || S.view === 'foret';
    SPR.monstera.forEach((r, y) => { const dx = wind && y < 9 ? Math.round(Math.sin(f * .45 - y * .5) * (9 - y) / 6) : 0; [...r].forEach((ch, x) => ch !== '.' && g.p(1 + x + dx, y, PXC[ch])); });
  } },
  neonLune: { w: 8, h: 8, draw(g, f, n) { // la nuit, le tube vacille de temps en temps
    const on = !n || f % 30 !== 6 && f % 30 !== 8;
    g.spr('neonLune', 0, 0, { P: !n ? '#FF8FE6' : on ? '#FF4FD8' : '#7A2380' });
  } },
  telescope: { w: 16, h: 18, draw(g, f, n) { // la nuit : une étoile scintille au bout, une étoile filante passe
    g.spr('telescope', 0, 5);
    if (!n) return;
    g.p(14, 2, '#FFD99A'); if (f % 6 < 3) [[13, 2], [15, 2], [14, 1], [14, 3]].forEach(([x, y]) => g.p(x, y, '#FFD99A'));
    const t = f % 30; if (t < 6) for (let i = 0; i < 3; i++) g.p(15 - t * 2 + i, t + (i >> 1), i ? '#BFF6FF' : '#FFF7FE');
  } },
  radio: { w: 17, h: 15, draw(g, f) { // quand un son d'ambiance joue : les haut-parleurs battent, des notes sortent
    g.spr('radio', 2, 7);
    if (!Object.values(S.vol).some(v => v > 0)) return;
    const beat = f % 4 < 2; [[3, 3], [9, 3]].forEach(([x, y]) => { g.rect(2 + x, 7 + y, 3, 2, beat ? '#FF4FD8' : '#150B31'); g.p(3 + x, 7 + y + (beat ? 0 : 1), '#FFF7FE'); });
    note(g, 0, f, 0); note(g, 13, f, 2);
  } },
  calendrier: { w: 13, h: 13, draw(g, f) { // le jour se coche quand tu as cliqué « Je suis là », avec un éclat juste après
    g.spr('calendrier', 2, 2);
    if (S.streak.last !== today()) return;
    [[6, 8], [5, 7], [7, 7]].forEach(([x, y]) => g.p(x, y, '#4FE3B0'));
    if (Date.now() - checkedAt < 2500 && f % 4 < 2) [[0, -3], [3, 0], [-3, 0], [0, 3]].forEach(([dx, dy]) => g.p(6 + dx, 8 + dy, '#FFD99A'));
  } },
  globe: { w: 9, h: 12, draw(g, f) { // les continents défilent lentement
    g.spr('globe', 0, 0); const land = 'ccgggcccggccccgggggcccgc';
    cellsOf('globe', 'cg').forEach(([x, y]) => g.p(x, y, land[(x + y * 3 + (f >> 1)) % land.length] === 'g' ? '#4FE3B0' : '#8FF0FF'));
  } },
  bonsai: { w: 11, h: 10, draw(g) { // une feuille de plus par heure de révision (8 au plus)
    g.spr('bonsai', 0, 0);
    [[1, 0], [8, 0], [4, 0], [0, 2], [10, 2], [6, -1], [2, -1], [9, 1]].slice(0, Math.min(8, Math.floor(S.totalMin / 60))).forEach(([x, y]) => g.p(x, 1 + y, '#4FE3B0'));
  } },
  lampeBureau: { w: 13, h: 13, draw(g, f, n) { // allumée quand le minuteur tourne
    const on = T.running;
    if (on) g.halo(6, 5, 6, n ? '#7A2380' : '#FFD99A');
    g.spr('lampeBureau', 2, 3, on ? {} : { y: '#C9A6E4' });
    if (on) for (let i = 0; i < 3; i++) g.p(4 + i, 7 + i, '#FFD99A');
  } },
  sablier: { w: 9, h: 13, draw(g, f) { // suit la phase du minuteur : le sable tombe pendant qu'il tourne
    g.spr('sablier', 0, 0);
    const r = sandOf(T.left, T.total, T.elapsed, T.running), byFloor = (a, b) => b[1] - a[1] || Math.abs(a[0] - 4) - Math.abs(b[0] - 4);
    const top = cellsOf('sablier', 'b').filter(([, y]) => y <= 6).sort(byFloor), bot = cellsOf('sablier', 'b').filter(([, y]) => y >= 7).sort(byFloor);
    const nb = Math.round((1 - r) * bot.length);
    top.slice(0, Math.round(r * top.length)).forEach(([x, y]) => g.p(x, y, '#FFC46B'));
    bot.slice(0, nb).forEach(([x, y]) => g.p(x, y, '#FFC46B'));
    if (T.running && r > 0) for (let y = 7; y < (nb ? bot[nb - 1][1] : 11); y++) if ((y + f) % 2) g.p(4, y, '#FFD99A');
  } },
  moka: { w: 12, h: 19, draw(g, f, n) { // pendant le travail, le café fume
    g.spr('moka', 1, 8);
    if (studying()) for (let k = 0; k < 3; k++) { const t = (f + k * 4) % 12; if (t < 10) g.rect(3 + k + Math.round(Math.sin((f + k * 3) * .5)), 7 - (t * .75 | 0), 2, 1, t < 6 ? (n ? '#E7CFF5' : '#C9A6E4') : (n ? '#8E5BB5' : '#E7CFF5')); }
  } },
  nuageLampe: { w: 14, h: 16, draw(g, f, n) { // veilleuse ambrée la nuit ; il pleut dessous quand le son Pluie joue (ou avec une vue pluvieuse)
    g.spr('nuageLampe', 0, 0, n ? { w: '#FFD99A', l: '#FFC46B' } : {});
    if (S.vol.rain > 0 || VIEWS[S.view].rain) [3, 6, 9, 11].forEach((x, k) => { const t = (f + k * 3) % 8; g.p(x, 8 + t, '#4FE3FF'); if (t < 7) g.p(x, 9 + t, '#8FF0FF'); });
  } },
  ardoise: { w: 22, h: 12, draw(g) { // un bâton de craie par pomodoro fini aujourd'hui, barrés par cinq ; un cœur tant qu'il n'y en a aucun
    g.spr('ardoise', 0, 0);
    const n = dayStats().pomos;
    if (!n) return g.spr('coeurMini', 7, 3, { k: CHALK, P: CHALK, w: CHALK });
    for (let i = 0; i < Math.min(n, 10); i++) { const x0 = 3 + (i / 5 | 0) * 9, j = i % 5; j < 4 ? g.line(x0 + j * 2, 4, x0 + j * 2, 8, CHALK) : g.line(x0 - 1, 8, x0 + 7, 4, CHALK); }
    if (n > 10) [[19, 2], [18, 3], [19, 3], [20, 3], [19, 4]].forEach(([x, y]) => g.p(x, y, '#FFD99A'));
  } },
  chevalet: { w: 12, h: 20, draw(g) { // le tableau se peint touche par touche avec les minutes révisées aujourd'hui (fini à 2 h)
    g.spr('chevalet', 0, 0);
    const pic = (x, y) => (x - 7) ** 2 + (y - 1.5) ** 2 <= 2.5 ? '#FFC46B' : x === 2 && y === 5 ? '#FF4FD8' : y >= 4 + Math.round(Math.sin(x * .7)) ? (y === 6 ? '#22A783' : '#4FE3B0') : y < 2 ? '#8FF0FF' : '#BFF6FF';
    const cells = []; for (let y = 0; y < 7; y++) for (let x = 0; x < 10; x++) cells.push([x, y]);
    cells.sort((a, b) => hash2(...a) - hash2(...b)).slice(0, Math.round(Math.min(1, dayStats().minutes / 120) * cells.length)).forEach(([x, y]) => g.p(1 + x, 2 + y, pic(x, y)));
  } },
  chaudron: { w: 12, h: 17, draw(g, f) { // pendant la pause : la potion bouillonne et des bulles montent
    g.spr('chaudron', 0, 8);
    if (!onBreak()) return;
    for (let x = 1; x < 11; x++) if ((x + f) % 4 === 0) g.p(x, 9, '#B8F5E0');
    [[3, 0], [6, 3], [8, 6]].forEach(([x, o]) => { const t = (f + o) % 9; if (t < 8) g.p(x + (t >> 2) % 2, 8 - t, t < 5 ? '#4FE3B0' : '#B8F5E0'); });
    [3, 6, 8].forEach((x, k) => g.p(x, 16, (f + k) % 2 ? '#FFC46B' : '#FF4FD8')); // flammes sous le chaudron
  } },
  percolateur: { w: 10, h: 20, draw(g, f, n) { // le percolateur du Café : il fume, trois fois plus pendant les pauses ; pendant le travail, le café coule et le voyant clignote
    g.spr('percolateur', 0, 8, n ? { p: '#7A2380', r: '#FF4FD8', l: '#8E5BB5', w: '#E7CFF5' } : {});
    if (studying()) { g.p(4, 14, f % 4 < 2 ? '#E8943A' : ''); if (f % 4 < 2) g.p(7, 10, '#2D1A62'); }
    for (let i = 0; i < (onBreak() ? 3 : 1); i++) {
      const t = (f + i * 4) % 12, x = [3, 6, 4][i] + Math.round(Math.sin((f + i * 5) * .4)), c = t < 4 ? (n ? '#D9BDEE' : '#BFF6FF') : (n ? '#8E5BB5' : '#D9F7FF');
      if (t < 8) { g.p(x, 7 - t, c); g.p(x + ((t >> 1) % 2 ? 1 : -1), 8 - t, c); }
    }
  } },
  projecteur: { w: 30, h: 22, draw(g, f, n) { // pendant le travail : les bobines tournent et le faisceau s'allume vers la fenêtre
    g.spr('projecteur', 0, 0, studying() && f % 2 ? { O: '#FFD99A' } : {});
    if (!studying()) return;
    for (let x = 10; x < 30; x++) { const d = x - 9, mid = 5 + d * .5, half = d * .3;
      for (let y = Math.ceil(mid - half); y <= mid + half; y++) if ((x + y) % 2 && y < 22) g.p(x, y, n ? '#FFC46B' : '#FFD99A'); }
    [[14, 0], [20, 3], [25, 5]].forEach(([x, o]) => (f + o) % 6 < 3 && g.p(x, Math.round(5 + (x - 9) * .5) + (f + o) % 3 - 1, '#FFF7FE')); // poussière dans la lumière
  } },
  lampeBanquier: { w: 18, h: 21, draw(g, f, n) { // allumée la nuit et pendant le travail : ampoule blanche et cône de lumière sous l'abat-jour
    const on = n || studying(), V = '#4E9C82'; // le seul vert de la chambre : jade éteint, assez bleu pour aller avec les violets
    if (on) for (let y = 6; y < 10; y++) for (let x = 4; x < 14; x++) if (Math.abs(x - 8.5) <= 2.5 + (y - 6) * .7) g.p(x, y, n ? 'rgba(255, 217, 154, .45)' : 'rgba(255, 247, 254, .6)');
    g.spr('lampeBanquier', 0, 0, { g: V, G: mixHex(V, '#2D1A62', .4), h: mixHex(V, '#FFF7FE', .45), w: on ? '#FFF7FE' : '#C9A6E4', y: on ? '#FFD99A' : '#FFC46B' });
  } },
  planteSerie: { w: 13, h: 26, draw(g) { // une feuille par jour de série (15 au plus, puis une fleur) ; fanée quand la série est cassée
    const cur = curStreak(), dead = !cur && S.streak.cur > 0, n = Math.min(15, dead ? S.streak.cur : cur);
    g.spr('pot', 2, 20);
    if (!n) return g.p(6, 19, '#4FE3B0'); // une graine qui attend
    const top = 19 - Math.ceil(n * 1.2);
    for (let y = top; y < 20; y++) g.p(6 + (dead && y < top + 3 ? top + 3 - y : 0), y, dead ? '#8E5BB5' : '#22A783'); // tige (penchée si fanée)
    for (let i = 0; i < n; i++) {
      const y = 18 - Math.floor(i * 1.2), s = i % 2 ? 1 : -1;
      g.p(6 + s, y, dead ? '#C9A6E4' : '#4FE3B0'); g.p(6 + 2 * s, y + (dead ? 1 : -1), dead ? '#8E5BB5' : '#22A783');
    }
    if (!dead && n === 15) [[0, -2], [-1, -1], [1, -1], [0, 0]].forEach(([dx, dy], k) => g.p(6 + dx, top + dy, k === 3 ? '#FFD99A' : '#FF4FD8'));
  } },
  aquariumSol: { w: 20, h: 12, draw(g, f, n) { // un poisson de plus par œuf éclos (12 au plus)
    g.spr('aquariumSol', 0, 0);
    for (let y = 2; y < 9; y++) g.rect(1, y, 18, 1, n ? (y < 5 ? '#241050' : '#201246') : (y < 5 ? '#8FF0FF' : '#4FE3FF'));
    [[3, 0], [15, 4]].forEach(([x, o]) => { for (let y = 6; y < 9; y++) g.p(x + ((f + o + y) % 4 < 2 ? 0 : 1), y, '#4FE3B0'); }); // algues
    const cols = ['#FF4FD8', '#FFC46B', '#FF8FE6', '#FF4F6D', '#FFD99A', '#4FE3B0'];
    for (let i = 0; i < Math.min(12, S.hatched); i++) {
      const t = (f + i * 11) % 30, right = t < 15, x = 2 + (right ? t : 29 - t), y = 3 + (i * 5) % 6;
      g.p(x, y, cols[i % cols.length]); g.p(x + 1, y, cols[i % cols.length]); g.p(right ? x - 1 : x + 2, y, n ? '#BFF6FF' : '#FFF7FE');
    }
    const b = f % 8; g.p(10 + (b >> 1) % 2, 8 - b, n ? '#4FE3FF' : '#FFF7FE');
  } },
    bocalPieces: { w: 9, h: 11, draw(g, f) { // se remplit avec les pièces gagnées aujourd'hui, plein au plafond du jour
    g.spr('bocalVide', 0, 0);
    const n = Math.round(Math.min(1, dayStats().coins / CFG.coinsPerDay) * 7);
    for (let j = 0; j < n; j++) for (let x = 2; x < 7; x++) g.p(x, 9 - j, hash2(x, j) % 3 ? '#FFC46B' : '#E8943A');
    if (n === 7 && f % 8 < 2) g.p(3, 3, '#FFF7FE');
  } },
  trophees: { w: 22, h: 10, draw(g, f) { // un trophée par succès débloqué (7 au plus sur l'étagère)
    g.rect(0, 8, 22, 1, '#8E5BB5'); g.p(2, 9, '#2D1A62'); g.p(19, 9, '#2D1A62');
    const n = Math.min(7, S.ach.length);
    for (let i = 0; i < n; i++) {
      const x = 1 + i * 3, [hi, c] = [['#FFD99A', '#FFC46B'], ['#FFF7FE', '#C9A6E4'], ['#FFE3D3', '#E8943A']][i % 3];
      g.p(x, 4, hi); g.rect(x + 1, 4, 2, 1, c); g.rect(x, 5, 3, 1, c); g.p(x + 1, 6, c); g.rect(x, 7, 3, 1, '#2D1A62');
      if (i === n - 1 && f % 16 < 2) g.p(x + 1, 3, '#FFF7FE');
    }
  } },
  tableauExamens: { w: 20, h: 14, draw(g, f) { // un post-it par examen à venir : cyan, ambre à 10 jours, rouge (et qui bouge) à 3 jours
    g.rect(0, 0, 20, 14, '#2D1A62'); g.rect(1, 1, 18, 12, '#FFF7FE');
    const d = today(), d0 = dayNum(d);
    S.exams.filter(e => e.date >= d).sort((a, b) => a.date < b.date ? -1 : 1).slice(0, 6).forEach((e, i) => {
      const left = dayNum(e.date) - d0, x = 2 + (i % 3) * 6, y = 2 + (i / 3 | 0) * 6 - (left <= 3 && f % 8 < 4 ? 1 : 0);
      g.rect(x, y, 4, 4, left <= 3 ? '#FF4F6D' : left <= 10 ? '#FFC46B' : '#8FF0FF');
      g.rect(x + 1, y + 2, 2, 1, '#2D1A62'); g.p(x + 1, y, '#FF4FD8');
    });
  } },
  bougie: { w: 7, h: 16, draw(g, f, n) { // fond pendant la phase du minuteur, flamme quand il tourne
    const h = 1 + Math.round((T.started ? sandOf(T.left, T.total, T.elapsed, T.running) : 1) * 9), top = 14 - h;
    if (T.running && n) g.halo(3, top - 2, 3, '#7A2380');
    g.rect(2, top, 3, h, '#FFF7FE'); g.rect(4, top, 1, h, '#E7CFF5'); if (h > 3) g.p(2, top + 1, '#E7CFF5');
    g.p(3, top - 1, '#2D1A62');
    if (T.running) { const s = f % 4 < 2 ? 0 : 1; g.p(3, top - 2, '#FFC46B'); g.p(3 - s, top - 3, '#FFD99A'); g.p(3, top - 4 + s, '#FF4FD8'); }
    g.rect(1, 14, 5, 1, '#FFC46B'); g.rect(0, 15, 7, 1, '#E8943A');
  } },
  tasseFumante: { w: SPR.tasse[0].length, h: SPR.tasse.length + 6, draw(g, f, n) { // le café fume en volutes
    g.spr('tasse', 0, 6);
    for (let k = 0; k < 2; k++) for (let j = 0; j < 5; j++) { const t = (f + k * 3 + j) % 8; if (t < 5) g.p(2 + k * 2 + Math.round(Math.sin((f + j * 2 + k * 4) * .5)), 5 - j, n ? '#C9A6E4' : '#D9BDEE'); }
  } },
  feuxArtifice: { w: 96, h: 48, fill: true, draw(g, f) { // une fusée de temps en temps, un vrai feu d'artifice après une session complète
    const party = Date.now() < partyUntil, cols = ['#FF4FD8', '#4FE3FF', '#FFC46B', '#4FE3B0', '#FF8FE6'];
    for (const off of party ? [0, 9, 17] : [0]) {
      const k = Math.floor((f + off) / 24), t = (f + off) % 24;
      if (!party && k % 3) continue;
      const cx = 14 + hash2(k, off) % 68, cy = 8 + hash2(off + 1, k) % 14, c = cols[(k + off) % 5];
      if (t < 6) { const y = Math.round(47 - (47 - cy) * t / 6); g.p(cx, y, '#FFF7FE'); g.p(cx, y + 1, '#FFC46B'); continue; }
      const r = t - 6;
      if (r > 14) continue;
      for (let a = 0; a < 12; a++) {
        if (r > 9 && (a + f) % 2) continue;
        const ang = a * Math.PI / 6;
        g.p(cx + Math.cos(ang) * r * .8, cy + Math.sin(ang) * r * .6 + r * r * .02, r < 3 ? '#FFF7FE' : c);
      }
    }
  } },
  foraine: { w: 96, h: 48, fill: true, draw(g, f, n) { // les nacelles s'allument une à une au fil de la phase (sans minuteur : en 30 s), toutes (et qui clignotent) après une session complète
    const party = Date.now() < partyUntil, lit = party ? 8 : Math.ceil((T.started ? 1 - sandOf(T.left, T.total, T.elapsed, T.running) : f % 240 / 240) * 8);
    if (n) for (let j = 0; j < 16; j++) { const a = j * Math.PI / 8; g.p(30 + Math.cos(a) * 15.6, 22 + Math.sin(a) * 15.6, (j + (f >> 1)) % 2 ? '#FFD99A' : '#FF4FD8'); }
    for (let i = 0; i < 8; i++) {
      const a = f * .02 + i * Math.PI / 4, x = Math.round(30 + Math.cos(a) * 16), y = Math.round(22 + Math.sin(a) * 16), on = i < lit && (!party || (f + i) % 4 < 3);
      g.p(x, y, '#2D1A62');
      g.rect(x - 1, y + 1, 3, 2, on ? ['#FF4FD8', '#4FE3FF', '#FFC46B', '#4FE3B0'][i % 4] : n ? '#35206F' : '#E7CFF5');
    }
  } },
  gare: { w: 96, h: 48, fill: true, draw(g, f, n) { // un train passe à chaque fin de phase, et toutes les 50 s
    const ph = T.phase + T.count;
    if (this.ph !== ph) { if (this.ph != null) this.t0 = f; this.ph = ph; }
    if (this.t0 == null || f < this.t0 || f - this.t0 > 400) this.t0 = f;
    const x = 96 - (f - this.t0) * 2;
    for (let c = 0; c < 4; c++) {
      const cx = x + c * 21; if (cx > 96 || cx + 20 < 0) continue;
      g.rect(cx, 24, 20, 1, n ? '#201246' : '#4B1A72'); g.rect(cx, 25, 20, 7, n ? '#35206F' : '#E7CFF5'); g.rect(cx, 30, 20, 1, '#FF4FD8');
      for (let w = 2; w < 18; w += 4) g.rect(cx + w, 26, 2, 2, n ? '#FFC46B' : '#BFF6FF');
      g.rect(cx + 2, 32, 2, 1, '#2D1A62'); g.rect(cx + 15, 32, 2, 1, '#2D1A62');
    }
    if (x > -20 && x < 98) { g.rect(x - 2, 26, 2, 6, n ? '#35206F' : '#E7CFF5'); g.p(x - 2, 30, '#FFD99A'); } // nez de la locomotive
  } },
  train: { w: 96, h: 48, fill: true, draw(g, f, n) { // le paysage défile par plans : montagnes lentes, villages, puis arbres, poteaux et passage à niveau tout près
    const a = f >> 2, b = f, c = f * 4, at = (u, P) => (u % P + P) % P; // décalage de chaque plan, en pixels du paysage
    for (let x = 0; x < 96; x++) {
      const m = trainRelief(x + a, 192, 6, 3, 9, 8, .8), h = trainRelief(x + b, 288, 7, 5, 29, 5, .3);
      g.rect(x, m, 1, 41 - m, n ? '#4B1A72' : '#D9BDEE');
      if (m < 18) g.rect(x, m, 1, 2, n ? '#D9BDEE' : '#FFF7FE'); // neige sur les sommets
      g.rect(x, h, 1, 41 - h, n ? '#201246' : '#B8F5E0');
    }
    TRAIN_HOUSES.forEach((u, i) => { // maisons posées sur les collines, fenêtres ambrées la nuit
      const x = at(u - b + 8, 288) - 8, y = trainRelief(u + 3, 288, 7, 5, 29, 5, .3) + 1;
      if (x > 96) return;
      g.rect(x, y - 4, 6, 4, n ? '#2D1A62' : '#FBE9FF');
      [[-1, 8], [0, 6], [1, 4]].forEach(([d, w], j) => g.rect(x + d, y - 5 - j, w, 1, n ? '#7A2380' : '#FF8FE6'));
      g.p(x + 1, y - 3, n ? (i % 3 ? '#FFC46B' : '#241050') : '#8FF0FF'); g.p(x + 4, y - 3, n ? (i % 2 ? '#FFD99A' : '#FFC46B') : '#8FF0FF');
    });
    for (let k = 0; k < 24; k++) { // arbres tout près (période 768)
      if (hash2(k, 11) % 3 === 0) continue;
      const x = at(k * 32 + hash2(k, 12) % 16 - c, 768) - 8, r = 3 + hash2(k, 13) % 3, y = 37 - r - hash2(k, 14) % 3;
      if (x > 104) continue;
      g.rect(x, y, 2, 41 - y, n ? '#110927' : '#74449B'); g.ell(x + 1, y, r, n ? '#150B31' : '#22A783'); g.ell(x, y - 1, r * .5, n ? '#201246' : '#4FE3B0');
    }
    const pole = n ? '#150B31' : '#2D1A62';
    for (let x = 0; x < 96; x++) { const d = at(x + c, 48); g.p(x, 15 + Math.round(3 - 3 * ((d - 24) / 24) ** 2), pole); } // fil entre les poteaux
    for (let x = -at(c, 48); x < 98; x += 48) { g.rect(x, 13, 1, 28, pole); g.rect(x - 2, 14, 5, 1, pole); }
    for (let x = 0; x < 96; x++) { const d = at(x + c, 768); if (d % 384 > 100 && d % 384 < 230) { g.p(x, 37, n ? '#35206F' : '#FFF7FE'); if (d % 6 === 0) g.rect(x, 36, 1, 5, n ? '#35206F' : '#FFF7FE'); } } // clôture
    g.rect(0, 41, 96, 7, n ? '#150B31' : '#4FE3B0');
    const cx = at(620 - c, 768) - 20; // passage à niveau, une fois par tour (24 s)
    if (cx < 100) {
      g.rect(cx, 41, 14, 4, n ? '#35206F' : '#E7CFF5'); // la route
      for (let i = 0; i < 16; i++) g.p(cx - 2 + i, 36, (i >> 1) % 2 ? '#FFF7FE' : '#FF4FD8'); // barrière baissée
      const on = f % 4 < 2;
      if (n) g.halo(on ? cx + 13 : cx + 15, 30, 3, '#7A2380');
      g.rect(cx + 14, 25, 1, 16, '#2D1A62');
      [[0, 0], [1, 1], [2, 2], [0, 2], [2, 0]].forEach(([i, j]) => g.p(cx + 13 + i, 24 + j, '#FFF7FE')); // croix de Saint-André
      g.p(cx + 13, 30, on ? '#FF4FD8' : '#4B1A72'); g.p(cx + 15, 30, on ? '#4B1A72' : '#FF4FD8');
    }
    for (let x = 0; x < 96; x++) g.rect(x, 45, 1, 3, hash2(at(x + f * 8, 768) >> 3, 16) % 4 ? (n ? '#201246' : '#C9A6E4') : (n ? '#35206F' : '#E7CFF5')); // ballast flou, tout près
  } },
  abysses: { w: 96, h: 48, fill: true, draw(g, f, n) { // des méduses qui montent en pulsant, avec un halo la nuit
    [[18, '#FF4FD8', 0], [50, '#4FE3FF', 17], [78, '#FF8FE6', 31]].forEach(([x0, c, o]) => {
      const y = Math.round(44 - (f * .25 + o) % 52), x = x0 + Math.round(Math.sin((f + o) * .1) * 3), open = (f + o) % 6 < 3;
      if (n) g.halo(x, y + 1, 5, '#35206F');
      g.rect(x - 1, y - 1, 3, 1, c); g.rect(x - (open ? 3 : 2), y, open ? 7 : 5, 2, c); g.p(x - 1, y, '#FFF7FE');
      for (let t = -1; t <= 1; t++) for (let j = 2; j < 6; j++) if ((j + f + t) % 3) g.p(x + t * 2 + ((j + (f >> 1)) % 2), y + j, c);
    });
    g.p(60 + Math.round(Math.sin(f * .3)), 47 - f % 48, '#BFF6FF');
  } },
  toits: { w: 96, h: 48, fill: true, draw(g, f, n) { // la cheminée fume ; le chat se promène sur le faîte pendant les pauses, sinon il attend
    const c = n ? '#150B31' : '#2D1A62';
    for (let j = 0; j < 5; j++) { const t = (f + j * 3) % 15; if (t < 10) g.p(14 + Math.round(Math.sin((f + j * 4) * .3)), 22 - t, n ? '#4B1A72' : '#C9A6E4'); }
    if (onBreak()) {
      const x = Math.round(f * .5) % 112 - 8, step = f % 4 < 2;
      ['....k.k', 'k...kkk', '.kkkkk.', step ? '.k...k.' : '..k.k..'].forEach((r, j) => [...r].forEach((ch, i) => ch === 'k' && g.p(x + i, 26 + j, c)));
      if (n) g.p(x + 5, 27, '#FFD99A');
    } else {
      ['..k.k', '..kkk', '.kkk.', 'kkkk.', 'kkkk.'].forEach((r, j) => [...r].forEach((ch, i) => ch === 'k' && g.p(18 + i, 25 + j, c)));
      if (n && f % 40 > 3) g.p(21, 26, '#FFD99A'); // il cligne des yeux
    }
  } },
  grues: { w: 25, h: 18, draw(g, f) { // une grue en papier par session complète des 7 derniers jours
    g.rect(2, 1, 20, 1, '#8E5BB5'); g.p(12, 0, '#2D1A62');
    const n = Math.min(7, S.sessions.filter(x => x.full && x.date >= weekFrom()).length);
    for (let i = 0; i < n; i++) {
      const x = 3 + i * 3, len = i % 2 ? 9 : 4, sw = Math.round(Math.sin(f * .15 + i) * .6);
      g.line(x, 2, x + sw, 1 + len, '#C9A6E4');
      g.spr('grue', x + sw - 2, 2 + len, { P: ['#FF4FD8', '#4FE3FF', '#FFC46B', '#4FE3B0'][i % 4] });
    }
  } },
  carte: { w: 22, h: 13, draw(g) { // une punaise par matière révisée cette semaine, plus grosse avec les minutes
    g.spr('carte', 0, 0);
    const from = weekFrom(), min = {};
    S.sessions.forEach(x => { if (x.date >= from && x.sub) min[x.sub] = (min[x.sub] || 0) + x.sec / 60; });
    S.subjects.forEach(su => {
      const m = min[su.id]; if (!m) return;
      const h = hash2(su.id, 7), x = 3 + h % 15, y = 3 + (h >> 8) % 6;
      g.p(x, y + 1, '#2D1A62'); g.p(x, y, su.color);
      if (m >= 60) { g.p(x + 1, y, su.color); g.p(x, y - 1, su.color); g.p(x + 1, y - 1, su.color); }
      if (m >= 180) g.p(x, y - 1, '#FFF7FE');
    });
  } },
  polaroids: { w: 32, h: 12, draw(g) { // une photo par compagnon adopté (les 6 derniers), à la couleur de sa rareté
    const sag = x => 1 + Math.round(Math.sin(Math.PI * x / 31) * 2);
    for (let x = 0; x < 32; x++) g.p(x, sag(x), '#8E5BB5');
    S.pets.slice(-6).forEach((k, i) => {
      const x0 = 1 + i * 5, y0 = sag(x0 + 2) + 1, c = RARITY[SPECIES[k]?.rarity]?.color || '#E7CFF5';
      g.rect(x0 + 1, y0 + 1, 4, 6, '#C9A6E4'); g.rect(x0, y0, 4, 6, '#FFF7FE');
      g.rect(x0 + 1, y0 + 1, 2, 3, c); g.p(x0 + 1, y0 + 2, '#2D1A62'); g.p(x0 + 2, y0 + 2, '#2D1A62'); g.p(x0 + 1, y0 - 1, '#FFC46B');
    });
  } },
  coucou: { w: 11, h: 23, draw(g, f) { // l'oiseau sort à chaque fin de phase ; le balancier bat quand le minuteur tourne
    const s = T.running ? [-2, -1, 0, 1, 2, 1, 0, -1][f % 8] : 0;
    g.line(5, 16, 5 + s, 20, '#8E5BB5'); g.rect(4 + s, 20, 2, 2, '#FFC46B');
    g.spr('coucou', 0, 0);
    if (Date.now() - phaseAt < 4000) { const b = f % 4 < 2 ? 0 : 1; g.rect(4, 6 + b, 3, 2, '#FF4FD8'); g.p(4, 6 + b, '#2D1A62'); g.p(5, 8 + b, '#FFC46B'); }
  } },
  ventilo: { w: 11, h: 17, draw(g, f) { // les pales tournent pendant le travail, lentement pendant les pauses
    g.spr('ventilo', 0, 0, { P: 'transparent' });
    const a = studying() ? f * .9 : onBreak() ? f * .25 : 0;
    for (let k = 0; k < 3; k++) for (let r = 1; r <= 3; r++) g.p(5 + Math.round(Math.cos(a + k * 2.09) * r), 5 + Math.round(Math.sin(a + k * 2.09) * r), r === 3 ? '#FF8FE6' : '#FF4FD8');
    g.p(5, 5, '#FFF7FE');
  } },
  neonCactus: { w: 9, h: 10, draw(g, f, n) { // comme le néon lune : la nuit, le tube vacille de temps en temps
    const on = !n || f % 37 !== 5 && f % 37 !== 7;
    g.spr('neonCactus', 0, 0, { C: !n ? '#4FE3B0' : on ? '#4FE3FF' : '#35206F', P: !n ? '#FF8FE6' : on ? '#FF4FD8' : '#7A2380' });
  } },
  montgolfieres: { w: 96, h: 48, fill: true, draw(g, f, n) { // trois ballons qui montent en dérivant ; la nuit, la flamme du brûleur clignote
    [['#FF4FD8', '#FFD99A', .25, 14], ['#4FE3FF', '#FFF7FE', .18, 50], ['#FFC46B', '#FF8FE6', .3, 78]].forEach(([a, b, v, x0], i) => {
      const y = 50 - Math.round(f * v + i * 23) % 70, x = x0 + Math.round(Math.sin(f * .04 + i) * 3);
      MONTGOLFIERE.forEach((r, j) => [...r].forEach((ch, k) => ch !== '.' && g.p(x + k, y + j, ch === 'a' ? a : ch === 'b' ? b : ch === 'f' ? (n && (f + i) % 4 < 2 ? '#FFD99A' : '') : LINE)));
    });
  } },
  lac: { w: 96, h: 48, fill: true, draw(g, f, n) { // reflet qui scintille sous le soleil ou la lune ; un canard le jour, des lucioles la nuit
    for (let y = 25; y < 46; y += 2) { const w = Math.max(1, 5 - ((y - 25) / 5 | 0)); g.rect(70 - (w >> 1) + Math.round(Math.sin(f * .3 + y) * 1.2), y, w, 1, n ? '#E7CFF5' : '#FFD99A'); }
    if (n) return [[40, 20], [56, 18], [86, 21]].forEach(([x, y], i) => (f + i * 5) % 12 < 7 && g.p(x + Math.round(Math.sin(f * .1 + i) * 2), y + Math.round(Math.cos(f * .13 + i)), '#FFD99A'));
    const x = 100 - Math.round(f * .3) % 120, bob = f % 8 < 4 ? 0 : 1;
    g.rect(x, 31 + bob, 4, 2, '#FFF7FE'); g.p(x, 30 + bob, '#FFF7FE'); g.p(x, 29 + bob, '#4FE3B0'); g.p(x - 1, 29 + bob, '#FFC46B');
    g.p(x + 5, 33, '#D9F7FF'); g.p(x + 7, 32, '#D9F7FF');
  } },
  banquise: { w: 96, h: 48, fill: true, draw(g, f, n) { // un pingouin glisse sur le ventre ; la nuit, deux pingouins se baladent sous la neige
    const peint = (rows, x, y, map) => rows.forEach((r, j) => [...r].forEach((ch, i) => ch !== '.' && g.p(x + i, y + j, map[ch])));
    if (n) {
      for (let k = 0; k < 14; k++) g.p((k * 23 + (f >> 2) * (k % 3 - 1) + 400) % 96, (k * 17 + (f >> 1)) % 48, '#E7CFF5');
      [[0, 1], [40, -1]].forEach(([d, s]) => { // deux promeneurs, en sens inverse, qui se dandinent
        const x = s > 0 ? (Math.round(f * .25) + d) % 110 - 6 : 100 - (Math.round(f * .25) + d) % 110, pas = (f >> 2) % 2;
        peint([...(s > 0 ? ['.kk.', 'kwko', 'kwk.', 'kwk.'] : ['.kk.', 'okwk', '.kwk', '.kwk']), pas ? '.oo.' : 'o..o'], x, 38, { k: '#150B31', w: '#E7CFF5', o: '#FFC46B' });
      });
      return;
    }
    const x = 104 - Math.round(f * .7) % 130;
    peint(['..kkkk.', 'okwwwwk', '..kkkk.'], x, 40, { k: LINE, w: '#FFF7FE', o: '#FFC46B' });
    if (f % 4 < 2) { g.p(x + 8, 42, '#BFF6FF'); g.p(x + 10, 41, '#BFF6FF'); }
  } },
  fusee: { w: 96, h: 48, fill: true, draw(g, f, n) { // la fusée décolle à chaque fin de phase et toutes les 30 s, puis une autre revient sur le pas de tir
    const ph = T.phase + T.count;
    if (this.ph !== ph) { if (this.ph != null) this.t0 = f; this.ph = ph; }
    const tp = this.t0 == null || f < this.t0 || f - this.t0 > 90 ? -1 : f - this.t0;
    const t = tp >= 0 ? tp : f % 240 < 90 ? f % 240 : -1; // sinon un décollage toutes les 30 s (8 images/s)
    const y = 27 - (t < 10 ? 0 : Math.round((t - 10) ** 2 * .06)), x = 20 + (t >= 0 && t < 10 ? f % 2 : 0); // à gauche : la bulle du compagnon est à droite de la fenêtre
    if (t >= 0) { // flamme et fumée
      for (let k = 0; k < 4; k++) g.p(x + 1 + (k + f) % 3, y + 9 + k, k < 2 ? '#FFD99A' : '#FF4FD8');
      if (t < 40) for (let k = 0; k < 8; k++) g.rect(14 + (hash2(k, t >> 2) % 18), 35 - (hash2(k, 3) % 3), 2, 1, n ? '#8E5BB5' : '#FFF7FE');
    }
    g.spr('fusee', x, y, n ? { w: '#E7CFF5' } : {});
  } },
  cascade: { w: 96, h: 48, fill: true, draw(g, f, n) { // l'eau qui tombe et la brume du bassin
    for (let y = 9; y < 40; y++) { const [L, R] = cascadeBord(y); for (let x = L + 1; x < R; x++) if (((y - f * 2 + hash2(x, 9) % 9) % 6 + 6) % 6 === 0) g.p(x, y, n ? '#4FE3FF' : '#FFF7FE'); }
    for (let k = 0; k < 12; k++) g.p(36 + hash2(k, f >> 1) % 26, 38 + hash2(k, (f >> 1) + 1) % 3, n ? '#8FF0FF' : '#FFF7FE');
  } },
  volcan: { w: 96, h: 48, fill: true, draw(g, f, n) { // la fumée monte du cratère ; une éruption d'étincelles à chaque fin de phase et toutes les 30 s
    const ph = T.phase + T.count;
    if (this.ph !== ph) { if (this.ph != null) this.t0 = f; this.ph = ph; }
    const boom = f % 240 < 48 || this.t0 != null && f >= this.t0 && f - this.t0 < 48;
    if (n) g.halo(48, 13, 4, 'rgba(255, 79, 216, .35)');
    for (let k = 0; k < 5; k++) { const t = (f + k * 11) % 55; g.ell(48 + Math.sin((f + k * 7) * .08) * 2 + t * .2, 12 - t * .22, 1 + t / 22, n ? '#4B1A72' : '#E7CFF5'); }
    for (let k = 0; k < (boom ? 14 : 3); k++) { const t = (f + k * 5) % 20, vx = (hash2(k, 7) % 9 - 4) * .3; g.p(48 + vx * t, 13 - t * 1.4 + t * t * .07, k % 2 ? '#FFC46B' : '#FF4FD8'); }
  } },
  moulins: { w: 96, h: 48, fill: true, draw(g, f, n) { // les ailes tournent, plus vite pendant le travail
    const a = f * (studying() ? .25 : .08);
    MOULINS.forEach(([cx, hy], i) => {
      for (let b = 0; b < 4; b++) {
        const t = a + b * Math.PI / 2 + i, c = Math.cos(t), s = Math.sin(t);
        g.line(cx + c * 2 - s, hy + s * 2 + c, cx + c * 7 - s, hy + s * 7 + c, n ? '#C9A6E4' : '#FFF7FE'); // la toile
        g.line(cx, hy, cx + c * 7, hy + s * 7, n ? '#150B31' : LINE); // le bras
      }
      g.p(cx, hy, '#FFC46B');
    });
  } },
  lanternes: { w: 96, h: 48, fill: true, draw(g, f, n) { // des lanternes montent du lac et s'y reflètent ; plus nombreuses pendant les pauses
    for (let k = 0; k < (onBreak() ? 14 : 9); k++) {
      const y = Math.round(44 - (f * .12 + hash2(k, 2) % 50) % 50), x = 4 + hash2(k, 1) % 88 + Math.round(Math.sin(f * .05 + k) * 1.5);
      if (n) g.halo(x + 1, y + 2, 4, 'rgba(255, 196, 107, .25)');
      g.rect(x, y, 3, 4, n ? '#FFC46B' : '#FF8FE6'); g.rect(x, y, 3, 1, n ? '#E8943A' : '#FF4FD8'); g.p(x + 1, y + 2, n ? '#FFF7FE' : '#FFD99A');
      if (y < 32 && 68 - y < 48) g.rect(x, 68 - y, 3, 1, n ? 'rgba(255, 196, 107, .5)' : 'rgba(255, 79, 216, .35)'); // reflet
    }
  } },
  phare: { w: 96, h: 48, fill: true, draw(g, f, n) { // la nuit, le faisceau du phare balaie la mer ; un voilier passe, des mouettes le jour
    if (n) {
      const c = Math.cos(f * .05), len = Math.round(80 * Math.abs(c)), sg = Math.sign(c);
      g.halo(18, 8, Math.abs(c) < .3 ? 6 : 4, 'rgba(255, 196, 107, .35)');
      for (let x = 3; x < len; x++) for (let dy = -Math.floor(x * .1); dy <= x * .1; dy++) g.p(18 + sg * x, 8 + dy, 'rgba(255, 217, 154, .45)');
    } else for (let k = 0; k < 2; k++) { const x = (Math.round(f * .4) + k * 50) % 110 - 8, y = 8 + k * 6 + Math.round(Math.sin(f * .1 + k)); [[0, 1], [1, 0], [2, 1], [3, 0], [4, 1]].forEach(([i, j]) => g.p(x + i, y + j, LINE)); }
    const x = 100 - Math.round(f * .2) % 124, hull = n ? '#150B31' : '#8E5BB5';
    g.rect(x, 37, 9, 1, hull); g.rect(x + 1, 38, 7, 1, hull); g.line(x + 4, 30, x + 4, 36, n ? '#150B31' : LINE);
    for (let j = 0; j < 6; j++) g.rect(x + 5, 31 + j, 1 + (j >> 1), 1, j === 3 ? '#FF8FE6' : n ? '#E7CFF5' : '#FFF7FE');
    if (n) g.p(x + 4, 29, '#FFC46B');
  } },
  koi: { w: 96, h: 48, fill: true, draw(g, f, n) { // des carpes koï tournent dans le bassin, plus vite pendant les pauses ; lanterne allumée la nuit
    if (n) { g.halo(10, 15, 4, 'rgba(255, 196, 107, .35)'); for (let k = 0; k < 5; k++) if ((f + k * 3) % 10 < 6) g.p(4 + hash2(k, f >> 4) % 88, 14 + hash2(k, (f >> 4) + 9) % 10, '#FFD99A'); }
    const r = f % 32; if (r < 12) { const cx = 20 + hash2(f >> 5, 1) % 56, cy = 29 + hash2(f >> 5, 2) % 14, d = r / 3 + 1; [[d, 0], [-d, 0], [0, d / 2], [0, -d / 2]].forEach(([a, b]) => g.p(cx + a, cy + b, n ? '#4B1A72' : '#FFF7FE')); } // un rond dans l'eau
    const v = onBreak() ? .06 : .03;
    [['#FFF7FE', '#FF8FE6'], ['#FFC46B', '#FFF7FE'], ['#FF4FD8', '#FFF7FE']].forEach(([a, b], i) => {
      const sg = i % 2 ? -1 : 1, t = f * v * sg + i * 2.1, x = 48 + (34 - i * 5) * Math.cos(t), y = 35 + (6 - i) * Math.sin(t), s = -Math.sin(t) * sg >= 0 ? 1 : -1;
      [a, b, a, a].forEach((c, k) => g.p(x - s * k, y, c)); g.p(x - s * 4, y - 1, b); g.p(x - s * 4, y + 1, b);
    });
  } },
  cerfsVolants: { w: 96, h: 48, fill: true, draw(g, f, n) { // à gauche (la bulle cache la droite), des cerfs-volants dansent au vent, plus nombreux pendant les pauses ; lumineux la nuit
    [[8, 0, '#FF4FD8'], [30, 1.7, '#4FE3FF'], [48, 3.1, '#FFC46B'], [18, 4.4, '#FF8FE6'], [40, 5.5, '#8FF0FF']].slice(0, onBreak() ? 5 : 3).forEach(([x0, ph, col], k) => {
      const kx = Math.round(x0 + 9 + Math.sin(f * .05 + ph) * 4), ky = Math.round(9 + k * 3 + Math.cos(f * .07 + ph) * 2), ay = 37 + Math.round(Math.sin(x0 * .06) * 3);
      const m = Math.max(Math.abs(kx - x0), ay - ky - 4); for (let i = 0; i <= m; i += 2) g.p(x0 + (kx - x0) * i / m, ay + (ky + 4 - ay) * i / m, n ? '#7A5AA8' : '#C9A6E4'); // la ficelle
      if (n) g.halo(kx, ky, 4, 'rgba(79, 227, 255, .2)');
      for (let b = 1; b <= 4; b++) g.p(kx - b * 2 + Math.round(Math.sin(f * .2 + b)), ky + 3 + b * 2, b % 2 ? '#FFF7FE' : col); // la queue
      const sh = mixHex(col, '#2D1A62', .3);
      for (let j = -3; j <= 3; j++) for (let i = Math.abs(j) - 3; i <= 3 - Math.abs(j); i++) g.p(kx + i, ky + j, (i < 0) !== (j < 0) ? col : sh);
    });
  } },
  savane: { w: 96, h: 48, fill: true, draw(g, f, n) { // une girafe traverse (deux pendant les pauses), des oiseaux le jour, des étoiles qui scintillent la nuit
    const c = n ? '#4B1A72' : '#FFC46B', dk = n ? '#2D1A62' : '#E8943A', pas = (f >> 2) % 2;
    const girafe = x => {
      g.rect(x, 29, 7, 3, c); g.p(x - 1, 30, dk); g.p(x - 1, 31, dk);
      [0, 2, 4, 6].forEach((l, i) => g.line(x + l + (i % 2 === pas ? 1 : 0), 32, x + l, 37, c));
      g.line(x + 6, 28, x + 8, 21, c); g.line(x + 7, 28, x + 9, 21, c); g.rect(x + 8, 19, 3, 2, c); g.p(x + 8, 18, dk); g.p(x + 10, 18, dk);
      [[1, 29], [4, 30], [2, 31], [5, 29], [7, 25]].forEach(([a, b]) => g.p(x + a, b, dk));
    };
    const x = Math.round(f * .15) % 140 - 20; girafe(x); if (onBreak()) girafe(x - 16);
    if (n) for (let k = 0; k < 6; k++) { if ((f + k * 5) % 16 < 8) g.p(4 + hash2(k, 3) % 88, 2 + hash2(k, 4) % 14, '#FFF7FE'); }
    else for (let k = 0; k < 3; k++) { const bx = (Math.round(f * .35) + k * 5) % 120 - 12, by = 6 + (k % 2) * 2 + k, w = (f >> 2) % 2; g.p(bx, by + w, LINE); g.p(bx + 1, by + 1 - w, LINE); g.p(bx + 2, by + w, LINE); }
  } },
  ferme: { w: 96, h: 48, fill: true, draw(g, f, n) { // le jour, les moutons broutent ; la nuit et pendant les pauses, ils sautent la barrière un par un (on les compte)
    const W = n ? '#E7CFF5' : '#FFF7FE', D = n ? '#150B31' : LINE;
    const mouton = (x, y, bas) => { g.rect(x, y - 5, 5, 3, W); g.rect(x + 1, y - 6, 3, 1, W); g.rect(x + 5, y - 5 + bas, 2, 2, D); g.p(x + 1, y - 2, D); g.p(x + 3, y - 2, D); g.p(x + 1, y - 1, D); g.p(x + 3, y - 1, D); };
    if (n || onBreak()) for (let k = 0; k < 3; k++) { const x = 28 + Math.round(f * .5 + k * 22) % 66, d = x + 3 - 52; mouton(x, 41 - Math.max(0, Math.round(9 - d * d / 10)), 0); }
    else [30, 38, 64].forEach((x, k) => mouton(x, 41 + (k === 1 ? 2 : 0), (f + k * 7) % 24 < 12 ? 1 : 0));
  } },
  potager: { w: 96, h: 48, fill: true, draw(g, f, n) { // les légumes poussent avec les minutes révisées aujourd'hui (tout est mûr à 2 h) ; un oiseau se pose sur l'épouvantail pendant les pauses
    const gr = Math.min(1, dayStats().minutes / 120), leaf = n ? '#22A783' : '#4FE3B0';
    [[31, '#FFC46B'], [35, ''], [39, '#FF4FD8']].forEach(([y, fruit], r) => {
      for (let i = 0, x = 26 + r * 2; x < 94; i++, x += 6) {
        const h = 1 + Math.round(gr * 2) + hash2(i, r) % 2; // le bas de l'image est rogné par la fenêtre : rangées serrées
        if (r === 1) g.ell(x + .5, y - h / 3, h / 3 + .5, leaf); // salades
        else { g.line(x, y, x, y - h, leaf); g.p(x - 1, y - h + 1, leaf); g.p(x + 1, y - h, leaf); }
        if (gr >= 1 && fruit) g.p(x, r ? y - h - 1 : y + 1, n ? (r ? '#7A2380' : '#E8943A') : fruit); // carotte ou fleur de fraisier
      }
    });
    if (onBreak()) { const h = (f >> 3) % 4 === 0 ? 1 : 0; g.rect(17, 19 - h, 3, 2, n ? '#4B1A72' : '#8E5BB5'); g.p(20, 19 - h, '#FFC46B'); }
    else if (!n) { const bx = Math.round(f * .5) % 130 - 10, w = (f >> 2) % 2; g.p(bx, 8 + w, LINE); g.p(bx + 1, 9 - w, LINE); g.p(bx + 2, 8 + w, LINE); }
  } },
  rizieres: { w: 96, h: 48, fill: true, draw(g, f, n) { // une aigrette pêche dans la rizière ; l'eau scintille, la lune s'y reflète la nuit
    for (let k = 0; k < 10; k++) { const x = hash2(k, f >> 3) % 96, t = hash2(k, 7) % 4; g.p(x, rizBord(x, t) + 2 + hash2(k, 9) % 3, n ? '#4B1A72' : '#FFF7FE'); }
    if (n) for (let t = 0; t < 4; t++) if ((f + t * 3) % 8 < 6) g.rect(30 + t, rizBord(30, t) + 3, 3, 1, '#FFD99A');
    const P = 300, u = f % (2 * P), x = 10 + Math.round((u < P ? u : 2 * P - u) * .13), sg = u < P ? 1 : -1, y = rizBord(x, 2) + 4, dip = (f >> 4) % 5 === 0;
    const W = n ? '#C9A6E4' : '#FFF7FE', D = n ? '#150B31' : LINE;
    g.line(x, y, x, y - 3, D); g.rect(x - 1, y - 6, 4, 2, W); g.rect(x - 1 - (sg < 0 ? -2 : 0), y - 5, 2, 1, n ? '#8E5BB5' : '#C9A6E4'); // l'aile
    if (dip) { g.p(x + 1 + sg * 2, y - 5, W); g.p(x + 1 + sg * 3, y - 4, W); g.p(x + 1 + sg * 4, y - 3, '#FFC46B'); }
    else { g.line(x + 1 + sg, y - 7, x + 1 + sg * 2, y - 9, W); g.p(x + 1 + sg * 2, y - 10, W); g.p(x + 1 + sg * 3, y - 10, '#FFC46B'); }
  } },
  iles: { w: 96, h: 48, fill: true, draw(g, f, n) { // des îles flottent en se balançant, une cascade tombe dans les nuages ; des oiseaux le jour, des lucioles la nuit
    const gr = '#4FE3B0', te = n ? ['#7A2380', '#4B1A72'] : ['#C9A6E4', '#8E5BB5']; // la nuit, plus clair que le ciel
    [[16, 16, 9], [42, 25, 6], [62, 10, 5]].forEach(([cx, top, w], i) => { // à gauche : la bulle cache la droite
      const t = top + Math.round(Math.sin(f * .05 + i * 2) * 1.5);
      g.rect(cx - w, t, 2 * w + 1, 1, gr);
      for (let d = 1; d <= w; d++) g.rect(cx - w + d, t + d, 2 * (w - d) + 1, 1, te[d > w / 2 ? 1 : 0]);
      if (!i) { g.rect(cx - 4, t - 4, 1, 4, n ? '#150B31' : '#8E5BB5'); g.ell(cx - 3.5, t - 5, 2.5, n ? '#150B31' : '#22A783'); // un arbre
        for (let y = t + 1; y < 44; y++) if ((y + f) % 3) g.p(cx + w - 1, y, n ? '#4FE3FF' : '#FFF7FE'); } // la cascade
      if (i === 2 && n) g.p(cx, t - 1, '#FFC46B'); // une lanterne
    });
    if (n) { for (let k = 0; k < 5; k++) if ((f + k * 4) % 12 < 7) g.p(6 + hash2(k, f >> 5) % 66, 6 + hash2(k, (f >> 5) + 1) % 26, '#FFD99A'); }
    else for (let k = 0; k < 2; k++) { const bx = (Math.round(f * .4) + k * 7) % 120 - 12, by = 5 + k * 3, w = (f >> 2) % 2; g.p(bx, by + w, LINE); g.p(bx + 1, by + 1 - w, LINE); g.p(bx + 2, by + w, LINE); }
  } },
  cage: { w: 11, h: 16, draw(g, f, n) { // l'oiseau sautille pendant les pauses, chante à chaque fin de phase et dort la nuit
    const sing = Date.now() - phaseAt < 4000, hop = onBreak() && (f >> 2) % 3 === 0 ? 1 : 0, y = 7 - hop;
    g.rect(2, 10, 7, 1, '#8E5BB5'); // le perchoir
    ['.ccy', 'cCcc', '.cc.'].forEach((r, j) => [...r].forEach((ch, i) => ch !== '.' && g.p(3 + i, y + j, { c: '#8FF0FF', C: '#4FE3FF', y: '#FFC46B' }[ch])));
    g.p(2, y + 1, '#4FE3FF'); // la queue
    if (!n || sing) g.p(5, y, '#150B31'); // l'œil, fermé la nuit
    if (sing && f % 4 < 2) g.p(8, y - 1 - (f >> 1) % 2, '#FF4FD8');
    g.spr('cage', 0, 0);
  } },
  plasma: { w: 12, h: 12, draw(g, f) { // des éclairs néon partent du cœur ; plus nombreux et plus vifs pendant le travail
    g.spr('plasma', 0, 0);
    const k = studying() ? 5 : 3, sp = studying() ? .3 : .1;
    for (let i = 0; i < k; i++) {
      const a = i * 6.28 / k + Math.sin(f * sp + i * 1.7) * .6, ex = 5 + Math.cos(a) * 3.6, ey = 4 + Math.sin(a) * 3.6;
      g.line(5 + Math.cos(a), 4 + Math.sin(a), ex, ey, i % 2 ? '#4FE3FF' : '#FF4FD8'); g.p(ex, ey, '#FFF7FE');
    }
  } },
  aspirateur: { w: 26, h: 6, draw(g, f) { // il fait le ménage pendant les pauses ; sinon il se recharge sur sa base
    g.rect(21, 0, 4, 6, '#2D1A62'); g.p(22, 1, onBreak() ? '#FFC46B' : '#4FE3FF');
    const P = 40, u = f % (2 * P), x = onBreak() ? Math.round((u < P ? u : 2 * P - u) * 12 / P) : 12;
    g.spr('aspirateur', x, 2);
    g.p(x + 4, 3, onBreak() ? '#4FE3FF' : (f >> 3) % 2 ? '#4FE3B0' : '#22A783'); // le voyant : vert qui clignote en charge
  } },
  canal: { w: 96, h: 48, fill: true, draw(g, f, n) { // une gondole glisse sur le canal, l'eau scintille ; une lanterne à la proue la nuit
    for (let k = 0; k < 12; k++) g.p(hash2(k, f >> 2) % 96, 35 + hash2(k, (f >> 2) + 5) % 8, n ? '#4B1A72' : '#FFF7FE');
    const x = 100 - Math.round(f * .18) % 130, D = n ? '#150B31' : LINE;
    g.rect(x, 39, 13, 1, D); g.rect(x + 1, 40, 11, 1, D); g.p(x, 38, D); g.p(x - 1, 37, D); g.p(x + 12, 38, D); // la coque, proue relevée à gauche
    g.rect(x + 9, 35, 2, 4, '#FFF7FE'); g.rect(x + 9, 36, 2, 1, '#FF4FD8'); g.p(x + 9, 34, '#FFC46B'); g.p(x + 10, 34, '#FFC46B'); // le gondolier, maillot rayé et canotier
    g.line(x + 8, 35 + (f >> 3) % 2, x + 5, 41, '#8E5BB5'); // la perche
    if (n) { g.p(x - 1, 36, '#FFC46B'); g.halo(x - 1, 36, 3, 'rgba(255, 196, 107, .3)'); }
  } },
  grotte: { w: 96, h: 48, fill: true, draw(g, f, n) { // des gouttes tombent des stalactites dans le bassin, les cristaux scintillent (plus pendant les pauses)
    if (n) CRISTAUX.forEach(([cx, b, h, c]) => g.halo(cx, b - h / 2, 5, c ? 'rgba(255, 79, 216, .25)' : 'rgba(79, 227, 255, .25)'));
    [13, 33, 45].forEach((x, k) => {
      const t = (f + k * 13) % 40, y0 = Math.floor(grotteStal(x)) + 1;
      if (t < 24) { const y = y0 + t * 1.4; if (y < 37) g.p(x, y, n ? '#4FE3FF' : '#8FF0FF'); }
      else if (t < 30 && x > 30 && x < 48) { const r = (t - 24) / 2 + 1; g.p(x - r, 38, '#FFF7FE'); g.p(x + r, 38, '#FFF7FE'); } // un rond dans le bassin
    });
    for (let k = 0; k < (onBreak() ? 8 : 4); k++) { const [cx, b, h] = CRISTAUX[hash2(k, f >> 3) % CRISTAUX.length]; if ((f + k) % 6 < 3) g.p(cx - 1 + hash2(k, 3) % 2, b - 2 - hash2(k, f >> 3) % Math.max(1, h - 2), '#FFF7FE'); }
  } },
  place: { w: 96, h: 48, fill: true, draw(g, f, n) { // la fontaine coule ; des pigeons picorent, s'envolent à chaque fin de phase et sont plus nombreux pendant les pauses ; le réverbère s'allume la nuit
    for (const s of [-1, 1]) for (let k = 0; k < 11; k++) { const u = (k * 2 + f) % 22; g.p(40 + s * u * .45, 16 - u * .5 + u * u * .045, n ? '#8FF0FF' : '#FFF7FE'); }
    if (n) { g.halo(20, 12, 4, 'rgba(255, 196, 107, .35)'); return; } // la nuit, les pigeons dorment
    const dt = vueDepuis(), fly = dt < 4000 ? dt / 60 : 0;
    [10, 26, 32, 52, 6, 58].slice(0, onBreak() ? 6 : 4).forEach((x0, k) => {
      const x = Math.round(x0 + fly * (k % 2 ? 1 : -1) * .6), y = Math.round(38 - fly), bas = !fly && (f + k * 5) % 12 < 4;
      g.rect(x, y, 3, 2, '#C9A6E4'); g.p(x + 1, y, '#8E5BB5'); g.p(x + 3, y - 1 + (bas ? 2 : 0), '#8E5BB5'); g.p(x + 3, y + (bas ? 2 : 0), LINE);
      if (fly) g.p(x + 1, y - 1 - (f % 2), '#E7CFF5'); // les ailes battent
    });
  } },
  newton: { w: 15, h: 11, draw(g, f) { // pendant le travail, les billes du bout se renvoient le choc
    g.spr('newton', 0, 0, { v: 'transparent', L: 'transparent', w: 'transparent' });
    const s = studying() ? Math.sin(f * .45) : 0, a = Math.max(0, s) * .7, b = Math.max(0, -s) * .7; // angle de la bille de droite, de gauche
    for (let i = 0; i < 5; i++) {
      const sx = 3 + 2 * i, ang = i === 4 ? a : i === 0 ? -b : 0, bx = Math.round(sx + Math.sin(ang) * 6), by = Math.round(1 + Math.cos(ang) * 6);
      g.line(sx, 2, bx, by, '#8E5BB5'); g.rect(bx, by + 1, 2, 2, '#C9A6E4'); g.p(bx, by + 1, '#FFF7FE');
    }
  } },
  chantier: { w: 96, h: 48, fill: true, draw(g, f, n) { // la tour gagne un étage par quart d'heure révisé aujourd'hui (8 au plus) ; la grue monte des blocs pendant le travail
    const et = Math.min(8, Math.floor(dayStats().minutes / 15)), top = 39 - et * 3, cr = n ? '#7A2380' : '#FFC46B';
    for (let i = 0; i < et; i++) for (let x = 20; x <= 32; x++) for (let j = 0; j < 3; j++) { const y = 38 - i * 3 - j; g.p(x, y, j === 2 || x === 20 || x === 32 ? (n ? '#2D1A62' : '#8E5BB5') : x % 3 === 1 && j === 1 ? (n ? (hash2(x, i) % 3 ? '#FFC46B' : '#150B31') : '#BFF6FF') : n ? '#35206F' : '#E7CFF5'); }
    for (let y = 6; y < 40; y++) { g.p(40, y, cr); g.p(42, y, cr); if (y % 3 === 0) g.p(41, y, cr); } // le mât en treillis
    g.rect(16, 5, 42, 1, cr); for (let x = 16; x < 58; x += 3) g.p(x, 6, cr); g.rect(50, 6, 5, 3, n ? '#2D1A62' : '#8E5BB5'); // la flèche et le contrepoids
    if (n && f % 8 < 4) g.p(41, 3, '#FF4FD8'); // le feu de balisage
    let hx = 44, hy = 10, bloc = false;
    if (studying()) { const t = f % 80; bloc = t < 70; hx = t < 30 ? 46 : t < 50 ? Math.round(46 - (t - 30)) : 26; hy = t < 30 ? Math.round(38 - t * .93) : t < 50 ? 10 : t < 70 ? Math.round(10 + (t - 50) / 20 * (top - 12)) : 10; }
    g.line(hx, 6, hx, hy, n ? '#8E5BB5' : LINE); g.p(hx - 1, 5, LINE); g.p(hx + 1, 5, LINE); // le chariot et le câble
    if (bloc) g.rect(hx - 2, hy + 1, 5, 2, n ? '#4B1A72' : '#FF8FE6');
  } },
  shishi: { w: 14, h: 10, draw(g, f) { // pendant le minuteur, un filet d'eau remplit le bambou ; il bascule et claque à chaque fin de phase
    const tip = Date.now() - phaseAt < 2000;
    g.rect(0, 2, 5, 1, '#4FE3B0'); g.p(5, 2, '#22A783'); g.rect(0, 9, 14, 1, '#C9A6E4'); g.p(8, 8, '#8E5BB5'); g.p(8, 9, '#8E5BB5');
    if (T.running && !tip && (f % 3)) g.p(5, 3 + f % 2, '#4FE3FF'); // le filet d'eau
    const [a, b] = tip ? [[4, 8], [13, 5]] : [[4, 5], [13, 8]];
    g.line(a[0], a[1], b[0], b[1], '#4FE3B0'); g.line(a[0] + 1, a[1] + (tip ? 0 : 1), b[0], b[1] + (tip ? 1 : 0), '#22A783');
    if (tip) { g.p(2, 8, '#8FF0FF'); g.p(3, 7, '#BFF6FF'); }
  } },
  marais: { w: 96, h: 48, fill: true, draw(g, f, n) { // la grenouille saute au nénuphar suivant toutes les 30 s ; libellules le jour (plus pendant les pauses), elle coasse la nuit
    const i = Math.floor(Date.now() / 30000) % MARE.length, dt = Date.now() % 30000, [bx, by] = MARE[i];
    let x = bx - 2, y = by - 3;
    if (dt < 1200) { const [ax, ay] = MARE[(i + MARE.length - 1) % MARE.length], t = dt / 1200; x = Math.round(ax - 2 + (bx - ax) * t); y = Math.round(ay - 3 + (by - ay) * t - Math.sin(t * Math.PI) * 10); }
    else if ((f + 3) % 30 < 2) { const r = (f + 3) % 30 + 3; g.p(bx - r - 2, by + 1, n ? '#4FE3FF' : '#FFF7FE'); g.p(bx + r + 2, by + 1, n ? '#4FE3FF' : '#FFF7FE'); } // un rond dans l'eau
    const v = n ? '#4FE3B0' : '#22A783', d = n ? '#22A783' : LINE;
    g.rect(x, y + 1, 5, 2, v); g.p(x, y + 3, d); g.p(x + 4, y + 3, d); g.p(x + 1, y, v); g.p(x + 3, y, v);
    g.p(x + 1, y, n ? '#4FE3FF' : LINE); g.p(x + 3, y, n ? '#4FE3FF' : LINE); // les yeux (qui brillent la nuit)
    if (n && dt >= 1200 && f % 24 < 6) g.rect(x + 1, y + 3, 3, 1, '#FF8FE6'); // la gorge qui se gonfle
    if (n) return;
    for (let k = 0; k < (onBreak() ? 3 : 2); k++) { const lx = Math.round(14 + k * 16 + Math.sin((f + k * 20) * .09) * 10), ly = Math.round(12 + k * 3 + Math.sin((f + k * 9) * .23) * 3);
      g.rect(lx, ly, 3, 1, '#FF4FD8'); g.p(lx + 1, ly - 1 + (f % 2), '#FFF7FE'); }
  } },
  camping: { w: 96, h: 48, fill: true, draw(g, f, n) { // le feu crépite (plus d'étincelles pendant les pauses), fumée le jour, la tente s'éclaire la nuit
    if (n) g.halo(38, 33, 9, 'rgba(255, 196, 107, .3)');
    for (let k = 0; k < 5; k++) { const h = 3 + (hash2(k, f >> 1) % 4) + (n ? 1 : 0); for (let j = 0; j < h; j++) g.p(35 + k + ((j + f + k) % 3 === 0 ? (k % 2 ? 1 : -1) : 0), 37 - j, j < 2 ? '#FF4FD8' : j < h - 1 ? '#FFC46B' : '#FFD99A'); }
    for (let k = 0; k < (onBreak() ? 5 : 2); k++) { const t = (f + k * 11) % 24; if (t < 16) g.p(37 + Math.round(Math.sin((f + k * 7) * .4) * 2), 32 - t, n ? '#FFD99A' : '#FFC46B'); } // étincelles
    if (!n) for (let k = 0; k < 3; k++) { const t = (f + k * 10) % 30; g.rect(37 + Math.round(Math.sin((t + k) * .2) * 2 + t * .15), 28 - t, 2, 1, '#E7CFF5'); } // la fumée
    else if (f % 40 < 36) g.rect(15, 33, 3, 3, '#FFD99A'); // la lanterne dans la tente
  } },
  toupie: { w: 11, h: 11, draw(g, f) { // elle tourne pendant le travail, et se couche quand on s'arrête
    if (studying()) { const w = Math.round(Math.sin(f * .3)); g.spr('toupie', 1 + w, 1, f % 2 ? { P: '#FF8FE6', p: '#FF4FD8' } : {}); g.p(5, 10, '#C9A6E4'); return; }
    for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const c = SPR.toupie[j][i]; if (c !== '.') g.p(1 + (8 - j), 2 + i, c === 'k' ? LINE : c === 'P' ? '#FF4FD8' : '#FF8FE6'); } // couchée sur le côté
  } },
  verger: { w: 96, h: 48, fill: true, draw(g, f, n) { // une pomme tombe à chaque fin de phase ; le panier se remplit d'une pomme par pomodoro du jour ; oiseaux le jour, chouette la nuit
    const dt = vueDepuis();
    if (dt < 1500) g.rect(36, Math.round(16 + dt / 1500 * 18), 2, 2, '#FF4FD8'); // la pomme qui tombe dans le panier
    const nb = Math.min(8, dayStats().pomos); for (let i = 0; i < nb; i++) g.rect(33 + (i % 4) * 2, 34 - (i >> 2) * 2, 2, 2, i % 2 ? '#FF4FD8' : '#FF8FE6');
    if (n) { const [cx, cy] = VERGER[1], cl = f % 40 < 3; g.rect(cx + 3, cy + 1, 4, 5, '#8E5BB5'); g.p(cx + 4, cy + 2, cl ? '#8E5BB5' : '#FFC46B'); g.p(cx + 6, cy + 2, cl ? '#8E5BB5' : '#FFC46B'); g.p(cx + 5, cy + 3, '#FFC46B'); return; } // la chouette
    for (let k = 0; k < (onBreak() ? 3 : 1); k++) { const x = (f * (1 + k * .3) + k * 30) % 110 - 10, y = 4 + k * 3 + (f + k) % 6 / 3 | 0, up = (f + k) % 4 < 2; g.p(x, y + (up ? 0 : 1), LINE); g.p(x + 1, y + 1, LINE); g.p(x + 2, y + (up ? 0 : 1), LINE); }
  } },
  bulles: { w: 12, h: 26, draw(g, f) { // pendant les pauses, la machine souffle des bulles qui montent en se balançant
    g.spr('bulles', 1, 15);
    if (!onBreak()) return;
    for (let k = 0; k < 4; k++) { const t = (f + k * 7) % 28, y = 15 - t * .55, x = Math.round(5 + Math.sin((t + k * 5) * .35) * 3 + (k % 2 ? 1 : -1));
      if (t < 26) { g.p(x, y, '#8FF0FF'); g.p(x + 1, y, '#FFF7FE'); g.p(x, y + 1, '#FF8FE6'); g.p(x + 1, y + 1, '#8FF0FF'); } }
  } },
  radiateur: { w: 16, h: 18, draw(g, f, n) { // il chauffe pendant le travail : l'air ondule au-dessus ; ses ailettes rougeoient un peu la nuit
    g.spr('radiateur', 0, 7, n ? { V: '#4B1A72', v: '#7A2380' } : {});
    if (n && studying()) for (let x = 1; x < 15; x += 2) g.p(x, 12, '#FF4FD8');
    if (studying()) for (let k = 0; k < 3; k++) for (let j = 0; j < 6; j++) g.p(3 + k * 5 + Math.round(Math.sin((j + f + k * 2) * .8)), 6 - j, n ? 'rgba(255, 196, 107, .5)' : 'rgba(255, 143, 230, .45)');
  } },
  robot: { w: 12, h: 14, draw(g, f, n) { // il tape pendant le travail, danse pendant les pauses ; l'antenne clignote, ses yeux brillent la nuit
    const dance = onBreak(), dx = dance ? (f % 8 < 4 ? 0 : 2) : 1, dy = dance && f % 4 < 2 ? -1 : 0;
    g.spr('robot', dx, 1 + dy, { y: f % 6 < 3 ? '#FF4FD8' : '#FFD99A', c: n ? '#4FE3FF' : studying() && f % 10 === 0 ? '#C9A6E4' : '#8FF0FF' });
    if (studying()) { g.p(dx + 1, 11, f % 2 ? '#FF8FE6' : LINE); g.p(dx + 8, 11, f % 2 ? LINE : '#FF8FE6'); } // les petits bras qui tapent
    if (dance) { g.p(dx - (f % 4 < 2 ? 1 : 0), 9 + dy, LINE); g.p(dx + 10 + (f % 4 < 2 ? 0 : 1), 9 + dy, LINE); }
  } },
  patinoire: { w: 96, h: 48, fill: true, draw(g, f, n) { // des patineurs tournent sur la glace (plus nombreux et plus vite pendant les pauses) ; la nuit, une guirlande clignote
    if (n) for (let x = 4; x < 50; x += 4) { const y = 22 + Math.round(Math.sin(x * .12) * 1.5); g.p(x, y, (x / 4 + (f >> 2)) % 3 === 0 ? '#FFF7FE' : x % 8 ? '#FF4FD8' : '#4FE3FF'); }
    const nb = onBreak() ? 5 : 3, v = onBreak() ? .06 : .035;
    [...Array(nb)].map((_, k) => { const a = f * v + k * 2 * Math.PI / nb; return [Math.round(26 + Math.cos(a) * 16), Math.round(34 + Math.sin(a) * 3.5), k]; })
      .sort((p, q) => p[1] - q[1]).forEach(([x, y, k]) => { const c = ['#FF4FD8', '#4FE3FF', '#FFC46B', '#FF8FE6', '#4FE3B0'][k];
        g.p(x, y - 4, n ? '#E7CFF5' : '#FFD99A'); g.p(x, y - 3, c); g.p(x + 1, y - 3, c); g.p(x, y - 2, n ? '#4B1A72' : LINE); g.p(x, y - 1, n ? '#4B1A72' : LINE); g.p(x, y, n ? '#8FF0FF' : '#8E5BB5'); });
  } },
  popcorn: { w: 12, h: 20, draw(g, f, n) { // pendant les pauses, le maïs éclate et saute dans la vitrine ; l'enseigne s'allume la nuit
    g.spr('popcorn', 0, 4, n ? { P: '#FF4FD8', p: '#FFD99A' } : {});
    if (onBreak()) for (let k = 0; k < 6; k++) { const t = (f + k * 3) % 8, x = 2 + (k * 5 + (f >> 3)) % 8, y = 11 - Math.round(Math.sin(t / 8 * Math.PI) * 3); g.p(x, y, '#FFF7FE'); }
    if (onBreak() && f % 12 < 6) g.p(4 + f % 4, 2 + (f >> 1) % 2, '#FFF7FE'); // un grain qui s'échappe
  } },
  dirigeables: { w: 96, h: 48, fill: true, draw(g, f, n) { // des dirigeables dérivent au-dessus des nuages (un de plus pendant les pauses) ; la nuit, leurs hublots s'allument
    [[0, 9, 1], [45, 16, .7], [80, 6, .5]].slice(0, onBreak() ? 3 : 2).forEach(([x0, y, v], k) => {
      const x = Math.round((x0 + f * v * .25) % 120) - 16, w = k === 2 ? 9 : 13, h = k === 2 ? 3 : 5;
      for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) { const q = ((i - w / 2 + .5) / (w / 2)) ** 2 + ((j - h / 2 + .5) / (h / 2)) ** 2; if (q <= 1.05) g.p(x + i, y + j, j === 0 || q > .75 ? '#FF4FD8' : (i >> 1) % 2 ? (n ? '#C9A6E4' : '#FBE9FF') : n ? '#7A2380' : '#FF8FE6'); }
      g.p(x - 1, y + 1, n ? '#7A2380' : '#FF4FD8'); g.p(x - 1, y + h - 2, n ? '#7A2380' : '#FF4FD8'); g.p(x - 2, y + (h >> 1) + (f % 2 ? 0 : -1), '#C9A6E4'); // les ailerons, l'hélice qui tourne
      g.rect(x + (w >> 1) - 2, y + h, 4, 2, n ? '#201246' : '#8E5BB5'); g.p(x + (w >> 1) - 1, y + h, n ? '#FFC46B' : '#BFF6FF'); g.p(x + (w >> 1) + 1, y + h, n ? '#FFC46B' : '#BFF6FF'); // la nacelle et ses hublots
      if (n && (f + k * 4) % 10 < 2) g.p(x + w, y + (h >> 1), '#4FE3FF'); // feu de position
    });
  } },
  boulier: { w: 15, h: 11, draw(g, f) { // une perle glisse à droite par pomodoro du jour (20 au plus) ; pendant le travail, la suivante frémit
    g.spr('boulier', 0, 0);
    const done = Math.min(20, dayStats().pomos), cols = ['#FF4FD8', '#4FE3FF', '#FFC46B', '#4FE3B0'];
    for (let r = 0; r < 4; r++) { const y = 2 + r * 2, k = Math.max(0, Math.min(5, done - r * 5)); g.rect(1, y, 13, 1, '#C9A6E4');
      for (let i = 0; i < 5; i++) { const right = i >= 5 - k, next = studying() && done < 20 && r === Math.floor(done / 5) && i === 4 - k && f % 4 < 2;
        g.rect(right ? 14 - (5 - i) * 2 : 1 + i * 2 + (next ? 1 : 0), y, 2, 1, cols[r]); } }
  } },
  aeroport: { w: 96, h: 48, fill: true, draw(g, f, n) { // un avion décolle vers la gauche à chaque fin de phase ; balise de la tour, feux de piste la nuit
    g.p(10, 11, (f >> 2) % 2 ? '#FF4FD8' : '#4FE3FF'); if (n) g.halo(10, 11, 3, 'rgba(79, 227, 255, .3)');
    if (n) for (let x = 2; x < 94; x += 6) { g.p(x, 35, (x / 6 + (f >> 1)) % 8 === 0 ? '#FFF7FE' : '#FFC46B'); g.p(x, 41, '#FFC46B'); }
    const t = vueDepuis() / 4000, body = n ? '#E7CFF5' : '#FFF7FE', aile = n ? '#7A2380' : '#FF4FD8';
    let x = 38, y = 36; if (t < 1) { x = Math.round(48 - t * 60); y = Math.round(36 - Math.max(0, t - .35) ** 1.6 * 40); }
    if (x > -12) { g.rect(x, y, 9, 2, body); g.p(x - 1, y + 1, body); g.rect(x + 7, y - 2, 2, 2, aile); g.rect(x + 3, y + 1, 3, 1, aile); // le fuselage, la dérive, l'aile
      for (let i = 1; i < 7; i += 2) g.p(x + i, y, n ? '#FFC46B' : '#8FF0FF'); if (n && f % 6 < 3) g.p(x + 8, y - 2, '#FF4FD8'); }
  } },
  fourmiliere: { w: 14, h: 15, draw(g, f) { // les galeries s'allongent d'une case toutes les 6 min révisées aujourd'hui ; les fourmis s'y promènent pendant le travail
    g.spr('fourmiliere', 0, 0); g.rect(1, 1, 12, 12, '#FFD99A'); for (let x = 1; x < 13; x++) g.p(x, 1, '#4FE3B0');
    const L = Math.min(FOURMIS.length, 2 + Math.floor(dayStats().minutes / 6));
    FOURMIS.slice(0, L).forEach(([x, y]) => g.p(x, y, '#E8943A'));
    if (studying()) for (let k = 0; k < 3; k++) { const [x, y] = FOURMIS[(f + k * 7) % L]; g.p(x, y, LINE); }
    else { const [x, y] = FOURMIS[0]; g.p(x, y, LINE); }
  } },
  pont: { w: 96, h: 48, fill: true, draw(g, f, n) { // des voitures traversent (plus pendant les pauses) ; la nuit, phares et câbles illuminés
    if (n) for (let x = 2; x < 60; x += 3) { const y = Math.round(ponTablier(x)); if (y < 26) g.p(x, y, (x + (f >> 2)) % 9 < 6 ? '#FFD99A' : '#FF4FD8'); }
    for (let k = 0; k < (onBreak() ? 5 : 3); k++) { const dir = k % 2 ? -1 : 1, x = Math.round((dir > 0 ? f * .7 + k * 31 : 200 - f * .6 - k * 37) % 110) - 8, y = k % 2 ? 25 : 24, c = ['#FF4FD8', '#4FE3FF', '#FFC46B', '#4FE3B0', '#FF8FE6'][k];
      g.rect(x, y, 3, 1, c); if (n) g.p(dir > 0 ? x + 3 : x - 1, y, '#FFF7FE'); }
  } },
  lustre: { w: 15, h: 13, draw(g, f, n) { // les pampilles se balancent ; bougies allumées la nuit, éclats pendant les pauses
    g.spr('lustre', 0, 0, { c: 'transparent', w: n || onBreak() ? (f % 4 < 2 ? '#FFD99A' : '#FFC46B') : 'transparent' });
    const d = Math.round(Math.sin(f * .2) * .7);
    [1, 4, 7, 10, 13].forEach((x, i) => { const h = i % 2 ? 2 : 3; for (let j = 0; j < h; j++) g.p(x + (j === h - 1 ? d : 0), 9 + j, n ? '#8FF0FF' : '#BFF6FF'); if ((f + i * 3) % 12 === 0 && onBreak()) g.p(x + d, 9 + h, '#FFF7FE'); });
    if (n) { g.halo(1, 4, 3, 'rgba(255, 196, 107, .35)'); g.halo(13, 4, 3, 'rgba(255, 196, 107, .35)'); }
  } },
  flamants: { w: 96, h: 48, fill: true, draw(g, f, n) { // des flamants sur une patte : l'un plonge la tête ou change de patte (plus souvent pendant les pauses), un s'envole à chaque fin de phase et toutes les 30 s ; la nuit, ils dorment la tête sous l'aile
    const B = n ? mixHex('#FF8FE6', '#4B1A72', .4) : '#FF8FE6', W = n ? '#7A2380' : '#FF4FD8', brk = onBreak();
    const map = { B, W, H: n ? '#FF4FD8' : '#FBE9FF', K: LINE, p: n ? '#E7CFF5' : '#FBE9FF', k: LINE, e: '#FFF7FE', L: W }; // corps, aile, reflet du dos, pointes noires, bec, éclaboussures, pattes
    const tp = (Date.now() - phaseAt) / 7000, t = tp < 1 ? tp : n ? 1 : Date.now() % 30000 / 7000; // le vol : à chaque fin de phase, et toutes les 30 s le jour (la nuit, ils dorment)
    if (n) { // la lune scintille sur l'eau, plancton et lucioles
      for (let y = 23; y < 42; y += 2) if (hash2(y, f >> 2) % 3) g.p(39 + hash2(y, (f >> 2) + 1) % 3, y, '#FFF7FE');
      for (let k = 0; k < 10; k++) if ((f + k * 5) % 18 < 9) g.p(2 + hash2(k, 5) % 54, 27 + hash2(k, 6) % 14, k % 2 ? '#4FE3B0' : '#4FE3FF');
      for (let k = 0; k < 3; k++) if ((f + k * 7) % 24 < 18) { const x = 4 + k * 14 + Math.round(Math.sin(f * .07 + k * 2) * 4), y = 16 + k % 2 * 3 + Math.round(Math.cos(f * .05 + k)); g.halo(x, y, 2, 'rgba(255, 196, 107, .25)'); g.p(x, y, '#FFC46B'); }
    } else for (let k = 0; k < 3; k++) g.p(38 + hash2(k, f >> 1) % 5, 24 + hash2(k, (f >> 1) + 3) % 8, '#FFF7FE'); // le soleil scintille
    const dessin = (s, x, y, d) => s.forEach((r, j) => [...r].forEach((c, i) => c !== '.' && g.p(x + (i - 3) * d, y + j - 15, map[c]))); // (3, 15) du dessin en (x, y), d = 1 tourné vers la droite
    const debout = (x, y, d, pose) => {
      g.p(x, y + 2, 'rgba(255, 79, 216, .4)'); g.p(x, y + 4, 'rgba(255, 79, 216, .4)'); // reflet
      dessin(FLAMANT[pose === 'deux' || pose === 'plonge' ? 'deux' : 'une'], x, y, d); dessin(FLAMANT[pose === 'deux' ? 'haut' : pose], x, y, d);
    };
    FLAMANTS.forEach(([x, y, d], i) => {
      if (i === 2 && t > .05 && t < .95) return; // il vole
      const r = hash2(i, (f + i * 11) >> (brk ? 4 : 5)) % 10;
      debout(x, y, d, i === 2 && t < 1 ? 'deux' : n ? 'dort' : r < (brk ? 3 : 1) ? 'plonge' : r < (brk ? 5 : 2) ? 'deux' : 'haut');
    });
    if (brk && !n) debout(Math.round(f * .12) % 76 - 10, 41, 1, (f >> 2) % 2 ? 'deux' : 'haut'); // pendant les pauses, un flamant traverse la lagune
    if (t > .05 && t < .95) { // le vol : une boucle au-dessus de la lagune, puis il se repose
      const [x0, y0] = FLAMANTS[2], x = Math.round(x0 - Math.sin(t * 2 * Math.PI) * 16), y = Math.round(y0 - 7 - Math.sin(t * Math.PI) * 22), d = Math.cos(t * 2 * Math.PI) > 0 ? -1 : 1, up = (f >> 1) % 2;
      dessin(FLAMANT.vol, x, y + 12, d); dessin(up ? FLAMANT.volHaut : FLAMANT.volBas, x, y + 12, d); // le cou et les pattes tendus, l'aile qui bat
    }
  } },
  geysers: { w: 96, h: 48, fill: true, draw(g, f, n) { // la vapeur monte des bassins ; le geyser jaillit à chaque fin de phase et toutes les 30 s ; la nuit, les bassins luisent
    const VX = 21, VY = 29, core = n ? '#8FF0FF' : '#FFF7FE', side = '#4FE3FF'; // la bouche du geyser
    const tp = (Date.now() - phaseAt) / 6000, t = tp < 1 ? tp : Date.now() % 30000 / 6000; // à chaque fin de phase, sinon toutes les 30 s
    if (n) {
      GEYSERS.forEach(([cx, cy, rx], i) => g.halo(cx, cy, Math.round(rx * .6) + ((f >> 3) + i) % 2, 'rgba(79, 227, 255, .22)'));
      for (let k = 0; k < 5; k++) if ((f + k * 7) % 20 < 10) g.p(4 + hash2(k, 8) % 50, 2 + hash2(k, 9) % 14, '#FFF7FE'); // les étoiles scintillent
    }
    const vapeur = (x, y, h, k) => { for (let j = 1; j < h; j++) if (hash2(j - (f >> 1), k) % 4) { // un filet qui ondule en montant et pâlit, plus épais en bas
      const vx = x + Math.round(Math.sin((j - f * .4) * .5 + k) * 1.5 + j * .2), c = `rgba(${n ? '143, 240, 255' : '255, 247, 254'}, ${((n ? .5 : .95) * (1 - j / h)).toFixed(2)})`;
      g.p(vx, y - j, c); if (j < h / 3) g.p(vx + 1, y - j, c); } };
    GEYSERS.forEach(([cx, cy, rx], i) => { // bulles à la surface, vapeur permanente
      if ((f + i * 5) % 12 < 4) g.p(cx - 2 + hash2(i, f >> 2) % 5, cy - (f + i * 5) % 12 % 2, core);
      vapeur(cx - Math.round(rx / 3), cy, 12, i); vapeur(cx + Math.round(rx / 3), cy, 10, i + 9);
    });
    if (t < 1) { // le jaillissement : la colonne monte, tient, retombe ; la gerbe s'élargit en haut
      const H = Math.round(26 * Math.min(1, t / .15) * Math.min(1, (1 - t) / .4));
      if (n) g.halo(VX, VY - H / 2, 6, 'rgba(79, 227, 255, .25)');
      for (let j = 0; j < H; j++) { const w = j < H * .55 ? 1 : 1 + Math.round((j - H * .55) / 3);
        for (let i = -w; i <= w; i++) if (Math.abs(i) < w || hash2(j, f + i) % 3) g.p(VX + i, VY - j, Math.abs(i) < w ? core : side); }
      if (H > 6) for (let k = 0; k < 10; k++) { const s = (f + k * 3) % 12, d = hash2(k, 4) % 2 ? 1 : -1, v = 1 + hash2(k, 5) % 3; g.p(VX + d * (2 + s * v * .35), VY - H + s * s * .25, side); } // les gouttes retombent
      if (t > .3) for (let k = 0; k < 4; k++) { const s = (f * .6 + k * 8) % 24; g.ell(VX + 2 + s * .4 + k, VY - H - 1 - s * .3, 1.5 + s / 10, n ? 'rgba(143, 240, 255, .35)' : 'rgba(255, 247, 254, .85)'); } // le panache
    } else { const s = f % 16; vapeur(VX, VY, 8, 20); if (n) g.halo(VX, VY, 2, 'rgba(79, 227, 255, .35)'); if (s < 4) { g.p(VX, VY - s, core); g.p(VX + (s & 1 ? 1 : -1), VY - (s >> 1), side); } } // le geyser fume et gargouille
  } },
  plage: { w: 96, h: 48, fill: true, draw(g, f, n) { // les vagues roulent jusqu'au sable, le palmier ondule, un crabe court (deux pendant les pauses) ; une noix de coco tombe toutes les 30 s et à chaque fin de phase ; la nuit, les vagues luisent
    if (n) for (let k = 0; k < 6; k++) if ((f + k * 7) % 20 < 10) g.p(2 + hash2(k, 11) % 60, 1 + hash2(k, 12) % 14, '#FFF7FE'); // les étoiles scintillent
    for (let k = 0; k < 3; k++) g.p(42 + hash2(k, f >> 1) % 5, 20 + hash2(k, (f >> 1) + 3) % 9, n ? '#E7CFF5' : '#FFF7FE'); // le soleil ou la lune scintille sur l'eau
    for (let k = 0; k < 3; k++) { const c = f + k * 16, s = c % 48 / 48, w = Math.floor(c / 48) * 3 + k; // trois vagues de 6 s, décalées ; w change l'écume à chaque passage
      if (s < .7) { const q = (s / .7) ** 1.3; // la vague roule vers le rivage, son écume s'allonge
        for (let x = 0; x < 96; x++) if (hash2(x >> 2, w) % 10 < 3 + q * 7) { const y = Math.round(20 + q * (plageBord(x) - 21));
          if (n) { g.p(x, y - 1, 'rgba(79, 227, 255, .3)'); g.p(x, y + 1, 'rgba(79, 227, 255, .3)'); g.p(x, y, (x + f) % 4 ? '#4FE3FF' : '#8FF0FF'); }
          else { g.p(x, y, '#FFF7FE'); if (q > .3) g.p(x, y + 1, '#4FE3FF'); } }
      } else { const e = Math.sin((s - .7) / .3 * Math.PI) * 4; // elle s'étale sur le sable, puis se retire
        for (let x = 0; x < 96; x++) { const b = plageBord(x), h = Math.round(e + Math.sin(x * .3 + w) * .8);
          for (let j = 0; j < h; j++) g.p(x, b + j, j === h - 1 ? (n ? '#4FE3FF' : '#FFF7FE') : n ? (hash2(x, j + f) % 9 ? '#241050' : '#8FF0FF') : '#BFF6FF');
          if (n && h > 0) g.p(x, b + h, 'rgba(79, 227, 255, .3)'); } }
    }
    const tronc = n ? '#150B31' : '#8E5BB5', mid = n ? '#4B1A72' : '#4FE3B0', feuille = n ? '#150B31' : '#22A783';
    for (let y = 11; y <= 41; y++) { const u = (41 - y) / 30; g.rect(Math.round(7 + 8 * u + 1.5 * Math.sin(u * Math.PI)), y, 2, 1, y % 3 ? tronc : n ? '#201246' : '#74449B'); } // le tronc penché
    [[2.95, 12], [2.4, 10], [1.85, 7], [1.25, 8], [.6, 11], [.1, 13], [3.4, 10], [-.3, 9]].forEach(([a, L], i) => { a += Math.sin(f * .15 + i * 1.7) * .1; // les palmes ondulent
      for (let t = 1; t <= L; t++) { const x = 16 + Math.cos(a) * t, y = 10 - Math.sin(a) * t + t * t / L * .45; // elles s'arquent
        if (t > 1 && t < L) { g.p(x, y + 1, feuille); if (t % 2 && t < L - 2) g.p(x, y + 2, feuille); } g.p(x, y, mid); }
    });
    const noix = (x, y) => { g.rect(x, y, 2, 2, n ? '#201246' : '#7A2380'); g.p(x, y, n ? '#7A2380' : '#FF8FE6'); };
    const tp = (Date.now() - phaseAt) / 1000, tc = tp < 8 ? tp : Date.now() % 30000 / 1000; noix(13, 11); noix(15, 12); if (tc >= 8) noix(17, 11); // à chaque fin de phase et toutes les 30 s, une noix de coco tombe et reste 8 s sur le sable
    const course = (k, x0, span) => { const c = (f + k * 37) % 112; // aller, pause, retour, pause
      return c < 40 ? [x0 + c / 40 * span, 0] : c < 56 ? [x0 + span, 1] : c < 96 ? [x0 + span - (c - 56) / 40 * span, 0] : [x0, 1]; };
    const crabe = ([x, pause], y, k) => { x = Math.round(x); // il court de côté en agitant les pattes ; à l'arrêt, il claque des pinces
      CRABE.forEach((r, j) => [...r].forEach((c, i) => c !== '.' && !(j === 0 && pause && (f >> 1) % 2) && g.p(x + i, y + j, c === 'k' ? (n ? '#FFF7FE' : LINE) : '#FF4FD8')));
      for (let i = 0; i < 4; i++) g.p(x + 1 + i * 2 + (!pause && (f + k) % 2), y + 4, n ? '#FF8FE6' : '#7A2380');
    };
    crabe(course(0, 24, 22), 34, 0); if (onBreak()) crabe(course(1, 30, 18), 37, 1);
    if (tc < 8) { let x = 17, y = 39;
      if (tc < .9) y = 11 + 28 * (tc / .9) ** 2; // elle tombe
      else if (tc < 1.5) { const u = (tc - .9) / .6; x += u * 2; y -= Math.sin(u * Math.PI) * 3; if (u < .5) for (let k = 0; k < 4; k++) g.p(15 + k * 2, 40 - k % 2 - Math.round(u * 4), n ? '#4B1A72' : '#FFF7FE'); } // elle rebondit, le sable gicle
      else x = 19 + Math.min(2, (tc - 1.5) * 2); // elle roule un peu
      noix(Math.round(x), Math.round(y));
    }
  } },
  radiotelescopes: { w: 96, h: 48, fill: true, draw(g, f, n) { // les paraboles pivotent lentement ; la grande émet des ondes pendant le travail ; un signal arrive à chaque fin de phase et toutes les 30 s ; feux magenta la nuit
    const tp = (Date.now() - phaseAt) / 6000, t = tp < 1 ? tp : Date.now() % 30000 / 6000; // à chaque fin de phase, sinon toutes les 30 s
    const ink = n ? '#7A2380' : '#8E5BB5', face = n ? '#4B1A72' : '#FFF7FE', creux = n ? '#35206F' : '#E7CFF5', coque = n ? '#241050' : '#C9A6E4';
    const A = ANTENNES.map(([px, py, R, sol], i) => { const a = Math.PI / 3 + Math.sin(f * .012 + i * .5) * .35, dx = Math.cos(a), dy = -Math.sin(a); // l'angle visé : en haut à droite, de 40 à 80°
      const ex = px + dx * 2, ey = py + dy * 2; // le centre de la parabole, qui tourne autour du pivot
      return { px, py, R, sol, a, dx, dy, ex, ey, fx: ex + dx * R * .7, fy: ey + dy * R * .7 }; }), G = A[0]; // fx, fy : le récepteur au foyer
    const arc = (r, da, col) => { for (let b = -da; b <= da; b += .6 / r) g.p(G.fx + Math.cos(G.a + b) * r, G.fy - Math.sin(G.a + b) * r, col); };
    if (t < .75) for (let k = 0; k < 3; k++) { const r = 22 - t / .75 * 28 + k * 6; if (r > 1 && r < 24) arc(r, Math.PI, k % 2 ? '#FF8FE6' : '#FF4FD8'); } // le signal arrive : des anneaux qui se resserrent sur la grande antenne
    A.forEach(({ px, py, R, sol, dx, dy, ex, ey, fx, fy }, i) => {
      const w = R * .6, h = sol - py; // le pied en A, avec des traverses
      g.line(px, py, px - w, sol, ink); g.line(px, py, px + w, sol, ink); for (let y = 4; y < h; y += 6) g.line(px - w * y / h, py + y, px + w * y / h, py + y, ink);
      const bol = (x, y) => { const u = x + .5 - ex, v = y + .5 - ey, al = u * dx + v * dy, ac = v * dx - u * dy; // 1 face, 2 creux au fond du bol, 3 dos de la coque, 0 dehors
        return (ac / R) ** 2 + (al / (R * .55)) ** 2 <= 1 ? ((ac / R / .6) ** 2 + ((al + R * .1) / (R * .33)) ** 2 <= 1 ? 2 : 1) : al < 0 && (ac / R) ** 2 + ((al + R * .14) / (R * .55)) ** 2 <= 1 ? 3 : 0; };
      for (let y = Math.floor(ey - R - 1); y <= ey + R + 1; y++) for (let x = Math.floor(ex - R - 1); x <= ex + R + 1; x++) { const v = bol(x, y); // la parabole vue de trois quarts, cernée
        if (v) g.p(x, y, !bol(x + 1, y) || !bol(x - 1, y) || !bol(x, y + 1) || !bol(x, y - 1) ? ink : [, face, creux, coque][v]); }
      g.line(ex, ey, fx, fy, ink); g.line(ex - dy * R * .6, ey + dx * R * .6, fx, fy, ink); g.line(ex + dy * R * .6, ey - dx * R * .6, fx, fy, ink); g.p(fx + dx, fy + dy, ink); // le récepteur et ses bras
      if (n && (f + i * 5) % 16 < 8) { g.halo(Math.round(fx), Math.round(fy), 2, 'rgba(255, 79, 216, .35)'); g.p(fx, fy, '#FF4FD8'); } else g.p(fx, fy, n ? ink : LINE); // les feux clignotent la nuit
    });
    if (studying()) for (let k = 0; k < 3; k++) { const r = 3 + (f * .6 + k * 6) % 18; arc(r, .45, r < 12 ? (n ? '#4FE3FF' : '#FF8FE6') : n ? '#8FF0FF' : '#F4B5E8'); } // pendant le travail, la grande émet
    const capte = t >= .75 && t < 1; // le signal est reçu : le récepteur s'illumine, la fenêtre de la cabine clignote
    if (capte) { g.halo(Math.round(G.fx), Math.round(G.fy), 3, 'rgba(255, 196, 107, .45)'); g.p(G.fx, G.fy, '#FFD99A'); }
    if (n) g.halo(53, 38, 3, 'rgba(255, 196, 107, .2)');
    g.rect(52, 38, 3, 2, capte && f % 2 ? '#FF4FD8' : n ? '#FFC46B' : '#BFF6FF');
  } },
  futur: { w: 96, h: 48, fill: true, draw(g, f, n) { // des voitures volantes sur trois couloirs (plus nombreuses pendant les pauses) ; un monorail traverse toutes les 30 s et à chaque fin de phase ; la nuit, couloirs et feux néon
    if (n) FUTUR_FEUX.forEach(([x, y], i) => { if ((f + i * 6) % 16 < 8) { const c = i % 2 ? '#4FE3FF' : '#FF4FD8'; g.halo(x, y, 2, i % 2 ? 'rgba(79, 227, 255, .35)' : 'rgba(255, 79, 216, .35)'); g.p(x, y, c); } });
    const tp = (Date.now() - phaseAt) / 6000, t = tp < 1 ? tp : Date.now() % 30000 / 6000; // à chaque fin de phase, sinon toutes les 30 s
    if (t < 1) { const L = 34, x0 = Math.round(97 - t * (99 + L)); // le monorail, trois voitures, roule de droite à gauche sur son rail
      for (let i = 0; i < L; i++) { const x = x0 + i, e = Math.min(i, L - 1 - i), joint = i === 11 || i === 22;
        for (let y = 25; y < 30; y++) { if (y === 25 && e < 3 || y === 26 && e < 1) continue; // le nez et la queue arrondis
          g.p(x, y, joint ? (n ? '#150B31' : '#C9A6E4') : y === 29 ? (n ? '#201246' : '#D9BDEE') : y === 28 ? (n ? '#4FE3FF' : '#FF4FD8') : (y === 26 || y === 27) && i % 3 && e > 1 ? (n ? '#FFD99A' : '#8FF0FF') : n ? '#35206F' : '#FFF7FE'); } }
      g.p(x0, 27, n ? '#FFC46B' : '#FFF7FE'); if (n) for (let k = 1; k < 5; k++) g.p(x0 - k, 27, `rgba(143, 240, 255, ${(.6 - k * .12).toFixed(2)})`); // le phare
    }
    FUTUR_VOIES.forEach(([y, d, v], i) => {
      for (let x = 0; x < 96; x++) { const m = ((x - d * (f >> 1)) % 6 + 6) % 6; // le couloir balisé : des feux qui filent dans le sens de la circulation, une ligne néon la nuit
        if (m === 0) g.p(x, y + 3, n ? (i % 2 ? '#FF4FD8' : '#4FE3FF') : '#FFF7FE'); else if (n) g.p(x, y + 3, i % 2 ? 'rgba(255, 79, 216, .3)' : 'rgba(79, 227, 255, .3)'); }
      const nb = onBreak() ? 3 : 2;
      for (let k = 0; k < nb; k++) { const x = Math.round(((d * f * v + k * 108 / nb + i * 29) % 108 + 108) % 108) - 6, c = n ? ['#FF4FD8', '#4FE3FF', '#FF8FE6'][(k + i) % 3] : ['#FF4FD8', '#4FE3FF', '#FFC46B', '#7A2380'][(k + i * 2) % 4];
        g.rect(x, y + 1, 5, 1, c); g.rect(x + 1, y, 3, 1, n ? '#FFD99A' : '#FFF7FE'); // la carrosserie et la bulle de verre, éclairée la nuit
        g.p(d > 0 ? x + 4 : x, y + 1, n ? '#FFD99A' : '#FFF7FE'); g.p(d > 0 ? x : x + 4, y + 1, '#FF4FD8'); // le phare, le feu arrière
        if ((f + k) % 2) { g.p(x + 1, y + 2, n ? '#4FE3FF' : '#8FF0FF'); g.p(x + 3, y + 2, n ? '#4FE3FF' : '#8FF0FF'); } // les réacteurs
      }
    });
  } },
  canopee: { w: 96, h: 48, fill: true, draw(g, f, n) { // le toucan sautille de branche en branche, un singe se balance pendant les pauses, papillons le jour ; un perroquet traverse à chaque fin de phase et toutes les 30 s ; la nuit, lucioles et grenouille aux yeux brillants
    const dessin = (s, x, y, map, d = 1) => { const W = Math.max(...s.map(r => r.length)); s.forEach((r, j) => [...r].forEach((c, i) => c !== '.' && map[c] && g.p(d > 0 ? x + i : x + W - 1 - i, y + j, map[c]))); };
    if (n) for (let k = 0; k < 5; k++) if ((f + k * 7) % 20 < 10) g.p(30 + hash2(k, 21) % 24, 1 + hash2(k, 22) % 9, '#FFF7FE'); // les étoiles scintillent
    // la liane du singe pend sous la branche ; pendant les pauses il s'y balance
    const brk = onBreak(), PX = 30, PY = canoBranche(30) + 2, L = 10, a = brk ? Math.sin(f * .2) * .7 : Math.sin(f * .07) * .08;
    for (let j = 0; j <= L; j++) g.p(PX + Math.sin(a) * j, PY + Math.cos(a) * j, n ? '#2D1A62' : '#22A783');
    if (brk) { const hx = Math.round(PX + Math.sin(a) * L), hy = Math.round(PY + Math.cos(a) * L);
      dessin(SINGE, hx - 3, hy, n ? { M: '#4B1A72', a: '#4B1A72', t: '#4B1A72', F: '#7A2380', e: '#FFC46B' } : { M: '#8E5BB5', a: '#8E5BB5', t: '#8E5BB5', F: '#FFD99A', e: LINE }); }
    // la grenouille sur une feuille du premier plan : les yeux luisent la nuit ; toutes les 30 s la nuit, elle coasse (la gorge se gonfle)
    const coa = n && Date.now() % 30000 < 3000 && (f >> 1) % 2, GX = 8, GY = 33;
    if (n) { g.halo(GX, GY, 2, 'rgba(255, 79, 216, .3)'); g.halo(GX + 4, GY, 2, 'rgba(255, 79, 216, .3)'); }
    dessin(GRENOUILLE, GX, GY, n ? { e: f % 40 < 38 ? '#FF4FD8' : '#201246', G: '#201246', T: '#201246', g: '#201246' } : { e: '#FF4FD8', G: '#4FE3B0', T: '#FBE9FF', g: '#4FE3B0' });
    if (coa) { g.rect(GX + 1, GY + 2, 3, 2, '#FF8FE6'); g.p(GX + 1, GY + 2, '#FBE9FF'); } // le sac vocal
    // le toucan : posé 3 s, puis un saut vers la branche suivante ; la nuit il dort
    const c = Math.floor(f / 32), s = f % 32, seq = [0, 1, 2, 1], A = TOUCAN_PERCHES[n ? 2 : seq[c % 4]], B = TOUCAN_PERCHES[seq[(c + 1) % 4]], d = n || B > A ? 1 : -1;
    let tx = A, ty = canoBranche(A); if (!n && s >= 26) { const u = (s - 25) / 7; tx = Math.round(A + (B - A) * u); ty = canoBranche(tx) - Math.round(Math.sin(u * Math.PI) * 5); }
    dessin(TOUCAN, d > 0 ? tx - 1 : tx - 4, ty - 9, n ? { K: '#110927', W: '#D9BDEE', e: '#110927', Y: '#7A2380', k: '#4B1A72', R: '#7A2380', f: '#4B1A72' } : { K: LINE, W: '#FFD99A', e: '#4FE3FF', Y: '#FFC46B', k: '#FF4FD8', R: '#FF4FD8', f: '#4FE3FF' }, d);
    if (n) { const z = (f >> 3) % 6; if (z < 4) ['zzzz', '..z', '.z', 'zzzz'].forEach((r, j) => [...r].forEach((ch, i) => ch !== '.' && g.p(A - 6 + i - (z >> 1), ty - 11 - z + j, '#4FE3FF'))); } // un petit z, à gauche de la lune
    // papillons le jour, lucioles la nuit
    if (n) for (let k = 0; k < 8; k++) { if ((f + k * 5) % 20 < 13) { const x = Math.round(4 + hash2(k, 31) % 50 + Math.sin(f * .05 + k * 2) * 3), y = Math.round(21 + hash2(k, 32) % 18 + Math.cos(f * .04 + k) * 2); g.halo(x, y, 2, 'rgba(255, 196, 107, .25)'); g.p(x, y, '#FFC46B'); } }
    else for (let k = 0; k < 3; k++) { const x = Math.round(14 + k * 14 + Math.sin(f * .06 + k * 2) * 9), y = Math.round(29 + Math.sin(f * .09 + k * 3) * 4), col = ['#FF4FD8', '#4FE3FF', '#FFC46B'][k];
      if ((f + k) % 4 < 2) { g.rect(x - 1, y, 1, 2, col); g.rect(x + 1, y, 1, 2, col); } else g.p(x, y - 1, col); // les ailes battent
      g.rect(x, y, 1, 2, LINE); }
    // le perroquet : à chaque fin de phase, et toutes les 30 s le jour, il entre derrière la bulle et traverse lentement la gauche de la fenêtre
    const tp = (Date.now() - phaseAt) / 5000, t = tp < 1 ? tp : n ? 1 : Date.now() % 30000 / 5000;
    if (t < 1) dessin(PERROQUET[(f >> 1) % 2 ? 'haut' : 'bas'], Math.round(98 - 114 * Math.sqrt(t)), Math.round(4 + Math.sin(t * Math.PI * 3) * 2), { R: '#FF4FD8', Y: '#FFC46B', C: '#4FE3FF', B: '#FFF7FE', e: LINE });
  } },
  mars: { w: 96, h: 48, fill: true, draw(g, f, n) { // le rover avance et recule en laissant des traces ; un tourbillon de poussière passe pendant les pauses ; la navette décolle et revient se poser toutes les 30 s et à chaque fin de phase ; feux néon la nuit
    const dessin = (s, x, y, map) => s.forEach((r, j) => [...r].forEach((c, i) => c !== '.' && map[c] && g.p(x + i, y + j, map[c])));
    const poussiere = n ? 'rgba(122, 35, 128, .85)' : 'rgba(255, 247, 254, .85)';
    if (n) {
      for (let k = 0; k < 5; k++) if ((f + k * 7) % 20 < 10) g.p(26 + hash2(k, 61) % 30, 1 + hash2(k, 62) % 12, '#FFF7FE'); // les étoiles scintillent
    }
    const bip = (f >> 2) % 2; // les feux : l'antenne, les coins de l'aire
    if ((f >> 3) % 2) { if (n) g.halo(43, 21, 2, 'rgba(255, 79, 216, .35)'); g.p(43, 21, '#FF4FD8'); }
    [[1, 37], [13, 37]].forEach(([x, y], i) => { if (bip === i) { if (n) g.halo(x, y, 2, 'rgba(79, 227, 255, .35)'); g.p(x, y, '#4FE3FF'); } });
    // la navette : posée sur l'aire ; à chaque fin de phase, sinon toutes les 30 s, elle chauffe, décolle, disparaît, puis redescend se poser
    const tp = (Date.now() - phaseAt) / 10000, t = (tp < 1 ? tp : Date.now() % 30000 / 10000) * 10, Y0 = 31; // t en secondes
    let sy = Y0, feu = 0, sx = MARS_PAD - 4;
    if (t < 1.5) { if (t > .6) { feu = 1; sx += f % 2; } } // elle tremble
    else if (t < 4) { sy = Y0 - Math.round(((t - 1.5) / 2.5) ** 2 * 44); feu = 3; }
    else if (t < 6) sy = null;
    else if (t < 9.2) { sy = Y0 - Math.round((1 - (t - 6) / 3.2) ** 2 * 44); feu = 2; } // elle ralentit en approchant du sol
    if (sy != null && feu && Y0 - sy < 12 || t >= 4 && t < 4.8 || t >= 9.2 && t < 10) for (let k = 0; k < 12; k++) // la poussière soulevée sur l'aire
      g.p(MARS_PAD + (k % 2 ? 1 : -1) * (5 + hash2(k, f >> 1) % 6), 37 - hash2(k, (f >> 1) + 7) % 3, poussiere);
    if (sy != null) {
      if (feu) for (let j = 0; j < feu + f % 2; j++) for (const fx of [3, 4]) g.p(sx + fx, sy + 6 + j, ['#FFF7FE', '#FFD99A', '#FFC46B', '#FF4FD8'][j]);
      dessin(NAVETTE, sx, sy, { a: bip ? '#FF4FD8' : n ? '#7A2380' : '#FFF7FE', w: n ? '#C9A6E4' : '#FFF7FE', s: n ? '#8E5BB5' : '#D9BDEE', c: n ? '#FFD99A' : '#4FE3FF', m: n ? '#4FE3FF' : '#FF4FD8', e: n ? '#150B31' : LINE, l: n ? '#4B1A72' : '#8E5BB5' });
    }
    // le rover : il avance, prend une photo, recule jusqu'au sas ; ses traces restent, puis le vent les efface avant le tour suivant
    const [A, B0, dB] = MARS_ROVER, c = Math.floor(f / 160), s = f % 160, B = B0 + hash2(c, 41) % dB, av = s < 60, re = s >= 76 && s < 136;
    const rx = Math.round(av ? A + (B - A) * s / 60 : s < 76 ? B : re ? B - (B - A) * (s - 76) / 60 : A);
    for (let x = A; x <= (av ? rx : B) + 5; x++) if (x % 2 === 0 && (s < 136 || hash2(x, c) % 24 >= s - 136)) g.p(x, 41, n ? '#2D1A62' : MARS_TRACE);
    if (av || re) { const q = av ? rx - 1 : rx + 6; g.p(q, 40 - f % 2, poussiere); if (f % 3) g.p(q + (av ? -1 : 1), 39, poussiere); } // la poussière des roues
    const photo = s >= 64 && s < 67;
    if (photo) g.halo(rx + 4, 36, 2, 'rgba(255, 247, 254, .6)');
    dessin(ROVER, rx, 36, { k: photo ? '#FFF7FE' : n ? '#4FE3FF' : LINE, p: '#4FE3FF', m: n ? '#35206F' : '#8E5BB5', b: n ? '#C9A6E4' : '#FFF7FE', B: n ? '#8E5BB5' : '#D9BDEE', w: (av || re) && f % 2 ? '#8E5BB5' : n ? '#110927' : LINE });
    if (re && bip) g.p(rx - 1, 38, '#FF4FD8'); // le feu de recul
    if (n) { g.p(rx + 6, 38, '#FFD99A'); for (let k = 1; k < 6; k++) for (const dy of [0, 1]) if ((k + dy) % 2) g.p(rx + 6 + k, 38 + dy, 'rgba(255, 217, 154, .35)'); } // le phare
    if (onBreak()) { const x0 = 62 - (f * .3) % 74; // pendant les pauses, un tourbillon de poussière traverse le devant de droite à gauche
      for (let j = 0; j < 17; j++) { const w = .8 + j * .3, cx = x0 + Math.sin(j * .35 - f * .2) * j * .15;
        for (let k = 0; k < 3; k++) { const a = f * .8 + j * .9 + k * 2.1; if (Math.sin(a) > -.3) g.p(Math.round(cx + Math.cos(a) * w), 41 - j, k % 2 ? poussiere : n ? 'rgba(201, 166, 228, .5)' : 'rgba(255, 217, 154, .8)'); } }
      for (let k = 0; k < 6; k++) g.p(Math.round(x0 + hash2(k, f >> 1) % 9 - 4), 40 + hash2(k, (f >> 1) + 1) % 2, poussiere);
    }
  } },
  souk: { w: 96, h: 48, fill: true, draw(g, f, n) { // les lanternes se balancent et s'allument la nuit ; des passants flânent entre les étals (plus nombreux pendant les pauses) ; un chat traverse toutes les 30 s et à chaque fin de phase
    const dessin = (s, x, y, map) => s.forEach((r, j) => [...r].forEach((c, i) => c !== '.' && map[c] && g.p(x + i, y + j, map[c])));
    SOUK_LANTERNES.forEach((lx, i) => { // suspendues au fil, elles se balancent ; la nuit, leurs motifs ajourés projettent des points de lumière
      const s = soukFil(lx), x = lx + Math.round(Math.sin(f * .15 + i * 2) * .7);
      if (n) { g.halo(x, s + 4, 4, 'rgba(255, 196, 107, .2)');
        for (let k = 0; k < 8; k++) { const a = k * .79 + i, r = 6 + hash2(k, i) % 3; if (((f >> 2) + k) % 6) g.p(x + Math.round(Math.cos(a) * r), s + 4 + Math.round(Math.sin(a) * r * .8), '#FFC46B'); } }
      g.p(lx, s + 1, n ? '#4B1A72' : '#7A2380'); // le crochet
      dessin(LANTERNE, x - 2, s + 2, { m: n ? '#150B31' : '#4B1A72', g: n ? (hash2(i, f >> 1) % 9 ? '#FFD99A' : '#FFC46B') : ['#FF4FD8', '#4FE3FF', '#FFC46B', '#4FE3B0'][i] });
    });
    for (let i = 0; i < (onBreak() ? 4 : 2); i++) { // des passants en djellaba ; la nuit, des silhouettes, l'un porte une lanterne
      const d = i % 2 ? -1 : 1, t = Math.round(f * (.35 + i * .06) + i * 37) % 116, x = d > 0 ? t - 6 : 106 - t, r = n ? '#110927' : ['#7A2380', '#22A783', '#4B1A72', '#FF4FD8'][i];
      dessin(['.hh.', '.ff.', '.rr.', 'rrrr', 'rrrr', 'rrrr', '.rr.', '.rr.', (f >> 1) % 2 ? 'l..l' : '.ll.'], x, 32, { h: n ? r : i % 2 ? r : '#2D1A62', f: n ? r : '#FFE3D3', r, l: n ? r : LINE });
      if (!n && i === 1) { g.rect(x, 31, 4, 1, '#FFC46B'); g.rect(x + 1, 30, 2, 1, '#FF8FE6'); } // un panier d'épices sur la tête
      if (n && i === 0) { const lx = d > 0 ? x + 4 : x - 1; g.halo(lx, 37, 3, 'rgba(255, 196, 107, .3)'); g.p(lx, 37, '#FFC46B'); }
    }
    const tp = (Date.now() - phaseAt) / 1000, tc = tp < 11 ? tp : Date.now() % 30000 / 1000; // le chat : à chaque fin de phase, sinon toutes les 30 s
    if (tc < 11) { const map = n ? { k: '#150B31', t: '#150B31', e: '#4FE3FF' } : { k: '#FFC46B', t: '#FFC46B', e: LINE };
      if (tc >= 3 && tc < 5) dessin((f >> 2) % 2 ? CHAT.assis : CHAT.assis2, 30, 36, map); // il s'assoit au milieu et balance la queue
      else dessin((f >> 1) % 2 ? CHAT.a : CHAT.b, Math.round(tc < 3 ? -11 + tc / 3 * 37 : 26 + (tc - 5) / 6 * 78), 37, map);
    }
  } },
  moulinEau: { w: 96, h: 48, fill: true, draw(g, f, n) { // la roue tourne (plus vite pendant le travail), l'eau tombe des aubes et éclabousse ; un canard le jour, une libellule pendant les pauses ; une barque ou une feuille passe toutes les 30 s et à chaque fin de phase ; la nuit, fenêtre allumée, reflets de lune, lucioles
    const dessin = (s, x, y, map, d = 1) => s.forEach((r, j) => [...r].forEach((c, i) => c !== '.' && map[c] && g.p(d > 0 ? x + i : x + r.length - 1 - i, y + j, map[c])));
    const [cx, cy, R] = MOULIN_ROUE, W = MOULIN_EAU, vite = studying(), eau = n ? '#8FF0FF' : '#FFF7FE', eau2 = '#4FE3FF', p = (x, y, c) => y < W && g.p(x, y, c);
    if (n) {
      for (let k = 0; k < 5; k++) if ((f + k * 7) % 20 < 10) g.p(26 + hash2(k, 71) % 20, 1 + hash2(k, 72) % 9, '#FFF7FE'); // les étoiles scintillent, au-dessus de la roue
      g.halo(11, 20, 5, 'rgba(255, 196, 107, .25)'); // la fenêtre allumée
      for (let k = 0; k < 5; k++) g.p(48 + hash2(k, f >> 1) % 5, W + 1 + hash2(k, (f >> 1) + 5) % 5, '#E7CFF5'); // le reflet de la lune
    }
    for (let x = 34; x < 96; x++) if ((x + f) % 6 === 0) g.p(x, 11, eau); // le courant dans le bief
    const a0 = f * (vite ? .13 : .045), rim = n ? '#8E5BB5' : '#4B1A72', rim2 = n ? '#4B1A72' : '#7A2380', ray = n ? '#7A2380' : '#8E5BB5', aube = n ? '#8E5BB5' : '#4B1A72'; // la roue, dans le sens des aiguilles d'une montre
    for (let k = 0; k < 6; k++) { const a = a0 + k * Math.PI / 3; for (let r = 1; r < R - 1; r++) p(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), ray); }
    for (let y = cy - R; y <= cy + R; y++) for (let x = cx - R; x <= cx + R; x++) { const d = Math.hypot(x - cx, y - cy); if (d > R - 1.5 && d <= R + .5) p(x, y, d > R - .5 ? rim : rim2); } // la jante
    for (let k = 0; k < 12; k++) { const a = a0 + k * Math.PI / 6; for (const r of [R + 1, R + 2]) for (const da of [0, .1]) p(Math.round(cx + Math.cos(a + da) * r), Math.round(cy + Math.sin(a + da) * r), aube); } // les aubes
    g.rect(cx - 1, cy - 1, 3, 3, rim); g.p(cx, cy, '#FFD99A');
    for (let j = 12; j < 17; j++) { g.p(33, j, (j + f) % 3 ? eau2 : eau); if ((j + f) % 2) g.p(34, j, eau); } // l'eau tombe du bief sur la roue…
    for (let k = 0; k < (vite ? 7 : 4); k++) { const s = (f * (vite ? 1.5 : 1) + k * 5) % 12, y = Math.round(cy - 4 + k * 3 % 8 + s * s * .1); // …ruisselle des aubes…
      if (y < W) g.p(cx + R - 1 + hash2(k, 3) % 4, y, k % 2 ? eau : eau2); }
    for (let k = 0; k < (vite ? 6 : 3); k++) { const s = (f + k * 3) % 6, d = k % 2 ? 1 : -1; g.p(Math.round(cx + R + 1 + d * (1 + s * .6)), W - 1 - Math.round(Math.sin(s / 6 * Math.PI) * 2), eau); } // …et éclabousse
    for (let x = cx - R - 2; x <= cx + R + 3; x++) if (hash2(x, f >> 1) % 3 === 0) g.p(x, W, eau); // l'écume
    if (!n) { const s = f % 240, x = Math.round(s < 120 ? 1 + s * .12 : 1 + (240 - s) * .12); // le canard nage devant le moulin
      dessin(CANARD, x, W - 3, { h: '#22A783', e: LINE, b: '#FFC46B', c: '#FFF7FE', w: '#D9BDEE' }, s < 120 ? 1 : -1);
      if (onBreak()) { const lx = 12 + Math.round(Math.sin(f * .09) * 10), ly = 27 + Math.round(Math.sin(f * .23) * 3); // pendant les pauses, une libellule
        g.rect(lx, ly, 3, 1, '#FF4FD8'); g.p(lx + 1, ly - 1, f % 2 ? '#FFF7FE' : '#BFF6FF'); if (f % 2) g.p(lx + 2, ly - 1, '#FFF7FE'); }
    } else for (let k = 0; k < 7; k++) { // les lucioles
      const x = 2 + hash2(k, 81) % 50 + Math.round(Math.sin(f * .07 + k) * 2), y = 24 + hash2(k, 82) % 12 + Math.round(Math.cos(f * .05 + k * 2) * 1.5);
      if ((f + k * 9) % 24 < 14) { g.halo(x, y, 2, 'rgba(79, 227, 176, .3)'); g.p(x, y, '#4FE3B0'); }
    }
    const tp = (Date.now() - phaseAt) / 12000, t = tp < 1 ? tp : Date.now() % 30000 / 12000; // à chaque fin de phase, sinon toutes les 30 s
    if (t < 1) { const x = Math.round(98 - t * 112), b = (f >> 2) % 2; // elle descend la rivière de droite à gauche
      for (let k = 0; k < 3; k++) if ((f + k) % 3) g.p(x + 12 + k * 2, W + 2 + k % 2, eau); // le sillage
      if (tp < 1 || Math.floor(Date.now() / 30000) % 2) {
        dessin(BARQUE, x, W - 4 + b, n ? { h: '#150B31', r: '#150B31', B: '#8E5BB5', b: '#7A2380' } : { h: '#FFE3D3', r: '#22A783', B: '#FFF7FE', b: '#FF8FE6' });
        g.line(x + 5, W - 2 + b, x + (b ? 1 : 3), W + 2, n ? '#7A2380' : '#8E5BB5'); // la rame
        if (n) { g.halo(x, W - 3 + b, 3, 'rgba(255, 196, 107, .35)'); g.p(x, W - 3 + b, '#FFC46B'); } // la lanterne à la proue
      } else dessin(FEUILLE, x, W - 1 + b, n ? { l: '#7A2380', v: '#4B1A72' } : { l: '#FFC46B', v: '#7A2380' }, (f >> 3) % 2 ? 1 : -1);
    }
  } },
  ecole: { w: 96, h: 48, fill: true, draw(g, f, n) { // la cloche sonne toutes les 30 s et à chaque fin de phase ; pendant les pauses, des enfants sautent à la corde et jouent à la marelle ; sinon, un seul lit sur le banc ; la nuit, cour vide, une fenêtre allumée, le lampadaire, des étoiles
    const dessin = (s, x, y, map) => s.forEach((r, j) => [...r].forEach((c, i) => c !== '.' && map[c] && g.p(x + i, y + j, map[c])));
    const kid = (s, x, y, i) => dessin(ENFANT[s], x, y, { c: ['#4B1A72', '#7A2380', '#FFC46B', '#2D1A62'][i % 4], h: '#FFE3D3', a: '#FFE3D3', S: ['#FF4FD8', '#4FE3FF', '#FFC46B', '#22A783'][i % 4], j: '#4B1A72', l: LINE, B: (f >> 4) % 8 ? '#FF4FD8' : '#FFF7FE' });
    if (n) {
      for (let k = 0; k < 5; k++) if ((f + k * 7) % 20 < 10) g.p(34 + hash2(k, 91) % 20, hash2(k, 92) % 5, '#FFF7FE'); // les étoiles scintillent, au-dessus des toits
      g.halo(41, 18, 4, 'rgba(255, 196, 107, .25)'); // la fenêtre allumée
      g.halo(54, 22, 5, 'rgba(255, 217, 154, .3)'); g.halo(54, 36, 4, 'rgba(255, 217, 154, .2)'); // le lampadaire éclaire la cour
    }
    const d = new Date(), am = d.getMinutes() / 30 * Math.PI - Math.PI / 2, ah = (d.getHours() % 12 + d.getMinutes() / 60) / 6 * Math.PI - Math.PI / 2, ai = n ? '#E7CFF5' : '#4B1A72'; // l'horloge à l'heure
    g.line(30, 14, Math.round(30 + Math.cos(am) * 2), Math.round(14 + Math.sin(am) * 2), ai); g.p(Math.round(30 + Math.cos(ah)), Math.round(14 + Math.sin(ah)), ai);
    const tp = (Date.now() - phaseAt) / 4000, sonne = (tp < 1 ? tp : Date.now() % 30000 / 4000) < 1; // la cloche : à chaque fin de phase, sinon toutes les 30 s
    const bx = 29 + (sonne ? (f % 4 < 2 ? -1 : 1) : 0), cl = n ? '#FFC46B' : '#FFD99A';
    dessin(['.b.', 'bbb', 'bbb'], bx, 2, { b: cl }); g.p(30 - (bx - 29), 5, n ? '#7A2380' : LINE);
    if (sonne) for (let k = 0; k < 2; k++) { const r = 3 + (f + k * 4) % 8 / 2; // les ondes
      for (let a = -.8; a <= .8; a += .2) for (const s of [1, -1]) g.p(Math.round(30 + s * Math.cos(a) * r * 1.3), Math.round(3 + Math.sin(a) * r), n ? '#4FE3FF' : '#FF4FD8'); }
    if (n) return; // la nuit, la cour est vide
    if (!onBreak()) { kid('assis', 12, 26, 0); return; } // pendant le travail, un seul enfant lit sur le banc
    const ph = f * .5, c = Math.cos(ph), saut = c > .3 ? 2 : c > 0 ? 1 : 0; // la corde à sauter
    const corde = () => { for (let x = 41; x <= 49; x++) { const u = (x - 45) / 4.5; g.p(x, Math.round(36 + c * 5 * (1 - u * u)), '#FF4FD8'); } };
    kid('debout', 38, 34, 1); kid('debout', 50, 34, 2);
    if (Math.sin(ph) < 0) corde();
    kid(saut ? 'bras' : 'debout', 44, 34 - saut, 3);
    if (Math.sin(ph) >= 0) corde();
    const s = (f >> 2) % 14, i = s < 7 ? s : 13 - s, hop = (f & 3) === 1 || (f & 3) === 2 ? 2 : 0; // la marelle : case par case, aller et retour
    kid(i === 3 || i === 5 ? 'debout' : 'pied', Math.round((ECOLE_MARELLE[i] + ECOLE_MARELLE[i + 1]) / 2) - 1, 32 - hop, 0);
  } },
  vignoble: { w: 96, h: 48, fill: true, draw(g, f, n) { // un petit tracteur et sa remorque de raisin passent toutes les 30 s et à chaque fin de phase ; pendant les pauses, les vendangeurs cueillent et portent leur hotte ; oiseaux le jour ; la nuit, mas éclairé, étoiles, lucioles
    const dessin = (s, x, y, map, d = 1) => s.forEach((r, j) => [...r].forEach((c, i) => c !== '.' && map[c] && g.p(d > 0 ? x + i : x + r.length - 1 - i, y + j, map[c])));
    if (n) {
      for (let k = 0; k < 5; k++) if ((f + k * 7) % 20 < 10) g.p(22 + hash2(k, 61) % 24, hash2(k, 62) % 9, '#FFF7FE'); // les étoiles scintillent
      for (const [x, y] of VIGNE_FEN) g.halo(x, y, 3, 'rgba(255, 196, 107, .3)'); // le mas éclairé
      for (let k = 0; k < 7; k++) { // les lucioles au-dessus des vignes
        const x = 26 + hash2(k, 63) % 28 + Math.round(Math.sin(f * .07 + k) * 2), y = 23 + hash2(k, 64) % 15 + Math.round(Math.cos(f * .05 + k * 2) * 1.5);
        if ((f + k * 9) % 24 < 14) { g.halo(x, y, 2, 'rgba(79, 227, 176, .3)'); g.p(x, y, '#4FE3B0'); }
      }
    } else {
      for (let k = 0; k < (onBreak() ? 3 : 2); k++) { const x = Math.round((f * .5 + k * 30) % 64) - 6, y = 3 + k * 3, w = (f + k) % 6 < 3; // les oiseaux
        g.p(x, y + (w ? 0 : 1), LINE); g.p(x + 1, y + 1, LINE); g.p(x + 2, y + (w ? 0 : 1), LINE); }
      if (onBreak()) { // les vendangeurs
        [[30, '#4FE3FF'], [41, '#FF4FD8']].forEach(([x, S], i) => { const c = (f >> 3) + i * 3 & 3; // ils cueillent, se relèvent
          dessin(VENDANGEUR[c ? 'cueille' : 'debout'], x, 33, { H: '#FFD99A', h: '#FFE3D3', a: '#FFE3D3', S, l: LINE });
          if (c === 2) g.p(x, 36, '#7A2380'); });
        const s = f % 96, plein = s < 48, x = Math.round(plein ? 46 - s * .5 : 22 + (s - 48) * .5); // l'autre porte sa hotte pleine jusqu'au mas, et revient
        dessin(VENDANGEUR[(f >> 2) % 2 ? 'hotte' : 'hotte2'], x, vigneChemin(x + 2) - 5, { H: '#FFD99A', h: '#FFE3D3', a: '#FFE3D3', S: '#FFF7FE', l: LINE, B: '#FFC46B', g: plein ? '#7A2380' : '' }, plein ? 1 : -1);
      }
    }
    const tp = (Date.now() - phaseAt) / 12000, t = tp < 1 ? tp : Date.now() % 30000 / 12000; // à chaque fin de phase, sinon toutes les 30 s
    if (t < 1) { const x = Math.round(98 - t * 122), y = vigneChemin(Math.max(0, Math.min(95, x + 9))) - 7, b = (f >> 1) % 2; // le tracteur roule vers le mas
      const roue = n ? '#150B31' : LINE, moyeu = b ? '#FFC46B' : roue;
      dessin(REMORQUE, x + 10, y + 2, { r: n ? '#4B1A72' : '#7A2380', R: n ? '#7A2380' : '#FF8FE6', k: n ? '#35206F' : '#FFC46B', W: roue });
      g.p(x + 9, y + 5, roue); // l'attelage
      dessin(TRACTEUR, x, y + (f % 4 === 0 ? -1 : 0), { c: n ? '#150B31' : '#4B1A72', g: n ? '#FFC46B' : '#BFF6FF', e: roue, b: n ? '#7A2380' : '#FF4FD8', w: roue, W: roue, t: moyeu });
      if (!n) for (let k = 0; k < 2; k++) g.p(x + 1 + k + (f >> 2) % 2, y - 1 - k * 2 - (f >> 1) % 2, '#E7CFF5'); // la fumée
      else { g.halo(x - 1, y + 4, 3, 'rgba(255, 217, 154, .35)'); g.p(x, y + 4, '#FFD99A'); } // le phare
    }
  } },
  ruines: { w: 96, h: 48, fill: true, draw(g, f, n) { // un lézard se dore sur sa pierre et file à chaque fin de phase ; papillons pendant les pauses ; des cailloux roulent de la colonne toutes les 30 s et à chaque fin de phase ; la nuit, une chouette aux yeux qui brillent, étoiles
    const dessin = (s, x, y, map, d = 1) => s.forEach((r, j) => [...r].forEach((c, i) => c !== '.' && map[c] && g.p(d > 0 ? x + i : x + r.length - 1 - i, y + j, map[c])));
    const C = RUINES_COL;
    if (n) {
      for (let k = 0; k < 6; k++) if ((f + k * 7) % 20 < 10) g.p(hash2(k, 51) % 46, hash2(k, 52) % 14, '#FFF7FE'); // les étoiles scintillent
      const cligne = f % 40 < 2, eye = cligne ? '#7A2380' : '#FFC46B';
      if (!cligne) { g.halo(C + 1, 7, 2, 'rgba(255, 196, 107, .35)'); g.halo(C + 3, 7, 2, 'rgba(255, 196, 107, .35)'); }
      dessin(CHOUETTE, C, 5, { o: '#7A2380', b: '#4B1A72', E: eye }); // la chouette sur la grande colonne
    } else {
      const te = vueDepuis() / 5000; // le lézard file à chaque fin de phase, puis revient
      if (te < 1) { const x = Math.round(7 - Math.sin(te * Math.PI) * 30); dessin(LEZARD[f % 2 ? 'court' : 'pose'], x, 33, { h: '#4FE3B0', e: LINE, b: '#22A783', t: '#22A783' }, Math.cos(te * Math.PI) > 0 ? 1 : -1); }
      else { dessin(LEZARD.pose, 7, 33, { h: '#4FE3B0', e: LINE, b: '#22A783', t: '#22A783' }); // il se dore : la tête se lève, la queue bat
        if ((f >> 3) % 8 === 0) g.p(8, 32, '#4FE3B0');
        if ((f >> 2) % 11 === 0) g.p(17, 33, '#22A783'); }
      if (onBreak()) ['#FF4FD8', '#FFC46B', '#4FE3FF'].forEach((c, k) => { // les papillons
        const x = 12 + k * 12 + Math.round(Math.sin(f * .08 + k * 2) * 7), y = 18 + k * 4 + Math.round(Math.sin(f * .19 + k) * 3), up = (f + k) % 2;
        g.p(x, y, LINE); g.p(x - 1, y - up, c); g.p(x + 1, y - up, c); });
    }
    const tp = (Date.now() - phaseAt) / 3500, t = tp < 1 ? tp : Date.now() % 30000 / 3500; // l'éboulis : à chaque fin de phase, sinon toutes les 30 s
    if (t < 1) for (let k = 0; k < 5; k++) { const s = t * 3.5 - k * .25; if (s < 0) continue; // chaque caillou tombe du sommet brisé, rebondit et roule
      const tomb = s < 1, x = Math.round(tomb ? C + 5 + s * 2 : C + 7 + k % 2 + Math.min(s - 1, .8) * 2), y = tomb ? Math.round(RUINES_HAUT[4] + (36 - RUINES_HAUT[4]) * s * s) : s - 1 < .2 ? 35 : 36;
      const c = n ? '#4B1A72' : k % 2 ? '#8E5BB5' : '#C9A6E4';
      if (k) g.p(x, y, c); else g.rect(x, y - 1, 2, 2, c);
      if (!tomb && s - 1 < .3) for (const dx of [-2, 2]) g.p(x + dx, 35 - (f % 2), n ? '#4FE3FF' : '#FFF7FE'); // la poussière
    }
  } },
  oasis: { w: 96, h: 48, fill: true, draw(g, f, n) { // les palmes ondulent, l'eau scintille ; une caravane de dromadaires passe toutes les 30 s et à chaque fin de phase ; un oiseau vient boire pendant les pauses ; la nuit, lanterne dans la tente, étoiles et lune dans le bassin
    const dessin = (s, x, y, map) => s.forEach((r, j) => [...r].forEach((c, i) => c !== '.' && map[c] && g.p(x + i, y + j, map[c])));
    const [bx, by, rx, ry] = OASIS_BASSIN;
    if (n) {
      for (let k = 0; k < 10; k++) if ((f + k * 7) % 22 < 9) g.p(hash2(k, 91) % 56, hash2(k, 92) % 15, '#FFF7FE'); // les étoiles scintillent
      for (let k = 0; k < 6; k++) { const x = bx - 8 + hash2(k, 93) % 17, y = by - 1 + hash2(k, 94) % 3; if ((f + k * 5) % 18 < 11 && oasisEau(x, y)) g.p(x, y, '#E7CFF5'); } // leur reflet
      for (let y = by - 2; y <= by + 2; y++) g.p(bx + ((f >> 2) + y) % 2, y, '#FFF7FE'); // le reflet de la lune
      const fl = f % 9 < 2 ? 2 : 3; g.halo(5, 35, fl, 'rgba(255, 196, 107, .3)'); g.p(5, 35, '#FFC46B'); g.p(5, 34, '#FFD99A'); // la lanterne dans la tente
    } else for (let k = 0; k < 6; k++) { const x = bx - rx + 1 + hash2(k, 95 + (f >> 3)) % (rx * 2 - 1), y = by - ry + 1 + hash2(k, 96 + (f >> 3)) % (ry * 2); if ((f + k) % 8 < 4 && oasisEau(x, y)) g.p(x, y, '#FFF7FE'); } // l'eau scintille
    for (const [tx, ty] of OASIS_PALMIERS) [[-1, 9, .35], [1, 9, .35], [-1, 6, 1.1], [1, 6, 1.1], [-1, 3, 1.8], [1, 3, 1.8]].forEach(([d, L, r], k) => { // les palmes et leurs folioles
      for (let i = 1; i <= L; i++) {
        const x = tx + d * i + (d > 0), y = Math.round(ty - r * i + .12 * i * i + Math.sin(f * .15 + k * 1.7 + tx) * i / L * 1.3);
        g.p(x, y, n ? '#201246' : '#4FE3B0');
        if (i > 1 && i < L) g.p(x, y + 1, n ? '#150B31' : '#22A783');
        if (i > 2 && i < L - 1 && i % 2) g.p(x, y + 2, n ? '#150B31' : '#22A783');
      }
    });
    if (onBreak() && !n) { const s = f % 120; let x, y, vol = true; // l'oiseau vient boire au bord du bassin
      if (s < 24) { x = Math.round(-3 + s * 25 / 24); y = Math.round(10 + s * 20 / 24); }
      else if (s < 96) { x = 22; y = 30; vol = false; }
      else { x = Math.round(22 - (s - 96) * 25 / 24); y = Math.round(30 - (s - 96) * 24 / 24); }
      if (vol) { const w = f % 4 < 2; g.p(x, y, '#FF4FD8'); g.p(x + 1, y, '#FF4FD8'); g.p(x - 1, y - (w ? 1 : -1), '#FF4FD8'); g.p(x + 2, y - (w ? 1 : -1), '#FF4FD8'); }
      else { const boit = (f >> 2) % 4 === 0; g.p(x, y, '#FF4FD8'); g.p(x + 1, y, '#FF4FD8'); g.p(x + 2, y - 1, '#7A2380'); g.p(x - 1, y + (boit ? 1 : -1), '#FF4FD8'); g.p(x - 2, y + (boit ? 2 : -1), '#FFC46B'); }
    }
    const tp = (Date.now() - phaseAt) / 14000, t = tp < 1 ? tp : Date.now() % 30000 / 14000; // la caravane : à chaque fin de phase, sinon toutes les 30 s
    if (t < 1) { const x0 = Math.round(100 - t * 136), pas = (f >> 1) % 2 ? 'a' : 'b', sil = n ? '#150B31' : '';
      const sol = x => oasisDune(Math.max(0, Math.min(95, x)));
      dessin(CHAMELIER[pas], x0, sol(x0 + 1) - 6, { H: sil || '#FF4FD8', h: sil || '#FFE3D3', S: sil || '#FFF7FE', l: sil || LINE });
      for (let k = 0; k < 3; k++) { const x = x0 + 5 + k * 12; dessin(DROMADAIRE[k % 2 ? (pas === 'a' ? 'b' : 'a') : pas], x, sol(x + 5) - 8, { h: sil || '#7A2380', b: sil || '#7A2380', t: sil || '#4B1A72', l: sil || '#4B1A72', s: n ? '#2D1A62' : ['#4FE3FF', '#FF4FD8', '#FFC46B'][k] }); }
    }
  } },
  rucher: { w: 96, h: 48, fill: true, draw(g, f, n) { // des abeilles volent en boucles (nombreuses pendant le travail) et rentrent dans les ruches pendant les pauses, où passe un papillon ; un essaim tourbillonne toutes les 30 s et à chaque fin de phase ; la nuit, ruches endormies, lucioles, chouette et hérisson
    const dessin = (s, x, y, map) => s.forEach((r, j) => [...r].forEach((c, i) => c !== '.' && map[c] && g.p(x + i, y + j, map[c])));
    const tp = (Date.now() - phaseAt) / 6000, t = tp < 1 ? tp : Date.now() % 30000 / 6000; // l'événement : à chaque fin de phase, sinon toutes les 30 s
    if (n) {
      for (let k = 0; k < 5; k++) if ((f + k * 7) % 20 < 10) g.p(14 + hash2(k, 81) % 40, hash2(k, 82) % 14, '#FFF7FE'); // les étoiles scintillent
      for (let k = 0; k < 7; k++) { // les lucioles au-dessus du pré
        const x = 12 + hash2(k, 83) % 42 + Math.round(Math.sin(f * .07 + k) * 2), y = 22 + hash2(k, 84) % 18 + Math.round(Math.cos(f * .05 + k * 2) * 1.5);
        if ((f + k * 9) % 24 < 14) { g.halo(x, y, 2, 'rgba(79, 227, 176, .3)'); g.p(x, y, '#4FE3B0'); }
      }
      const cligne = f % 44 < 2, eye = cligne ? '#7A2380' : '#FFC46B'; // la chouette sur la branche
      if (!cligne) { g.halo(8, 16, 2, 'rgba(255, 196, 107, .35)'); g.halo(10, 16, 2, 'rgba(255, 196, 107, .35)'); }
      dessin(CHOUETTE, 7, 14, { o: '#7A2380', b: '#4B1A72', E: eye });
      if (t < 1) { const x = Math.round(58 - t * 70); dessin(HERISSON[(f >> 1) % 2 ? 'a' : 'b'], x, 34, { s: '#4B1A72', S: '#7A2380', f: '#D9BDEE', n: LINE, l: '#150B31' }); } // le hérisson traverse
      return;
    }
    const abeille = (x, y, k) => { g.p(x, y, '#FFC46B'); g.p(x + 1, y, LINE); if ((f + k) % 2) g.p(x, y - 1, '#FFF7FE'); };
    if (t < 1) { const [hx] = RUCHES[1], r = 1 + Math.sin(t * Math.PI) * 5; // l'essaim tourbillonne au-dessus de la ruche rose
      for (let k = 0; k < 14; k++) { const a = f * .45 + k * 2.4, rr = r * (.5 + hash2(k, 85) % 5 / 8); abeille(Math.round(hx + 3 + Math.cos(a) * rr * 1.5), Math.round(21 - Math.sin(t * Math.PI) * 2 + Math.sin(a) * rr * .6), k); }
    }
    if (onBreak()) {
      RUCHES.forEach(([hx], k) => abeille(hx + 2 + ((f >> 2) + k * 3) % 5, 35, k)); // elles rentrent par le trou d'envol
      const x = Math.round(f * .5 % 72) - 8, y = 26 + Math.round(Math.sin(f * .13) * 4), up = f % 3 === 0; // le papillon
      g.p(x, y, LINE); g.p(x - 1, y - (up ? 1 : 0), '#FF4FD8'); g.p(x + 1, y - (up ? 1 : 0), '#FF4FD8'); g.p(x - 1, y + 1, '#FF8FE6'); g.p(x + 1, y + 1, '#FF8FE6');
    } else for (let k = 0, nb = studying() ? 12 : 4; k < nb; k++) { // les abeilles butinent en boucles (en huit)
      const cx = 12 + hash2(k, 86) % 40, cy = 26 + hash2(k, 87) % 13, a = f * .18 + k * 1.3, r = 3 + k % 3;
      abeille(Math.round(cx + Math.sin(a) * r), Math.round(cy + Math.sin(a * 2) * 2), k);
    }
  } },
  baleine: { w: 96, h: 48, fill: true, draw(g, f, n) { // la baleine fait surface et souffle à chaque fin de phase et toutes les 30 s ; mouettes le jour, plancton lumineux la nuit
    const tp = (Date.now() - phaseAt) / 6000, t = tp < 1 ? tp : Date.now() % 30000 / 6000; // à chaque fin de phase, sinon toutes les 30 s
    const up = t < 1 ? Math.sin(t * Math.PI) : Math.max(0, Math.sin(f * .05)) * .35, by = Math.round(31 - up * 4);
    for (let i = 0; i < 18; i++) { const h = Math.round(Math.sqrt(Math.max(0, 1 - ((i - 8.5) / 9) ** 2)) * 6 * up); for (let j = 0; j < h; j++) g.p(12 + i, by + 3 - j, j === h - 1 ? (n ? '#C9A6E4' : '#4B1A72') : n ? '#7A2380' : '#8E5BB5'); }
    if (up > .5) g.p(16, by + 1, n ? '#FFC46B' : LINE); // l'œil
    if (t < 1 && t > .25 && t < .8) for (let j = 0; j < 9; j++) { const w = j > 5 ? j - 5 : 0; g.p(20 - w + (f + j) % 2, by - 1 - j, n ? '#4FE3FF' : '#FFF7FE'); g.p(20 + w, by - 1 - j, n ? '#8FF0FF' : '#BFF6FF'); } // le souffle
    if (n) { for (let k = 0; k < 8; k++) if ((f + k * 5) % 16 < 8) g.p(4 + hash2(k, 7) % 52, 34 + hash2(k, 3) % 7, '#4FE3B0'); return; }
    for (let k = 0; k < (onBreak() ? 3 : 2); k++) { const x = Math.round((f * .5 + k * 40) % 70) - 6, y = 6 + k * 4, w = (f + k) % 6 < 3; g.p(x, y + (w ? 0 : 1), LINE); g.p(x + 1, y + 1, LINE); g.p(x + 2, y + (w ? 0 : 1), LINE); }
  } },
  piano: { w: 18, h: 24, draw(g, f, n) { // une touche s'enfonce pendant le travail ; après une fin de phase, un petit air s'envole ; bougie allumée la nuit
    g.spr('piano', 0, 9, n ? { P: '#7A2380' } : {});
    g.rect(2, 7, 1, 2, '#FFF7FE'); if (n) { g.p(2, 6 + (f % 3 ? 0 : -1), '#FFC46B'); g.halo(2, 6, 3, 'rgba(255, 196, 107, .35)'); } // la bougie
    if (studying()) { const k = 1 + hash2(f >> 1, 4) % 16; g.p(k, 18, '#FF8FE6'); }
    if (Date.now() - phaseAt < 3000) { note(g, 4, f, 0); note(g, 11, f, 1); }
    else if (studying() && (f >> 3) % 3 === 0) note(g, 8, f, 2);
  } },
  microscope: { w: 10, h: 14, draw(g, f, n) { // pendant le travail, la lampe éclaire la lame et une petite cellule s'agite ; la lampe reste allumée la nuit
    const on = studying() || n;
    g.spr('microscope', 0, 0, { c: on ? '#8FF0FF' : '#E7CFF5' });
    if (studying()) g.p(2 + (f >> 1) % 4, 8, '#FF4FD8'); // la cellule
    if (on) { g.p(4, 10, '#FFF7FE'); if (n) g.halo(4, 9, 3, 'rgba(143, 240, 255, .35)'); }
  } },
  coudre: { w: 16, h: 12, draw(g, f, n) { // pendant le travail, l'aiguille pique et le tissu avance avec ses points ; la petite lampe s'allume la nuit
    g.spr('coudre', 0, 0);
    const go = studying(), up = go && f % 2;
    g.rect(4, 3, 1, up ? 2 : 4, '#C9A6E4'); // l'aiguille
    for (let x = 0; x < 16; x++) if (x >= 2 && x < 14) g.p(x, 7, '#4FE3FF'); // le tissu sur le plateau
    for (let x = 2; x < 14; x++) if ((x + (go ? f : 0)) % 3 === 0) g.p(x, 7, '#FF4FD8'); // les points qui défilent
    g.p(13, 0, (go ? f >> 1 : 0) % 2 ? '#FF4FD8' : '#FFC46B'); g.p(12, 0, '#FFF7FE'); // la bobine qui tourne
    if (n) { g.p(10, 4, '#FFD99A'); g.halo(10, 4, 3, 'rgba(255, 217, 154, .35)'); }
  } },
  echecs: { w: 14, h: 12, draw(g, f, n) { // les pions changent de case à chaque pomodoro du jour ; celui qui vient de jouer saute, le prochain frémit pendant le travail
    const P = dayStats().pomos, light = n ? '#4B1A72' : '#FBE9FF', dark = n ? '#241050' : '#D9BDEE';
    g.rect(0, 6, 14, 6, '#2D1A62');
    for (let c = 0; c < 6; c++) for (let r = 0; r < 4; r++) g.rect(1 + c * 2, 7 + r, 2, 1, (c + r) % 2 ? dark : light);
    const used = new Set(), pcs = [];
    for (let i = 0; i < 6; i++) {
      let c = hash2(i, P + i * 31) % 6, r = i < 3 ? 2 + hash2(i, P) % 2 : hash2(i, P) % 2;
      while (used.has(c * 4 + r)) c = (c + 1) % 6;
      used.add(c * 4 + r); pcs.push([i, c, r]);
    }
    pcs.sort((a, b) => a[2] - b[2]).forEach(([i, c, r]) => {
      const x = 1 + c * 2, hop = i === P % 6 && P && Date.now() - phaseAt < 2500 ? -1 : 0;
      const col = i < 3 ? '#4FE3FF' : '#FF4FD8', shade = i < 3 ? '#22A783' : '#7A2380';
      const lit = studying() && i === (P + 1) % 6 && (f >> 2) % 2;
      const y = 7 + r + hop;
      g.p(x, y - 5, lit ? '#FFF7FE' : col); g.rect(x, y - 4, 2, 2, lit ? '#FFF7FE' : col); g.rect(x, y - 2, 2, 1, col); g.rect(x, y - 1, 2, 1, shade); g.p(x + 1, y - 4, shade);
    });
  } },
  prisme: { w: 20, h: 14, draw(g, f, n) { // le jour, un arc-en-ciel part du prisme vers le mur et tourne lentement avec l'heure ; une étincelle le parcourt pendant les pauses ; lueur cyan la nuit
    g.spr('prisme', 13, 8);
    if (n) { g.halo(16, 11, 4, 'rgba(79, 227, 255, .35)'); return; }
    const tilt = Math.sin(Date.now() / 600000) * .08;
    ['#FF8FE6', '#FFD99A', '#4FE3B0', '#8FF0FF'].forEach((c, i) => {
      for (let t = 1; t <= 13; t++) g.p(13 - t, Math.round(10 - t * (.25 + i * .1 + tilt)), c);
      if (onBreak() && i === f % 4) { const t = 1 + (f >> 2) % 13; g.p(13 - t, Math.round(10 - t * (.25 + i * .1 + tilt)), '#FFF7FE'); }
    });
  } },
  horlogePalettes: { w: 23, h: 12, draw(g, f, n) { // la vraie heure ; quand la minute change, sa palette bascule en 3 images (celle des heures aussi si besoin) ; chiffres ambrés la nuit
    const d = new Date(), av = new Date(d - 60000), ms = d.getSeconds() * 1000 + d.getMilliseconds(), bord = n ? '#7A2380' : '#C9A6E4', ink = n ? '#FFC46B' : '#FFF7FE';
    g.rect(0, 0, 23, 11, LINE); g.rect(1, 1, 21, 9, bord); g.rect(2, 11, 2, 1, LINE); g.rect(19, 11, 2, 1, LINE); // le boîtier et ses pieds
    [[2, d.getHours(), av.getHours()], [12, d.getMinutes(), av.getMinutes()]].forEach(([x, v, o]) => {
      const s = v === o || ms >= 375 ? 3 : ms / 125 | 0, nv = String(v).padStart(2, '0'), ov = String(o).padStart(2, '0'); // s = image de la bascule (3 = au repos)
      g.rect(x, 2, 9, 3, s ? '#4B1A72' : '#74449B'); g.rect(x, 5, 9, 4, s === 2 ? '#74449B' : '#150B31'); g.p(x, 5, bord); g.p(x + 8, 5, bord); // la palette qui tombe est éclairée ; encoches de la charnière
      for (let k = 0; k < 2; k++) for (let j = s ? 0 : 2; j < 5; j++) { const c = (j < 2 || s >= 2 ? nv : ov)[k]; for (let i = 0; i < 3; i++) if (DIGITS3[c][j] & (4 >> i)) g.p(x + 1 + k * 4 + i, 3 + j, ink); }
      if (s === 1) g.rect(x - 1, 5, 11, 1, n ? '#FFD99A' : '#D9BDEE'); // la palette à l'horizontale
    });
    if (d.getSeconds() % 2 === 0) { g.p(11, 4, n ? '#FF4FD8' : LINE); g.p(11, 6, n ? '#FF4FD8' : LINE); } // les deux-points clignotent chaque seconde
  } },
  distributeur: { w: 13, h: 23, draw(g, f, n) { // à chaque fin de phase, la molette tourne et une boule tombe dans la trappe ; le globe se vide un peu à chaque pomodoro du jour
    const verre = n ? '#4B1A72' : '#BFF6FF', dt = Date.now() - phaseAt;
    g.spr('distributeur', 0, 0, { b: verre, C: verre, o: verre, g: verre, p: verre, w: n ? '#8FF0FF' : '#FFF7FE', ...(dt < 600 && f % 2 ? { L: '#FFF7FE', l: '#C9A6E4' } : {}) });
    BONBONS.slice(0, Math.max(12, BONBONS.length - 5 * dayStats().pomos)).forEach(([x, y]) => g.p(x, y, PXC[SPR.distributeur[y][x]]));
    if (dt >= 600 && dt < 8000) { g.rect(5, 19, 2, dt < 850 ? 1 : 2, PXC['Cogp'[dayStats().pomos % 4]]); if (dt >= 850) g.p(5, 19, '#FFF7FE'); } // la boule dans la trappe
  } },
  tortue: { w: 23, h: 14, draw(g, f, n) { // pendant les pauses, elle avance jusqu'à sa feuille, la grignote puis revient ; la nuit, elle rentre la tête et dort ; sinon elle reste tranquille
    const pause = onBreak(), u = f % 160, back = pause && u >= 112, x = 3 + (!pause ? 0 : u < 48 ? u >> 4 : back ? 2 - ((u - 112) >> 4) : 3); // x = bord gauche de la carapace
    const walk = pause && (u < 48 || back), dort = n && !pause, P = (i, j, c) => g.p(back ? x + 10 - i : x + i, (dort ? 8 : 7) + j, c); // back : tournée vers la gauche
    if (pause) ['..g', '.gG', 'gG.'].forEach((r, j) => [...r].forEach((ch, i) => ch !== '.' && g.p(20 + i, 11 + j, PXC[ch]))); // la feuille
    SPR.tortue.slice(0, 6).forEach((r, j) => [...r.slice(0, 11)].forEach((ch, i) => ch !== '.' && P(i, j, PXC[ch]))); // la carapace
    if (dort) { const t = (f >> 3) % 6; if (t < 4) ['ccccc', '...c.', '..c..', '.c...', 'ccccc'].forEach((r, j) => [...r].forEach((ch, i) => ch !== '.' && g.p(12 + i, 3 - t + j, '#4FE3FF'))); return; } // tête rentrée, un petit z
    const a = walk && (f >> 2) % 2 ? 1 : 0, b = pause && !walk && (f >> 2) % 2 ? 1 : 0; // les pattes qui avancent, la tête qui croque
    [2 + a, 3 + a, 8 - a, 9 - a].forEach(i => P(i, 6, PXC.o));
    P(11, 4 + b, PXC.y); SPR.tortue.slice(3, 6).forEach((r, j) => [...r.slice(11)].forEach((ch, i) => ch !== '.' && P(11 + i + b, 3 + j + b, ch === 'K' && f % 48 > 45 ? PXC.y : PXC[ch])));
  } },
  matriochka: { w: 30, h: 14, draw(g, f, n) { // une poupée de plus sort par pomodoro du jour (5 en tout) ; celle qui vient de sortir se dandine après une fin de phase ; reflets vernis la nuit
    const P = dayStats().pomos, last = Math.min(4, P), sw = P && Date.now() - phaseAt < 2500 ? [1, 0, -1, 0][f % 4] : 0;
    MATRIOCHKAS.slice(0, last + 1).forEach((d, i) => {
      const top = 14 - d.length, x = MATRIO_X[i], dx = j => i === last && j < d.length / 2 ? sw : 0; // le haut se balance, la base reste posée
      d.forEach((r, j) => [...r].forEach((ch, c) => ch !== '.' && g.p(x + c + dx(j), top + j, PXC[ch])));
      if (n) { g.p(x + d[1].search(/[^.k]/) + dx(1), top + 1, '#FFF7FE'); const j = d.length - 3; if (j > 2) g.p(x + d[j].search(/[^.k]/), top + j, '#FFF7FE'); }
    });
  } },
  petitTrain: { w: 30, h: 18, draw(g, f, n) { // pendant les pauses, le train fait le tour du circuit en fumant et revient en gare à la fin ; il attend sous l'auvent pendant le travail ; phare et fenêtres allumés la nuit
    const L = TRAIN_OVAL.length, brk = T.phase !== 'work' && T.total > 0, el = brk ? T.total - T.left + (T.running ? Math.min(.25, (Date.now() - T.last) / 1000) : 0) : 0;
    const v = brk ? L * Math.max(1, Math.round(T.total / 10)) / T.total : 0, at = t => TRAIN_OVAL[((Math.round(TRAIN_STOP + t * v) % L) + L) % L]; // tours entiers : un tour toutes les 10 s environ
    const roof = n ? '#7A2380' : '#FF8FE6';
    for (let x = 4; x < 17; x++) { g.p(x, 0, LINE); g.p(x, 1, x % 2 ? roof : '#FFF7FE'); if (x % 2) g.p(x, 2, roof); } // l'auvent rayé de la gare
    [5, 15].forEach(x => g.rect(x, 3, 1, 6, LINE));
    g.p(5, 4, onBreak() ? '#4FE3B0' : '#FF4FD8'); // le signal : vert quand le train roule
    const cars = [[el, 8, 10], [el - 9 / (v || 1), 0, 7]].map(([t, c0, w]) => { const [px, py] = v ? at(t) : TRAIN_OVAL[(TRAIN_STOP - (c0 ? 0 : 9) + L) % L]; return { px, py, c0, w }; });
    const e = (x, y, rx, ry) => ((x + .5 - 15) / rx) ** 2 + ((y + .5 - 13) / ry) ** 2, band = (x, y) => e(x, y, 13, 4.5) <= 1 && e(x, y, 8.5, 1.6) > 1;
    for (let y = 7; y < 18; y++) for (let x = 0; x < 30; x++) if (band(x, y)) {
      const rail = !band(x - 1, y) || !band(x + 1, y) || !band(x, y - 1) || !band(x, y + 1);
      g.p(x, y, rail ? (n ? '#8E5BB5' : '#74449B') : (Math.round(Math.atan2((y + .5 - 13) * 3, x + .5 - 15) * 6) % 2 ? (n ? '#4B1A72' : '#E8943A') : (n ? '#35206F' : '#FFC46B')));
    }
    if (n) cars.filter(c => c.c0).forEach(({ px, py }) => g.halo(Math.round(py < 13 ? px - 7 : px + 6), Math.round(py) - 3, 2.5, 'rgba(255, 217, 154, .9)')); // le faisceau du phare, devant la locomotive
    if (brk && T.running) for (let k = 0; k < 4; k++) { const a = (f + k * 3) % 12, [px, py] = at(el - a / 8), s = py < 13 ? -1 : 1; // le panache : chaque bouffée part de là où était la cheminée
      g.p(px + s * 3 + (k % 2), py - 8 - a / 2, a < 4 ? '#FFF7FE' : a < 8 ? '#E7CFF5' : '#C9A6E4'); if (a < 5) g.p(px + s * 3 + 1, py - 8 - a / 2, '#FFF7FE'); }
    cars.sort((a, b) => a.py - b.py).forEach(({ px, py, c0, w }) => {
      const left = py < 13, x0 = Math.round(px - w / 2), y0 = Math.round(py) - 7; // sur la voie du fond, il roule vers la gauche
      SPR.petitTrain.slice(0, 8).forEach((r, j) => [...r.slice(c0, c0 + w)].forEach((ch, i) => ch !== '.' && g.p(left ? x0 + w - 1 - i : x0 + i, y0 + j, ch === 'b' && n ? '#FFC46B' : ch === 'y' && n ? '#FFF7FE' : PXC[ch])));
    });
  } },
  barometre: { w: 21, h: 21, draw(g, f, n) { // l'aiguille va de la pluie (nuage) au beau temps (soleil), atteint à 2 h de travail dans la journée ; elle tremble pendant le travail ; cadran lumineux la nuit
    g.spr('barometre', 0, 0, { K: 'transparent', ...(n ? { w: '#BFF6FF' } : {}) });
    const a = Math.PI * (1 + Math.min(1, dayStats().minutes / 120)) + (studying() ? [0, .12, -.1, .06][f % 4] : 0), c = n ? '#FF4FD8' : LINE;
    g.line(10, 10, 10 + Math.cos(a) * 5.5, 10 + Math.sin(a) * 5.5, c); g.line(10, 10, 10 - Math.cos(a) * 2, 10 - Math.sin(a) * 2, c); g.p(10, 10, '#FFC46B');
  } },
  oiseauBuveur: { w: 19, h: 17, draw(g, f, n) { // pendant le travail, le liquide monte dans le cou, l'oiseau bascule, boit dans le verre et se relève (toutes les 6 s) ; immobile sinon ; reflets la nuit
    const T_ = 'transparent';
    g.spr('oiseauBuveur', 0, 0, { k: T_, p: T_, o: T_, b: T_, P: T_, w: T_, c: n ? '#4FE3FF' : '#8FF0FF' }); // le verre d'eau et le support
    const t = studying() ? f % 48 : -1;
    const a = t < 0 ? 0 : t < 34 ? .25 * (t / 34) ** 2 : t < 38 ? .25 + 1.55 * (t - 33) / 4 : t < 42 ? 1.8 : t < 46 ? 1.8 * (45 - t) / 4 : 0;
    const L = t < 0 ? -2 : t < 34 ? -2 + 6 * t / 34 : t < 38 ? 4 : -2; // niveau du liquide dans le cou
    const P = (d, o) => [10.5 - d * Math.sin(a) + o * Math.cos(a), 9.5 - d * Math.cos(a) - o * Math.sin(a)]; // d le long du corps depuis le pivot, o en travers
    g.ell(...P(-4.5, 0), 2.3, '#FF4FD8');
    for (let d = -2; d <= 4; d += .5) g.p(...P(d, 0), d < L ? '#FF4FD8' : n ? '#4FE3FF' : '#BFF6FF');
    g.ell(...P(6, 0), 2.1, '#FF8FE6');
    g.p(...P(6, -3), '#FFC46B'); g.p(...P(6, -4), '#FFC46B'); g.p(...P(6, -1), LINE);
    for (let o = -2; o <= 2; o += .5) g.p(...P(8, o), n ? '#4FE3FF' : LINE); // le chapeau (bord néon la nuit)
    for (let o = -1; o <= 1; o += .5) g.p(...P(9, o), n ? '#4B1A72' : LINE);
    g.p(10, 9, '#8E5BB5'); g.p(...P(-4, -1), '#FFF7FE');
    if (n) g.p(...P(7, -1), '#FFF7FE');
  } },
  cubeCasseTete: { w: 16, h: 16, draw(g, f, n) { // un peu plus résolu à chaque pomodoro du jour (faces unies à 6) ; la rangée du haut tourne après une fin de phase et toutes les 10 s pendant le travail ; néon la nuit
    const day = +today().replace(/-/g, ''), s = Math.max(0, 6 - dayStats().pomos), dt = Date.now() - phaseAt;
    const k = dt < 390 ? dt / 130 | 0 : studying() && f % 80 < 3 ? f % 80 : -1, off = [1, 2, 1][k] || 0, sw = k >= 1;
    const C = n ? ['#FF4FD8', '#FFF7FE', '#4FE3FF', '#FFC46B', '#4FE3B0', '#C9A6E4'] : ['#FF8FE6', '#FFF7FE', '#8FF0FF', '#FFD99A', '#B8F5E0', '#D9BDEE'], OWN = [1, 0, 2];
    const own = (fi, a, b) => { const id = fi * 9 + a * 3 + b; return a === 1 && b === 1 || hash2(id, day) % 6 >= s ? OWN[fi] : (OWN[fi] + 1 + hash2(id, day + 1) % 5) % 6; }; // le centre ne bouge jamais
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const c = cubeAt(x, y); if (!c) continue;
      let { fi, a, b } = c;
      if (sw && c.top) { if (fi && b === 0) fi = 3 - fi; else if (!fi) [a, b] = [b, 2 - a]; } // à mi-rotation, devant et droite échangent leur rangée
      const h = C[own(fi, a, b)];
      g.p(c.top ? x - off : x, y, c.line ? (n ? '#150B31' : LINE) : fi === 2 ? mixHex(h, '#2D1A62', .22) : h);
    }
  } },
  lampeSel: { w: 10, h: 14, draw(g, f, n) { // la lumière à l'intérieur du sel respire lentement (toutes les 5 s), plus fort pendant les pauses ; ambre-rose la nuit
    const L = .45 + .25 * Math.sin(f * Math.PI / 20) + (onBreak() ? .3 : 0) + (n ? .15 : 0), base = mixHex(n ? '#FF4FD8' : '#FF8FE6', '#FFC46B', .35);
    SPR.lampeSel.forEach((r, j) => [...r].forEach((ch, i) => {
      if (ch === 'r' || ch === 'y') g.p(i, j, mixHex(base, '#FFD99A', Math.min(1, Math.max(0, L * (1.25 - Math.hypot(i - 4.5, (j - 5.5) * .8) / 4)) + (ch === 'y' ? .25 : 0))));
      else if (ch !== '.') g.p(i, j, PXC[ch]);
    }));
  } },
  chateauCartes: { w: 24, h: 16, draw(g, f, n) { // un étage de plus par pomodoro du jour (4 au plus) ; le sommet tremble un peu pendant le travail et vacille 2 s après une fin de phase ; néon la nuit
    const L = Math.min(4, 1 + dayStats().pomos), y0 = 17 - 4 * L;
    const dx = Date.now() - phaseAt < 2000 ? [1, 0, -1, 0][f % 4] : studying() && f % 12 < 2 ? 1 - 2 * (f % 2) : 0;
    const C = n ? { p: '#FF4FD8', c: '#4FE3FF', k: '#E7CFF5' } : { p: '#FF4FD8', c: '#4FE3FF', k: LINE };
    SPR.chateauCartes.forEach((r, j) => j >= y0 && [...r].forEach((ch, i) => ch !== '.' && g.p(i + (j < y0 + 2 ? dx : 0), j, C[ch])));
    if (n) for (let s = 0; s < L; s++) for (let a = 0; a < 4 - s; a++) g.p(3 * s + 6 * a + 2 + (s === L - 1 ? dx : 0), 13 - 4 * s, '#FFF7FE'); // reflet au sommet de chaque A
  } },
  diffuseur: { w: 12, h: 24, draw(g, f, n) { // des volutes de brume montent (plus pendant les pauses) ; la nuit, la lumière intérieure passe du magenta au cyan puis à l'ambre
    const C = ['#FF4FD8', '#4FE3FF', '#FFC46B'], u = f / 40 % 3, light = mixHex(C[u | 0], C[(u | 0) + 1 - (u >= 2 ? 3 : 0)], u % 1);
    const k = onBreak() ? 6 : 3, P = 32;
    for (let i = 0; i < k; i++) {
      const t = (f + i * P / k) % P, y = 13 - t * .4, x = 5 + Math.sin(t * .25 + i * 2) * (1 + t / 12);
      g.rect(x, y, t > 8 ? 2 : 1, t > 18 ? 2 : 1, mixHex(n ? light : '#C9A6E4', n ? '#4B1A72' : '#E7CFF5', t / P));
    }
    g.spr('diffuseur', 1, 13, { y: n ? light : PXC.l });
    if (n) { g.p(4, 19, mixHex(light, '#FFF7FE', .5)); document.querySelectorAll('canvas[data-anim="diffuseur"]').forEach(cv => cv.parentNode.style.setProperty('--gc', light + 'A0')); } // halo de la couleur du moment
  } },
  marionnette: { w: 15, h: 16, draw(g, f, n) { // elle pend pendant le travail (légère oscillation), danse pendant les pauses, salue après une fin de phase ; fils cyan la nuit
    const sal = Date.now() - phaseAt < 3000, dance = !sal && onBreak(), q = (f >> 1) % 4;
    const dx = sal || dance ? 0 : Math.round(Math.sin(f * .08) * .7), dy = dance && q % 2 ? -1 : 0, t = dance ? [1, 0, -1, 0][q] : 0;
    const wood = '#E8943A', fil = n ? mixHex('#4FE3FF', '#7A2380', .25) : '#8E5BB5';
    const hl = dance && (q === 0 || q === 3) ? [4, 6] : sal ? [6, 10] : [3, 10], hr = dance && q >= 2 ? [10, 6] : sal ? [11 + (f >> 1) % 2, 5] : [11, 10];
    const fl = dance && q === 0 ? [4, 14] : [6, 15], fr = dance && q === 2 ? [10, 14] : [8, 15], b = sal ? 1 : 0, X = x => x + dx, Y = y => y + dy;
    g.line(3, 1 + t, X(hl[0]), Y(hl[1]), fil); g.line(11, 1 - t, X(hr[0]), Y(hr[1]), fil); g.line(7, 2, X(7), Y(3 + b), fil);
    g.line(3, 1 + t, 11, 1 - t, wood); g.rect(7, 0, 1, 3, wood);
    [[6, fl], [8, fr]].forEach(([hx, [fx, fy]]) => { g.line(X(hx), Y(12), X(fx), Y(fy - 1), wood); g.rect(X(fx) - (fx < 7 ? 1 : 0), Y(fy), 2, 1, n ? '#7A2380' : LINE); });
    g.line(X(5), Y(8), X(hl[0]), Y(hl[1]), wood); g.line(X(9), Y(8), X(hr[0]), Y(hr[1]), wood);
    g.p(X(hl[0]), Y(hl[1]), '#FFC46B'); g.p(X(hr[0]), Y(hr[1]), '#FFC46B');
    g.rect(X(6), Y(8), 3, 4, '#FF4FD8'); g.rect(X(6), Y(8), 3, 1, '#4FE3FF'); g.p(X(7), Y(10), '#FFC46B');
    g.rect(X(6), Y(4 + b), 3, 1, '#FF4FD8'); g.rect(X(6), Y(5 + b), 3, 3, '#FFC46B'); g.rect(X(5), Y(6 + b), 5, 1, '#FFC46B');
    g.p(X(6), Y(6 + b), LINE); g.p(X(8), Y(6 + b), LINE); g.p(X(5), Y(7 + b), '#FF8FE6'); g.p(X(9), Y(7 + b), '#FF8FE6');
    if (dance || sal) g.p(X(7), Y(7 + b), '#FF8FE6'); // sourire
  } },
  machineEcrire: { w: 12, h: 16, draw(g, f) { // pendant le travail, les touches tapent et la feuille monte, page après page
    const t = studying() ? (f >> 3) % 7 : 0, page = Math.floor(f / 56);
    g.rect(3, 6 - t, 6, t, '#FFF7FE'); for (let j = 1; j < t; j += 2) g.rect(4, 6 - t + j, 2 + hash2(j, page) % 3, 1, '#C9A6E4');
    g.spr('machineEcrire', 0, 6);
    if (studying() && f % 2) { const r = hash2(f >> 1, 5) % 2; g.p(2 + r + 2 * (hash2(f >> 1, 3) % 4), 12 + r, '#FF4FD8'); }
  } },
  hamster: { w: 13, h: 14, draw(g, f, n) { // le hamster court dans sa roue pendant le travail, il dort sinon
    const run = studying(), a = run ? f * .5 : .4;
    for (let k = 0; k < 3; k++) g.line(6, 5, 6 + Math.round(Math.cos(a + k * 2.09) * 4.5), 5 + Math.round(Math.sin(a + k * 2.09) * 4.5), n ? '#4B1A72' : '#C9A6E4');
    g.spr('hamster', 0, 0, { s: 'transparent' });
    (run && f % 2 ? [5, 6] : [4, 7]).forEach(x => g.p(x, 9, '#E8943A'));
    if (!run) { g.p(6, 7, '#FFC46B'); g.p(9, 2 + (f >> 3) % 2, '#8E5BB5'); } // yeux fermés, un petit z
  } },
  cible: { w: 16, h: 15, draw(g, f) { // une fléchette par pomodoro fini aujourd'hui (6 au plus) ; la dernière tremble à la fin d'une phase
    g.spr('cible', 0, 2);
    const n = Math.min(6, dayStats().pomos), day = +today().replace(/-/g, '');
    for (let i = 0; i < n; i++) {
      const a = hash2(i, day) % 628 / 100, r = hash2(i, day + 1) % 5, x = 6 + Math.round(Math.cos(a) * r), y = 8 + Math.round(Math.sin(a) * r), w = i === n - 1 && Date.now() - phaseAt < 3000 ? f % 2 : 0;
      g.p(x, y, '#150B31'); g.p(x + 1, y - 1 - w, '#2D1A62'); g.p(x + 2, y - 2, '#4FE3FF'); g.p(x + 3, y - 2 - w, '#4FE3FF'); g.p(x + 2, y - 3, '#4FE3FF');
    }
  } },
  panierChat: { w: 16, h: 13, draw(g, f) { // le chat dort roulé en boule pendant le travail (et quand rien ne tourne), il se réveille pendant les pauses
    if (!onBreak()) { g.spr('panierChat', 0, 0); if ((f >> 4) % 2) g.p(1, 1, '#8E5BB5'); else g.p(2, 0, '#8E5BB5'); return; } // un petit z qui monte
    SPR.panierChat.slice(8).forEach((r, j) => [...r].forEach((ch, i) => ch !== '.' && g.p(i, 8 + j, PXC[ch])));
    g.line(11, 7, 13, 5 + Math.round(Math.sin(f * .3)), '#8E5BB5'); // la queue
    const yeux = f % 24 < 2 ? 'L' : 'g';
    ['.k...k.', 'kLk.kLk', 'kLLLLLk', `k${yeux}LL${yeux}Lk`, 'kLLsLLk', '.kLLLk.', 'kLLLLLk', 'kLLLLLk'].forEach((r, j) => [...r].forEach((ch, i) => ch !== '.' && g.p(4 + i, j, PXC[ch])));
  } },
  chatNoel: { w: 57, h: 65, draw(g, f, n) { // comme dans le réel : le chat ne bouge pas, les ampoules clignotent chacune à son rythme, l'étoile oscille, brille et scintille
    for (let x = 12; x < 53; x++) for (let y = 55; y < 61; y++) if (((x - 32) / 20) ** 2 + ((y - 57.5) / 3) ** 2 <= 1) g.p(x, y, '#2D1A6250'); // ombre au sol
    CHAT_NOEL.forEach(([x, y, c]) => g.p(x, y, n && CHAT_NUIT[c] || c));
    [[13, 34, 21, 38], [21, 38, 32, 37], [32, 37, 40, 33], [14, 41, 22, 41], [22, 41, 30, 43], [30, 43, 40, 43], [13, 47, 20, 50], [20, 50, 30, 49], [30, 49, 39, 45]].forEach(l => g.line(...l, '#22A78380')); // fils sur le pelage
    [[14, 53, 8, 53], [8, 53, 3, 57], [3, 57, 5, 61], [5, 61, 10, 63]].forEach(l => g.line(...l, n ? '#22A783' : '#2D1A62')); // bout de guirlande au sol
    CHAT_AMPOULES.forEach(([x, y, c, o]) => {
      const t = (f + 28 - o) % 28, col = ['#FF4F6D', '#FFC46B', '#4FE3B0', '#4FE3FF'][c];
      if (t >= 14) return g.rect(x, y, 2, 2, ['#8A2350', '#7F5A4E', '#1F6A66', '#2C5AA0'][c]); // éteinte
      g.rect(x - 1, y - 2, 4, 6, col + '30'); g.rect(x - 2, y - 1, 6, 4, col + '30'); if (t && t < 13) g.rect(x - 1, y - 1, 4, 4, col + '70'); // halo, plus faible en s'allumant et en s'éteignant
      g.rect(x, y, 2, 2, col); g.p(x, y, ['#FFB8C4', '#FFF7FE', '#D8FFF0', '#D9F7FF'][c]);
    });
    const s = Math.sin(f * Math.PI / 14) * 1.4, t = f % 28; // ressort puis étoile
    ['..x..', '.xxx.', 'x....', '.xxx.', '....x', '.xxx.', 'x....', '.xx..'].forEach((r, j) => [...r].forEach((ch, i) => ch === 'x' && g.p(25 + i + Math.round(s * (7 - j) / 7), 8 + j, j % 2 ? '#8E5BB5' : '#C9A6E4')));
    const x0 = 23 + Math.round(s);
    ['....d....', '...dRd...', 'ddddRdddd', 'dRRRRRRRd', '.dRRRRRd.', '..dRRRd..', '.dRRdRRd.', '.dRd.dRd.', '.dd...dd.'].forEach((r, j) => [...r].forEach((ch, i) => ch !== '.' &&
      g.p(x0 + i, j, ch === 'd' ? '#A3205A' : Math.abs(i + j - (t - 3) * 2) < 2 ? '#FFB8C4' : '#FF4F6D'))); // un reflet la traverse
    [[19, 3, 5], [35, 5, 19]].forEach(([x, y, o]) => { // étincelles à côté
      const a = t - o; if (a < 0 || a > 4) return;
      const r = 2 - Math.abs(a - 2); g.rect(x - r, y, 2 * r + 1, 1, '#FFD99A'); g.rect(x, y - r, 1, 2 * r + 1, '#FFD99A'); g.p(x, y, '#FFF7FE');
    });
  } },
  boiteMusique: { w: 11, h: 14, draw(g, f) { // quand un son d'ambiance joue, la danseuse tourne et des notes s'envolent
    g.spr('boiteMusique', 0, 0);
    if (!Object.values(S.vol).some(v => v > 0)) return;
    if ((f >> 1) % 2) { g.p(3, 5, '#FFE3D3'); g.p(7, 5, '#FFE3D3'); } // bras ouverts, de face
    else { g.rect(4, 6, 3, 1, '#BFF6FF'); g.p(5, 6, '#FFF7FE'); g.p(6, 4, '#FFE3D3'); } // de profil, un bras levé
    note(g, 8, f, 0);
  } },
  attrapeReves: { w: 13, h: 14, draw(g, f) { // les plumes se balancent doucement
    SPR.attrapeReves.forEach((r, j) => [...r].forEach((ch, i) => ch !== '.' && g.p(2 + i + (j >= 9 ? Math.round(Math.sin(f * .15 + (i / 3 | 0) * 1.3) * (j - 8) * .3) : 0), j, PXC[ch])));
  } },
  metronome: { w: 9, h: 12, draw(g, f) { // le bras bat pendant le travail
    g.spr('metronome', 0, 0);
    const s = studying() ? [-3, -2, 0, 2, 3, 2, 0, -2][f % 8] : 0;
    g.line(4, 9, 4 + s, 1, '#FFF7FE'); g.p(4 + Math.round(s * .5), 5, '#FFC46B');
  } },
  bouilloire: { w: 12, h: 17, draw(g, f, n) { // elle fume pendant les pauses
    g.spr('bouilloire', 0, 9);
    if (onBreak()) for (let k = 0; k < 3; k++) { const t = (f + k * 4) % 12; if (t < 10) g.rect(9 + Math.round(Math.sin((f + k * 3) * .5)), 10 - (t * .9 | 0), 2, 1, t < 6 ? (n ? '#E7CFF5' : '#C9A6E4') : (n ? '#8E5BB5' : '#E7CFF5')); }
  } },
  consoleRetro: { w: 14, h: 14, draw(g, f) { // l'écran ne s'allume que pendant les pauses : un petit bonhomme saute un bloc
    g.spr('consoleTv', 0, 0);
    if (!onBreak()) return g.p(4, 6, '#4B1A72');
    g.rect(3, 6, 7, 4, '#241050'); g.rect(3, 9, 7, 1, '#4FE3B0'); g.p(7, 8, '#FFC46B');
    const x = 3 + f % 7, up = x >= 6 && x <= 8;
    g.p(x, up ? 6 : 7, '#FF4FD8'); g.p(x, up ? 7 : 8, '#FF4FD8');
  } },
  carillon: { w: 11, h: 15, draw(g, f) { // il bouge et tinte quand le son Vent est allumé
    const w = S.vol.wind > 0;
    g.p(5, 0, '#2D1A62'); g.rect(1, 1, 9, 1, '#8E5BB5');
    [[2, 6], [4, 8], [6, 7], [8, 5]].forEach(([x, l], i) => {
      const s = w && Math.sin(f * .6 + i * 1.7) > .3 ? 1 : 0;
      g.p(x, 2, '#C9A6E4'); g.rect(x + s, 3, 1, l, '#4FE3FF'); g.p(x + s, 3, '#BFF6FF'); g.p(x + s, 2 + l, '#2D1A62');
    });
    const c = w ? Math.round(Math.sin(f * .5)) : 0;
    g.line(5, 2, 5 + c, 11, '#C9A6E4'); g.rect(4 + c, 12, 3, 2, '#FF4FD8');
    if (w && f % 6 < 2) g.p(1 + f * 7 % 9, f % 3, '#FFC46B');
  } },
  veilleuse: { w: 16, h: 15, draw(g, f, n) { // elle s'allume quand le compagnon dort
    const on = petState() === 'sleeping';
    if (on) g.halo(8, 8, 7 + (f % 16 < 8 ? 0 : 1), n ? '#4B1A72' : '#BFF6FF');
    g.spr('champignon', 3, 4, on ? { P: '#4FE3FF', w: '#FFF7FE' } : {});
  } },
  carnivore: { w: 14, h: 14, draw(g, f) { // elle croque une mouche à chaque pomodoro fini
    const n = dayStats().pomos;
    if (this.n !== n) { if (this.n != null) this.t0 = f; this.n = n; }
    const eat = this.t0 != null && f >= this.t0 && f - this.t0 < 16;
    g.spr('carnivoreTige', 3, 7);
    g.spr(eat && f % 4 < 2 ? 'carnivoreFermee' : 'carnivoreBouche', 3, 0);
    if (!eat) { const x = 1 + Math.round(1 + Math.sin(f * .4)), y = 1 + Math.round(1.5 + Math.cos(f * .55) * 1.5); g.p(x, y, '#2D1A62'); if (f % 2) g.p(x, y - 1, '#BFF6FF'); }
  } },
  boite: { w: 15, h: 14, draw(g, f) { // drapeau levé et lettre qui dépasse quand le bilan du mois attend
    if (f % 16 === 0 || this.w == null) this.w = mailWaiting();
    g.spr('boite', 0, 0); g.rect(13, 3, 1, 7, '#2D1A62');
    if (!this.w) return g.rect(13, 8, 2, 2, '#C9A6E4');
    g.rect(13, 2, 2, 2, '#FF4F6D');
    const b = f % 8 < 4 ? 0 : 1; g.rect(3, 1 + b, 6, 3, '#FFF7FE'); g.p(5, 2 + b, '#FF4FD8'); g.p(6, 2 + b, '#FF4FD8');
  } },
  maneki: { w: 11, h: 12, draw(g, f) { // il agite la patte quand tu gagnes des pièces
    g.spr('maneki', 0, 0);
    const y = Date.now() - coinAt < 3000 ? (f % 4 < 2 ? 1 : 3) : 2;
    g.rect(7, y, 4, 4, '#2D1A62'); g.rect(8, y + 1, 2, 2, '#FFF7FE');
  } },
  enceinte: { w: 12, h: 18, draw(g, f) { // la membrane bat et des notes s'envolent quand la musique lofi joue
    g.spr('enceinte', 2, 6);
    if (!(S.vol.lofi > 0)) return;
    if (f % 4 < 2) cellsOf('enceinte', 'V').forEach(([x, y]) => y >= 7 && y <= 9 && g.p(x + 2, y + 6, '#FF4FD8'));
    note(g, 0, f, 0); note(g, 8, f, 1);
  } },
  enseigneNom: { w: 44, h: 9, draw(g, f, n) { // le nom du compagnon en néon ; la nuit, le tube vacille parfois
    const s = nameOf(S.species).normalize('NFD').toUpperCase().replace(/[^A-Z ]/g, '').trim().slice(0, 10) || 'SALUT', tw = s.length * 4 - 1, x0 = 44 - tw >> 1;
    const col = n && f % 37 < 2 ? '#7A2380' : '#FF4FD8', fr = '#4FE3FF';
    g.line(x0 - 2, 0, x0 + tw + 1, 0, fr); g.line(x0 - 2, 8, x0 + tw + 1, 8, fr); g.line(x0 - 2, 0, x0 - 2, 8, fr); g.line(x0 + tw + 1, 0, x0 + tw + 1, 8, fr);
    [...s].forEach((c, i) => (FONT3[c] || []).forEach((bits, j) => { for (let b = 0; b < 3; b++) if (bits & 4 >> b) g.p(x0 + i * 4 + b, 2 + j, col); }));
  } },
  desert: { w: 96, h: 48, fill: true, draw(g, f, n) { // la nuit, une étoile filante ; le jour, une boule d'herbe roule sur la dune
    if (n) {
      const t = f % 90; if (t < 14) for (let k = 0; k < 5; k++) g.p(10 + t * 5 - k * 2, 4 + t * 1.5 - k * .6, k ? '#BFF6FF' : '#FFF7FE');
      return;
    }
    const x = Math.round(f * .8) % 120 - 10, y = 35 + Math.round(Math.sin((x + 1) * .11 + 2) * 3) - Math.round(Math.abs(Math.sin(f * .5)) * 2), r = f % 4;
    [[1, 0], [2, 1], [1, 2], [0, 1]].forEach(([dx, dy], i) => g.p(x + dx, y + dy, i === r ? '#FFD99A' : '#E8943A'));
  } },
  cafeFace: { w: 96, h: 48, fill: true, draw(g, f, n) { // des passants sur le trottoir, plus nombreux pendant les pauses
    const k = onBreak() ? 3 : 1;
    for (let i = 0; i < k; i++) {
      const d = i % 2 ? -1 : 1, t = Math.round(f * (.5 + i * .15) + i * 37) % 110, x = d > 0 ? t - 8 : 102 - t, step = f % 4 < 2 ? 1 : 0;
      g.rect(x, 32, 2, 2, n ? '#FFD99A' : '#FFE3D3'); g.rect(x, 34, 2, 4, ['#4FE3FF', '#FF4FD8', '#4FE3B0'][i]);
      g.p(x, 38 + step, '#2D1A62'); g.p(x + 1, 39 - step, '#2D1A62');
    }
  } },
  rue: { w: 96, h: 48, fill: true, draw(g, f, n) { // passants (plus nombreux pendant les pauses, parapluie s'il pleut), un vélo et des voitures de temps en temps
    if (n && hash2(f >> 1, 7) % 31 < 2) g.rect(69, 3, 2, 10, '#4B1A72'); // l'enseigne néon grésille
    for (let i = 0; i < (onBreak() ? 4 : 2); i++) {
      const d = i % 2 ? -1 : 1, t = Math.round(f * (.4 + i * .1) + i * 41) % 112, x = d > 0 ? t - 8 : 104 - t, step = (f + i) % 4 < 2 ? 1 : 0, c = ['#4FE3FF', '#FF4FD8', '#4FE3B0', '#FFC46B'][i];
      if (S.vol.rain > 0 || VIEWS[S.view].rain) { g.rect(x - 1, 25, 4, 1, c); g.rect(x, 24, 2, 1, c); g.p(x + 1, 26, '#2D1A62'); }
      g.rect(x, 27, 2, 2, n ? '#2D1A62' : '#FFE3D3'); g.rect(x, 29, 2, 4, n ? '#150B31' : c); if (n) g.p(x + (d > 0), 29, c); // la nuit, des silhouettes avec une écharpe néon
      g.p(x, 33 + step, '#2D1A62'); g.p(x + 1, 34 - step, '#2D1A62');
    }
    const bikeAt = k => Math.round(k * .8 + 30) % 220 - 10, bike = bikeAt(f), pedal = f % 4 < 2; // le vélo, dans le sens des voitures du bas
    [[37, -1, 2, 150, 0], [41, 1, 2.5, 110, 60]].forEach(([y, d, v, per, o]) => { // une voiture par voie, d'une couleur différente à chaque passage
      const t = (f + o) % per, x = Math.round(d > 0 ? t * v - 12 : 96 - t * v), c = ['#FF4FD8', '#4FE3FF', '#FFC46B', '#C9A6E4'][((f + o) / per | 0) % 4];
      if (t * v > 110 || d > 0 && [f - t, f - t + 44].some(k => bikeAt(k) < 96)) return; // pas de voiture en bas tant que le vélo est là
      ['...rrrrrr...', '..rwwrrwwr..', 'rrrrrrrrrrrr', 'rrrrrrrrrrrr', '.kk......kk.'].forEach((r, j) => [...r].forEach((ch, k) => ch !== '.' && g.p(x + k, y + j, ch === 'r' ? c : ch === 'w' ? (n ? '#110927' : '#D9F7FF') : '#150B31')));
      const fx = d > 0 ? x + 11 : x; g.p(fx, y + 2, n ? '#FFF7FE' : '#FFD99A'); g.p(d > 0 ? x : x + 11, y + 2, '#FF4F6D'); // phares, feux arrière
      if (n) for (let k = 1; k < 6; k++) if (k % 2) g.p(fx + d * k, y + 2 + (k > 3), '#FFD99A');
    });
    if (bike < 96) {
      g.rect(bike + 5, 38, 2, 2, n ? '#2D1A62' : '#FFE3D3'); g.rect(bike + 4, 40, 2, 2, n ? '#FF4FD8' : '#4FE3B0'); g.p(bike + 6, 41, n ? '#FF4FD8' : '#4FE3B0');
      g.rect(bike + 3, 43, 4, 1, n ? '#4FE3FF' : '#FF4FD8'); g.p(bike + 3, 42, '#2D1A62'); g.p(bike + 6, 42, '#2D1A62'); g.p(bike + (pedal ? 4 : 5), 44, '#2D1A62');
      for (const w of [1, 7]) [[0, -1], [-1, 0], [1, 0], [0, 1]].forEach(([dx, dy]) => g.p(bike + w + dx, 44 + dy, n ? '#C9A6E4' : '#2D1A62'));
      if (n) g.p(bike + 8, 42, '#FFD99A');
    }
  } },
  montagne: { w: 96, h: 48, fill: true, draw(g, f, n) { // la cabine monte vers le sommet au fil de la phase en cours ; sans minuteur, elle va et vient
    const p = T.started ? 1 - sandOf(T.left, T.total, T.elapsed, T.running) : 1 - Math.abs(f % 960 / 480 - 1), cx = Math.round(9 + p * 50), cy = Math.round(40 - (cx - 6) * .5);
    g.line(cx, cy, cx, cy + 2, '#2D1A62');
    g.rect(cx - 2, cy + 3, 5, 3, '#FF4FD8'); g.p(cx - 1, cy + 4, n ? '#FFC46B' : '#BFF6FF'); g.p(cx + 1, cy + 4, n ? '#FFC46B' : '#BFF6FF');
  } },
// vues : mer = la scène entière ; lucioles et espace = calques transparents par-dessus l'image fixe
  mer: { w: 96, h: 48, fill: true, draw(g, f, n) {
    for (let y = 0; y < 48; y++) g.rect(0, y, 96, 1, (n ? ['#241050', '#201246', '#110927'] : ['#BFF6FF', '#8FF0FF', '#4FE3FF'])[y < 16 ? 0 : y < 32 ? 1 : 2]);
    for (let x = 2; x < 96; x += 5) for (let k = 0; k < 4 + x % 3; k++) g.p(x + Math.round(Math.sin(f * .4 + k * .6 + x) * .7), 47 - k, n ? '#22A783' : '#4FE3B0');
    [[0, 14, '#FF8FE6', 1], [40, 30, '#FFC46B', -1], [70, 22, '#FF4F6D', 1]].forEach(([o, y, c, d]) => {
      const x = d > 0 ? (f + o) % 106 - 6 : 100 - (f + o) % 106;
      g.rect(x, y, 4, 2, c); g.p(d > 0 ? x + 4 : x - 1, y - 1, c); g.p(d > 0 ? x + 4 : x - 1, y + 2, c); g.p(d > 0 ? x + 1 : x + 2, y, LINE);
    });
    [[8, 0], [30, 17], [52, 5], [77, 30]].forEach(([x, o]) => { const y = 46 - (f + o) % 46; g.p(x + (y % 4 < 2 ? 0 : 1), y, n ? '#4FE3FF' : '#FFF7FE'); });
  } },
  lucioles: { w: 96, h: 48, fill: true, draw(g, f, n) {
    if (n) [[10, 30, 0], [24, 38, 3], [37, 26, 5], [52, 34, 1], [66, 28, 6], [79, 40, 2], [88, 31, 4]].forEach(([x, y, o]) => { const t = (f + o * 3) % 14; if (t < 8) g.p(x + Math.round(Math.sin((f + o) * .3)), y - (t >> 2), t < 6 ? '#FFD99A' : '#FFC46B'); });
  } },
  espace: { w: 96, h: 48, fill: true, draw(g, f) {
    [[12, 8], [30, 40], [48, 6], [84, 12], [90, 40], [8, 30]].forEach(([x, y], i) => { if ((i + (f >> 2)) % 3) g.p(x, y, '#FFF7FE'); });
    const x = f % 120 - 10; g.rect(x, 8, 2, 2, '#D9BDEE'); g.p(x - 1, 9, '#4FE3FF'); g.p(x + 2, 9, '#4FE3FF'); if (f % 4 < 2) g.p(x, 7, '#FF4FD8');
  } },
  aurore: { w: 96, h: 48, fill: true, draw(g, f, n) { // la nuit, des rubans menthe, cyan et magenta ondulent au-dessus des crêtes
    if (n) for (let x = 0; x < 96; x++) {
      const c = Math.round(9 + Math.sin(x * .12 + f * .15) * 3 + Math.sin(x * .05 - f * .07) * 2);
      for (let k = 0; k < 6; k++) if (c + k < auroreMont(x) - 1 && (k || (x + f) % 2)) g.p(x, c + k, k < 2 ? '#4FE3B0' : k < 4 ? '#4FE3FF' : (x + k + f) % 2 ? '#FF4FD8' : '');
    }
  } },
  couchant: { w: 96, h: 48, fill: true, draw(g, f, n) { // reflets qui scintillent et un voilier qui passe
    for (let y = 30; y < 48; y += 2) { const w = 3 + (y - 28) * .5; g.rect(48 + Math.round(Math.sin(f * .5 + y) * w), y, 2, 1, n ? '#FF8FE6' : '#FFF7FE'); }
    const x = Math.round(f * .25) % 112 - 8;
    for (let j = 0; j < 4; j++) g.rect(x + 3 - j, 23 + j, j + 1, 1, n ? '#FF4FD8' : '#FFF7FE'); // voile
    g.rect(x - 1, 27, 7, 1, '#2D1A62'); g.rect(x, 28, 5, 1, '#2D1A62');
  } },
  lavande: { w: 96, h: 48, fill: true, draw(g, f, n) { // papillons le jour, lucioles la nuit
    if (n) return PXANIM.lucioles.draw(g, f, n);
    [[20, 30, '#FF4FD8', 0], [60, 36, '#4FE3FF', 5]].forEach(([x0, y0, c, o]) => {
      const x = x0 + Math.round(Math.sin((f + o) * .12) * 12), y = y0 + Math.round(Math.sin((f + o) * .3) * 2), wing = (f + o) % 4 < 2;
      g.p(x, y, '#2D1A62'); g.p(x - 1, y - (wing ? 1 : 0), c); g.p(x + 1, y - (wing ? 1 : 0), c);
    });
  } },
  hibou: { w: 64, h: 72, draw(g, f, n) { // des feux d'artifice se reflètent dans ses yeux, une lumière court le long des serpentins, des confettis tombent
    ombreSol(g, 32, 67, 25); poseBete(g, HIBOU, n);
    for (let y = 5; y < 24; y++) for (let x = 24; x < 41; x++) if ((x + y) % 7 < 2 && Math.abs(x - 32) < (y - 4) * .42 - .5) g.p(x, y, '#FFD99A'); // rayures du chapeau
    g.ell(32.5, 3, 2.6, '#FFC46B'); g.p(31, 2, '#FFF7FE');
    [[23, 0], [41, 14]].forEach(([cx, o]) => { // un feu d'artifice par œil : la fusée monte puis s'ouvre
      const t = (f + o) % 28, c = ['#FF4FD8', '#4FE3FF', '#FFC46B'][((f + o) / 28 | 0) % 3];
      if (t < 5) g.p(cx, 38 - t, c);
      else if (t < 16) for (let a = 0; a < 8; a++) { const r = Math.min(3.9, (t - 4) * .8); if (t < 11 || (a + t) % 2) g.p(Math.round(cx + Math.cos(a * Math.PI / 4) * r), Math.round(34 + Math.sin(a * Math.PI / 4) * r), t < 7 ? '#FFF7FE' : c); }
      g.rect(cx - 3, 31, 2, 2, '#FFF7FE');
    });
    [[x => 47 + Math.sin(x * .28) * 2.2, 10, 54, '#FF4FD8', '#A3205A', 0], [x => 57 + Math.sin(x * .25 + 2) * 2.4, 11, 53, '#4FE3FF', '#2C7AA8', 9]].forEach(([y, a, b, c, s, o]) => {
      for (let x = a; x <= b; x++) { const lum = Math.abs(x - a - (f * 2 + o * 4) % 70) < 3; g.p(x, y(x), lum ? '#FFF7FE' : x % 6 < 3 ? c : mixHex(c, '#FFF7FE', .35)); g.p(x, y(x) + 1, c); g.p(x, y(x) + 2, s); }
    });
    [[55, 47, '#FF4FD8', '#A3205A', 0], [6, 57, '#4FE3FF', '#2C7AA8', 5]].forEach(([x, y, c, s, o]) => { for (let j = 0; j < 14; j++) { const dx = Math.round(Math.sin(j * .9 + Math.sin(f * .22 + o) * .8) * 2.4); g.rect(x + dx, y + j * .9, 2, 1, Math.cos(j * .9) > 0 ? c : s); } }); // bouts qui tirebouchonnent
    for (let i = 0; i < 9; i++) { const t = (f * .7 + i * 8.3) % 72, x = (i * 23 + 5) % 62 + Math.round(Math.sin(f * .25 + i) * 1.5); if (t < 66) g.rect(x, t, (f + i) % 4 < 2 ? 2 : 1, (f + i) % 4 < 2 ? 1 : 2, ['#FF4FD8', '#4FE3FF', '#FFC46B', '#4FE3B0'][i % 4]); }
  } },
  lapinSV: { w: 68, h: 78, draw(g, f, n) { // le ballon flotte au bout de son oreille, les cœurs du ruban s'allument l'un après l'autre
    ombreSol(g, 29, 74, 22);
    const bx = 53 + Math.round(Math.sin(f * Math.PI / 28) * 2), by = 9 + Math.round(Math.sin(f * Math.PI / 14) * 1.5);
    for (let i = 0; i <= 20; i++) g.p(Math.round(36 + (bx - 36) * i / 20 + Math.sin(i / 20 * Math.PI) * 3), Math.round(29 + (by + 8 - 29) * i / 20), n ? '#C9A6E4' : '#8E5BB5');
    poseBete(g, LAPIN, n);
    ['..ddd...ddd..', '.dRRRd.dRRRd.', 'dRRRRRdRRRRRd', 'dRRRRRRRRRRRd', 'dRRRRRRRRRRRd', 'dRRRRRRRRRRRd', '.dRRRRRRRRRd.', '..dRRRRRRRd..', '...dRRRRRd...', '....dRRRd....', '.....dRd.....', '......d......', '.....ddd.....'].forEach((r, j) => [...r].forEach((ch, i) => ch !== '.' &&
      g.p(bx - 6 + i, by - 6 + j, ch === 'd' ? '#A3205A' : i < 5 && j > 1 && j < 4 && i > 1 ? '#FFB8C4' : i + j > 14 ? '#D9305E' : '#FF4F6D')));
    g.rect(31, 27, 9, 2, '#FF4F6D'); g.rect(38, 29, 2, 1, '#A3205A'); // le nœud sur l'oreille
    const R = '#FF4F6D', S = '#A3205A';
    [[x => 60 + (x - 28) ** 2 * -.012 + 3, 13, 43], [x => 68 + (x - 28) ** 2 * -.014 + 1, 14, 42]].forEach(([y, a, b]) => { for (let x = a; x <= b; x++) { g.p(x, y(x), R); g.p(x, y(x) + 1, S); } });
    for (let x = 0; x < 15; x++) { const y = 71 + Math.round(Math.sin(x * .6) * 1.6); g.p(x, y, R); g.p(x, y + 1, S); }
    grille(g, 19, 51, ['.ddd.......ddd.', 'dRRRdd...ddRRRd', 'dRrRRRdddRRRrRd', 'dRRRRRdRdRRRRRd', 'dRRRRdddddRRRRd', '.dddd.dRd.dddd.', '.....dRdRd.....', '....dRd.dRd....'], { d: S, R, r: '#FFB8C4' });
    [[1, 68], [8, 71], [16, 62], [24, 66], [33, 65], [40, 61], [38, 70], [28, 71], [17, 70]].forEach(([x, y], i) => { // cœurs : un seul grandit à la fois, les précédents pâlissent
      const t = (f - i * 4 + 72) % 36, on = t < 14, c = on ? '#FF4FD8' : '#C2306E';
      if (on) { g.rect(x - 2, y - 1, 7, 5, '#FF4FD8' + (t < 6 ? '30' : '18')); g.rect(x - 1, y - 2, 5, 7, '#FF4FD8' + (t < 6 ? '30' : '18')); }
      g.p(x, y, c); g.p(x + 2, y, c); g.rect(x, y + 1, 3, 1, c); g.p(x + 1, y + 2, c); if (on) g.p(x, y, '#FFE0F5');
    });
    eclat(g, 62, 26, f % 36 - 6, '#FFB8EE'); eclat(g, 8, 34, f % 36 - 24, '#FFB8EE');
  } },
  renardFleurs: { w: 76, h: 58, draw(g, f, n) { // les fleurs s'ouvrent et se ferment à tour de rôle, un papillon vient se poser sur le museau
    ombreSol(g, 42, 54, 32); poseBete(g, RENARD, n);
    for (let x = 9; x < 40; x++) { const y = 27 - Math.round(Math.sin((x - 9) / 30 * Math.PI) * 3.5); g.p(x, y, '#22A783'); g.p(x, y + 1, '#1F6A66'); if (x % 4 === 1) g.p(x, y - 1, '#4FE3B0'); }
    [[10, 27, '#FF8FE6'], [17, 24, '#FFF7FE'], [24, 23, '#FF4FD8'], [31, 24, '#C9A6E4'], [38, 27, '#FFB8EE']].forEach(([x, y, c], i) => {
      const o = Math.round(1.6 + Math.sin(f * Math.PI / 24 - i * 1.25) * 1.7), s = mixHex(c, '#7A2380', .35); // 0 bouton … 3 grande ouverte
      if (o < 1) { g.rect(x - 1, y - 1, 2, 3, s); g.p(x - 1, y - 1, c); return; }
      g.rect(x - 1, y - 1 - (o > 1), 3, 3 + 2 * (o > 1), c); g.rect(x - 1 - (o > 1), y - 1, 3 + 2 * (o > 1), 3, c);
      if (o > 2) { g.rect(x - 1, y - 3, 2, 1, c); g.rect(x - 3, y, 1, 2, c); g.rect(x + 3, y - 1, 1, 2, c); g.rect(x, y + 3, 2, 1, s); }
      g.p(x + 1, y + 1, s); g.rect(x, y, 1 + (o > 1), 1 + (o > 1), '#FFC46B');
    });
    const t = f % 120, k = t < 40 ? 1 - t / 40 : t < 84 ? 0 : (t - 84) / 36, dr = t < 60 ? 1 : -1; // arrive par la droite, se pose, repart par la gauche
    const px = Math.round(24 + k * (dr > 0 ? 50 : -30) + Math.sin(t * .5) * k * 3), py = Math.round(36 - k * 30 + Math.sin(t * .8) * k * 5), ouv = k ? t % 2 : t % 16 < 9;
    const A = '#4FE3FF', D = '#2C7AA8';
    grille(g, px - 3, py - 1, ouv ? ['AA...AA', 'AbAkAbA', '.AAkAA.', '.DA.AD.'] : ['..A.A..', '..AkA..', '..AkA..', '..D.D..'], { A, D, b: '#D9F7FF', k: '#2D1A62' });
  } },
  loutre: { w: 72, h: 66, draw(g, f, n) { // la bouée monte et descend sur l'eau, un reflet traverse les lunettes, la boisson fait des bulles
    const dy = Math.round(Math.sin(f * Math.PI / 16) * 1.2), e = n ? ['#2C5AA0', '#2C7AA8', '#4FE3FF'] : ['#4FE3FF', '#8FF0FF', '#FFF7FE'];
    for (let y = 42; y < 66; y++) for (let x = 0; x < 72; x++) { const d = ((x - 35.5) / 35.5) ** 2 + ((y - 54) / 11) ** 2; if (d <= 1) g.p(x, y, d > .88 ? e[1] : (x + Math.round(Math.sin(y * 1.3 + f * .15) * 4) + y * 7) % 19 < 4 && y % 3 === 0 ? e[2] : d < .62 && d > .56 + Math.sin(f * .2) * .03 ? e[1] : e[0]); }
    for (let x = 10; x < 63; x++) { const y = Math.round(55 + Math.sqrt(Math.max(0, 1 - ((x - 36) / 27) ** 2)) * 5); g.rect(x, y, 1, 2, '#2D1A6245'); }
    poseBete(g, LOUTRE_FOND, n, dy);
    for (let y = 35; y < 45; y++) for (let x = 19; x < 54; x++) if (((x - 36) / 17) ** 2 + ((y - 40) / 5) ** 2 < 1) g.p(x, y + dy, e[0]);
    grille(g, 52, 18 + dy, ['kkkkkkkkkkk', 'kPPPPPPPPPk', '.kPPPPPPPk.', '..kPPoPPk..', '...koook...', '....kok....', '.....k.....', '.....k.....', '.....k.....', '.....k.....', '.....k.....', '...kkkkk...'], n ? { k: '#C9A6E4' } : {});
    g.line(58, 19 + dy, 62, 9 + dy, '#FFF7FE'); g.line(62, 9 + dy, 66, 8 + dy, '#FF4F6D'); g.p(60, 14 + dy, '#FF4F6D'); g.p(59, 17 + dy, '#FF4F6D'); // la paille
    grille(g, 50, 14 + dy, ['.OOO.', 'OyyyO', 'OywyO', 'OyyyO', '.OOO.']);
    [[55, 0], [57, 7], [60, 13]].forEach(([x, o]) => { const t = (f + o) % 20; if (t < 5) g.p(x, 22 - t + dy, '#FFE0F5'); else if (t < 14) { const y = 16 - (t - 5) + dy; g.rect(x, y, t > 9 ? 2 : 1, t > 9 ? 2 : 1, n ? '#FFB8EE' : '#FF8FE6'); if (t > 9) g.p(x, y, '#FFF7FE'); } });
    poseBete(g, LOUTRE, n, dy);
    grille(g, 24, 14 + dy, ['PPPPPPPPPPPPPPPPPPPPPPPP', 'PKKKKKKKKKPPPPKKKKKKKKKP', 'PKKKKKKKKKP..PKKKKKKKKKP', '.PKKKKKKKP....PKKKKKKKP.', '..PPPPPPP......PPPPPPP..']);
    const t = f % 40 - 6; for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) [t * 1.6 - j + i].forEach(x => { x = Math.round(x); if (x > 1 && x < 22 && !(x > 9 && x < 14)) g.p(24 + x, 15 + j + dy, i ? '#FFB8EE' : '#FFF7FE'); });
    g.rect(27, 15 + dy, 2, 1, '#8E5BB5'); g.rect(39, 15 + dy, 2, 1, '#8E5BB5');
  } },
  ecureuil: { w: 68, h: 72, draw(g, f, n) { // des feuilles tombent ; l'une d'elles se pose un moment sur sa tête, un bout d'écharpe flotte
    ombreSol(g, 34, 67, 27); poseBete(g, ECUREUIL, n);
    const M = '#FF4FD8', S = '#A3205A', V = '#8E5BB5', W = '#5A2F86';
    for (let y = 37; y < 47; y++) for (let x = 9; x < 44; x++) { const d = ((x - 26) / (y < 42 ? 14.5 : 16)) ** 2 + ((y - 41.5) / 4.8) ** 2; if (d <= 1) { const b = (x + (y > 41 ? 3 : 0) + y) % 9 < 4; g.p(x, y, d > .8 || y === 42 ? S : b ? '#FFD99A' : y > 43 ? '#D93BB0' : M); } }
    for (let j = 0; j < 17; j++) { const dx = Math.round(Math.sin(f * .3 - j * .3) * j * .09 - j * .15); for (let i = 0; i < 7; i++) g.p(11 + i + dx, 45 + j, i % 6 === 0 ? S : j > 14 ? (i % 2 ? M : null) : j % 6 < 2 ? '#FFD99A' : i > 4 ? '#D93BB0' : M); }
    const feuille = (x, y, c, s, k) => grille(g, x, y, [['..a..', 'aaaaa', '.aba.', '..b..', '...b.'], ['.a.a.', '.aaa.', 'aabaa', '..b..', '.b...']][k], { a: c, b: s });
    [[58, 0, '#FFC46B', '#E8943A'], [4, 30, '#FF4F6D', '#A3205A'], [38, 47, '#E8943A', '#9C3F2E']].forEach(([x, o, c, s]) => { const t = (f + o) % 64; if (t < 60) feuille(x + Math.round(Math.sin(t * .2) * 4), t - 4, c, s, t >> 3 & 1); else feuille(x + Math.round(Math.sin(12) * 4), 62, c, s, 0); });
    const t = f % 96; // la feuille du dessus de la tête : tombe, reste posée, puis glisse
    if (t < 20) feuille(24 + Math.round(Math.sin((20 - t) * .3) * 6), t * .75 - 3, '#FFC46B', '#E8943A', t >> 2 & 1);
    else if (t < 72) feuille(24, 13 + (t === 20), '#FFC46B', '#E8943A', 0);
    else feuille(24 - (t - 72) * 1.1, 13 + (t - 72) ** 2 * .1, '#FFC46B', '#E8943A', t >> 2 & 1);
  } },
  chatCitrouille: { w: 66, h: 78, draw(g, f, n) { // la bougie vacille dans la citrouille, ses yeux brillent, une chauve-souris pend à son fil
    ombreSol(g, 33, 73, 31); poseBete(g, CITROUILLE, 0);
    const v = [3, 2, 3, 1, 2, 3, 2, 2, 3, 1, 3, 2][f % 12], c = ['', '#E8943A', '#FFC46B', '#FFD99A'][v];
    LANTERNE_FACE.forEach(([x, y]) => g.rect(x - 1, y - 1, 3, 3, '#9C3F2E'));
    if (n) g.halo(33, 62, 13 + v, '#FFC46B20');
    LANTERNE_FACE.forEach(([x, y]) => { const d = Math.hypot(x - 33 - (f % 5 === 0), (y - 70) * 1.2); g.p(x, y, d < 2 + v ? '#FFF7FE' : d < 9 + v * 2 ? '#FFD99A' : c); }); // plus clair près de la flamme
    poseBete(g, CHAT_CITROUILLE, n);
    const k = Math.max(0, Math.sin(f * Math.PI / 20)); // les yeux s'allument doucement
    [28, 38].forEach(x => { if (f % 56 > 53) { g.rect(x - 2, 33, 5, 5, n ? '#2D1A62' : '#201246'); g.rect(x - 2, 35, 5, 1, '#FFC46B'); } else if (n || k > .3) { g.rect(x - 3, 32, 7, 7, '#FFC46B' + (k > .7 ? '48' : '28')); g.rect(x - 4, 33, 9, 5, '#FFC46B' + (k > .7 ? '30' : '18')); grille(g, x - 2, 33, ['.OoO.', 'OwKKO', 'oKKKo', 'yKKoy', '.yyy.']); } });
    const by = 9 + Math.round(Math.sin(f * Math.PI / 20) * 4), a = f % 40 > 27 && f % 2, bx = 56; // la chauve-souris bat des ailes de temps en temps
    g.rect(bx, 0, 1, by, n ? '#C9A6E4' : '#8E5BB5');
    grille(g, bx - 8, by, a ? ['......K...K......', '......KKKKK......', '......KoKoK......', '.uuuuuKKKKKuuuuu.', 'uuuuuuKwKwKuuuuuu', 'u.u.u..KKK..u.u.u', '........K........'] : ['......K...K......', '......KKKKK......', 'uu...uKoKoKu...uu', 'uuuuuuKKKKKuuuuuu', '.uuuuuKwKwKuuuuu.', '..u.u.uKKKu.u.u..', '........K........'], n ? { K: '#4B1A72', u: '#8E5BB5' } : {});
  } },
  panda: { w: 76, h: 76, draw(g, f, n) { // une ampoule s'allume au-dessus de lui, les post-it se soulèvent chacun leur tour
    ombreSol(g, 38, 72, 36); poseBete(g, PANDA, n); poseBete(g, PANDA_TAS, n);
    ['#FFD99A', '#FFC46B', '#E8943A'].forEach((c, i) => g.line(61, 13 + i, 48, 20 + i, c)); g.rect(61, 12, 3, 4, '#FF8FE6'); g.rect(46, 21, 2, 2, '#FFE3D3'); g.p(45, 23, '#2D1A62'); g.p(46, 22, '#2D1A62'); // crayon sur l'oreille
    [[30, 20, '#FFC46B', '#E8943A', 0], [4, 51, '#FF8FE6', '#D93BB0', 14], [62, 48, '#8FF0FF', '#4FB8E0', 28], [46, 62, '#FFD99A', '#E8943A', 42], [16, 64, '#B8F5E0', '#22A783', 50]].forEach(([x, y, c, s, o]) => {
      const t = (f + o) % 56, l = t < 12 ? [1, 2, 3, 4, 3, 2, 3, 4, 3, 2, 1, 0][t] : 0; // l = de combien le bas se soulève
      g.rect(x, y, 9, 9 - l, c); g.rect(x, y, 9, 1, s); g.rect(x + 2, y + 2, 5, 1, '#2D1A6290'); if (l < 3) g.rect(x + 2, y + 4, 4, 1, '#2D1A6290');
      if (l) { g.rect(x + 1, y + 9 - l, 9, 1, mixHex(c, '#FFF7FE', .6)); g.rect(x + 1, y + 10 - l, 8, l, '#2D1A6240'); } else g.p(x + 8, y + 8, s);
    });
    const t = f % 56, on = t > 16 && t < 50 && t !== 18 && t !== 20, x = 38; // l'ampoule : elle hésite, puis reste allumée
    if (on) { g.halo(x, 6, 9, '#FFC46B38'); [[-9, 6], [9, 6], [-7, 0], [7, 0]].forEach(([dx, y]) => (t >> 2) % 2 && g.rect(x + dx - 1, y, 2, 1, n ? '#FFD99A' : '#E8943A')); }
    grille(g, x - 4, 0, ['..kkkkk..', '.kaaaaak.', 'kawaaaaak', 'kawaraaak', 'kaararaak', '.karaark.', '..karak..', '..kvvvk..', '..kvvvk..', '...kkk...'], { a: on ? '#FFD99A' : n ? '#4B1A72' : '#E7CFF5', r: on ? '#E8943A' : '#8E5BB5', k: n ? '#8E5BB5' : '#2D1A62' });
  } },
  petales: { w: 96, h: 48, fill: true, draw(g, f, n) { // pétales de cerisier qui tombent en tournoyant
    for (let i = 0; i < 9; i++) { const y = (f * .5 + i * 11) % 50 - 2, x = (i * 23 + 7) % 96 + Math.round(Math.sin(f * .2 + i) * 3);
      g.p(x, y, n ? '#FF8FE6' : '#FF4FD8'); if ((f + i) % 3) g.p(x + 1, y, n ? '#F4B5E8' : '#FFB8EE'); }
  } },
  fioleRonde: sorFiole(['...bbb...', '...k.k...', '...k.k...', '..k...k..', '.k.....k.', '.ksssssk.', '.klllllk.', '.kwllllk.', '..kkkkk..'], ['#FF8FE6', '#FF4FD8'], '#FFF7FE'),
  fioleLongue: sorFiole(['...bbb...', '...k.k...', '...k.k...', '..k...k..', '..k...k..', '..ksssk..', '..klllk..', '..kwllk..', '..klllk..', '..kkkkk..'], ['#4FE3FF', '#4FE3FF'], '#FFF7FE'),
  clocheTour: { w: 30, h: 19, draw(g, f, n) { // la cloche sonne 4 s à la fin d'une phase ; sinon elle bouge à peine
    const dt = Date.now() - phaseAt, a = dt < 4000 ? 6 * (1 - dt / 4000) * Math.sin(dt / 160) : 0;
    const C = n ? ['#74449B', '#C9A6E4', '#FFC46B'] : ['#FFC46B', '#FFD99A', '#E8943A'], w = [2, 3, 4, 4, 5, 5, 5, 6, 6, 7, 8, 9], sh = y => Math.round(a * y / 18);
    g.rect(14, 0, 2, 3, n ? '#8E5BB5' : '#FFD99A'); // clair le jour : le minuteur s'écrit par-dessus
    g.ell(15 - Math.round(a * 1.3), 16, 2, C[2]);
    w.forEach((r, j) => { const x = 15 - r + sh(j); g.rect(x, 3 + j, r * 2, 1, j > 9 ? C[2] : j === 6 ? (n ? '#8E5BB5' : C[2]) : C[0]); if (j < 10 && j !== 6) g.rect(x + 1, 3 + j, 2, 1, C[1]); });
  } },
  lanterneRonde: { w: 13, h: 22, draw(g, f, n) { // grosse lanterne de papier : elle se balance, la flamme vacille
    const s = Math.round(Math.sin(f * .12) * .9), glow = [1, 0, 1, 1, 0][(f >> 1) % 5];
    g.rect(6, 0, 1, 4, '#8E5BB5');
    for (let y = 0; y < 11; y++) { const r = [3, 4, 5, 6, 6, 6, 6, 6, 5, 4, 3][y];
      for (let x = 6 - r; x <= 6 + r; x++) { const e = Math.abs(x - 6) === r, rib = y % 2 === 0, mid = Math.abs(x - 6) < 3 + glow && y > 2 && y < 9;
        g.p(x + s * (y > 3), 5 + y, e ? (n ? '#FF4FD8' : '#C23FB0') : mid ? (n ? '#FFD99A' : rib ? '#FFB8EE' : '#FFD0F2') : rib ? '#FF4FD8' : '#FF8FE6'); } }
    g.rect(3, 4, 7, 1, '#FFC46B'); g.rect(3 + s, 16, 7, 1, '#FFC46B');
    g.rect(6 + s, 17, 1, 5, n ? '#FFD99A' : '#E8943A'); g.rect(5 + s, 20, 1, 2, '#FF4FD8'); g.rect(7 + s, 20, 1, 2, '#FF4FD8');
  } },
  dinosaures: { w: 96, h: 48, fill: true, draw(g, f, n) { // le diplodocus broute en haut de la fougère et baisse la tête vers son petit pendant les pauses, où celui-ci trottine ; un ptérosaure traverse toutes les 30 s et à chaque fin de phase ; la nuit, ils dorment, les plantes luisent et une vague de lumière les parcourt
    const tons = (px, x, y, c, d = 0) => { for (const [a, b, w, t] of px) g.rect(d ? x + d - a - w : x + a, y + b, w, 1, c[t]); };
    const tp = (Date.now() - phaseAt) / 8000, t = tp < 1 ? tp : Date.now() % 30000 / 8000; // l'événement : à chaque fin de phase, sinon toutes les 30 s
    for (let k = 0; k < 4; k++) { const a = (f * .012 + k / 4) % 1, r = 1 + Math.round(a * 2); g.halo(Math.round(58 + a * 9 + Math.sin(k * 2 + a * 5)), Math.round(9 - a * 9), r, n ? 'rgba(122, 35, 128, .55)' : 'rgba(255, 247, 254, .75)'); } // la fumée du volcan
    if (n) {
      for (let k = 0; k < 7; k++) if ((f + k * 7) % 22 < 10) g.p(hash2(k, 61) % 50, hash2(k, 62) % 13, '#FFF7FE'); // les étoiles scintillent
      g.halo(58, 10, 3, `rgba(255, 79, 216, ${f % 14 < 7 ? .3 : .4})`);
      if (t < 1) for (let k = 0; k < 8; k++) { const s = (t * 6 + k / 8) % 1; g.p(58 + (k - 3.5) * s * 2.6, 10 - Math.sin(s * Math.PI) * (4 + k % 3 * 2), s < .5 ? '#FFC46B' : '#FF4FD8'); } // il crache des étincelles
      const souffle = Math.sin(f * .16) > 0 ? 1 : 0; tons(DINO_DORT[souffle], 0, 0, ['#F4DDFB', '#C9A6E4', '#8E5BB5', '#5A2E8C', '#35206F']);
      g.p(11, 25, LINE); g.rect(12, 26, 2, 1, LINE); g.p(13, 28, '#FF4FD8'); for (const [x, y] of [[33, 29], [37, 28], [41, 30], [46, 33], [29, 26], [25, 21]]) g.p(x, y, '#FF4FD8');
      tons(DINO_BEBE.dort, 17, 31, ['#FFE3B0', '#FFC46B', '#E0905F', '#A0556B', '#A0556B']); g.p(18, 38, LINE); g.rect(19, 39, 2, 1, LINE); g.p(21, 40, '#FF8FE6'); g.rect(25, 41, 2, 1, '#FFE3B0'); // le petit blotti contre lui
      DINO_LUMIERES.forEach(([x, y, c], k) => { const vague = t < 1 && Math.abs(x - t * 110 + 8) < 12, r = vague ? 4 : (f + k * 6) % 26 < 13 ? 2 : 1; g.halo(x, y - 3, r, c + (vague ? '88' : '4D')); g.p(x, y - 3, vague ? '#FFF7FE' : c); });
      for (let k = 0; k < 7; k++) if ((f + k * 9) % 26 < 14) g.p(6 + hash2(k, 63) % 54 + Math.sin(f * .06 + k) * 3, 17 + hash2(k, 64) % 16 + Math.cos(f * .05 + k * 2) * 2, k % 2 ? '#4FE3B0' : '#4FE3FF'); // des spores lumineuses
      [0, 1].forEach(k => { const a = (f * .02 + k / 2) % 1; if (a < .9) { const x = Math.round(9 - a * 3 + Math.sin(a * 9)), y = Math.round(26 - a * 12); if (a < .4) g.rect(x, y, 2, 2, '#D9F7FF'); else { g.rect(x, y, 3, 1, '#D9F7FF'); g.p(x + 1, y + 1, '#D9F7FF'); g.rect(x, y + 2, 3, 1, '#D9F7FF'); } } }); // zzz
      return;
    }
    if (t < 1) { // le ptérosaure
      const x = Math.round(98 - t * 122), y = Math.round(5 + Math.sin(t * 9) * 3), s = PTERO[t * 8 % 1.6 > 1 ? 'plat' : ['haut', 'plat', 'bas', 'plat'][(f >> 1) % 4]];
      s.forEach((r, j) => [...r].forEach((c, i) => c !== '.' && g.p(x + i, y + j, { a: '#FF8FE6', A: '#C04BB5', c: '#7A2380', k: '#FFC46B', b: '#FFC46B', e: '#FFF7FE' }[c])));
    }
    const vers = Math.min(1, (Date.now() - phaseAt) / 1500), bas = onBreak() ? vers : 0; // il baisse le cou au début de la pause
    const P = DINO_POSES[Math.max(0, Math.min(8, Math.round(bas * 7 + (bas ? Math.sin(f * .07) * .7 : 1 + Math.sin(f * .06)))))], hx = Math.floor(P.hx), hy = Math.floor(P.hy);
    tons(P.px, 0, 0, ['#F4DDFB', '#D3A9EE', '#B27BDB', '#8E5BB5', '#7A4AA3']);
    for (const [x, y] of [[31, 22], [34, 21], [38, 21], [41, 23], [36, 23], [46, 28], [51, 29]]) g.p(x, y, '#FF4FD8'); // les taches du dos
    const cligne = f % 34 < 2; if (cligne) g.rect(hx - 1, hy, 2, 1, LINE); else { g.rect(hx - 1, hy - 1, 2, 2, LINE); g.p(hx - 1, hy - 1, '#FFF7FE'); }
    g.p(hx + 1, hy + 1, '#FF8FE6'); if ((f >> 2) % 3) g.rect(hx - 3, hy + 2, 2, 1, '#7A2380'); // la joue, il mâche
    if (!bas) { g.p(hx - 4, hy + ((f >> 2) % 2), '#22A783'); g.p(hx - 5, hy, '#4FE3B0'); }
    const bebe = ['#FFF7FE', '#FFD99A', '#FFC46B', '#E08A5A', '#C96F55'];
    for (const x of [26, 28, 36, 38]) g.p(x, 39, '#FFF7FE'); // les griffes
    let bx = 48, d = 0, s = 'pose', by = 31;
    if (onBreak()) { const u = f % 128 / 64; d = u < 1 ? 0 : 15; bx = Math.round(u < 1 ? 48 - u * 45 : 3 + (u - 1) * 45); s = f % 4 < 2 ? 'trotA' : 'trotB'; by -= f % 4 < 2 ? 1 : 0; }
    tons(DINO_BEBE[s], bx, by, bebe, d);
    const ex = d ? bx + d - 4 : bx + 2; if ((f + 12) % 30 > 1) { g.rect(ex, by + 2, 2, 2, LINE); g.p(ex, by + 2, '#FFF7FE'); } else g.rect(ex, by + 3, 2, 1, LINE);
    if (s === 'pose') { if (studying() && (f >> 3) % 4 < 2) { g.p(bx - 1, by + 4, '#4FE3B0'); g.p(bx - 2, by + 3 + (f >> 1) % 2, '#22A783'); } } // il mâchonne une fougère
    else if (f % 4 < 2) g.p(bx + (d ? 1 : 13), 42, '#FFF7FE'); // un peu de poussière
  } },
  cinePleinAir: { w: 96, h: 48, fill: true, draw(g, f, n) { // le film passe pendant le travail (quatre petites scènes) ; pendant les pauses, entracte : friandises qui dansent et vendeur de pop-corn ; une étoile filante la nuit ou des ballons le jour, toutes les 30 s et à chaque fin de phase
    const dessin = (s, x, y, map) => s.forEach((r, j) => [...r].forEach((c, i) => c !== '.' && map[c] && g.p(x + i, y + j, map[c])));
    const [X, Y, L, H] = CINE_ECRAN, C = k => CINE_TOILE[k][n ? 0 : 1], work = studying(), pause = onBreak();
    const R = (x, y, w, h, k) => { x = Math.round(x); y = Math.round(y); const a = Math.max(0, x), b = Math.max(0, y), c = Math.min(L, x + w), e = Math.min(H, y + h); if (c > a && e > b) g.rect(X + a, Y + b, c - a, e - b, C(k)); }; // un rectangle coupé aux bords de la toile
    const rond = (x, y, r, k) => { for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r + r * .6 - j * j)); R(x - w, y + j, 2 * w + 1, 1, k); } };
    const coeur = (x, y, k) => { R(x, y, 2, 2, k); R(x + 3, y, 2, 2, k); R(x, y + 1, 5, 1, k); R(x + 1, y + 2, 3, 1, k); R(x + 2, y + 3, 1, 1, k); };
    const scene = (i, q) => { // q : images depuis le début de la scène (64 en tout)
      if (i === 0) { // une fusée file vers la lune
        R(0, 0, L, H, 'sol'); for (let k = 0; k < 9; k++) R((hash2(k, 71) + 640 - q * (1 + k % 2)) % L, hash2(k, 72) % H, 1, 1, 'blanc');
        rond(31, 5, 4, 'amb'); R(29, 3, 2, 2, 'blanc'); R(32, 6, 2, 1, 'blanc');
        const x = 1 + q * .3, y = 11 - q * .06 + Math.sin(q * .3) * .7; R(x - 3 - q % 3, y + 1, 4 + q % 3, 1, 'amb'); R(x, y, 7, 3, 'blanc'); R(x + 7, y + 1, 2, 1, 'ros'); R(x, y - 1, 2, 5, 'ros'); R(x + 4, y + 1, 1, 1, 'cyan');
      } else if (i === 1) { // un voilier et une baleine au couchant
        R(0, 0, L, 12, 'ros2'); R(0, 6, L, 6, 'ros'); rond(26, 10, 4, 'amb'); R(0, 12, L, 7, 'bleu');
        const x = 30 - q * .3, b = Math.round(Math.sin(q * .25)); R(x + 4, 2 + b, 1, 9, 'enc'); R(x + 5, 3 + b, 2, 7, 'blanc'); R(x + 7, 6 + b, 2, 4, 'blanc'); R(x + 1, 5 + b, 3, 5, 'blanc'); R(x, 11 + b, 10, 1, 'enc'); R(x + 1, 12 + b, 8, 1, 'enc');
        for (let k = 0; k < 7; k++) R((k * 7 + (q >> 1)) % (L + 4) - 2, 13 + k % 3 * 2, 3, 1, 'cyan');
        if (q > 30 && q < 56) { const s = Math.sin((q - 30) / 26 * Math.PI) * 4; R(29, 16 - s, 6, 5, 'enc'); R(28, 17 - s, 8, 4, 'enc'); R(30, 17 - s, 1, 1, 'blanc'); if (s > 2.5) { R(31, 14 - s, 1, 2, 'blanc'); R(30 + q % 2 * 2, 13 - s, 1, 1, 'blanc'); } }
      } else if (i === 2) { // deux chats se rejoignent sur un toit
        R(0, 0, L, H, 'ciel'); rond(19, 7, 6, 'amb'); R(0, 14, L, 5, 'viol'); for (let k = 0; k < 10; k++) R(k * 4 + 1, 15 + k % 2 * 2, 2, 1, 'enc');
        const a = Math.min(10, q * .34), pas = q < 30 ? (q >> 1) % 2 : 0;
        for (const [x, d, k] of [[a, 1, 'mauve'], [L - 6 - a, -1, 'ros']]) { R(x, 9, 6, 3, k); R(d > 0 ? x + 4 : x - 1, 6, 4, 4, k); R(d > 0 ? x + 4 : x - 1, 5, 1, 1, k); R(d > 0 ? x + 7 : x + 2, 5, 1, 1, k); R(x + pas, 12, 1, 2, k); R(x + 5 - pas, 12, 1, 2, k); R(d > 0 ? x - 1 : x + 6, 6 + (q >> 2) % 2, 1, 4, k); }
        if (q > 32) coeur(17, Math.max(-5, 3 - (q - 32) * .12), 'ros');
      } else { // une auto rétro file entre les collines
        R(0, 0, L, H, 'cyan'); rond(8, 5, 2, 'amb'); for (let k = 0; k < 4; k++) rond((k * 14 + 560 - (q >> 1)) % 56 - 8, 14, 6, 'vert'); R(0, 14, L, 5, 'enc'); for (let k = 0; k < 6; k++) R((k * 8 + 480 - q * 2) % 48 - 4, 16, 4, 1, 'amb');
        const x = 13 + Math.sin(q * .1) * 4, b = q % 6 < 3 ? 0 : 1; R(x + 3, 6 + b, 6, 3, 'blanc'); R(x + 5, 6 + b, 1, 3, 'ros2'); R(x, 9 + b, 13, 3, 'ros'); R(x + 11, 10 + b, 2, 1, 'amb'); R(x + 1, 12, 3, 2, 'viol'); R(x + 9, 12, 3, 2, 'viol');
      }
    };
    if (work) { const q = f % 72, i = Math.floor(f / 72) % 4; // une scène de 8 s, puis l'amorce : un rond et son aiguille
      if (q < 64) scene(i, q); else { R(0, 0, L, H, 'viol'); rond(19, 9, 7, 'blanc'); rond(19, 9, 5, 'viol'); const a = (q - 64) / 8 * 6.28; for (let k = 0; k < 6; k++) R(19 + Math.sin(a) * k, 9 - Math.cos(a) * k, 1, 1, 'amb'); }
    } else if (pause) { // l'entracte : un cornet de pop-corn, une boisson et une glace dansent
      R(0, 0, L, H, 'viol'); for (let k = 0; k < 10; k++) R(k * 4 + (f >> 2) % 2 * 2, 0, 2, 1, 'amb'), R(k * 4 + (f >> 2) % 2 * 2, H - 1, 2, 1, 'amb');
      const h = k => (f >> 1) % 6 === k * 2 ? -1 : 0, p = h(0), b = h(1), c = h(2);
      R(4, 5 + p, 7, 3, 'blanc'); R(5, 4 + p, 2, 1, 'amb'); R(8, 4 + p, 2, 1, 'blanc'); R(6, 6 + p, 1, 1, 'amb'); R(9, 6 + p, 1, 1, 'amb'); for (let k = 0; k < 7; k++) R(4 + k, 8 + p, 1, k % 6 ? 8 : 6, k % 2 ? 'blanc' : 'ros');
      R(17, 6 + b, 7, 1, 'blanc'); R(21, 2 + b, 1, 4, 'ros'); R(22, 2 + b, 2, 1, 'ros'); R(17, 7 + b, 7, 4, 'cyan'); R(18, 11 + b, 5, 5, 'cyan'); R(18, 10 + b, 5, 2, 'blanc');
      rond(31, 5 + c, 3, 'ros'); R(29, 3 + c, 2, 1, 'blanc'); R(28, 8 + c, 7, 2, 'amb'); R(29, 10 + c, 5, 2, 'amb'); R(30, 12 + c, 3, 2, 'amb'); R(31, 14 + c, 1, 2, 'amb');
      for (const [x, y] of [[5, 11 + p], [18, 8 + b], [29, 8 + c]]) { R(x, y, 1, 1, 'enc'); R(x + 4, y, 1, 1, 'enc'); }
    } else if (n) scene(2, 40); // à l'arrêt : une image fixe
    if (n) {
      for (let k = 0; k < 9; k++) if ((f + k * 7) % 22 < 10) g.p(hash2(k, 73) % 96, hash2(k, 74) % 6, '#FFF7FE'); // les étoiles scintillent
      const v = work ? .16 + (f * 7 % 5) * .012 : .13; // le faisceau, du projecteur à la toile
      for (let x = X + L + 1; x < 66; x++) { const u = (65 - x) / (65 - X - L), a = Math.round(28 + (Y - 28) * u), b = Math.round(29 + (Y + H - 29) * u); g.rect(x, a, 1, b - a + 1, `rgba(217, 247, 255, ${v})`); if (work && (x * 5 + f) % 11 === 0) g.p(x, a + hash2(x, f >> 2) % (b - a + 1), '#D9F7FF'); }
      g.halo(66, 28, 2, 'rgba(255, 247, 254, .6)');
    }
    CINE_GUIRLANDE.forEach(([x, y], k) => { const c = ['#FFC46B', '#FF4FD8', '#4FE3FF'][k % 3]; if (n && (f + k * 5) % 20 < 16) g.halo(x, y + 1, 2, c + '55'); g.p(x, y + 1, c); }); // la guirlande
    const cat = n ? '#150B31' : '#7A2380', tour = (f >> 3) % 7; // le public : des oreilles aux lunettes arrière, deux amis sur le plaid
    for (const [ax, k] of [[0, 0], [42, 1], [80, 2]]) for (const [dx, j] of [[4, 0], [9, 1]]) { const y = 33 + (tour === k * 2 + j ? 1 : 0); g.rect(ax + dx, y, 3, 34 - y + 1, cat); g.p(ax + dx, y - 1, cat); g.p(ax + dx + 2, y - 1, cat); }
    const penche = tour === 3 ? 1 : 0;
    dessin(CINE_PUBLIC.chat, 20 + penche, 32, n ? { p: '#C9743F', P: '#8A4560' } : { p: '#FFC46B', P: '#E08A5A' });
    dessin(CINE_PUBLIC.lapin, 31 - penche, 30, n ? { p: '#C9A6E4', w: '#FFF7FE' } : { p: '#D3B4EC', w: '#FFFFFF' });
    const tp = (Date.now() - phaseAt) / 9000, t = tp < 1 ? tp : Date.now() % 30000 / 9000; // l'événement : à chaque fin de phase, sinon toutes les 30 s
    if (t < 1 && n) { const s = t * 9 % 4.5 / 1.6; if (s < 1) for (let k = 0; k < 12; k++) { const x = 76 - s * 86 + k * 1.6, y = s * 5 - k * .12; g.p(x, y, k < 2 ? '#FFF7FE' : k < 6 ? '#BFF6FF' : '#8E5BB5'); if (!k) { g.p(x - 1, y, '#FFF7FE'); g.p(x, y - 1, '#4FE3FF'); g.p(x, y + 1, '#4FE3FF'); } } } // l'étoile filante, deux fois
    else if (t < 1) [[4, 0, '#FF4FD8'], [15, .14, '#FFC46B'], [27, .05, '#4FE3FF'], [39, .2, '#FF8FE6'], [52, .1, '#8E5BB5']].forEach(([x0, d, c], k) => { // les ballons
      const x = Math.round(x0 + Math.sin(f * .1 + k * 2) * 2), y = Math.round(46 - (t - d) / .8 * 62); if (t < d) return;
      g.rect(x + 1, y, 3, 6, c); g.rect(x, y + 1, 5, 4, c); g.p(x + 1, y + 1, '#FFF7FE'); g.p(x + 2, y + 6, c); for (let j = 0; j < 5; j++) g.p(x + 2 + ((j + (f >> 2)) % 4 === 0 ? 1 : 0), y + 7 + j, '#8E5BB5');
    });
    if (pause) { const x = Math.round(70 - f * .4 % 90), m = { t: '#FF4FD8', w: '#FFF7FE', h: '#FFD9C0', e: LINE, r: '#FF4FD8', p: n ? '#8E5BB5' : '#4B1A72', b: '#FF4FD8', m: '#FFD99A', k: n ? '#4FE3FF' : '#7A2380' }; // le vendeur de pop-corn
      dessin(POPCORN_VENDEUR[(f >> 1) % 2 ? 'a' : 'b'], x, 31, m); for (let k = 0; k < 2; k++) { const s = (f + k * 5) % 10 / 10; g.p(x + 1 + k * 2, 35 - Math.sin(s * Math.PI) * 4, '#FFF7FE'); } }
  } },
  champignons: { w: 96, h: 48, fill: true, draw(g, f, n) { // des spores qui flottent, la cheminée fume pendant le travail, le lutin sort pendant les pauses, un escargot traverse
    for (let k = 0; k < 14; k++) { const v = (f * (.1 + k % 3 * .05) + k * 13) % 44, x = Math.round(hash2(k, 7) % 96 + Math.sin(f * .06 + k) * 3), y = Math.round(42 - v); if (n) g.halo(x, y, 2, 'rgba(79, 227, 255, .22)'); if ((f + k * 5) % 20 < 16) g.p(x, y, n ? ['#8FF0FF', '#FF8FE6', '#FFD99A'][k % 3] : ['#FFFFFF', '#FF8FE6', '#FFC46B'][k % 3]); }
    if (n) { g.halo(23, 23, 5, 'rgba(255, 196, 107, .35)'); for (const [c, t, w, h] of CHAMPIS) if (c !== 20) g.halo(c, t + h, w * .8, 'rgba(79, 227, 255, .10)'); }
    if (studying()) for (let i = 0; i < 4; i++) { const a = (f * .2 + i * 3) % 12; g.rect(Math.round(31 + a * .5 + Math.sin(a) * .8), Math.round(6 - a * .8), a < 7 ? 2 : 1, a < 7 ? 2 : 1, n ? '#8E6BC0' : '#FFFFFF'); }
    if (onBreak()) { const s = (f >> 2) % 4 === 1 ? 1 : 0; vuePx(g, LUTIN, 27, 35 - s, { m: '#FF4FD8', s: '#F2A98C', c: '#4FE3FF', w: '#FFFFFF', k: '#2D1A62' }); }
    const t = vueEvent(16000);
    if (t < 1) { const x = Math.round(-9 + t * 105); vuePx(g, ESCARGOT[(f >> 2) % 2 ? 'a' : 'b'], x, 38, { c: '#FFC46B', C: '#E8803A', k: n ? '#D9BDEE' : '#7A2380', b: n ? '#D9BDEE' : '#FFE3C9' }); for (let i = 1; i < 12; i += 2) if (x - i > 0) g.p(x - i, 44, n ? '#4FE3FF' : '#FFFFFF'); }
  } },
  dragon: { w: 96, h: 48, fill: true, draw(g, f, n) { // drapeaux au vent ; le dragon dort sur la colline pendant le travail, ouvre un œil pendant les pauses, et fait un tour en crachant du feu toutes les 30 s et à chaque fin de phase
    TOURS.forEach(([x, y, w], i) => { const m = Math.round(x + (w - 1) / 2), t = y - w - 1; g.rect(m, t - 5, 1, 5, n ? '#D9BDEE' : '#7A2380'); for (let k = 1; k < 6; k++) { const o = Math.round(Math.sin(f * .35 - k * .8 + i) * .6); g.rect(m + k, t - 5 + o, 1, k < 5 ? 3 : 1, ['#FFC46B', '#FF4FD8', '#4FE3FF'][i]); } });
    if (n) { for (let k = 0; k < 6; k++) if ((f + k * 6) % 24 < 11) g.p(46 + hash2(k, 21) % 48, hash2(k, 22) % 11, '#FFF7FE'); TOURS.forEach(([x, y, w]) => g.halo(x + (w - 1) / 2, y + 4, 4, 'rgba(255, 196, 107, .22)')); }
    else for (let k = 0; k < 2; k++) { const x = Math.round((f * .12 + k * 60) % 120) - 16, y = 5 + k * 8; g.rect(x + 2, y, 7, 1, '#FFFFFF'); g.rect(x, y + 1, 13, 2, '#FFFFFF'); }
    const P = { v: '#A45FE8', l: '#FFD99A', a: '#FF8FE6', A: '#FF4FD8', k: '#FFC46B', w: '#FFFFFF', x: '#2D1A62' }, t = vueEvent(11000);
    if (t < 1) {
      const x = Math.round(98 - t * 125), y = Math.round(13 + Math.sin(t * 9) * 5), feu = t > .22 && t < .5;
      vuePx(g, DRAGON[(f >> 1) % 4 < 2 ? 'haut' : 'bas'], x, y, P); g.p(x + 1, y + 4, '#2D1A62');
      if (feu) { if (n) g.halo(x - 5, y + 5, 7, 'rgba(255, 163, 71, .35)'); for (let i = 0; i < 13; i++) { const s = i * .33, j = Math.round(Math.sin(f * 1.3 + i * 2) * s * .5); g.rect(x - 1 - i, Math.round(y + 5 - s / 2) + j, 1, Math.max(1, Math.round(s)), i < 4 ? '#FFE08A' : i < 8 ? '#FFC46B' : (f + i) % 2 ? '#FF4FD8' : '#FFA347'); } }
    } else {
      const s = (f >> 3) % 2; vuePx(g, DRAGON_DORT, 62, 33, P); if (s) g.rect(70, 33, 6, 1, P.v);
      if (onBreak()) { g.p(63, 38, '#FFFFFF'); g.p(64, 38, '#2D1A62'); }
      else for (let i = 0; i < 2; i++) { const a = (f * .15 + i * 5) % 10; g.rect(Math.round(61 - a * .4), Math.round(35 - a), a < 5 ? 2 : 1, a < 5 ? 2 : 1, n ? '#8E6BC0' : '#FFFFFF'); } // il ronfle
    }
  } },
  orbite: { w: 96, h: 48, fill: true, draw(g, f, n) { // la Terre défile, la station étend ses panneaux ; un astronaute sort pendant les pauses ; une navette passe toutes les 30 s et à chaque fin de phase
    const o = f * .22;
    for (let x = 0; x < 96; x++) { const h = Math.ceil(terreHaut(x)); for (let y = h; y < 48; y++) {
      const X = Math.floor(x + o), Y = y - h, t = terreCol(X, Y), nu = Math.sin(X * .17 + Y * .9 + 3) + Math.sin(X * .07 - Y * .4) > 1.25;
      g.p(x, y, nu ? (n ? '#5B3A93' : '#FFFFFF') : t ? (n ? (hash2(X, Y) % 7 === 0 ? '#FFC46B' : '#241050') : Y < 3 ? '#8BEBC4' : '#4FCB9C') : n ? (Y < 2 ? '#2D3F8F' : '#1B1550') : Y < 2 ? '#8FF0FF' : Y < 6 ? '#4FC8F0' : '#3FA8E0');
    } }
    const b = Math.round(Math.sin(f * .05)), X = 10, Y = 15 + b; // la station
    for (const px of [X - 5, X + 21]) for (const py of [Y - 9, Y + 6]) for (let i = 0; i < 9; i++) for (let j = 0; j < 8; j++) g.p(px + i, py + j, !i || i === 8 || !j || j === 7 ? '#FFC46B' : i === 4 || j === 4 ? '#7A2380' : (i + j + (f >> 3)) % 11 === 0 ? '#FFFFFF' : n ? '#2D7FB5' : '#4FA8F0');
    g.rect(X - 1, Y - 3, 1, 11, '#D9BDEE'); g.rect(X + 25, Y - 3, 1, 11, '#D9BDEE'); g.rect(X - 2, Y + 2, 29, 1, '#A277C8');
    g.rect(X + 2, Y, 21, 5, '#F5E6FD'); g.rect(X + 2, Y + 4, 21, 1, '#B690D6'); g.rect(X + 2, Y, 21, 1, '#FFFFFF'); g.rect(X + 9, Y - 3, 7, 11, '#E7CFF5'); g.rect(X + 9, Y - 3, 2, 11, '#FFFFFF'); g.rect(X + 15, Y - 3, 1, 11, '#A277C8');
    for (const wx of [4, 7, 18, 21]) g.p(X + wx, Y + 2, studying() || n ? '#FFC46B' : '#4B1A72'); g.rect(X + 11, Y + 1, 3, 2, studying() || n ? '#FFD99A' : '#4FE3FF');
    if (f % 16 < 4) { g.p(X + 12, Y - 4, '#FF4FD8'); g.halo(X + 12, Y - 4, 2, 'rgba(255, 79, 216, .5)'); }
    if (onBreak()) { const ax = Math.round(57 + Math.sin(f * .04) * 5), ay = Math.round(12 + Math.cos(f * .05) * 4); // l'astronaute au bout de son filin
      for (let i = 0; i <= 24; i++) { const t = i / 24; g.p(Math.round(X + 23 + (ax - X - 23) * t), Math.round(Y + 2 + (ay + 5 - Y - 2) * t + Math.sin(t * Math.PI) * 5), '#D9BDEE'); }
      vuePx(g, ASTRO, ax, ay, { w: '#FFFFFF', C: '#BFF6FF', c: '#4FE3FF', m: '#FF4FD8' }); }
    const t = vueEvent(9000);
    if (t < 1) { const x = Math.round(-14 + t * 124), y = Math.round(30 - Math.sin(t * Math.PI) * 8); for (let i = 1; i < 12; i++) g.p(x - i, y + 2 + (i > 6 && (f + i) % 2 ? 1 : 0), i < 4 ? '#FFFFFF' : i < 7 ? '#FFC46B' : '#FF4FD8'); vuePx(g, ['mm..........', 'mwwwwwwwww..', 'wwwwwwwwcccw', '.aaaaaaaaaa.', '..mmmm......'], x, y, { m: '#FF4FD8', w: '#FFFFFF', c: '#2D1A62', a: '#C9A6E4' }); }
  } },
  lune: { w: 288, h: 144, fill: true, draw(g, f, n) { // la Terre tourne derrière deux amis assis, tout en petits caractères ; toutes les 30 s et à chaque fin de phase, l'un se dissout en poussière dorée puis revient
    const { px, car, pose } = toile(n ? [13, 6, 32] : [30, 16, 66]);
    for (let y = 0; y < 36; y++) for (let x = 0; x < 72; x++) {
      const h = hash2(x, y), v = hash2(x + (f + h % 40) / 40 | 0, y + 99), X = (x + .5 - 36) / 16, Y = (y + .5 - 12.5) / 16, q = X * X + Y * Y; // v : chaque caractère change toutes les 5 s, pas tous ensemble
      const sol = 29 + (Math.abs(x - 36) > 24 ? 1 : 0);
      if (n && y > 20 && y < sol) for (let j = 0; j < 16; j++) px(x * 4 + j % 4, y * 4 + (j >> 2), [122, 35, 128], (y - 20) * .045); // lueur violette à l'horizon
      if (y >= sol) { // le sol gris de la Lune et ses cratères
        const cr = [[9, 32.5, 6], [60, 31.8, 5], [27, 35.4, 7], [46, 33.2, 3.5]].map(([a, b, R]) => Math.hypot(x + .5 - a, (y + .5 - b) * 2.6) / R).find(k => k < 1.15);
        const l = y === sol ? .95 : (cr < .85 ? .2 : cr ? .85 : .62 - (y - sol) * .05 + h % 5 * .04) - Math.max(0, Math.abs(x - 36) - 18) * .009;
        car(x * 4, y * 4, n ? [190, 160, 225] : [226, 212, 240], l, h, .5);
      } else if (q < 1) {
        const z = Math.sqrt(1 - q), a = Math.atan2(X, z) * 3.2 + f * .008, b = Math.asin(Y) * 3.2;
        const terre = Math.sin(a * 1.7 + b * .6) + Math.sin(a * .8 - b * 1.7 + 1) + Math.sin(a * 3.1 + b * 2.3) * .45, nu = Math.sin(a * .9 + b * 3.4 + Math.sin(a * 1.6) * 1.3) + Math.sin(a * 2.3 - b * 1.9 + 2) * .55 + v % 9 * .03; // continents, puis nuages étirés
        const lum = Math.max(.1, Math.min(1, .16 + X * .25 + Y * .72 + z * .45)) * (n ? .9 : 1); // éclairée par le bas, le haut se perd dans la nuit
        const c = q > .9 ? [120, 235, 255] : nu > .85 ? [255, 247, 254] : terre > .35 ? (lum < .42 && n ? [255, 170, 90] : [236, 176, 130]) : n ? [92, 92, 214] : [96, 150, 240];
        car(x * 4, y * 4, c, q > .9 ? .3 + lum * .6 : nu > .85 ? lum : lum * .78, v, .55);
      } else if (q < 1.2) car(x * 4, y * 4, n ? [79, 227, 255] : [143, 200, 255], (1.2 - q) * (Y > 0 ? 1.5 : .7), v, .7); // l'atmosphère
      else if (h % 19 === 0 && !(n && y > 20)) car(x * 4, y * 4, [[255, 255, 255], [191, 246, 255], [255, 143, 230]][h % 3], (f + h) % 50 < 6 ? .55 : .22, v, 0);
    }
    const t = PXA.still ? 1 : Math.min(1, vueEvent(15000)), k = t < .7 ? t / .7 : (1 - t) / .3; // k : 0 = assis, 1 = parti ; il revient plus vite
    LUNE_AMIS.forEach(([rows, x0], a) => rows.forEach((r, j) => [...r].forEach((ch, i) => {
      if (ch === '.') return;
      const h = hash2(i + a * 50, j), u = a ? 0 : (k - j * .012 - h % 100 * .0012) / .55, c = LUNE_PAL[ch], X = x0 + i * 2, Y = 80 + j * 2;
      if (u <= 0) return [0, 1, 2, 3].forEach(m => px(X + m % 2, Y + (m >> 1), c));
      if (u >= 1 || (f + h) % 9 < u * 4) return; // un grain : il monte vers la Terre en tournoyant et s'éteint
      const gx = Math.round(X + Math.sin(u * 5 + h % 7) * u * 9 + (h % 41 - 20) * u * .8 + u * 14), gy = Math.round(Y - u * u * (45 + h % 50)), b = LUNE_CAR[u < .5 ? 4 : 2][h % 3];
      for (let m = 0; m < 9; m++) if (b >> m & 1) px(gx + m % 3, gy + (m / 3 | 0), u < .3 ? [255, 233, 168] : [255, 196, 107], 1 - u * .6);
    })));
    pose(g);
  } },
  neons: { w: 288, h: 144, fill: true, draw(g, f, n) { // six scènes de 10 s ; chacune se défait en caractères pour laisser place à la suivante
    const ms = PXA.still ? 25000 : Date.now() % 60000, i = Math.floor(ms / 10000), t = ms % 10000 / 10000, p = (t - .85) / .15;
    const scene = (k, u) => { const A = toile(n ? [13, 6, 32] : [38, 20, 80]); NEONS[k](A, u, f, n); return A; };
    const A = scene(i, t); if (p <= 0) return A.pose(g);
    const B = scene((i + 1) % 6, 0);
    for (let y = 0; y < 36; y++) for (let x = 0; x < 72; x++) { const h = hash2(x, y), e = p * 1.3 - .15 - (h % 100 * .007 + x / 72 * .3); // de gauche à droite, un peu au hasard
      if (e > 0) for (let k = 0; k < 4; k++) { const o = ((y * 4 + k) * 288 + x * 4) * 4; A.d.set(B.d.subarray(o, o + 16), o); }
      if (Math.abs(e) < .1) A.car(x * 4, y * 4, [[255, 196, 107], [255, 79, 216], [79, 227, 255]][h % 3], .9 - Math.abs(e) * 5, h + f, .3); }
    A.pose(g);
  } },
  nuitNeon: { w: 288, h: 144, fill: true, draw: (g, f, n) => nuitFilm(g, f, n) },
  ruelleNeon: { w: 288, h: 195, fill: true, draw(g, f, n) { // chambre Ruelle néon : les deux côtés et la rue bougent ; le milieu est transparent, pour laisser voir la fenêtre
    const A = ruelle(f, n); for (let y = 0; y < 144; y++) for (let x = 60; x < 228; x++) A.d[(y * 288 + x) * 4 + 3] = 0; A.pose(g);
  } },
  nuitNeonDevant: { w: 288, h: 144, fill: true, draw: (g, f, n) => nuitFilm(g, f, n, true) },
  noel: { w: 96, h: 48, fill: true, draw(g, f, n) { // il neige, le sapin clignote, les cheminées fument pendant le travail, des enfants autour du sapin pendant les pauses ; le traîneau traverse le ciel
    for (let y = 13; y < 37; y += 4) { const k = Math.floor(sapinDemi(y)) - 1; for (let i = -k; i <= k; i += 3) { const j = i + (y >> 2) % 2; if (Math.abs(j) > k) continue; const c = ['#FF4FD8', '#FFC46B', '#4FE3FF', '#FF8FE6'][(j + y + 100) & 3], on = ((f >> 2) + j + y) % 5; g.p(32 + j, y + (Math.abs(j) > k / 2 ? 0 : 1), on ? c : '#FFFFFF'); if (n && !on) g.halo(32 + j, y, 2, 'rgba(255, 196, 107, .4)'); } }
    if (n) { g.halo(32, 7, 6, 'rgba(255, 217, 154, .35)'); NOEL_MAISONS.forEach(([x, y, w]) => [x + 3, x + w - 4].forEach(a => g.halo(a, y + 4, 4, 'rgba(255, 196, 107, .22)'))); }
    if (studying()) NOEL_MAISONS.forEach(([x, y, w], k) => { for (let i = 0; i < 3; i++) { const a = (f * .2 + i * 4 + k * 2) % 12; g.rect(Math.round(x + w - 3 + a * .35), Math.round(y - 9 - a), a < 6 ? 2 : 1, a < 6 ? 2 : 1, n ? '#7A5FB0' : '#FFFFFF'); } });
    if (onBreak()) [[21, '#FF4FD8', '#4FE3FF'], [40, '#FFC46B', '#7A2380'], [45, '#4FE3FF', '#FF4FD8']].forEach(([x, m, c], i) => vuePx(g, ['.w.', 'mmm', 'sss', 'ccc', 'ccc', 'k.k'], x, 38 - ((f + i * 3) % 8 < 4 ? 1 : 0), { w: '#FFFFFF', m, s: '#F2A98C', c, k: '#2D1A62' }));
    const t = vueEvent(10000);
    if (t < 1) { const x = Math.round(98 - t * 136), y = Math.round(4 + Math.sin(t * 7) * 3); vuePx(g, TRAINEAU, x, y, { b: n ? '#D9A07A' : '#A8603F', r: '#FF4FD8', l: '#FFC46B', m: '#FF4F6D', w: '#FFFFFF', s: '#F2A98C', o: '#4FE3B0', y: '#FFC46B' }); g.p(x, y + 3, '#FF4F6D'); if (n) g.halo(x, y + 3, 3, 'rgba(255, 79, 109, .6)');
      for (let i = 0; i < 14; i++) if ((f + i * 3) % 7 < 4) g.p(x + 35 + i * 2, y + 6 + Math.round(Math.sin(i + f * .2) * 2), ['#FFD99A', '#FFFFFF', '#FF8FE6'][i % 3]); }
    for (let k = 0; k < 26; k++) { const v = .22 + k % 3 * .12; g.p(Math.round(hash2(k, 31) % 96 + Math.sin(f * .05 + k) * 2), Math.round((f * v + hash2(k, 32)) % 48), n ? '#E7CFF5' : '#FFFFFF'); }
  } },
  cirque: { w: 96, h: 48, fill: true, draw(g, f, n) { // fanions et ampoules ; musique pendant le travail ; jongleur et éléphant pendant les pauses ; l'homme-canon s'envole
    for (const [x, y, c] of [[27, 7, '#4FE3FF'], [77, 17, '#FFC46B']]) { g.rect(x, y - 6, 1, 6, n ? '#D9BDEE' : '#7A2380'); for (let k = 1; k < 7; k++) g.rect(x + k, y - 6 + Math.round(Math.sin(f * .35 - k * .8) * .6), 1, k < 5 ? 3 : 1, c); }
    for (let x = 49; x < 66; x += 2) { const y = 21 + Math.round(4 * Math.sin((x - 49) / 16 * Math.PI)), on = (x / 2 + (f >> 2)) % 3; g.p(x, y, on ? ['#FF4FD8', '#FFC46B', '#4FE3FF'][(x >> 1) % 3] : '#FFFFFF'); if (n && !(x % 4)) g.halo(x, y, 2, 'rgba(255, 196, 107, .3)'); }
    if (n) { g.halo(27, 33, 8, 'rgba(255, 196, 107, .25)'); g.halo(57, 33, 5, 'rgba(255, 196, 107, .3)'); }
    if (studying()) for (let i = 0; i < 3; i++) { const a = (f * .22 + i * 5) % 15, x = Math.round(30 + a * .9 + Math.sin(a) * 1.5), y = Math.round(31 - a); if (y > 21) continue; g.rect(x + 1, y - 3, 1, 4, n ? '#FF8FE6' : '#7A2380'); g.p(x, y, n ? '#FF8FE6' : '#7A2380'); g.p(x + 2, y - 3, n ? '#FF8FE6' : '#7A2380'); }
    if (onBreak()) {
      vuePx(g, JONGLEUR, 40, 37, { m: '#4FE3FF', s: '#F2A98C', c: '#FFC46B', w: '#FF4FD8', k: '#2D1A62' });
      for (let i = 0; i < 4; i++) { const a = f * .28 + i * Math.PI / 2; g.p(Math.round(41 + Math.cos(a) * 4), Math.round(32 + Math.sin(a) * 3.4), ['#FF4FD8', '#4FE3FF', '#FFC46B', '#4FE3B0'][i]); }
      const b = Math.round(Math.sin(f * .18) * 2); for (let y = -4; y < 4; y++) { const l = Math.round(Math.sqrt(16 - (y + .5) ** 2)); for (let x = -l; x < l; x++) g.p(76 + b + x, 42 + y, (x + b * 2 + 20) % 4 < 2 ? '#FF4FD8' : '#FFFFFF'); }
      vuePx(g, ELEPHANT, 71 + b, 31, { g: n ? '#A98BD0' : '#C4B4EA', G: '#FF8FE6', k: '#7A5FB0' }); g.p(73 + b, 33, '#2D1A62');
    }
    const t = vueEvent(6000); // l'homme-canon
    if (t < 1) { const x = Math.round(4 + t * 98), y = Math.round(34 - Math.sin(t * Math.PI) * 31); if (t < .15) { g.halo(5, 34, 6, 'rgba(255, 255, 255, .8)'); } for (let i = 1; i < 9; i++) { const u = t - i * .012; if (u > 0 && (i + f) % 3) g.p(Math.round(4 + u * 98), Math.round(35 - Math.sin(u * Math.PI) * 31), i < 4 ? '#FFC46B' : '#FFFFFF'); } g.rect(x, y, 3, 2, '#4FE3FF'); g.rect(x + 3, y - 1, 2, 2, '#F2A98C'); g.rect(x + 3, y - 2, 2, 1, '#FF4FD8'); g.p(x - 1, y + 1, '#2D1A62'); }
    if (t < 1.2 && t > 0) { g.rect(1, 37, 7, 3, n ? '#4B1A72' : '#5B2E96'); g.rect(5, 34, 4, 4, n ? '#4B1A72' : '#5B2E96'); g.rect(8, 33, 1, 4, '#FFC46B'); g.rect(3, 39, 3, 3, '#FFC46B'); }
  } },
  fabrique: { w: 96, h: 48, fill: true, draw(g, f, n) { // les cheminées soufflent des nuages (plus vite pendant le travail) ; sur le tapis, des petits nuages neufs ; pendant les pauses, un mouton-nuage gambade ; l'arc-en-ciel sort toutes les 30 s
    const v = studying() ? .3 : .13, W = n ? '#D9BDEE' : '#FFFFFF', O = n ? '#8E6BC0' : '#D9E4FF';
    const t = vueEvent(9000);
    if (t < 1) { const k = Math.min(1, t * 2.2), fin = t > .75 ? Math.floor((t - .75) * 24) : -1; ['#FF4FD8', '#FFC46B', '#4FE3B0', '#4FE3FF', '#B07AF0'].forEach((c, i) => { for (let a = 0; a < k * Math.PI; a += .018) { const r = 27 - i * 1.4, x = Math.round(66 - Math.cos(a) * r), y = Math.round(38 - Math.sin(a) * r * .95); if (y < 33 && hash2(x, y) % 6 > fin) g.rect(x, y, 1, 2, c); } }); }
    [[9, 9], [20, 4], [30, 11]].forEach(([cx, cy], k) => { for (let i = 0; i < 4; i++) { const a = (f * v + i * 7 + k * 3) % 28, x = cx + a * (1 + k * .25) + Math.sin(a * .4), y = cy - 2 - 5 * Math.sin(Math.min(1, a / 14) * Math.PI / 2) + (k ? 0 : 1), r = 1 + a * .16; if (y < -4) continue;
      for (const [dx, dy, q] of [[0, 0, 1], [-r * .9, r * .35, .72], [r * .9, r * .3, .75]]) for (let yy = -Math.ceil(r); yy <= r; yy++) for (let xx = -Math.ceil(r); xx <= r; xx++) if (xx * xx + yy * yy <= r * r * q * q && dy + yy < r * .75) g.p(Math.round(x + dx + xx), Math.round(y + dy + yy), yy > r * .3 ? O : W); } });
    const o = (f * v * 1.2) % 13; for (let i = -1; i < 4; i++) { const x = Math.round(36 + i * 13 + o); if (x > 35 && x < 66) { vuePx(g, NUAGETTE, x, 29, { w: W, s: O }); g.p(x + 3, 31, '#2D1A62'); g.p(x + 5, 31, '#2D1A62'); } }
    for (let x = 36; x < 74; x += 4) g.p(x + (Math.floor(f * v * 1.2) % 4), 35, '#FFC46B');
    { const q = (o + 3) / 13, x = Math.round(66 + q * 22), y = Math.round(29 - Math.sin(q * 2.2) * 5); vuePx(g, NUAGETTE, x, y, { w: W, s: O }); g.p(x + 3, y + 2, '#2D1A62'); g.p(x + 5, y + 2, '#2D1A62'); } // celui qui s'envole
    if (n) g.halo(12, 30, 7, 'rgba(255, 196, 107, .25)');
    if (onBreak()) { const x = 76 + Math.round(Math.sin(f * .05) * 9), y = 36 - Math.abs(Math.round(Math.sin(f * .35) * 3)); vuePx(g, ['..www...', '.wwwwwkk', 'wwwwwwkk', 'wwwwwww.', '.k...k..'], x, y, { w: '#FFFFFF', k: '#4B1A72' }); }
    if (f % 24 < 12) g.p(20, 25, '#FF4FD8'); else g.p(22, 25, '#4FE3B0');
  } },
  marcheFlottant: { w: 96, h: 48, fill: true, draw(g, f, n) { // les barques chargées de fruits glissent, plus nombreuses pendant les pauses ; la barque-dragon passe toutes les 30 s et à chaque fin de phase
    for (let k = 0; k < 12; k++) { const x = hash2(k, 61 + (f >> 3)) % 92, y = 28 + hash2(k, 62 + (f >> 3)) % 19; if ((f + k) % 8 < 6) g.rect(x, y, 2 + k % 3, 1, n ? '#7A2380' : '#D9FFF7'); }
    if (n) { [[6, 14], [14, 14], [25, 16], [30, 16], [60, 13], [67, 13], [79, 15], [88, 15]].forEach(([x, y], k) => { g.halo(x, y + 4, 3, 'rgba(255, 196, 107, .25)'); for (let i = 0; i < 4; i++) if ((f + i * 3 + k * 5) % 14 < 9) g.rect(x - 1 + ((f >> 2) + i) % 2, 28 + i * 2, 3, 1, i < 2 ? '#FFC46B' : '#A8487F'); });
      for (let x = 3; x < 95; x += 5) if (x < 36 || x > 56) { g.p(x, 24, '#FF4FD8'); if ((x + (f >> 3)) % 3 === 0) g.halo(x, 24, 1.5, 'rgba(255, 79, 216, .5)'); } }
    const F = [['#FF4F6D', '#FFC46B', '#4FCB6F', '#FF8FE6'], ['#FFA347', '#B07AF0', '#FFE08A', '#4FE3B0'], ['#4FCB6F', '#FF4FD8', '#FFC46B', '#FF4F6D']];
    const barque = (k, x, y, sens) => { const P = { o: ['#FF4FD8', '#FFC46B', '#B07AF0'][k], p: '#FFFFFF', k: n ? '#D9BDEE' : '#8A4B6A', h: '#FFE08A', s: '#E8A07C', c: ['#4FE3FF', '#7A2380', '#FF4FD8'][k], A: F[k][0], B: F[k][1], C: F[k][2], D: F[k][3], b: n ? '#7A3E4E' : '#A8603F' }, b = Math.round(Math.sin(f * .1 + k * 2) * .6);
      vuePx(g, sens > 0 ? BARQUE_FRUITS : BARQUE_FRUITS.map(r => [...r].reverse().join('')), x, y + b, P); for (let i = 0; i < 6; i++) if ((f + i) % 3) g.p(x + (sens > 0 ? -i * 2 : 16 + i * 2), y + 9, n ? '#4FE3FF' : '#FFFFFF'); if (n) g.halo(x + 8, y + 4 + b, 4, 'rgba(255, 196, 107, .22)'); };
    const va = (v, d) => Math.round((f * v + d) % 130) - 18;
    barque(0, va(.16, 20), 25, 1); if (onBreak()) barque(2, 95 - va(.2, 70), 28, -1);
    const t = vueEvent(11000);
    if (t < 1) { const x = Math.round(98 - t * 130), r = (f >> 1) % 4; vuePx(g, BARQUE_DRAGON, x, 33, { y: '#FFC46B', r: n ? '#FF4FD8' : '#F0489F', w: '#2D1A62', s: '#E8A07C', c: '#4FE3FF', m: '#7A2380' }); for (let i = 0; i < 6; i++) { g.p(x + 6 + i * 3 + (r < 2 ? 1 : -1), 39, n ? '#D9BDEE' : '#8A4B6A'); g.p(x + 6 + i * 3 + (r < 2 ? 2 : -2), 40, '#FFFFFF'); } }
    barque(1, 95 - va(.13, 95), 36, -1);
  } },
  biblioMagique: { w: 96, h: 48, fill: true, draw(g, f, n) { // des livres volent (plus nombreux pendant le travail), des bougies flottent, un chat lit ou dort ; un hibou apporte une lettre
    const c = ['#FF4FD8', '#4FE3FF', '#FFC46B', '#B07AF0'];
    for (let k = 0; k < 5; k++) { const x = [10, 25, 39, 60, 81][k], y = 6 + k % 2 * 5 + Math.round(Math.sin(f * .07 + k * 2)); g.rect(x, y + 1, 2, 5, n ? '#E7CFF5' : '#FFF7FE'); g.p(x + (f + k & 1), y, '#FFC46B'); g.p(x, y - 1, (f + k) % 4 < 2 ? '#FFD99A' : '#FF8FE6'); g.halo(x, y, n ? 5 : 2, 'rgba(255, 196, 107, .28)'); }
    const nb = studying() ? 4 : 2; for (let k = 0; k < nb; k++) { const x = Math.round((f * (.3 + k * .07) + k * 31) % 116) - 10, y = 14 + k * 6 + Math.round(Math.sin(f * .08 + k * 2) * 3); vuePx(g, LIVRE_VOLE[(f + k * 2 >> 2) % 2 ? 'a' : 'b'], x, y, { c: c[k], w: '#FFFFFF' }); for (let i = 1; i < 4; i++) if ((f + i) % 3) g.p(x - i * 2, y + 3 + (i + f) % 2, '#FFE9A0'); }
    vuePx(g, CHAT_LIT, 66, 36, { k: n ? '#8E6BC0' : '#5B2E96', x: onBreak() ? (n ? '#4B2F86' : '#35206F') : '#FFC46B' });
    if (!onBreak()) { g.rect(60, 40, 5, 2, '#FF4FD8'); g.rect(60, 39, 2, 1, '#FFFFFF'); g.rect(63, 39, 2, 1, '#FFFFFF'); } else { const a = (f * .15) % 9; g.rect(Math.round(64 - a * .3), Math.round(34 - a), 2, 1, n ? '#D9BDEE' : '#7A2380'); g.rect(Math.round(64 - a * .3), Math.round(36 - a), 2, 1, n ? '#D9BDEE' : '#7A2380'); }
    const t = vueEvent(10000); if (t < 1) { const x = Math.round(98 - t * 112), y = Math.round(12 + Math.sin(t * 8) * 5); vuePx(g, HIBOU_VOLE[(f >> 1) % 2 ? 'a' : 'b'], x, y, { b: n ? '#D9BDEE' : '#A8603F', w: '#FFFFFF', y: '#FFC46B' }); g.rect(x + 3, y + 5, 4, 3, '#FFFFFF'); g.p(x + 4, y + 6, '#FF4FD8'); g.p(x + 5, y + 6, '#FF4FD8'); }
  } },
  sirenes: { w: 96, h: 48, fill: true, draw(g, f, n) { // bulles et poissons ; des perles brillent pendant le travail ; une sirène danse pendant les pauses ; un banc d'hippocampes traverse
    for (let k = 0; k < 11; k++) { const v = (f * (.2 + k % 3 * .08) + k * 11) % 46, x = Math.round(hash2(k, 91) % 94 + Math.sin(f * .12 + k) * 1.5), y = Math.round(42 - v); if (k % 3) g.p(x, y, n ? '#4FE3FF' : '#FFFFFF'); else { g.rect(x, y - 1, 2, 1, '#FFFFFF'); g.rect(x, y + 2, 2, 1, '#FFFFFF'); g.rect(x - 1, y, 1, 2, '#FFFFFF'); g.rect(x + 2, y, 1, 2, '#FFFFFF'); } }
    for (let k = 0; k < 4; k++) { const d = k % 2 ? 1 : -1, x = Math.round(d > 0 ? (f * .3 + k * 30) % 110 - 8 : 102 - (f * .25 + k * 30) % 110), y = 8 + k * 7 + Math.round(Math.sin(f * .1 + k) * 1.5), c = ['#FF4FD8', '#FFC46B', '#FFA347', '#B07AF0'][k]; g.rect(x, y, 4, 3, c); g.p(d > 0 ? x + 4 : x - 1, y + 1, c); g.rect(d > 0 ? x - 2 : x + 5, y - ((f >> 1) % 2 ? 0 : 1), 1, 4, c); g.p(d > 0 ? x - 1 : x + 4, y + 1, c); g.p(d > 0 ? x + 3 : x, y + 1, '#2D1A62'); }
    for (const [x, h] of [[57, 12], [61, 9], [79, 13], [83, 10], [43, 8]]) for (let i = 0; i < h; i++) g.rect(Math.round(x + Math.sin(f * .09 + i * .5 + x) * (i / h) * 2), 41 - i, i % 3 ? 1 : 2, 1, n ? '#22A783' : i % 4 ? '#4FCB9C' : '#8BEBC4'); // les algues
    if (n) { g.halo(24, 16, 6, 'rgba(255, 196, 107, .25)'); g.halo(24, 37, 7, 'rgba(255, 196, 107, .3)'); }
    if (studying()) for (const [x, i] of [[52, 0], [74, 1], [87, 2]]) { g.rect(x - 2, 42, 6, 2, '#FF8FE6'); g.rect(x - 1, 41, 4, 1, '#FFD9F4'); g.p(x, 41, '#FFFFFF'); if ((f + i * 7) % 20 < 8) { g.p(x, 39, '#FFFFFF'); g.p(x - 1, 40, '#FFFFFF'); g.p(x + 1, 40, '#FFFFFF'); g.halo(x, 40, 4, 'rgba(255, 255, 255, .45)'); } }
    if (onBreak()) { const x = Math.round(66 + Math.sin(f * .045) * 14), y = Math.round(20 + Math.sin(f * .09) * 5), d = SIRENE[(f >> 2) % 2 ? 'a' : 'b']; vuePx(g, Math.cos(f * .045) > 0 ? d.map(r => [...r].reverse().join('')) : d, x, y, { r: '#FF4FD8', s: '#F7C4A0', k: '#2D1A62', p: '#B07AF0', c: '#4FE3B0', t: '#8BEBC4' }); }
    const t = vueEvent(12000); if (t < 1) for (let k = 0; k < 4; k++) vuePx(g, HIPPOCAMPE, Math.round(98 - t * 134 + k * 9), 14 + k % 2 * 5 + Math.round(Math.sin(f * .2 + k) * 2), { y: ['#FFC46B', '#FF8FE6', '#4FE3FF', '#FFC46B'][k], k: '#2D1A62' });
  } },
  gateaux: { w: 96, h: 48, fill: true, draw(g, f, n) { // pluie de vermicelles, bougies du gâteau (une de plus pendant le travail) ; des oursons dansent pendant les pauses ; le train en pain d'épice passe sur le pont
    for (let k = 0; k < 14; k++) { const y = (f * (.18 + k % 3 * .06) + k * 9) % 38; g.p(Math.round(hash2(k, 71) % 96 + Math.sin(f * .05 + k) * 2), Math.round(y), ['#FF4FD8', '#FFC46B', '#4FE3FF', '#B07AF0'][k % 4]); }
    (studying() ? [22, 26, 30] : [26]).forEach((x, i) => { g.rect(x, 5, 2, 4, i % 2 ? '#FFC46B' : '#FF4FD8'); g.p(x + ((f + i) >> 1) % 2, 3, '#FFC46B'); g.p(x, 4, '#FFE08A'); if (n) g.halo(x + 1, 4, 4, 'rgba(255, 196, 107, .35)'); });
    for (let k = 0; k < 8; k++) { const x = (k * 13 + (f >> 2)) % 98; g.rect(x, 44 + k % 3, 3, 1, n ? '#C97F4E' : '#E8A86C'); }
    if (onBreak()) [[45, '#FF4F6D'], [70, '#4FCB6F'], [76, '#FFC46B'], [82, '#B07AF0']].forEach(([x, c], i) => { const h = Math.abs(Math.round(Math.sin(f * .3 + i * 1.3) * 3)); vuePx(g, OURSON, x + ((f + i * 3 >> 3) % 2), 33 - h, { b: c, k: '#2D1A62', p: '#FFFFFF' }); });
    const t = vueEvent(12000); if (t < 1) { const x = Math.round(98 - t * 126); vuePx(g, TRAIN_EPICE, x, 34, { b: n ? '#A8603F' : '#C97F4E', w: '#FFFFFF', y: '#FFC46B', m: '#FF8FE6', c: '#8FF0FF', p: '#FF4FD8' }); for (let i = 0; i < 4; i++) { const a = (f * .3 + i * 3) % 12; g.rect(Math.round(x + 4 + a), Math.round(32 - a * .7), a < 6 ? 2 : 3, 2, i % 2 ? '#FFB3DC' : '#FFFFFF'); } }
  } },
  jouets: { w: 96, h: 48, fill: true, draw(g, f, n) { // le petit train fait le tour ; une toupie tourne pendant le travail ; un clown sort de sa boîte pendant les pauses ; un avion mécanique passe
    const x0 = Math.round(110 - (f * .7) % 150), P = { m: '#FF4FD8', c: '#4FCBE8', y: '#FFC46B', b: '#B07AF0', w: '#FFFFFF', k: '#2D1A62' };
    vuePx(g, TRAIN_JOUET, x0, 40, P); for (let i = 0; i < 3; i++) { const a = (f * .25 + i * 3) % 9; g.rect(Math.round(x0 + 2 + a), Math.round(38 - a * .6), 2, 2, n ? '#D9BDEE' : '#FFFFFF'); }
    if (studying()) { const y = 36, d = Math.round(Math.sin(f * .1) * 2), w = [9, 7, 5, 3, 1]; w.forEach((l, j) => { for (let i = 0; i < l; i++) g.p(41 + d - (l >> 1) + i, y + j, ['#FF4FD8', '#FFC46B', '#4FE3FF'][(i + f + j) % 9 / 3 | 0]); }); g.rect(41 + d, y - 3, 1, 3, '#FFFFFF'); }
    if (onBreak()) { const h = Math.round(Math.sin(f * .25) * 2); for (let y = 24 + h; y < 32; y++) g.p(87 + (y & 1) * 3, y, '#FFC46B'); vuePx(g, CLOWN, 85, 16 + h, { y: '#FFC46B', m: '#B07AF0', w: '#FFF3E6', k: '#2D1A62', r: '#FF4F8F', c: '#4FE3FF' }); }
    const t = vueEvent(10000); if (t < 1) { const x = Math.round(t * 134 - 26), y = Math.round(7 + Math.sin(t * 14) * 3); vuePx(g, AVION_JOUET[f % 2 ? 'a' : 'b'], x + 12, y, P); for (let i = 0; i < 11; i++) { const v = Math.round(Math.sin(f * .3 + i * .7)); g.rect(x + i - 1, y + v, 1, 4, i % 4 < 2 ? '#FF4FD8' : '#FFF7FE'); } }
  } },
  manoir: { w: 96, h: 48, fill: true, draw(g, f, n) { // des chauves-souris et de la brume ; les fenêtres s'allument une à une pendant le travail ; des fantômes flottent pendant les pauses ; une sorcière passe devant la lune
    for (let k = 0; k < 4; k++) { const x = Math.round(54 + Math.sin(f * .03 + k * 1.7) * 34), y = Math.round(8 + k * 3 + Math.sin(f * .07 + k) * 4); vuePx(g, CHIROPTERE[(f + k >> 1) % 2 ? 'a' : 'b'], x, y, { k: n ? '#B07AF0' : '#4B1A72' }); }
    if (n || studying()) [[22, 20], [31, 20], [22, 27], [31, 27], [15, 17], [15, 24], [38, 24], [38, 31]].forEach(([x, y], i) => { if (studying() ? (f >> 4) % 10 >= i : (f >> 5) % 8 === i) { g.rect(x, y, 3, 4, '#FFF0C4'); g.halo(x + 1, y + 2, 5, 'rgba(255, 196, 107, .4)'); } });
    for (let k = 0; k < 6; k++) { const x = Math.round((f * .15 + k * 21) % 118) - 16; g.rect(x, 44 + k % 3, 14, 1, n ? '#7A5FB0' : '#E7CFF5'); g.rect(x + 3, 43 + k % 3, 7, 1, n ? '#5B3A93' : '#D9BDEE'); }
    if (onBreak()) for (let k = 0; k < 3; k++) { const x = Math.round([50, 65, 6][k] + Math.sin(f * .06 + k * 2) * 5), y = Math.round([29, 25, 24][k] + Math.sin(f * .11 + k) * 3); vuePx(g, SPECTRE[(f >> 2) % 2 ? 'a' : 'b'], x, y, { w: '#FFFFFF', k: '#2D1A62' }); if (n) g.halo(x + 3, y + 4, 7, 'rgba(191, 246, 255, .3)'); }
    const t = vueEvent(9000); if (t < 1) { const x = Math.round(t * 116 - 16), y = Math.round(9 + Math.sin(t * 12) * 3); vuePx(g, SORCIERE, x, y, { k: n ? '#4B1A72' : '#35206F', m: '#FF4FD8', o: '#FF9A4C', r: '#35206F', g: '#8BD99C', b: '#A8603F', y: '#FFC46B' }); for (let i = 1; i < 6; i++) if ((f + i) % 3) g.p(x - i * 2, y + 8 + (i + f) % 3 - 1, i % 2 ? '#FFE9A0' : '#FF8FE6'); }
  } },
  tournesols: { w: 96, h: 48, fill: true, draw(g, f, n) { // de grands tournesols se balancent ; des abeilles butinent pendant le travail ; des corbeaux rejoignent l'épouvantail pendant les pauses ; un tracteur passe
    vuePx(g, EPOUVANTAIL, 60, 19, { b: '#8A4B4A', y: '#FFD04F', s: '#FFE3B0', k: '#2D1A62', r: '#B07AF0', c: '#4F8FE0' });
    if (onBreak()) { const h = (f >> 3) % 2; vuePx(g, CORBEAU, 55, 19 - h, { k: '#2D1A62', w: '#FFFFFF', y: '#FF9A4C' }); vuePx(g, CORBEAU, 67, 20 + h - 1, { k: '#2D1A62', w: '#FFFFFF', y: '#FF9A4C' }); }
    const t = vueEvent(13000); if (t < 1) { const x = Math.round(98 - t * 116); vuePx(g, TRACTEUR_ROUGE, x, 26, { r: '#FF4F6D', k: '#2D1A62', c: '#BFF6FF', w: '#D9BDEE', y: '#FFC46B' }); for (let i = 0; i < 3; i++) { const a = (f * .3 + i * 3) % 9; g.rect(Math.round(x + 1 + a), Math.round(24 - a * .6), 2, 2, '#E7CFF5'); } }
    [[6, 33], [22, 36], [39, 34], [55, 37], [73, 34], [89, 36]].forEach(([x, y], k) => { const d = Math.round(Math.sin(f * .06 + k * .9) * 1.4); for (let j = y + 8; j < 48; j++) g.rect(x + (j < y + 11 ? d : 0), j, 2, 1, n ? '#22A783' : '#2F9A5F'); g.rect(x - 4, 45, 4, 2, n ? '#17705F' : '#4FCB7C'); g.rect(x + 2, 44, 4, 2, n ? '#22A783' : '#6FD98A'); vuePx(g, TOURNESOL, x - 4 + d, y, { y: n ? '#F0A84E' : '#FFC93C', Y: n ? '#FFC46B' : '#FFE27A', b: '#8A4B3A', k: '#5B2E3E' }); });
    if (studying()) for (let k = 0; k < 4; k++) { const x = Math.round([14, 34, 66, 84][k] + Math.sin(f * .08 + k * 2) * 8), y = Math.round(29 + Math.sin(f * .17 + k) * 4); g.rect(x, y, 3, 2, '#FFC46B'); g.rect(x + 1, y, 1, 2, '#2D1A62'); g.rect(x + (f & 1), y - 1, 2, 1, '#FFFFFF'); }
    else if (n) for (let k = 0; k < 8; k++) if ((f + k * 9) % 40 < 22) { const x = hash2(k, 5) % 92, y = 26 + hash2(k, 8) % 14; g.p(x, y, '#FFE9A0'); g.halo(x, y, 3, 'rgba(255, 233, 160, .4)'); }
  } },
  regate: { w: 96, h: 48, fill: true, draw(g, f, n) { // les voiliers font la course (plus vite pendant le travail) ; des dauphins sautent pendant les pauses ; un grand spi arc-en-ciel passe
    const tang = (k) => Math.round(Math.sin(f * .1 + k * 2)), v = studying() ? .45 : .2, M = { p: '#FF4FD8', b: '#8A4B4A' };
    for (let k = 0; k < 4; k++) { const x = Math.round((hash2(k, 3) % 60 + f * .12 * (k + 2)) % 106) - 6, y = 5 + k * 3; vuePx(g, MOUETTE_REG[(f + k * 3 >> 2) % 2 ? 'a' : 'b'], x, y, { w: n ? '#D9BDEE' : '#7A8FD0' }); }
    for (const [x, y] of [[30, 33], [70, 41]]) { const d = Math.round(Math.sin(f * .12 + x)); g.rect(x, y + d, 3, 3, '#FF9A4C'); g.rect(x, y + 1 + d, 3, 1, '#FFFFFF'); g.p(x + 1, y - 1 + d, (f >> 2) % 3 ? '#FFC46B' : '#FF4FD8'); }
    [['#FF8FE6', '#FF4FD8', '#A8329F', 20, 0], ['#FFE9A8', '#FFC46B', '#2D7FB5', 27, 45], ['#A6F0FF', '#4FE3FF', '#C2405E', 34, 85]].forEach(([w, a, c, y, o], k) => { const x = Math.round((f * (v + k * .07) + o) % 116) - 16, t = tang(k); vuePx(g, VOILIER, x, y + t, { ...M, w: k === 1 ? '#FFFFFF' : w, a, c }); for (let i = 1; i < 6; i++) g.p(x - i * 2, y + 10 + t + (i + f) % 2, '#FFFFFF'); });
    if (onBreak()) for (let k = 0; k < 2; k++) { const t = ((f + k * 22) % 44) / 44; if (t < .7) { const x = 42 + k * 22 + Math.round(t * 18), y = Math.round(43 - Math.sin(t / .7 * Math.PI) * 13); vuePx(g, DAUPHIN, x, y, { d: n ? '#8E97F0' : '#5B7FD9', w: '#FFFFFF', k: '#2D1A62' }); } else g.rect(56 + k * 22, 44, 5, 1, '#FFFFFF'); }
    const t = vueEvent(12000); if (t < 1) { const x = Math.round(98 - t * 122), y = 22 + tang(1); for (let i = 0; i < 12; i++) for (let j = 0; j < 14; j++) if (((i - 7) / 7) ** 2 + ((j - 7) / 7.5) ** 2 < 1) g.p(x + i, y + j - 6, ['#FF4F6D', '#FF9A4C', '#FFE27A', '#4FCB7C', '#4FCBE8', '#B07AF0'][Math.min(5, j / 14 * 6 | 0)]); g.rect(x + 13, y - 6, 1, 17, '#8A4B4A'); g.rect(x + 3, y + 10, 19, 2, '#FFFFFF'); g.rect(x + 5, y + 12, 15, 2, '#A8329F'); }
  } },
  templeJungle: { w: 96, h: 48, fill: true, draw(g, f, n) { // la cascade coule, des papillons volent ; les torches s'allument pendant le travail ; des singes dansent pendant les pauses ; un toucan traverse
    for (let k = 0; k < 10; k++) g.rect(79 + (k * 3) % 7, 14 + Math.round((f * .9 + k * 5) % 27), 1, 3, '#FFFFFF'); for (let k = 0; k < 4; k++) g.rect(76 + (f + k * 3) % 11, 41 - (f + k) % 2, 2, 1, '#FFFFFF');
    for (let k = 0; k < 4; k++) { const x = Math.round([14, 28, 66, 73][k] + Math.sin(f * .05 + k * 2) * 7), y = Math.round([26, 17, 15, 28][k] + Math.sin(f * .09 + k) * 5), c = ['#FF4FD8', '#4FE3FF', '#FFC46B', '#FF8FE6'][k]; if ((f + k) % 4 < 2) { g.rect(x - 2, y - 1, 2, 2, c); g.rect(x + 1, y - 1, 2, 2, c); } else { g.rect(x - 1, y - 2, 1, 2, c); g.rect(x + 1, y - 2, 1, 2, c); } g.rect(x, y - 1, 1, 2, '#2D1A62'); }
    if (studying() || n) for (const [x, y] of [[37, 26], [54, 26], [32, 38], [59, 38]]) { g.rect(x, y, 2, 3, '#8A4B4A'); g.rect(x, y - 2, 2, 2, '#FF9A4C'); g.p(x + (f >> 1) % 2, y - 3, '#FFE27A'); g.p(x + (f >> 1) % 2, y - 1, '#FFE27A'); g.halo(x + 1, y - 1, studying() ? 6 : 4, 'rgba(255, 170, 80, .35)'); }
    if (onBreak()) [[24, 20], [61, 14], [50, 32]].forEach(([x, y], k) => vuePx(g, SINGE_JUNGLE[(f + k * 5 >> 3) % 2 ? 'a' : 'b'], x, y - ((f + k * 5 >> 3) % 2), { b: n ? '#A8603F' : '#8A4B3A', s: '#FFD9A8', k: '#2D1A62' }));
    const t = vueEvent(10000); if (t < 1) { const x = Math.round(t * 112 - 14), y = Math.round(9 + Math.sin(t * 9) * 5); vuePx(g, TOUCAN_2[(f >> 1) % 2 ? 'a' : 'b'], x, y, { k: n ? '#6B4AB0' : '#35206F', w: '#FFFFFF', o: '#FF9A4C', y: '#FF4F6D' }); }
  } },
  stationSki: { w: 96, h: 48, fill: true, draw(g, f, n) { // il neige, le chalet fume ; des skieurs descendent pendant le travail ; le bonhomme de neige salue pendant les pauses ; la dameuse passe
    for (let i = 0; i < 4; i++) { const a = (f * .2 + i * 3) % 12; g.rect(Math.round(72 + a * .5), Math.round(13 - a), a < 6 ? 2 : 3, 2, n ? '#8E7FD0' : '#FFFFFF'); } if (n) { g.halo(62, 30, 5, 'rgba(255, 196, 107, .4)'); g.halo(71, 30, 5, 'rgba(255, 196, 107, .4)'); }
    const nb = studying() ? 3 : 1; for (let k = 0; k < nb; k++) { const t = ((f * .7 + k * 38) % 116), x = Math.round(t - 8), y = Math.round(20 + (t - 8) * .15 + k * 5 + Math.sin(t * .12) * 2.5); vuePx(g, SKIEUR, x, y, { m: ['#FF4FD8', '#FFC46B', '#4FE3FF'][k], s: '#FFD9B8', k: '#2D1A62', c: ['#4FCBE8', '#B07AF0', '#FF5F7F'][k], b: '#8A4B4A', p: '#35206F', y: '#FF9A4C' }); for (let i = 1; i < 5; i++) if ((f + i) % 3) g.p(x - i * 2, y + 7 - (i + f) % 2, n ? '#FFFFFF' : '#A9C8F0'); }
    const h = onBreak() && (f >> 2) % 2; vuePx(g, BONHOMME, 25, 30, { k: '#2D1A62', m: '#FF4FD8', w: n ? '#F1EDFF' : '#FFFFFF', o: '#FF9A4C' }); g.rect(22, h ? 35 : 39, 1, 2, '#8A4B4A'); g.rect(23, h ? 37 : 39, 2, 1, '#8A4B4A'); g.rect(35, h ? 37 : 39, 2, 1, '#8A4B4A'); g.rect(37, h ? 35 : 39, 1, 2, '#8A4B4A'); if (!n) for (let j = 0; j < 6; j++) g.p(35 - (j > 3 ? j - 3 : 0), 38 + j, '#C4DDF7');
    const t = vueEvent(14000); if (t < 1) { const x = Math.round(t * 114 - 14); vuePx(g, DAMEUSE, x, 41, { r: '#FF5F7F', c: '#BFF6FF', k: '#35206F', w: '#A98BD0', b: '#FFC46B', y: '#FFE27A' }); g.p(x + 1, 38, (f >> 1) % 2 ? '#FFC46B' : '#FF9A4C'); }
    for (let k = 0; k < 18; k++) { const y = (f * (.25 + k % 3 * .1) + k * 7) % 48; g.p(Math.round((hash2(k, 17) % 96 + Math.sin(f * .05 + k) * 3 + 96) % 96), Math.round(y), n ? '#FFFFFF' : k % 2 ? '#FFFFFF' : '#C4DDF7'); }
  } },
  karts: { w: 96, h: 48, fill: true, draw(g, f, n) { // les karts tournent (tous en piste pendant le travail) ; feux d'artifice et confettis pendant les pauses ; un kart arc-en-ciel passe en trombe
    const C = ['#FF4F6D', '#4FCBE8', '#FFC93C', '#B07AF0'], nb = studying() ? 4 : 2; for (let i = 0; i < 6; i++) if ((f + i * 5) % 12 < 6) g.rect(4 + i * 7, 12 + i % 3 * 4, 1, 2, '#FFFFFF');
    if (onBreak()) for (let k = 0; k < 20; k++) g.p(hash2(k, 4) % 96, Math.round((f * .4 + k * 7) % 28), ['#FF4FD8', '#FFC46B', '#4FE3FF', '#4FCB7C'][k % 4]);
    for (let k = 0; k < nb; k++) { const x = Math.round((f * (.9 + k % 3 * .22) + k * 37) % 124) - 16, y = [29, 36, 31, 37][k]; vuePx(g, KART, x, y - ((f + k >> 1) % 4 === 0 ? 1 : 0), { h: C[(k + 2) % 4], c: C[k], k: '#2D1A62', w: '#FFFFFF' }); for (let i = 1; i < 5; i++) if ((f + i) % 3) g.rect(x - i * 3, y + 7 - (i + f) % 2, 2, 1, n ? '#A98BD0' : '#FFFFFF'); if (n) g.halo(x + 14, y + 6, 4, 'rgba(255, 233, 168, .4)'); }
    const t = vueEvent(5000); if (t < 1) { const x = Math.round(t * 150 - 20); ['#FF4F6D', '#FF9A4C', '#FFE27A', '#4FCB7C', '#4FCBE8', '#B07AF0'].forEach((c, i) => g.rect(Math.max(0, x - 40), 33 + i, Math.max(0, Math.min(x, x + 0) - Math.max(0, x - 40)), 1, c)); vuePx(g, KART, x, 32, { h: '#FFC46B', c: C[(f >> 1) % 4], k: '#2D1A62', w: '#FFFFFF' }); }
  } },
  minuscule: { w: 96, h: 48, fill: true, draw(g, f, n) { // des fourmis défilent (chargées pendant le travail) ; la coccinelle et l'escargot sortent pendant les pauses ; un papillon géant passe
    for (const [x, y] of [[14, 24], [46, 16], [86, 20], [60, 30], [6, 12]]) { const d = Math.round(Math.sin(f * .05 + x) * .8); g.rect(x, y + d, 3, 3, n ? '#8FD0FF' : '#BFF6FF'); g.p(x, y + d, '#FFFFFF'); if ((f + x * 3) % 40 < 5) { g.p(x + 1, y - 1 + d, '#FFFFFF'); g.p(x - 1, y + 1 + d, '#FFFFFF'); } } // la rosée
    const nb = studying() ? 5 : 2; for (let k = 0; k < nb; k++) { const x = Math.round((f * .3 + k * 22) % 118) - 12; vuePx(g, FOURMI, x, 42 - ((f + k * 2 >> 1) % 2), { k: n ? '#C98FE0' : '#4B1A4E', w: '#FFFFFF' }); if (studying()) { g.rect(x + 2, 38 - ((f + k * 2 >> 1) % 2), 5, 4, ['#FFE27A', '#FF6F8F', '#8FDF7F'][k % 3]); g.rect(x + 2, 38 - ((f + k * 2 >> 1) % 2), 5, 1, '#FFFFFF'); } }
    vuePx(g, COCCINELLE, onBreak() ? 47 + Math.round(Math.sin(f * .05) * 8) : 66, onBreak() ? 36 : 24 + Math.round(Math.sin(f * .03) * 2), { r: '#FF4F6D', k: '#2D1A62' });
    if (onBreak()) vuePx(g, ESCARGOT_VUE, 76 + Math.round(Math.sin(f * .02) * 5), 36, { o: '#A8329F', y: '#FF8FE6', t: '#FFD99A', k: '#2D1A62' });
    if (n) for (let k = 0; k < 6; k++) { const x = Math.round(hash2(k, 31) % 88 + 4 + Math.sin(f * .04 + k) * 4), y = Math.round(10 + hash2(k, 7) % 22 + Math.cos(f * .05 + k) * 3); if ((f + k * 11) % 36 < 24) { g.p(x, y, '#FFE9A0'); g.halo(x, y, 4, 'rgba(255, 233, 160, .45)'); } }
    const t = vueEvent(11000); if (t < 1) vuePx(g, PAPILLON_GEANT[(f >> 1) % 3 ? 'a' : 'b'], Math.round(t * 110 - 12), Math.round(10 + Math.sin(t * 16) * 6), { m: '#FF4FD8', c: '#4FE3FF', y: '#FFC46B', k: '#2D1A62' });
  } },
  aquaparc: { w: 96, h: 48, fill: true, draw(g, f, n) { // des baigneurs descendent les toboggans pendant le travail, flottent sur leur bouée pendant les pauses ; un grand seau se renverse
    const P = [(q) => [46 * q + 16 * (1 - q), 6 + q * 27 + Math.sin(q * 9) * 3], (q) => [84 - q * 26 + Math.sin(q * 12) * 7, 5 + q * 28]], nb = studying() ? 4 : 1;
    for (let k = 0; k < nb; k++) { const q = ((f * .012 + k * .27) % 1.25); if (q < 1) { const [x, y] = P[k % 2](q); g.rect(Math.round(x) - 1, Math.round(y) - 3, 3, 2, '#F7C4A0'); g.rect(Math.round(x) - 1, Math.round(y) - 1, 3, 2, ['#4FE3FF', '#FF4FD8', '#FFFFFF', '#4FCB7C'][k]); } }
    for (const x of [46, 57]) for (let i = 0; i < 5; i++) g.rect(x - 3 + (f * 2 + i * 3) % 8, 32 - (f + i) % 3, 1, 2, '#FFFFFF'); // les éclaboussures
    for (let k = 0; k < 6; k++) g.rect((k * 17 + (f >> 2)) % 98, 37 + k * 7 % 10, 4, 1, n ? '#8FD0FF' : '#FFFFFF');
    const fl = onBreak() ? [[8, 36, '#FF4F6D'], [32, 40, '#FFC46B'], [70, 38, '#B07AF0']] : [[14, 39, '#FF4F6D']]; fl.forEach(([x, y, b], k) => vuePx(g, NAGEUR_BOUEE, x + Math.round(Math.sin(f * .04 + k * 2) * 4), y + Math.round(Math.sin(f * .1 + k)), { h: ['#8A4B4A', '#FFC46B', '#35206F'][k], s: '#F7C4A0', k: '#2D1A62', b, w: '#FFFFFF' }));
    const t = vueEvent(8000), p = t < 1 && t > .3 && t < .75; g.rect(31, 1, 1, 6, '#A8329F'); if (p) { g.rect(24, 5, 6, 7, '#FF4FD8'); g.rect(22, 5, 2, 7, '#8FF0FF'); for (let i = 0; i < 40; i++) g.rect(14 + hash2(i, 2) % 9, 9 + (hash2(i, 5) + f * 3) % 26, 1, 3, i % 3 ? '#8FF0FF' : '#FFFFFF'); g.rect(10, 33, 18, 2, '#FFFFFF'); } else { g.rect(27, 6, 9, 7, '#FF4FD8'); g.rect(27, 6, 2, 7, '#FF9CEB'); g.rect(26, 5, 11, 1, '#8FF0FF'); g.rect(27, 9, 9, 1, '#FFC46B'); }
  } },
  quaiMetro: { w: 96, h: 48, fill: true, draw(g, f, n) { // des voyageurs attendent et lisent (plus nombreux pendant le travail) ; un musicien joue pendant les pauses ; une rame arrive, ouvre ses portes et repart
    const t = vueEvent(13000); if (t < 1) { // la rame : entrée, arrêt, départ
      const e = t < .3 ? (1 - t / .3) ** 2 : t > .7 ? -(((t - .7) / .3) ** 2) : 0, x0 = Math.round(4 + e * 104); g.rect(x0, 13, 88, 26, '#FF4F9C'); g.rect(x0, 13, 88, 2, '#FFB3DC'); g.rect(x0, 31, 88, 2, '#FFFFFF'); g.rect(x0, 36, 88, 3, '#5B2E80');
      for (let k = 0; k < 4; k++) { const a = x0 + 3 + k * 22, o = !e; g.rect(a, 18, 10, 9, n ? '#FFE9A8' : '#D9F7FF'); g.rect(a, 18, 10, 1, '#FFFFFF'); if (k % 2 === 0) { g.rect(a + 3, 21, 4, 3, '#F7C4A0'); g.rect(a + 3, 20, 4, 1, '#35206F'); g.rect(a + 2, 24, 6, 3, ['#4FCB7C', '#FFC93C'][k >> 1]); } g.rect(a + 12, 17, 8, 19, '#B8327F'); if (o) g.rect(a + 13, 18, 6, 18, n ? '#FFE9A8' : '#FFF7E0'); else { g.rect(a + 13, 19, 2, 8, '#D9F7FF'); g.rect(a + 17, 19, 2, 8, '#D9F7FF'); } } g.rect(x0 - 1, 33, 2, 2, '#FFE27A'); g.rect(x0 + 87, 33, 2, 2, '#FFE27A'); }
    const nb = studying() ? 5 : 2; for (let k = 0; k < nb; k++) { const x = [12, 80, 30, 66, 21][k]; vuePx(g, VOYAGEUR, x, 38, { h: ['#8A4B4A', '#35206F', '#FFC46B', '#A8329F', '#5B2E96'][k], s: '#F7C4A0', c: ['#4FCBE8', '#FF8FE6', '#4FCB7C', '#FF9A4C', '#B07AF0'][k], p: '#4B2A7A', k: '#2D1A62' }); g.rect(x + 1, 41, 3, 2, (f + k * 9 >> 4) % 4 ? '#FFFFFF' : '#FFE9A8'); }
    vuePx(g, CHAT_METRO, 45, onBreak() ? 41 : 24, { o: '#FF9A4C', k: '#2D1A62' }); if ((f >> 4) % 3 === 0) g.p(53, onBreak() ? 40 : 23, '#FF9A4C');
    if (onBreak()) { vuePx(g, VOYAGEUR, 56, 38, { h: '#FF4FD8', s: '#F7C4A0', c: '#35206F', p: '#4F6FE0', k: '#2D1A62' }); g.rect(54, 42, 5, 3, '#E8943A'); g.rect(59, 41, 4, 1, '#8A5A4A'); g.p(55 + (f >> 1) % 3, 42, '#FFE9A8'); for (let i = 0; i < 3; i++) { const a = (f * .3 + i * 6) % 18; g.p(Math.round(60 + a * .6), Math.round(36 - a), ['#FF4FD8', '#4FE3FF', '#FFC46B'][i]); g.rect(Math.round(61 + a * .6), Math.round(33 - a), 1, 3, ['#FF4FD8', '#4FE3FF', '#FFC46B'][i]); } }
  } },
  chateauSable: { w: 96, h: 48, fill: true, draw(g, f, n) { // les drapeaux flottent ; des crabes bâtisseurs portent du sable pendant le travail et dansent pendant les pauses ; une mouette passe avec une bannière
    for (const [x, y, c] of [[46, 0, '#FF4FD8'], [28, 11, '#4FCBE8'], [64, 11, '#4FCB7C'], [18, 20, '#FFC93C'], [75, 20, '#B07AF0']]) { g.rect(x, y, 1, y ? 6 : 4, '#8A5A6E'); for (let i = 0; i < 5; i++) { const v = Math.round(Math.sin(f * .25 + i * .9 + x) * .6); g.rect(x + 1 + i, y + v + (i >> 2), 1, 3 - (i >> 1), c); } }
    for (let k = 0; k < 6; k++) g.rect(Math.round((k * 17 + f * .15) % 100) - 4, 24 + k * 5 % 7, 4, 1, n ? '#8FD0FF' : '#FFFFFF');
    const w = studying(), d = onBreak(); for (let k = 0; k < (w || d ? 3 : 1); k++) { const x = w ? Math.round((f * .25 + k * 36) % 106) - 9 : [16, 42, 68][k] + (d ? Math.round(Math.sin(f * .15 + k) * 3) : 0), y = 41 - (d ? Math.abs(Math.round(Math.sin(f * .25 + k) * 2)) : 0); vuePx(g, CRABE_SABLE[(f + k >> 2) % 2 ? 'a' : 'b'], x, y, { r: n ? '#FF5F8F' : '#FF5F5F', w: '#FFFFFF' }); if (w) { g.rect(x + 3, y - 2, 3, 2, '#F5D08F'); g.p(x + 4, y - 3, '#FFF0C9'); } }
    if (d) for (let k = 0; k < 3; k++) { const a = (f * .25 + k * 7) % 20; g.rect(Math.round(24 + k * 24 + Math.sin(a) * 2), Math.round(38 - a), 2, 2, ['#FF8FE6', '#FFE27A', '#8FF0FF'][k]); }
    const t = vueEvent(11000); if (t < 1) { const x = Math.round(t * 140 - 32), y = Math.round(6 + Math.sin(t * 12) * 2), b = (f >> 1) % 2; g.rect(x + 24, y + 1, 5, 2, '#FFFFFF'); g.rect(x + 29, y + 1, 1, 1, '#FF9A4C'); g.rect(x + 25, y - (b ? 2 : -3), 2, 3, n ? '#D9BDEE' : '#8E97C9'); for (let i = 0; i < 20; i++) { const v = Math.round(Math.sin(f * .3 + i * .5)); g.rect(x + i, y + v, 1, 5, ['#FF4F6D', '#FFC93C', '#4FCB7C', '#4FCBE8', '#B07AF0'][i >> 2]); } g.rect(x + 20, y + 2, 4, 1, '#FFFFFF'); }
  } },
  rafting: { w: 96, h: 48, fill: true, draw(g, f, n) { // les radeaux filent (plus vite et plus nombreux pendant le travail) ; un ours pêche pendant les pauses ; un saumon géant saute
    for (let k = 0; k < 12; k++) { const x = (f * 1.1 + k * 17) % 100 - 3, y = 32 + k * 5 % 15; g.rect(Math.round(x), y, 3, 1, '#FFFFFF'); }
    for (const [x, y] of [[18, 39], [55, 44], [80, 36]]) { g.rect(x, y - 1, 5, 3, n ? '#7A5FB0' : '#A99AC0'); g.rect(x + 1, y - 2, 3, 1, n ? '#A98BD0' : '#D9D3EA'); g.rect(x - 2 + (f & 1), y + 1, 2, 1, '#FFFFFF'); g.rect(x + 5, y + (f & 1), 2, 1, '#FFFFFF'); }
    const w = studying(), nb = w ? 3 : 1; for (let k = 0; k < nb; k++) { const t = (f * (w ? .8 : .4) + k * 42) % 126, x = Math.round(t - 15), y = Math.round(31 + k % 2 * 6 + Math.sin(t * .2) * 2); vuePx(g, RADEAU, x, y, { h: ['#FFC46B', '#FF4FD8', '#4FE3FF'][k], g: ['#4FE3FF', '#4FCB7C', '#FFC46B'][k], s: '#F7C4A0', c: '#FF7F3F', v: '#FF4FD8', y: ['#FFD04F', '#FF6F8F', '#6FD98A'][k], o: ['#D9883A', '#B8325F', '#2F9F6A'][k] }); const r = (f >> 2) % 2; g.rect(x + 5, y + 2, 1, 4 + r, '#8A5A4A'); g.rect(x + 13, y + 2, 1, 5 - r, '#8A5A4A'); g.rect(x - 2, y + 5, 2, 1, '#FFFFFF'); }
    if (onBreak()) { vuePx(g, OURS_PECHE, 72, 23, { b: n ? '#B5708A' : '#A8603F', w: '#FFE3C9', k: '#2D1A62' }); const a = Math.sin(f * .15); g.rect(70, 30 + Math.round(a), 2, 2, n ? '#B5708A' : '#A8603F'); vuePx(g, SAUMON, 61, 29 + Math.round(a), { p: '#FF8F8F', w: '#FFE3E3', k: '#2D1A62' }); }
    const t = vueEvent(5000); if (t < 1) { const x = Math.round(20 + t * 46), y = Math.round(36 - Math.sin(t * Math.PI) * 26); for (let j = 0; j < 8; j++) for (let i = 0; i < 18; i++) { const c = SAUMON[j >> 1][i >> 1]; if (c !== '.') g.p(x + i, y + j, { p: '#FF6F8F', w: '#FFD9E3', k: '#2D1A62' }[c]); } for (let i = 0; i < 8; i++) g.p(x - 2 + hash2(i, f >> 1) % 20, y + 8 + hash2(f >> 1, i) % 6, '#FFFFFF'); }
  } },
  festival: { w: 96, h: 48, fill: true, draw(g, f, n) { // le groupe joue et les projecteurs balaient ; des bras se lèvent pendant les pauses ; un feu d'artifice éclate
    const w = studying(), d = onBreak(); [30, 42, 54, 66].forEach((x, k) => { const a = Math.sin(f * .06 + k) * .5, c = ['#FF4FD8', '#4FE3FF', '#FFC46B', '#4FCB7C'][k]; for (let i = 0; i < 19; i += 1) { const X = Math.round(x + a * i); if (X > 27 && X < 69 && (X + i) % 2 === 0) { g.p(X, 10 + i, c); if (i > 7) g.p(X + 2, 10 + i, c); } } g.rect(x - 1, 9, 3, 2, '#FFFFFF'); });
    const s = (f >> (w ? 3 : 2)) % 2 ? 'a' : 'b'; vuePx(g, GUITARISTE[s], 35, 24, { h: '#FF4FD8', s: '#F7C4A0', c: '#4FE3FF', a: '#FFC46B', n: '#8A5A4A', p: '#2D1A62' }); vuePx(g, GUITARISTE[s === 'a' ? 'b' : 'a'], 55, 24, { h: '#FFC46B', s: '#F7C4A0', c: '#FF6F8F', a: '#4FCB7C', n: '#8A5A4A', p: '#2D1A62' });
    g.rect(47, 22, 3, 2, '#5B2E96'); g.rect(47, 24, 3, 2, '#F7C4A0'); g.rect(43, 26, 5, 3, '#FF4FD8'); g.rect(49, 26, 5, 3, '#FF4FD8'); g.rect(46, 26, 5, 4, '#FFFFFF'); g.rect(42 + (f >> 1) % 2, 24, 4, 1, '#FFC46B'); g.rect(51 - (f >> 1) % 2, 24, 4, 1, '#FFC46B'); // la batterie
    for (let k = 0; k < (d ? 16 : 5); k++) { const x = 2 + (hash2(k, 9) % 23) * 4, h = Math.round(Math.sin(f * .3 + k) * 1.5), y = 32 + k % 3 * 5; g.rect(x, y - 3 + h, 1, 3, n ? '#B98FA0' : '#F7C4A0'); if (d) g.p(x, y - 4 + h, ['#FF4FD8', '#4FE3FF', '#FFE27A'][k % 3]); }
    for (let i = 0; i < 3; i++) { const a = (f * .25 + i * 7) % 20; g.p(Math.round(24 - a * .6), Math.round(16 - a * .6), ['#FF4FD8', '#4FE3FF', '#FFC46B'][i]); g.rect(Math.round(25 - a * .6), Math.round(13 - a * .6), 1, 3, ['#FF4FD8', '#4FE3FF', '#FFC46B'][i]); }
    const t = vueEvent(9000); if (t < 1) [[14, 8, 0], [82, 7, .25], [30, 4, .45], [68, 4, .6]].forEach(([cx, cy, o], k) => { const q = (t - o) / .38; if (q < 0 || q > 1) return; const r = 2 + q * 11; for (let i = 0; i < 14; i++) { const A = i / 14 * Math.PI * 2; for (const v of [1, .7]) if (q < .7 || (i + f) % 2) g.p(Math.round(cx + Math.cos(A) * r * v), Math.round(cy + Math.sin(A) * r * v + q * 3), ['#FF4FD8', '#FFC46B', '#4FE3FF', '#4FCB7C'][(k + (v < 1 ? 1 : 0)) % 4]); } });
  } },
  bouleNeige: { w: 96, h: 48, fill: true, draw(g, f, n) { // la neige tombe dans la boule ; un chat sort du cadeau pendant les pauses ; la boule est secouée et tout tourbillonne
    const t = vueEvent(7000), ev = t < 1, w = studying();
    for (let k = 0; k < 14; k++) { const x = 3 + k * 7, y = Math.round(4.6 + 3 * Math.abs(Math.sin(x * .13))), on = ((f >> 3) + k) % 3; g.rect(x, y, 2, 2, on ? ['#FF4FD8', '#FFC46B', '#4FE3FF', '#6FD98A'][k % 4] : n ? '#4B3F86' : '#D9BDEE'); }
    for (let k = 0; k < (ev ? 70 : 16); k++) { let x, y; if (ev) { const A = k * 2.4 + t * (10 + k % 5 * 3), r = 2 + (k * 37 % 140) / 10; x = Math.round(33 + Math.cos(A) * r); y = Math.round(20 + Math.sin(A) * r * (1 - t * .3) + t * 3); } else { y = 5 + (k * 11 + f * (.12 + k % 3 * .05)) % 24; x = Math.round(20 + (k * 17) % 27 + Math.sin(f * .05 + k)); y = Math.round(y); } if (Math.hypot(x + .5 - 33, y + .5 - 20.5) < 16) g.p(x, y, ev && k % 6 === 0 ? '#FFD04F' : '#FFFFFF'); }
    if (ev) for (let k = 0; k < 6; k++) { const s = (f >> 1) % 2; g.rect(k < 3 ? 11 - s * 2 : 53 + s * 2, 12 + k % 3 * 7, 2, 1, n ? '#8FF0FF' : '#8F6FE0'); }
    g.rect(81, 24, 1, 2, '#4B2A5E'); const b = (f >> 2) % 3; g.rect(80, 21, 3, 3, '#FFA347'); g.rect(81, 20 - (b === 1), 1, 2 + (b === 1), '#FFD04F'); g.rect(81, 22, 1, 2, '#FFF7C4');
    for (let k = 0; k < 3; k++) { const y = 24 - (f * .12 + k * 4) % 12; g.rect(Math.round(69 + k + Math.sin(y * .6 + k) * 1.4), Math.round(y), 1, 2, n ? '#A98BD0' : '#D9CFEA'); }
    if (onBreak()) { vuePx(g, CHAT_BOULE, 2, 33, { b: n ? '#8E7FD0' : '#A99AC9', k: '#2D1A62', p: '#FF8FC4', w: '#FFFFFF' }); if ((f >> 5) % 4 === 0) g.rect(5, 35, 3, 1, n ? '#8E7FD0' : '#A99AC9'); } else vuePx(g, CADEAU_BOULE, 3, 34, { r: '#FFD04F', c: '#4FCB9A', d: '#2F9F7A' });
    if (w) { const p = (f * .25) % 30, x = Math.round(p < 15 ? 22 + p * 1.5 : 67 - p * 1.5); g.rect(x, 28, 2, 1, '#FF4FD8'); g.rect(x, 29, 2, 1, '#F7C4A0'); g.rect(x, 30, 2, 2, '#4F6FE0'); } // une patineuse
  } },
  tapisSushi: { w: 96, h: 48, fill: true, draw(g, f, n) { // le tapis tourne (plus vite pendant le travail) ; des chats s'attablent pendant les pauses ; un bateau de sushis passe
    const w = studying(), c = (f >> 2) % 2; vuePx(g, CHEF_SUSHI, 32, 16, { w: '#FFFFFF', r: '#FF4F6D', h: '#4B2A5E', s: '#F7C4A0', k: '#2D1A62', m: '#C9406F', b: '#5B8FE0' }); g.rect(42, 23 + (w ? c * 2 : 1), 2, 4, '#D9E6F5'); g.rect(42, 21 + (w ? c * 2 : 1), 2, 2, '#8A4B4A');
    const t = vueEvent(9000), P = { o: '#FF8F5F', L: '#FFD0B0', w: '#FFFFFF', k: '#2D3F4F', g: '#6FD98A', y: '#FFD04F', p: '#FF7FA8' }, bx = Math.round(-22 + t * 122);
    for (let k = 0; k < 7; k++) { const x = Math.round((f * (w ? .45 : .2) + k * 16) % 112 - 12); if (t < 1 && x > bx - 9 && x < bx + 20) continue; vuePx(g, SUSHIS[k % 4], x, 31, P); g.rect(x - 1, 34, 10, 1, ['#FF6FB5', '#4FCBE8', '#FFD04F', '#B07AF0', '#6FD98A'][k % 5]); g.rect(x + 1, 35, 6, 1, n ? '#A99AD6' : '#E3DAF5'); }
    if (t < 1) vuePx(g, NAVIRE_SUSHI, bx, 26 + (Math.sin(f * .3) > 0 ? 0 : 1), { b: '#A8603F', l: '#E0A06B', r: '#FF4F8F', w: '#FFFFFF', o: '#FF8F5F', k: '#2D3F4F' });
    for (const x of [3, 90]) { g.rect(x, 12, 4, 6, '#FF5F6F'); g.rect(x, 11, 4, 1, '#4B2A5E'); g.rect(x, 18, 4, 1, '#4B2A5E'); g.rect(x + 1, 13, 2, 4, n ? '#FFE9A8' : '#FF9F8F'); if (n) g.halo?.(x + 2, 15, 6, 'rgba(255, 143, 111, .5)'); }
    if (onBreak()) [[10, '#FFB56B', '#D9803F'], [38, '#8E7FC0', '#5B4F8E'], [68, '#FFF3E0', '#E8C9A0']].forEach(([x, b, d], k) => { const h = Math.sin(f * .12 + k * 2) > .4 ? 1 : 0; vuePx(g, CHAT_GOURMAND, x, 39 + h, { b, d }); });
    else for (const x of [14, 44, 72]) { g.rect(x, 40, 5, 4, '#6FBF9A'); g.rect(x, 40, 5, 1, '#C4F5B5'); if ((f >> 4) % 2) g.p(x + 2, 38, '#FFFFFF'); else g.p(x + 3, 37, '#FFFFFF'); } // les tasses de thé vert
  } },
  soucoupe: { w: 96, h: 48, fill: true, draw(g, f, n) { // la soucoupe patrouille pendant le travail et se pose pendant les pauses ; une vache fait un petit tour dans le rayon
    const w = studying(), b = onBreak(), t = vueEvent(9000), ev = t < 1, V = { w: '#FFFFFF', k: '#4B2A7A', p: '#FF9CC4' };
    const x = ev ? 26 : b ? 5 : Math.round(26 + Math.sin(f * (w ? .035 : .015)) * 24), y = ev ? 4 : b ? 24 : Math.round(6 + Math.sin(f * .08) * 1.6);
    vuePx(g, VACHE_PRE, 60, 35, V); vuePx(g, VACHE_PRE, 80, 39, V); if ((f >> 4) % 3 === 0) g.rect(70, 41, 2, 1, n ? '#3FA88A' : '#C4F0A6');
    if (ev) { const h = Math.sin(t * Math.PI), k = Math.min(1, h * 1.6); for (let j = 13; j < 44; j++) { const l = 3 + (j - 13) * .3; for (let i = Math.round(37 - l); i < 37 + l; i++) if ((i + j + (f >> 1)) % 2 === 0) g.p(i, j, j % 6 === (f >> 1) % 6 ? '#FFFFFF' : '#FFF0A0'); } vuePx(g, VACHE_PRE, 31 + Math.round(Math.sin(f * .3) * k * 2), Math.round(37 - k * 22), V); } else vuePx(g, VACHE_PRE, 38, 37, V);
    const L = ['#FF4FD8', '#FFD04F', '#4FE3FF']; vuePx(g, SOUCOUPE, x, y, { c: n ? '#8FF0FF' : '#A6E9FF', w: '#FFFFFF', g: b && !ev ? (n ? '#8FF0FF' : '#A6E9FF') : n ? '#C9A6FF' : '#A06FE8', k: b && !ev ? (n ? '#8FF0FF' : '#A6E9FF') : '#2D1A62', m: n ? '#C9BDEB' : '#D9D3EA', d: n ? '#7A6FC9' : '#9C8FD0', y: L[(f >> 2) % 3] });
    if (b && !ev) { g.rect(x + 4, y + 9, 1, 3, '#8E7FD0'); g.rect(x + 17, y + 9, 1, 3, '#8E7FD0'); const s = (f * .06) % 2, q = s < 1 ? s : 2 - s; [[27, 33], [53, 33]].forEach(([X, Y], k) => vuePx(g, EXTRATERRESTRE, X, Y + ((f >> 3) + k) % 2, { g: n ? '#C9A6FF' : '#A06FE8', k: n ? '#2D1A62' : '#FFFFFF', v: ['#FF4FD8', '#FFD04F'][k] })); g.rect(Math.round(34 + q * 17), Math.round(36 - Math.sin(q * Math.PI) * 9), 2, 2, '#FFD04F'); } // deux extraterrestres jouent au ballon
  } },
  echiquier: { w: 96, h: 48, fill: true, draw(g, f, n) { // les pièces sautent une par une pendant le travail et dansent toutes pendant les pauses ; la dame traverse le plateau
    const w = studying(), b = onBreak(), t = vueEvent(8000), W = { w: '#FFFFFF', d: '#C9BDEB', k: '#2D1A62', y: '#FFD04F' }, B = { w: n ? '#A85FE0' : '#8F4FD0', d: n ? '#6B2F9F' : '#5B2E96', k: '#FFFFFF', y: '#FF8FE6' };
    const J = [['t', 3, 27, 0], ['c', 15, 28, 0], ['r', 27, 25, 0], ['r', 60, 25, 1], ['c', 73, 28, 1], ['t', 84, 27, 1], ['p', 8, 37, 0], ['p', 22, 39, 0], ['p', 67, 39, 1], ['p', 81, 37, 1]], qui = Math.floor(f / 26) % J.length, s = (f % 26) / 26;
    J.forEach(([p, x, y, k], i) => { const h = b ? Math.round(Math.abs(Math.sin(f * .14 + i * .9)) * 3) : w && i === qui ? Math.round(Math.sin(Math.min(1, s * 1.6) * Math.PI) * 5) : 0; if (h > 1) g.rect(x + 1, y + PIECES_ECHECS[p].length - 1, PIECES_ECHECS[p][0].length - 2, 1, n ? '#35206F' : '#8F6FC9'); vuePx(g, PIECES_ECHECS[p], x + (b && (f >> 3) % 2 ? i % 2 : 0), y - h, k ? B : W); });
    const ev = t < 1, m = ev ? Math.min(1, t * 1.5) : 0, q = Math.sin(m * Math.PI); vuePx(g, PIECES_ECHECS.d, Math.round(38 + q * 14), Math.round(34 - Math.abs(Math.sin(m * Math.PI * 4)) * 6), W);
    if (ev) for (let k = 0; k < 26; k++) { const y = Math.round(-4 + t * 66 - k * 37 % 40 * .5); if (y > 0 && y < 47) g.rect((k * 23 + (f >> 2) % 2) % 96, y, 1 + k % 2, 1, ['#FF4FD8', '#FFD04F', '#4FCBF0', '#6FD98A'][k % 4]); }
  } },
  laverie: { w: 96, h: 48, fill: true, draw(g, f, n) { // les tambours tournent (plus vite pendant le travail) ; le chat attend sur une machine pendant les pauses ; le linge s'envole
    const w = studying(), C = ['#FF6FA8', '#FFD04F', '#7FD98A', '#FFFFFF', '#8F6FE0', '#FF934F'], t = vueEvent(8000), ev = t < 1;
    for (let k = 0; k < 4; k++) { const cx = 12.5 + k * 23, a = f * (w ? .22 : .07) * (k % 2 ? -1 : 1) + k; if (!(ev && k === 1)) for (let i = 0; i < 5; i++) { const A = a + i * 1.26, r = 3.4, x = Math.round(cx + Math.cos(A) * r - 1), y = Math.round(31.5 + Math.sin(A) * r - 1); g.rect(x, y, 3, 2, C[(i + k) % 6]); g.p(x + 1, y + 2, C[(i + k) % 6]); } g.rect(Math.round(cx) - 4, 27, 2, 1, '#FFFFFF'); g.p(Math.round(cx) - 5, 28, '#FFFFFF'); g.rect(Math.round(cx) + 6, 19, 2, 1, (f >> 3) % 4 === k ? '#7FFF9A' : '#FF4F8F'); }
    for (let k = 0; k < 7; k++) { const q = (f * .16 + k * 9) % 40, x = Math.round(8 + k * 13 + Math.sin(q * .3 + k) * 2), y = Math.round(38 - q); if (y > 2) { g.rect(x, y, 2, 2, n ? '#8FF0FF' : '#FFFFFF'); g.p(x + 1, y + 1, '#B5E3FF'); } }
    if (onBreak()) { vuePx(g, CHAT_BOULE, 76, 8, { b: '#FFB56B', k: '#2D1A62', p: '#FF8FC4', w: '#FFFFFF' }); if ((f >> 4) % 3) vuePx(g, LINGE[1], 14, 43 - ((f >> 3) % 2) * 2, { c: '#8F6FE0', w: '#FFD04F' }); } // une chaussette en liberté
    if (ev) for (let k = 0; k < 6; k++) { const q = t * 1.6 - k * .11; if (q < 0 || q > 1) continue; const x = Math.round(32 + q * (k % 2 ? 58 : -40) + Math.sin(q * 9 + k) * 3), y = Math.round(28 - Math.sin(q * Math.PI * .8) * 25 + k % 3 * 3); vuePx(g, LINGE[k % 3], x, y, { c: C[(k * 2 + 1) % 6 === 3 ? 0 : (k * 2 + 1) % 6], w: '#FFFFFF' }); }
  } },
  musee: { w: 96, h: 48, fill: true, draw(g, f, n) { // les visiteurs circulent pendant le travail ; le portrait fait des clins d'œil pendant les pauses ; le squelette descend de son socle
    const w = studying(), b = onBreak(), t = vueEvent(9000), ev = t < 1, cl = b && (f >> 3) % 5 === 0, K = '#2D1A62';
    g.rect(10, 14, 2, cl ? 1 : 2, K); g.rect(14, 14, 2, 2, K); g.rect(12, 17, 2, 1, '#FF8FC4'); if (b && (f >> 5) % 2) g.rect(12, 18, 2, 2, '#FF4F8F'); // le portrait
    for (const [x, y] of [[31, 13], [36, 16], [40, 17]]) if (((f >> 3) + x) % 4) g.rect(x, y, 1, 1, '#FFFFFF');
    const h = ev ? Math.sin(t * Math.PI) : 0, m = ev ? Math.round(h * 40) : 0, saut = ev ? Math.round(Math.abs(Math.sin(t * 34)) * 2) : b ? (f >> 4) % 2 : 0; vuePx(g, SQUELETTE, 64 - m, 19 + (h > .15 ? 5 : 0) - saut, { o: n ? '#F1E6FF' : '#B08F78', w: ev ? '#FF4FD8' : K }); 
    for (let k = 0; k < 4; k++) { const v = (f * (w ? .22 : .06) + k * 31) % 124 - 10, x = Math.round(k % 2 ? v : 86 - v), y = 36 + k % 2 * 2, p = (f >> 3) % 2; if (ev && h > .15 && Math.abs(x - 76 + m) < 14) continue; g.rect(x, y, 3, 1, ['#8A4B4A', '#FFC46B', '#4B2A5E', '#C9406F'][k]); g.rect(x, y + 1, 3, 2, '#F7C4A0'); g.rect(x - 1, y + 3, 5, 4, ['#4FCBF0', '#FF6FA8', '#7FD98A', '#FFD04F'][k]); g.rect(x + p, y + 7, 1, 2, K); g.rect(x + 2 - p, y + 7, 1, 2, K); }
  } },
  feuArtifice: { w: 96, h: 48, fill: true, draw(g, f, n) { // un bateau passe pendant le travail, des petites fusées pendant les pauses ; le grand bouquet
    const C = ['#FF4FD8', '#FFD04F', '#4FE3FF', '#7FE08A', '#FF934F'], T = n ? C : ['#E0309F', '#FFFFFF', '#5B3FD9', '#FFF0A0', '#FF5F5F'];
    const a = f * .02; g.p(28, 15, '#2D1A62'); for (let i = 1; i < 3; i++) g.p(Math.round(27.5 + Math.sin(a) * i), Math.round(14.5 - Math.cos(a) * i), '#2D1A62'); g.p(Math.round(27.5 + Math.sin(a / 12) * 1.6), Math.round(14.5 - Math.cos(a / 12) * 1.6), '#FF4F8F');
    const gerbe = (cx, cy, q, R, c) => { if (q < 0 || q > 1) return; if (q < .25) { const y = Math.round(36 - (36 - cy) * q * 4); g.rect(cx, y, 1, 3, '#FFF0B8'); return; } const p = (q - .25) / .75, r = R * (1 - (1 - p) ** 2), N = 16; for (let i = 0; i < N; i++) { const A = i / N * Math.PI * 2; for (const [v, d] of [[1, 0], [.72, 1], [.42, 2]]) if (p < .65 || (i + d + (f >> 1)) % 3 === 0) { const y = Math.round(cy + Math.sin(A) * r * v + p * p * 5); if (y < 36) g.p(Math.round(cx + Math.cos(A) * r * v), y, d === 1 ? '#FFFFFF' : T[(c + d) % 5]); if (y > 20 && y < 34 && d === 0) g.p(Math.round(cx + Math.cos(A) * r), 74 - y, T[c]); } } };
    if (studying()) { const x = Math.round((f * .25) % 120 - 18); g.rect(x, 41, 14, 3, '#FFFFFF'); g.rect(x + 1, 44, 12, 1, '#C9406F'); g.rect(x + 3, 39, 8, 2, n ? '#FFC46B' : '#8F6FE0'); g.rect(x + 9, 37, 2, 2, '#FF4F8F'); g.rect(x - 3, 44, 3, 1, '#FFFFFF'); }
    if (onBreak()) for (let k = 0; k < 2; k++) { const v = f / 46 + k * .5, i = Math.floor(v); gerbe([14, 78, 48, 62, 40][(i * 2 + k) % 5], 8 + (i * 3 + k * 4) % 7, v - i, 8, (i + k) % 5); }
    const t = vueEvent(9000); if (t < 1) [[14, 9, 0], [80, 8, .12], [52, 7, .24], [36, 12, .36], [66, 11, .44], [12, 7, .54], [48, 9, .6], [84, 10, .64]].forEach(([x, y, o], k) => gerbe(x, y, (t - o) / .36, 13, k % 5));
  } },
  bowling: { w: 96, h: 48, fill: true, draw(g, f, n) { // les boules roulent (plus vite pendant le travail) ; les quilles dansent pendant les pauses ; un strike géant
    const w = studying(), b = onBreak(), t = vueEvent(6000), ev = t < 1, P = { w: '#FFFFFF', r: '#FF4F6F', k: b ? '#2D1A62' : '#FFFFFF' };
    [26, 47.5, 69].forEach((cx, k) => { const c = ev && k === 1 ? 60 + t * 60 : b ? 90 : (f * (w ? 1 : .4) + k * 40) % 120, tombe = c >= 56 && c < 84, bas = c >= 84 && c < 92 ? Math.round((92 - c) * .8) : 0;
      for (let i = 0; i < 3; i++) { const X = Math.round(cx - 8 + i * 6), h = b ? Math.round(Math.abs(Math.sin(f * .16 + i + k)) * 2) : 0; if (!tombe) vuePx(g, QUILLE, X, 14 - h - bas, P); else if (c < 74) { const q = (c - 56) / 18, x = Math.round(X + (i - 1) * q * (ev && k === 1 ? 26 : 5)), y = Math.round(14 - Math.sin(q * Math.PI) * (ev && k === 1 ? 10 : 3) + q * (ev && k === 1 ? 14 : 3)); g.rect(x, y, 5, 2, '#FFFFFF'); g.rect(x + 1, y, 1, 2, '#FF4F6F'); } }
      if (c < 56) { const q = c / 56, y = 45 - q * 24, s = .5 + (y - 20) / 56, x = 48 + (k - 1) * 43 * s, r = 5.4 * s, C = [['#FF4FD8', '#A82F9A'], ['#4FCBF0', '#2D7FB5'], ['#7FD98A', '#2F9A62']][k]; for (let j = -5; j < 6; j++) for (let i = -5; i < 6; i++) if (Math.hypot(i, j) < r) g.p(Math.round(x + i), Math.round(y + j), i + j < -r * .7 ? '#FFFFFF' : i + j > r * .6 ? C[1] : C[0]); const A = f * .5; g.p(Math.round(x + Math.cos(A)), Math.round(y + Math.sin(A) * 1.6), '#2D1A62'); } });
    for (let x = 2; x < 96; x += 6) if (((x / 6 | 0) + (f >> 3)) % 3 === 0) { g.rect(x, 0, 2, 1, '#FFFFFF'); g.rect(x, 10, 2, 1, '#FFFFFF'); }
    if (ev) for (let k = 0; k < 22; k++) { const A = k * 2.4, r = t * (18 + k % 5 * 7), x = Math.round(48 + Math.cos(A) * r * 1.5), y = Math.round(20 + Math.sin(A) * r + t * t * 8); if (y < 47) g.rect(x, y, 2, 2, ['#FFD04F', '#FF4FD8', '#4FE3FF', '#7FE08A'][k % 4]); }
  } },
  pizzeria: { w: 96, h: 48, fill: true, draw(g, f, n) { // le pizzaïolo lance la pâte (plus vite pendant le travail) ; un chat goûte pendant les pauses ; une pizza géante jaillit du four
    const w = studying(), b = onBreak(), t = vueEvent(8000), pizza = (cx, cy, r, ro) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = Math.hypot(i, j); if (d > r) continue; const A = Math.atan2(j, i) + ro, m = Math.round(A / 1.05), p = Math.hypot(d * Math.cos(A - m * 1.05) - r * .55, d * Math.sin(A - m * 1.05)); g.p(Math.round(cx + i), Math.round(cy + j), d > r - 1.2 ? '#D98A4F' : p < r * .2 + .4 ? '#E8405F' : (i * 3 + j * 5 + 90) % 13 === 0 ? '#4FB56B' : '#FFD98A'); } };
    for (let i = 0; i < 7; i++) { const h = 3 + Math.round(Math.abs(Math.sin(f * .25 + i * 1.7)) * 3), x = 14 + i * 1.6; g.rect(Math.round(x), 32 - h, 2, h, '#FF7F3F'); g.rect(Math.round(x), 33 - Math.ceil(h / 2), 1, Math.ceil(h / 2) - 1, '#FFD04F'); }
    const p = (f * (w ? .055 : .025)) % 1, hy = Math.sin(p * Math.PI), L = Math.round(4 + hy * 4), bras = hy < .5 ? 2 : 0;
    vuePx(g, CHEF_SUSHI, 42, 25, { w: '#FFFFFF', r: '#5FB56B', h: '#4B2A5E', s: '#F7C4A0', k: '#2D1A62', m: '#C9406F', b: '#FF5F6F' }); g.rect(40, 26 + bras, 2, 7, '#FFFFFF'); g.rect(54, 26 + bras, 2, 7, '#FFFFFF'); g.rect(40, 24 + bras, 2, 2, '#F7C4A0'); g.rect(54, 24 + bras, 2, 2, '#F7C4A0');
    const y = Math.round(23 - hy * 16), ep = (f >> 2) % 2; g.rect(48 - L, y, L * 2, 2 + ep, '#FFF0CF'); g.rect(49 - L, y + 2 + ep, L * 2 - 2, 1, '#E8C48F'); // la pâte
    pizza(72, 35, 3, 0); g.rect(68, 36, 9, 2, '#FFFFFF');
    if (b) { vuePx(g, CHAT_BOULE, 80, 28, { b: '#FFB56B', k: '#2D1A62', p: '#FF8FC4', w: '#FFFFFF' }); if ((f >> 3) % 2) g.rect(80, 33, 3, 2, '#FFD98A'); }
    if (t < 1) { const x = 19 + t * 92, yy = 28 - Math.sin(Math.min(1, t * 1.15) * Math.PI) * 17 + t * 8; pizza(Math.round(x), Math.round(yy), Math.round(3 + Math.min(1, t * 4) * 6), f * .15); for (let k = 0; k < 6; k++) g.p(Math.round(x - 8 - k * 3), Math.round(yy + Math.sin(k + f * .4) * 5), ['#FFD04F', '#FF7F3F'][k % 2]); }
  } },
  carnaval: { w: 96, h: 48, fill: true, draw(g, f, n) { // les chars défilent ; danseurs et confettis pendant les pauses ; un chat-ballon géant survole la rue
    const w = studying(), b = onBreak(), t = vueEvent(9000), C = ['#FF4FD8', '#FFD04F', '#4FCBF0', '#7FD98A', '#FF7F5F'];
    for (let x = 0; x < 96; x += 5) { const y = Math.round(7 + 5 * Math.sin((x % 48) / 48 * Math.PI)), v = (f >> 3) % 2 && x % 2; g.rect(x, y, 5, 1, n ? '#C9BDEB' : '#8F6FC9'); g.rect(x + 1, y + 1, 3, 2, C[(x / 5) % 5]); g.rect(x + 2 - (v ? 1 : 0), y + 3, 1, 1, C[(x / 5) % 5]); }
    for (let k = 0; k < 3; k++) { const x = Math.round((f * (w ? .3 : .12) + k * 46) % 138 - 30), c = [['#FF6FB5', '#C93F85'], ['#5BB8F0', '#2F7FC0'], ['#A97FF0', '#7048C0']][k], h = (f >> 3) % 2;
      if (k === 1) vuePx(g, COURONNE_CHAR, x + 5, 27 - h, { y: '#FFD04F', o: '#E09A2F', p: '#FF4FD8', c: '#4FE3FF' }); else vuePx(g, CANARD_CHAR, x + 5, 24 - h, { y: k ? '#8FE0C4' : '#FFD04F', o: k ? '#FFD04F' : '#FF7F3F', k: '#2D1A62', w: '#FFFFFF' });
      g.rect(x, 34, 25, 6, c[0]); g.rect(x, 40, 25, 1, c[1]); for (let i = 0; i < 5; i++) { g.rect(x + i * 5, 34, 3, 2, '#FFFFFF'); g.rect(x + 1 + i * 5, 37, 2, 2, ((f >> 2) + i) % 2 ? '#FFF0B8' : c[1]); } for (const q of [4, 17]) { g.rect(x + q, 40, 4, 4, '#2D1A62'); g.rect(x + q + 1, 41, 2, 2, '#FFD04F'); } }
    for (let k = 0; k < 8; k++) { const x = 3 + k * 12, h = b ? Math.round(Math.abs(Math.sin(f * .2 + k)) * 3) : 0; g.rect(x + 1, 43 - h, 3, 2, ['#8A4B4A', '#FFC46B', '#4B2A5E'][k % 3]); g.rect(x + 1, 45 - h, 3, 1, '#F7C4A0'); g.rect(x, 46 - h, 5, 2 + h, C[k % 5]); if (b) { g.rect(x - 1, 43 - h, 1, 3, '#F7C4A0'); g.rect(x + 5, 43 - h, 1, 3, '#F7C4A0'); } }
    for (let k = 0; k < (b || t < 1 ? 34 : 8); k++) { const y = (f * (.3 + k % 4 * .08) + k * 13) % 50; g.rect(Math.round((k * 29 + Math.sin(y * .3 + k) * 3 + 96) % 96), Math.round(y), 1, 1 + k % 2, C[k % 5]); }
    if (t < 1) { const x = Math.round(98 - t * 128), y = Math.round(9 + Math.sin(t * 14) * 2); vuePx(g, CHAT_BALLON, x, y, { m: '#FF8FC9', l: '#E0559A', k: '#2D1A62', p: '#FFFFFF' }); for (const q of [5, 14, 19]) for (let j = 0; j < 22; j += 2) g.p(x + q + Math.round(Math.sin(j * .3 + t * 9)), y + 9 + j, n ? '#FFFFFF' : '#8F6FC9'); }
  } },
  montagnesRusses: { w: 96, h: 48, fill: true, draw(g, f, n) { // le train file sur le rail (plus vite pendant le travail) ; ballons et bras levés pendant les pauses ; un train-fusée doré
    const w = studying(), b = onBreak(), t = vueEvent(5000), C = ['#FF4F8F', '#4FCBF0', '#FFC93C', '#7FD98A'];
    const wagon = (x, c, d, bras) => { const y = Math.round(RAIL(x)) - 5; g.rect(Math.round(x) - 3, y + 1, 7, 3, c); g.rect(Math.round(x) - 3, y + 3, 7, 1, d); g.rect(Math.round(x) - 2, y + 4, 2, 1, '#2D1A62'); g.rect(Math.round(x) + 2, y + 4, 2, 1, '#2D1A62'); g.rect(Math.round(x) - 1, y - 2, 3, 1, '#8A4B4A'); g.rect(Math.round(x) - 1, y - 1, 3, 2, '#F7C4A0'); if (bras) { g.rect(Math.round(x) - 2, y - 4, 1, 3, '#F7C4A0'); g.rect(Math.round(x) + 2, y - 4, 1, 3, '#F7C4A0'); } };
    const x0 = (f * (w ? 1.1 : .5)) % 150 - 10; for (let k = 0; k < 4; k++) { const x = x0 - k * 8.5; if (x > -5 && x < 101) wagon(x, C[k], ['#B8325F', '#2D86C0', '#D9883A', '#3FA568'][k], b || RAIL(x + 2) > RAIL(x) + .5); }
    if (b) for (let k = 0; k < 6; k++) { const q = (f * .2 + k * 8) % 52, x = Math.round(6 + k * 17 + Math.sin(q * .2 + k) * 3), y = Math.round(44 - q); g.rect(x - 1, y, 4, 4, C[k % 4]); g.rect(x, y - 1, 2, 6, C[k % 4]); g.p(x, y, '#FFFFFF'); g.rect(x + 1, y + 5, 1, 4, n ? '#C9BDEB' : '#8F7FD0'); }
    for (let k = 0; k < 5; k++) { const v = (f * .1 + k * 23) % 104 - 4, x = Math.round(k % 2 ? v : 96 - v); g.rect(x, 41, 2, 1, ['#8A4B4A', '#FFC46B', '#4B2A5E'][k % 3]); g.rect(x, 42, 2, 1, '#F7C4A0'); g.rect(x, 43, 2, 3, C[(k + 1) % 4]); }
    if (t < 1) { const x = -10 + t * 130; for (let k = 0; k < 14; k++) { const q = x - 6 - k * 2.5; if (q > 0 && q < 96) g.rect(Math.round(q), Math.round(RAIL(q)) - 3 + (hash2(k, f >> 1) % 5) - 2, 2, 1, ['#FFF3B0', '#FFC93C', '#FF7F3F'][k % 3]); } if (x > -4 && x < 100) { const y = Math.round(RAIL(x)) - 7; g.rect(Math.round(x) - 6, y + 1, 11, 4, '#FFD04F'); g.rect(Math.round(x) + 5, y + 2, 2, 2, '#FF4F6F'); g.rect(Math.round(x) - 8, y - 1, 2, 6, '#FF4F6F'); g.rect(Math.round(x) - 6, y + 5, 11, 1, '#D9883A'); g.rect(Math.round(x), y + 1, 3, 2, '#8FF0FF'); } }
  } },
  mondeFourmis: { w: 96, h: 48, fill: true, draw(g, f, n) { // les fourmis transportent des miettes (plus vite pendant le travail) ; bal dans les salles pendant les pauses ; un cookie géant arrive
    const w = studying(), b = onBreak(), t = vueEvent(9000), K = '#4B1F3F', C = ['#FF6FA8', '#FFD04F', '#7FD98A', '#4FCBF0'];
    const fourmi = (x, y, s, m) => { x = Math.round(x); y = Math.round(y); const X = (i, w) => s > 0 ? x + i : x - i - w + 1, p = (f >> 2) % 2; g.rect(X(-4, 3), y - 1, 3, 2, '#A8405F'); g.rect(X(-1, 2), y, 2, 1, K); g.rect(X(1, 2), y - 1, 2, 2, '#A8405F'); g.p(X(2, 1), y - 1, '#FFFFFF'); g.p(X(3, 1), y - 2, K); g.p(X(-3 + p, 1), y + 1, K); g.p(X(p, 1), y + 1, K); if (m) g.rect(x - 1, y - 4, 3, 3, m); };
    for (const [x, y, k] of [[22, 40, 0], [25, 42, 0], [28, 41, 0], [31, 42, 0], [34, 40, 0], [24, 38, 0]]) { g.rect(x, y, 2, 2, '#FFFFFF'); g.p(x + 1, y + 1, '#E3CFF0'); } // les œufs
    for (const [x, c] of [[82, '#FF6FA8'], [87, '#B07AF0']]) { g.rect(x, 24, 1, 3, '#FFFFFF'); g.rect(x - 1, 22, 3, 2, c); g.p(x, 22, '#FFFFFF'); } g.rect(47, 22, 3, 2, '#FF5F6F'); g.rect(51, 21, 3, 3, '#FFD04F'); g.rect(55, 22, 2, 2, '#7FD98A'); // champignons et réserves
    if (b) { for (const [i, [cx, cy]] of [[12, 21], [19, 21], [50, 18], [84, 19]].entries()) fourmi(cx + ((f >> 3) % 2 ? 1 : -1), cy - Math.round(Math.abs(Math.sin(f * .2 + i)) * 2), (f >> 3) % 2 ? 1 : -1); for (let k = 0; k < 5; k++) { const q = (f * .1 + k * 3) % 10; g.rect(10 + k * 3, Math.round(23 - q * .6), 1, 2, C[k % 4]); } }
    GALERIES.forEach((G, k) => { const L = G.slice(1).map((p, i) => Math.hypot(p[0] - G[i][0], p[1] - G[i][1])), T = L.reduce((a, c) => a + c, 0); for (let i = 0; i < 2; i++) { let q = (f * (w ? .4 : .15) + i * T + k * 9) % (T * 2), s = 1; if (q > T) { q = T * 2 - q; s = -1; } let j = 0; while (j < L.length - 1 && q > L[j]) q -= L[j++]; const r = q / L[j], x = G[j][0] + (G[j + 1][0] - G[j][0]) * r, y = G[j][1] + (G[j + 1][1] - G[j][1]) * r; fourmi(x, y, (G[j + 1][0] - G[j][0]) * s, s > 0 && (i + k) % 2 === 0 ? C[(i + k) % 4] : 0); } });
    const h = b ? Math.round(Math.abs(Math.sin(f * .15))) : 0; g.rect(70, 38 - h, 7, 4, n ? '#C05FB0' : '#8F3F6F'); g.rect(77, 38 - h, 3, 3, n ? '#C05FB0' : '#8F3F6F'); g.rect(80, 36 - h, 4, 4, n ? '#C05FB0' : '#8F3F6F'); g.p(82, 37 - h, '#FFFFFF'); g.rect(80, 34 - h, 4, 1, '#FFD04F'); g.p(80, 33 - h, '#FFD04F'); g.p(83, 33 - h, '#FFD04F'); g.rect(71, 38 - h, 1, 4, n ? '#F2A6DC' : '#C26F9A'); g.rect(74, 38 - h, 1, 4, n ? '#F2A6DC' : '#C26F9A'); // la reine
    if (t < 1) { const x = Math.round(-14 + t * 124); for (let j = -5; j < 6; j++) for (let i = -8; i < 9; i++) if (Math.hypot(i / 1.6, j) < 5) g.p(x + i, 1 + j + 1, Math.hypot(i / 1.6, j) > 4.2 ? '#B5703F' : [[-4, -1], [1, -2], [4, 1], [-1, 2], [-5, 2], [2, 3]].some(([p, q]) => Math.abs(i - p) < 1.2 && Math.abs(j - q) < 1) ? '#6B3428' : '#E8AD6B'); for (const i of [-6, 4]) fourmi(x + i, 8, 1); }
  } },
  theatre: { w: 96, h: 48, fill: true, draw(g, f, n) { // le ballet pendant le travail ; l'entracte (rideau fermé, un chat curieux) pendant les pauses ; pluie de roses à la fin
    const b = onBreak(), t = vueEvent(6000), L = b && t >= 1 ? 48 : 13, R = (c, d) => { for (let x = 0; x < L; x++) { const o = Math.round(Math.sin(f * .04 + x * .3) * .6), h = Math.ceil(6 + Math.abs(Math.sin(x * .262)) * 3), H = Math.ceil(6 + Math.abs(Math.sin((95 - x) * .262)) * 3), k = (x + o + 60) % 6; const C = k < 2 ? c : k === 5 ? (n ? '#6B0F3A' : '#B52A4C') : d; g.rect(x, h, 1, 38 - h, C); g.rect(95 - x, H, 1, 38 - H, C); } g.rect(0, 37, L, 1, '#FFC46B'); g.rect(96 - L, 37, L, 1, '#FFC46B'); };
    const pal = c => ({ s: '#F7C4A0', h: '#6B3A4E', k: '#2D1A62', p: c, w: n ? '#FFD9F2' : '#FFFFFF' });
    if (L < 48) { const x = Math.round(48 + Math.sin(f * .025) * 22), p = Math.floor(f / 8) % 2, y = Math.round(23 - Math.abs(Math.sin(f * .1)) * 2); for (let j = 0; j < 4; j++) g.rect(x - [4, 7, 7, 4][j], 34 + j, [9, 15, 15, 9][j], 1, n ? '#FFE3A6' : '#FFF3C4'); vuePx(g, DANSEUSE[p], x - 4, y, pal('#FF6FB0'));
      if (t < 1) { vuePx(g, DANSEUSE[1 - p], 20, y, pal('#8F7FF0')); vuePx(g, DANSEUSE[1 - p], 67, y, pal('#4FCBF0')); for (let k = 0; k < 16; k++) { const q = (t * 3 + k * .19) % 1, X = 14 + (k * 29) % 68, Y = Math.round(9 + q * 26); g.rect(X, Y, 2, 2, ['#FF4F7F', '#FFB5DA', '#FFFFFF'][k % 3]); g.p(X + 1, Y + 2, '#4FA56A'); } } }
    R(n ? '#C93A6B' : '#F2708A', n ? '#A81F55' : '#D94862');
    if (L === 48) { const q = Math.sin(f * .03) > -.3 ? 0 : 4; vuePx(g, CHAT_BOULE.slice(0, 7), 27 + q, 29, { b: '#FFB56B', k: '#2D1A62', p: '#FF8FC9', w: '#FFFFFF' }); for (let j = 0; j < 9; j++) { const w = [1, 1, 2, 9, 7, 5, 5, 6, 2][j]; g.rect(70 - (w >> 1), 15 + j, w, 1, '#FFC93C'); } }
    for (let k = 0; k < 9; k++) { const x = 3 + k * 11, y = 43 - (t < 1 || b ? Math.round(Math.abs(Math.sin(f * .12 + k * 1.7))) : 0), C = n ? ['#4B2A8F', '#7A3F9F', '#35206F'][k % 3] : ['#5B3A8F', '#A85F9F', '#4B2A7A'][k % 3]; g.rect(x, y, 5, 5, C); g.rect(x + 1, y - 1, 3, 1, C); if (k % 3 === 1) { g.p(x, y - 1, C); g.p(x + 4, y - 1, C); } if (t < 1) { g.rect(x - 1, y - 2, 1, 4, '#F7C4A0'); g.rect(x + 5, y - 2, 1, 4, '#F7C4A0'); } }
  } },
  courseEscargots: { w: 96, h: 48, fill: true, draw(g, f, n) { // quatre escargots font la course (tout doucement) ; goûter de salade pendant les pauses ; un escargot-fusée doré
    const w = studying(), b = onBreak(), t = vueEvent(5000), C = [['#FF6FA8', '#FFC4DF'], ['#4FBFF0', '#C4EEFF'], ['#FFB53F', '#FFE9A6'], ['#9A7FF0', '#DDD0FF']], P = ['#FFB56B', '#C9BDEB', '#FF8FC9', '#8A5A4A', '#FFFFFF', '#7FD98A'];
    for (let r = 0; r < 2; r++) for (let k = 0; k < 11; k++) { if ((k * 5 + r) % 7 === 3) continue; const x = 2 + k * 9 - r * 3, y = (r ? 16 : 9) - (b || t < 1 ? Math.round(Math.abs(Math.sin(f * .16 + k * 2 + r))) : 0), c = P[(k * 3 + r) % 6]; if (x % 24 > 20 || x < 1) continue; g.rect(x, y, 4, 4, c); g.p(x, y - 1, c); g.p(x + 3, y - 1, c); g.p(x + 1, y + 1, '#2D1A62'); g.p(x + 3, y + 1, '#2D1A62'); if (k % 4 === 0) { g.rect(x + 5, y - 1, 1, 4, '#FFFFFF'); g.rect(x + 6, y - 1, 2, 2, C[k % 4 === 0 ? (k >> 2) % 4 : 0][0]); } }
    for (let k = 0; k < 4; k++) { const v = b ? 0 : (w ? .11 : .06) * (1 + [.2, 0, .35, .1][k]), x = Math.round((b ? 14 + k * 19 : (f * v + k * 27) % 108 - 10) + (b ? 0 : Math.sin(f * .15 + k) * .6)), y = 25 + k * 5; vuePx(g, ESCARGOT_COURSE, x, y, { b: n ? '#FFD9A8' : '#F2B98A', c: C[k][0], C: C[k][1], k: '#2D1A62' }); if (b) { g.rect(x + 11, y + 2, 5, 3, '#4FB56A'); g.rect(x + 12, y + 1, 3, 2, '#A6E87F'); if ((f >> 3) % 6 === k) g.p(x + 10, y + 1, '#A6E87F'); } }
    if (t < 1) { const x = Math.round(-16 + t * 130), y = 32; for (let k = 0; k < 14; k++) g.rect(x - 3 - k * 2, y + 1 + hash2(k, f >> 1) % 4, 2, 1, ['#FFF3B0', '#FFC93C', '#FF7F3F'][k % 3]); vuePx(g, ESCARGOT_COURSE, x, y, { b: '#FFE9A6', c: '#E89A2F', C: '#FFD04F', k: '#2D1A62' }); g.rect(x - 2, y + 2, 2, 3, '#FF4F6F'); for (let k = 0; k < 12; k++) g.p((k * 17 + 7) % 96, Math.round((t * 60 + k * 9) % 46), C[k % 4][0]); }
  } },
  camionGlaces: { w: 96, h: 48, fill: true, draw(g, f, n) { // la file avance et chacun repart avec son cornet ; dégustation sur l'herbe pendant les pauses ; un cornet géant en parachute
    const w = studying(), b = onBreak(), t = vueEvent(8000), P = ['#FFB56B', '#C9BDEB', '#FF8FC9', '#FFFFFF', '#8A5A4A', '#7FD98A'], G = ['#FF8FC4', '#8FE3C4', '#FFE27A', '#B98CFF', '#FF934F', '#4FCBF0'];
    const bete = (x, y, k, s, cornet) => { x = Math.round(x); y = Math.round(y); const c = P[k]; g.rect(x, y, 5, 6, c); g.p(x, y - 1, c); g.p(x + 4, y - 1, c); g.p(x + (s > 0 ? 2 : 0), y + 2, '#2D1A62'); g.p(x + (s > 0 ? 4 : 2), y + 2, '#2D1A62'); g.p(x, y + 6, '#2D1A62'); g.p(x + 4, y + 6, '#2D1A62'); if (cornet) { const X = x + (s > 0 ? 5 : -3); g.rect(X, y, 3, 2, G[k]); g.p(X + 1, y - 1, G[k]); g.rect(X, y + 2, 3, 1, '#E8A25F'); g.p(X + 1, y + 3, '#E8A25F'); } };
    const v = Math.round(Math.sin(f * .12)); g.rect(56 + v, 19, 6, 7, '#5B6FC0'); g.rect(57 + v, 21, 4, 5, '#FFFFFF'); g.p(57 + v, 20, '#FFFFFF'); g.p(60 + v, 20, '#FFFFFF'); g.p(59 + v, 22, '#FF9A3C'); g.rect(56 + v, 18, 6, 1, '#FFFFFF'); // le marchand est un pingouin
    for (let k = 0; k < 4; k++) { g.rect(49 + k * 5 + (k > 1 ? 2 : 0), 24, 3, 1, G[k]); g.rect(50 + k * 5 + (k > 1 ? 2 : 0), 25, 1, 1, '#E8A25F'); }
    if (b) for (let k = 0; k < 6; k++) bete([2, 12, 22, 32, 58, 84][k], 38 - Math.round(Math.abs(Math.sin(f * .12 + k * 1.3)) * 2), k, k % 2 ? -1 : 1, 1);
    else for (let k = 0; k < 6; k++) { const q = (f * (w ? .0022 : .0012) + k / 6) % 1; if (q < .55) bete(-8 + Math.min(1, q / .48) * 44, 33 - Math.round(Math.abs(Math.sin(f * .2 + k)) * .8), k, 1, 0); else bete(37 - (q - .55) / .45 * 48, 40 - Math.round(Math.abs(Math.sin(f * .2 + k)) * .8), k, -1, 1); }
    for (let k = 0; k < 3; k++) { const q = (f * .015 + k / 3) % 1; g.rect(Math.round(70 + Math.sin(q * 6 + k) * 3 + k * 4), Math.round(9 - q * 9), 1, 3, n ? '#FFB5EE' : '#8F5FC4'); g.rect(Math.round(69 + Math.sin(q * 6 + k) * 3 + k * 4), Math.round(11 - q * 9), 2, 1, n ? '#FFB5EE' : '#8F5FC4'); } // la musique du camion
    if (t < 1) { const x = Math.round(22 + Math.sin(t * 9) * 5), y = Math.round(-26 + t * 80); for (let j = 0; j < 5; j++) { const h = [4, 6, 8, 8, 9][j]; for (let i = -h; i < h; i++) g.p(x + i, y + j, Math.floor((i + 9) / 3) % 2 ? '#FF6FA8' : '#FFFFFF'); } for (let j = 0; j < 5; j++) { g.p(x - 8 + j, y + 5 + j, '#C9BDEB'); g.p(x + 7 - j, y + 5 + j, '#C9BDEB'); } for (let j = -4; j < 5; j++) for (let i = -5; i < 6; i++) if (Math.hypot(i, j) < 5) g.p(x + i, y + 12 + j, i + j < -4 ? '#FFFFFF' : (i * 3 + j * 5 + 40) % 11 === 0 ? '#4FCBF0' : j > 1 ? '#8A4B4A' : '#FF8FC4'); for (let j = 0; j < 9; j++) { const h = 4 - (j >> 1); g.rect(x - h, y + 16 + j, h * 2 + 1, 1, j % 3 === 0 ? '#C97F3F' : '#F2B56B'); } }
  } },
  salonToilettage: { w: 96, h: 48, fill: true, draw(g, f, n) { // un chien au bain, un chat sous le séchoir, un mouton qu'on brosse ; bulles partout pendant les pauses ; un canard géant sur la mousse
    const w = studying(), b = onBreak(), t = vueEvent(6000), v = w ? .3 : .12, K = '#2D1A62';
    const y = 21 + Math.round(Math.sin(f * v * .5)); g.rect(15, y, 10, 8, '#D99A6B'); g.rect(13, y + 1, 3, 5, '#A8694F'); g.rect(24, y + 1, 3, 5, '#A8694F'); g.p(17, y + 3, K); g.p(22, y + 3, K); g.rect(19, y + 5, 2, 1, K); for (const [i, j, r] of [[15, 0, 2], [19, -2, 3], [23, 0, 2]]) g.rect(i - 1, y + j - 1, r + 1, r, '#FFFFFF'); // le chien et sa mousse
    for (let k = 0; k < 9; k++) g.rect(7 + k * 3, 27 + Math.round(Math.sin(f * .08 + k)), 4, 2, k % 3 ? '#FFFFFF' : n ? '#D9D0F5' : '#E3F5FC'); const B = Math.round(Math.sin(f * v) * 4); g.rect(18 + B, y - 4, 6, 2, '#4FCBF0'); g.rect(19 + B, y - 2, 4, 1, '#FFFFFF');
    for (let k = 0; k < 4; k++) { const q = (f * .1 + k * 3) % 10; g.p(10 + k % 3, Math.round(19 + q), '#8FE3FF'); } // la douche
    g.rect(42, 19, 13, 5, '#FF8FC4'); g.rect(44, 17, 9, 2, '#FF8FC4'); g.rect(44, 18, 3, 1, '#FFFFFF'); g.rect(56, 20, 1, 19, n ? '#B9AEE0' : '#A79CD0'); g.rect(44, 24, 9, 9, '#C9BDEB'); g.p(44, 23, '#C9BDEB'); g.p(46, 27, K); g.p(51, 27, K); g.p(48, 29, '#FF8FC9'); g.rect(43, 31, 11, 2, '#FFFFFF'); for (let k = 0; k < 3; k++) if ((f >> 2) % 3 === k) g.rect(45 + k * 3, 24, 2, 1, '#FFC46B'); // le chat sous le casque
    const R = 6.2 + Math.sin(f * .03) * 1.6; for (let j = -8; j < 8; j++) for (let i = -9; i < 10; i++) { const d = Math.hypot(i, j * 1.1) + Math.sin(Math.atan2(j, i) * 8) * .7; if (d < R) g.p(78 + i, 24 + j, i + j > 5 ? (n ? '#C9BDEB' : '#E3D9F5') : '#FFFFFF'); } g.rect(75, 21, 6, 6, '#5B4A85'); g.p(76, 23, '#FFFFFF'); g.p(79, 23, '#FFFFFF'); g.rect(75, 30, 2, 1, '#5B4A85'); g.rect(80, 30, 2, 1, '#5B4A85'); const M = Math.round(Math.sin(f * v) * 3); g.rect(87, 22 + M, 2, 5, '#FF934F'); g.rect(86, 22 + M, 1, 5, '#FFFFFF'); // le mouton gonfle sous la brosse
    for (let k = 0; k < (b ? 16 : 5); k++) { const q = (f * .12 + k * 23) % 52, x = Math.round((b ? (k * 37) % 92 : 8 + k * 5) + Math.sin(q * .2 + k) * 2), Y = Math.round((b ? 46 : 27) - q), r = 2 + k % 2; g.rect(x, Y, r, r, k % 3 ? '#BFEFFF' : '#FFC9EC'); g.p(x, Y, '#FFFFFF'); }
    if (t < 1) { const x = Math.round(-20 + t * 136), y = 31 + Math.round(Math.sin(f * .15)); for (let j = -5; j < 6; j++) for (let i = -9; i < 10; i++) if (Math.hypot(i / 1.8, j) < 5) g.p(x + i, y + 6 + j, j > 2 ? '#F2A83A' : '#FFD84F'); for (let j = -5; j < 6; j++) for (let i = -5; i < 6; i++) if (Math.hypot(i, j) < 5) g.p(x + 5 + i, y - 2 + j, i + j < -4 ? '#FFF3B0' : '#FFD84F'); g.rect(x + 10, y - 2, 4, 2, '#FF7F3F'); g.rect(x + 6, y - 4, 2, 2, K); g.p(x + 6, y - 4, '#FFFFFF'); g.rect(x - 4, y + 5, 6, 2, '#F2A83A'); for (let k = 0; k < 10; k++) g.rect(x - 14 + k * 3, y + 11 + Math.round(Math.sin(f * .2 + k)), 4, 3, k % 3 ? '#FFFFFF' : '#D3F1FB'); }
  } },
  bateauxPapier: { w: 96, h: 48, fill: true, draw(g, f, n) { // des bateaux en papier descendent le ruisseau, plus vite pendant le travail ; lanternes flottantes et grenouilles pendant les pauses ; un cygne en papier géant
    const w = studying(), b = onBreak(), t = vueEvent(7000), C = ['#FF8FC4', '#8FE3C4', '#FFE27A', '#B98CFF'];
    for (let k = 0; k < 4; k++) { const x = Math.round((f * (w ? .16 : .06) * (1 + k * .12) + k * 31) % 116 - 14), y = [20, 32, 25, 35][k] + Math.round(Math.sin(f * .08 + k * 2)); g.rect(x - 2, y + 7, 14, 1, n ? '#C4E3FF' : '#FFFFFF'); vuePx(g, BATEAU_PAPIER, x, y, { w: '#FFFFFF', l: n ? '#B9C4F0' : '#D3DDF5', c: C[k] }); if (n) g.p(x + 5, y - 1, '#FFE3A6'); }
    for (let k = 0; k < 3; k++) { const x = [6, 60, 84][k], y = [39, 40, 37][k]; g.rect(x - 1, y + 3, 9, 1, n ? '#2A8F7A' : '#5FBF7F'); const h = b && (f * .04 + k) % 2 < 1 ? Math.round(Math.sin((f * .04 + k) % 1 * Math.PI) * 5) : 0; g.rect(x + 1, y - h, 5, 3, '#6FCB6A'); g.p(x + 1, y - 1 - h, '#6FCB6A'); g.p(x + 5, y - 1 - h, '#6FCB6A'); g.p(x + 1, y - h, '#2D1A62'); g.p(x + 5, y - h, '#2D1A62'); g.rect(x + 2, y + 2 - h, 3, 1, '#C4F0A6'); }
    for (let k = 0; k < 7; k++) { const q = (f * .05 + k * 9) % 60; g.p(Math.round((k * 17 + q * .8) % 96), Math.round(q * .8), k % 2 ? '#FFB5DA' : '#FFFFFF'); } // pétales
    if (b) for (let k = 0; k < 7; k++) { const x = Math.round((k * 14 + 5 + f * .03) % 98 - 1), y = 23 + (k * 5) % 14 + Math.round(Math.sin(f * .06 + k)); g.rect(x, y, 3, 3, '#FFC46B'); g.p(x + 1, y + 1, '#FFFFFF'); g.rect(x - 1, y + 3, 5, 1, C[k % 4]); }
    if (t < 1) { const x = Math.round(-24 + t * 128), y = 22 + Math.round(Math.sin(f * .07)), P = n ? '#E3DBFA' : '#E3E9FA'; for (let j = 0; j < 9; j++) { g.rect(x + (j >> 1), y + 8 + j, 22 - j, 1, j > 5 ? P : '#FFFFFF'); } for (let j = 0; j < 10; j++) g.rect(x + 2 + j, y - 1 + j, 1, 10 - j, j % 3 === 0 ? P : '#FFFFFF'); g.rect(x + 17, y - 5, 3, 14, '#FFFFFF'); g.rect(x + 19, y - 4, 1, 13, P); g.rect(x + 17, y - 7, 5, 3, '#FFFFFF'); g.rect(x + 22, y - 6, 3, 2, '#FF934F'); g.p(x + 20, y - 6, '#2D1A62'); g.rect(x - 2, y + 17, 26, 1, n ? '#C4E3FF' : '#FFFFFF'); }
  } },
  cuisineSorciere: { w: 96, h: 48, fill: true, draw(g, f, n) { // le chaudron bout, plus fort pendant le travail ; le balai danse et le chat dort pendant les pauses ; la potion explose en étoiles
    const w = studying(), b = onBreak(), t = vueEvent(5000), V = t < 1 ? ['#FF8FE6', '#FF4FD8'] : ['#A6F2B0', '#5FD98A'];
    for (let k = 0; k < 9; k++) { const h = 2 + hash2(k, f >> 2) % (w ? 5 : 3); g.rect(27 + k * 1.6 | 0, 38 - h, 2, h, k % 3 ? '#FF934F' : '#FFD04F'); } vuePx(g, CHAUDRON_VUE, 26, 24, { k: n ? '#3F3580' : '#3A2D6B', l: V[0] }); g.rect(29, 28, 1, 2, '#8F82D9');
    for (let k = 0; k < (w ? 7 : 3); k++) { const q = (f * (w ? .14 : .07) + k * 3.1) % 14, x = Math.round(33 + Math.sin(k * 2.4 + q * .3) * 6), r = 1 + k % 3; g.rect(x, Math.round(24 - q), r, r, V[k % 2]); if (r > 1) g.p(x, Math.round(24 - q), '#FFFFFF'); }
    const s = Math.round(Math.sin(f * (w ? .12 : .05)) * 3); if (!b) { g.rect(33 + s, 17, 1, 8, '#C98F5F'); g.rect(33 + s, 15, 1, 2, '#E3B08A'); }
    const S = b ? 0 : Math.round(Math.sin(f * .06)); g.rect(18, 26, 6, 12, '#6B3FA8'); g.rect(17, 32, 8, 7, '#6B3FA8'); g.rect(18, 20, 6, 6, '#A6E39A'); g.rect(17, 21, 1, 6, '#FF934F'); g.rect(23, 25, 1, 2, '#FF934F'); g.p(21, 22, '#2D1A62'); g.p(23, 22, '#2D1A62'); g.rect(24, 23, 1, 1, '#7FC97F'); g.rect(15, 19, 12, 1, '#4B2A8F'); g.rect(17, 17, 8, 2, '#4B2A8F'); g.rect(17, 18, 8, 1, '#FFC46B'); g.rect(18, 14, 5, 3, '#4B2A8F'); g.rect(17 + S, 11, 3, 3, '#4B2A8F'); g.rect(24, 27, 3, 2, '#A6E39A'); // la sorcière
    const D = b ? Math.sin(f * .1) : 0, bx = Math.round(52 + D * 3), by = Math.round(b ? 15 - Math.abs(D) * 2 : 18); g.rect(bx, by, 1, 14, '#C98F5F'); g.rect(bx - 1, by + 14, 3, 2, '#E8508F'); g.rect(bx - 2, by + 16, 5, 5, '#FFC46B'); g.p(bx - 1, by + 19, '#D98F35'); g.p(bx + 1, by + 18, '#D98F35');
    const K = n ? '#5B4AA8' : '#3A2D6B'; g.rect(80, 30, 7, 3, K); g.rect(78, 28, 4, 4, K); g.p(78, 27, K); g.p(81, 27, K); g.rect(87, 27 + (Math.sin(f * .05) > 0 ? 0 : 1), 1, 4, K); if (b) { g.p(78, 30, '#C9BDEB'); g.p(80, 30, '#C9BDEB'); const q = (f * .05) % 8; g.rect(75 - Math.round(q / 3), Math.round(26 - q), 2, 1, n ? '#FFFFFF' : '#8F6FC4'); g.p(76 - Math.round(q / 3), Math.round(27 - q), n ? '#FFFFFF' : '#8F6FC4'); } else { g.p(78, 29, '#FFE27A'); g.p(80, 29, '#FFE27A'); } // le chat noir
    if (t < 1) for (let k = 0; k < 26; k++) { const A = k * 2.4, d = t * (22 + k % 5 * 9), x = Math.round(34 + Math.cos(A) * d), y = Math.round(22 + Math.sin(A) * d * .6 + t * t * 12), c = ['#FFE27A', '#FF8FE6', '#8FF0FF', '#A6F2B0'][k % 4]; g.p(x, y, '#FFFFFF'); g.p(x - 1, y, c); g.p(x + 1, y, c); g.p(x, y - 1, c); g.p(x, y + 1, c); }
  } },
  jeuRetro: { w: 96, h: 48, fill: true, draw(g, f, n) { // le pingouin court et saute de bloc en bloc ; danse de la victoire aux pauses ; une étoile géante traverse le niveau
    const b = onBreak(), t = vueEvent(6000), P = { k: '#4F63B5', w: '#FFFFFF', x: '#2D1A62', o: '#FF9A3C', r: '#FF4F7F' };
    for (const [x, y, k] of [[17, 20, 0], [24, 20, 1], [31, 20, 2], [41, 15, 3], [48, 15, 4], [71, 21, 5], [78, 21, 6]]) { const q = (f + k * 2) % 12, w = q < 5 ? 3 : q < 7 ? 2 : q < 9 ? 1 : 2; if (!b && (f * .5 + 6) % 112 > x + 2) continue; g.rect(x + (3 - w >> 1), y - 1, w, 5, '#FFC93C'); g.rect(x + (3 - w >> 1), y, 1, 3, '#FFF6C4'); } // les pièces ramassées disparaissent
    if (b) { const y = 5 + Math.round(Math.abs(Math.sin(f * .18)) * -5); vuePx(g, HEROS_JEU, 45, 27 + y - 5 + 7 - 5, P); for (let k = 0; k < 2; k++) vuePx(g, GELEE_JEU, k ? 30 : 68, 33 - Math.round(Math.abs(Math.sin(f * .18 + 1 + k)) * 3), { p: k ? '#B98CFF' : '#7FE3A0', P: k ? '#8F5FD9' : '#4FB57C', w: '#FFFFFF', x: '#2D1A62' });
      for (let k = 0; k < 4; k++) { const q = (f * .03 + k / 4) % 1, X = [22, 50, 72, 38][k], Y = [8, 6, 9, 11][k], c = ['#FF8FE6', '#FFE27A', '#7FF0FF', '#A6F2B0'][k]; for (let i = 0; i < 8; i++) { const A = i * .785, r = q * 9; if (q < .8) g.rect(Math.round(X + Math.cos(A) * r), Math.round(Y + Math.sin(A) * r), q < .4 ? 2 : 1, q < .4 ? 2 : 1, c); } } }
    else { const x = (f * .5) % 112 - 8, sol = X => X > 10 && X < 32 ? 15 : X > 33 && X < 53 ? 10 : X > 64 && X < 82 ? 16 : 29, B = [[-8, 29], [4, 29], [12, 15], [29, 15], [38, 10], [48, 10], [66, 16], [78, 16], [88, 29], [110, 29]], i = B.findIndex(p => p[0] > x), [x0, y0] = B[Math.max(0, i - 1)], [x1, y1] = B[Math.max(1, i)], u = (x - x0) / (x1 - x0); vuePx(g, HEROS_JEU, Math.round(x), Math.round(y0 + (y1 - y0) * u - (y0 !== y1 || x1 === 66 ? Math.sin(u * Math.PI) * 6 : 0)), P); if (y0 === y1 && x1 !== 66 && f % 4 < 2) g.rect(Math.round(x) + 2, Math.round(y0) + 9, 4, 1, '#FF9A3C');
      for (let k = 0; k < 2; k++) { const X = Math.round((k ? 26 : 44) + Math.sin(f * .04 + k * 2) * 9), e = f % 10 < 5 ? 0 : 1; vuePx(g, e ? GELEE_JEU.slice(1) : GELEE_JEU, X, 33 + e, { p: k ? '#B98CFF' : '#7FE3A0', P: k ? '#8F5FD9' : '#4FB57C', w: '#FFFFFF', x: '#2D1A62' }); } }
    const F = Math.round(Math.sin(f * .2)); g.rect(89, 4, 1, 11, '#FFFFFF'); g.rect(90, 4, 5, 2, '#FF4F7F'); g.rect(90, 6, 4 + F, 2, '#FF4F7F'); // le drapeau de la tour
    if (t < 1) { const x = -14 + t * 124, y = 20 + Math.sin(t * 16) * 9; for (let k = 1; k < 26; k++) { const X = Math.round(x - k * 1.6), Y = Math.round(20 + Math.sin((t - k * 1.6 / 124) * 16) * 9); ['#FF6F8F', '#FFB04F', '#FFE27A', '#7FE3A0', '#6FCBFF', '#B98CFF'].forEach((c, i) => g.rect(X, Y - 3 + i, 2, 1, c)); } for (let j = -9; j < 10; j++) for (let i = -9; i < 10; i++) { const A = Math.atan2(j, i) + 1.5708, r = Math.hypot(i, j), m = Math.abs(((A / 1.2566 % 1) + 1.5) % 1 - .5) * 2; if (r < 4.4 + m * 5) g.p(Math.round(x + i), Math.round(y + j), r > 3 + m * 4.6 ? '#FF9A3C' : i + j < -3 ? '#FFFBE0' : '#FFD84F'); } g.rect(Math.round(x) - 2, Math.round(y) - 2, 1, 3, '#2D1A62'); g.rect(Math.round(x) + 2, Math.round(y) - 2, 1, 3, '#2D1A62'); }
  } },
  discotheque: { w: 96, h: 48, fill: true, draw(g, f, n) { // le DJ mixe et les dalles s'allument ; tout le monde saute sous les projecteurs pendant les pauses ; pluie de confettis
    const b = onBreak(), t = vueEvent(7000), C = ['#FF4FD8', '#4FE3FF', '#FFC93C', '#7FE8A0', '#B98CFF', '#FF7F5F'], s = Math.floor(f / (b ? 4 : 9)), dance = Math.sin(f * (b ? .5 : .2));
    for (let j = 0; j < 3; j++) { const y = [35, 38, 42][j], h = [3, 4, 6][j], w = [9, 11, 14][j]; for (let i = -6; i < 7; i++) { const x = Math.round(48 + (i - .5) * w), k = hash2(i + 9 + s, j * 5 + s) % (b ? 7 : 11); g.rect(x, y, w - 1, h - 1, k < 6 ? C[k] : n ? '#4B2F95' : '#C4ABEB'); if (k < 6) g.rect(x + 1, y, w - 3, 1, '#FFFFFF'); } }
    if (b || t < 1) { const L = [[30, 0], [48, 2], [66, 4]]; L.forEach(([x0, c], k) => { const q = Math.sin(f * .07 + k * 2.1) * 26; for (let y = 3; y < 34; y++) { const X = x0 + q * y / 34, w = 1 + y * .12; for (let x = Math.round(X - w); x < X + w; x++) if ((x + y) % 2) g.p(x, y, C[c]); } }); } // les projecteurs
    g.rect(48, 0, 1, 2, n ? '#C9BDEB' : '#8F7FC4'); for (let j = -6; j < 7; j++) for (let i = -6; i < 7; i++) if (Math.hypot(i, j) < 4.8) { const k = hash2(Math.floor((i + 40 + f * .25) / 2), (j + 6) >> 1) % 6; g.p(48 + i, 6 + j, k === 0 ? '#FFFFFF' : k === 1 ? '#FFB5EE' : k === 2 ? '#8FF0FF' : i + j > 3 ? '#7A6BC4' : '#B9AEE8'); }
    for (let k = 0; k < 12; k++) { const A = f * .04 + k * 1.7, r = 14 + (k * 7) % 30; g.p(Math.round(48 + Math.cos(A) * r * 1.4), Math.round(14 + Math.sin(A) * r * .45), k % 2 ? '#FFFFFF' : C[k % 6]); } // les reflets de la boule
    const D = Math.round(dance); g.rect(43, 17 + D, 9, 7, '#8E9CCB');  g.p(45, 19 + D, '#2D1A62'); g.p(49, 19 + D, '#2D1A62'); g.rect(46, 21 + D, 3, 1, '#FFFFFF'); g.rect(45, 15 + D, 5, 1, '#FF4FD8'); g.rect(43, 16 + D, 9, 1, '#FF4FD8'); for (const X of [43, 50]) { g.rect(X, 14 + D, 2, 2, '#8E9CCB'); g.p(X === 43 ? 43 : 51, 13 + D, '#8E9CCB'); } g.rect(41, 17 + D, 2, 4, '#FF4FD8'); g.rect(52, 17 + D, 2, 4, '#FF4FD8'); for (let k = 0; k < 2; k++) { g.rect(37 + k * 16, 22, 6, 2, '#2D1A62'); g.p(38 + k * 16 + f % 4, 22, '#FFC93C'); } // le DJ
    for (const x of [13, 83]) { const r = 3 + Math.round(Math.abs(dance) * 1.4); for (let i = 0; i < 12; i++) g.p(Math.round(x - .5 + Math.cos(i * .524) * r), Math.round(25 + Math.sin(i * .524) * r), C[(s + i) % 6]); }
    const Q = [['#FFB56B', 8], ['#F7F3FF', 22], ['#8A5A4A', 34], ['#FF9FC4', 56], ['#7FD98A', 69], ['#FFE27A', 82]]; Q.forEach(([c, x], k) => { const h = b ? Math.round(Math.abs(Math.sin(f * .28 + k)) * 5) : Math.round(Math.abs(Math.sin(f * .12 + k)) * 1.2), X = x + Math.round(Math.sin(f * (b ? .2 : .08) + k * 2) * 2), Y = [36, 34, 37, 37, 34, 36][k] - h; g.rect(X, [36, 34, 37, 37, 34, 36][k] + 9, 6, 1, n ? '#110927' : '#8F72C9'); vuePx(g, DANSEUR, X, Y, { b: c, x: '#2D1A62', n: '#FF6F9F', w: '#FFFFFF' }); if (b && (f >> 2) % 2) { g.rect(X - 1, Y + 4, 1, 2, c); g.rect(X + 6, Y + 4, 1, 2, c); } });
    if (b) for (let k = 0; k < 4; k++) { const q = (f * .05 + k / 4) % 1, x = Math.round([27, 40, 62, 76][k] + Math.sin(q * 6) * 2), y = Math.round(32 - q * 24), c = C[(k + 1) % 6]; g.rect(x + 2, y - 4, 1, 5, c); g.rect(x, y, 3, 2, c); g.p(x + 3, y - 3, c); } // des notes
    if (t < 1) for (let k = 0; k < 70; k++) { const y = Math.round(-10 + t * 90 - (k * 13) % 40), x = Math.round((k * 29) % 96 + Math.sin(f * .2 + k) * 2); g.rect(x, y, 1 + (f + k >> 1) % 2, 1 + (k % 2), C[k % 6]); }
  } },
  skatepark: { w: 96, h: 48, fill: true, draw(g, f, n) { // deux skateurs font la rampe et sautent aux bords ; goûter et musique aux pauses ; une tortue géante passe en skate volant
    const w = studying(), t = vueEvent(7000), pos = L => { const a = Math.abs(L), s = Math.sign(L); if (a < 10) return [48 + L, 41, 0]; if (a < 44.5) { const A = (a - 10) / 22; return [48 + s * (10 + Math.sin(A) * 22), 19 + Math.cos(A) * 22, s * A]; } return [48 + s * 32, 19 - (a - 44.5), s * 1.57]; };
    const ride = (q, c, r) => { const [X, Y, A] = pos(Math.sin(q) * (w ? 53 : 38)), nx = -Math.sin(A), ny = -Math.cos(A); for (let i = -4; i < 5; i++) g.p(Math.round(X + Math.cos(A) * i + nx), Math.round(Y - Math.sin(A) * i + ny), r); g.p(Math.round(X + Math.cos(A) * -3), Math.round(Y + Math.sin(A) * 3), '#FFFFFF'); g.p(Math.round(X + Math.cos(A) * 3), Math.round(Y - Math.sin(A) * 3), '#FFFFFF'); const x = Math.round(X + nx * 6 - 3), y = Math.round(Y + ny * 6 - 4); vuePx(g, DANSEUR, x, y, { b: c, x: '#2D1A62', n: '#FF6F9F', w: '#FFFFFF' }); g.rect(x, y, 6, 1, r); g.rect(x + 1, y - 1, 4, 1, r); };
    if (w) { ride(f * .075, '#FFB56B', '#FF4F9F'); ride(f * .075 + 2.2, '#C9D3FF', '#4FE3FF'); }
    else { ride(f * .045, '#FF9FC4', '#FFC93C'); [[4, '#FFB56B', 0], [84, '#C9D3FF', 1]].forEach(([x, c, k]) => { const y = 10 - Math.round(Math.abs(Math.sin(f * .16 + k)) * 1.4); vuePx(g, DANSEUR, x, y, { b: c, x: '#2D1A62', n: '#FF6F9F', w: '#FFFFFF' }); g.rect(x + (k ? -3 : 6), y + 5, 2, 3, '#FF6FA8'); g.p(x + (k ? -2 : 7), y + 4, '#FFFFFF'); }); g.rect(74, 14, 8, 5, '#FF934F'); g.rect(75, 15, 2, 2, '#FFFFFF'); g.rect(79, 15, 2, 2, '#FFFFFF'); for (let k = 0; k < 3; k++) { const q = (f * .04 + k / 3) % 1, x = Math.round(74 - q * 22 + Math.sin(q * 9) * 2), y = Math.round(12 - q * 10); g.rect(x + 2, y - 3, 1, 4, n ? '#FFB5EE' : '#8F5FC4'); g.rect(x, y, 3, 2, n ? '#FFB5EE' : '#8F5FC4'); } }
    if (t < 1) { const x = Math.round(-26 + t * 148), y = 24 - Math.round(Math.sin(t * Math.PI) * 12), V = '#7FD98A'; g.rect(x - 14, y + 7, 28, 2, '#FF4F9F'); g.rect(x - 15, y + 6, 2, 1, '#FF4F9F'); g.rect(x + 13, y + 6, 2, 1, '#FF4F9F'); for (const i of [-10, 8]) { g.rect(x + i, y + 9, 3, 3, '#FFFFFF'); g.p(x + i + 1, y + 10, '#2D1A62'); } for (let j = -10; j < 3; j++) for (let i = -10; i < 9; i++) if (Math.hypot(i + .5, j * 1.05) < 10) g.p(x + i - 1, y + j + 2, i + j < -9 ? '#A6F0DA' : (i + 20) % 6 === 0 || (j + 20) % 5 === 0 ? '#23787A' : '#3FA89A'); g.rect(x - 11, y + 4, 20, 2, '#FFF0C4'); g.rect(x - 8, y + 5, 4, 2, V); g.rect(x + 3, y + 5, 4, 2, V); g.rect(x + 9, y - 5, 7, 7, V); g.rect(x + 8, y + 1, 4, 3, V); g.p(x + 13, y - 3, '#2D1A62'); g.rect(x + 13, y, 3, 1, '#2D1A62'); g.rect(x + 8, y - 7, 8, 2, '#FFC93C'); g.rect(x + 9, y - 8, 6, 1, '#FFC93C'); for (let k = 0; k < 6; k++) g.rect(x - 18 - k * 4 - f % 3, y - 5 + k * 2 % 13, 3, 1, n ? '#8FF0FF' : '#FFFFFF'); }
  } },
  boulangerie: { w: 96, h: 48, fill: true, draw(g, f, n) { // l'ours enfourne et défourne ; les clients goûtent aux pauses ; un croissant géant s'envole tout gonflé
    const w = studying(), t = vueEvent(6000), K = '#2D1A62';
    for (let k = 0; k < 6; k++) { const h = 1 + hash2(k, f >> 2) % (w ? 5 : 3); g.rect(14 + k * 2, 32 - h, 2, h, k % 2 ? '#FFD04F' : '#FF934F'); } // le feu
    const q = (f * (w ? .012 : .005)) % 1, d = q < .5 ? Math.min(1, q * 4) : Math.max(0, 1 - (q - .5) * 4), x = Math.round(36 - d * 6), pain = q < .5 ? '#FFF0D0' : '#E8A55C'; g.rect(x - 12, 33, 13, 1, '#B5784F'); g.rect(x - 16, 32, 5, 1, '#D9A06B'); if (q > .5 || q < .3) { g.rect(x - 16, 29, 5, 3, pain); g.p(x - 15, 30, '#FFFFFF'); g.p(x - 13, 30, '#FFFFFF'); }
    g.rect(x, 26, 8, 8, '#A8705F'); g.p(x, 25, '#A8705F'); g.p(x + 7, 25, '#A8705F'); g.p(x + 1, 29, K); g.p(x + 5, 29, K); g.rect(x + 2, 30, 3, 2, '#F2D3B5'); g.p(x + 3, 30, K); g.rect(x - 1, 34, 10, 8, '#FFFFFF'); g.rect(x - 1, 37, 10, 1, '#FF8FC4'); g.rect(x, 42, 3, 2, '#A8705F'); g.rect(x + 5, 42, 3, 2, '#A8705F'); g.rect(x, 21, 8, 4, '#FFFFFF'); g.rect(x - 1, 20, 10, 2, '#FFFFFF'); g.rect(x, 24, 8, 1, n ? '#C9BDEB' : '#E3D9F5'); // l'ours et sa toque
    for (let k = 0; k < 6; k++) { const q = (f * .05 + k / 6 * 4) % 4, X = Math.round([52, 66, 80, 59, 73, 87][k] + Math.sin(q * 3 + k) * 1.5), Y = Math.round((k < 3 ? 7 : 16) - q * 1.6); if (q < 3) g.rect(X, Y, 1, 2, n ? '#E3CDF7' : '#FFFFFF'); }
    [['#FF9FC4', 56], ['#7FD98A', 68], ['#C9D3FF', 80]].forEach(([c, X], k) => { const h = Math.round(Math.abs(Math.sin(f * (w ? .05 : .2) + k)) * (w ? 1 : 3)); vuePx(g, DANSEUR, X, 39 - h, { b: c, x: K, n: '#FF6F9F', w: '#FFFFFF' }); if (!w) { const Z = X + 6, y = 41 - h; if (k % 2) { g.rect(Z, y - 3, 2, 6, '#E8A55C'); g.p(Z, y - 1, '#FFE3A6'); g.p(Z + 1, y + 1, '#FFE3A6'); } else { g.rect(Z, y, 4, 2, '#E8A55C'); g.p(Z, y + 2, '#C97F3F'); g.p(Z + 3, y + 2, '#C97F3F'); g.p(Z + 1, y, '#FFE3A6'); } if ((f >> 3) % 3 === k) { g.p(X + 1, 34 - h, '#FF4F7F'); g.p(X + 3, 34 - h, '#FF4F7F'); g.rect(X + 1, 35 - h, 3, 1, '#FF4F7F'); g.p(X + 2, 36 - h, '#FF4F7F'); } } });
    if (t < 1) { const s = Math.min(1, .35 + t * 2), X = 38 + Math.round(Math.sin(t * 8) * 4), Y = Math.round(32 - Math.max(0, t - .2) * 70); for (let j = -14; j < 12; j++) for (let i = -20; i < 21; i++) { const u = i / s, v = j / s, R = Math.hypot(u, (v - 7) * 1.15), A = Math.atan2(-(v - 7), u), e = 5.6 - Math.abs(A - 1.571) * 2.3; if (v < 9 && Math.abs(R - 12.5) < e) { const b = Math.abs(A * 3.2 % 1); g.p(X + i, Y + j, b < .2 ? '#B5682F' : R > 12.5 + e * .45 ? '#FFD98A' : R < 12.5 - e * .5 ? '#D98A3F' : '#F2B05C'); } } const y = Math.round(Y - 5 * s); g.rect(X - 3, y - 1, 1, 2, K); g.rect(X + 3, y - 1, 1, 2, K); g.rect(X - 1, y + 1, 3, 1, K); for (let k = 0; k < 8; k++) g.p(X + Math.round(Math.cos(k + f * .1) * 20), Y + Math.round(Math.sin(k * 2 + f * .1) * 11), k % 2 ? '#FFFFFF' : '#FFE27A'); }
  } },
  basket: { w: 96, h: 48, fill: true, draw(g, f, n) { // on se passe le ballon et on marque ; les gradins font la vague aux pauses ; un ballon géant traverse le terrain
    const w = studying(), t = vueEvent(6000), K = '#2D1A62', C = ['#FFB56B', '#C9D3FF', '#FF9FC4', '#7FD98A', '#F7F3FF', '#8A5A4A', '#FFE27A'];
    for (let r = 0; r < 3; r++) for (let k = 0; k < 10; k++) { const x = 15 + k * 7 + r % 2 * 3, h = w ? (hash2(k, r + (f >> 3)) % 9 === 0 ? 1 : 0) : Math.max(0, Math.round(Math.sin(f * .16 - k * .6) * 3)); if (r === 0 && x > 33 && x < 60) continue; const y = 16 + r * 6 - h, c = C[hash2(k, r) % 7]; g.rect(x, y, 4, 3 + (h ? 1 : 0), c); g.p(x, y - 1, c); g.p(x + 3, y - 1, c); g.p(x + 1, y + 1, K); g.p(x + 3, y + 1, K); if (h > 1) { g.p(x - 1, y, c); g.p(x + 4, y, c); } }
    for (const [x, c] of [[10, '#FF6FA8'], [81, '#4FCBF0']]) { g.rect(x, 16, 5, 1, '#FF7F3F'); for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) if ((i + j) % 2 === 0 && i >= (j >> 1) && i < 5 - (j >> 1)) g.p(x + i, 17 + j, '#FFFFFF'); }
    const balle = (x, y) => { x = Math.round(x); y = Math.round(y); g.rect(x - 1, y - 2, 3, 5, '#FF934F'); g.rect(x - 2, y - 1, 5, 3, '#FF934F'); g.p(x - 1, y - 1, '#FFD0A6'); g.rect(x, y - 2, 1, 5, '#A8482F'); g.p(x - 2, y, '#A8482F'); g.p(x + 2, y, '#A8482F'); }, bete = (x, y, c, r) => { x = Math.round(x); y = Math.round(y); vuePx(g, DANSEUR, x, y, { b: c, x: K, n: '#FF6F9F', w: r }); };
    const q = (f * (w ? .013 : .006)) % 1, s = Math.floor(f * (w ? .013 : .006)) % 2, X = v => s ? 95 - v : v, u = Math.min(1, q / .45), v = Math.max(0, (q - .5) / .32); // une passe, puis un tir
    if (w) { const A = 26 + Math.sin(f * .05) * 2, j = q > .48 && q < .7 ? Math.sin((q - .48) / .22 * Math.PI) * 5 : 0; bete(A - 3, 33, '#FF9FC4', s ? '#4FCBF0' : '#FF6FA8'); bete(63 - Math.sin(f * .04) * 2, 33 - (s ? j : j), '#7FD98A', '#4FCBF0'); bete(30, 33 - (s ? j : 0), '#FFB56B', '#FF6FA8'); bete(48 + Math.sin(f * .06) * 5, 36, '#C9D3FF', '#FFC93C');
      if (q < .5) balle(X(28 + u * 34), 31 - Math.sin(u * Math.PI) * 11); else if (v < 1) balle(X(62 + v * 21), 31 - Math.sin(v * 2.2) * 24 + v * 4.6); else balle(X(83 - (v - 1) * 30), 22 + Math.abs(Math.cos((v - 1) * 9)) * -8 + Math.min(1, (v - 1) * 6) * 17);
      if (v > .95 && v < 1.5) for (let k = 0; k < 6; k++) g.p(X(83) + Math.round(Math.cos(k) * (3 + v * 4)), 16 + Math.round(Math.sin(k * 1.7) * 5), '#FFE27A'); }
    else { bete(20, 34, '#FF9FC4', '#FF6FA8'); bete(28, 35, '#FFB56B', '#FF6FA8'); bete(62, 35, '#7FD98A', '#4FCBF0'); bete(70, 34, '#C9D3FF', '#4FCBF0'); for (const [x, c] of [[26, '#8FE3FF'], [68, '#8FE3FF']]) { g.rect(x, 38, 2, 4, c); g.p(x, 37, '#FFFFFF'); } balle(48, 40 - Math.abs(Math.sin(f * .12)) * 9); }
    if (t < 1) { const x = Math.round(-14 + t * 124), y = Math.round(30 - Math.abs(Math.sin(t * 11)) * 17), a = t * 14; for (let j = -12; j < 13; j++) for (let i = -12; i < 13; i++) { const d = Math.hypot(i, j); if (d > 12.3) continue; const p = i * Math.cos(a) + j * Math.sin(a), o = -i * Math.sin(a) + j * Math.cos(a); g.p(x + i, y + j, d > 11.2 ? '#A8482F' : Math.abs(p) < .7 || Math.abs(o) < .7 || Math.abs(Math.hypot(Math.abs(p) - 14, o) - 8) < .8 ? '#8F3A2F' : i + j < -8 ? '#FFC99A' : i + j > 9 ? '#E3703A' : '#FF934F'); } }
  } },
  serrePapillons: { w: 96, h: 48, fill: true, draw(g, f, n) { // des papillons partout ; aux pauses ils se posent et des lucioles s'allument ; un papillon géant traverse la serre
    const w = studying(), t = vueEvent(8000), C = [['#FF6FA8', '#FFC4DC'], ['#4FB5F0', '#C4EDFF'], ['#FFC93C', '#FFF3B8'], ['#B98CFF', '#E8D6FF'], ['#FF934F', '#FFD9B5'], ['#5FD0B0', '#D0F7E8']], F = [[6, 27], [15, 34], [25, 35], [71, 34], [81, 32], [90, 26], [48, 25], [33, 37], [63, 37]];
    for (let k = 0; k < 5; k++) { const q = (f * .11 + k * 1.1) % 5.5, s = k % 2 ? 1 : -1; g.p(Math.round(47.5 + s * q * 1.5), Math.round(26 - q * 2.4 + q * q * .85), '#FFFFFF'); g.p(Math.round(47.5 + s * q * .7), Math.round(25 - q * 2 + q * q * .8), n ? '#8FE3FF' : '#6FCBEB'); } g.rect(40 + (f >> 2) % 6, 38, 4, 1, '#FFFFFF'); g.rect(52 - (f >> 2) % 6, 38, 3, 1, '#FFFFFF'); // la fontaine
    const pap = (x, y, k, o) => { x = Math.round(x); y = Math.round(y); const [c, l] = C[k % 6]; if (o) { g.rect(x - 3, y - 2, 3, 3, c); g.rect(x + 1, y - 2, 3, 3, c); g.rect(x - 2, y + 1, 2, 2, c); g.rect(x + 1, y + 1, 2, 2, c); g.p(x - 2, y - 1, l); g.p(x + 2, y - 1, l); } else { g.rect(x - 1, y - 3, 1, 5, c); g.rect(x + 1, y - 3, 1, 5, c); g.p(x - 1, y - 2, l); g.p(x + 1, y - 2, l); } g.rect(x, y - 2, 1, 4, '#4B2A7A'); };
    for (let k = 0; k < 9; k++) { if (w) { const a = f * (.022 + k % 3 * .006) + k * 2.3; pap(48 + Math.sin(a) * (16 + k * 3) , 19 + Math.sin(a * 1.7 + k) * 10 + Math.sin(f * .3 + k) * 1.2, k, (f + k) % 4 < 2); } else pap(F[k][0], F[k][1] - 1, k, (f + k * 5) % 22 < 15); }
    for (let k = 0; k < 6; k++) { const x = 58 + k * 2 + Math.round((f * .02 % 1) * 3), h = Math.round(Math.abs(Math.sin(f * .1 - k * .7)) * 1.4); g.rect(x + 2, 41 - h, 2, 2, k % 2 ? '#A6E37F' : '#6FCB6A'); if (k === 5) { g.rect(x + 3, 40 - h, 3, 3, '#A6E37F'); g.p(x + 5, 41 - h, '#2D1A62'); g.p(x + 4, 39 - h, '#FF6FA8'); } } // la chenille
    if (!w) for (let k = 0; k < 16; k++) { const b = Math.sin(f * .12 + k * 1.9); if (b > 0) { const x = Math.round((k * 37 + Math.sin(f * .03 + k) * 5 + 96) % 96), y = Math.round(8 + (k * 17) % 28 + Math.sin(f * .05 + k) * 3); g.p(x, y, '#FFE27A'); if (b > .6) { g.p(x - 1, y, '#FFF6C4'); g.p(x + 1, y, '#FFF6C4'); g.p(x, y - 1, '#FFF6C4'); g.p(x, y + 1, '#FFF6C4'); } } }
    if (t < 1) { const x = Math.round(-22 + t * 140), y = Math.round(20 + Math.sin(t * 12) * 6), o = .55 + Math.abs(Math.cos(f * .35)) * .45; for (let j = -15; j < 15; j++) for (let i = -19; i < 20; i++) { const X = Math.abs(i) / o, h = Math.hypot((X - 9) / 9.5, (j + 5) / 8.5), b = Math.hypot((X - 7) / 6.5, (j - 6) / 7); if (X > 18.6 || h > 1 && b > 1) continue; const d = Math.min(h, b); g.p(x + i, y + j, d > .84 ? '#4B2A8F' : Math.hypot(X - 11, j + 6) < 2.4 ? '#FFFFFF' : Math.hypot(X - 8, j - 7) < 1.8 ? '#FFE27A' : d > .55 ? (h < 1 ? '#FF6FC4' : '#8F7FF0') : h < 1 ? '#FFB5E3' : '#C9BDFF'); } g.rect(x - 1, y - 9, 3, 19, '#4B2A7A'); g.rect(x - 1, y - 11, 3, 3, '#6B3FA8'); g.p(x - 2, y - 13, '#4B2A7A'); g.p(x + 2, y - 13, '#4B2A7A'); g.p(x - 3, y - 14, '#FFE27A'); g.p(x + 3, y - 14, '#FFE27A'); for (let k = 0; k < 9; k++) g.p(x - 14 - k * 4, y + Math.round(Math.sin(k * 2 + f * .2) * 7), k % 2 ? '#FFFFFF' : '#FFE27A'); }
  } },
  fjord: { w: 96, h: 48, fill: true, draw(g, f, n) { // les cheminées fument (toutes pendant le travail), les reflets ondulent ; un ferry traverse toutes les 30 s et à chaque fin de phase ; un pêcheur sur le ponton pendant les pauses ; mouettes le jour ; la nuit, étoiles et reflets ambre
    const dessin = (s, x, y, map) => s.forEach((r, j) => [...r].forEach((c, i) => c !== '.' && map[c] && g.p(x + i, y + j, map[c])));
    if (n) for (let k = 0; k < 6; k++) { const x = 26 + hash2(k, 101) % 34, y = hash2(k, 102) % 12; if (y < FJORD_CRETE[x] - 1 && (f + k * 7) % 22 < 10) g.p(x, y, '#FFF7FE'); } // les étoiles scintillent
    else for (let k = 0; k < 2; k++) { const x = Math.round((f * .35 + k * 9) % 80) - 8, y = 7 + k * 3 + Math.round(Math.sin(f * .07 + k) * 2), w = (f >> 1) % 4 < 2 ? 1 : 0; g.p(x, y, '#7A2380'); g.p(x - 1, y - w, '#7A2380'); g.p(x + 1, y - w, '#7A2380'); } // les mouettes
    FJORD_MAISONS.forEach(([x, w, y], k) => { if (k % 2 && !studying()) return; // la fumée des cheminées
      for (let i = 0; i < 4; i++) { const a = (f * .22 + i * 3 + k) % 12, sx = Math.round(x + w - 2 + a * .35 + Math.sin(a * .7 + k) * .8), sy = Math.round(y - 7 - a), c = n ? (a < 6 ? '#8E6BC0' : '#5A3A94') : a < 7 ? '#F4B5E8' : '#FBE9FF'; if (a < 8) g.rect(sx, sy, 2, 2, c); else g.p(sx, sy, c); }
    });
    for (let k = 0; k < 9; k++) { const x = hash2(k, 103 + (f >> 3)) % 58, y = 33 + hash2(k, 104 + (f >> 3)) % 13; if ((f + k) % 8 < 6) g.rect(x, y, 2 + k % 3, 1, n ? '#4B1A72' : '#D9F7FF'); } // les rides de l'eau
    if (n) FJORD_MAISONS.forEach(([x, w], k) => { for (let i = 0; i < 5; i++) if ((f + i * 3 + k * 5) % 14 < 10) g.rect(x + 2 + ((f >> 2) + i + k) % 2, 34 + i * 2, w > 8 && i < 3 ? 4 : 2, 1, i < 2 ? '#FFC46B' : '#A8487F'); }); // la lumière des fenêtres sur l'eau
    if (onBreak()) { const b = (f >> 3) % 9 === 0 ? 1 : 0; // le pêcheur et sa ligne
      dessin(FJORD_PECHEUR, 41, 19, n ? { b: '#FF4FD8', s: '#D9BDEE', m: '#4FE3FF', j: '#110927' } : { b: '#FF4FD8', s: '#F2A98C', m: '#FFC46B', j: '#2D1A62' });
      for (let i = 0; i < 6; i++) g.p(46 + i, 22 - (i >> 1), n ? '#D9BDEE' : '#7A2380');
      for (let y = 20; y < 34 + b; y++) g.p(52, y, n ? '#A98BD0' : '#FFFFFF');
      g.p(52, 34 + b, '#FF4FD8'); if (b) g.rect(50, 36, 5, 1, n ? '#4FE3FF' : '#FFF7FE');
    }
    const tp = (Date.now() - phaseAt) / 13000, t = tp < 1 ? tp : Date.now() % 30000 / 13000; // le ferry : à chaque fin de phase, sinon toutes les 30 s
    if (t < 1) { const x = Math.round(-22 + t * 122), y = 33 + ((f >> 3) % 2);
      dessin(FJORD_FERRY, x, y, n ? { c: '#FF4FD8', k: '#150B31', w: '#A98BD0', v: '#FFD99A', b: '#7A2380' } : { c: '#FF4FD8', k: '#2D1A62', w: '#FFFFFF', v: '#4B1A72', b: '#FF4FD8' });
      for (let i = 0; i < 3; i++) { const a = (f * .3 + i * 2) % 6; g.p(Math.round(x + 7 - a * 1.2), Math.round(y - 1 - a * .6), n ? '#8E6BC0' : '#FFFFFF'); }
      for (let i = 0; i < 9; i++) if ((f + i) % 3) g.p(x - 1 - i * 2, 41 + (i + (f >> 1)) % 2, n ? '#4FE3FF' : '#FFFFFF'); // le sillage
      g.p(x + 19, 41, n ? '#4FE3FF' : '#FFFFFF');
      if (n) { g.halo(x + 9, y + 4, 5, 'rgba(255, 196, 107, .2)'); for (let i = 2; i < 17; i += 3) if ((f + i) % 5) g.p(x + i, 43, '#FFC46B'); }
    }
  } },
  pirates: { w: 96, h: 48, fill: true, draw(g, f, n) { // le galion tangue ; une vigie à la longue-vue pendant le travail ; pendant les pauses, un pirate creuse et le coffre s'ouvre ; toutes les 30 s et à chaque fin de phase, une pieuvre fait coucou et le perroquet s'envole ; la nuit, lanternes et reflets
    const dessin = (s, x, y, map) => s.forEach((r, j) => [...r].forEach((c, i) => c !== '.' && map[c] && g.p(x + i, y + j, map[c])));
    const tp = (Date.now() - phaseAt) / 7000, t = tp < 1 ? tp : Date.now() % 30000 / 7000; // l'événement : à chaque fin de phase, sinon toutes les 30 s
    if (n) for (let k = 0; k < 7; k++) if ((f + k * 7) % 22 < 10) g.p(20 + hash2(k, 111) % 40, hash2(k, 112) % 14, '#FFF7FE'); // les étoiles scintillent
    for (let k = 0; k < 9; k++) { const x = 19 + hash2(k, 113 + (f >> 3)) % 42, y = 24 + hash2(k, 114 + (f >> 3)) % 13; if ((f + k) % 8 < 6) g.rect(x, y, 2 + k % 2, 1, n ? '#4B1A72' : '#FFF7FE'); } // l'eau scintille
    const roulis = Math.sin(f * .09), bob = Math.round(Math.sin(f * .09 + 1.2) * .6), C = n ? GALION_N : GALION_J; // le galion : il monte, descend et penche du mât
    const dx = y => Math.round(roulis * (27 - y) / 13), X = GALION_X, Y = GALION_Y + bob;
    if (n) for (let i = 0; i < 4; i++) if ((f + i * 3) % 12 < 9) g.rect(X + 26 + ((f >> 2) + i) % 2, 37 + i, 3, 1, i < 3 ? '#FFC46B' : '#A8487F'); // le reflet des lanternes
    for (const [x, y, l, c] of GALION) if (Y + y < 36) g.rect(X + x + dx(y), Y + y, l, 1, C[c]);
    for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) g.p(X + 15 + dx(0) - i, Y - 5 + j + (i > 1 ? Math.round(Math.sin(f * .3 - i * .7) * .7) : 0), PIRATE_PAVILLON[j][i] === 'w' ? '#FFFFFF' : n ? '#7A2380' : '#2D1A62'); // le pavillon
    for (let i = -1; i < 31; i++) if ((i + (f >> 2)) % 5 < 3) g.p(X + i, 36, n ? '#4FE3FF' : '#FFFFFF'); // l'écume contre la coque
    if (studying()) { const v = (f >> 4) % 4 < 2 ? 1 : -1, x = X + 7 + dx(4), y = Y + 3; // la vigie et sa longue-vue
      g.rect(x - 1, y + 2, 4, 1, C.d); g.rect(x, y, 2, 2, n ? '#D9BDEE' : '#F2A98C'); g.rect(x, y - 1, 2, 1, '#FF4FD8'); g.rect(v > 0 ? x + 2 : x - 3, y, 3, 1, n ? '#FFC46B' : '#2D1A62'); if (f % 16 < 3) g.p(v > 0 ? x + 5 : x - 4, y, '#FFFFFF');
    }
    if (n) for (const [lx, ly] of [[0, 15], [29, 17]]) { const x = X + lx + dx(ly), y = Y + ly; g.halo(x, y, f % 11 < 2 ? 3 : 4, 'rgba(255, 196, 107, .3)'); g.rect(x, y - 1, 1, 3, '#FFD99A'); } // les lanternes
    const or = { b: n ? '#7A2380' : '#A8487F', d: '#FFC46B', k: n ? '#110927' : '#2D1A62' };
    if (onBreak()) { // le coffre s'ouvre et brille, le pirate creuse
      if (n) g.halo(9, 32, 5, 'rgba(255, 196, 107, .35)');
      dessin(PIRATE_COFFRE.ouvert, 6, 29, or);
      for (let k = 0; k < 4; k++) if ((f + k * 4) % 16 < 5) { const x = 6 + k * 2, y = 28 - k * 3 % 4; g.p(x, y, '#FFFFFF'); if ((f + k * 4) % 16 === 2) for (const d of [-1, 1]) { g.p(x + d, y, '#FFD99A'); g.p(x, y + d, '#FFD99A'); } }
      const q = (f >> 2) % 3, a = q ? 'b' : 'a';
      g.rect(23, 41, 6, 1, n ? '#110927' : '#A8487F'); g.rect(27, 39, 4, 2, n ? '#4B1A72' : '#FFB04F'); g.rect(28, 38, 2, 1, n ? '#4B1A72' : '#FFB04F'); // le trou et son tas de sable
      dessin(PIRATE_CREUSE[a], 19, 34 + (q ? 1 : 0), n ? { b: '#FF4FD8', s: '#D9BDEE', k: '#110927', r: '#4FE3FF', v: '#D9BDEE', p: '#FFC46B', j: '#110927' } : { b: '#FF4FD8', s: '#FFD9C2', k: '#2D1A62', r: '#7A2380', v: '#FFF7FE', p: '#4B1A72', j: '#2D1A62' });
      if (!q) for (let i = 0; i < 3; i++) g.p(25 + i * 2, 35 - (f + i) % 4, n ? '#7A5FB0' : '#FFC46B');
    } else { dessin(PIRATE_COFFRE.ferme, 6, 30, or); if (f % 40 < 3) g.p(11, 31, '#FFFFFF'); }
    const P = { c: '#FFC46B', e: '#2D1A62', r: n ? '#C43BB0' : '#FF4FD8', b: '#4FE3FF', j: '#FFC46B' }; // le perroquet, sur le crâne ou en vol
    if (t < 1 && !n) { const a = t * Math.PI * 2; dessin(PIRATE_PERROQUET[f % 4 < 2 ? 'vol' : 'vol2'], Math.round(28 - Math.cos(a) * 22), Math.round(3 + Math.sin(a) * 4 * (t < .5 ? -.6 : 1)), P); }
    else dessin(PIRATE_PERROQUET.pose, 6, 2 + ((f >> 3) % 7 === 0 ? 1 : 0), P);
    if (t < 1) { // la pieuvre sort de l'eau, salue, replonge
      const h = Math.round(Math.min(1, Math.sin(t * Math.PI) * 2.2) * 9), x = 57, c = n ? '#C43BB0' : '#FF8FE6', o = n ? '#7A2380' : '#FF4FD8', y0 = 40 - h, px = (a, b, l, k) => { if (b < 40) g.rect(a, b, l, 1, k); };
      for (let j = 0; j < 9; j++) { const m = [2, 1, 0, 0, 0, 0, 0, 1, 1][j]; px(x + m, y0 + j, 8 - 2 * m, c); px(x + 7 - m, y0 + j, 1, o); }
      const cl = f % 24 < 2; for (const e of [2, 5]) { px(x + e - 1, y0 + 4, 2, cl ? o : '#2D1A62'); if (!cl) { px(x + e - 1, y0 + 3, 2, '#2D1A62'); px(x + e - 1, y0 + 3, 1, '#FFFFFF'); } } px(x + 3, y0 + 6, 2, o);
      px(x + 2, y0 + 1, 1, '#FFFFFF');
      for (let i = 0; i < 9; i++) { const s = Math.sin(f * .55) * i * i * .035; px(Math.round(x - 2 - Math.sin(i * .35) * 1.5 + s), y0 + 7 - i, 2, i % 3 === 1 ? '#FFF7FE' : c); } // le tentacule qui salue
      if ((f >> 1) % 2) g.rect(x - 4, 40, 14, 1, n ? '#4FE3FF' : '#FFFFFF'); else g.rect(x - 3, 40, 12, 1, n ? '#4FE3FF' : '#FFFFFF');
    }
  } },
};
const pxa = (id, k = 3) => { const a = PXANIM[id]; return `<canvas class="pxa${a.fill ? ' fill' : ''}" data-anim="${id}" width="${a.w}" height="${a.h}" aria-hidden="true"${a.fill ? '' : ` style="width:${a.w * k / 16}em;height:${a.h * k / 16}em"`}></canvas>`; };
const spa = (id, style, k = 3, cls = '') => `<span class="sd ${cls}" style="${style}">${pxa(id, k)}</span>`;
const PXA = { // une seule boucle pour tous les objets animés
  timer: null, f: 0, still: matchMedia('(prefers-reduced-motion: reduce)').matches,
  scene(cv, mode) {
    const g = pxCtx(cv); g.clear(); vueMode = mode;
    try { PXANIM[cv.dataset.anim].draw(g, this.still ? 0 : this.f, S.night); } finally { vueMode = ''; }
  },
  draw() {
    const list = document.querySelectorAll('canvas.pxa');
    list.forEach(cv => { if (!this.still && (document.hidden || cv.checkVisibility?.() === false)) return; // onglet ou panneau caché : rien à redessiner
      const id = cv.dataset.anim;
      if (!(id in VIEWS)) return this.scene(cv, '');
      const w = vueCycle(Date.now()), m = vueTirage(w), avant = vueTirage(w - 1), k = (Date.now() + 13000) % 30000 / 1200;
      if (this.still || m === avant || k >= 1) return this.scene(cv, m);
      const c = cv.getContext('2d'), [A, B] = this.tampons ??= [0, 1].map(() => document.createElement('canvas')); // une vue change de scène : fondu de l'ancienne vers la nouvelle
      [[A, avant], [B, m]].forEach(([t, s]) => { this.scene(cv, s); t.width = cv.width; t.height = cv.height; t.getContext('2d').drawImage(cv, 0, 0); });
      c.clearRect(0, 0, cv.width, cv.height); c.globalCompositeOperation = 'lighter';
      c.globalAlpha = 1 - k; c.drawImage(A, 0, 0); c.globalAlpha = k; c.drawImage(B, 0, 0);
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; });
    return list.length;
  },
  sync() {
    if (!this.draw() || this.still || this.timer) return;
    const loop = () => { this.f++; this.timer = this.draw() ? setTimeout(loop, 125) : null; };
    this.timer = setTimeout(loop, 125);
  },
};
