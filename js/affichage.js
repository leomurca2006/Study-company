// ---------- Affichage ----------
const toastQ = [];
function toast(msg) { // file d'attente : succès, niveaux et gains s'affichent l'un après l'autre
  if (toastQ.at(-1) === msg) return;
  if (toastQ.push(msg) === 1) showToast();
}
function showToast() {
  const t = $('#toast'); t.textContent = toastQ[0]; t.classList.add('show');
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => { toastQ.shift(); if (toastQ.length) showToast(); }, 300); }, 2600);
}

function renderTimer() {
  if (breathAt && T.phase === 'work') return breathToggle(false); // la pause est finie : la respiration s'arrête et rappelle renderTimer()
  const chrono = T.mode === 'chrono';
  const shown = chrono ? T.elapsed : T.left;
  const ratio = chrono ? (T.elapsed % 3600) / 3600 : 1 - T.left / (T.total || 1);
  $('#time').textContent = fmt(shown);
  const pausing = T.phase === 'work' && T.started && !T.running;
  $('#phase').textContent = (chrono ? 'Chronomètre' : T.mode === 'pomodoro' && T.phase === 'work' ? `Pomodoro ${T.count + 1} / ${S.cfg.rounds}` : PHASE_LABEL[T.phase])
    + (pausing ? ` · pause ${Math.floor(pauseTotal() / 60)} / ${CFG.pauseFree} min` : '');
  $('#tbar').style.width = `${ratio * 100}%`;
  $('#tbar').parentElement.setAttribute('aria-valuenow', Math.round(ratio * 100));
  $('#tbar').parentElement.classList.toggle('break', T.phase !== 'work');
  const studying = T.running && T.phase === 'work';
  $$('.pet.main').forEach(p => p.dataset.state = petState());
  const st = curStreak();
  const done = S.streak.last === today();
  $('#streakBadge').textContent = done ? `🔥 ${st} j de série ✓` : `☑️ Je suis là aujourd'hui${st ? ` · 🔥 ${st} j` : ''}`;
  $('#streakBadge').classList.toggle('todo', !done);
  $('#bubble').textContent = studying && Date.now() - bubbleAt > 10000 ? '' : bubble; // pendant le travail, la bulle s'efface vite
  $('#startBtn').textContent = T.running ? 'Pause' : T.started ? 'Reprendre' : 'Démarrer';
  $('#stopBtn').textContent = T.phase !== 'work' ? 'Passer la pause' : chrono ? 'Terminer' : 'Abandonner';
  $('#stopBtn').disabled = T.phase === 'work' && !T.started;
  $('#treatBtn').disabled = studying || S.coins < CFG.treatPrice;
  $('#breakCardsBtn').hidden = T.phase === 'work' || !breakIds.length;
  $('#gameBtn').hidden = $('#breathBtn').hidden = T.phase === 'work';
  if (T.phase === 'work' && $('#gameDlg').open) $('#gameDlg').close(); // la pause est finie (ou passée) : le mini-jeu se ferme
  $('#subjectSelect').disabled = $('#goalInput').disabled = T.started && T.phase === 'work';
  const label = T.phase !== 'work' ? 'Pause' : S.subjects.find(s => s.id == T.sub)?.name || 'Révision';
  document.title = T.started ? `${fmt(shown)} – ${label}` : "Chambre d'Étude";
  if (S.studyRoom && auth && roomSent !== roomState()) roomBeat(); // la salle voit tout de suite le changement de phase
  if (pip) renderPip(pip.document);
}
// Fenêtre flottante 📌 (Document Picture-in-Picture, Chrome/Edge) : phase, temps, compagnon et Démarrer/Pause par-dessus les autres fenêtres
let pip = null; // la fenêtre ouverte, pas sauvegardée
async function togglePip() {
  if (pip) return pip.close(); // pagehide remet pip à null
  try { pip = await documentPictureInPicture.requestWindow({ width: 260, height: 300 }); } catch { return toast('📌 La fenêtre flottante n\'a pas pu s\'ouvrir'); }
  const d = pip.document; // about:blank : hérite de la CSP de la page, style.css et les images data: passent
  d.title = "Chambre d'Étude";
  d.head.innerHTML = `<link rel="stylesheet" href="${new URL('style.css', location.href)}">`;
  d.head.append($('#pxRooms').cloneNode(true)); // --px-zed… et les murs en pixels
  pipView(d);
  d.addEventListener('click', e => { if (e.target.closest('#startBtn')) start(); });
  pip.addEventListener('pagehide', () => { pip = null; });
  renderTimer();
}
function pipView(d) { // mêmes ids que le minuteur principal (autre document) : son style s'applique tel quel
  d.body.innerHTML = `<div class="pip-view"><div id="phase"></div><div id="time"></div><div class="pet">${petSVG(S.species, S.equip)}</div><button id="startBtn" class="btn primary"></button></div>`;
}
function renderPip(d) { // renderTimer passe à chaque tick : on ne recopie que des textes
  const copy = id => { const v = $(id).textContent, el = d.querySelector(id); if (el.textContent !== v) el.textContent = v; };
  ['#phase', '#time', '#startBtn'].forEach(copy);
  d.querySelector('.pet').dataset.state = petState();
  const cls = `${document.body.className} pip`; // nuit et thème suivent la page
  if (d.body.className !== cls) d.body.className = cls;
}
let awayAt = 0, wakeAt = 0; // onglet caché pendant le travail : heure du départ ; puis le compagnon se réveille jusqu'à wakeAt
function tabAway(hidden, now = Date.now()) { // seulement du ressenti : ni pièces, ni PA, ni stats
  const working = T.running && T.phase === 'work';
  if (hidden) { awayAt = working ? now : 0; return; }
  if (awayAt && working && now - awayAt >= CFG.tabAway * 1000) { wakeAt = now + 2500; say('tabBack'); renderTimer(); }
  awayAt = 0;
}
function petState() { // repos, révise, pause, content, endormi, triste doux
  if (T.running && T.phase === 'work' && (awayAt || Date.now() < wakeAt)) return 'sleeping'; // il somnole pendant que tu es ailleurs
  if (T.running) return T.phase === 'work' ? 'studying' : 'resting';
  if (Date.now() < happyUntil) return 'happy';
  if (absentDays() >= 3) return 'sad';
  const h = new Date().getHours();
  return h >= 23 || h < 6 ? 'sleeping' : 'idle';
}
function renderFriend() {
  const pa = S.friend[S.species] || 0, lv = levelOf(pa), lo = LEVELS[lv - 1], hi = LEVELS[lv];
  const r = hi ? (pa - lo) / (hi - lo) : 1;
  $$('.friend').forEach(f => {
    f.querySelector('b').textContent = `💗 Amitié avec ${nameOf(S.species)}`;
    f.querySelector('span').textContent = `Niveau ${lv}`;
    f.querySelector('.progress').setAttribute('aria-valuenow', Math.round(r * 100));
    f.querySelector('i').style.width = `${r * 100}%`;
    f.querySelector('small').textContent = hi ? `${pa - lo} / ${hi - lo} PA avant le niveau ${lv + 1}` : 'Amitié maximale ✨';
  });
}

