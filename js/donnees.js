const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
const sansAnim = () => matchMedia('(prefers-reduced-motion: reduce)').matches; // l'appareil demande moins d'animations
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

// ---------- Équilibrage (toutes les valeurs de gains, plafonds et seuils) ----------
const CFG = {
  minSession: 5,        // min : en dessous, une session abandonnée compte dans les stats mais n'ouvre pas le bilan
  chronoFull: 25,       // min : un chrono terminé compte comme session complète à partir de là
  coinsFull: 10,        // pièces bonus par session complète (sans abandon)
  coinsPerDay: 300,     // plafond de pièces gagnées en révisant, par jour
  paPerMin: 1,          // 10 min de révision = 10 PA = 10 % d'un niveau d'amitié (100 PA)
  decayHours: 15, decayRate: 0.25, // absence : -25 % des PA toutes les 15 h sans réviser
  pauseFree: 10, pausePenalty: 1, // pause pendant le travail : au-delà de 10 min par session, -1 pièce par minute
  boostPrice: 60, boostMin: 60, // accélérateur d'œuf : 60 pièces = 1 h de couvaison
  eventDays: 7,         // un événement par mois, du 1er au 7
  freezeMax: 2, freezePrice: 150, // gels de série
  txMax: 200,           // lignes gardées dans l'historique des pièces
  examSoon: 14,         // jours : le compagnon parle de l'examen à partir de là
  cardDays: [0, 1, 3, 7, 15], // fiches : jours avant de revoir une carte de la boîte 0 à 4 (répétition espacée)
  cardImportMax: 2000,  // fiches importées au plus d'un coup (la sauvegarde tient dans le navigateur)
  breakCards: 5,        // fiches à revoir proposées au début d'une pause de pomodoro
  breathIn: 4, breathOut: 6, // s : respiration guidée de la pause (6 souffles par minute)
  treatPrice: 20,
  tabAway: 20,          // s : onglet quitté pendant le travail au moins ce temps → le compagnon le remarque au retour (sans pénalité)
  favMax: 10,           // chambres préférées enregistrées au plus (Collection)
  roomBeat: 20, roomIdle: 300, roomMax: 8, // salle d'étude : un envoi + une lecture toutes les 20 s ; onglet caché 5 min hors minuteur → en veille ; 8 compagnons au plus (comme limit 8 dans room_members())
  shinyOdds: 0.02, shinyDupOdds: 0.15, // œuf : nouveau compagnon chromatique ; doublon qui rend chromatique un compagnon déjà là (sinon remboursé)
  nightFrom: 20, nightTo: 7, // h : nuit automatique (Réglages) de 20 h à 7 h
  earlyHour: 9,         // mission « Réviser avant 9 h » : une session commencée avant cette heure
  bestHourMin: 120,     // min sur 30 jours : en dessous, pas de « meilleure heure » dans les Stats (trop peu de données)
  questReward: 120,     // pièces de la quête de la semaine (en plus d'un accélérateur d'œuf)
  gameSec: 30, gameStars: 5, gameMaxCoins: 3, // mini-jeu de la pause : 30 s au plus, 1 pièce toutes les 5 étoiles, 3 au plus (une partie récompensée par pause, jamais d'amitié)
  gamePairCoin: 2, gameBubbles: 6, gameTrap: 0.25, // autres mini-jeux : « Paires » 1 pièce toutes les 2 paires (6 paires), « Bulles » 1 pièce tous les 6 points, une bulle sur 4 est piégée (-1 point)
  gameMazeCoin: 1, gameMaze: [9, 7], // « Labyrinthe » : 1 pièce par labyrinthe réussi (toujours au plus gameMaxCoins), labyrinthes de 9 × 7 cases
  gameSuite: 3, gameSuiteMs: 500, // « Suite lumineuse » : 1 pièce toutes les 3 suites réussies (toujours au plus gameMaxCoins), 0,5 s par dalle quand le jeu montre la suite
  expeMinMin: 10, expeCoinMin: 3, expeMaxCoins: 100, expeBoostMin: 90, expeLong: 120, expeSpare: 30, // expédition : rien sous 10 min, 1 pièce / 3 min (100 au plus), accélérateur dès 90 min, souvenir dès 120 min (pièces si déjà là)
  adventSpare: 50,      // Calendrier de l'Avent : pièces à la place d'un gel (réserve pleine) ou d'un objet déjà possédé
  journalMax: 300,      // souvenirs gardés dans le journal des compagnons (les plus anciens partent)
  eggHunt: 5,           // Pâques : pièces par œuf trouvé (3 œufs cachés par jour)       // friandise : le compagnon est content et son amitié ne baisse pas pendant CFG.decayHours
};
const LEVELS = [0, 100, 200, 300, 400, 500, 600, 700, 800, 900]; // PA cumulés pour atteindre les niveaux 1 à 10 (100 PA = 100 min par niveau)
// Série = jours d'affilée où le joueur coche « Je suis là » ; récompenses quand la série atteint ces paliers
const STREAK_REWARDS = { 7: { coins: 50 }, 14: { boost: 1 }, 30: { pet: 'hibou' }, 60: { pet: 'escargot' }, 90: { coins: 500 } };
// Flamme qui s'allume sur le badge quand on coche : [série à partir de, hauteur en pixels de dessin, braises], paliers alignés sur les récompenses
const FLAME_TIERS = [[1, 13, 3], [3, 17, 5], [7, 22, 7], [30, 29, 10]];
const flameTier = days => FLAME_TIERS.filter(([from]) => days >= from).length - 1;
// Calendrier de l'Avent (décembre) : récompense de la case du jour 1 à 24 ; les objets de déco sont exclusifs (lock dans DECOR)
const ADVENT = [{ coins: 20 }, { coins: 25 }, { coins: 30 }, { decor: 'bouleNeige' }, { coins: 25 }, { boost: 1 }, { coins: 35 }, { decor: 'sucresOrge' },
  { coins: 30 }, { freeze: 1 }, { coins: 40 }, { decor: 'couronneNoel' }, { coins: 30 }, { coins: 35 }, { coins: 40 }, { decor: 'renne' },
  { coins: 35 }, { boost: 1 }, { coins: 40 }, { decor: 'painEpice' }, { coins: 45 }, { freeze: 1 }, { coins: 50 }, { decor: 'etoileNoel' }];
