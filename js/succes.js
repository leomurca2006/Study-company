// ---------- Succès (val = progression actuelle, goal = objectif) ----------
const fullCount = () => S.sessions.filter(s => s.full).length;
const goalRun = () => { // objectifs atteints d'affilée (sessions avec objectif et bilan)
  let n = 0;
  for (const s of [...S.sessions].reverse()) if (s.goal && s.result) { if (s.result !== 'oui') break; n++; }
  return n;
};
const weekMin = () => {
  const monday = dayNum(today()) - (new Date().getDay() + 6) % 7;
  return S.sessions.filter(s => dayNum(s.date) >= monday).reduce((a, s) => a + s.sec, 0) / 60;
};
const maxLevel = () => Math.max(1, ...S.pets.map(k => levelOf(S.friend[k] || 0)));
const ACH = [
  { id: 'first', icon: '🌱', name: 'Premier pas', desc: 'Terminer ta première session', val: () => S.sessions.length, goal: 1, reward: { coins: 20 } },
  { id: 'goal1', icon: '🎯', name: 'Dans le mille', desc: 'Atteindre un objectif de session', val: () => S.sessions.filter(s => s.result === 'oui').length, goal: 1, reward: { coins: 20 } },
  { id: 'goal5', icon: '🏹', name: 'Sans fausse note', desc: "Atteindre 5 objectifs d'affilée", val: goalRun, goal: 5, reward: { coins: 60 } },
  { id: 'full10', icon: '🍅', name: 'Rythme trouvé', desc: 'Terminer 10 sessions complètes', val: fullCount, goal: 10, reward: { coins: 50 } },
  { id: 'full50', icon: '🧺', name: 'Panier bien rempli', desc: 'Terminer 50 sessions complètes', val: fullCount, goal: 50, reward: { egg: 'rare' } },
  { id: 'h10', icon: '⏳', name: '10 heures', desc: 'Réviser 10 h au total', val: () => S.totalMin / 60, goal: 10, reward: { egg: 'commun' } },
  { id: 'h50', icon: '📚', name: '50 heures', desc: 'Réviser 50 h au total', val: () => S.totalMin / 60, goal: 50, reward: { egg: 'rare' } },
  { id: 'h100', icon: '🏆', name: '100 heures', desc: 'Réviser 100 h au total', val: () => S.totalMin / 60, goal: 100, reward: { egg: 'epique' } },
  { id: 'week5', icon: '📅', name: 'Belle semaine', desc: 'Réviser 5 h dans la même semaine', val: () => weekMin() / 60, goal: 5, reward: { coins: 80 } },
  { id: 'long90', icon: '🧘', name: 'Marathon zen', desc: 'Faire une session de 90 min', val: () => Math.max(0, ...S.sessions.map(s => s.sec)) / 60, goal: 90, reward: { coins: 60 } },
  { id: 'early', icon: '🌅', name: 'Lève-tôt', desc: 'Commencer une session avant 8 h', val: () => +S.sessions.some(s => new Date(s.at - s.sec * 1000).getHours() < 8), goal: 1, reward: { coins: 40 } },
  { id: 'night', icon: '🌙', name: 'Oiseau de nuit', desc: 'Finir une session après 22 h', val: () => +S.sessions.some(s => new Date(s.at).getHours() >= 22), goal: 1, reward: { coins: 40 } },
  { id: 'subj5', icon: '🎨', name: 'Curiosité', desc: 'Réviser 5 matières différentes', val: () => S.subjects.filter(s => s.min > 0).length, goal: 5, reward: { coins: 50 } },
  { id: 'streak3', icon: '🔥', name: 'Ça chauffe', desc: 'Série de 3 jours', val: () => S.streak.best, goal: 3, reward: { coins: 30 } },
  { id: 'streak7', icon: '📆', name: 'Une semaine entière', desc: 'Série de 7 jours', val: () => S.streak.best, goal: 7, reward: { egg: 'commun' } },
  { id: 'streak30', icon: '🌟', name: 'Un mois de constance', desc: 'Série de 30 jours', val: () => S.streak.best, goal: 30, reward: { cos: 'colEtoile' } },
  { id: 'hatch1', icon: '🐣', name: 'Première éclosion', desc: 'Faire éclore un œuf', val: () => S.hatched, goal: 1, reward: { coins: 30 } },
  { id: 'coll6', icon: '🗂️', name: 'Mi-collection', desc: 'Réunir 6 compagnons', val: () => S.pets.length, goal: 6, reward: { egg: 'rare' } },
  { id: 'coll12', icon: '💯', name: 'Collection complète', desc: `Réunir les ${COLL.length} compagnons`, val: () => S.pets.length, goal: COLL.length, reward: { cos: 'arcEnCiel' } },
  { id: 'friend5', icon: '💗', name: 'Grands amis', desc: "Atteindre le niveau 5 d'amitié", val: maxLevel, goal: 5, reward: { coins: 80 } },
  { id: 'friend10', icon: '💞', name: 'Amis pour la vie', desc: "Atteindre le niveau 10 d'amitié", val: maxLevel, goal: 10, reward: { egg: 'epique' } },
  { id: 'shiny1', icon: '✨', name: 'Éclat rare', desc: 'Obtenir un compagnon chromatique', val: () => S.shiny.length, goal: 1, reward: { coins: 80 } },
  { id: 'shop', icon: '🛍️', name: 'Première emplette', desc: 'Acheter un objet en boutique', val: () => S.bought, goal: 1, reward: { coins: 20 } },
  { id: 'quest1', icon: '🗺️', name: 'Quêteur', desc: 'Réussir une quête de la semaine', val: () => S.questsDone, goal: 1, reward: { cos: 'medaille' } },
  { id: 'expe2h', icon: '🧭', name: 'Explorateur', desc: 'Faire rentrer une expédition de 2 h', val: () => S.expeBest / 60, goal: 2, reward: { coins: 50 } },
];
const rewardText = r => r.coins ? `${r.coins} 🪙` : r.egg ? EGGS[r.egg].name : r.boost ? `${r.boost} accélérateur d'œuf ⚡` : r.pet ? `Compagnon exclusif : ${SPECIES[r.pet].name}` : `Accessoire : ${COSMETICS[r.cos].name}`;
function grant(r, why) {
  if (r.coins) addCoins(r.coins, why);
  if (r.egg) S.eggs.push({ type: r.egg, min: 0 });
  if (r.boost) S.boosts += r.boost;
  if (r.pet) S.pets.includes(r.pet) ? addCoins(150, `${why} (compagnon déjà là)`) : (S.pets.push(r.pet), addMemory(r.pet, 'meet'));
  if (r.cos && !S.owned.includes(r.cos)) S.owned.push(r.cos);
}
// Série : le joueur coche « Je suis là » une fois par jour ; les gels de série couvrent les jours manqués
function checkIn() {
  const st = S.streak;
  if (st.last === today()) return;
  const missed = st.last ? dayNum(today()) - dayNum(st.last) - 1 : Infinity;
  if (missed <= S.freezes) {
    S.freezes -= missed; st.cur++;
    if (missed) toast(`🧊 Gel de série utilisé (${missed}) : ta série continue !`);
  } else st.cur = 1;
  st.last = today(); st.best = Math.max(st.best, st.cur); checkedAt = Date.now();
  const r = STREAK_REWARDS[st.cur];
  if (r) { grant(r, `Série de ${st.cur} jours`); toast(`🔥 ${st.cur} jours de série ! 🎁 ${rewardText(r)}`); }
  else toast(`🔥 Journée validée : ${st.cur} j de série`);
  save(); renderAll(); fxFlame(st.cur, st.cur > 1 && missed > 0);
}
// Posée à côté de #scene et pas dans le badge : renderTimer() réécrit son texte à chaque tick, et .scene couperait ce qui dépasse
function fxFlame(days, gel) { // gel : un gel de série vient de servir, la flamme sort d'un bloc de glace
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !$('#streakBadge').offsetParent) return;
  const i = flameTier(days), [, h, embers] = FLAME_TIERS[i], w = Math.round(h * .85) | 1, N = 6; // N images côte à côte, qui bouclent
  const tongues = [[0, 1, .32], [.24, .62, .2], [-.25, .7, .2], [.36, .4, .13]].slice(0, i + 1); // langues : décalage, hauteur, demi-largeur ; une de plus par palier
  const flamme = (X, y) => {
    const a = Math.floor(X / w) / N * 2 * Math.PI, x = X % w - (w - 1) / 2, up = h - y - .5 - (2 * x / w) ** 2 * h * .16; // up = hauteur au-dessus d'une base arrondie
    let c = null, best = 0;
    tongues.forEach(([dx, th, r], k) => {
      const v = up / (h * th * (.92 + .08 * Math.sin(a + k * 2))); // 0 à la base, 1 à la pointe
      if (v < 0 || v > 1) return;
      const half = r * w * (v < .3 ? .5 + .5 * Math.sqrt(v / .3) : (1 - v) / .7), d = half - Math.abs(x - dx * w - Math.sin(a + k * 2 - v * 4) * v * w * .1);
      const q = d / (r * w) - v * .3;
      if (d <= 0 || q + 1 < best) return;
      best = q + 1; c = d < 1 || up < 1 ? PXC.P : !k && q > .5 ? PXC.w : q > .25 ? PXC.y : PXC.o;
    });
    return c;
  }, img = pxURL(w * N, h, flamme);
  const fx = document.createElement('div');
  fx.className = 'fx-flame'; fx.setAttribute('aria-hidden', 'true');
  fx.style.cssText = `--w:${w};--h:${h}`;
  fx.innerHTML = '<div class="fx-flame-fire"><i></i></div>' + Array.from({ length: embers }, (_, k) =>
    `<b style="--x:${Math.round((Math.random() - .5) * w)};--d:${(.15 + k * .75 / embers).toFixed(2)}s;background:${[PXC.o, PXC.y, PXC.P][k % 3]}"></b>`).join('');
  fx.querySelector('i').style.backgroundImage = img;
  if (gel) { // 3 images côte à côte : le bloc entier, une fente, puis plusieurs ; il éclate et la flamme démarre
    const W = w + 6, H = h + 5, fige = { [PXC.P]: '#C9A6E4', [PXC.o]: '#F4B5E8', [PXC.y]: '#FFB8EE', [PXC.w]: '#FFF7FE' }, zig = y => [0, 1, 2, 1, 0, -1, -2, -1][y & 7];
    const glace = document.createElement('div'); glace.className = 'fx-glace';
    glace.style.cssText = `--w:${W};--h:${H}`;
    glace.style.backgroundImage = pxURL(W * 3, H, (X, y) => {
      const n = X / W | 0, x = X % W, r = W - 1 - x, b = H - 1 - y, bord = Math.min(x, r, y, b);
      if (x + y < 2 || r + y < 2 || x + b < 1 || r + b < 1) return null; // coins cassés
      if (n && y < H * .62 && x === Math.round(W * .36) + zig(y) || n > 1 && (y > H * .3 && x === Math.round(W * .66) - zig(y + 2) || y === Math.round(H * .55) + (zig(x) >> 1) && x > W * .3)) return '#7A2380';
      if (!bord) return x && y ? '#4FE3FF' : '#8FF0FF';
      if (x > 1 && y > 1 && (x + y === 6 || x + y === 7 || x + y === 10) && x < 9) return '#FFF7FE'; // reflet
      const c = flamme(Math.max(0, Math.min(w - 1, x - 3)), y - 3); // la flamme prise dedans
      return y > 2 && b > 1 && c ? fige[c] : x + y > (W + H) * .62 ? '#8FF0FF' : '#BFF6FF';
    });
    fx.classList.add('gel');
    fx.append(glace, ...Array.from({ length: 12 }, (_, k) => {
      const e = document.createElement('u'), a = k / 12 * 2 * Math.PI;
      e.style.cssText = `--x:${Math.round(Math.cos(a) * W * (.8 + k % 3 * .3))};--y:${Math.round(Math.sin(a) * H * .5 - H * .5)};--s:${2 + k % 3};background:${['#8FF0FF', '#BFF6FF', '#4FE3FF', '#FFF7FE'][k % 4]}`;
      return e;
    }));
  }
  $('#scene').before(fx);
  setTimeout(() => fx.remove(), gel ? 2700 : 1700);
}
function checkAch() { // appelé à chaque rendu : débloque succès et accessoires d'amitié
  const lv = maxLevel(), before = S.ach.length + S.owned.length;
  Object.entries(LEVEL_UNLOCKS).forEach(([l, u]) => u.cos && lv >= l && !S.owned.includes(u.cos) && S.owned.push(u.cos));
  ACH.forEach(a => {
    if (S.ach.includes(a.id) || a.val() < a.goal) return;
    S.ach.push(a.id); grant(a.reward, `Succès « ${a.name} »`); toast(`🏆 Succès : ${a.name} ! 🎁 ${rewardText(a.reward)}`);
  });
  if (S.ach.length + S.owned.length !== before) save();
}
