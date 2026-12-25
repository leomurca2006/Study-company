// ---------- Gains ----------
function addCoins(n, why) { // toute variation de pièces passe par ici (historique dans Réglages)
  if (!n) return;
  if (n > 0) coinAt = Date.now();
  S.coins += n; S.tx.unshift({ at: Date.now(), n, why });
  S.tx.length = Math.min(S.tx.length, CFG.txMax);
}
function earn(n, why) { // pièces gagnées en révisant, plafonnées par jour
  const d = dayStats(); n = Math.max(0, Math.min(Math.round(n), CFG.coinsPerDay - d.coins));
  d.coins += n; addCoins(n, why); return n;
}
// Expédition : ce que rapporte un compagnon parti pendant min minutes de révision
const expeReward = min => min < CFG.expeMinMin ? { coins: 0, boost: 0, souvenir: false }
  : { coins: Math.min(CFG.expeMaxCoins, Math.floor(min / CFG.expeCoinMin)), boost: +(min >= CFG.expeBoostMin), souvenir: min >= CFG.expeLong };
{ const t = (m, s) => JSON.stringify(expeReward(m)) === s;
  console.assert(t(0, '{"coins":0,"boost":0,"souvenir":false}') && t(9, '{"coins":0,"boost":0,"souvenir":false}') && t(10, '{"coins":3,"boost":0,"souvenir":false}')
    && t(90, '{"coins":30,"boost":1,"souvenir":false}') && t(120, '{"coins":40,"boost":1,"souvenir":true}') && t(1000, '{"coins":100,"boost":1,"souvenir":true}'), 'expeReward'); }
function credit(sec, full, subId) { // full : session complète (bonus)
  S.carry += sec;
  const m = Math.floor(S.carry / 60);
  S.carry -= m * 60;
  const ev = eventOf(today()), d = dayStats(), sub = S.subjects.find(s => s.id == subId);
  const coins = earn(m * (ev.coinMult || 1) + (full ? CFG.coinsFull : 0), full ? 'Session complète' : 'Révision');
  const pa = addPA(m * CFG.paPerMin * (ev.paMult || 1));
  d.sessions++; S.totalMin += m; d.minutes += m;
  S.lastStudy = today(); S.lastStudyAt = Date.now(); S.decayed = 0;
  if (sub) { sub.min += m; if (!d.subjects.includes(sub.id)) d.subjects.push(sub.id); }
  S.eggs.forEach(e => e.min += m * (ev.eggMult || 1));
  if (S.expe) S.expe.min += m; // l'expédition avance avec les œufs, sans bonus d'événement
  if (m) toast(`+${m} min révisées · +${coins} 🪙${pa ? ` · +${pa} 💗` : ''}${d.coins >= CFG.coinsPerDay ? ' (plafond du jour atteint)' : ''}`);
  return coins;
}

// ---------- Minuteur ----------
// État sauvegardé à part (clé 'jardin_timer') pour survivre à un rechargement de page.
const T = { mode: 'pomodoro', phase: 'work', running: false, started: false, left: 0, total: 0, elapsed: 0, pending: 0, count: 0, last: 0, id: null, sub: '', goal: '', midSaid: false,
  pauseSec: 0, pausedAt: 0, charged: 0, paid: false, played: false }; // played : le mini-jeu de cette pause a déjà rapporté ses pièces // pauses prises pendant le travail de la session, pièces déjà retirées pour elles, et si la série en a coûté
const PHASE_LABEL = { work: 'Concentration', short: 'Petite pause', long: 'Grande pause' };
const saveTimer = () => store.set('jardin_timer', JSON.stringify({ ...T, id: null }));
const minutesOf = p => { // durée d'une phase selon le rythme choisi
  const c = S.cfg;
  if (p === 'work' && T.mode === 'libre') return c.libre;
  return (PRESETS[c.preset] || [c.work, c.short, c.long])[['work', 'short', 'long'].indexOf(p)];
};