// dernière case qu'on peut ouvrir à la date du jour : tous les jours de décembre déjà arrivés, révisés ou non (0 hors décembre)
const adventMax = date => date.slice(5, 7) !== '12' ? 0 : Math.min(24, +date.slice(8));
const levelOf = pa => LEVELS.filter(x => pa >= x).length;
const PRESETS = { classique: [25, 5, 15], long: [50, 10, 20], intense: [90, 20, 30] }; // travail, pause, grande pause

// ---------- Données du jeu ----------
// Un événement par mois, qui dure une semaine (CFG.eventDays) ; le reste du mois, CALM
const CALM = { icon: '🍃', name: 'Semaine calme', desc: 'Rien de spécial… parfait pour se concentrer.', calm: true };
const EVENTS = [
  { icon: '🥚', name: 'Couvaison express', desc: 'Tes œufs couvent 2× plus vite.', eggMult: 2 },
  { icon: '☀️', name: 'Soleil doré', desc: '+50 % de pièces par minute révisée.', coinMult: 1.5 },
  { icon: '💗', name: 'Fête de l\'amitié', desc: 'Tu gagnes 2× plus d\'amitié.', paMult: 2 },
  { icon: '🌈', name: 'Arc-en-ciel', desc: 'Pièces ×1,5 et couvaison ×1,5 !', coinMult: 1.5, eggMult: 1.5 },
  { icon: '🌙', name: 'Nuit étoilée', desc: 'Les récompenses de missions sont doublées.', missionMult: 2 },
];

