// ---------- Amitié (points d'amitié = PA, par compagnon) ----------
const absentDays = () => dayNum(today()) - dayNum(S.lastStudy);
function addPA(n) { // annonce les nouveaux niveaux
  const sp = S.species, pa = S.friend[sp] || 0;
  n = Math.max(0, n); S.friend[sp] = pa + n;
  const lv = levelOf(pa + n);
  if (lv > levelOf(pa)) { fxLevelSoon(sp, lv); say('level'); toast(`💗 Niveau ${lv} d'amitié avec ${nameOf(sp)} ! Débloqué : ${unlockText(LEVEL_UNLOCKS[lv])}`); }
  for (const l of [2, 5, 8, 10]) if (levelOf(pa) < l && lv >= l) addMemory(sp, 'level', l); // paliers du journal
  return n;
}
// Niveau gagné : colonne de lumière derrière le compagnon, cœurs et « Niveau N ». Attend la fin du bilan de session et que la chambre soit à l'écran.
let fxLevelNext = null, fxLevelT = 0, fxLevelEl = null, fxLevelAt = 0; // niveau à fêter { sp, lv } ; élément en cours et son heure de départ
const FX_LEVEL_HEARTS = [[-2.6, 0, 3], [1.3, 150, 4], [-1.2, 420, 2], [1.7, 560, 2], [-3.1, 700, 4], [.6, 850, 3], [-2, 1000, 2], [1.4, 1100, 3]]; // [écart en em, départ en ms, taille d'un pixel] ; à droite, 1.7 au plus : la bulle les cacherait
function fxLevelSoon(sp, lv) { // 2,3 s : la pluie de pièces est finie et le bilan de session a eu le temps de s'ouvrir ; plusieurs niveaux d'un coup : seul le dernier compte
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  fxLevelNext = { sp, lv }; clearTimeout(fxLevelT); fxLevelT = setTimeout(fxLevelTry, 2300);
}
const fxLevelTry = () => fxRoomReady(() => { if (fxLevelNext?.sp === S.species) fxLevelPlay(fxLevelNext.lv); fxLevelNext = null; });
function fxRoomReady(play) { // joue un effet quand la chambre est visible ; l'observateur ne répond que page affichée, onglet Réviser ouvert et chambre à l'écran
  new IntersectionObserver((list, io) => {
    if (!list.at(-1).isIntersecting) return;
    io.disconnect();
    if (studying() || fxCoinDebrief || $('.fx-coins')) return setTimeout(fxRoomReady, 1000, play); // jamais pendant le travail, ni sous la pluie de pièces
    const dlg = $('dialog[open]:not(#notesDlg)'); // le bloc-notes flottant peut rester ouvert toute la session
    if (dlg) return dlg.addEventListener('close', () => setTimeout(fxRoomReady, 300, play), { once: true });
    play();
  }, { threshold: .5 }).observe($('#scene'));
}
function fxLevelPlay(lv) {
  fxLevelEl?.remove();
  const el = fxLevelEl = document.createElement('div');
  el.className = 'fx-level'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<i class="fx-level-beam"></i>${FX_LEVEL_HEARTS.map(([x, d, k], i) => `<span style="--x:${x}em;--d:${d}ms">${pix('coeurMini', k, i % 2 ? 'PC' : '')}</span>`).join('')}<b>Niveau ${lv}</b>`;
  fxLevelAt = performance.now(); fxLevelPlace();
  setTimeout(() => { el.remove(); if (fxLevelEl === el) fxLevelEl = null; }, 2600);
}
function fxLevelPlace() { // juste derrière le compagnon ; après un nouveau rendu de la chambre, l'effet reprend où il en était (--t négatif)
  if (!fxLevelEl) return;
  fxLevelEl.style.setProperty('--t', `${Math.round(fxLevelAt - performance.now())}ms`);
  $('#scene .pet.main').before(fxLevelEl);
}
// Journal du compagnon : souvenirs datés { d, sp, k, v }, sans texte libre (la phrase vient de JOURNAL[k])
const JOURNAL = {
  meet:  { icon: '🤝', text: (n) => `${n} a rejoint ta chambre.` },
  first: { icon: '🌱', text: () => 'Première session terminée ensemble.' },
  level: { icon: '💗', text: (n, v) => `Niveau ${v} d'amitié avec ${n}.` },
  hours: { icon: '⏳', text: (n, v) => `${v} h de révision ensemble.` },
  shiny: { icon: '✨', text: (n) => `${n} brille de couleurs chromatiques.` },
};
const journalText = (e, name) => JOURNAL[e.k].text(name, e.v);
function addMemory(sp, k, v, list = S.journal) { // jamais deux fois le même souvenir (sp + k + v) ; les plus anciens partent au-delà de CFG.journalMax
  if (list.some(e => e.sp === sp && e.k === k && e.v === v)) return false;
  list.push({ d: today(), sp, k, v }); list.splice(0, list.length - CFG.journalMax);
  return true;
}
const journalHTML = sp => {
  const l = S.journal.filter(e => e.sp === sp).reverse();
  return `<div class="journal"><h3>📖 Journal</h3>${l.length ? `<ul>${l.map(e => `<li><span aria-hidden="true">${JOURNAL[e.k].icon}</span><span>${esc(journalText(e, nameOf(sp)))}</span>
    <time datetime="${e.d}">${new Date(e.d + 'T12:00').toLocaleDateString('fr', { day: 'numeric', month: 'short', year: 'numeric' })}</time></li>`).join('')}</ul>`
    : '<p class="hint">Les prochains souvenirs s\'écriront ici.</p>'}</div>`;
};
{ const j = [];
  console.assert(addMemory('pingouin', 'level', 5, j) && !addMemory('pingouin', 'level', 5, j) && addMemory('pingouin', 'level', 8, j) && addMemory('pingouin', 'meet', undefined, j) && !addMemory('pingouin', 'meet', undefined, j) && j.length === 3, 'addMemory : doublons ignorés');
  console.assert(journalText({ k: 'level', v: 5 }, 'Pip') === 'Niveau 5 d\'amitié avec Pip.' && journalText({ k: 'hours', v: 10 }, 'Pip') === '10 h de révision ensemble.' && journalText({ k: 'meet' }, 'Pip') === 'Pip a rejoint ta chambre.', 'journalText'); }
