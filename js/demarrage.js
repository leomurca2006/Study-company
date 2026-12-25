// ---------- Bloc-notes déplaçable : on l'attrape n'importe où sur son cadre (position sauvegardée) ----------
if (!S.pos || typeof S.pos !== 'object') S.pos = {};
function movable(el, key) {
  const grip = el.querySelector('.grip'), handle = el, place = ([x, y]) => { S.pos[key] = [x, y]; el.style.translate = `${x}px ${y}px`; };
  let from = null;
  place(Array.isArray(S.pos[key]) ? S.pos[key] : [0, 0]);
  handle.addEventListener('pointerdown', e => {
    if (e.target.closest('textarea, input, select, button:not(.grip)')) return; // on peut toujours écrire et cliquer
    from = [e.clientX - S.pos[key][0], e.clientY - S.pos[key][1]]; handle.setPointerCapture(e.pointerId);
  });
  handle.addEventListener('pointermove', e => { if (from) place([e.clientX - from[0], e.clientY - from[1]]); });
  handle.addEventListener('pointerup', () => { if (from) save(); from = null; });
  grip.addEventListener('dblclick', () => { place([0, 0]); save(); }); // ramène la fenêtre à sa place si elle est sortie de l'écran
  grip.addEventListener('keydown', e => {
    const d = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[e.key]; if (!d) return;
    e.preventDefault(); place([S.pos[key][0] + d[0], S.pos[key][1] + d[1]]); save();
  });
}
// Raccourcis : Espace = démarrer / pause, F = concentration, N = notes pendant le travail, Échap = fermer les notes ou quitter la concentration
document.addEventListener('keydown', e => {
  const t = e.target;
  if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || document.querySelector('dialog:modal') || t.closest('input, textarea, select, [contenteditable]')) return;
  if (t.closest('button, a') && t.matches(':focus-visible')) return; // navigation au clavier : Espace garde son rôle normal sur le bouton
  const k = e.key.toLowerCase();
  if (k === ' ') { e.preventDefault(); $('#startBtn').click(); }
  else if (k === 'f') $('#focusBtn').click();
  else if (k === 'n' && T.running && T.phase === 'work') $('#scene .pet.main')?.click();
  else if (k === 'escape') $('#notesDlg').open ? $('#notesDlg').close() : document.body.classList.contains('focus') && $('#focusBtn').click();
});
$('#pipBtn').hidden = !('documentPictureInPicture' in window);
$('#treatBtn').textContent = `🍪 Friandise · ${CFG.treatPrice} 🪙`;
$('#treatBtn').title = `Ton compagnon est content et son amitié ne baisse pas pendant ${CFG.decayHours} h`;
delete S.pos.chambre; // ancienne position de la chambre, qui n'est plus déplaçable
movable($('#notesDlg'), 'notes');
$('#weekGoal').addEventListener('change', e => {
  const v = Math.round(+e.target.value);
  if (v >= 1 && v <= 80) { S.weekGoal = v; save(); }
  renderStats();
});
$('#fontSize').addEventListener('change', e => { S.font = +e.target.value; save(); renderHeader(); });
$('#autoNight').addEventListener('change', e => { S.autoNight = e.target.checked; if (!syncNight()) save(); });
$('#semi').addEventListener('change', e => { S.semi = e.target.checked; save(); renderHeader(); });
$('#importCards').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  const sub = +$('#cardSub').value || null, key = c => c.q + '\n' + c.a, have = new Set(S.cards.filter(c => c.sub === sub).map(key));
  let cards = parseCards(await f.text()).filter(c => !have.has(key(c)) && have.add(key(c))); // sans les fiches déjà là
  if (!cards.length) return toast('🤔 Aucune nouvelle fiche dans ce fichier : il faut une fiche par ligne, la question puis la réponse');
  const cut = cards.length > CFG.cardImportMax; cards = cards.slice(0, CFG.cardImportMax);
  const id = cardId(); cards.forEach((c, i) => S.cards.push({ id: id + i, sub, ...c, box: 0 }));
  save(); renderTools();
  toast(`📥 ${cards.length} fiche${cards.length > 1 ? 's' : ''} importée${cards.length > 1 ? 's' : ''} dans ${subName(sub)}${cut ? ` (les ${CFG.cardImportMax} premières)` : ''}`);
});
$('#importFile').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) importSave(f); });
$('#tuto').addEventListener('cancel', e => e.preventDefault()); // le tutoriel se termine par ses boutons