const isNightHour = h => CFG.nightFrom > CFG.nightTo ? h >= CFG.nightFrom || h < CFG.nightTo : h >= CFG.nightFrom && h < CFG.nightTo;
function syncNight() { // nuit automatique : S.night suit l'heure ; ne sauve et ne redessine que si ça change
  if (!S.autoNight || S.night === isNightHour(new Date().getHours())) return false;
  S.night = !S.night; save(); renderHeader(); return true;
}
function renderHeader() {
  fxCoinCount(fxCoinAir);
  document.documentElement.style.fontSize = `${S.font * 100}%`;
  document.body.classList.toggle('night', S.night);
  document.body.classList.toggle('semi', S.semi && !S.night); // interface sombre, chambre de jour un peu voilée
  Object.keys(THEMES).forEach(t => document.body.classList.toggle(`theme-${t}`, (tryTheme || S.theme) === t));
  $('#nightBtn').textContent = S.night ? '☀️' : '🌙';
  $('#nightBtn2').textContent = S.night ? '☀️ Passer en mode jour' : '🌙 Passer en mode nuit';
  const ev = eventOf(today()), mois = d => new Date(d + 'T12:00').toLocaleDateString('fr', { month: 'long' });
  const next = dayOffset(32 - +today().slice(8)).slice(0, 8) + '01', nx = monthEvent(next); // 1er du mois suivant
  $('#eventBanner').textContent = ev.calm ? `${CALM.icon} Pas d'événement en ce moment. Prochain : ${nx.icon} ${nx.name}, du 1er au ${CFG.eventDays} ${mois(next)}`
    : `${ev.icon} Événement de la semaine : ${ev.name} — ${ev.desc} (jusqu'au ${CFG.eventDays} ${mois(today())})`;
}