// -25 % des PA du compagnon actif par tranche de 15 h sans réviser (S.decayed = tranches déjà retirées),
// sans jamais redescendre sous le début du niveau atteint
const decayAfter = (pa, n) => Math.max(LEVELS[levelOf(pa) - 1], Math.floor(pa * (1 - CFG.decayRate) ** n));
function applyDecay() {
  const due = Math.floor((Date.now() - S.lastStudyAt) / (CFG.decayHours * 36e5)) - S.decayed;
  if (!(due > 0)) return false;
  S.decayed += due;
  const pa = S.friend[S.species] || 0;
  S.friend[S.species] = decayAfter(pa, due);
  if (pa > S.friend[S.species]) toast(`💔 ${nameOf(S.species)} se sentait seul : l'amitié a baissé de ${pa - S.friend[S.species]} PA. Une session et ça repart !`);
  save(); return true;
}
const daysTo = d => dayNum(d) - dayNum(today());
const subName = id => S.subjects.find(s => s.id === id)?.name || 'Sans matière';
const nextExam = () => S.exams.filter(x => daysTo(x.date) >= 1).sort((a, b) => a.date.localeCompare(b.date))[0];
const curStreak = () => S.streak.last && dayNum(today()) - dayNum(S.streak.last) <= 1 + S.freezes ? S.streak.cur : 0; // les gels couvrent les jours manqués