$('#presetSelect').addEventListener('change', e => {
  S.cfg.preset = e.target.value; save(); renderStudy();
  if (!T.started) setPhase(T.phase);
});
$('#autoSelect').addEventListener('change', e => { S.cfg.auto = !!e.target.value; save(); });
$$('[data-cfg]').forEach(i => i.addEventListener('change', () => {
  const v = Math.round(+i.value);
  if (!(v >= +i.min && v <= +i.max)) return renderStudy();
  S.cfg[i.dataset.cfg] = v; save();
  if (!T.started) setPhase(T.phase);
}));

document.addEventListener('click', e => e.target.matches('canvas.ville') && VILLE.click(e));
{ const ro = new ResizeObserver(fitScene); ro.observe($('#scene')); ro.observe($('#decoScene')); } addEventListener('resize', fitScene);
// « Déplacer la déco » (Boutique) : on fait glisser un objet, sa place est gardée en % de la pièce
let decoMove = false, drag = null;
const clampPos = v => Math.round(Math.max(-90, Math.min(90, v)) * 10) / 10;
document.addEventListener('pointerdown', e => {
  const w = e.target.closest('.moving .dk'); if (!w) return;
  e.preventDefault(); w.setPointerCapture(e.pointerId);
  drag = { w, x: e.clientX, y: e.clientY, r: w.getBoundingClientRect(), p: S.decoPos[w.dataset.dk] || [0, 0] };
});
document.addEventListener('pointermove', e => {
  if (!drag) return;
  drag.now = [clampPos(drag.p[0] + (e.clientX - drag.x) / drag.r.width * 100), clampPos(drag.p[1] + (e.clientY - drag.y) / drag.r.height * 100)];
  drag.w.style.translate = `${drag.now[0]}% ${drag.now[1]}%`;
});
document.addEventListener('pointerup', () => { if (drag?.now) { S.decoPos[drag.w.dataset.dk] = drag.now; save(); renderAll(); } drag = null; });

document.addEventListener('change', e => {
  if ('seasonPick' in e.target.dataset && SEASON_KEYS.includes(e.target.value)) { S.season = e.target.value; tryDecor = tryRoom = null; save(); return renderAll(); }
  const ds = e.target.dataset, sub = S.subjects.find(s => s.id == (ds.subName || ds.subColor));
  if (sub) {
    if (ds.subName) sub.name = e.target.value.trim() || sub.name; else sub.color = e.target.value;
    save(); return renderAll();
  }
  const sp = e.target.id === 'petName' ? selPet() : e.target.id === 'partnerName' ? 'pingouine' : null;
  if (!sp) return;
  S.names[sp] = e.target.value.trim() || SPECIES[sp].dflt; talk(); save(); renderAll();
});
if (S.pet && !S.names.pingouin) S.names.pingouin = S.pet; // ancien format de sauvegarde
setInterval(() => { applyDecay(); renderTimer(); }, 60000); // passage de minuit, état du compagnon

// ambiance : le navigateur n'autorise le son qu'après un clic, on relance les volumes sauvegardés à ce moment-là
$$('[data-vol]').forEach(r => {
  r.value = S.vol[r.dataset.vol];
  r.addEventListener('input', () => { setVol(r.dataset.vol, +r.value); save(); });
});
document.body.style.setProperty('--rain', S.vol.rain ? 0.4 + S.vol.rain * 0.6 : 0);
$('#alertVol').value = S.alertVol;
$('#alertVol').addEventListener('change', e => { S.alertVol = +e.target.value; save(); beep(); });
addEventListener('pointerdown', () => Object.entries(S.vol).forEach(([k, v]) => setVol(k, v)), { once: true });