function renderStudy() {
  const sel = $('#subjectSelect'), cur = sel.value;
  sel.innerHTML = '<option value="">Sans matière</option>' +
    S.subjects.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join('');
  sel.value = S.subjects.some(s => s.id == cur) ? cur : (S.subjects[0]?.id ?? '');
  const d = dayStats();
  $('#stats').innerHTML = [[d.minutes, 'min aujourd\'hui'], [d.pomos, 'pomodoros'], [S.totalMin, 'min au total']]
    .map(([v, l]) => `<div class="stat"><b>${v}</b>${l}</div>`).join('');
  $$('[data-cfg]').forEach(i => i.value = S.cfg[i.dataset.cfg]);
  $('#presetSelect').value = S.cfg.preset;
  $('#autoSelect').value = S.cfg.auto ? '1' : '';
  $$('[data-vol]').forEach(r => r.closest('label').hidden = !S.sounds.includes(r.dataset.vol));
  const shown = [T.mode, T.mode === 'pomodoro' && S.cfg.preset === 'perso' && 'perso'];
  $$('[data-for]').forEach(el => el.hidden = !shown.includes(el.dataset.for));
  $$('[data-mode]').forEach(x => x.classList.toggle('active', x.dataset.mode === T.mode));
}

const setOptions = (sel, html) => { const v = sel.value; sel.innerHTML = html; sel.value = v; if (sel.selectedIndex < 0) sel.selectedIndex = 0; }; // garde le choix en cours
let statRange = 7; // 7 ou 30 jours dans le graphique
function renderStats() {
  const month = today().slice(0, 7), byDay = {};
  for (const x of S.sessions) byDay[x.date] = (byDay[x.date] || 0) + x.sec / 60;
  const goals = S.sessions.filter(x => x.goal && x.result), best = Object.entries(byDay).sort((a, b) => b[1] - a[1])[0];
  const dayLabel = (d, o) => new Date(d + 'T12:00').toLocaleDateString('fr', o);
  $('#statTiles').innerHTML = [
    [fmtMin(dayStats().minutes), 'aujourd\'hui'], [fmtMin(weekMin()), 'cette semaine'],
    [fmtMin(Object.entries(byDay).filter(([d]) => d.startsWith(month)).reduce((a, [, v]) => a + v, 0)), 'ce mois-ci'], [fmtMin(S.totalMin), 'au total'],
    [`${curStreak()} j`, 'série actuelle'], [`${S.streak.best} j`, 'meilleure série'],
    [best ? fmtMin(best[1]) : '–', best ? `meilleur jour (${dayLabel(best[0], { day: 'numeric', month: 'short' })})` : 'meilleur jour'],
    [S.sessions.length ? fmtMin(S.sessions.reduce((a, x) => a + x.sec, 0) / 60 / S.sessions.length) : '–', 'par session en moyenne'],
    [S.sessions.filter(x => x.full).length, 'sessions complètes'],
    [goals.length ? `${Math.round(goals.filter(x => x.result === 'oui').length / goals.length * 100)} %` : '–', 'objectifs atteints'],
  ].map(([v, l]) => `<div class="stat"><b>${v}</b>${l}</div>`).join('');

  // objectif hebdomadaire
  const wr = Math.min(1, weekMin() / 60 / S.weekGoal);
  if (document.activeElement !== $('#weekGoal')) $('#weekGoal').value = S.weekGoal;
  $('#weekGoalBar').setAttribute('aria-valuenow', Math.round(wr * 100));
  $('#weekGoalBar i').style.width = `${wr * 100}%`;
  $('#weekGoalTxt').textContent = wr >= 1 ? 'Objectif atteint, bravo ! 🎉' : `${fmtMin(weekMin())} sur ${S.weekGoal} h · encore ${fmtMin(S.weekGoal * 60 - weekMin())}`;

  // graphique 7 / 30 jours
  $$('[data-range]').forEach(b => b.classList.toggle('active', +b.dataset.range === statRange));
  const days = Array.from({ length: statRange }, (_, i) => dayOffset(i - statRange + 1)).map(d => [d, byDay[d] || 0]);
  const max = Math.max(1, ...days.map(([, v]) => v));
  $('#weekBars').classList.toggle('r30', statRange === 30);
  $('#weekBars').innerHTML = days.map(([d, v]) => `<div class="col" title="${dayLabel(d, { day: 'numeric', month: 'short' })} : ${fmtMin(v)}" aria-label="${dayLabel(d, { weekday: 'long', day: 'numeric' })} : ${fmtMin(v)}"><i style="height:${v / max * 100}%"></i>
    <small>${statRange === 7 ? dayLabel(d, { weekday: 'short' }) : d.slice(8)}</small></div>`).join('');
  const bh = bestHours(S.sessions);
  $('#bestHours').hidden = !bh;
  if (bh) $('#bestHours').textContent = `⏰ Tu es le plus concentré·e entre ${bh.from} h et ${bh.to} h (${fmtMin(bh.min)} ces 30 derniers jours).`;

  // heatmap : 53 colonnes de 7 jours (lundi en haut), 4 niveaux d'intensité
  const n = 52 * 7 + (new Date().getDay() + 6) % 7 + 1;
  const cells = Array.from({ length: n }, (_, i) => dayOffset(i - n + 1));
  const lvl = v => !v ? 0 : v < 30 ? 1 : v < 60 ? 2 : v < 120 ? 3 : 4;
  $('#heatmap').setAttribute('aria-label', `${cells.filter(d => byDay[d]).length} jours de révision sur les 12 derniers mois`);
  $('#heatmap').innerHTML = cells.map(d => `<i class="l${lvl(byDay[d])}" title="${dayLabel(d, { day: 'numeric', month: 'long' })} : ${fmtMin(byDay[d] || 0)}"></i>`).join('');

  const subMax = Math.max(1, ...S.subjects.map(x => x.min));
  $('#subjectBars').innerHTML = S.subjects.length ? S.subjects.map(x => `<div class="hbar"><span>${esc(x.name)}</span>
    <div class="progress"><i style="width:${x.min / subMax * 100}%;background:${esc(x.color)}"></i></div><small>${fmtMin(x.min)}</small></div>`).join('')
    : '<p class="empty-msg">Aucune matière pour l\'instant.</p>';

  // examens
  const opts = S.subjects.map(x => `<option value="${x.id}">${esc(x.name)}</option>`).join('');
  setOptions($('#examSub'), opts);
  if (!examEdit) $('#examDate').min = dayOffset(1); // en modification, la date d'origine reste acceptée
  $('#examList').innerHTML = S.exams.length ? [...S.exams].sort((a, b) => a.date.localeCompare(b.date)).map(x => {
    const j = daysTo(x.date), goal = x.hours * 60;
    const done = S.sessions.filter(y => y.sub === x.sub && y.date >= x.from && y.date <= x.date).reduce((a, y) => a + y.sec, 0) / 60;
    const left = Math.max(0, goal - done), r = Math.min(1, done / goal);
    const advice = j < 0 ? 'Examen passé. Bravo pour tout ce travail 💪' : !left ? 'Objectif atteint ! Garde un rythme doux jusqu\'au jour J ✨'
      : !j ? 'C\'est aujourd\'hui ! Respire un grand coup, tout va bien se passer 🍀'
      : `Il te reste ${j} jour${j > 1 ? 's' : ''} et ${fmtMin(left)} de révision prévues pour atteindre ton objectif, soit environ ${fmtMin(left / j)} par jour.`;
    return `<div class="mission"><span class="countdown">${j > 1 ? `J-${j}` : j === 1 ? 'Demain' : !j ? 'Jour J' : 'Passé'}</span><div class="info">
      <b>${esc(x.title || subName(x.sub))}</b>${x.title ? ` · ${esc(subName(x.sub))}` : ''} · <small>${dayLabel(x.date, { weekday: 'long', day: 'numeric', month: 'long' })}</small>
      <div class="progress" role="progressbar" aria-label="Révision pour l'examen" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(r * 100)}"><i style="width:${r * 100}%"></i></div>
      <small>${fmtMin(done)} / ${x.hours} h · ${advice}</small></div>
      <button class="del" data-exam-edit="${x.id}" aria-label="Modifier l'examen">✏️</button>
      <button class="del" data-exam-del="${x.id}" aria-label="Supprimer l'examen">🗑️</button></div>`;
  }).join('') : '<p class="empty-msg">Aucun examen prévu.</p>';

  $('#reviewTitle').textContent = `📝 Le bilan de la semaine, par ${nameOf(S.species)}`;
  $('#reviewPet').innerHTML = petSVG(S.species, S.equip);
  $('#reviewText').textContent = weekReview(byDay);

  // « Ton année » : en décembre et en janvier seulement
  const yr = recapYear(today());
  $('#yearCard').hidden = !(yr && yearStats(S.sessions, yr).n);
  $('#yearBtn').textContent = `🎉 Ton année ${yr}${yr === month.slice(0, 4) ? ' (jusqu\'ici)' : ''}`;

  // bilan du mois dernier
  const last = prevMonth(month), m = monthStats(S.sessions, last);
  $('#monthCard').hidden = !m.n;
  if (!m.n) return;
  const pm = monthStats(S.sessions, prevMonth(last)), mois = ofMonth(last);
  $('#monthTitle').textContent = `🗓️ Le bilan ${mois}, par ${nameOf(S.species)}`;
  $('#monthTiles').innerHTML = [[fmtMin(m.min), 'de révision'], [m.n, `session${m.n > 1 ? 's' : ''}`], [`${m.days} j`, 'jours de révision'],
    [fmtMin(m.best[1]), `meilleur jour (${dayLabel(m.best[0], { day: 'numeric', month: 'short' })})`], [m.full, 'sessions complètes'],
    [m.goals ? `${Math.round(m.ok / m.goals * 100)} %` : '–', 'objectifs atteints'],
  ].map(([v, l]) => `<div class="stat"><b>${v}</b>${l}</div>`).join('');
  $('#monthText').textContent = [`En ${mois.replace(/^de |^d'/, '')}, tu as révisé ${fmtMin(m.min)}`
      + (!pm.n ? ' 🎉' : m.min > pm.min ? `, ${fmtMin(m.min - pm.min)} de plus que le mois d'avant 📈` : ', un peu moins que le mois d\'avant, et c\'est très bien aussi 🌱') + '.',
    `Tes matières : ${m.subs.slice(0, 3).map(([id, v]) => `${subName(+id)} (${fmtMin(v)})`).join(', ')}.`,
    'Merci d\'avoir révisé avec moi, on s\'attaque à ce nouveau mois ensemble ? 💕'].join(' ');
}
// Meilleur créneau de 2 h (heure locale) sur les 30 derniers jours : { from, to, min }, ou null sous CFG.bestHourMin minutes au total.
// Une session est répartie heure par heure depuis son début (at - sec). Les vieilles sessions sans `at` sont ignorées.
function bestHours(sessions, now = Date.now()) {
  const h = Array(24).fill(0);
  for (const x of sessions) {
    if (!(x.at > now - 30 * 864e5 && x.sec > 0)) continue;
    for (let t = x.at - x.sec * 1000; t < x.at;) {
      const d = new Date(t), hr = d.getHours(), next = Math.min(x.at, d.setMinutes(60, 0, 0));
      h[hr] += (next - t) / 6e4; t = next;
    }
  }
  if (h.reduce((a, v) => a + v, 0) < CFG.bestHourMin) return null;
  const from = h.reduce((b, _, i) => h[i] + h[(i + 1) % 24] > h[b] + h[(b + 1) % 24] ? i : b, 0);
  return { from, to: (from + 2) % 24, min: h[from] + h[(from + 1) % 24] };
}
// Bilan d'un mois (AAAA-MM) : sessions, minutes, jours, meilleur jour [date, min], minutes par matière triées, objectifs
function monthStats(sessions, month) {
  const ss = sessions.filter(x => x.date.startsWith(month)), byDay = {}, bySub = {};
  for (const x of ss) { byDay[x.date] = (byDay[x.date] || 0) + x.sec / 60; bySub[x.sub || 0] = (bySub[x.sub || 0] || 0) + x.sec / 60; }
  const goals = ss.filter(x => x.goal && x.result);
  return { n: ss.length, min: ss.reduce((a, x) => a + x.sec, 0) / 60, days: Object.keys(byDay).length, full: ss.filter(x => x.full).length,
    best: Object.entries(byDay).sort((a, b) => b[1] - a[1])[0], subs: Object.entries(bySub).sort((a, b) => b[1] - a[1]),
    goals: goals.length, ok: goals.filter(x => x.result === 'oui').length };
}
const prevMonth = m => { const [y, n] = m.split('-').map(Number); return n === 1 ? `${y - 1}-12` : `${y}-${String(n - 1).padStart(2, '0')}`; };
const ofMonth = m => { const n = new Date(m + '-15T12:00').toLocaleDateString('fr', { month: 'long' }); return (/^[ao]/.test(n) ? 'd\'' : 'de ') + n; }; // « de mai », « d'avril »
// Bilan d'une année (AAAA) : les champs de monthStats, plus le mois record [AAAA-MM, min]
function yearStats(sessions, year) {
  const byMonth = {};
  for (const x of sessions) if (x.date.startsWith(year)) byMonth[x.date.slice(0, 7)] = (byMonth[x.date.slice(0, 7)] || 0) + x.sec / 60;
  return { ...monthStats(sessions, year), month: Object.entries(byMonth).sort((a, b) => b[1] - a[1])[0] };
}
// Année à montrer dans « Ton année » : l'année en cours en décembre, la précédente en janvier, sinon null
const recapYear = d => d.slice(5, 7) === '12' ? d.slice(0, 4) : d.slice(5, 7) === '01' ? String(d.slice(0, 4) - 1) : null;
let yearPage = 0; // page affichée dans #yearDlg (pas sauvegardée)
function renderYear() {
  const yr = recapYear(today()), y = yearStats(S.sessions, yr), name = nameOf(S.species), sofar = yr === today().slice(0, 4);
  const day = (d, o) => new Date(d + 'T12:00').toLocaleDateString('fr', o), mois = m => ofMonth(m).replace(/^de |^d'/, '');
  const [bk, bpa] = Object.entries(S.friend).filter(([k]) => S.pets.includes(k)).sort((a, b) => b[1] - a[1])[0] || [S.species, 0];
  const pet = (k, eq) => `<div class="year-pet">${petSVG(k, eq)}</div>`, sub = y.subs[0];
  const pages = [ // [petit titre, grand chiffre, phrase, image]
    [`🎉 Ton année ${yr}${sofar ? ' (jusqu\'ici)' : ''}`, '', `${name} a préparé le récap de ton année. On regarde ça ensemble ?`, pet(S.species, S.equip)],
    ['⏳ Temps de révision', fmtMin(y.min), `passées à réviser en ${yr}. Chaque minute compte !`],
    ['📚 Sessions', y.n, `session${y.n > 1 ? 's' : ''} de révision, dont ${y.full} terminée${y.full > 1 ? 's' : ''} sans abandonner.`],
    ['🗓️ Ton mois record', mois(y.month[0]), `${fmtMin(y.month[1])} de révision ce mois-là.`],
    ['🔥 Ton jour record', day(y.best[0], { day: 'numeric', month: 'long' }), `${fmtMin(y.best[1])} de révision en une seule journée.`],
    ['🏅 Ta matière n°1', esc(subName(+sub[0])), `${fmtMin(sub[1])} passées dessus.`],
    ['⚡ Ta plus longue série, au total', `${S.streak.best} j`, `de suite à valider « Je suis là ».`],
    ['💗 Ton compagnon le plus proche, au total', esc(nameOf(bk)), `niveau d'amitié ${levelOf(bpa)}.`, pet(bk, bk === S.species ? S.equip : undefined)],
    ['🐣 Éclosions, au total', S.hatched, `œuf${S.hatched > 1 ? 's' : ''} éclos dans ta couveuse.`],
    [`💕 Merci !`, '', `Merci d'avoir révisé avec moi${sofar ? ' cette année' : ` en ${yr}`}. On continue ensemble ? — ${name}`, pet(S.species, S.equip)],
  ];
  yearPage = Math.max(0, Math.min(pages.length - 1, yearPage));
  const [t, big, txt, img = ''] = pages[yearPage], last = yearPage === pages.length - 1;
  $('#yearBody').innerHTML = `<h2 id="yearTitle">${t}</h2>${img}${big !== '' ? `<b class="year-big">${big}</b>` : ''}<p>${esc(txt)}</p>
    <div class="year-nav"><button class="btn" data-year-page="-1" ${yearPage ? '' : 'disabled'}>← Précédent</button>
    <small>${yearPage + 1} / ${pages.length}</small>
    <button class="btn primary" ${last ? 'data-year-close' : 'data-year-page="1"'}>${last ? 'Fermer' : 'Suivant →'}</button></div>`;
}
function weekReview(byDay) { // texte du compagnon à partir des stats de la semaine dernière
  const monday = dayNum(today()) - (new Date().getDay() + 6) % 7, inWeek = (x, from) => dayNum(x.date) >= from && dayNum(x.date) < from + 7;
  const ss = S.sessions.filter(x => inWeek(x, monday - 7)), min = ss.reduce((a, x) => a + x.sec, 0) / 60;
  const prev = S.sessions.filter(x => inWeek(x, monday - 14)).reduce((a, x) => a + x.sec, 0) / 60;
  if (!ss.length) return 'La semaine dernière, on n\'a pas révisé ensemble. Ce n\'est pas grave du tout : cette semaine est toute neuve, on commence quand tu veux 🌱';
  const [bestDay] = Object.entries(byDay).filter(([d]) => inWeek({ date: d }, monday - 7)).sort((a, b) => b[1] - a[1]);
  const bySub = {}; ss.forEach(x => x.sub && (bySub[x.sub] = (bySub[x.sub] || 0) + x.sec));
  const top = Object.entries(bySub).sort((a, b) => b[1] - a[1])[0];
  const goals = ss.filter(x => x.goal && x.result), ok = goals.filter(x => x.result === 'oui').length;
  const end = ['J\'adore faire équipe avec toi 💕', 'On continue tranquillement cette semaine ? 🍵', 'Chaque minute compte, et tu en as fait beaucoup ✨', 'Prends soin de toi, et on se retrouve pour réviser 🌷'];
  return [`La semaine dernière, tu as révisé ${fmtMin(min)} en ${ss.length} session${ss.length > 1 ? 's' : ''}`
      + (min > prev ? ', c\'est plus que la semaine d\'avant 📈' : prev ? '. Un peu moins que la semaine d\'avant, et c\'est très bien aussi 🌱' : ' 🎉') + '.',
    `Ton meilleur jour, c'était ${new Date(bestDay[0] + 'T12:00').toLocaleDateString('fr', { weekday: 'long' })} (${fmtMin(bestDay[1])}).`,
    top && `Tu as surtout travaillé : ${subName(+top[0])}.`,
    goals.length && `Objectifs atteints : ${ok} sur ${goals.length}.`,
    end[monday % end.length]].filter(Boolean).join(' ');
}