function setPhase(p) {
  T.phase = p; T.started = false;
  T.total = T.mode === 'chrono' ? 0 : 60 * minutesOf(p);
  T.left = T.total; T.elapsed = 0; T.pauseSec = T.pausedAt = T.charged = 0; T.played = false;
  saveTimer(); renderTimer();
}
const pauseTotal = () => T.pauseSec + (T.pausedAt ? (Date.now() - T.pausedAt) / 1000 : 0); // secondes de pause dans cette session de travail
function chargePause() { // au-delà de CFG.pauseFree min de pause dans la session : -1 pièce par minute, retirée au fil de l'eau
  const due = Math.floor(pauseTotal() / 60 - CFG.pauseFree) * CFG.pausePenalty - T.charged;
  if (!(due > 0)) return;
  T.charged += due; T.paid = true; addCoins(-Math.min(due, S.coins), 'Pause trop longue');
  toast(`⏸️ Pause de plus de ${CFG.pauseFree} min : -${due} 🪙`); saveTimer(); save(); renderHeader();
}
// Vague de lumière qui traverse la chambre au changement de phase : magenta = travail, cyan = pause
let fxWaveId = 0;
function fxWave(phase) {
  // 'loading' : reprise d'un minuteur au chargement de la page, pas un vrai passage
  if (document.readyState === 'loading' || document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  $('.fx-wave')?.remove(); clearTimeout(fxWaveId);
  const w = document.createElement('div'), cv = w.appendChild(document.createElement('canvas')), g = cv.getContext('2d');
  w.className = `fx-wave ${phase === 'work' ? 'work' : 'break'}`; w.setAttribute('aria-hidden', 'true');
  cv.width = 56; cv.height = 100; // le CSS garde ces proportions
  const [rgb, bord] = phase === 'work' ? ['255,79,216', '255,143,230'] : ['79,227,255', '191,246,255'], bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let y = 0; y < 100; y++) {
    const front = 51 + Math.round(2.4 * Math.sin(y / 9) + 1.6 * Math.sin(y / 3.7)); // bord avant en escalier
    for (let x = 0; x <= front; x++) { // 5 paliers tramés : front vif, traîne qui se défait en pixels
      const n = Math.floor((x / front) ** 1.6 * 4 + (bayer[y % 4 * 4 + x % 4] + .5) / 16);
      if (n) { g.fillStyle = `rgba(${front === x ? bord : rgb},${n * .12})`; g.fillRect(x, y, 1, 1); }
    }
  }
  $('#scene .room').after(w); // à côté de .room, que renderAll() reconstruit ; sous le minuteur et la bulle
  const W = w.offsetWidth, band = cv.offsetWidth; cv.style.setProperty('--fx-wave-end', `${W}px`);
  for (let i = 0; i < 16; i++) { // étincelles allumées au passage du front
    const s = w.appendChild(document.createElement('i')), x = (i + Math.random()) / 16;
    s.style.cssText = `left:${x * 100}%;top:${8 + Math.random() * 84}%;animation-delay:${1.2 * (x * W + band * .3) / (W + band)}s`;
  }
  fxWaveId = setTimeout(() => w.remove(), 1900);
}
// Série de pomodoros terminée : feux d'artifice en pixels dans la chambre, les compagnons dansent (classe .fete)
const FEUX = [[0, .2, .3, 0], [.35, .8, .24, 1], [.75, .34, .16, 2], [1.05, .68, .36, 3], [1.35, .12, .2, 1], [1.5, .9, .42, 2], [1.75, .5, .3, 0, true]]; // départ en s, x et y (part de la scène), couleurs, cœur ?
const FEUX_COUL = [['#FF4FD8', '#7A2380', '#FF8FE6'], ['#4FE3FF', '#8E5BB5', '#BFF6FF'], ['#FFC46B', '#E8943A', '#FFD99A'], ['#4FE3B0', '#22A783', '#B8F5E0']]; // vive, puis la seconde : foncée le jour, pâle la nuit
function feuPixels(p, t, [at, fx, fy, coul, coeur], W, H, nuit) { // une fusée à l'instant t : p(x, y, taille, couleur)
  const x0 = fx * W, y0 = fy * H, u = t - at - .4, [vif, fonce, pale] = FEUX_COUL[coul], second = nuit ? pale : fonce;
  if (t < at || u > 1.2) return;
  if (u < 0) { // elle monte en ralentissant, avec sa traîne
    for (let k = 0; k < 5; k++) { const q = Math.max(0, u / .4 + 1 - k * .06); p(x0 + (k + (t * 20 | 0)) % 2 * (k > 1), H * .92 + (y0 - H * .92) * (1 - (1 - q) ** 2), k ? 1 : 2, k > 2 ? '#E8943A' : k ? '#FFC46B' : vif); }
    return;
  }
  const R = H * (coeur ? .29 : .25), g = 1 - Math.exp(-4.5 * u), tombe = u * u * H * .12, N = coeur ? 48 : 54;
  if (u < .1) for (const [a, b] of [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2], [4, 0], [-4, 0], [0, 4], [0, -4]]) p(x0 + a, y0 + b, 2, '#FFF7FE');
  for (let i = 0; i < N; i++) {
    const h = hash2(i, coul + at * 20), a = i / N * 2 * Math.PI, rang = coeur ? 0 : i % 3; // trois couronnes
    if (u > .75 && (h + (t * 16 | 0)) % 3 === 0 || u > .9 + h % 30 / 100) continue; // les étincelles clignotent puis s'éteignent
    const [dx, dy] = coeur ? [Math.sin(a) ** 3, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16] : [Math.cos(a), Math.sin(a)];
    const r = R * (coeur ? 1 : [.9 + h % 20 / 100, .62, .34][rang]), n = coeur ? 2 : 5 - rang;
    for (let k = n; k >= 0; k--) { // la traîne, du bout vers l'étincelle ; elle se raccourcit en ralentissant
      const v = g - k * (.02 + .075 * (1 - g)); if (v < 0 || k && u > .8) continue;
      p(x0 + dx * r * v, y0 + dy * r * v + tombe * (1 - k * .06), k || u > .85 ? 1 : 2, k > 1 || rang === 1 ? second : vif);
    }
  }
}
function fxSerie() {
  if (sansAnim()) return;
  if (fxLevelNext || fxLevelEl) return setTimeout(fxRoomReady, 700, fxSerie); // le niveau d'amitié gagné passe d'abord
  const sc = $('#scene'), cv = document.createElement('canvas'), H = cv.height = 120, W = cv.width = Math.round(H * sc.clientWidth / sc.clientHeight), t0 = performance.now(); let avant = 0;
  cv.className = 'fx-serie'; cv.setAttribute('aria-hidden', 'true');
  sc.querySelector('.room').after(cv); sc.classList.add('fete'); // à côté de .room, que renderAll() reconstruit ; sous le minuteur
  const g = pxCtx(cv), image = now => {
    const t = (now - t0) / 1000;
    if (t > 3.4) { cv.remove(); return sc.classList.remove('fete'); }
    requestAnimationFrame(image);
    if (now - avant < 45) return; // 20 images/s suffisent au pixel art
    avant = now; g.clear(); FEUX.forEach(b => feuPixels((x, y, s, c) => g.rect(x, y, s, s, c), t, b, W, H, S.night));
  };
  requestAnimationFrame(image);
}
// Expédition : le compagnon traverse la chambre avec son baluchon et salue le compagnon actif ; au retour, dans l'autre sens
let fxExpeNext = null; // voyage à montrer à la prochaine visite de la chambre { sp, back, coins } ; envoyé puis rappelé avant : seul le retour se joue
function fxExpeSoon(v) {
  if (sansAnim()) return;
  if (!fxExpeNext) fxRoomReady(fxExpe);
  fxExpeNext = v;
}
async function fxExpe() {
  const { sp, back, coins } = fxExpeNext; fxExpeNext = null;
  if (sp === S.species) return; // rentré, puis choisi comme compagnon actif : il est déjà là
  const sc = $('#scene'), el = document.createElement('div');
  el.className = `fx-expe marche${back ? ' retour' : ''}`; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<div>${petSVG(sp)}${pix('baluchon', 3)}</div>`;
  sc.querySelector('.room').after(el);
  const L = sc.clientWidth, w = el.offsetWidth, pet = $('#scene .pet.main').getBoundingClientRect(), x = pet.left - sc.getBoundingClientRect().left;
  const halte = Math.max(0, Math.min(L - w, back ? x + pet.width * .95 : x - w * .95)), [de, a] = back ? [L + w * .4, -w * 1.4] : [-w * 1.4, L + w * .4];
  const va = (d, f, easing) => el.animate([{ translate: `${d}px` }, { translate: `${f}px` }], { duration: 500 + Math.abs(f - d) * 900 / (L / 2), easing, fill: 'forwards' }).finished;
  await va(de, halte, 'ease-out');
  el.classList.remove('marche'); el.classList.add('salut');
  const p = $('#scene .pet.main'); p.classList.add('anim-calin'); setTimeout(() => p.classList.remove('anim-calin'), 1300);
  if (coins) { // le butin saute du baluchon
    el.insertAdjacentHTML('beforeend', `<span>${pix('piece', 2)}</span>`.repeat(3));
    el.querySelectorAll('span').forEach((c, i) => c.animate([{ translate: '0 0', opacity: 1, easing: 'ease-out' }, { translate: `${(i - 1) * 1.1}em -2.6em`, offset: .45, easing: 'ease-in' }, { translate: `${(i - 1) * 1.8}em -.4em`, opacity: 1, offset: .9 }, { translate: `${(i - 1) * 1.8}em -.4em`, opacity: 0 }], { duration: 800, delay: 150 + i * 90, fill: 'both' }));
  }
  await new Promise(r => setTimeout(r, coins ? 1200 : 900));
  el.classList.remove('salut'); el.classList.add('marche');
  await va(halte, a, 'ease-in'); el.remove();
}
// Mission ou quête réclamée : les pièces jaillissent du bouton et volent jusqu'à la bourse, dont le compteur monte à chaque arrivée
let fxPayAir = 0; // pièces déjà dans S.coins mais encore en vol, retirées du compteur affiché
function fxPay(btn, total) { // avant renderAll() : le bouton « Réclamer » est encore là
  if (sansAnim()) return;
  const mid = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [x, y] = mid(btn), [X, Y] = mid($('.coins'));
  const n = Math.min(16, 6 + Math.round(total / 10)), box = document.createElement('div');
  box.className = 'fx-pay'; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = Array.from({ length: n }, (_, i) => `<i style="left:${x}px;top:${y}px">${pix('piece', 2 + i % 2)}</i>`).join('');
  document.body.append(box); fxPayAir += total;
  [...box.children].forEach((c, i) => {
    const a = i / n * 2 * Math.PI, r = 34 + i % 3 * 16, part = Math.round(total * (i + 1) / n) - Math.round(total * i / n); // les parts font exactement le total
    c.firstChild.animate([{ scale: '1 1' }, { scale: '.2 1' }], { duration: 170 + i % 4 * 30, iterations: Infinity, direction: 'alternate' });
    c.animate([{ transform: 'translate(-50%, -50%) scale(.3)', easing: 'ease-out' }, { transform: `translate(calc(${Math.cos(a) * r}px - 50%), calc(${Math.sin(a) * r}px - 50%))`, offset: .3, easing: 'cubic-bezier(.6, 0, .8, .6)' },
      { transform: `translate(calc(${X - x}px - 50%), calc(${Y - y}px - 50%)) scale(.7)` }], { duration: 850, delay: i * 40, fill: 'both' }).onfinish = () => {
      fxPayAir -= part; fxCoinCount(fxCoinAir); c.remove(); if (!box.children.length) box.remove();
      $('.coins').animate([{ transform: `scale(${box.children.length ? 1.1 : 1.2})` }, { transform: 'none' }], { duration: box.children.length ? 110 : 300, easing: 'ease-out' });
    };
  });
}
// Respiration guidée de la pause : halo derrière le compagnon (PXANIM.souffle), qui gonfle avec lui ; sa bulle donne le rythme
let breathAt = 0, breathT = 0; // début (performance.now), 0 = arrêtée ; minuterie du prochain changement
const breathPos = (ms, a = CFG.breathIn * 1000, b = CFG.breathOut * 1000) => { // up : on inspire ; open : ouverture du halo, de 0 à 1 ; left : ms avant de changer
  const t = ms % (a + b), up = t < a, s = (1 - Math.cos((up ? t / a : (t - a) / b) * Math.PI)) / 2;
  return { up, open: up ? s : 1 - s, left: (up ? a : a + b) - t };
};
{ const s = ms => { const { up, open, left } = breathPos(ms, 4000, 6000); return `${up} ${open.toFixed(2)} ${left}`; };
  console.assert(s(0) === 'true 0.00 4000' && s(2000) === 'true 0.50 2000' && s(4000) === 'false 1.00 6000' && s(7000) === 'false 0.50 3000' && s(10000) === s(0), 'breathPos'); }
function breathStep() {
  const { up, left } = breathPos(performance.now() - breathAt);
  bubble = up ? 'Inspire…' : 'Expire…'; renderTimer();
  breathT = setTimeout(breathStep, left + 5); // + 5 : jamais juste avant le changement
}
function breathPlace() { // renderCompanions() l'appelle après avoir redessiné la chambre
  $('#scene .fx-souffle')?.remove();
  if (!breathAt) return;
  $('#scene .pet.main').insertAdjacentHTML('beforebegin', `<span class="fx-souffle">${pxa('souffle')}</span>`);
  if (sansAnim()) return; // le halo reste fixe, la bulle donne quand même le rythme
  $$('#scene .pet svg').forEach(p => { // remplace « il s'étire » (stretch) tant que ça dure
    p.animate([{ transform: 'none', easing: 'ease-in-out' }, { transform: 'scale(1.07, 1.1)', offset: CFG.breathIn / (CFG.breathIn + CFG.breathOut), easing: 'ease-in-out' }, { transform: 'none' }],
      { id: 'souffle', duration: (CFG.breathIn + CFG.breathOut) * 1000, iterations: Infinity }).currentTime = performance.now() - breathAt;
  });
}
function breathToggle(on = !breathAt) {
  clearTimeout(breathT); breathAt = on ? performance.now() : 0;
  $$('#scene .pet svg').forEach(p => p.getAnimations().forEach(a => a.id === 'souffle' && a.cancel()));
  $('#scene').classList.toggle('souffle', on); $('#bubble').setAttribute('aria-live', on ? 'polite' : 'off');
  $('#breathBtn').textContent = on ? '🌬️ Arrêter' : '🌬️ Respirer';
  breathPlace(); PXA.sync();
  if (on) breathStep(); else { say(T.phase === 'work' ? 'idle' : 'pause'); renderTimer(); }
}
function start() {
  if (T.running) return pause();
  if (T.pausedAt) { chargePause(); T.pauseSec = pauseTotal(); T.pausedAt = 0; }
  if (!T.started) {
    if (T.phase === 'work') { T.sub = $('#subjectSelect').value; T.goal = $('#goalInput').value.trim(); T.midSaid = false; if (!T.count) T.paid = false; } // 1er pomodoro : nouvelle série
    say(T.phase === 'work' ? 'start' : 'pause');
    if (T.phase === 'work') fxWave('work'); // celle de la pause est partie dans phaseEnd()
    // demandé une seule fois sur cet appareil (après un clic) : même si le navigateur oublie la réponse ou si la fenêtre est fermée sans choisir
    if (window.Notification?.permission === 'default' && !store.raw('jardin_notif')) { store.set('jardin_notif', '1'); Notification.requestPermission().catch(() => {}); }
  }
  T.running = T.started = true; T.last = Date.now();
  T.id = setInterval(tick, 250);
  saveTimer(); renderAll();
}
function pause() {
  if (T.running && T.phase === 'work') T.pausedAt = Date.now();
  T.running = false; clearInterval(T.id); saveTimer(); renderTimer();
}
function tick() {
  const now = Date.now(); let dt = (now - T.last) / 1000; T.last = now; // Date.now : reste juste même si l'onglet est en arrière-plan
  if (T.mode !== 'chrono') dt = Math.min(dt, T.left);
  if (T.phase === 'work') T.pending += dt;
  if (T.mode === 'chrono') T.elapsed += dt;
  else {
    T.left -= dt;
    if (T.left <= 0) return phaseEnd();
    if (T.phase === 'work' && !T.midSaid && T.left <= T.total / 2) { T.midSaid = true; say('mid'); }
  }
  saveTimer(); renderTimer();
}
function phaseEnd() {
  pause(); beep(); let next = false; phaseAt = Date.now();
  if (T.phase === 'work') {
    endFocus(true);
    if (T.mode !== 'pomodoro') setPhase('work');
    else if (++T.count >= S.cfg.rounds) { // tous les pomodoros choisis sont faits : la série s'arrête là
      dayStats().pomos++; if (!T.paid) dayStats().cleanSeries++; T.count = 0; setPhase('work');
      toast(`🎉 Tes ${S.cfg.rounds} pomodoros sont terminés, bravo !`); fxRoomReady(fxSerie);
    } else { dayStats().pomos++; setPhase(T.count % 4 ? 'short' : 'long'); next = S.cfg.auto; }
    notify('Session terminée ! Pause bien méritée 🌼');
  } else { setPhase('work'); next = S.cfg.auto; notify(next ? 'Fin de la pause, c\'est reparti 🍅' : 'Fin de la pause. On s\'y remet quand tu veux 🍅'); }
  breakIds = T.phase === 'work' ? [] : breakPick(S.cards, CFG.breakCards);
  save(); renderAll();
  if (T.phase !== 'work' && document.readyState !== 'loading') { // le bilan ouvert voile la chambre : la vague attend sa fermeture (rien si la phase a fini page fermée)
    const d = $('#debrief');
    if (d.open) d.onclose = () => { d.onclose = null; if (T.phase !== 'work') fxWave('break'); };
    else fxWave('break');
  }
  if (next) start(); // enchaînement automatique : la phase suivante démarre seule (jamais après le dernier pomodoro)
  if (breakIds.length) { // après start() : sa réplique « pause » ne doit pas cacher la proposition
    bubble = `${breakIds.length} fiche${breakIds.length > 1 ? 's' : ''} à revoir pendant la pause ? 📇`; bubbleAt = Date.now(); renderTimer();
  }
}
// Fiches de la pause : seulement celles à revoir aujourd'hui, les plus en retard d'abord (rien n'est proposé si aucune n'est due)
let breakIds = [];
const breakPick = (cards, n) => cards.filter(isDue).sort((a, b) => (a.due || '').localeCompare(b.due || '')).slice(0, n).map(c => c.id);
// Mini-jeux de la pause : quelques pièces (première partie terminée de chaque pause, tous jeux confondus), jamais d'amitié (1 PA = 1 min de révision)
const gameCoins = n => Math.min(CFG.gameMaxCoins, Math.floor(n / CFG.gameStars));
const PAIRS = { etoile: 'Étoile', coeurMini: 'Cœur', flocon: 'Flocon', fraise: 'Fraise', pousse: 'Pousse', tasse: 'Tasse' }; // « Paires » : 12 cartes, 2 de chaque sprite
const pairCoins = n => Math.min(CFG.gameMaxCoins, Math.floor(n / CFG.gamePairCoin));
console.assert(pairCoins(0) === 0 && pairCoins(CFG.gamePairCoin * 2 + 1) === 2 && pairCoins(Object.keys(PAIRS).length) === CFG.gameMaxCoins, 'pairCoins : toutes les paires = le maximum');
const bubbleCoins = n => Math.min(CFG.gameMaxCoins, Math.floor(n / CFG.gameBubbles)); // n = points, jamais négatif (popBubble)
console.assert(bubbleCoins(0) === 0 && bubbleCoins(CFG.gameBubbles * 2 + 1) === 2 && bubbleCoins(999) === CFG.gameMaxCoins, 'bubbleCoins');
const mazeCoins = n => Math.min(CFG.gameMaxCoins, n * CFG.gameMazeCoin); // n = labyrinthes réussis
console.assert(mazeCoins(0) === 0 && mazeCoins(1) === Math.min(CFG.gameMaxCoins, CFG.gameMazeCoin) && mazeCoins(999) === CFG.gameMaxCoins, 'mazeCoins');
const suiteCoins = n => Math.min(CFG.gameMaxCoins, Math.floor(n / CFG.gameSuite)); // n = longueur de la plus longue suite réussie (= suites réussies, une dalle de plus par manche)
console.assert(suiteCoins(0) === 0 && suiteCoins(CFG.gameSuite * 2 + 1) === 2 && suiteCoins(999) === CFG.gameMaxCoins, 'suiteCoins');
const MAZE_DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
function makeMaze(w, h) { // parcours en profondeur : un seul chemin entre deux cases ; lignes de (2w+1) × (2h+1) pixels, '#' = mur, '.' = passage, cases aux coordonnées impaires
  const m = [...Array(2 * h + 1)].map(() => Array(2 * w + 1).fill('#')), stack = [[1, 1]];
  m[1][1] = '.';
  while (stack.length) { // une case voisine pas encore visitée (hors de la grille : undefined), sinon on revient en arrière
    const [x, y] = stack.at(-1), next = MAZE_DIRS.filter(([dx, dy]) => m[y + 2 * dy]?.[x + 2 * dx] === '#');
    if (!next.length) { stack.pop(); continue; }
    const [dx, dy] = next[Math.floor(Math.random() * next.length)];
    m[y + dy][x + dx] = m[y + 2 * dy][x + 2 * dx] = '.'; stack.push([x + 2 * dx, y + 2 * dy]);
  }
  return m.map(r => r.join(''));
}
console.assert([0, 1, 2].every(() => makeMaze(9, 7).join('').split('.').length - 1 === 2 * 9 * 7 - 1), 'makeMaze : toutes les cases ouvertes, un arbre (cases + cases - 1 passages)');
const GAMES = {
  etoiles: { name: '⭐ Attrape les étoiles', icon: '⭐', unit: 'étoile', coins: gameCoins, rule: `1 🪙 toutes les ${CFG.gameStars} étoiles`,
    help: 'déplace ton compagnon avec les flèches (ou A/Q et D), ou en glissant le doigt' },
  paires: { name: '🃏 Paires', icon: '🃏', unit: 'paire', coins: pairCoins, rule: `1 🪙 toutes les ${CFG.gamePairCoin} paires`,
    help: 'retourne les cartes deux par deux (clic, ou flèches et Entrée) et retrouve toutes les paires' },
  bulles: { name: '🫧 Bulles', icon: '🫧', unit: 'point', coins: bubbleCoins, rule: `1 🪙 tous les ${CFG.gameBubbles} points, les bulles violettes en enlèvent un`,
    help: 'éclate les bulles bleues en les touchant, ou vise avec les flèches et appuie sur Espace ; évite les violettes' },
  labyrinthe: { name: '🌀 Labyrinthe', icon: '🌀', unit: 'labyrinthe', coins: mazeCoins, rule: `${CFG.gameMazeCoin} 🪙 par labyrinthe réussi`,
    help: 'mène ton compagnon jusqu\'à l\'étoile avec les flèches (ou ZQSD), en touchant à côté de lui ou en glissant le doigt' },
  suite: { name: '🔆 Suite lumineuse', icon: '🔆', unit: 'dalle', coins: suiteCoins, rule: `1 🪙 toutes les ${CFG.gameSuite} suites réussies, deux erreurs et c'est fini`,
    help: 'regarde les dalles s\'allumer puis rejoue la suite (clic, touches 1 à 4, ou flèches et Entrée)' },
};
let game = null, gameKind = 'etoiles'; // partie en cours (pas sauvegardée) : x / to = compagnon (ou viseur) et cible du pointeur en % du terrain, dir / vdir = flèches, stars = étoiles qui tombent, bubbles = bulles ; gameKind = dernier jeu choisi (Rejouer)
function openGame(kind) { // sans kind : le choix du jeu, le compagnon au milieu du terrain
  const f = $('#gameField'), G = GAMES[kind], pet = `<div class="game-pet">${petSVG(S.species, S.equip)}</div>`;
  if (game) cancelAnimationFrame(game.raf); // changer de jeu en pleine partie : celle-ci ne rapporte rien
  game = null;
  $$('[data-game]').forEach(b => b.setAttribute('aria-pressed', b.dataset.game === kind));
  $('#gameTitle').textContent = G ? G.name : '🎮 Mini-jeux de la pause';
  $('#gameAgain').hidden = true; $('#gameScore').textContent = $('#gameLeft').textContent = '';
  $('#gameMsg').textContent = T.played ? 'Partie pour le plaisir : tu as déjà gagné les pièces de cette pause.'
    : G ? `${G.rule} (${CFG.gameMaxCoins} 🪙 au plus), une partie récompensée par pause.` : `Choisis un jeu : la première partie finie de la pause rapporte jusqu'à ${CFG.gameMaxCoins} 🪙.`;
  f.classList.toggle('cards', kind === 'paires'); f.classList.toggle('suite', kind === 'suite');
  f.setAttribute('aria-label', G ? `Terrain : ${G.help}` : 'Terrain du mini-jeu');
  if (!$('#gameDlg').open) $('#gameDlg').showModal();
  if (!G) { f.innerHTML = pet; return $('[data-game]').focus(); }
  gameKind = kind;
  game = { kind, end: Date.now() + Math.min(CFG.gameSec, Math.max(1, T.left)) * 1000, x: 50, y: 40, to: null, dir: 0, vdir: 0, n: 0, stars: [], bubbles: [], next: 0, last: 0 };
  if (kind === 'paires') {
    game.cards = shuffle([...Object.keys(PAIRS), ...Object.keys(PAIRS)]).map(s => ({ s, open: false, done: false })); game.first = game.miss = null;
    f.innerHTML = game.cards.map((c, i) => `<button class="game-card" data-pair="${i}" aria-label="Carte ${i + 1}, cachée"></button>`).join('');
  } else if (kind === 'labyrinthe') newMaze(game);
  else if (kind === 'suite') {
    f.innerHTML = SUITE.map((c, i) => `<button class="suite-tile" data-suite="${i}" aria-label="Dalle ${i + 1}, ${c}"><b>${i + 1}</b></button>`).join('');
    Object.assign(game, { seq: [], miss: 0, lit: -1, offAt: 0 }); suiteNext(game);
  }
  else f.innerHTML = pet + (kind === 'bulles' ? `<span class="game-aim">${pix('viseur', 4)}</span>` : '');
  game.pet = f.querySelector('.game-pet'); game.aim = f.querySelector('.game-aim');
  (f.querySelector('.game-card, .suite-tile') || f).focus(); game.raf = requestAnimationFrame(gameLoop);
}
function gameLoop(now) {
  const g = game; if (!g) return;
  g.raf = requestAnimationFrame(gameLoop);
  if (now - g.last < 33) return; // ~30 images par seconde
  const dt = Math.min(.1, g.last ? (now - g.last) / 1000 : 0), left = (g.end - Date.now()) / 1000; g.last = now;
  if (left <= 0) return gameOver();
  if (g.kind === 'etoiles') starsTick(g, dt, now, left);
  if (g.kind === 'bulles') bubblesTick(g, dt, now);
  if (g.kind === 'suite') suiteTick(g, now);
  if (g.miss && now >= g.missAt) hideMiss(g); // Paires : deux cartes différentes se retournent
  $('#gameScore').textContent = `${GAMES[g.kind].icon} ${g.n}`; $('#gameLeft').textContent = `⏱️ ${Math.ceil(left)} s`;
}
function starsTick(g, dt, now, left) {
  const step = 70 * dt; // % du terrain par seconde
  if (g.to !== null) g.x += Math.max(-step, Math.min(step, g.to - g.x)); else g.x += g.dir * step;
  g.x = Math.max(10, Math.min(90, g.x));
  if (now >= g.next) { // une nouvelle étoile, un peu plus vite au fil de la partie
    const el = document.createElement('span'); el.className = 'game-star'; el.innerHTML = pix('etoile', 5);
    $('#gameField').append(el); g.stars.push({ x: 8 + Math.random() * 84, y: -6, v: 35 + Math.random() * 20 + (CFG.gameSec - left) * 1.2, el });
    g.next = now + 450 + Math.random() * 450;
  }
  g.stars = g.stars.filter(s => {
    s.y += s.v * dt;
    const caught = s.y > 74 && s.y < 92 && Math.abs(s.x - g.x) < 11;
    if (caught) g.n++;
    if (caught || s.y > 106) { s.el.remove(); return false; }
    s.el.style.left = `${s.x}%`; s.el.style.top = `${s.y}%`; return true;
  });
  g.pet.style.left = `${g.x}%`;
}
// « Bulles » : le compagnon souffle des bulles qui montent en rebondissant sur les bords ; le viseur suit les flèches ou le doigt
function bubblesTick(g, dt, now) {
  const step = 70 * dt;
  g.x = Math.max(4, Math.min(96, g.x + g.dir * step)); g.y = Math.max(6, Math.min(94, g.y + g.vdir * step));
  if (now >= g.next) {
    const trap = Math.random() < CFG.gameTrap, el = document.createElement('span');
    el.className = 'game-bubble'; el.innerHTML = pix('bulle', 4, trap ? 'buCPcV' : '');
    $('#gameField').append(el); g.bubbles.push({ x: 50, y: 68, vx: (Math.random() - .5) * 70, vy: -(14 + Math.random() * 12), trap, el });
    g.next = now + 380 + Math.random() * 380;
  }
  g.bubbles = g.bubbles.filter(b => {
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.x < 7 || b.x > 93) { b.vx = -b.vx; b.x = Math.max(7, Math.min(93, b.x)); }
    if (b.y < -10) { b.el.remove(); return false; }
    b.el.style.left = `${b.x}%`; b.el.style.top = `${b.y}%`; return true;
  });
  g.aim.style.left = `${g.x}%`; g.aim.style.top = `${g.y}%`;
}
function popBubble(x, y) { // x, y en % du terrain : la bulle la plus proche (24 px au plus) éclate
  const g = game, f = $('#gameField'), w = f.clientWidth / 100, h = f.clientHeight / 100;
  const b = g.bubbles.map(b => [Math.hypot((b.x - x) * w, (b.y - y) * h), b]).filter(([d]) => d < 24).sort((p, q) => p[0] - q[0])[0]?.[1];
  if (!b) return;
  g.n = Math.max(0, g.n + (b.trap ? -1 : 1)); g.bubbles.splice(g.bubbles.indexOf(b), 1);
  b.el.classList.add('pop'); setTimeout(() => b.el.remove(), 200);
}
// « Labyrinthe » : le compagnon part en haut à gauche, l'étoile (sortie en néon) est en bas à droite ; chaque sortie atteinte en génère un nouveau
const mazeCell = (x, y) => `${y + 1} / ${x + 1} / span 1 / span 1`; // en position absolue, une ligne de fin « auto » irait jusqu'au bord de la grille
function newMaze(g) {
  const [w, h] = CFG.gameMaze; g.maze = makeMaze(w, h); g.x = g.y = 1;
  $('#gameField').innerHTML = `<div class="maze" style="grid-template: repeat(${h}, 6px 1fr) 6px / repeat(${w}, 6px 1fr) 6px">${g.maze.join('').replace(/./g, c => c === '#' ? '<i class="w"></i>' : '<i></i>')}`
    + `<span class="maze-goal" style="grid-area: ${mazeCell(2 * w - 1, 2 * h - 1)}">${pix('etoile', 3)}</span><div class="maze-pet" style="grid-area: ${mazeCell(1, 1)}">${petSVG(S.species, S.equip)}</div></div>`;
}
function mazeStep(dx, dy, run) { // une case (flèches, tap) ; un glissé (run) suit le couloir jusqu'au prochain carrefour
  const g = game, m = g.maze, open = ([a, b]) => m[g.y + b][g.x + a] === '.';
  while (open([dx, dy])) {
    g.x += 2 * dx; g.y += 2 * dy;
    if (g.x === m[0].length - 2 && g.y === m.length - 2) { g.n++; return newMaze(g); }
    const ways = MAZE_DIRS.filter(([a, b]) => (a !== -dx || b !== -dy) && open([a, b]));
    if (!run || ways.length !== 1) break;
    [dx, dy] = ways[0];
  }
  $('#gameField .maze-pet').style.gridArea = mazeCell(g.x, g.y);
}
// « Suite lumineuse » : le jeu allume une suite de dalles (une de plus par manche), le joueur la rejoue ; une erreur = la suite est remontrée, deux = fin
const SUITE = ['magenta', 'cyan', 'ambre', 'menthe'], SUITE_HZ = [523, 659, 784, 1047];
function suiteNext(g) { g.seq.push(Math.floor(Math.random() * 4)); suiteShow(g, 'Regarde la suite…'); }
function suiteShow(g, msg) { g.pos = 0; g.showAt = Math.max(performance.now(), g.offAt) + 600; $('#gameMsg').textContent = msg; } // showAt !== null : les clics sont ignorés
function suiteLight(g, k) {
  g.lit = k; $$('#gameField .suite-tile').forEach((b, i) => b.classList.toggle('on', i === k));
  if (k < 0 || !AC) return; // pas de son sans contexte audio déjà ouvert
  try { const o = AC.createOscillator(), v = AC.createGain(), t = AC.currentTime; o.frequency.value = SUITE_HZ[k]; o.connect(v).connect(AC.destination); v.gain.setValueAtTime(.12, t); v.gain.exponentialRampToValueAtTime(.001, t + .35); o.start(t); o.stop(t + .35); } catch {}
}
function suiteTick(g, now) {
  if (g.showAt === null) { if (g.offAt && now >= g.offAt) { g.offAt = 0; suiteLight(g, -1); } return; }
  if (now < g.offAt) return; // la dernière dalle du joueur finit de s'allumer avant la suite
  const t = now - g.showAt, i = Math.floor(t / CFG.gameSuiteMs);
  if (i >= g.seq.length) { g.showAt = null; suiteLight(g, -1); $('#gameMsg').textContent = 'À toi : rejoue la suite.'; return; }
  const k = t >= 0 && t % CFG.gameSuiteMs < CFG.gameSuiteMs * .7 ? g.seq[i] : -1; // un petit noir entre deux dalles, même deux fois la même
  if (k !== g.lit) suiteLight(g, k);
}
function suitePress(k) {
  const g = game; if (g?.kind !== 'suite' || g.showAt !== null) return;
  suiteLight(g, k); g.offAt = performance.now() + 250;
  if (k !== g.seq[g.pos]) return ++g.miss >= 2 ? gameOver() : suiteShow(g, 'Raté ! Regarde encore une fois…');
  if (++g.pos === g.seq.length) { g.n = g.seq.length; suiteNext(g); }
}
// « Paires » : deux cartes pareilles restent visibles, deux différentes se cachent après 0,8 s (ou au clic suivant)
function drawCard(i) {
  const c = game.cards[i], b = $(`#gameField [data-pair="${i}"]`);
  b.innerHTML = c.open ? thumb(c.s) : ''; b.className = `game-card${c.open ? ' open' : ''}${c.done ? ' done' : ''}`;
  b.setAttribute('aria-label', c.open ? `${PAIRS[c.s]}${c.done ? ', paire trouvée' : ''}` : `Carte ${i + 1}, cachée`);
}
function hideMiss(g) { g.miss.forEach(i => { g.cards[i].open = false; drawCard(i); }); g.miss = null; }
function flipCard(i) {
  const g = game; if (!g || g.kind !== 'paires' || g.cards[i].open) return;
  if (g.miss) hideMiss(g);
  g.cards[i].open = true; drawCard(i);
  if (g.first === null) { g.first = i; return; }
  const a = g.first; g.first = null;
  if (g.cards[a].s !== g.cards[i].s) { g.miss = [a, i]; g.missAt = performance.now() + 800; return; }
  g.cards[a].done = g.cards[i].done = true; drawCard(a); drawCard(i); g.n++;
  if (g.cards.every(c => c.done)) gameOver(); // toutes trouvées avant la fin du temps
}
function gameOver() {
  const g = game, G = GAMES[g.kind]; cancelAnimationFrame(g.raf); [...g.stars, ...g.bubbles].forEach(s => s.el.remove());
  const paid = !T.played, coins = paid ? G.coins(g.n) : 0;
  if (paid) { T.played = true; addCoins(coins, 'Mini-jeu de la pause'); saveTimer(); save(); renderHeader(); }
  $('#gameScore').textContent = `${G.icon} ${g.n}`; $('#gameLeft').textContent = '⏱️ 0 s';
  $('#gameMsg').textContent = `${g.n} ${G.unit}${g.n > 1 ? 's' : ''}, +${coins} 🪙${paid ? '' : ' (partie pour le plaisir)'}`;
  $('#gameAgain').hidden = false; $('#gameAgain').focus(); game = null;
}
// Abandonner (travail), Terminer (chrono) ou Passer la pause
function finish() {
  pause(); chargePause();
  if (T.mode === 'pomodoro' && T.phase === 'work' && T.started) T.count = 0; // abandonner repart sur une nouvelle série
  if (T.phase === 'work' && T.pending > 0) endFocus(T.mode === 'chrono' && T.pending >= CFG.chronoFull * 60);
  setPhase('work'); save(); renderAll();
}
let happyUntil = 0;
function endFocus(full) { // fin d'une session de concentration : gains, historique, bilan
  const sec = T.pending; T.pending = 0;
  const long = sec >= CFG.minSession * 60;
  const coins = credit(sec, full && long, T.sub); // abandonner garde toujours ce qui a été gagné
  // toute minute travaillée (chrono, pomodoro, temps libre) entre dans l'historique, d'où viennent les stats semaine/mois/matières
  if ((sec >= 60 || full) && new Date(Date.now() - sec * 1000).getHours() < CFG.earlyHour) dayStats().early = 1; // commencée avant 9 h (les pauses la font commencer plus tôt encore)
  if (sec >= 60 || full) S.sessions.push({ at: Date.now(), date: today(), sec: Math.round(sec), sub: +T.sub || null, goal: T.goal, full, result: null, feel: null, sp: S.species });
  // journal : temps passé ensemble = sessions enregistrées avec ce compagnon actif (sp ; les sessions d'avant le journal n'en ont pas)
  const h = S.sessions.filter(x => x.sp === S.species).reduce((a, x) => a + x.sec, 0) / 3600;
  [10, 50, 100].forEach(n => h >= n && addMemory(S.species, 'hours', n));
  if (full) addMemory(S.species, 'first');
  if (!full && !long) return fxCoinStart(coins, null); // trop court pour le bilan
  $('#goalInput').value = '';
  happyUntil = Date.now() + 8000; if (full) partyUntil = Date.now() + 30000; say('end'); fxCoinStart(coins, S.sessions.at(-1));
}
// Pluie de pièces : elle tombe du haut de l'écran, puis le bilan. fxCoinAir = pièces déjà dans S.coins mais encore en l'air, retirées du compteur affiché
let fxCoinAir = 0, fxCoinDebrief = null; // session dont le bilan attend la fin de la pluie
function fxCoinCount(air) { fxCoinAir = air; $('#coins').textContent = Math.max(0, S.coins - air - fxPayAir); }
function fxCoinStart(n, session) {
  if (session) fxCoinDebrief = session;
  if (!n || matchMedia('(prefers-reduced-motion: reduce)').matches) return fxCoinEnd();
  fxCoinAir += n;
  setTimeout(fxCoinFly); // après le renderAll() de la fin de session ; onglet caché : visibilitychange relance
}
function fxCoinFly() {
  if (!fxCoinAir || document.hidden || $('.fx-coins')) return; // rien à payer, onglet caché ou pluie en cours
  if ($('dialog:modal')) return fxCoinEnd(); // une fenêtre cacherait la pluie
  const total = fxCoinAir, n = Math.min(60, 30 + total), H = innerHeight + 80, box = document.createElement('div');
  box.className = 'fx-coins'; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = Array.from({ length: n }, (_, i) => `<i style="left:${(i * 7 % n + Math.random()) / n * 100}%">${pix('piece', 2 + i % 3)}</i>`).join(''); // 3 tailles : les petites, plus loin, tombent moins vite
  document.body.append(box);
  [...box.children].forEach((c, i) => {
    c.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${H}px)` }], { duration: 1250 - i % 3 * 200, delay: 750 * i / n, easing: 'cubic-bezier(.4, .1, .8, .7)', fill: 'forwards' });
    c.firstChild.animate([{ scale: '1 1' }, { scale: '.2 1' }], { duration: 160 + i % 5 * 30, iterations: Infinity, direction: 'alternate' });
  });
  for (let k = 1; k <= 10; k++) setTimeout(() => { // le compteur monte pendant la pluie
    if (fxCoinAir) fxCoinCount(Math.round(total * (1 - k / 10)));
    $('.coins').animate([{ transform: `scale(${k === 10 ? 1.2 : 1.1})` }, { transform: 'none' }], { duration: k === 10 ? 300 : 110, easing: 'ease-out' });
  }, 500 + k * 120);
  setTimeout(() => { box.remove(); fxCoinEnd(); }, 2000);
}
function fxCoinEnd() {
  fxCoinCount(0);
  const s = fxCoinDebrief; fxCoinDebrief = null;
  if (s) openDebrief(s);
}
addEventListener('visibilitychange', fxCoinFly);
function notify(msg) {
  if (!document.hidden || window.Notification?.permission !== 'granted') return;
  try { new Notification('Chambre d\'Étude', { body: msg }); } catch {}
}
function beep() {
  if (!S.alertVol) return;
  try {
    const a = ctx();
    [0, 0.25].forEach((dt, i) => {
      const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + dt;
      o.connect(g).connect(a.destination); o.frequency.value = i ? 880 : 660;
      g.gain.setValueAtTime(0.4 * S.alertVol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 1);
      o.start(t); o.stop(t + 1);
    });
  } catch {}
}
let debriefOf = null; // session notée par le bilan ouvert
function openDebrief(s) {
  debriefOf = s; const dlg = $('#debrief');
  $('#debriefGoal').hidden = !s.goal;
  $('#debriefGoal p').textContent = `Objectif atteint ? « ${s.goal} »`;
  dlg.querySelectorAll('[data-result],[data-feel]').forEach(b => b.setAttribute('aria-pressed', 'false'));
  if (!dlg.open) dlg.showModal();
}