// pétales décoratifs
$('.petals').innerHTML = Array.from({ length: 14 }, (_, i) =>
  `<span style="left:${Math.random() * 100}vw;font-size:${14 + Math.random() * 14}px;animation-duration:${12 + Math.random() * 14}s;animation-delay:-${Math.random() * 20}s">${['🌸', '🍃', '🌼', '🍀'][i % 4]}</span>`).join('');

// vérifications rapides
console.assert(new Set(missionsOf('2026-11-23').map(m => m.id)).size === 3, 'missions distinctes');
console.assert(MISSION_POOL.every(m => m.key in dayStats()) && new Set(MISSION_POOL.map(m => m.id)).size === MISSION_POOL.length, 'chaque mission a son compteur du jour et un id unique');
console.assert(breakPick([{ id: 1, due: '2999-01-01' }, { id: 2, due: '2000-01-02' }, { id: 3 }, { id: 4, due: '2000-01-01' }], 2).join() === '3,4'
  && !breakPick([{ id: 1, due: '2999-01-01' }], 5).length, 'breakPick : fiches dues, les plus en retard d\'abord, plafonnées');
console.assert(prevMonth('2027-01') === '2026-12' && prevMonth('2026-11') === '2026-10' && ofMonth('2026-04') === 'd\'avril' && ofMonth('2026-05') === 'de mai', 'prevMonth / ofMonth');
{ const m = monthStats([{ date: '2026-11-03', sec: 600, sub: 1, full: true }, { date: '2026-11-03', sec: 1200, sub: 2 }, { date: '2026-10-30', sec: 60 }], '2026-11');
  console.assert(m.n === 2 && m.min === 30 && m.days === 1 && m.best[1] === 30 && m.subs[0][0] === '2' && m.full === 1, 'monthStats'); }
{ const y = yearStats([{ date: '2026-11-03', sec: 600, sub: 1, full: true }, { date: '2026-11-03', sec: 1200, sub: 2 }, { date: '2026-03-30', sec: 1500, sub: 1 }, { date: '2025-12-30', sec: 60 }], '2026');
  console.assert(y.n === 3 && y.min === 55 && y.month[0] === '2026-11' && y.month[1] === 30 && y.best[0] === '2026-11-03' && y.subs[0][0] === '1' && y.subs[0][1] === 35 && y.full === 1, 'yearStats'); }