// Répliques : au moins 5 par situation, {n} = nom du compagnon, {p} = nom de Perle
const LINES = {
  hello: ['Bienvenue ! Je suis tellement content de te voir 🌷', 'Coucou ! Prêt·e pour une belle session ? ✨', 'Te voilà ! J\'avais gardé ton livre au chaud 📚',
    'Bonjour toi ! On fait éclore un œuf aujourd\'hui ? 🥚', 'Bienvenue dans ta chambre ! Installe-toi, je prépare le thé 🍵'],
  idle:['Coucou, c\'est {n} !', 'On révise ensemble ? 📚', 'Tu vas tout déchirer 💪', 'Une petite tisane et on s\'y remet 🍵',
    'N\'oublie pas de valider ta journée 🔥', 'J\'aime bien quand il pleut dehors 🌧️', 'Chaque minute compte ✨'],
  partner: ['{p} est trop fière de toi 💕', '{p} et moi, on t\'encourage !'],
  start: ['C\'est parti ! Je révise avec toi 📚', 'On se concentre ensemble, tu vas gérer ✨', 'Je sors mon livre aussi, allez !',
    'Un pas après l\'autre, on y va 🌱', 'Respire, installe-toi… et c\'est parti 🍵'],
  mid: ['Déjà la moitié ! Continue comme ça 💪', 'Tu avances super bien 🌼', 'La moitié est faite, le plus dur est derrière toi ✨',
    'On garde le cap, encore un peu 🌱', 'Petite gorgée d\'eau et on continue 💧'],
  end: ['Session terminée ! Bravo 🎉', 'Et voilà, du beau travail 🌸', 'Une session de plus dans la poche ✨',
    'Bravo ! Ton cerveau mérite une pause 🧠', 'Super boulot, c\'était chouette de réviser ensemble 💕'],
  pause: ['Pause ! On s\'étire un peu 🙆', 'Un petit goûter ? 🍪', 'Je fais une roulade, et toi ? 🤸',
    'Va boire un verre d\'eau, je t\'attends 💧', 'Regarde au loin, ça repose les yeux 👀'],
  back: ['Te revoilà ! Ça me fait trop plaisir 💕', 'Coucou ! Tu m\'as manqué, on reprend doucement ?',
    'Pas de souci pour ces quelques jours, on recommence tranquille 🌱', 'Je t\'ai gardé ta place 🪑 On s\'y remet ?',
    'Même 5 minutes aujourd\'hui, ce serait super ✨'],
  exam: ["Ton examen de {e} est {quand}, on révise un peu ensemble ? 📅", '{e}, c\'est {quand}. Un petit peu chaque jour, et ça va le faire 💪',
    "L'examen de {e} approche ({quand}) : je crois en toi 🌟", 'Pour {e} ({quand}), on avance pas à pas. Une session ? 🍅',
    "J'ai entouré {e} dans mon calendrier : c'est {quand} ✨"],
  treat: ['Miam, merci ! C\'est ma friandise préférée 🍪', 'Trop bon ! Je me sens tout léger 💕', 'Une friandise ? Tu es trop gentil·le 🥹',
    'Miam miam… on révise après ? 📚', 'Merci ! Je garde des forces pour notre prochaine session ✨'],
  tabBack: ['Ah, te revoilà ! On reprend ? 📚', 'Oh… je crois que je somnolais un peu 😴 On s\'y remet ?',
    'Tu étais parti·e faire un tour ? Je t\'ai gardé la page ✨', 'Re-coucou ! Allez, on se reconcentre ensemble 🌱',
    'Je t\'attendais sagement… on continue ? 🍵', 'Hop, retour au livre ! Tu vas gérer 💪'],
  level: ['On devient vraiment proches, toi et moi 💗', 'Nouveau niveau d\'amitié ! Trop d\'émotion 🥹',
    'Merci de réviser avec moi, ça compte beaucoup 💕', 'Notre amitié grandit à chaque session 🌷',
    'Je crois que tu es mon meilleur binôme de révision ✨'],
  expe: ['Regarde qui rentre d\'expédition ! Plein d\'histoires à raconter 🧭', 'Bon retour à notre explorateur·rice ! 🗺️',
    'Tes minutes de révision lui ont servi de carte au trésor ✨', 'Le voyage est fini, on range les sacs et on révise ? 🎒'],
};
let bubble = '', bubbleAt = 0;
function say(kind) { // tirage au hasard, jamais deux fois la même réplique d'affilée
  const lv = levelOf(S.friend[S.species] || 0);
  const ex = nextExam(), j = ex ? daysTo(ex.date) : Infinity;
  const extra = kind !== 'idle' ? [] : [...(S.partner ? LINES.partner : []), ...Object.entries(LEVEL_UNLOCKS).filter(([l]) => lv >= l).map(([, u]) => u.line),
    ...(j <= CFG.examSoon ? LINES.exam : [])];
  const pool = [...LINES[kind], ...extra]
    .map(l => l.replace('{n}', nameOf(S.species)).replace('{p}', nameOf('pingouine'))
      .replace('{e}', ex ? ex.title || subName(ex.sub) : '').replace('{quand}', j === 1 ? 'demain' : `dans ${j} jours`)).filter(l => l !== bubble);
  bubble = pool[Math.floor(Math.random() * pool.length)]; bubbleAt = Date.now();
}
const talk = () => say('idle');