const MISSION_POOL = [
  { id: 'min25',  text: 'Réviser 25 minutes',              key: 'minutes',  goal: 25,  reward: 15 },
  { id: 'min60',  text: 'Réviser 1 heure',                 key: 'minutes',  goal: 60,  reward: 35 },
  { id: 'min120', text: 'Réviser 2 heures',                key: 'minutes',  goal: 120, reward: 70 },
  { id: 'pomo2',  text: 'Terminer 2 pomodoros',            key: 'pomos',    goal: 2,   reward: 20 },
  { id: 'pomo4',  text: 'Terminer 4 pomodoros',            key: 'pomos',    goal: 4,   reward: 40 },
  { id: 'subj2',  text: 'Réviser 2 matières différentes',  key: 'subjects', goal: 2,   reward: 25 },
  { id: 'cards10', text: 'Réviser 10 fiches',              key: 'cards',    goal: 10,  reward: 20 },
  { id: 'todo3',  text: 'Cocher 3 tâches',                 key: 'todos',    goal: 3,   reward: 20 },
  { id: 'clean1', text: 'Finir une série sans pause payante', key: 'cleanSeries', goal: 1, reward: 40 },
  { id: 'early',  text: `Réviser avant ${CFG.earlyHour} h`, key: 'early',   goal: 1,   reward: 30 },
];
// Quête de la semaine : 5 étapes du lundi au dimanche, mesurées sur les sessions de la semaine (ss) ; d = rang de difficulté (le week-end toujours en dernier)
const qMin = ss => ss.reduce((a, s) => a + s.sec, 0) / 60, qDays = ss => new Set(ss.map(s => s.date)).size;
const qSubs = ss => new Set(ss.map(s => s.sub).filter(Boolean)).size, qFull = ss => ss.filter(s => s.full).length;
const QUEST_POOL = [
  { id: 'q2sub',    d: 1, goal: 2,   val: qSubs, text: 'Réviser 2 matières différentes' },
  { id: 'q5ses',    d: 2, goal: 5,   val: ss => ss.length, text: 'Faire 5 sessions' },
  { id: 'q2h',      d: 2, goal: 120, val: qMin, min: true, text: 'Réviser 2 h cette semaine' },
  { id: 'q3days',   d: 3, goal: 3,   val: qDays, text: 'Réviser 3 jours différents' },
  { id: 'q3full',   d: 3, goal: 3,   val: qFull, text: 'Terminer 3 sessions complètes' },
  { id: 'qweekend', d: 8, goal: 1,   val: ss => +ss.some(s => (dayNum(s.date) + 3) % 7 >= 5), text: 'Réviser le week-end' },
  { id: 'q3sub',    d: 4, goal: 3,   val: qSubs, text: 'Réviser 3 matières différentes' },
  { id: 'q50',      d: 5, goal: 50,  val: ss => Math.max(0, ...ss.map(s => s.sec)) / 60, min: true, text: "Une session de 50 min d'affilée" },
  { id: 'q4h',      d: 6, goal: 240, val: qMin, min: true, text: 'Réviser 4 h cette semaine' },
  { id: 'q5days',   d: 7, goal: 5,   val: qDays, text: 'Réviser 5 jours différents' },
  { id: 'q6full',   d: 7, goal: 6,   val: qFull, text: 'Terminer 6 sessions complètes' },
];

const today = () => new Date().toLocaleDateString('sv'); // AAAA-MM-JJ, heure locale
const dayNum = d => Math.floor(Date.parse(d) / 864e5);
const monthEvent = d => { const [y, m] = d.split('-').map(Number); return EVENTS[(y * 12 + m) % EVENTS.length]; };
const eventOf = d => +d.slice(8) <= CFG.eventDays ? monthEvent(d) : CALM;
function missionsOf(d) { // 3 missions différentes, les mêmes toute la journée
  let n = dayNum(d); const pool = [...MISSION_POOL], out = [];
  for (let i = 0; i < 3; i++) { n = (n * 9301 + 49297) % 233280; out.push(pool.splice(n % pool.length, 1)[0]); }
  return out;
}
const mondayOf = d => { const n = dayNum(d); return new Date((n - (n + 3) % 7) * 864e5).toISOString().slice(0, 10); }; // le 1er janvier 1970 était un jeudi
function questOf(monday) { // 5 étapes différentes, les mêmes toute la semaine, de la plus facile à la plus dure
  let n = dayNum(monday); const pool = [...QUEST_POOL], out = [];
  for (let i = 0; i < 5; i++) { n = (n * 9301 + 49297) % 233280; out.push(pool.splice(n % pool.length, 1)[0]); }
  return out.sort((a, b) => a.d - b.d);
}
const questVal = (step, sessions, monday) => step.val(sessions.filter(s => s.date >= monday && dayNum(s.date) - dayNum(monday) < 7));
// une étape n'est finie que si la précédente l'est aussi (les étapes déjà remplies se valident en cascade)
const questDone = (steps, sessions, monday) => { let ok = true; return steps.map(st => ok = ok && questVal(st, sessions, monday) >= st.goal); };
const dayOffset = n => { const x = new Date(); x.setDate(x.getDate() + n); return x.toLocaleDateString('sv'); }; // setDate : juste même aux changements d'heure
const fmt = s => {
  s = Math.max(0, Math.round(s));
  const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, sec = s % 60, p = n => String(n).padStart(2, '0');
  return h ? `${h}:${p(m)}:${p(sec)}` : `${p(m)}:${p(sec)}`;
};
const fmtMin = m => (m = Math.round(m)) >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}` : `${m} min`;