console.assert(recapYear('2026-12-17') === '2026' && recapYear('2027-01-02') === '2026' && recapYear('2026-06-01') === null, 'recapYear');
console.assert(fmt(65) === '01:05' && fmt(3661) === '1:01:01', 'fmt');
console.assert(levelOf(0) === 1 && levelOf(99) === 1 && levelOf(100) === 2 && levelOf(900) === 10, 'levelOf');
console.assert(eventOf('2026-11-07') === monthEvent('2026-11-07') && eventOf('2026-11-08') === CALM && monthEvent('2026-11-01') !== monthEvent('2026-12-01'), 'événement mensuel');
console.assert(decayAfter(90, 1) === 67 && decayAfter(90, 2) === 50 && decayAfter(0, 3) === 0 && decayAfter(590, 1) === 500 && decayAfter(500, 3) === 500, 'baisse d\'amitié');
const perRarity = r => COLL.filter(k => SPECIES[k].rarity === r && SPECIES[k].egg !== false).length;
console.assert([['commun', 12], ['peuCommun', 13], ['rare', 14], ['epique', 12], ['legendaire', 11], ['mythique', 7]].every(([r, n]) => perRarity(r) === n) && SPECIES.hibou.egg === false, 'compagnons par rareté');
console.assert(Object.keys(EGGS).every(r => RARITY[r]) && Object.values(STREAK_REWARDS).every(r => !r.pet || SPECIES[r.pet]), 'œufs et paliers de série');
console.assert([1, 2, 3, 6, 7, 29, 30, 400].map(flameTier).join('') === '00112233', 'paliers de la flamme de série');
console.assert(Object.keys(FONT3).length === 26 && FONT3.A.length === 5, 'police de l\'enseigne');
console.assert(CAFE_MENU.length * 4 === 96 && [...CAFE_MENU].every(c => c === ' ' || FONT3[c]), 'ardoise du Café : 96 pixels, lettres connues');
console.assert(COLL.length === 83 && new Set(COLL.filter(k => SPECIES[k].month).map(k => SPECIES[k].month)).size === 12 && COLL.every(k => !SPECIES[k].month || SPECIES[k].egg === false && SPECIES[k].price) && ACH.length >= 20 && new Set(ACH.map(a => a.id)).size === ACH.length, 'collection et succès');
console.assert(Object.values(EGGS).every(E => Math.abs(Object.values(E.odds).reduce((a, b) => a + b) - 1) < 1e-9), 'probabilités des œufs');
console.assert(clampPos(500) === 90 && clampPos(-500) === -90 && clampPos(12.345) === 12.3, 'clampPos');
console.assert(Object.values(EGGS).every(E => /^([a-zA-Z]{2}){3}$/.test(E.px) && [...E.px].every(ch => PXC[ch])) && SPR.coqHaut.join('').replace(/\./g, '').length + SPR.coqBas.join('').replace(/\./g, '').length < SPR.oeuf.join('').replace(/\./g, '').length, 'œufs en pixels');
console.assert(Object.values(DECOR).every(d => d.rug || SPR[d.icon]) && Object.values(SPR).every(r => r.join('').split('').every(ch => ch === '.' || PXC[ch])), 'dessins de la déco');
console.assert(JSON.stringify(parseCards('#separator:tab\n#html:true\n#tags column:3\nQ1\tR<br>1\ttag\n"a;b"\tc &amp; d\n')) === JSON.stringify([{ q: 'Q1', a: 'R\n1' }, { q: 'a;b', a: 'c & d' }])
  && JSON.stringify(parseCards('Question;Réponse\r\n"x ""y""";z\r\nseule\n')) === JSON.stringify([{ q: 'x "y"', a: 'z' }])
  && dateIn(0) === today() && dayNum(dateIn(15)) - dayNum(today()) === 15, 'import des fiches et dates');
console.assert(Object.keys(VIEW_PX).every(k => VIEWS[k]) && Object.keys(DECOR).every(a => Object.keys(DECOR).filter(b => sameSpot(a, b)).every(b => sameSpot(b, a))), 'vues en pixels et emplacements de la déco');
console.assert([-1, 0, 7, 100, 191].every(u => trainRelief(u, 192, 6, 3, 9, 8, .8) === trainRelief(u + 192 * 3, 192, 6, 3, 9, 8, .8)) && trainRelief(0, 288, 7, 5, 29, 5, .3) >= 29, 'relief du Train de nuit périodique, sans raccord');
console.assert(Object.keys(ROOM_PX).every(k => ROOMS[k]) && Object.values(ROOMS).every(r => FORMES[formeOf(r)]) && mixHex('#000000', '#FFFFFF', .5) === '#808080' && luma('#FFFFFF') > 254, 'chambres en pixel art et couleurs');
console.assert(sandOf(30, 60, 0, true) === .5 && sandOf(0, 0, 90, true) === .5 && sandOf(0, 0, 0, false) === 0 && sandOf(60, 60, 0, false) === 1, 'sablier (sandOf)');
console.assert(shuffle([1, 2, 3, 4, 5]).sort().join() === '1,2,3,4,5' && shuffle([]).length === 0, 'shuffle garde les cartes');
console.assert(SEASON_KEYS.every(k => !k || FLAT_PX[`.scene[data-saison=${k}]`]) && Object.values(ROOMS).every(r => !r.html || r.html.includes('class="sd')), 'saisons et chambres complètes');
console.assert(isNightHour(20) && isNightHour(23) && isNightHour(0) && isNightHour(6) && !isNightHour(7) && !isNightHour(19) && !isNightHour(12), 'isNightHour (passage de minuit)');
console.assert(shinyHex('#a9b4d4') !== '#a9b4d4' && shinyHex('#4B1A72') !== '#4b1a72' && /^#[0-9a-f]{6}$/.test(shinyHex('#ffffff')) && /^#[0-9a-f]{6}$/.test(shinyHex('#000000')), 'shinyHex');
{ const q = questOf('2026-12-14');
  console.assert(q.length === 5 && new Set(q.map(x => x.id)).size === 5 && q.every((x, i) => !i || q[i - 1].d <= x.d) && questOf('2026-12-14').map(x => x.id).join() === q.map(x => x.id).join()
    && new Set(QUEST_POOL.map(x => x.id)).size === QUEST_POOL.length, 'questOf : 5 étapes distinctes, triées, stables'); }
{ const ss = [{ date: '2026-12-14', sec: 3000, sub: 1, full: true }, { date: '2026-12-19', sec: 1800, sub: 2 }, { date: '2026-12-21', sec: 9000, sub: 3, full: true }], id = k => QUEST_POOL.find(x => x.id === k), wk = '2026-12-14';
  console.assert(mondayOf('2026-12-17') === wk && mondayOf('2026-12-14') === wk && mondayOf('2026-12-20') === wk && mondayOf('2026-12-21') === '2026-12-21'
    && questVal(id('q2h'), ss, wk) === 80 && questVal(id('qweekend'), ss, wk) === 1 && questVal(id('q3days'), ss, wk) === 2 && questVal(id('q50'), ss, wk) === 50
    && questVal(id('q2sub'), ss, wk) === 2 && questVal(id('q3full'), ss, wk) === 1 && questVal(id('qweekend'), ss.slice(0, 1), wk) === 0
    && questDone([id('q2sub'), id('q3full'), id('q50')], ss, wk).join() === 'true,false,false', 'questVal / questDone / mondayOf'); }
console.assert(gameCoins(0) === 0 && gameCoins(CFG.gameStars * 2 + 1) === 2 && gameCoins(999) === CFG.gameMaxCoins, 'gameCoins');
console.assert(ADVENT.length === 24 && ADVENT.every(r => !r.decor || DECOR[r.decor]?.lock) && Object.values(DECOR).filter(d => d.lock && d !== DECOR.boussole).length === ADVENT.filter(r => r.decor).length
  && adventMax('2026-12-01') === 1 && adventMax('2026-12-17') === 17 && adventMax('2026-12-31') === 24 && adventMax('2026-11-30') === 0 && adventMax('2027-01-02') === 0, 'adventMax');
console.assert(fmtMin(59) === '59 min' && fmtMin(125) === '2 h 05', 'fmtMin');
{ // bestHours : 9 h 30-11 h 30 (30/60/30 min) et 23 h-1 h (60/60) → le créneau qui passe minuit gagne ; < 120 min ou > 30 jours → null
  const at = (d, h, m = 0) => new Date(2026, 0, d, h, m).getTime(), now = at(10, 12);
  const ss = [{ at: at(5, 11, 30), sec: 7200 }, { at: at(6, 1), sec: 7200 }, { at: at(1, 12) - 31 * 864e5, sec: 36000 }, { date: '2026-01-05', sec: 9000 }];
  const b = bestHours(ss, now);
  console.assert(b && b.from === 23 && b.to === 1 && Math.round(b.min) === 120 && bestHours([{ at: now, sec: 3600 }], now) === null && bestHours([], now) === null, 'bestHours');
}

// ids inconnus (sauvegarde importée ou ancienne) : on les retire plutôt que de planter
S.pets = S.pets.filter(k => SPECIES[k]?.rarity); if (!S.pets.length) S.pets = ['pingouin'];
if (!S.pets.includes(S.species)) S.species = S.pets[0];
S.shiny = [...new Set(Array.isArray(S.shiny) ? S.shiny : [])].filter(k => S.pets.includes(k));
// journal : souvenirs d'un compagnon connu, d'un type connu, datés ; v (niveau, heures) seulement si c'est un nombre
S.journal = (Array.isArray(S.journal) ? S.journal : []).filter(e => e && Object.hasOwn(JOURNAL, e.k) && Object.hasOwn(SPECIES, e.sp) && SPECIES[e.sp].rarity
  && /^\d{4}-\d{2}-\d{2}$/.test(e.d) && (e.v === undefined || Number.isFinite(e.v))).slice(-CFG.journalMax).map(({ d, sp, k, v }) => ({ d, sp, k, v }));
S.owned = S.owned.filter(id => COSMETICS[id]);
for (const eq of [S.equip, S.partnerEquip]) for (const k in eq) if (eq[k] && !COSMETICS[eq[k]]) eq[k] = null;
if (!(S.season in SEASONS)) S.season = '';
S.decor.owned = S.decor.owned.filter(id => DECOR[id]); S.decor.on = S.decor.on.filter(id => DECOR[id]);
// places de la déco : elles vont dans un attribut style, on ne garde que deux nombres par objet connu
const cleanPos = o => Object.fromEntries(Object.entries(o && typeof o === 'object' && !Array.isArray(o) ? o : {})
  .filter(([k, v]) => Object.hasOwn(DECOR, k) && Array.isArray(v) && v.length === 2 && v.every(Number.isFinite)).map(([k, v]) => [k, v.map(clampPos)]));
S.decoPos = cleanPos(S.decoPos);
console.assert(JSON.stringify(cleanPos({ etagere: [200, 5], inconnu: [1, 1], plante: [1, 'x'] })) === '{"etagere":[90,5]}' && JSON.stringify(cleanPos([1])) === '{}', 'cleanPos');
console.assert([SOUNDS, AMBIANCES].every(o => Object.keys(o).join() === Object.keys(DEFAULT.vol).join()), 'chaque son a un volume par défaut et une fiche en boutique');
console.assert(LUNE_AMIS.every(([r]) => r.every(l => l.length === r[0].length && [...l].every(c => c === '.' || LUNE_PAL[c]))), 'vue Sur la Lune : dessins des deux amis');
console.assert(NEONS.length === 6, 'vue Derniers néons : six scènes de 10 s');
console.assert(NUIT.length === 6 && NUIT_CIEL.every(l => l.length === 7), 'vue Nuit néon : six scènes de 20 s, trois ciels de sept bandes');
const viewOf = v => v === 'port' ? 'phare' : v; // l'ancienne vue « Port et phare » est remplacée par « Phare »
S.views = [...new Set(S.views.map(viewOf))]; S.view = viewOf(S.view); S.favRooms.forEach?.(p => { if (p) p.view = viewOf(p.view); });
console.assert([...Array(50).keys()].every(k => vueTirage(2 * k) !== vueTirage(2 * k + 1)), 'vues : les deux scènes passent dans chaque paire de tranches');
console.assert(viewOf('port') === 'phare' && viewOf('ciel') === 'ciel' && !VIEWS.port && VIEWS.phare, 'ancienne vue port → phare');
// chambres préférées : mêmes règles que la chambre en cours (ids connus seulement, nom coupé et échappé à l'affichage)
S.favRooms = (Array.isArray(S.favRooms) ? S.favRooms : []).filter(p => p && typeof p === 'object' && Object.hasOwn(ROOMS, p.room)
  && Object.hasOwn(VIEWS, p.view) && SEASON_KEYS.includes(p.season) && Array.isArray(p.on)).slice(0, CFG.favMax)
  .map((p, i) => ({ id: Number.isFinite(p.id) ? p.id : -1 - i, name: String(p.name || 'Ma chambre').slice(0, 20), room: p.room, view: p.view,
    season: p.season, on: p.on.filter(id => Object.hasOwn(DECOR, id)), pos: cleanPos(p.pos) }));
S.studyRoom = shareCodeOf(S.studyRoom) === S.studyRoom ? S.studyRoom : null; // salle d'étude rejointe (code), reprise au chargement
S.share = S.share && shareCodeOf(S.share.code) === S.share.code && typeof S.share.by === 'string' ? { code: S.share.code, by: S.share.by } : null; // { code partagé, id du compte }
{ const c = newShareCode(), snap = { room: 'douce', view: 'ciel', season: '', on: ['etagere', 'inconnu'], pos: { plante: [1, 2], x: [0, 0] }, sp: 'pingouin', eq: { tete: 'bonnet', yeux: 'bonnet' }, chroma: 'oui', partner: {} };
  console.assert(shareCodeOf(c) === c && shareCodeOf(` ${c.toLowerCase().slice(0, 4)}-${c.slice(4)} `) === c && !shareCodeOf('ABCDEF01') && !shareCodeOf('ABCDEFGHJ') && !shareCodeOf(null)
    && JSON.stringify(cleanSnap(snap)) === '{"room":"douce","view":"ciel","season":"","on":["etagere"],"pos":{"plante":[1,2]},"sp":"pingouin","eq":{"tete":"bonnet","yeux":null,"cou":null},"chroma":false,"partner":{"tete":null,"yeux":null,"cou":null}}'
    && cleanSnap({ ...snap, sp: 'pingouine' }) === null && cleanSnap('x') === null && cleanSnap({ ...snap, room: 'x' }) === null, 'shareCodeOf / cleanSnap'); }
S.eggs = S.eggs.filter(e => EGGS[e?.type]); S.sounds = S.sounds.filter(k => AMBIANCES[k]);
for (const k in S.vol) if (!SOUNDS[k]) delete S.vol[k]; // son retiré du jeu : setVol() planterait
delete S.lofiAvant;
for (const k in S.vol) if (!S.sounds.includes(k)) S.vol[k] = 0; // un son pas acheté ne joue jamais (son curseur est caché ; ancien bug des extraits de la boutique)
delete S.plots; delete S.inv; delete S.harvested; // l'ancien jardin a été retiré
S.ach = S.ach.filter(id => ACH.some(a => a.id === id)); // succès retirés (ex. « Main verte » du jardin)
S.advent = S.advent && Number.isInteger(S.advent.year) && Array.isArray(S.advent.opened) // { année, cases ouvertes (1 à 24) }
  ? { year: S.advent.year, opened: [...new Set(S.advent.opened)].filter(n => Number.isInteger(n) && n >= 1 && n <= 24) } : null;
S.quest = S.quest && /^\d{4}-\d{2}-\d{2}$/.test(S.quest.week) ? { week: S.quest.week, claimed: S.quest.claimed === true } : null; // { semaine (lundi), récompense prise }
S.questsDone = Number.isFinite(S.questsDone) ? Math.max(0, Math.floor(S.questsDone)) : 0;
S.expe = S.expe && S.pets.includes(S.expe.sp) && S.expe.sp !== S.species && Number.isFinite(S.expe.min) && /^\d{4}-\d{2}-\d{2}$/.test(S.expe.from)
  ? { sp: S.expe.sp, min: Math.max(0, S.expe.min), from: S.expe.from } : null; // { compagnon parti, minutes de révision depuis, date de départ }
S.expeBest = Number.isFinite(S.expeBest) ? Math.max(0, S.expeBest) : 0;
if (!S.oeufs || typeof S.oeufs !== 'object' || !Array.isArray(S.oeufs.n)) S.oeufs = { d: null, n: [] };
if (!THEMES[S.theme]) S.theme = 'lavande';
if (!/^\d{4}$/.test(S.yearSeen)) S.yearSeen = null;
// anciennes couleurs pastel des matières -> palette de la ville
const OLD_PAL = ['#f29bb5', '#93d0b4', '#bba9ea', '#f6c177', '#8fb6ec', '#f5a888'];
S.subjects.forEach(x => { const i = OLD_PAL.indexOf(String(x.color).toLowerCase()); if (i >= 0) x.color = PALETTE[i]; });
// sauvegarde importée : les ids et couleurs vont tels quels dans le HTML, on n'accepte que leur forme normale (sinon injection)
for (const k of ['subjects', 'todos', 'cards', 'exams']) S[k] = S[k].filter(x => x && typeof x === 'object');
for (const k of ['subjects', 'todos', 'cards', 'exams']) S[k].forEach((x, i) => { if (!Number.isFinite(x.id)) x.id = -1 - i; });
S.subjects.forEach((x, i) => { if (!/^#[0-9a-f]{6}$/i.test(x.color)) x.color = PALETTE[i % PALETTE.length]; });
S.cards.forEach(c => { for (const k of ['ok', 'ko']) if (k in c) { const v = Math.floor(c[k]); if (Number.isFinite(v) && v >= 0) c[k] = v; else delete c[k]; } });
S.rooms = S.rooms.filter(k => ROOMS[k]); if (!ROOMS[S.room]) S.room = 'douce';
S.views = S.views.filter(k => VIEWS[k]); if (!VIEWS[S.view]) S.view = 'ciel';

if (!S.lastStudyAt) { S.lastStudyAt = Date.now(); S.decayed = 0; } // anciennes sauvegardes : la baisse d'amitié par tranches de 15 h démarre maintenant
S.cfg.rounds ||= DEFAULT.cfg.rounds;
applyDecay(); // avant la reprise du minuteur, qui peut terminer une session et effacer l'absence
// reprise du minuteur après un rechargement
let savedT = null;
try { savedT = JSON.parse(store.raw('jardin_timer')); } catch {}
renderStudy(); // remplit la liste des matières avant de restaurer celle de la session
if (savedT) {
  Object.assign(T, savedT, { id: null });
  if (T.running && T.mode === 'chrono') T.running = false; // le chrono ne compte pas le temps où la page était fermée
  if (T.sub) $('#subjectSelect').value = T.sub;
  $('#goalInput').value = T.goal || '';
  if (T.running) { T.id = setInterval(tick, 250); tick(); } // le premier tick rattrape le temps écoulé
} else setPhase('work');
if (!bubble) say(absentDays() >= 2 ? 'back' : nextExam() && daysTo(nextExam().date) <= 7 ? 'exam' : 'hello');
syncNight();
// chaque demi-minute : nuit automatique, baisse d'amitié si la page reste ouverte longtemps, et pénalité de pause en cours
setInterval(() => { syncNight(); if (applyDecay()) renderAll(); if (T.pausedAt) { chargePause(); renderTimer(); } }, 30e3);
if (S.studyRoom) roomBeat(); // salle d'étude rejointe avant le rechargement
if (S.monthSeen !== today().slice(0, 7) && S.sessions.some(x => x.date.startsWith(prevMonth(today().slice(0, 7))))) { // nouveau mois : bilan du mois dernier
  S.monthSeen = today().slice(0, 7); bubble = `Ton bilan ${ofMonth(prevMonth(S.monthSeen))} est prêt dans 📊 Stats ! 🗓️`; save();
}
if (new Date().getDay() === 1 && S.reviewSeen !== today() && S.sessions.length) { // le lundi, le compagnon annonce son bilan
  S.reviewSeen = today(); bubble = 'J\'ai préparé ton bilan de la semaine, il t\'attend dans 📊 Stats !'; save();
}
const yrSeen = recapYear(today()); // en janvier, l'année passée : passe avant le bilan du mois et de la semaine (une seule bulle)
if (today().slice(5, 7) === '01' && S.yearSeen !== yrSeen && yearStats(S.sessions, yrSeen).n) {
  S.yearSeen = yrSeen; bubble = `Ton année ${yrSeen} est prête dans 📊 Stats ! 🎉`; save();
}
roomCSS();
renderAll();
if (firstRun) { renderTuto(); $('#tuto').showModal(); }
pullCloud(false, loadedAt); // connecté : récupère la copie en ligne si elle est plus récente que celle chargée, sinon envoie celle-ci

// Appli installable (sw.js, manifest.webmanifest) : seulement en http(s), un refus (file://, cadre isolé) reste silencieux
let installEvt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; $('#installBtn').hidden = false; });
addEventListener('appinstalled', () => { installEvt = null; $('#installBtn').hidden = true; });
try { if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) {}
