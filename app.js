const $ = s => document.querySelector(s);
const $$ = s => document.querySelectorAll(s);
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

// ---------- Stockage ----------
// Seul endroit qui touche localStorage. La copie en ligne (compte Supabase) est gérée plus bas, dans « Compte en ligne ».
const store = {
  raw: k => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } },
};

// ---------- Sauvegarde ----------
const DEFAULT = {
  version: 1, // à incrémenter avec une migration quand la forme des données change
  coins: 15,
  subjects: [{ id: 1, name: 'Maths', color: '#FF8FE6', min: 0 }],
  carry: 0, totalMin: 0, cfg: { preset: 'classique', work: 25, short: 5, long: 15, libre: 45, rounds: 4, auto: false }, day: null,
  friend: {}, lastStudy: today(), lastStudyAt: null, decayed: 0, boosts: 0, streak: { cur: 0, best: 0, last: null }, sessions: [], alertVol: 0.5,
  owned: [], equip: { tete: null, yeux: null, cou: null }, partnerEquip: { tete: null, yeux: null, cou: null },
  species: 'pingouin', pets: ['pingouin'], names: {}, partner: false,
  decor: { owned: ['etagere', 'plante', 'tapisLav'], on: ['etagere', 'plante', 'tapisLav'] },
  night: matchMedia('(prefers-color-scheme: dark)').matches, vol: { lofi: 0, rain: 0, wind: 0, cars: 0, cafe: 0, foret: 0, feu: 0 },
  eggs: [], hatched: 0, ach: [], freezes: 0, bought: 0,
  sounds: ['lofi', 'rain', 'wind', 'cars'], theme: 'lavande', themes: ['lavande'],
  room: 'douce', rooms: ['douce'], season: '', view: 'ciel', views: ['ciel'],
  tx: [], weekGoal: 5, exams: [], todos: [], cards: [], notes: '', font: 1, reviewSeen: null, monthSeen: null, yearSeen: null, mailRead: null, pos: {}, decoPos: {}, favRooms: [], shiny: [], quest: null, questsDone: 0, advent: null, oeufs: { d: null, n: [] }, autoNight: false, semi: false, share: null, studyRoom: null, journal: [],
  expe: null, expeBest: 0, // expédition en cours { sp, min, from } ; plus longue expédition rentrée (min)
};
let S;
const rawSave = store.raw('jardin'), firstRun = !rawSave; // clés « jardin… » : ancien nom du site, gardées pour ne pas perdre les sauvegardes
try { S = { ...structuredClone(DEFAULT), ...JSON.parse(rawSave || '{}') }; }
catch { S = structuredClone(DEFAULT); store.set('jardin_corrompu', rawSave); } // garde une copie avant d'écraser
S.autoNight = S.autoNight === true;
S.semi = S.semi === true;
S.cfg = { ...DEFAULT.cfg, ...S.cfg }; S.vol = { ...DEFAULT.vol, ...S.vol }; delete S.mood; delete S.moodAt; // anciens formats de sauvegarde
const loadedAt = S.savedAt || 0; // date de la copie chargée, avant toute modification au démarrage
let saveWarned = false;
const save = () => { // localStorage peut être plein ou indisponible (navigation privée…) : on prévient une fois
  S.savedAt = Date.now(); // sert à savoir quelle copie est la plus récente (cet appareil ou le compte en ligne)
  if (!store.set('jardin', JSON.stringify(S)) && !saveWarned) { saveWarned = true; toast('⚠️ Sauvegarde impossible dans ce navigateur : pense à exporter tes données (Réglages)'); }
  if (auth) { clearTimeout(pushT); pushT = setTimeout(pushCloud, 4000); } // envoi groupé vers le compte
};

// ---------- Compte en ligne (Supabase : comptes e-mail + table « saves », voir supabase.sql) ----------
// À remplir avec Project Settings › API de ton projet : l'URL et la clé publique (anon / publishable). Vide = pas de compte en ligne.
const CLOUD = { url: 'https://vyxgjihjbukpwoytomux.supabase.co', key: 'sb_publishable_ydN79sJDSeJltvu5yjneWw_GGN8B6aq' }; // clé publique : faite pour être visible
const cloudOn = () => !!(CLOUD.url && CLOUD.key);
let auth = null, pushT = null, cloudMsg = ''; // auth = session { access, refresh, exp, email, id }, gardée dans localStorage['jardin_auth']
let roomT = null, roomSent = null, roomList = [], roomHidAt = 0, roomErr = '', roomKey = ''; // salle d'étude (voir roomBeat) : prochain battement, état envoyé, compagnons présents
let cloudReady = false; // aucun envoi avant d'avoir comparé avec la copie en ligne (sinon un appareil en retard l'écraserait)
try { auth = cloudOn() && JSON.parse(store.raw('jardin_auth')) || null; } catch {}
async function sb(path, opts = {}) { // requête vers Supabase ; le jeton de session est joint quand on est connecté
  const headers = { apikey: CLOUD.key, 'Content-Type': 'application/json', ...(auth && !opts.anon ? { Authorization: `Bearer ${auth.access}` } : {}), ...opts.headers };
  const r = await fetch(CLOUD.url.replace(/\/$/, '') + path, { ...opts, headers });
  const body = await r.json().catch(() => null);
  if (!r.ok) throw Object.assign(new Error(body?.msg || body?.error_description || body?.message || `erreur ${r.status}`), { status: r.status, code: body?.code });
  return body;
}
function setAuth(t) { // t = réponse de /auth/v1/token ou /auth/v1/signup ; null = déconnexion
  auth = t && { access: t.access_token, refresh: t.refresh_token, exp: Date.now() + t.expires_in * 1000, email: t.user.email, id: t.user.id };
  store.set('jardin_auth', JSON.stringify(auth));
}
async function freshAuth() { // le jeton dure 1 h : on le renouvelle une minute avant
  if (auth && Date.now() > auth.exp - 60e3)
    setAuth(await sb('/auth/v1/token?grant_type=refresh_token', { method: 'POST', anon: true, body: JSON.stringify({ refresh_token: auth.refresh }) }));
}
const AUTH_ERR = { 'Invalid login credentials': 'E-mail ou mot de passe incorrect', 'Email not confirmed': 'Confirme d\'abord ton e-mail avec le lien reçu',
  'User already registered': 'Un compte existe déjà avec cet e-mail : connecte-toi' };
async function login(email, password, signup) {
  try {
    const t = await sb(signup ? '/auth/v1/signup' : '/auth/v1/token?grant_type=password', { method: 'POST', anon: true, body: JSON.stringify({ email, password }) });
    if (!t.access_token) return toast('📧 Compte créé ! Clique sur le lien reçu par e-mail, puis connecte-toi.'); // confirmation d'e-mail activée
    setAuth(t); $('#loginPass').value = ''; toast(`☁️ Connecté : ${auth.email}`); roomBeat();
    await pullCloud(true);
  } catch (e) { toast(`⚠️ ${AUTH_ERR[e.message] || e.message}`); }
}
function logout() { setAuth(null); clearTimeout(pushT); cloudMsg = ''; cloudReady = false; renderCloud(); }
async function deleteAccount() { // droit à l'effacement (RGPD) : fonction delete_account() de supabase.sql ; la sauvegarde en ligne part avec le compte
  if (!confirm("Supprimer ton compte et ta sauvegarde en ligne ? C'est définitif.\n\nTa progression reste sur cet appareil.")) return;
  try {
    await freshAuth(); await sb('/rest/v1/rpc/delete_account', { method: 'POST', body: '{}' });
    logout(); toast('🗑️ Compte supprimé. Ta progression reste sur cet appareil.');
  } catch (e) { toast(`⚠️ Suppression impossible pour l'instant (${e.message})`); }
}
// La copie la plus récente gagne (base = date de la copie locale à comparer). À la connexion, on demande plutôt,
// car un appareil neuf a une sauvegarde « récente » mais vide.
// shortcut: le dernier qui écrit gagne, sans fusion ; à revoir si on joue sur deux appareils ouverts en même temps.
async function pullCloud(atLogin, base = S.savedAt || 0) {
  if (!auth || !cloudOn()) return;
  try {
    await freshAuth();
    const [row] = await sb('/rest/v1/saves?select=data');
    const useCloud = row && (atLogin
      ? confirm(`Une sauvegarde existe déjà sur ton compte (${row.data.coins} 🪙, ${fmtMin(row.data.totalMin || 0)} de révision).\n\nOK : la charger sur cet appareil.\nAnnuler : la remplacer par la progression de cet appareil.`)
      : (row.data.savedAt || 0) > base);
    if (useCloud) {
      store.set('jardin', JSON.stringify(row.data));
      if (atLogin) store.set('jardin_timer', 'null'); // le minuteur en cours appartenait à l'autre sauvegarde
      return location.reload();
    }
    cloudReady = true;
    await pushCloud();
  } catch (e) { cloudFail(e); }
}
async function pushCloud() {
  clearTimeout(pushT);
  if (!auth || !cloudOn()) return;
  if (!cloudReady) return pullCloud(false, loadedAt); // la vérification du démarrage n'a pas abouti (hors ligne…) : on la refait d'abord
  try {
    await freshAuth();
    await sb('/rest/v1/saves', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({ user_id: auth.id, data: S, updated_at: new Date().toISOString() }) });
    cloudMsg = `✅ Synchronisé à ${new Date().toLocaleTimeString('fr', { hour: '2-digit', minute: '2-digit' })}`;
  } catch (e) { cloudFail(e); }
  renderCloud();
}
function cloudFail(e) { // session refusée : on se déconnecte ; sinon (hors ligne…) on garde tout sur l'appareil
  if (e.status === 401 || /refresh token|JWT/i.test(e.message)) { logout(); toast('🔒 Ta session a expiré : reconnecte-toi dans Réglages ⚙️'); }
  else cloudMsg = `⚠️ Synchro impossible pour l'instant (${e.message}). Tes données restent sur cet appareil.`;
  renderCloud();
}
function renderCloud() {
  $('#cloudOff').hidden = cloudOn(); $('#loginForm').hidden = !cloudOn() || !!auth; $('#cloudIn').hidden = !auth;
  if (auth) { $('#cloudWho').textContent = `Connecté : ${auth.email}`; $('#cloudStatus').textContent = cloudMsg || 'Synchronisation…'; }
  renderShare(); renderRoom();
}
function dayStats() {
  const d = today();
  if (!S.day || S.day.date !== d) S.day = { date: d, minutes: 0, pomos: 0, subjects: [], claimed: [] };
  S.day.coins ??= 0; S.day.sessions ??= 0; S.day.cards ??= 0; if (!Array.isArray(S.day.todos)) S.day.todos = []; S.day.cleanSeries ??= 0; S.day.early ??= 0; // sauvegarde importée : entrée non fiable
  return S.day;
}

// ---------- Pingouin & cosmétiques ----------
const heart = (x, y) => `M${x} ${y + 8}C${x - 14} ${y - 2} ${x - 8} ${y - 14} ${x} ${y - 5}C${x + 8} ${y - 14} ${x + 14} ${y - 2} ${x} ${y + 8}Z`;
const star = (x, y, r) => 'M' + Array.from({ length: 10 }, (_, i) => {
  const a = Math.PI * i / 5 - Math.PI / 2, d = i % 2 ? r / 2.4 : r;
  return `${(x + d * Math.cos(a)).toFixed(1)} ${(y + d * Math.sin(a)).toFixed(1)}`;
}).join('L') + 'Z';
const flowers = pts => pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="7" fill="${['#FF8FE6', '#FFD99A', '#E7CFF5', '#BFF6FF'][i % 4]}"/><circle cx="${x}" cy="${y}" r="2.5" fill="#fff" stroke="none"/>`).join('');
const SLOTS = { tete: '🎩 Chapeaux', yeux: '👓 Lunettes', cou: '🎀 Accessoires' };
const COSMETICS = {
  bonnet: { slot: 'tete', name: 'Bonnet rose', price: 60, svg: `<path d="M56 80Q100 18 144 80Z" fill="#f9cdd9"/><rect x="52" y="72" width="96" height="14" rx="7" fill="#f2a3bb"/><circle cx="100" cy="44" r="10" fill="#fff"/>` },
  noeud: { slot: 'tete', name: 'Gros nœud', price: 50, svg: `<path d="M128 66L108 50L110 80ZM128 66L148 50L146 80Z" fill="#f2a3bb"/><circle cx="128" cy="66" r="6" fill="#f9cdd9"/>` },
  paille: { slot: 'tete', name: 'Chapeau de paille', price: 90, svg: `<ellipse cx="100" cy="72" rx="74" ry="12" fill="#f3d9a0"/><path d="M64 72Q100 10 136 72Z" fill="#f8e4b4"/><rect x="66" y="60" width="68" height="9" fill="#c4ead8"/>` },
  grenouille: { slot: 'tete', name: 'Chapeau grenouille', price: 140, svg: `<path d="M54 82Q100 14 146 82Z" fill="#b5e0a8"/><circle cx="78" cy="46" r="13" fill="#b5e0a8"/><circle cx="122" cy="46" r="13" fill="#b5e0a8"/><circle cx="78" cy="46" r="7" fill="#fff"/><circle cx="122" cy="46" r="7" fill="#fff"/><circle cx="79" cy="47" r="3.5" fill="#3b3550"/><circle cx="123" cy="47" r="3.5" fill="#3b3550"/>` },
  couronne: { slot: 'tete', name: 'Couronne', price: 300, svg: `<path d="M72 76L70 40L86 56L100 34L114 56L130 40L128 76Z" fill="#fde49a" stroke="#f3c95e" stroke-width="3" stroke-linejoin="round"/><circle cx="100" cy="64" r="5" fill="#f2a3bb"/><circle cx="84" cy="66" r="4" fill="#93d0b4"/><circle cx="116" cy="66" r="4" fill="#bba9ea"/>` },
  rondes: { slot: 'yeux', name: 'Lunettes rondes', price: 60, svg: `<g fill="#ffffff44" stroke="#5b5372" stroke-width="3"><circle cx="84" cy="104" r="12"/><circle cx="116" cy="104" r="12"/><path d="M96 104Q100 100 104 104" fill="none"/></g>` },
  soleil: { slot: 'yeux', name: 'Lunettes de soleil', price: 90, svg: `<g fill="#3b3550"><rect x="70" y="96" width="27" height="16" rx="7"/><rect x="103" y="96" width="27" height="16" rx="7"/><rect x="96" y="100" width="8" height="3"/></g><rect x="74" y="99" width="8" height="3" rx="1.5" fill="#fff8"/>` },
  coeurs: { slot: 'yeux', name: 'Lunettes cœur', price: 120, svg: `<g fill="#f2a3bbdd" stroke="#e57f9f" stroke-width="2"><path d="${heart(84, 104)}"/><path d="${heart(116, 104)}"/></g><path d="M96 102L104 102" stroke="#e57f9f" stroke-width="2"/>` },
  echarpe: { slot: 'cou', name: 'Écharpe menthe', price: 70, svg: `<path d="M46 126Q100 146 154 126L152 144Q100 164 48 144Z" fill="#c4ead8"/><rect x="116" y="140" width="17" height="42" rx="7" fill="#93d0b4"/>` },
  papillon: { slot: 'cou', name: 'Nœud papillon', price: 50, svg: `<path d="M100 138L80 127L80 149ZM100 138L120 127L120 149Z" fill="#bba9ea"/><circle cx="100" cy="138" r="5" fill="#e0d6f7"/>` },
  fleurs: { slot: 'cou', name: 'Collier de fleurs', price: 110, svg: flowers([[56, 124], [68, 132], [83, 137], [100, 139], [117, 137], [132, 132], [144, 124]]) },
  // exclusifs : pas en vente, débloqués par l'amitié ou les succès (lock = comment les obtenir)
  fleursTete: { slot: 'tete', name: 'Couronne de fleurs', lock: 'Amitié niveau 6', svg: flowers([[64, 80], [72, 67], [85, 59], [100, 56], [115, 59], [128, 67], [136, 80]]) },
  aureole: { slot: 'tete', name: 'Auréole étoilée', lock: 'Amitié niveau 9', svg: `<ellipse cx="100" cy="36" rx="34" ry="9" fill="none" stroke="#f3c95e" stroke-width="6"/><path d="${star(60, 48, 9)}" fill="#fde49a"/><path d="${star(142, 44, 7)}" fill="#fde49a"/>` },
  amitie: { slot: 'cou', name: "Écharpe de l'amitié", lock: 'Amitié niveau 3', svg: `<path d="M46 126Q100 146 154 126L152 144Q100 164 48 144Z" fill="#f9cdd9"/><path d="M100 152V160" stroke-width="2"/><path d="${heart(100, 168)}" fill="#f2a3bb"/>` },
  colEtoile: { slot: 'cou', name: 'Col étoilé', lock: 'Succès « Un mois de constance »', svg: `<path d="M50 124Q100 150 150 124L146 140Q100 166 54 140Z" fill="#7d89c9"/><path d="${star(76, 141, 6)}" fill="#fde49a"/><path d="${star(100, 148, 7)}" fill="#fde49a"/><path d="${star(124, 141, 6)}" fill="#fde49a"/>` },
  medaille: { slot: 'cou', name: 'Médaille de quête', lock: 'Succès « Quêteur »', svg: `<path d="M76 124L90 124L106 158L96 163Z" fill="#FF4FD8"/><path d="M124 124L110 124L94 158L104 163Z" fill="#4FE3FF"/><circle cx="100" cy="170" r="15" fill="#FFC46B"/><path d="${star(100, 170, 9)}" fill="#FFD99A"/>` },
  arcEnCiel: { slot: 'yeux', name: 'Lunettes arc-en-ciel', lock: 'Succès « Collection complète »', svg: `<g fill="#ffffff33" stroke-width="4"><circle cx="84" cy="104" r="12" stroke="#f2a3bb"/><circle cx="116" cy="104" r="12" stroke="#93d0b4"/></g><path d="M96 104Q100 99 104 104" stroke="#bba9ea" stroke-width="3" fill="none"/>` },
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
    belly: tummy('#fdf8fc'),
    face: '<ellipse cx="100" cy="114" rx="5" ry="3.5" fill="#f2a3bb" stroke="#2D1A62" stroke-width="2"/><path d="M100 117Q96 123 91 120M100 117Q104 123 109 120" stroke="#2D1A62" stroke-width="2" fill="none" stroke-linecap="round"/>' },
  renard: { name: 'Renard', dflt: 'Caramel', price: 200, rarity: 'commun',
    story: ['Caramel connaît tous les raccourcis de la forêt, mais aucun pour les devoirs.', 'Petit, il voulait tout réussir sans effort… et ça n\'a jamais marché.', "Aujourd'hui, il préfère réviser avec toi, un petit pas à la fois."], body: '#f7c19c', feet: '#8a6a7e',
    back: '<path d="M140 198Q198 198 188 138Q178 108 160 138Q160 178 140 188Z" fill="#f7c19c"/><path d="M188 138Q178 108 165 128Q174 138 188 138Z" fill="#fff6ec" stroke-width="2.5"/>',
    ears: '<path d="M52 96L52 34L96 64ZM148 96L148 34L104 64Z" fill="#f7c19c"/><path d="M52 54L52 34L69 46ZM148 54L148 34L131 46Z" fill="#8a6a7e" stroke-width="2.5"/>',
    belly: tummy('#fff6ec'),
    face: cells(13, 17, ['.wxxw.', 'wwwwww', '.wwww.'], { w: '#fff6ec', x: LINE }) },
  hamster: { name: 'Hamster', dflt: 'Noisette', rarity: 'rare', body: '#f3c58f', feet: '#f9c9a0',
    story: ['Noisette range ses graines par ordre alphabétique dans ses joues.', "Elle a déjà couru l'équivalent de trois tours du monde dans sa roue.", 'Son secret, dit-elle : un petit tour de roue chaque jour.'],
    ears: '<circle cx="62" cy="70" r="16" fill="#f3c58f"/><circle cx="138" cy="70" r="16" fill="#f3c58f"/><circle cx="62" cy="70" r="8" fill="#f9cdd9" stroke-width="2"/><circle cx="138" cy="70" r="8" fill="#f9cdd9" stroke-width="2"/>',
    belly: tummy('#fff4e4'),
    face: '<ellipse cx="68" cy="124" rx="13" ry="10" fill="#fff4e4"/><ellipse cx="132" cy="124" rx="13" ry="10" fill="#fff4e4"/><ellipse cx="100" cy="114" rx="5" ry="3.5" fill="#f2a3bb" stroke="#2D1A62" stroke-width="2"/><path d="M100 117Q96 123 91 120M100 117Q104 123 109 120" stroke="#2D1A62" stroke-width="2" fill="none" stroke-linecap="round"/>' },
  ours: { name: 'Ourson', dflt: 'Cannelle', rarity: 'rare', body: '#c9a07a', feet: '#b88a64',
    story: ['Cannelle hiberne tout l\'hiver, mais garde toujours un livre près de son oreiller.', 'Il prépare le meilleur chocolat chaud de la forêt, idéal pour les soirs de révision.', "Pour lui, une bonne pause vaut autant qu'une heure de travail."],
    ears: '<circle cx="64" cy="66" r="17" fill="#c9a07a"/><circle cx="136" cy="66" r="17" fill="#c9a07a"/><circle cx="64" cy="66" r="8" fill="#ecd3b8" stroke-width="2"/><circle cx="136" cy="66" r="8" fill="#ecd3b8" stroke-width="2"/>',
    belly: tummy('#ecd3b8'),
    face: '<ellipse cx="100" cy="121" rx="17" ry="12" fill="#ecd3b8" stroke="#2D1A62" stroke-width="2.5"/><ellipse cx="100" cy="115" rx="6" ry="4" fill="#2D1A62"/><path d="M100 119V124M94 126Q100 130 106 126" stroke="#2D1A62" stroke-width="2" fill="none" stroke-linecap="round"/>' },
  rainette: { name: 'Rainette', dflt: 'Pistache', rarity: 'rare', body: '#a8d89a', feet: '#a8d89a',
    story: ['Pistache vit sur un nénuphar et compte les gouttes de pluie pour s\'entraîner au calcul.', 'Elle chante une petite chanson chaque fois qu\'elle apprend quelque chose.', "Son rêve : sauter d'un nénuphar à l'autre jusqu'à la lune."],
    ears: '<circle cx="72" cy="64" r="18" fill="#a8d89a"/><circle cx="128" cy="64" r="18" fill="#a8d89a"/>',
    belly: tummy('#eaf6d8') + '<circle cx="62" cy="88" r="4" fill="#8cc27c" stroke="none"/><circle cx="140" cy="94" r="5" fill="#8cc27c" stroke="none"/>',
    face: '<path d="M80 118Q100 134 120 118" stroke="#2D1A62" stroke-width="3" fill="none" stroke-linecap="round"/>' },
  panda: { name: 'Panda', dflt: 'Bambou', rarity: 'rare', body: '#fbfaf7', feet: '#8E5BB5', // pieds plus clairs que le contour, sinon on ne les voit pas
    story: ['Bambou mâche lentement : il dit que ça l\'aide à réfléchir.', "Il a appris la calligraphie avec une tige de bambou trempée dans l'encre.", 'Il trouve que tu avances à ton rythme, et que c\'est le meilleur.'],
    ears: '<circle cx="62" cy="68" r="16" fill="#2D1A62"/><circle cx="138" cy="68" r="16" fill="#2D1A62"/>',
    belly: '<ellipse cx="84" cy="105" rx="11" ry="13" transform="rotate(20 84 105)" fill="#2D1A62" stroke="none"/><ellipse cx="116" cy="105" rx="11" ry="13" transform="rotate(-20 116 105)" fill="#2D1A62" stroke="none"/>',
    face: '<circle cx="85.5" cy="102.5" r="1.8" fill="#fff"/><circle cx="117.5" cy="102.5" r="1.8" fill="#fff"/><ellipse cx="100" cy="117" rx="5" ry="3.5" fill="#2D1A62"/><path d="M100 120Q96 126 91 123M100 120Q104 126 109 123" stroke="#2D1A62" stroke-width="2" fill="none" stroke-linecap="round"/>' },
  axolotl: { name: 'Axolotl', dflt: 'Corail', rarity: 'epique', body: '#f7bfd6', feet: '#f7bfd6',
    story: ["Corail vient d'un lac caché où l'eau brille comme du verre.", 'Elle peut faire repousser ses nageoires, mais elle préfère faire pousser des idées.', 'Elle sourit tout le temps, même quand les exercices sont difficiles.'],
    back: '<path d="M140 192Q186 202 192 168Q172 178 150 174Z" fill="#f7bfd6"/>',
    // trois branches fines de chaque côté, bien séparées
    ears: '<path d="M60 80L28 52M52 102L14 98M60 124L28 150M140 80L172 52M148 102L186 98M140 124L172 150" fill="none" stroke="#f08fb4" stroke-width="8" stroke-linecap="square"/>',
    belly: tummy('#fde3ee'),
    face: smile() },
  koala: { name: 'Koala', dflt: 'Eucalyptus', rarity: 'epique', body: '#b9bfcc', feet: '#a3a9b8',
    story: ['Eucalyptus dort vingt heures par jour, mais les quatre autres sont très productives.', "Il a lu tous les livres de la bibliothèque de son arbre, deux fois.", 'Il dit que se reposer fait partie du travail, et il a bien raison.'],
    ears: '<circle cx="54" cy="76" r="24" fill="#b9bfcc"/><circle cx="146" cy="76" r="24" fill="#b9bfcc"/><circle cx="54" cy="78" r="13" fill="#f3e6ef" stroke-width="2"/><circle cx="146" cy="78" r="13" fill="#f3e6ef" stroke-width="2"/>',
    belly: tummy('#eceef3'),
    face: '<ellipse cx="100" cy="118" rx="9" ry="12" fill="#5b5372" stroke="#2D1A62" stroke-width="2"/><path d="M92 135Q100 139 108 135" stroke="#2D1A62" stroke-width="2" fill="none" stroke-linecap="round"/>' },
  hibou: { name: 'Hibou', dflt: 'Sage', rarity: 'epique', egg: false, body: '#b99a7e', feet: '#f3c95e',
    story: ["Sage n'apparaît qu'aux élèves qui reviennent jour après jour.", 'Il a veillé sur des générations d\'élèves pendant leurs soirées de révision.', 'Son conseil le plus précieux : « Dors bien la veille de l\'examen. »'],
    ears: '<path d="M58 90L54 44L86 66ZM142 90L146 44L114 66Z" fill="#b99a7e"/>',
    belly: tummy('#f3e4cf') + '<circle cx="84" cy="104" r="15" fill="#fffaf0" stroke-width="2.5"/><circle cx="116" cy="104" r="15" fill="#fffaf0" stroke-width="2.5"/><path d="M86 158l6 6 6-6M102 158l6 6 6-6M94 174l6 6 6-6" fill="none" stroke="#c9ab8c" stroke-width="2.5"/>',
    face: '<path d="M94 116L106 116L100 128Z" fill="#f3c95e" stroke="#2D1A62" stroke-width="2.5" stroke-linejoin="round"/>' },
  dragonnet: { name: 'Dragonnet', dflt: 'Braise', rarity: 'legendaire', body: '#a8dcc0', feet: '#8cc9a8',
    story: ["Braise est née d'un œuf tombé d'une étoile filante.", 'Ses flammes sont tièdes et sentent la cannelle, parfaites pour réchauffer le thé.', 'On raconte qu\'elle ne choisit que les élèves au cœur patient.'],
    back: '<path d="M52 110Q8 80 14 130Q30 120 44 138Z" fill="#d9ccf5"/><path d="M148 110Q192 80 186 130Q170 120 156 138Z" fill="#d9ccf5"/><path d="M140 196Q192 204 192 168L180 176L176 164L166 178Q160 190 140 186Z" fill="#a8dcc0"/>',
    ears: '<path d="M76 66L70 34L90 60ZM124 66L130 34L110 60Z" fill="#fdeaa9"/>',
    belly: '<ellipse cx="100" cy="174" rx="36" ry="32" fill="#fdeaa9"/><path d="M72 158H128M66 172H134M72 186H128" stroke="#f3d47e" stroke-width="2.5"/>', // plus bas : les canines se voient sur le vert
    face: cells(13, 17, ['.n..n.', 'x....x', '.xxxx.', '.w..w.'], { n: '#6FAE8C', x: LINE, w: '#FFF7FE' }) }, // narines, sourire, deux canines
  souris: { name: 'Souris', dflt: 'Gruyère', rarity: 'commun', body: '#d6cfe0', feet: '#f9c9a0',
    story: ['Gruyère habite derrière les étagères de la bibliothèque municipale.', 'La nuit, elle lit les livres que personne n\'emprunte, pour qu\'ils ne se sentent pas seuls.', 'Elle dit que les petits efforts, comme les petites souris, vont très loin.'],
    back: '<path d="M150 192Q198 198 186 158" fill="none" stroke-width="4"/>',
    ears: '<circle cx="56" cy="64" r="25" fill="#d6cfe0"/><circle cx="144" cy="64" r="25" fill="#d6cfe0"/><circle cx="56" cy="64" r="13" fill="#F4B5E8" stroke-width="2"/><circle cx="144" cy="64" r="13" fill="#F4B5E8" stroke-width="2"/>',
    belly: tummy('#f6f1fa'),
    face: cells(14, 17, ['.pp.'], { p: '#FF4FD8' }) + smile(18) },
  mouton: { name: 'Mouton', dflt: 'Nuage', rarity: 'peuCommun', body: '#fbf7ff', feet: '#5b5372',
    story: ['Nuage compte les étudiants pour s\'endormir, au lieu de l\'inverse.', 'Sa laine est si douce qu\'on en fait des coussins pour les longues soirées de révision.', 'Il croit que tout s\'apprend en douceur, une boucle après l\'autre.'],
    ears: '<ellipse cx="42" cy="98" rx="20" ry="9" transform="rotate(-20 42 98)" fill="#5b5372"/><ellipse cx="158" cy="98" rx="20" ry="9" transform="rotate(20 158 98)" fill="#5b5372"/>',
    hair: '<g fill="#fbf7ff"><circle cx="84" cy="62" r="11"/><circle cx="100" cy="55" r="12"/><circle cx="116" cy="62" r="11"/></g>',
    belly: '<ellipse cx="100" cy="112" rx="32" ry="26" fill="#E7CFF5"/>' + tummy('#fffdfd'),
    face: '<path d="M94 116Q100 122 106 116" stroke="#2D1A62" stroke-width="2.5" fill="none" stroke-linecap="round"/>' },
  cochon: { name: 'Cochon', dflt: 'Rosette', rarity: 'peuCommun', body: '#FFCCE0', feet: '#FF9EC4',
    story: ['Rosette adore se rouler dans… les fiches de révision bien rangées.', 'Elle a une tirelire en forme d\'humain, pour changer.', 'Son astuce : récompenser chaque chapitre fini par une petite fraise.'],
    back: '<path d="M158 182q18 -2 14 -14q-4 -9 -11 -3q-5 6 6 9" fill="none" stroke-width="3"/>',
    ears: '<path d="M56 86L56 44L92 66ZM144 86L144 44L108 66Z" fill="#FFCCE0"/><path d="M62 76L62 54L82 66ZM138 76L138 54L118 66Z" fill="#FF9EC4" stroke-width="2"/>',
    belly: tummy('#FFE6F0'),
    // groin : un rectangle arrondi plus foncé, deux narines verticales
    face: cells(13, 17, ['.gggg.', 'gnggng', 'gnggng', '.gggg.'], { g: '#FF9EC4', n: '#B84A86' }) },
  poussin: { name: 'Poussin', dflt: 'Citron', rarity: 'peuCommun', body: '#FFD99A', feet: '#FFC46B',
    story: ['Citron est sorti de sa coquille un lundi matin, déjà prêt à apprendre.', 'Il pépie l\'alphabet à l\'envers pour impressionner ses amis.', 'Il trouve que chaque jour est une petite éclosion.'],
    hair: '<path d="M100 58Q92 40 99 34Q103 46 108 38Q112 52 100 58Z" fill="#FFD99A"/>',
    belly: tummy('#fff3d6'),
    face: cells(14, 17, ['bbbb', '.dd.'], { b: '#FFA347', d: '#F07F2E' }) },
  chien: { name: 'Chien', dflt: 'Biscuit', rarity: 'peuCommun', body: '#e8c39e', feet: '#e8c39e',
    story: ['Biscuit rapporte les stylos que tu fais tomber sous le bureau.', 'Il a suivi un cours d\'obéissance et a fini premier de sa promo.', 'Pour lui, réviser c\'est comme une balade : on y va tous les jours.'],
    back: '<path d="M150 186Q184 178 180 148" fill="none" stroke-width="5"/>',
    belly: '<ellipse cx="100" cy="172" rx="34" ry="32" fill="#fbeedd"/>', // plus bas que les autres : l'os doit se détacher sur le pelage
    // oreilles tombantes devant la tête (dessinées après le corps), un os dans la gueule
    face: '<path d="M80 62Q50 50 30 72Q14 96 22 128Q36 132 44 114Q54 86 80 62Z" fill="#a87a5a"/><path d="M120 62Q150 50 170 72Q186 96 178 128Q164 132 156 114Q146 86 120 62Z" fill="#a87a5a"/>'
      + cells(12, 17, ['...xx...', '........', 'oo....oo', '.oooooo.', 'oo....oo'], { x: LINE, o: '#FFF7FE' }) },
  abeille: { name: 'Abeille', dflt: 'Miel', rarity: 'peuCommun', body: '#FFD99A', feet: '#4B1A72',
    story: ['Miel butine les fleurs du jardin et les idées de tes cahiers.', 'Elle connaît une danse pour dire où trouver les meilleures formules.', 'Sa devise : travailler ensemble, c\'est plus sucré.'],
    back: '<ellipse cx="50" cy="104" rx="17" ry="11" transform="rotate(-30 50 104)" fill="#D9F7FF"/><ellipse cx="150" cy="104" rx="17" ry="11" transform="rotate(30 150 104)" fill="#D9F7FF"/>',
    ears: '<path d="M86 60Q78 36 66 34M114 60Q122 36 134 34" fill="none" stroke-width="3"/><circle cx="66" cy="34" r="6" fill="#2D1A62"/><circle cx="134" cy="34" r="6" fill="#2D1A62"/>',
    belly: '<path d="M48 151H152V162H48ZM54 176H146V187H54Z" fill="#2D1A62" stroke="none"/>', // rayures droites, à l'intérieur du corps
    face: smile() },
  loutre: { name: 'Loutre', dflt: 'Galet', rarity: 'epique', body: '#b08a6e', feet: '#8e6a52',
    story: ['Galet garde toujours son caillou préféré dans sa poche de fourrure.', 'Il fait la planche sur la rivière en relisant ses notes.', 'Il te tient la main quand les révisions font des vagues.'],
    back: '<path d="M146 190Q192 196 190 168Q170 184 148 178Z" fill="#b08a6e"/>',
    ears: '<circle cx="64" cy="70" r="10" fill="#b08a6e"/><circle cx="136" cy="70" r="10" fill="#b08a6e"/>',
    belly: tummy('#f2e1cc'),
    face: '<ellipse cx="100" cy="121" rx="18" ry="12" fill="#f2e1cc" stroke="#2D1A62" stroke-width="2.5"/><ellipse cx="100" cy="116" rx="6" ry="4" fill="#2D1A62"/><path d="M66 118L80 120M66 126L80 124M134 118L120 120M134 126L120 124" stroke="#2D1A62" stroke-width="2" fill="none" stroke-linecap="round"/>' },
  raton: { name: 'Raton laveur', dflt: 'Filou', rarity: 'epique', body: '#a9a3b8', feet: '#5b5372',
    story: ['Filou lave soigneusement chaque idée avant de la ranger dans sa tête.', 'Son masque n\'est pas pour se cacher : c\'est pour réviser incognito.', 'Il ne vole qu\'une chose : les minutes perdues, pour te les rendre.'],
    back: '<path d="M142 192Q194 200 190 156L176 162Q178 184 146 180Z" fill="#a9a3b8"/><path d="M178 166L190 164M176 180L190 182" stroke-width="5"/>',
    ears: '<path d="M54 92L58 46L92 66ZM146 92L142 46L108 66Z" fill="#a9a3b8"/><path d="M62 80L64 58L80 68ZM138 80L136 58L120 68Z" fill="#5b5372" stroke-width="2"/>',
    belly: tummy('#ecebf1') + '<path d="M62 102Q84 86 100 100Q116 86 138 102Q130 116 116 113Q100 106 84 113Q70 116 62 102Z" fill="#4B1A72" stroke="none"/>',
    face: '<circle cx="85.5" cy="102.5" r="1.8" fill="#fff"/><circle cx="117.5" cy="102.5" r="1.8" fill="#fff"/><ellipse cx="100" cy="120" rx="5" ry="3.5" fill="#2D1A62"/><path d="M100 123Q96 129 91 126M100 123Q104 129 109 126" stroke="#2D1A62" stroke-width="2" fill="none" stroke-linecap="round"/>' },
  licorne: { name: 'Licorne', dflt: 'Opaline', rarity: 'legendaire', body: '#FFFAFF', feet: '#BFF6FF',
    story: ['Opaline est née au bout d\'un arc-en-ciel, entre deux nuages de craie.', 'Sa corne s\'allume doucement quand quelqu\'un comprend enfin un exercice.', 'Elle n\'apparaît qu\'à ceux qui croient en leurs rêves… et en leurs fiches.'],
    ears: '<circle cx="64" cy="66" r="15" fill="#FFFAFF"/><circle cx="136" cy="66" r="15" fill="#FFFAFF"/><circle cx="64" cy="66" r="7" fill="#F4B5E8" stroke-width="2"/><circle cx="136" cy="66" r="7" fill="#F4B5E8" stroke-width="2"/>',
    // corne cyan rayée et mèche arc-en-ciel sur le front
    hair: cells(14, 2, ['.bb.', '.lb.', 'blbb', 'bbbl', 'blbb', 'bbbl'], { b: '#4FE3FF', l: '#D9F7FF' })
      + cells(13, 8, ['....rroo.', '..rrooyyg', '.rrooyyggb', '....yyggbb', '......bbvv'], { r: '#FF6FA8', o: '#FFA94D', y: '#FFE27A', g: '#8EE08A', b: '#4FE3FF', v: '#B98CFF' }),
    belly: tummy('#ffffff'),
    face: smile() },
  phenix: { name: 'Phénix', dflt: 'Étincelle', rarity: 'legendaire', body: '#FF9A3C', feet: '#FFC46B',
    story: ['Étincelle renaît de ses cendres, et toi de tes mauvaises notes.', 'Ses plumes réchauffent la chambre les soirs d\'hiver.', 'Il sait qu\'un échec n\'est qu\'un nouveau départ, plus fort.'],
    // ailes levées en V et flammes à ses pieds
    back: '<path d="M56 128Q22 112 6 20Q26 42 42 46Q36 66 52 76Q46 94 62 100Z" fill="#F2553A"/><path d="M144 128Q178 112 194 20Q174 42 158 46Q164 66 148 76Q154 94 138 100Z" fill="#F2553A"/>'
      + '<path d="M54 120Q30 104 20 50Q34 70 46 92Z" fill="#FFC46B" stroke="none"/><path d="M146 120Q170 104 180 50Q166 70 154 92Z" fill="#FFC46B" stroke="none"/>'
      + '<path d="M50 214Q14 206 20 166Q30 182 38 178Q32 156 44 144Q50 172 60 186Z" fill="#F2553A"/><path d="M150 214Q186 206 180 166Q170 182 162 178Q168 156 156 144Q150 172 140 186Z" fill="#F2553A"/>'
      + '<path d="M46 210Q26 202 30 182Q40 194 50 190Z" fill="#FFC46B" stroke="none"/><path d="M154 210Q174 202 170 182Q160 194 150 190Z" fill="#FFC46B" stroke="none"/>',
    hair: '<path d="M88 60Q80 40 88 28Q94 44 100 18Q106 44 112 28Q120 40 112 60Z" fill="#F2553A"/><path d="M94 58Q92 46 100 36Q108 46 106 58Z" fill="#FFC46B" stroke="none"/>',
    belly: tummy('#FFD99A'),
    face: cells(14, 17, ['bbbb', '.dd.'], { b: '#FFE9A0', d: '#FFC46B' }) },
  kitsune: { name: 'Kitsune', dflt: 'Lumen', rarity: 'mythique', body: '#FBE9FF', feet: '#BFF6FF',
    story: ['Lumen est un esprit-renard qui veille sur les lanternes des bibliothèques.', 'Chaque queue représente cent ans de sagesse… et elle en a déjà quatre.', 'Elle te prête un peu de sa lumière quand tes yeux fatiguent.'],
    back: [0, 1].map(m => `<g${m ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}><g fill="#FBE9FF"><path d="M140 196Q200 196 194 140Q184 120 168 144Q166 180 140 186Z"/><path d="M140 196Q206 176 182 120Q168 104 160 132Q170 170 140 186Z" transform="rotate(-24 150 190)"/></g><path d="M194 140Q184 120 172 136Q182 142 194 140Z" fill="#4FE3FF" stroke-width="2.5"/></g>`).join(''), // deux queues de chaque côté
    ears: '<path d="M52 96L52 32L96 64ZM148 96L148 32L104 64Z" fill="#FBE9FF"/><path d="M58 80L58 46L80 62ZM142 80L142 46L120 62Z" fill="#8FF0FF" stroke-width="2"/>',
    belly: tummy('#ffffff'),
    face: '<path d="M74 92L66 86M126 92L134 86" stroke="#FF4FD8" stroke-width="3" stroke-linecap="round"/>'
      + cells(13, 17, ['..pp..', 'x.xx.x', '.x..x.'], { p: '#FF4FD8', x: LINE }) }, // museau de chat en « w »
  nebuleuse: { name: 'Chat cosmique', dflt: 'Nébuleuse', rarity: 'mythique', body: '#4B1A72', feet: '#7A2380',
    story: ['Nébuleuse est tombée d\'une étoile filante, un soir de grande révision.', 'Elle ronronne à la fréquence exacte de la concentration.', 'Dans sa fourrure, on peut voir toutes les constellations que tu as apprises.'],
    back: '<path d="M140 190Q190 194 184 146Q182 130 170 134Q174 172 138 176Z" fill="#4B1A72"/>',
    ears: '<path d="M52 96L56 40L96 64ZM148 96L144 40L104 64Z" fill="#4B1A72"/><path d="M62 84L63 56L84 68ZM138 84L137 56L116 68Z" fill="#FF4FD8"/>',
    belly: tummy('#7A2380') + `<path d="${star(82, 158, 6)}" fill="#FFD99A" stroke="none"/><path d="${star(116, 176, 5)}" fill="#FFD99A" stroke="none"/><circle cx="104" cy="148" r="2" fill="#BFF6FF" stroke="none"/><circle cx="88" cy="186" r="2" fill="#BFF6FF" stroke="none"/>`,
    face: '<circle cx="84" cy="104" r="7" fill="#4FE3FF"/><circle cx="116" cy="104" r="7" fill="#4FE3FF"/><path d="M96 113H104L100 118Z" fill="#FF8FE6"/><path d="M100 118Q96 124 91 121M100 118Q104 124 109 121M56 111L74 114M56 121L74 118M144 111L126 114M144 121L126 118" stroke="#D9BDEE" stroke-width="2" fill="none" stroke-linecap="round"/>' },
  sylve: { name: 'Esprit du jardin', dflt: 'Sylve', rarity: 'mythique', body: '#BFF6FF', feet: '#8FF0FF',
    story: ['Sylve est née dans un pot de fleurs oublié sur le rebord de ta fenêtre.', 'Chaque minute de révision fait grandir le petit champignon sur sa tête.', 'Le jour où tu réussiras ton examen, elle fleurira en entier.'],
    back: '<circle cx="30" cy="84" r="7" fill="#FFD99A"/><circle cx="172" cy="66" r="5" fill="#FFD99A"/><circle cx="182" cy="110" r="4" fill="#FFD99A"/>',
    hair: cells(12, 3, ['..mmmm..', '.mmwmmmm', 'mmmmmmwm', 'mwmmmmmm', '...ss...', '...ss...'], { m: '#FF4FD8', w: '#FFF7FE', s: '#FFF7FE' }), // petit champignon
    belly: tummy('#eafcff') + flowers([[100, 166]]),
    face: '<path d="M90 118Q100 126 110 118" stroke="#2D1A62" stroke-width="3" fill="none" stroke-linecap="round"/>' },
  // compagnons d'événement (month : adoptables seulement pendant l'événement de ce mois) et de série (escargot, 60 jours)
  luciole: { name: 'Luciole', dflt: 'Lueur', rarity: 'peuCommun', egg: false, month: 7, price: 300, body: '#C9A6E4', feet: '#8E5BB5',
    story: ["Lueur s'est perdue un soir d'été en suivant la lumière d'une lampe de bureau.", 'Sa lanterne brille plus fort quand quelqu\'un apprend quelque chose de nouveau.', 'Elle dit que chaque heure de révision allume une étoile de plus dans le ciel.'],
    back: '<ellipse cx="50" cy="118" rx="32" ry="18" transform="rotate(-30 50 118)" fill="#D9F7FF"/><ellipse cx="150" cy="118" rx="32" ry="18" transform="rotate(30 150 118)" fill="#D9F7FF"/><circle cx="160" cy="188" r="18" fill="#FFD99A"/><circle cx="160" cy="188" r="9" fill="#FFF7FE"/>',
    ears: '<path d="M86 64Q78 38 64 30M114 64Q122 38 136 30" stroke="#2D1A62" stroke-width="5" fill="none"/><circle cx="64" cy="30" r="8" fill="#FFC46B"/><circle cx="136" cy="30" r="8" fill="#FFC46B"/>',
    belly: tummy('#F2E8FF'),
    face: '<path d="M93 117Q100 124 107 117" stroke="#2D1A62" stroke-width="3" fill="none" stroke-linecap="round"/>' },
  chauveSouris: { name: 'Chauve-souris', dflt: 'Minuit', rarity: 'rare', egg: false, month: 10, price: 400, body: '#8E5BB5', feet: '#74449B',
    story: ['Minuit dort la tête en bas dans le clocher, juste au-dessus de la salle d\'étude.', 'Elle révise la nuit et connaît tous les cours par cœur… à l\'envers.', 'Elle t\'a choisi parce que tu travailles même quand il fait nuit dehors.'],
    back: '<path d="M56 112Q4 76 10 142Q22 128 30 142Q38 128 50 144Z" fill="#74449B"/><path d="M144 112Q196 76 190 142Q178 128 170 142Q162 128 150 144Z" fill="#74449B"/>',
    ears: '<path d="M56 92L48 28L92 62ZM144 92L152 28L108 62Z" fill="#8E5BB5"/><path d="M60 78L56 44L80 62ZM140 78L144 44L120 62Z" fill="#F4B5E8" stroke-width="2"/>',
    belly: tummy('#C9A6E4'),
    face: '<ellipse cx="100" cy="113" rx="5" ry="3.5" fill="#FF8FE6" stroke="#2D1A62" stroke-width="2"/><path d="M90 120L95 131L100 120ZM100 120L105 131L110 120Z" fill="#FFF7FE" stroke="#2D1A62" stroke-width="2"/>' },
  renardNeige: { name: 'Renard des neiges', dflt: 'Flocon', rarity: 'rare', egg: false, month: 12, price: 400, body: '#EEF3FF',
    story: ['Flocon est né pendant la plus grande tempête de neige de l\'hiver.', 'Il laisse des traces de pattes partout, même sur tes fiches de révision.', 'Il ne vient qu\'en décembre, quand les premiers flocons tombent.'],
    back: '<path d="M140 198Q198 198 188 138Q178 108 160 138Q160 178 140 188Z" fill="#EEF3FF"/><path d="M188 138Q178 108 165 128Q174 138 188 138Z" fill="#BFF6FF" stroke-width="2.5"/>',
    ears: '<path d="M52 96L52 34L96 64ZM148 96L148 34L104 64Z" fill="#EEF3FF"/><path d="M52 54L52 34L69 46ZM148 54L148 34L131 46Z" fill="#BFF6FF" stroke-width="2.5"/>',
    belly: tummy('#FFFFFF'),
    face: cells(13, 17, ['.wxxw.', 'wwwwww', '.wwww.'], { w: '#FFFFFF', x: LINE }) },
  escargot: { name: 'Escargot', dflt: 'Patience', rarity: 'legendaire', egg: false, body: '#B8F5E0', feet: '#4FE3B0',
    story: ["Patience n'a jamais été le plus rapide, mais il n'a jamais abandonné.", 'Sur sa coquille, chaque tour de spirale est une semaine de révision.', 'Il ne rejoint que les élèves qui reviennent 60 jours de suite : lentement, mais sûrement.'],
    back: '<circle cx="158" cy="134" r="46" fill="#FFB8EE"/><path d="M158 134m-6 0a6 6 0 1 1 12 0a14 14 0 1 1-26 0a22 22 0 1 1 42 2a30 30 0 1 1-58-2" fill="none" stroke="#FF4FD8" stroke-width="5"/>',
    ears: '<path d="M84 66L72 28M116 66L128 28" stroke="#B8F5E0" stroke-width="10" stroke-linecap="round"/><circle cx="72" cy="26" r="9" fill="#B8F5E0"/><circle cx="128" cy="26" r="9" fill="#B8F5E0"/>',
    belly: tummy('#E6FFF6'),
    face: '<path d="M93 117Q100 124 107 117" stroke="#2D1A62" stroke-width="3" fill="none" stroke-linecap="round"/>' },
  herisson: { name: 'Hérisson', dflt: 'Noisette', rarity: 'peuCommun', egg: false, month: 11, price: 300, body: '#FFE3D3', feet: '#E8943A',
    story: ['Noisette ramasse les feuilles mortes pour en faire des marque-pages.', "Quand un examen approche, ses piquants se dressent… mais il reste calme pour toi.", "Il ne sort qu'en novembre, quand il fait assez frais pour réviser bien au chaud."],
    back: '<path d="M36 150L24 128L40 118L28 96L48 88L42 64L66 64L70 40L90 52L100 28L110 52L130 40L134 64L158 64L152 88L172 96L160 118L176 128L164 150Z" fill="#8E5BB5"/>',
    ears: '<circle cx="64" cy="72" r="11" fill="#FFE3D3"/><circle cx="136" cy="72" r="11" fill="#FFE3D3"/>',
    belly: tummy('#FFF7FE'),
    face: '<ellipse cx="100" cy="114" rx="6" ry="4.5" fill="#2D1A62"/>' },
  meduse: { name: 'Méduse', dflt: 'Opale', rarity: 'epique', egg: false, month: 8, price: 500, body: '#FFB8EE', feet: '#FF8FE6',
    story: ["Opale vient des abysses, là où la seule lumière est celle qu'on fabrique soi-même.", 'Elle brille un peu plus à chaque pomodoro terminé.', "Elle ne remonte à la surface qu'en août, pour voir le soleil et réviser avec toi."],
    back: '<path d="M56 140Q18 160 32 202M70 168Q48 192 62 216M130 168Q152 192 138 216M144 140Q182 160 168 202" stroke="#FF4FD8" stroke-width="10" fill="none" stroke-linecap="round"/>',
    ears: '<path d="M40 100Q100 -10 160 100Z" fill="#FF8FE6"/><circle cx="78" cy="56" r="7" fill="#FFF7FE"/><circle cx="118" cy="48" r="5" fill="#FFF7FE"/><circle cx="132" cy="70" r="6" fill="#FFF7FE"/>',
    belly: tummy('#FBE9FF'),
    face: '<path d="M93 117Q100 124 107 117" stroke="#2D1A62" stroke-width="3" fill="none" stroke-linecap="round"/>' },
  phoque: { name: 'Phoque', dflt: 'Givre', rarity: 'peuCommun', egg: false, month: 1, price: 300, body: '#DCE3F2', feet: '#B9B4D0',
    story: ["Givre a grandi sur la banquise, là où les nuits d'hiver durent presque toute la journée.", "Il glisse sur le ventre jusqu'à son coin de lecture préféré, un igloo rempli de livres.", "Il ne nage jusqu'à toi qu'en janvier, pour commencer l'année en révisant ensemble."],
    back: '<path d="M146 192Q178 214 194 190Q180 188 174 174Q166 190 146 184Z" fill="#B9B4D0"/>',
    belly: tummy('#FBFCFF'),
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
    belly: '<ellipse cx="100" cy="168" rx="44" ry="38" fill="#FFF7FE"/>' + cells(15, 12, ['xx'], { x: '#FF6F91' }),
    face: cells(13, 17, ['..xx..', '.rrrr.', '..rr..'], { x: LINE, r: '#FF6F91' }) }, // petit bec, gorge rousse
  faon: { name: 'Faon', dflt: 'Mousse', rarity: 'rare', egg: false, month: 4, price: 400, body: '#E3A77E', feet: '#8a6a7e',
    story: ['Mousse est né au fond des bois, un matin couvert de rosée.', "Ses taches blanches s'effacent un peu chaque fois qu'il apprend quelque chose : il grandit avec toi.", "Il ne sort de la forêt qu'en avril, quand les premières fleurs annoncent le printemps."],
    ears: '<ellipse cx="40" cy="80" rx="28" ry="12" transform="rotate(25 40 80)" fill="#E3A77E"/><ellipse cx="160" cy="80" rx="28" ry="12" transform="rotate(-25 160 80)" fill="#E3A77E"/><ellipse cx="40" cy="80" rx="16" ry="5" transform="rotate(25 40 80)" fill="#F4B5E8" stroke-width="2"/><ellipse cx="160" cy="80" rx="16" ry="5" transform="rotate(-25 160 80)" fill="#F4B5E8" stroke-width="2"/>',
    belly: tummy('#FBEEDD') + cells(8, 21, ['w..............w', '................', '.w............w.', '................', 'w..............w'], { w: '#FFF7FE' }), // taches sur les flancs
    face: '<ellipse cx="100" cy="120" rx="15" ry="11" fill="#FBEEDD"/><ellipse cx="100" cy="115" rx="6" ry="4" fill="#2D1A62"/><path d="M100 119V124M94 126Q100 130 106 126" stroke="#2D1A62" stroke-width="2" fill="none" stroke-linecap="round"/>' },
  coccinelle: { name: 'Coccinelle', dflt: 'Grenadine', rarity: 'peuCommun', egg: false, month: 5, price: 300, body: '#35206F', feet: '#7A2380',
    story: ["Grenadine s'est posée un jour sur ta trousse, et elle n'en est jamais repartie.", 'Elle compte les points sur son dos pour réviser ses tables de multiplication.', "On dit qu'elle porte bonheur : elle ne vient qu'en mai, juste avant les examens."],
    ears: '<path d="M86 62Q80 40 68 34M114 62Q120 40 132 34" fill="none" stroke-width="4"/><circle cx="68" cy="32" r="7" fill="#FF5A7A"/><circle cx="132" cy="32" r="7" fill="#FF5A7A"/>',
    // tête sombre (les yeux deviennent clairs, comme le panda), élytres rouges à points
    belly: '<ellipse cx="100" cy="166" rx="54" ry="40" fill="#FF5A7A"/><path d="M100 128V206" stroke="#2D1A62" stroke-width="5"/><g fill="#2D1A62"><circle cx="74" cy="152" r="9"/><circle cx="126" cy="152" r="9"/><circle cx="72" cy="180" r="8"/><circle cx="128" cy="180" r="8"/><circle cx="88" cy="198" r="6"/><circle cx="112" cy="198" r="6"/></g>',
    face: smile(18).replace(/#2D1A62/g, '#FF8FE6') },
  crabe: { name: 'Crabe', dflt: 'Sable', rarity: 'rare', egg: false, month: 6, price: 400, body: '#FF8F70', feet: '#E86A55',
    story: ["Sable vit dans une flaque au pied d'un phare, entre deux coquillages.", "Il avance de côté, mais il avance toujours : c'est ce qui compte.", "Il ne quitte la plage qu'en juin, pour t'aider à tenir jusqu'aux vacances."],
    back: '<path d="M46 170L14 178M48 186L18 200M154 170L186 178M152 186L182 200" stroke="#E86A55" stroke-width="8" fill="none" stroke-linecap="square"/>' // pattes
      + [0, 1].map(m => `<g${m ? ' transform="matrix(-1 0 0 1 200 0)"' : ''}><path d="M58 118L30 84L40 76L64 106Z" fill="#FF8F70"/><path d="M34 88Q6 82 8 54Q10 30 32 30L26 50L44 46Q52 76 34 88Z" fill="#FF8F70"/></g>`).join(''), // pinces levées
    belly: tummy('#FFD9C4'),
    face: smile() },
  castor: { name: 'Castor', dflt: 'Brindille', rarity: 'epique', egg: false, month: 9, price: 500, body: '#A86F52', feet: '#6E4A5E',
    story: ['Brindille construit son barrage brindille par brindille, comme toi tes révisions.', "Il garde toujours un crayon sur l'oreille, au cas où une idée passerait.", "Il ne vient qu'en septembre, à la rentrée, quand tout est encore à construire."],
    back: '<path d="M138 196Q146 166 180 156Q206 160 198 188Q180 214 138 196Z" fill="#6E4A5E"/><path d="M156 196L188 164M170 200L196 176M160 172L194 196" stroke="#8E6A7E" stroke-width="5"/>', // queue plate quadrillée
    ears: '<circle cx="64" cy="70" r="11" fill="#A86F52"/><circle cx="136" cy="70" r="11" fill="#A86F52"/>',
    hair: cells(17, 6, ['....ee', '...yye', '..yyy.', '.yyy..', 'wyy...', 'xw....'], { e: '#FF8FE6', y: '#FFC46B', w: '#FFD99A', x: LINE }), // crayon sur l'oreille
    belly: tummy('#E8C9A8'),
    face: cells(14, 18, ['.xx.', 'xwwx', '.ww.'], { x: LINE, w: '#FFF7FE' }) }, // truffe et grandes dents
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
function fxLevelTry() { // l'observateur ne répond que page affichée, onglet Réviser ouvert et chambre à l'écran
  new IntersectionObserver((list, io) => {
    if (!list.at(-1).isIntersecting) return;
    io.disconnect();
    const dlg = $('dialog[open]:not(#notesDlg)'); // le bloc-notes flottant peut rester ouvert toute la session
    if (dlg) return dlg.addEventListener('close', () => setTimeout(fxLevelTry, 300), { once: true });
    if (fxLevelNext?.sp === S.species) fxLevelPlay(fxLevelNext.lv);
    fxLevelNext = null;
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
const studying = () => T.running && T.phase === 'work', onBreak = () => T.running && T.phase !== 'work';
const NOTE = ['.PPP', '.P.P', '.P..', 'PP..', 'PP..'];
function pxCtx(cv) { // petites fonctions de dessin au pixel sur un canvas
  const c = cv.getContext('2d'), p = (x, y, col) => { if (col) { c.fillStyle = col; c.fillRect(Math.floor(x), Math.floor(y), 1, 1); } };
  return {
    p, clear: () => c.clearRect(0, 0, cv.width, cv.height),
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
const PXANIM = {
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
  foraine: { w: 96, h: 48, fill: true, draw(g, f, n) { // les nacelles s'allument une à une pendant le travail, toutes (et qui clignotent) après une session complète
    const party = Date.now() < partyUntil, lit = party ? 8 : studying() ? Math.ceil((1 - sandOf(T.left, T.total, T.elapsed, T.running)) * 8) : 0;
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
  volcan: { w: 96, h: 48, fill: true, draw(g, f, n) { // la fumée monte du cratère ; une éruption d'étincelles à chaque fin de phase
    const ph = T.phase + T.count;
    if (this.ph !== ph) { if (this.ph != null) this.t0 = f; this.ph = ph; }
    const boom = this.t0 != null && f >= this.t0 && f - this.t0 < 48;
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
    const fly = Date.now() - phaseAt < 4000 ? (Date.now() - phaseAt) / 60 : 0;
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
  marais: { w: 96, h: 48, fill: true, draw(g, f, n) { // la grenouille saute au nénuphar suivant à chaque fin de phase ; libellules le jour (plus pendant les pauses), elle coasse la nuit
    const i = (T.count * 2 + (T.phase === 'work' ? 0 : 1)) % MARE.length, dt = Date.now() - phaseAt, [bx, by] = MARE[i];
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
    const dt = Date.now() - phaseAt;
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
    const t = (Date.now() - phaseAt) / 4000, body = n ? '#E7CFF5' : '#FFF7FE', aile = n ? '#7A2380' : '#FF4FD8';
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
      const te = (Date.now() - phaseAt) / 5000; // le lézard file à chaque fin de phase, puis revient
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
  montagne: { w: 96, h: 48, fill: true, draw(g, f, n) { // la cabine monte vers le sommet au fil de la phase en cours
    const p = T.started ? 1 - sandOf(T.left, T.total, T.elapsed, T.running) : 0, cx = Math.round(9 + p * 50), cy = Math.round(40 - (cx - 6) * .5);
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
};
const pxa = (id, k = 3) => { const a = PXANIM[id]; return `<canvas class="pxa${a.fill ? ' fill' : ''}" data-anim="${id}" width="${a.w}" height="${a.h}" aria-hidden="true"${a.fill ? '' : ` style="width:${a.w * k / 16}em;height:${a.h * k / 16}em"`}></canvas>`; };
const spa = (id, style, k = 3, cls = '') => `<span class="sd ${cls}" style="${style}">${pxa(id, k)}</span>`;
const PXA = { // une seule boucle pour tous les objets animés
  timer: null, f: 0, still: matchMedia('(prefers-reduced-motion: reduce)').matches,
  draw() {
    const list = document.querySelectorAll('canvas.pxa');
    list.forEach(cv => { if (!this.still && (document.hidden || cv.checkVisibility?.() === false)) return; // onglet ou panneau caché : rien à redessiner
      const g = pxCtx(cv); g.clear(); PXANIM[cv.dataset.anim].draw(g, this.still ? 0 : this.f, S.night); });
    return list.length;
  },
  sync() {
    if (!this.draw() || this.still || this.timer) return;
    const loop = () => { this.f++; this.timer = this.draw() ? setTimeout(loop, 125) : null; };
    this.timer = setTimeout(loop, 125);
  },
};
// ---------- Décoration de la pièce ----------
// season : l'objet ne s'affiche que pendant cette saison (catégorie Saisons de la boutique)
const DECOR = {
  etagere:     { name: 'Étagère', icon: 'livres', price: 0, html: `<div class="d shelf">${pix('livres', 2)}${lit(pix('bougie', 2))}${pix('cactus', 2)}</div>` },
  plante:      { spot: 'solD', name: 'Grande plante', icon: 'plante', price: 0, html: sp('plante', 'right:18.5%;bottom:30px') },
  tapisLav:    { name: 'Tapis lavande', price: 0, rug: '#E7CFF5' },
  tapisRose:   { name: 'Tapis rose', price: 100, rug: '#FFB8EE' },
  tapisMenthe: { name: 'Tapis menthe', price: 100, rug: '#B8F5E0' },
  tapisSoleil: { name: 'Tapis soleil', price: 100, rug: '#FFD99A' },
  suspendue:   { spot: 'plafond', name: 'Plante suspendue', icon: 'suspendue', price: 120, html: `<span class="d hang">${pix('suspendue')}</span>` },
  cadre:       { spot: 'murD', name: 'Cadre', icon: 'cadre', price: 140, html: sp('cadre', 'right:6%;top:30%') },
  nounours:    { spot: 'solG', name: 'Nounours', icon: 'nounours', price: 150, html: sp('nounours', 'left:24%;bottom:22px') },
  horloge:     { name: 'Horloge', icon: 'horloge', price: 180, html: sp('horloge', 'left:8%;top:29%') },
  guirlande:   { name: 'Guirlande lumineuse', icon: 'ampoule', price: 220, html: `<div class="d garland">${Array.from({ length: 10 }, (_, i) => pix('perle', 2, i % 2 ? 'Po' : '')).join('')}</div>` },
  aquarium:    { spot: 'murBas', name: 'Bocal à poisson', icon: 'bocal', price: 260, html: `<div class="d ledge">${lit(pix('bocal'), 'fish')}</div>` }, // sur une tablette au mur : au sol, il cachait Perle ; sur le rebord, la bulle
  rideaux:     { name: 'Rideaux roses', icon: 'rideau', price: 300, html: '<div class="d curtain l"></div><div class="d curtain r"></div>' },
  poster:      { spot: 'murG', name: 'Poster lune', icon: 'lune', price: 130, html: `<span class="d poster">${pix('lune')}</span>` },
  lampe:       { name: 'Lanterne', icon: 'lanterne', price: 160, html: `<span class="d hang" style="right:auto;left:16%">${lit(pix('lanterne'), 'lantern')}</span>` },
  // spot = emplacement : un seul objet par emplacement est affiché (voir sameSpot), comme pour les tapis
  tourneDisque:{ spot: 'bureau', name: 'Tourne-disque', icon: 'tourneDisque', price: 180, html: desk(pxa('tourneDisque')) },
  ordi:        { spot: 'bureau', name: 'Ordinateur rétro', icon: 'ordi', price: 220, html: desk(pxa('ordi')) },
  lampeBureau: { spot: 'bureau', name: 'Lampe de bureau', icon: 'lampeBureau', price: 130, html: desk(pxa('lampeBureau')) },
  globe:       { spot: 'bureau', name: 'Globe', icon: 'globe', price: 120, html: desk(pxa('globe')) },
  lampeLave:   { spot: 'rebord', name: 'Lampe à lave', icon: 'lampeLave', price: 160, html: spa('lampeLave', sillL(), 3, 'lit lantern') },
  bonsai:      { spot: 'rebord', name: 'Bonsaï', icon: 'bonsai', price: 120, html: spa('bonsai', sillL()) },
  radio:       { spot: 'rebord', name: 'Radio cassette', icon: 'radio', price: 140, html: spa('radio', sillL()) },
  fauteuil:    { spot: 'solG', name: 'Fauteuil', icon: 'fauteuil', price: 170, html: sp('fauteuil', 'left:17%;bottom:20px', 5) },
  pouf:        { spot: 'solG', name: 'Pouf', icon: 'pouf', price: 90, html: sp('pouf', 'left:18%;bottom:18px', 5) },
  cheminee:    { spot: 'murBas', season: 'hiver', name: 'Cheminée', icon: 'cheminee', price: 260, html: spa('cheminee', 'right:5%;top:calc(74% + .4em);transform:translateY(-100%)', 3, 'lit') }, // contre le mur du fond (top:, pas bottom:), donc derrière les compagnons ; même place que le bocal
  monstera:    { spot: 'solD', name: 'Monstera', icon: 'monstera', price: 150, html: spa('monstera', 'right:18%;bottom:26px') },
  telescope:   { spot: 'solD', name: 'Télescope', icon: 'telescope', price: 220, html: spa('telescope', 'right:18%;bottom:24px') },
  borne:       { spot: 'solD', name: "Borne d'arcade", icon: 'arcade', price: 300, html: spa('borne', 'right:17%;bottom:22px', 5, 'lit fish') },
  biblio:      { spot: 'murG', name: 'Bibliothèque', icon: 'biblio', price: 240, html: sp('biblio', 'left:4%;top:9%', 5) },
  liege:       { spot: 'murD', name: 'Tableau de liège', icon: 'liege', price: 110, html: sp('liege', 'right:5%;top:30%') },
  calendrier:  { spot: 'murD', name: 'Calendrier', icon: 'calendrier', price: 70, html: spa('calendrier', 'right:7%;top:29%') },
  neonLune:    { spot: 'enseigne', name: 'Néon lune', icon: 'neonLune', price: 200, html: spa('neonLune', 'right:calc(var(--winL) + 1em);top:8%', 4, 'lit lantern') },
  planetes:    { spot: 'plafond', name: 'Mobile planètes', icon: 'planetes', price: 160, html: `<span class="d hang">${pxa('planetes')}</span>` }, // à la place de la plante suspendue, loin du minuteur
  disco:       { spot: 'plafond', name: 'Boule disco', icon: 'disco', price: 180, html: `<span class="d hang">${pxa('disco')}</span>` },
  fleursGuir:  { season: 'printemps', name: 'Guirlande de fleurs', icon: 'fleur', price: 90, html: bunting('', [0, 1, 0, 2, 0, 1, 0, 2].map(i => [pix('fleur'), pix('fleur', 3, 'pw'), pix('tulipeMini')][i])) },
  renardFleurs: { spot: 'solG', season: 'printemps', name: 'Renard aux fleurs', icon: 'renardFleurs', price: 180, html: spa('renardFleurs', 'left:8%;bottom:34px', 1.5) },
  tulipes:     { season: 'printemps', name: 'Grande tulipe', icon: 'tulipe', price: 80, html: sp('tulipe', 'left:2%;bottom:20px') + sp('pousse', 'left:10%;bottom:10px') },
  poussin:     { season: 'printemps', name: 'Poussin et panier', icon: 'poussin', price: 70, html: sp('poussin', 'right:3%;bottom:20px') + sp('panier', 'right:12%;bottom:12px', 2) },
  the:         { spot: 'rebord', season: 'printemps', name: 'Thé et fraise', icon: 'theiere', price: 60, html: sp('theiere', sillL()) + sp('fraise', sillR()) },
  papillon:    { season: 'printemps', name: 'Papillon', icon: 'papillon', price: 50, html: sp('papillon', 'left:30%;top:13%', 3, 'flutter') },
  fanions:     { season: 'ete', name: 'Fanions', icon: 'fanion', price: 90, html: bunting('', Array.from({ length: 10 }, (_, i) => pix('fanion', 2, 'P' + 'PCog'[i % 4]))) },
  loutre:      { spot: 'solG', season: 'ete', name: 'Loutre en bouée', icon: 'loutre', price: 180, html: spa('loutre', 'left:10%;bottom:34px', 1.4) },
  palmier:     { season: 'ete', name: 'Palmier', icon: 'palmier', price: 120, html: sp('palmier', 'left:1%;bottom:12px') + sp('ballon', 'left:15%;bottom:8px') },
  bouee:       { season: 'ete', name: 'Bouée', icon: 'bouee', price: 60, html: sp('bouee', 'right:6%;top:46%') },
  plage:       { season: 'ete', name: 'Coquillage et tongs', icon: 'coquillage', price: 50, html: sp('coquillage', 'right:3%;bottom:16px') + sp('tong', 'right:12%;bottom:10px', 2) },
  cocktail:    { spot: 'rebord', season: 'ete', name: 'Cocktail et pastèque', icon: 'cocktail', price: 60, html: sp('cocktail', sillL()) + sp('pasteque', sillR()) },
  feuillesGuir:{ season: 'automne', name: 'Guirlande de feuilles', icon: 'erable', price: 90, html: bunting('', Array.from({ length: 8 }, (_, i) => i % 2 ? pix('feuille') : pix('erable'))) },
  ecureuil:    { spot: 'solG', season: 'automne', name: 'Écureuil à écharpe', icon: 'ecureuil', price: 180, html: spa('ecureuil', 'left:11%;bottom:34px', 1.4) },
  citrouilles: { season: 'automne', name: 'Citrouilles', icon: 'citrouille', price: 100, html: sp('citrouille', 'left:1%;bottom:12px', 4) + sp('citrouille', 'left:12.5%;bottom:8px') + sp('champignon', 'left:20%;bottom:10px', 2) },
  herisson:    { season: 'automne', name: 'Hérisson', icon: 'herisson', price: 80, html: sp('herisson', 'right:2%;bottom:16px') + sp('pomme', 'right:12.5%;bottom:10px') },
  gouter:      { spot: 'rebord', season: 'automne', name: 'Goûter d\'automne', icon: 'tarte', price: 70, html: sp('tasse', sillL(), 3, 'cup') + sp('tarte', sillR()) + sp('bougie', sillR(1), 2, 'lit') },
  noelGuir:    { season: 'hiver', name: 'Guirlande de Noël', icon: 'ampoule', price: 110, html: bunting('lights', LIGHTS.concat(LIGHTS, LIGHTS).map(c => `<b style="--c:${c}"></b>`)) },
  chatNoel:    { spot: 'solG', season: 'hiver', name: 'Chat de Noël', icon: 'chatNoel', price: 180, html: spa('chatNoel', 'left:14%;bottom:34px', 1.5) }, // avant le sapin : les cadeaux passent devant lui
  sapin:       { season: 'hiver', name: 'Sapin et cadeaux', icon: 'sapin', price: 150, html: sp('sapin', 'left:1%;bottom:14px', 4) + sp('cadeau', 'left:16%;bottom:8px') + sp('cadeau2', 'left:4%;bottom:2px') },
  pereNoel:    { season: 'hiver', name: 'Père Noël', icon: 'pereNoel', price: 130, html: sp('pereNoel', 'right:2%;bottom:20px') },
  bonhomme:    { season: 'hiver', name: 'Bonhomme de neige', icon: 'bonhomme', price: 70, html: sp('bonhomme', 'right:13%;bottom:10px', 2) },
  chaussettes: { season: 'hiver', name: 'Chaussettes et cloche', icon: 'chaussette', price: 60, html: sp('chaussette', 'right:20.5%;top:5%', 2) + sp('chaussette', 'right:17.5%;top:6%', 2, '', 'Rc') + sp('cloche', 'right:7%;top:46%') },
  coeursGuir:  { season: 'valentin', name: 'Guirlande de cœurs', icon: 'coeurMini', price: 90, html: bunting('', Array.from({ length: 10 }, (_, i) => pix('coeurMini', 3, ['', 'Pp', 'PR'][i % 3]))) },
  lapinSV:     { spot: 'solG', season: 'valentin', name: 'Lapin de la Saint-Valentin', icon: 'lapinSV', price: 180, html: spa('lapinSV', 'left:12%;bottom:34px', 1.3) },
  ballons:     { season: 'valentin', name: 'Ballons cœur', icon: 'ballonCoeur', price: 100, html: sp('ballonCoeur', 'left:2%;bottom:14px') + sp('ballonCoeur', 'left:12%;bottom:8px', 3, '', 'Pp') },
  roses:       { season: 'valentin', name: 'Roses et chocolats', icon: 'roses', price: 120, html: sp('roses', 'right:2%;bottom:18px') + sp('boiteCoeur', 'right:11.5%;bottom:10px', 2) },
  lettre:      { season: 'valentin', name: "Lettre d'amour", icon: 'lettre', price: 60, html: sp('lettre', 'right:6%;top:46%') },
  coeurAile:   { season: 'valentin', name: 'Cœur ailé', icon: 'coeurAile', price: 70, html: sp('coeurAile', 'left:30%;top:13%', 3, 'flutter') },
  cupcake:     { spot: 'rebord', season: 'valentin', name: 'Cupcake et bougie', icon: 'cupcake', price: 60, html: sp('cupcake', sillL()) + sp('bougie', sillR(), 2, 'lit lantern', 'wp') },
  chocolat:    { spot: 'rebord', season: 'hiver', name: 'Chocolat chaud', icon: 'tasse', price: 80, html: sp('tasse', sillL(), 3, 'cup') + sp('cookie', sillL(1)) + sp('bougie', sillR(), 2, 'lit') },
  // objets qui réagissent au minuteur et à ta journée
  sablier:     { spot: 'rebord', name: 'Sablier', icon: 'sablier', price: 140, html: spa('sablier', sillL()) },
  moka:        { spot: 'bureau', name: 'Cafetière italienne', icon: 'moka', price: 130, html: desk(pxa('moka')) },
  nuageLampe:  { spot: 'plafond', name: 'Lampe nuage', icon: 'nuageLampe', price: 170, html: `<span class="d hang">${lit(pxa('nuageLampe'))}</span>` },
  ardoise:     { spot: 'murG', name: 'Ardoise des pomodoros', icon: 'ardoise', price: 110, html: spa('ardoise', 'left:5%;top:13%') },
  chevalet:    { spot: 'solD', name: 'Chevalet de peintre', icon: 'chevalet', price: 200, html: spa('chevalet', 'right:18%;bottom:22px') },
  lampadaire:  { spot: 'solG', name: 'Lampadaire', icon: 'lampadaire', price: 150, html: sp('lampadaire', 'left:22%;bottom:20px', 3, 'lit') },
  planteSerie: { spot: 'solD', name: 'Plante de série', icon: 'planteSerie', price: 120, html: spa('planteSerie', 'right:18.5%;bottom:26px') },
  aquariumSol: { spot: 'solG', name: 'Aquarium des éclosions', icon: 'aquariumSol', price: 240, html: spa('aquariumSol', 'left:21%;bottom:18px', 2.5, 'lit fish') },
  toiles:      { season: 'halloween', name: "Toiles d'araignée", icon: 'toile', price: 90, html: bunting('', Array.from({ length: 9 }, (_, i) => pix(i === 2 || i === 6 ? 'araignee' : 'toile'))) },
  chatCitrouille: { spot: 'solG', season: 'halloween', name: 'Chat d\'Halloween', icon: 'chatCitrouille', price: 180, html: spa('chatCitrouille', 'left:12%;bottom:34px', 1.3) },
  chaudron:    { season: 'halloween', name: 'Chaudron', icon: 'chaudron', price: 120, html: spa('chaudron', 'right:3%;bottom:16px') + sp('citrouille', 'right:13%;bottom:10px', 2) },
  bocalPieces: { spot: 'bureau', name: 'Bocal à pièces', icon: 'bocalPieces', price: 110, html: desk(pxa('bocalPieces')) },
  trophees:    { spot: 'murG', name: 'Étagère à trophées', icon: 'trophees', price: 160, html: spa('trophees', 'left:4%;top:14%') },
  tableauExamens: { spot: 'murD', name: 'Tableau des examens', icon: 'tableauExamens', price: 120, html: spa('tableauExamens', 'right:5%;top:29%') },
  bougie:      { spot: 'rebord', name: 'Bougie du pomodoro', icon: 'bougie', price: 90, html: spa('bougie', sillL(), 3, 'lit') },
  etoilesGuir: { season: 'nouvelAn', name: "Guirlande d'étoiles", icon: 'etoileFete', price: 90, html: garland('etoileFete', 3, ['', 'oP', 'oC']) },
  feuxArtifice:{ season: 'nouvelAn', name: "Feux d'artifice", icon: 'feuArtifice', price: 150, html: `<span class="sd" style="left:var(--winL);right:var(--winL);top:24%;height:35%">${pxa('feuxArtifice')}</span>` },
  hibou:       { spot: 'solG', season: 'nouvelAn', name: 'Hibou du Nouvel An', icon: 'hibou', price: 180, html: spa('hibou', 'left:12%;bottom:34px', 1.4) },
  chapeauFete: { season: 'nouvelAn', name: 'Chapeau de fête', icon: 'chapeauFete', price: 60, html: sp('chapeauFete', 'right:3%;bottom:16px') },
  panda:       { spot: 'solG', season: 'examens', name: 'Panda des examens', icon: 'panda', price: 180, html: spa('panda', 'left:10%;bottom:34px', 1.3) },
  pileLivres:  { season: 'examens', name: 'Pile de livres', icon: 'pileLivres', price: 80, html: sp('pileLivres', 'left:2%;bottom:14px', 4) },
  cafeFumant:  { spot: 'rebord', season: 'examens', name: 'Café fumant', icon: 'tasse', price: 60, html: spa('tasseFumante', sillL()) },
  tableauRevision: { season: 'examens', name: 'Tableau de révision', icon: 'tableauRevision', price: 90, html: sp('tableauRevision', 'right:6%;top:46%') },
  enseigneNom: { spot: 'enseigne', name: 'Néon prénom', icon: 'neonNom', price: 220, html: spa('enseigneNom', 'right:var(--winL);top:17%', 1.5, 'lit lantern') },
  oeufsGuir:   { season: 'paques', name: "Guirlande d'œufs", icon: 'oeufPaques', price: 90, html: garland('oeufPaques', 2, ['','pg','po','pC']) },
  panierOeufs: { season: 'paques', name: "Panier d'œufs", icon: 'panierOeufs', price: 100, html: sp('panierOeufs', 'right:2%;bottom:16px') + sp('oeufPaques', 'right:12.5%;bottom:10px', 2, '', 'pg') },
  oeufsRebord: { spot: 'rebord', season: 'paques', name: 'Œufs peints', icon: 'oeufPaques', price: 50, html: sp('oeufPaques', sillL(), 3, '', 'po') + sp('oeufPaques', sillR(), 3, '', 'pC') },
  crayonsGuir: { season: 'rentree', name: 'Guirlande de crayons', icon: 'crayon', price: 90, html: garland('crayon', 2, ['','PC','Pg','Po']) },
  cartable:    { season: 'rentree', name: 'Cartable', icon: 'cartable', price: 100, html: sp('cartable', 'left:2%;bottom:14px') },
  rentreeRebord: { spot: 'rebord', season: 'rentree', name: 'Pomme et cahiers', icon: 'pomme', price: 50, html: sp('livres', sillL()) + sp('pomme', sillR()) },
  notesGuir:   { season: 'musique', name: 'Guirlande de notes', icon: 'noteMus', price: 90, html: garland('noteMus', 3, ['','PC','Po']) },
  enceinte:    { season: 'musique', name: 'Enceinte', icon: 'enceinte', price: 120, html: spa('enceinte', 'right:2%;bottom:16px') },
  guitare:     { season: 'musique', name: 'Guitare', icon: 'guitare', price: 110, html: sp('guitare', 'left:2%;bottom:14px') },
  losangesGuir:{ season: 'carnaval', name: 'Guirlande arlequin', icon: 'losange', price: 90, html: garland('losange', 3, ['','PC','Po','Pg']) },
  masques:     { season: 'carnaval', name: 'Masques', icon: 'masque', price: 100, html: sp('masque', 'right:5%;top:44%', 2) + sp('masque', 'right:7%;top:51%', 2, '', 'PC') },
  cotillons:   { season: 'carnaval', name: 'Cotillons', icon: 'chapeauFete', price: 70, html: sp('chapeauFete', 'left:2%;bottom:14px') + sp('confetti', 'left:11%;bottom:8px') },
  // déco vivante : elle suit ta semaine, le minuteur, les sons et ton compagnon
  grues:       { spot: 'plafond', name: 'Grues en papier', icon: 'grue', price: 150, html: `<span class="d hang">${pxa('grues')}</span>` },
  carte:       { spot: 'murD', name: 'Carte et punaises', icon: 'carte', price: 160, html: spa('carte', 'right:5%;top:29%') },
  polaroids:   { spot: 'murG', name: 'Polaroïds', icon: 'polaroid', price: 140, html: spa('polaroids', 'left:3%;top:14%') },
  coucou:      { spot: 'murG', name: 'Coucou', icon: 'coucou', price: 180, html: spa('coucou', 'left:6%;top:9%') },
  metronome:   { spot: 'bureau', name: 'Métronome', icon: 'metronome', price: 110, html: desk(pxa('metronome')) },
  bouilloire:  { spot: 'bureau', name: 'Bouilloire', icon: 'bouilloire', price: 100, html: desk(pxa('bouilloire')) },
  maneki:      { spot: 'bureau', name: 'Chat porte-bonheur', icon: 'maneki', price: 140, html: desk(pxa('maneki')) },
  consoleRetro:{ spot: 'solD', name: 'Console rétro', icon: 'consoleTv', price: 220, html: spa('consoleRetro', 'right:18%;bottom:22px') },
  carillon:    { spot: 'plafond', name: 'Carillon à vent', icon: 'carillon', price: 130, html: `<span class="d hang">${pxa('carillon')}</span>` },
  veilleuse:   { spot: 'solG', name: 'Veilleuse champignon', icon: 'champignon', price: 120, html: spa('veilleuse', 'left:23%;bottom:20px') },
  carnivore:   { spot: 'rebord', name: 'Plante carnivore', icon: 'carnivore', price: 120, html: spa('carnivore', sillL()) },
  boite:       { spot: 'murD', name: 'Boîte aux lettres', icon: 'boite', price: 150, html: `<button class="d boite" data-mail style="right:6%;top:30%" aria-label="Boîte aux lettres : le bilan du mois">${pxa('boite')}</button>` },
  coussins:    { spot: 'solG', name: 'Coussins de sol', icon: 'coussins', price: 90, html: sp('coussins', 'left:22%;bottom:16px') },
  poissonsGuir:{ season: 'avril', name: 'Guirlande de poissons', icon: 'poissonPapier', price: 90, html: garland('poissonPapier', 3, ['', 'CP', 'Co', 'Cg']) },
  poissonDos:  { season: 'avril', name: 'Poisson farceur', icon: 'poissonPapier', price: 40, html: sp('poissonPapier', 'left:calc(var(--px) + 1.2em);bottom:calc(24px + 1.4em)', 3, '', 'CP') }, // collé sur le compagnon (bottom: = dessiné devant lui)
  crepes:      { spot: 'rebord', season: 'chandeleur', name: 'Pile de crêpes', icon: 'crepes', price: 60, html: sp('crepes', sillL()) },
  poele:       { season: 'chandeleur', name: 'Poêle à crêpes', icon: 'poele', price: 70, html: sp('poele', 'left:5%;top:46%') },
  // exclusifs du Calendrier de l'Avent (lock) : jamais vendus, gagnés en ouvrant une case ; pas de saison, ils restent toute l'année
  bouleNeige:  { spot: 'bureau', lock: "Calendrier de l'Avent, jour 4", name: 'Boule à neige', icon: 'bouleNeige', price: 0, html: desk(pix('bouleNeige')) },
  sucresOrge:  { spot: 'rebord', lock: "Calendrier de l'Avent, jour 8", name: "Bocal de sucres d'orge", icon: 'sucresOrge', price: 0, html: sp('sucresOrge', sillL()) },
  couronneNoel:{ spot: 'murD', lock: "Calendrier de l'Avent, jour 12", name: 'Couronne de houx', icon: 'couronneNoel', price: 0, html: sp('couronneNoel', 'right:6%;top:30%') },
  renne:       { spot: 'solG', lock: "Calendrier de l'Avent, jour 16", name: 'Renne en peluche', icon: 'renne', price: 0, html: sp('renne', 'left:23%;bottom:20px') },
  painEpice:   { spot: 'solD', lock: "Calendrier de l'Avent, jour 20", name: "Maison en pain d'épices", icon: 'painEpice', price: 0, html: sp('painEpice', 'right:18.5%;bottom:24px', 3, 'lit') },
  etoileNoel:  { spot: 'plafond', lock: "Calendrier de l'Avent, jour 24", name: "Étoile de l'Avent", icon: 'etoileNoel', price: 0, html: `<span class="d hang">${lit(pix('etoileNoel'))}</span>` },
  boussole:    { spot: 'bureau', lock: "Rapporté d'une expédition", lockIcon: '🧭', name: 'Boussole', icon: 'boussole', price: 0, html: desk(pix('boussole')) }, // souvenir d'une expédition de 2 h
  ventilo:     { spot: 'solD', name: 'Ventilateur', icon: 'ventilo', price: 130, html: spa('ventilo', 'right:18.5%;bottom:24px') },
  terrarium:   { spot: 'bureau', name: 'Terrarium', icon: 'terrarium', price: 120, html: desk(pix('terrarium')) },
  neonCactus:  { spot: 'enseigne', name: 'Néon cactus', icon: 'neonCactus', price: 200, html: spa('neonCactus', 'right:calc(var(--winL) + 1em);top:8%', 4, 'lit fish') },
  bacVinyles:  { spot: 'solG', name: 'Bac à vinyles', icon: 'bacVinyles', price: 140, html: sp('bacVinyles', 'left:22%;bottom:18px') },
  machineEcrire: { spot: 'bureau', name: 'Machine à écrire', icon: 'machineEcrire', price: 150, html: desk(pxa('machineEcrire')) },
  hamster:     { spot: 'solD', name: 'Roue de hamster', icon: 'hamster', price: 170, html: spa('hamster', 'right:18.5%;bottom:24px') },
  attrapeReves:{ spot: 'plafond', name: 'Attrape-rêves', icon: 'attrapeReves', price: 110, html: `<span class="d hang">${pxa('attrapeReves')}</span>` },
  cible:       { spot: 'murD', name: 'Cible de fléchettes', icon: 'cible', price: 140, html: spa('cible', 'right:6%;top:30%') },
  panierChat:  { spot: 'solG', name: 'Panier du chat', icon: 'panierChat', price: 180, html: spa('panierChat', 'left:23%;bottom:20px') },
  boiteMusique:{ spot: 'rebord', name: 'Boîte à musique', icon: 'boiteMusique', price: 130, html: spa('boiteMusique', sillL()) },
  prisme:      { spot: 'rebord', name: 'Prisme', icon: 'prisme', price: 110, html: spa('prisme', sillL(), 2) },
  bulles:      { spot: 'rebord', name: 'Machine à bulles', icon: 'bulles', price: 120, html: spa('bulles', sillL(), 2) },
  piano:       { spot: 'murBas', name: 'Petit piano', icon: 'piano', price: 220, html: spa('piano', 'right:5%;top:calc(74% + .4em);transform:translateY(-100%)') }, // même place que la cheminée
  radiateur:   { spot: 'murBas', name: 'Radiateur', icon: 'radiateur', price: 150, html: spa('radiateur', 'right:5%;top:calc(74% + .4em);transform:translateY(-100%)') }, // même place que la cheminée et le bocal
  robot:       { spot: 'bureau', name: 'Petit robot', icon: 'robot', price: 160, html: desk(pxa('robot', 2)) },
  boulier:     { spot: 'bureau', name: 'Boulier', icon: 'boulier', price: 120, html: desk(pxa('boulier', 2)) },
  fourmiliere: { spot: 'bureau', name: 'Fourmilière', icon: 'fourmiliere', price: 140, html: desk(pxa('fourmiliere', 2)) },
  microscope:  { spot: 'bureau', name: 'Microscope', icon: 'microscope', price: 150, html: desk(pxa('microscope', 2)) },
  coudre:      { spot: 'bureau', name: 'Machine à coudre', icon: 'coudre', price: 160, html: desk(pxa('coudre', 2)) },
  echecs:      { spot: 'bureau', name: 'Échiquier', icon: 'echecs', price: 130, html: desk(pxa('echecs', 2)) },
  horlogePalettes: { spot: 'bureau', name: 'Horloge à palettes', icon: 'horlogePalettes', price: 150, html: desk(`<span class="lit" style="--gy:50%;--gs:4.5em">${pxa('horlogePalettes', 2)}</span>`) }, // halo ambré la nuit
  distributeur:{ spot: 'solD', name: 'Distributeur de bonbons', icon: 'distributeur', price: 180, html: spa('distributeur', 'right:14%;bottom:22px;--gy:30%', 3, 'lit') }, // halo autour du globe la nuit
  tortue:      { spot: 'solG', name: 'Tortue', icon: 'tortue', price: 190, html: spa('tortue', 'left:20%;bottom:20px') },
  matriochka:  { spot: 'bureau', name: 'Matriochkas', icon: 'matriochka', price: 140, html: desk(pxa('matriochka', 2)) },
  petitTrain:  { spot: 'solG', name: 'Petit train', icon: 'petitTrain', price: 220, html: spa('petitTrain', 'left:16%;bottom:20px', 2.5) },
  barometre:   { spot: 'murG', name: 'Baromètre', icon: 'barometre', price: 150, html: spa('barometre', 'left:6%;top:13%;--gy:50%;--gs:4.5em', 2.5, 'lit fish') }, // halo cyan la nuit
  oiseauBuveur: { spot: 'bureau', name: 'Oiseau buveur', icon: 'oiseauBuveur', price: 150, html: desk(`<span class="lit fish" style="--gy:40%;--gs:4em">${pxa('oiseauBuveur', 2)}</span>`) }, // petit halo cyan la nuit
  cubeCasseTete: { spot: 'bureau', name: 'Cube casse-tête', icon: 'cubeCasseTete', price: 130, html: desk(pxa('cubeCasseTete', 2)) },
  lampeSel:    { spot: 'rebord', name: 'Lampe de sel', icon: 'lampeSel', price: 160, html: spa('lampeSel', `${sillL()};--gs:6em;--gy:45%;--gc:rgba(255, 170, 160, .55);--gl:#FFC46B`, 2, 'lit') }, // halo ambre-rose la nuit
  chateauCartes: { spot: 'bureau', name: 'Château de cartes', icon: 'chateauCartes', price: 170, html: desk(`<span class="lit fish" style="--gy:55%;--gs:5em">${pxa('chateauCartes', 2)}</span>`) }, // petit halo cyan la nuit
  diffuseur:   { spot: 'rebord', name: "Diffuseur d'huiles", icon: 'diffuseur', price: 150, html: spa('diffuseur', `${sillL()};--gs:6em;--gy:48%;--gc:#FF4FD8A0;--gl:#FF4FD8`, 2, 'lit') }, // --gc suit la couleur de la lumière (PXANIM)
  marionnette: { spot: 'plafond', name: 'Marionnette à fils', icon: 'marionnette', price: 180, html: `<span class="d hang">${pxa('marionnette')}</span>` },
  toupie:      { spot: 'bureau', name: 'Toupie', icon: 'toupie', price: 100, html: desk(pxa('toupie', 2)) },
  newton:      { spot: 'bureau', name: 'Pendule de Newton', icon: 'newton', price: 140, html: desk(pxa('newton', 2)) },
  lustre:      { spot: 'plafond', name: 'Lustre', icon: 'lustre', price: 200, html: `<span class="d hang">${pxa('lustre')}</span>` },
  cage:        { spot: 'plafond', name: 'Cage à oiseau', icon: 'cage', price: 150, html: `<span class="d hang">${pxa('cage')}</span>` },
  plasma:      { spot: 'bureau', name: 'Boule plasma', icon: 'plasma', price: 160, html: desk(pxa('plasma', 2)) }, // k = 2 : plus haute, elle toucherait l'étagère
  shishi:      { spot: 'rebord', name: 'Fontaine de bambou', icon: 'shishi', price: 130, html: spa('shishi', sillL()) },
  popcorn:     { spot: 'solD', name: 'Machine à pop-corn', icon: 'popcorn', price: 170, html: spa('popcorn', 'right:14%;bottom:22px') },
  aspirateur:  { spot: 'solD', name: 'Aspirateur robot', icon: 'aspirateur', price: 170, html: spa('aspirateur', 'right:14%;bottom:22px') },
  tapisCiel:   { name: 'Tapis ciel', price: 100, rug: '#BFF6FF' },
  tapisNuit:   { name: 'Tapis prune', price: 120, rug: '#8E5BB5' },
  tapisArc:    { name: 'Tapis arc-en-ciel', price: 150, rug: 'arcEnCiel' },
  tapisDamier: { name: 'Tapis damier néon', price: 150, rug: 'damier' },
};

// ---------- Boutique : ambiances et thèmes ----------
const AMBIANCES = {
  lofi: { name: 'Musique lofi', icon: '🎵', price: 0, desc: '4 morceaux lofi qui s\'enchaînent' },
  rain: { name: 'Pluie', icon: '🌧️', price: 0, desc: 'Pluie et orage au loin' },
  wind: { name: 'Vent', icon: '🍃', price: 0, desc: 'Le vent qui souffle dehors' },
  cars: { name: 'Voitures', icon: '🚗', price: 0, desc: 'La circulation en ville' },
  cafe: { name: 'Café animé', icon: '☕', price: 150, desc: 'Brouhaha et tasses qui tintent' },
  foret: { name: 'Forêt', icon: '🌲', price: 200, desc: "Feuillage et chants d'oiseaux" },
  feu: { name: 'Feu de cheminée', icon: '🔥', price: 200, desc: 'Un feu qui ronronne et crépite' },
};
const THEMES = {
  lavande: { name: 'Lavande', price: 0, color: '#C9A6E4' }, peche: { name: 'Pêche', price: 200, color: '#FFC46B' },
  menthe: { name: 'Menthe', price: 250, color: '#4FE3B0' }, ciel: { name: 'Ciel', price: 300, color: '#4FE3FF' },
};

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
  save(); renderAll(); fxFlame(st.cur);
}
// Posée à côté de #scene et pas dans le badge : renderTimer() réécrit son texte à chaque tick, et .scene couperait ce qui dépasse
function fxFlame(days) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !$('#streakBadge').offsetParent) return;
  const i = flameTier(days), [, h, embers] = FLAME_TIERS[i], w = Math.round(h * .85) | 1, N = 6; // N images côte à côte, qui bouclent
  const tongues = [[0, 1, .32], [.24, .62, .2], [-.25, .7, .2], [.36, .4, .13]].slice(0, i + 1); // langues : décalage, hauteur, demi-largeur ; une de plus par palier
  const img = pxURL(w * N, h, (X, y) => {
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
  });
  const fx = document.createElement('div');
  fx.className = 'fx-flame'; fx.setAttribute('aria-hidden', 'true');
  fx.style.cssText = `--w:${w};--h:${h}`;
  fx.innerHTML = '<div class="fx-flame-fire"><i></i></div>' + Array.from({ length: embers }, (_, k) =>
    `<b style="--x:${Math.round((Math.random() - .5) * w)};--d:${(.15 + k * .75 / embers).toFixed(2)}s;background:${[PXC.o, PXC.y, PXC.P][k % 3]}"></b>`).join('');
  fx.querySelector('i').style.backgroundImage = img;
  $('#scene').before(fx);
  setTimeout(() => fx.remove(), 1700);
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
// Chambres : le motif des murs et du sol est en CSS ([data-chambre=…] .wall / .floor) ; celles de ROOM_PX sont en pixel art
const ROOMS = {
  douce: { name: 'Chambre douce', price: 0, desc: 'Murs à pois et parquet clair' },
  fleurie: { name: 'Papier peint fleuri', price: 200, desc: 'Petits pois roses et menthe' },
  bois: { name: 'Cabane en bois', price: 250, desc: 'Planches ambrées, violettes la nuit' },
  serre: { name: 'Véranda', price: 300, desc: 'Lattes vertes et carrelage' },
  zen: { name: 'Chambre zen', price: 350, desc: 'Cloisons de papier et nattes' },
  neon: { name: 'Studio néon', price: 400, desc: 'Carrelage, cœur lumineux et fenêtre en néon' },
  grenier: { name: 'Grenier étoilé', price: 450, desc: 'Plafond en pente et plinthe néon la nuit' },
  bibliotheque: { name: 'Bibliothèque', price: 400, desc: 'Étagères pleines du sol au plafond et lampe verte qui s\'allume pendant le travail et la nuit',
    html: spa('lampeBanquier', 'right:2%;bottom:18px', 3, 'lit banquier') }, // coin droit du sol, libre sans saison (le menu des saisons est à gauche)
  cafe: { name: 'Café lofi', price: 450, desc: 'Briques roses, ardoise du menu, comptoir et percolateur qui fume',
    html: spa('percolateur', 'right:1.5%;top:calc(74% - 1.125em);transform:translateY(-100%)') }, // posé sur le comptoir (6 pixels de PX_EM), loin des emplacements de la déco
  cabane: { name: 'Cabane dans les arbres', price: 450, desc: 'Des murs en rondins' },
  observatoire: { name: 'Observatoire', price: 500, desc: 'Une carte du ciel peinte au mur' },
  sousmarin: { name: 'Sous-marin', price: 550, desc: 'Métal riveté et fenêtre en laiton' },
  arcade: { name: "Salle d'arcade", price: 550, desc: 'Rayures néon et moquette à confettis' },
  station: { name: 'Station spatiale', price: 600, desc: 'Panneaux blancs et bandes de lumière' },
  confiserie: { name: 'Confiserie', price: 350, desc: "Rayures sucre d'orge, sol biscuit et sucette en néon" },
  atelier: { name: "Atelier d'artiste", price: 400, desc: 'Des taches de peinture partout, même sur le parquet' },
  nuages: { name: 'Chambre dans les nuages', price: 500, desc: 'Des nuages tout doux, étoilés la nuit' },
  chateau: { name: 'Château de conte', price: 550, desc: 'Pierres lilas, dalles et torches qui brillent la nuit' },
  igloo: { name: 'Igloo', price: 450, desc: 'Blocs de glace et sol de neige, plinthe néon cyan la nuit' },
  wagon: { name: 'Wagon-lit', price: 500, desc: 'Boiseries, porte-bagages, liseuses qui brillent la nuit et moquette à motifs, comme dans un train de nuit',
    html: sp('valise', 'left:calc(var(--winL) - 4.6em);top:calc(15% - 1.5em)') + sp('valise', 'right:7%;top:calc(15% - 1.5em)', 3, '', 'pCrbPc') // sur les porte-bagages (ROOM_PX.wagon)
      + ['left', 'right'].map(s => sp('liseuse', `${s}:calc(var(--winL) - 2.2em);top:28%;--gy:92%;--gs:4.5em`, 3, 'lit')).join('') },
  disquaire: { name: 'Disquaire', price: 450, desc: 'Des pochettes de vinyles du sol au plafond et un sol en damier' },
  jungle: { name: 'Jungle', price: 400, desc: 'De grandes feuilles tropicales, nervures néon la nuit' },
  ruche: { name: 'Ruche', price: 400, desc: 'Des alvéoles pleines de miel, ambrées la nuit' },
  piscine: { name: 'Piscine', price: 450, desc: 'Mosaïque de petits carreaux avec une vague, carrelage blanc' },
  origami: { name: 'Origami', price: 350, desc: 'Des murs en papier plié, rose le jour et violet la nuit' },
  vitrail: { name: 'Vitraux', price: 450, desc: 'Des losanges de verre colorés sertis de plomb, reflets néon la nuit' },
  tricot: { name: 'Pull tricoté', price: 300, desc: 'Des mailles en V, rayées rose, lavande et ciel' },
  ecailles: { name: 'Écailles de sirène', price: 400, desc: 'Des écailles irisées rose et cyan, avec un reflet néon la nuit' },
  damasse: { name: 'Damassé', price: 450, desc: 'Un papier peint baroque ton sur ton, motifs lilas le jour et violets la nuit' },
  metro: { name: 'Station de métro', price: 350, desc: 'Des carreaux biseautés, une frise colorée et un quai ; frise néon la nuit' },
  mariniere: { name: 'Marinière', price: 300, desc: 'Des rayures de marin cyan sur fond blanc ; rayures néon la nuit' },
  piedDePoule: { name: 'Pied-de-poule', price: 350, desc: 'Le motif tissé en dents de chien, lilas le jour, violet et magenta la nuit' },
  bouleau: { name: 'Forêt de bouleaux', price: 400, desc: 'Des troncs blancs tachetés du sol au plafond, un plancher aux joints menthe ; troncs lilas la nuit' },
  carton: { name: 'Cabane en carton', price: 300, desc: 'Des panneaux de carton ondulé, du ruban adhésif et des petits dessins au feutre ; néon la nuit' },
  patchwork: { name: 'Courtepointe', price: 350, desc: 'Des carrés de tissu cousus ensemble : pois, rayures, damier et cœurs ; coutures néon la nuit' },
  bd: { name: 'Planche de BD', price: 380, desc: 'Des cases encrées, des trames de points et une explosion au milieu ; encre néon la nuit' },
  liege: { name: 'Mur en liège', price: 300, desc: 'Un mur de liège couvert de fiches et de post-it punaisés ; punaises néon la nuit' }, // pas « Tableau de liège » : c'est déjà une déco (DECOR.liege)
  circuit: { name: 'Circuit imprimé', price: 400, desc: 'Des pistes, des pastilles dorées et une puce ; pistes néon cyan et magenta la nuit' },
  jouy: { name: 'Toile de Jouy', price: 350, desc: 'Des maisonnettes, des arbres et des moutons ton sur ton, comme sur un vieux tissu' },
  tableauNoir: { name: 'Tableau noir', price: 350, desc: 'Un mur d\'ardoise couvert de formules, de schémas et d\'étoiles à la craie ; craie néon la nuit' },
  herbier: { name: 'Herbier', price: 300, desc: 'Des planches de papier avec des feuilles et des fleurs séchées scotchées, chacune son étiquette' },
  memphis: { name: 'Style Memphis', price: 400, desc: 'Des zigzags, des triangles, des demi-cercles et des confettis des années 80 ; néon la nuit' },
  labo: { name: 'Laboratoire', price: 400, desc: 'Des fioles, des erlenmeyers et des tubes à essai aux liquides colorés, et un tableau périodique ; liquides néon la nuit' },
  etabli: { name: 'Établi', price: 350, desc: 'Un panneau perforé avec ses outils accrochés et un établi en bois ; contours néon la nuit' }, // pas « atelier » : c'est l'Atelier d'artiste
  crayons: { name: 'Crayons de couleur', price: 300, desc: 'Une rangée de grands crayons taillés au bas du mur, sur un papier à dessin ; mines néon la nuit' },
  beton: { name: 'Béton brut', price: 350, desc: 'Des panneaux de béton coffré et leurs trous de banches, un sol en résine ; plinthe néon la nuit' },
  timbres: { name: 'Collection de timbres', price: 350, desc: 'Des timbres dentelés épinglés sur un papier crème, chacun son petit dessin et son coup de tampon ; dessins néon la nuit' },
  azulejos: { name: 'Azulejos', price: 400, desc: 'Des carreaux de faïence peints de fleurs bleues et cyan, sous une frise ; motifs néon la nuit' },
  nuancier: { name: 'Nuancier', price: 350, desc: 'Des bandes de nuancier de peinture épinglées au mur, du clair au foncé ; pastilles néon la nuit' },
  graffiti: { name: 'Mur de street art', price: 400, desc: 'Un mur peint de bulles, d\'étoiles, de flèches et de coulures de bombe ; couleurs néon la nuit' },
  marbre: { name: 'Papier marbré', price: 350, desc: 'Des volutes de papier marbré peignées en bandes douces ; veines néon la nuit' },
  kaleidoscope: { name: 'Kaléidoscope', price: 400, desc: 'Des rosaces d\'éclats colorés en miroir, comme au fond d\'un kaléidoscope ; éclats néon la nuit' },
  vannerie: { name: 'Mur en osier tressé', price: 350, desc: 'De l\'osier couleur miel tressé dessus-dessous et un sol en jonc de mer ; reflets ambre la nuit' },
  aquarelle: { name: 'Lavis d\'aquarelle', price: 350, desc: 'De grandes taches d\'aquarelle douces, des coulures et des éclaboussures sur un papier à grain ; bords néon la nuit' },
  engrenages: { name: 'Salle des engrenages', price: 400, desc: 'De grandes roues dentées en laiton et en cuivre, des tuyaux et des plaques rivetées ; liserés néon la nuit' },
  pierreSeche: { name: 'Mur en pierres sèches', price: 350, desc: 'Des pierres plates empilées sans mortier, un peu de mousse et une petite fleur ; la mousse luit la nuit' },
  papyrus: { name: 'Papyrus', price: 400, desc: 'Des feuilles de papyrus aux fibres croisées, peintes d\'un lotus, de roseaux, d\'un ibis et d\'une frise ; motifs néon la nuit' },
  capitonne: { name: 'Capitonné', price: 400, desc: 'Un mur en velours capitonné, boutons dorés le jour et néon la nuit' },
  gazette: { name: 'Papier journal', price: 300, desc: 'Des colonnes de journal, des titres et des photos, tout en douceur' },
  chevrons: { name: 'Chevrons', price: 300, desc: 'Un papier peint en zigzag et un parquet en point de Hongrie' },
  briques: { name: 'Loft en briques', price: 350, desc: 'Un mur de briques roses, plinthe néon cyan la nuit' },
  constellations: { name: 'Carte du ciel', price: 450, desc: 'Un papier peint de constellations, étoiles néon la nuit' },
  bambou: { name: 'Bambouseraie', price: 400, desc: 'Des bambous du sol au plafond et des tatamis, nœuds néon la nuit' },
  zellige: { name: 'Riad', price: 450, desc: 'Des zelliges en étoiles à huit branches et des tomettes, un éclat doré au cœur de chaque étoile' },
  tartan: { name: 'Plaid écossais', price: 300, desc: 'Un tissu écossais rose et lavande, fils néon la nuit' },
  terrazzo: { name: 'Terrazzo', price: 350, desc: 'Un sol et des murs mouchetés d’éclats colorés' },
  cabine: { name: 'Cabine de bateau', price: 500, desc: 'Planches peintes, hublots en laiton et pont en bois' },
  cinema: { name: 'Salle de cinéma', price: 500, desc: 'Rideaux de velours, moquette à motifs et projecteur qui s\'allume pendant le travail',
    html: spa('projecteur', 'left:calc(var(--winL) - 3.2em);top:8%') }, // html : posé dans la pièce sans saison (roomHTML)
};
const sameSpot = (a, b) => a !== b && !!(DECOR[a].rug && DECOR[b].rug || DECOR[a].spot && DECOR[a].spot === DECOR[b].spot); // deux objets qui iraient au même endroit
// Pixel art des chambres : chaque tuile est dessinée au chargement (t(x, y) = couleur d'un pixel) puis répétée en CSS.
// Un pixel vaut PX_EM, comme les dessins de la déco (k = 3), donc tout grandit avec la pièce.
const PX_EM = 3 / 16;
function pxURL(w, h, t) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const cx = cv.getContext('2d', { willReadFrequently: true }), im = cx.createImageData(w, h); // canvas en mémoire, pas sur la carte graphique : ~10 × plus rapide à créer et à lire
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = t(x, y); if (c) im.data.set(rgbaOf(c), (y * w + x) * 4); }
  cx.putImageData(im, 0, 0);
  return `url(${cv.toDataURL()})`;
}
const rgbaCache = {};
const rgbaOf = c => rgbaCache[c] ||= /^#[0-9a-f]{6}$/i.test(c) ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)).concat(255)
  : (g => (g.fillStyle = c, g.fillRect(0, 0, 1, 1), [...g.getImageData(0, 0, 1, 1).data]))(document.createElement('canvas').getContext('2d', { willReadFrequently: true })); // rgba(…) et autres : lus par le navigateur
const pxTile = (w, h, t) => `${pxURL(w, h, t)} 0 0 / ${w * PX_EM}em ${h * PX_EM}em`;
const boards = (step, base, seam) => pxTile(28, step * 2, (x, y) => y % step === step - 1 || x === (y < step ? 0 : 13) ? seam : base); // lattes décalées
const HEART = ['.PP.PP.', 'P..P..P', 'P.....P', '.P...P.', '..P.P..', '...P...']; // tube néon
const CAFE_MENU = 'CAFE    THE    CHOCO    '; // l'ardoise du Café : 4 pixels par lettre (FONT3), 96 pixels
const ROOM_PX = { // n = nuit : couleurs de nuit explicites, jamais de filtre
  douce: n => ({
    wall: pxTile(16, 16, (x, y) => x === 4 && y === 4 || x === 12 && y === 12 ? (n ? '#4B1A72' : '#F4B5E8') : n ? '#35206F' : '#FBE9FF'),
    floor: boards(6, n ? '#241050' : '#E7CFF5', n ? '#201246' : '#D9BDEE'), plinthe: n ? '#4B1A72' : '#FFF7FE',
  }),
  bois: n => ({
    wall: pxTile(20, 24, (x, y) => x % 10 === 0 ? (n ? '#201246' : '#E8943A') : x % 10 === 5 && y % 12 === 7 ? (n ? '#4B1A72' : '#E8943A') // nœuds du bois
      : (x / 10 | 0) ? (n ? '#35206F' : '#FFD99A') : (n ? '#2D1A62' : '#FFC46B')),
    floor: boards(5, n ? '#2D1A62' : '#FFC46B', n ? '#150B31' : '#E8943A'), plinthe: n ? '#201246' : '#E8943A',
  }),
  grenier: n => ({
    wall: pxTile(24, 24, (x, y) => {
      const plus = [[6, 6], [18, 17]].some(([a, b]) => Math.abs(x - a) + Math.abs(y - b) <= 1), dot = [[19, 4], [4, 18], [12, 12]].some(([a, b]) => x === a && y === b);
      return plus ? (n ? '#FFD99A' : '#FF8FE6') : dot ? (n ? '#BFF6FF' : '#F4B5E8') : n ? '#241050' : '#E7CFF5';
    }),
    floor: boards(6, n ? '#201246' : '#D9BDEE', n ? '#150B31' : '#C9A6E4'), plinthe: n ? '#FF4FD8' : '#F4B5E8', glow: n && 'rgba(255, 79, 216, .6)',
    // pentes du toit dans les coins du haut (cachées pendant une saison, qui change le mur)
    extra: sel => `${sel}[data-saison=""] .wall::before, ${sel}[data-saison=""] .wall::after { content: ""; position: absolute; top: 0; left: 0; width: ${50 * PX_EM}em; height: ${40 * PX_EM}em;
      background: ${pxURL(50, 40, (x, y) => { const d = (2000 - 40 * (x + .5) - 50 * (y + .5)) / 64; return d < 0 ? '' : d < 2 ? '#2D1A62' : (x * .8 + y) % 9 < 2 ? (n ? '#201246' : '#C9A6E4') : (n ? '#150B31' : '#D9BDEE'); })} 0 0 / 100% 100%; }
      ${sel}[data-saison=""] .wall::after { left: auto; right: 0; transform: scaleX(-1); }`,
  }),
  neon: n => ({
    wall: pxTile(8, 8, (x, y) => !x || !y ? (n ? '#2D1A62' : '#D9BDEE') : n ? '#201246' : '#E7CFF5'),
    floor: boards(6, n ? '#150B31' : '#D9BDEE', n ? '#201246' : '#C9A6E4'), plinthe: n ? '#4FE3FF' : '#FFF7FE', glow: n && 'rgba(79, 227, 255, .55)',
    extra: sel => `${sel}[data-saison=""] .wall::before { content: ""; position: absolute; right: calc(var(--winL) + 1em); top: 11%; width: ${7 * 4 / 16}em; height: ${6 * 4 / 16}em;
      background: ${pxURL(7, 6, (x, y) => HEART[y][x] === 'P' ? (n ? '#FF4FD8' : '#FF8FE6') : '')} 0 0 / 100% 100%; ${n ? 'filter: drop-shadow(0 0 .25em #FF4FD8) drop-shadow(0 0 .6em #FF4FD8);' : ''} }
      ${sel} .window { box-shadow: 0 0 0 6px ${n ? '#FF4FD8, 0 0 20px #FF4FD8' : '#FF8FE6'}; }`, /* 6 px : le néon dépasse du contour de 3 px */
  }),
  bibliotheque: n => { // étagères pleines : 4 rayons de 12 px et 2 travées par tuile, dos de livres tirés par hash2 ; peu de contraste, la déco du mur reste lisible
    const back = n ? '#150B31' : '#E7CFF5', wood = n ? '#35206F' : '#FFC46B', cell = {};
    const books = n ? ['#241050', '#2D1A62', '#35206F', '#4B1A72', '#35206F', '#7A2380'] : ['#FBE9FF', '#F4B5E8', '#D9BDEE', '#D9F7FF', '#BFF6FF', '#FFD99A', '#FFB8EE'];
    for (let r = 0; r < 4; r++) for (let b = 0; b < 2; b++) for (let x = b * 48 + 2, i = 0, end = b * 48 + 47; x < end; i++) {
      const h = hash2(r * 2 + b, i), w = 2 + h % 3;
      if (h % 13 === 0) { x += 1 + (h >>> 4) % 2; continue; } // un petit vide entre deux livres
      const top = 2 + (h >>> 6) % 4, c = books[(h >>> 9) % books.length], band = (h >>> 12) % 3 === 0 && (n ? ((h >>> 14) % 6 ? '#7A2380' : '#FFC46B') : mixHex(c, '#2D1A62', .22)); // la nuit, titres violets et quelques dorures
      for (let xx = x; xx < Math.min(x + w, end); xx++) for (let y = top; y < 10; y++)
        cell[xx + ',' + (r * 12 + y)] = band && (y === top + 1 || !n && y === 8) ? band : xx === x + w - 1 ? mixHex(c, '#2D1A62', n ? .3 : .12) : c;
      x += w;
    }
    return {
      wall: pxTile(96, 48, (x, y) => y % 12 === 10 ? (n ? '#4B1A72' : '#FFD99A') : y % 12 === 11 || x % 48 < 2 ? wood : cell[x + ',' + y] || back),
      floor: boards(6, n ? '#2D1A62' : '#FFD99A', n ? '#150B31' : '#FFC46B'), plinthe: n ? '#4B1A72' : '#E8943A',
    };
  },
  observatoire: n => ({ // carte du ciel : étoiles reliées en constellations
    wall: pxTile(48, 40, (x, y) => {
      const st = [[6, 6], [14, 11], [10, 19], [22, 16], [32, 8], [40, 14], [36, 26], [44, 32], [28, 33]];
      if (st.some(([a, b]) => a === x && b === y)) return (x + y) % 2 ? '#FFD99A' : '#BFF6FF';
      const near = ([ax, ay], [bx, by]) => { const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2))); return Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)) < .5; };
      if ([[0, 1], [1, 2], [1, 3], [4, 5], [5, 6], [6, 7], [6, 8]].some(([a, b]) => near(st[a], st[b]))) return n ? '#35206F' : '#7A2380';
      return n ? '#110927' : '#4B1A72';
    }),
    floor: pxTile(12, 12, (x, y) => !x || !y ? (n ? '#35206F' : '#4B1A72') : (n ? '#201246' : '#2D1A62')), plinthe: n ? '#4FE3FF' : '#8FF0FF', glow: n && 'rgba(79, 227, 255, .55)',
  }),
  cafe: n => ({ // briques, ardoise du menu et comptoir en bas du mur, carrelage en damier, tasse en néon au mur
    wall: `${pxURL(96, 7, (x, y) => { // l'ardoise, en pixels plus fins (k = 2) : un cadre en bois, puis le menu à la craie (néon la nuit)
      if (!y) return n ? '#4B1A72' : '#E8943A';
      const bits = FONT3[CAFE_MENU[x >> 2]]?.[y - 1];
      return bits & 4 >> (x & 3) ? (n ? ['#FF8FE6', '#8FF0FF', '#FFD99A'][(CAFE_MENU.slice(0, x >> 2).split(/ +/).length - 1) % 3] : '#E7CFF5') : n ? '#110927' : '#2D1A62';
    })} 0 calc(100% - ${6 * PX_EM}em) / 12em .875em repeat-x, ${pxURL(16, 6, (x, y) => // le comptoir : dessus en zinc (liseré néon la nuit), panneaux de bois
      !y ? (n ? '#FF4FD8' : '#FBE9FF') : y === 1 ? (n ? '#150B31' : '#C9A6E4') : !x ? (n ? '#150B31' : '#E8943A') : (x === 2 || x === 14) && y > 1 || y === 2 && x > 2 && x < 14 ? (n ? '#35206F' : '#FFD99A') : (n ? '#2D1A62' : '#FFC46B'))} 0 100% / ${16 * PX_EM}em ${6 * PX_EM}em repeat-x, ` + pxTile(16, 10, (x, y) => {
      const off = (y / 5 | 0) % 2 ? 4 : 0;
      if (y % 5 === 4 || (x + off) % 8 === 7) return n ? '#2D1A62' : '#FBE9FF';
      return (((x + off) / 8 | 0) * 3 + (y / 5 | 0)) % 5 === 0 ? (n ? '#35206F' : '#FF8FE6') : (n ? '#4B1A72' : '#F4B5E8');
    }),
    floor: pxTile(12, 12, (x, y) => ((x / 6 | 0) + (y / 6 | 0)) % 2 ? (n ? '#201246' : '#FBE9FF') : (n ? '#35206F' : '#D9BDEE')), plinthe: n ? '#2D1A62' : '#FFF7FE',
    extra: sel => `${sel}[data-saison=""] .wall::before { content: ""; position: absolute; right: calc(var(--winL) + 1em); top: 11%; width: ${9 * 4 / 16}em; height: ${9 * 4 / 16}em;
      background: ${pxURL(9, 9, (x, y) => { const ch = SPR.neonTasse[y][x]; return ch === '.' ? '' : ch === 'C' ? (n ? '#4FE3FF' : '#4FE3FF') : (n ? '#FF4FD8' : '#FF8FE6'); })} 0 0 / 100% 100%; ${n ? 'filter: drop-shadow(0 0 .25em #FF4FD8) drop-shadow(0 0 .6em #4FE3FF);' : ''} }`,
  }),
  sousmarin: n => ({ // panneaux de métal rivetés, fenêtre cerclée de laiton
    wall: pxTile(20, 23, (x, y) => !x || !y ? (n ? '#35206F' : '#8FF0FF') : (x === 3 || x === 17) && (y === 3 || y === 20) ? '#4FE3FF' : (n ? '#201246' : '#D9F7FF')),
    floor: pxTile(26, 10, (x, y) => !x || !y ? (n ? '#201246' : '#8FF0FF') : (n ? '#150B31' : '#BFF6FF')), plinthe: '#4FE3FF', glow: n && 'rgba(79, 227, 255, .55)',
    extra: sel => `${sel} .window { --frame: #FFC46B; }`,
  }),
  station: n => ({ // panneaux blancs et deux bandes de lumière cyan
    wall: [10, 88].map(t => `linear-gradient(${n ? '#4FE3FF' : '#8FF0FF'} 0 0) 0 ${t}% / 100% ${2 * PX_EM}em no-repeat`).join(', ') + ', '
      + pxTile(16, 18, (x, y) => !x || !y ? (n ? '#201246' : '#D9BDEE') : (n ? '#2D1A62' : '#E7CFF5')),
    floor: pxTile(4, 4, (x, y) => (x + y) % 4 ? (n ? '#150B31' : '#C9A6E4') : (n ? '#35206F' : '#D9BDEE')), plinthe: n ? '#4FE3FF' : '#FFF7FE', glow: n && 'rgba(79, 227, 255, .55)',
  }),
  arcade: n => ({ // rayures néon et moquette à confettis
    wall: pxTile(32, 32, (x, y) => { const d = (x + y) % 32; return d < 3 ? (n ? '#FF4FD8' : '#FF8FE6') : d >= 16 && d < 19 ? (n ? '#4FE3FF' : '#8FF0FF') : (n ? '#150B31' : '#FBE9FF'); }),
    floor: pxTile(23, 23, (x, y) => { const h = (x * 7 + y * 13) % 23; return h === 0 ? '#FF4FD8' : h === 7 ? '#4FE3FF' : h === 14 ? '#FFD99A' : (n ? '#201246' : '#35206F'); }),
    plinthe: n ? '#FF4FD8' : '#FF8FE6', glow: n && 'rgba(255, 79, 216, .6)',
  }),
  cabane: n => ({ // rondins empilés
    wall: pxTile(8, 6, (x, y) => !y ? (n ? '#201246' : '#E8943A') : y === 1 ? (n ? '#4B1A72' : '#FFD99A') : (n ? '#35206F' : '#FFC46B')),
    floor: boards(5, n ? '#2D1A62' : '#E8943A', n ? '#150B31' : '#FFC46B'), plinthe: n ? '#201246' : '#E8943A',
  }),
  confiserie: n => ({ // rayures sucre d'orge, sol en biscuits, sucette en néon à gauche de la fenêtre
    wall: pxTile(12, 4, x => x < 4 ? (n ? '#4B1A72' : '#FFB8EE') : x === 4 || x === 11 ? (n ? '#7A2380' : '#FF8FE6') : (n ? '#35206F' : '#FBE9FF')),
    floor: pxTile(12, 12, (x, y) => !x || !y ? (n ? '#201246' : '#FFC46B') : [[4, 4], [8, 8], [8, 3], [3, 9]].some(([a, b]) => a === x && b === y) ? (n ? '#FFC46B' : '#E8943A') : (n ? '#35206F' : '#FFD99A')),
    plinthe: n ? '#FF4FD8' : '#FF8FE6', glow: n && 'rgba(255, 79, 216, .6)',
    extra: sel => `${sel}[data-saison=""] .wall::before { content: ""; position: absolute; left: calc(var(--winL) - 2.4em); top: 30%; width: ${8 * 3 / 16}em; height: ${12 * 3 / 16}em;
      background: ${pxURL(8, 12, (x, y) => { const ch = SPR.neonSucette[y][x]; return ch === '.' ? '' : ch === 'C' ? '#4FE3FF' : (n ? '#FF4FD8' : '#FF8FE6'); })} 0 0 / 100% 100%; ${n ? 'filter: drop-shadow(0 0 .25em #FF4FD8) drop-shadow(0 0 .6em #FF4FD8);' : ''} }`,
  }),
  disquaire: n => { // pochettes de vinyles de face sur des rayons (6 par tuile, rangée du dessous décalée) ; une sur deux montre son disque
    const cols = n ? ['#4B1A72', '#7A2380', '#35206F', '#2D1A62'] : ['#F4B5E8', '#D9F7FF', '#FFD99A', '#E7CFF5'];
    return {
      wall: pxTile(78, 26, (x, y) => {
        const r = y / 13 | 0, yy = y % 13, xx = (x + r * 6) % 78, i = xx / 13 | 0, sx = xx % 13, d = (sx - 6) ** 2 + (yy - 6) ** 2, disc = (i + r) % 2;
        if (yy === 12) return n ? '#4B1A72' : '#C9A6E4'; // le rayon
        if (!yy || !sx || sx === 12) return n ? '#150B31' : '#FBE9FF';
        if (disc && d <= 2) return n ? '#7A2380' : ['#FF8FE6', '#8FF0FF', '#FFC46B'][(i + r * 2) % 3];
        if (disc && d <= 16) return n ? '#201246' : '#D9BDEE'; // peu de contraste : la déco du mur reste lisible
        return cols[hash2(i, r) % cols.length];
      }),
      floor: pxTile(8, 8, (x, y) => ((x >> 2) + (y >> 2)) % 2 ? (n ? '#35206F' : '#E7CFF5') : (n ? '#201246' : '#FBE9FF')),
      plinthe: n ? '#FF4FD8' : '#FF8FE6', glow: n && 'rgba(255, 79, 216, .55)',
    };
  },
  jungle: n => ({ // deux grandes feuilles en diagonale par tuile (distances prises modulo la tuile, sans couture), nervure néon la nuit
    wall: pxTile(24, 24, (x, y) => {
      for (const [cx, cy, s] of [[6, 6, 1], [18, 18, -1]]) {
        const dx = (x - cx + 36) % 24 - 12, dy = (y - cy + 36) % 24 - 12, u = (dx + s * dy) / 1.41, v = (dx - s * dy) / 1.41;
        const w = 3.6 * (1 - (u / 8) ** 2); // feuille en amande, pointue aux deux bouts
        if (Math.abs(v) > w) continue;
        if (Math.abs(v) < .75 && Math.abs(u) < 7.5) return n ? '#4FE3B0' : '#22A783'; // nervure centrale, néon la nuit
        if (Math.abs(v) > 1 && Math.round(u * s + Math.abs(v)) % 3 === 0) return n ? '#4B1A72' : '#4FE3B0';
        return n ? '#2D1A62' : Math.abs(v) > w - 1 ? '#4FE3B0' : '#B8F5E0';
      }
      return n ? '#150B31' : '#FBE9FF';
    }),
    floor: boards(6, n ? '#241050' : '#FFD99A', n ? '#150B31' : '#E8943A'), plinthe: n ? '#4FE3B0' : '#22A783', glow: n && 'rgba(79, 227, 176, .5)',
  }),
  ruche: n => { // alvéoles hexagonales (cellules de Voronoï d'un réseau décalé, sans couture), certaines pleines de miel
    const C = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) C.push([i * 16 + (j % 2) * 8, j * 14]); // 14 ≈ 16 × √3 / 2 : de vrais hexagones
    return {
      wall: pxTile(48, 56, (x, y) => {
        const d = C.map(([cx, cy], k) => [Math.hypot((x - cx + 72) % 48 - 24, (y - cy + 84) % 56 - 28), k]).sort((a, b) => a[0] - b[0]);
        if (d[1][0] - d[0][0] < 1.3) return n ? '#150B31' : '#FFF7FE'; // cire
        const k = d[0][1], [cx, cy] = C[k], gl = (x - cx + 72) % 48 - 24 === -2 && (y - cy + 84) % 56 - 28 === -2; // reflet du miel
        return hash2(k, 4) % 3 ? (n ? '#2D1A62' : '#FFD99A') : gl ? (n ? '#FFD99A' : '#FFF7FE') : n ? '#4B1A72' : '#FFC46B';
      }),
      floor: boards(6, n ? '#2D1A62' : '#FFC46B', n ? '#150B31' : '#E8943A'), plinthe: n ? '#FFC46B' : '#E8943A', glow: n && 'rgba(255, 196, 107, .5)',
    };
  },
  piscine: n => ({ // mosaïque de petits carreaux avec une vague, carrelage au sol
    wall: pxTile(32, 32, (x, y) => x % 4 === 0 || y % 4 === 0 ? (n ? '#201246' : '#8FF0FF')
      : (y >> 2) === 3 + Math.round(Math.sin((x >> 2) * .8)) ? '#4FE3FF' : n ? '#241050' : '#D9F7FF'),
    floor: pxTile(8, 8, (x, y) => !x || !y ? (n ? '#35206F' : '#8FF0FF') : n ? '#201246' : '#FFF7FE'),
    plinthe: '#4FE3FF', glow: n && 'rgba(79, 227, 255, .55)',
  }),
  origami: n => { // papier plié : chaque carreau est une petite pyramide à quatre faces, éclairée d'en haut à gauche
    const c = n ? ['#4B1A72', '#35206F', '#2D1A62', '#241050'] : ['#FBE9FF', '#F4B5E8', '#E7CFF5', '#D9BDEE'];
    return {
      wall: pxTile(16, 16, (x, y) => { const dx = x - 7.5, dy = y - 7.5; return c[Math.abs(dy) > Math.abs(dx) ? (dy < 0 ? 0 : 3) : dx < 0 ? 1 : 2]; }),
      floor: boards(6, n ? '#241050' : '#F4B5E8', n ? '#150B31' : '#D9BDEE'), plinthe: n ? '#FF4FD8' : '#FF8FE6', glow: n && 'rgba(255, 79, 216, .5)',
    };
  },
  vitrail: n => { // losanges de verre sertis de plomb, un reflet par losange
    const c = n ? ['#4B1A72', '#35206F', '#2D1A62', '#241050'] : ['#FBE9FF', '#D9F7FF', '#FFF7FE', '#E7CFF5']; // peu de contraste : la déco reste lisible
    return {
      wall: pxTile(32, 32, (x, y) => { // tuile de 32 : la parité des losanges reste la même d'une tuile à l'autre
        if ((x + y) % 16 === 0 || (x - y + 32) % 16 === 0) return n ? '#201246' : '#D9BDEE';
        if ((x + y) % 16 === 3 && (x - y + 32) % 16 === 8) return n ? '#FF4FD8' : '#FFF7FE';
        return c[((x + y) >> 4) % 2 * 2 + ((x - y + 32) >> 4) % 2];
      }),
      floor: pxTile(16, 16, (x, y) => (x >> 3) === (y >> 3) ? (n ? '#241050' : '#E7CFF5') : n ? '#201246' : '#D9BDEE'),
      plinthe: n ? '#FF4FD8' : '#8E5BB5', glow: n && 'rgba(255, 79, 216, .5)',
    };
  },
  tricot: n => { // un gros pull : mailles en V, une rayure de couleur toutes les deux rangées
    const clair = n ? ['#4B1A72', '#35206F', '#2D1A62'] : ['#FBE9FF', '#E7CFF5', '#D9F7FF'], fonce = clair.map(c => mixHex(c, n ? '#110927' : '#8E5BB5', n ? .35 : .22)); // rayures douces
    const V = ['aa..aa', '.aaaa.', '..aa..', '......'];
    return {
      wall: pxTile(12, 24, (x, y) => (V[y % 4][x % 6] === 'a' ? clair : fonce)[y >> 3]),
      floor: boards(6, n ? '#2D1A62' : '#FFD99A', n ? '#150B31' : '#FFC46B'), plinthe: '#FF8FE6', glow: n && 'rgba(255, 143, 230, .45)',
    };
  },
  ecailles: n => ({ // écailles en quinconce
    wall: pxTile(16, 16, (x, y) => { // rayon 8 : rangées tous les 8 pixels, décalées d'une demi-écaille
      let hit = null;
      for (const cy of [-8, 0, 8, 16, 24]) { const dx = ((x - (cy & 8)) % 16 + 24) % 16 - 8, d = Math.hypot(dx + .5, y - cy + .5); if (d <= 9.2) hit = [cy, d, dx]; } // la rangée du dessous recouvre celle du dessus
      if (!hit) return n ? '#241050' : '#FBE9FF';
      const [cy, d, dx] = hit, r = (cy & 8) >> 3;
      if (d > 7.8) return n ? ['#7A2380', '#35206F'][r] : ['#F4B5E8', '#8FF0FF'][r]; // le bord
      if (dx === -3 && y - cy === -3) return n ? ['#FF4FD8', '#4FE3FF'][r] : '#FFF7FE'; // un reflet irisé
      return n ? ['#2D1A62', '#241050'][r] : ['#FBE9FF', '#D9F7FF'][r];
    }),
    floor: pxTile(24, 8, (x, y) => y === 3 + Math.round(Math.sin(x * Math.PI / 12) * 1.5) ? (n ? '#35206F' : '#FFC46B') : n ? '#241050' : '#FFD99A'), // sable ridé
    plinthe: '#4FE3FF', glow: n && 'rgba(79, 227, 255, .5)',
  }),
  briques: n => { // briques en quinconce, trois teintes douces
    const c = n ? ['#35206F', '#2D1A62', '#4B1A72'] : ['#F4B5E8', '#E7CFF5', '#FBE9FF'];
    return {
      wall: pxTile(32, 16, (x, y) => { const r = y >> 2, o = r % 2 * 4; return y % 4 === 3 || (x + o) % 8 === 7 ? (n ? '#150B31' : '#FFF7FE') : c[hash2(((x + o) >> 3) % 4, r) % 3]; }),
      floor: boards(6, n ? '#241050' : '#D9BDEE', n ? '#150B31' : '#8E5BB5'), plinthe: '#4FE3FF', glow: n && 'rgba(79, 227, 255, .55)',
    };
  },
  constellations: n => { // constellations reliées par un trait sur un ciel uni
    const C = [[[4, 6], [10, 4], [16, 8], [22, 6]], [[30, 14], [36, 18], [42, 15], [40, 24], [33, 23], [36, 18]], [[8, 30], [14, 36], [20, 32], [26, 40], [18, 44]], [[34, 34], [40, 30], [44, 38]]];
    const seg = (x, y, [ax, ay], [bx, by]) => { const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2))); return Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)); };
    return {
      wall: pxTile(48, 48, (x, y) => {
        for (const s of C) for (const [sx, sy] of s) { const d = Math.abs(x - sx) + Math.abs(y - sy); if (!d) return n ? '#4FE3FF' : '#FFC46B'; if (d === 1) return n ? '#4B1A72' : '#FFD99A'; }
        if (C.some(s => s.some((a, i) => i && seg(x, y, s[i - 1], a) < .6))) return n ? '#35206F' : '#C9A6E4';
        if (hash2(x, y) % 61 === 0) return n ? '#7A5AA8' : '#FFF7FE';
        return n ? '#201246' : '#D9F7FF';
      }),
      floor: boards(6, n ? '#241050' : '#E7CFF5', n ? '#150B31' : '#D9BDEE'), plinthe: n ? '#4FE3FF' : '#8FF0FF', glow: n && 'rgba(79, 227, 255, .5)',
    };
  },
  bambou: n => ({ // deux tiges par tuile, des nœuds et quelques feuilles ; tatamis au sol
    wall: pxTile(24, 32, (x, y) => {
      for (const [sx, o] of [[4, 0], [16, 9]]) {
        const ny = (y + o) % 16;
        if (Math.abs(x - sx) <= 1) return ny === 0 ? (n ? '#4FE3B0' : '#22A783') : x < sx ? (n ? '#35206F' : '#B8F5E0') : n ? '#2D1A62' : '#4FE3B0';
        const u = x - sx - 2, v = ny - 16 + Math.round(u * .6); // une feuille qui part du nœud vers le haut à droite
        if (u >= 0 && u < 6 && (v === 0 || v === 1 && u > 0 && u < 4) && (y + o) % 32 >= 16) return n ? '#2D1A62' : '#4FE3B0';
      }
      return n ? '#150B31' : '#FBE9FF';
    }),
    floor: pxTile(16, 8, (x, y) => y === 7 ? (n ? '#150B31' : '#22A783') : (x + y * 3) % 4 === 0 ? (n ? '#241050' : '#FFC46B') : n ? '#2D1A62' : '#FFD99A'),
    plinthe: n ? '#4FE3B0' : '#22A783', glow: n && 'rgba(79, 227, 176, .5)',
  }),
  zellige: n => { // étoiles à huit branches (un carré et un losange superposés), deux couleurs en damier
    const st = n ? ['#241050', '#2D1A62'] : ['#D9F7FF', '#FBE9FF'], ed = n ? ['#35206F', '#7A2380'] : ['#BFF6FF', '#F4B5E8']; // doux : la déco du mur reste lisible
    return {
      wall: pxTile(32, 32, (x, y) => {
        const ax = Math.abs(x % 16 - 7.5), ay = Math.abs(y % 16 - 7.5), k = ((x >> 4) + (y >> 4)) % 2;
        if (ax < 1 && ay < 1) return n ? '#FFC46B' : '#FFD99A';
        if (Math.max(ax, ay) <= 4 || ax + ay <= 5.6) return st[k];
        if (Math.max(ax, ay) <= 5 || ax + ay <= 7) return ed[k];
        return n ? '#201246' : '#FFF7FE';
      }),
      floor: pxTile(8, 8, (x, y) => !x || !y ? (n ? '#150B31' : '#FFC46B') : n ? '#2D1A62' : '#FFD99A'), plinthe: '#FFC46B', glow: n && 'rgba(255, 196, 107, .5)',
    };
  },
  tartan: n => { // bandes croisées en sergé : un pixel sur deux prend la couleur de la bande horizontale, l'autre celle de la verticale
    const c = n ? ['#4B1A72', '#7A2380', '#2D1A62', '#FF4FD8'] : ['#F4B5E8', '#FFF7FE', '#E7CFF5', '#FF8FE6'];
    const b = t => t < 8 ? 0 : t < 10 ? 1 : t < 16 ? 2 : t < 18 ? 3 : 2; // largeurs 8, 2, 6, 2, 6
    return {
      wall: pxTile(24, 24, (x, y) => c[(x + y) % 4 < 2 ? b(y) : b(x)]),
      floor: boards(6, n ? '#241050' : '#E7CFF5', n ? '#150B31' : '#D9BDEE'), plinthe: '#FF8FE6', glow: n && 'rgba(255, 143, 230, .45)',
    };
  },
  terrazzo: n => { // éclats de couleur sur un fond uni (distances prises modulo la tuile, sans couture)
    const cols = n ? ['#7A2380', '#35206F', '#4B1A72', '#FF4FD8', '#4FE3FF'] : ['#FF8FE6', '#8FF0FF', '#FFC46B', '#D9BDEE', '#4FE3B0'];
    const chip = (x, y, N, T) => { for (let i = 0; i < N; i++) { const dx = (x - hash2(i, 1) % T + T * 1.5) % T - T / 2, dy = (y - hash2(i, 2) % T + T * 1.5) % T - T / 2; if (Math.abs(dx) + Math.abs(dy) <= 1 + hash2(i, 3) % 2 && dx <= 1) return cols[hash2(i, 4) % cols.length]; } };
    return {
      wall: pxTile(32, 32, (x, y) => chip(x, y, 14, 32) || (n ? '#241050' : '#FBE9FF')),
      floor: pxTile(16, 16, (x, y) => !x || !y ? (n ? '#150B31' : '#D9BDEE') : chip(x, y, 3, 16) || (n ? '#201246' : '#E7CFF5')),
      plinthe: n ? '#FF4FD8' : '#D9BDEE', glow: n && 'rgba(255, 79, 216, .45)',
    };
  },
  chevrons: n => { // rayures en zigzag (y + une dent de scie en x) ; parquet en point de Hongrie
    const c = n ? ['#241050', '#2D1A62', '#201246', '#35206F'] : ['#FBE9FF', '#D9F7FF', '#FFF7FE', '#E7CFF5']; // doux : la déco du mur reste lisible
    return {
      wall: pxTile(16, 16, (x, y) => c[((y + Math.abs(x - 8)) >> 2) % 4]),
      floor: pxTile(16, 16, (x, y) => { const v = ((x >> 2) + (y >> 2)) % 2; return (v ? x % 4 === 3 : y % 4 === 3) ? (n ? '#150B31' : '#E8943A') : n ? '#2D1A62' : '#FFD99A'; }),
      plinthe: n ? '#4FE3FF' : '#8FF0FF', glow: n && 'rgba(79, 227, 255, .5)',
    };
  },
  capitonne: n => ({ // velours capitonné : losanges bombés (plus clairs en haut), un bouton à chaque coin
    wall: pxTile(12, 12, (x, y) => {
      const u = (x + y) % 12, v = (x - y + 12) % 12;
      if (!u && !v) return n ? '#FF4FD8' : '#FFC46B';
      if (!u || !v) return n ? '#150B31' : '#C9A6E4';
      return u < 6 && v > 6 || u < 4 ? (n ? '#4B1A72' : '#FBE9FF') : n ? '#35206F' : '#E7CFF5';
    }),
    floor: boards(6, n ? '#241050' : '#D9BDEE', n ? '#150B31' : '#C9A6E4'), plinthe: n ? '#FF4FD8' : '#FFC46B', glow: n && 'rgba(255, 79, 216, .5)',
  }),
  gazette: n => ({ // trois colonnes par tuile : un titre, une photo, des lignes de texte de longueurs variées
    wall: pxTile(48, 32, (x, y) => {
      const c = x >> 4, xx = x % 16, bg = n ? '#241050' : '#FFF7FE';
      if (xx === 15) return bg;
      if (c === 0 && y < 4) return y % 2 === 0 && xx < 13 ? (n ? '#4B1A72' : '#C9A6E4') : bg; // le titre
      if (c === 1 && y >= 2 && y < 11 && xx >= 1 && xx < 14) return n ? '#2D1A62' : '#BFF6FF'; // la photo
      if (c === 2 && y >= 18 && y < 26 && xx >= 1 && xx < 14) return n ? '#2D1A62' : '#FBE9FF';
      return y % 3 === 0 && xx < 15 - hash2(c, y) % 5 ? (n ? '#35206F' : '#D9BDEE') : bg;
    }),
    floor: boards(6, n ? '#2D1A62' : '#E7CFF5', n ? '#150B31' : '#C9A6E4'), plinthe: n ? '#4FE3FF' : '#C9A6E4', glow: n && 'rgba(79, 227, 255, .45)',
  }),
  // Chambres liege, circuit et jouy : la pièce fait toujours ~136 pixels de tuile de large (900 / (35,2 × 3/16)), donc une tuile de 68 met son x = 0 au centre :
  // rien de marqué en haut entre x 57 et 11 (modulo 68), là où s'affiche le minuteur, ni en haut à gauche sous le badge « Je suis là »
  liege: n => { // liège granuleux ; fiches et post-it punaisés en haut et un de chaque côté de la fenêtre (72 px de haut : une seule rangée dans la pièce)
    const notes = [[13, 10, 11, 9], [28, 3, 10, 10], [42, 6, 13, 10], [6, 34, 9, 8], [56, 42, 8, 8]], pap = n ? ['#4B1A72', '#2D1A62', '#7A2380'] : ['#FBE9FF', '#D9F7FF', '#F4B5E8'], pin = ['#FF4FD8', '#4FE3FF', '#4FE3B0']; // [x, y, largeur, hauteur]
    return {
      wall: pxTile(68, 72, (x, y) => {
        for (const [k, [a, b, w, h]] of notes.entries()) {
          const u = x - a, v = y - b, c = (w >> 1) - 1, i = k % 3;
          if ((u === c || u === c + 1) && (v === 0 || v === 1)) return u === c && !v ? mixHex(pin[i], '#FFF7FE', .5) : pin[i]; // la punaise, un reflet en haut à gauche
          if (u === c + 2 && v === 2) return mixHex(pap[i], '#2D1A62', n ? .4 : .15); // son ombre
          if (u >= 0 && v >= 0 && u < w && v < h) return v > 2 && v % 2 && u > 1 && u < w - 2 - hash2(i, v) % 4 ? mixHex(pap[i], n ? '#FF8FE6' : '#7A2380', n ? .3 : .2) : pap[i]; // lignes d'écriture
          if (u >= 1 && v >= 1 && u <= w && v <= h) return n ? '#201246' : '#FFC46B'; // ombre portée sur le liège
        }
        const g = hash2(x, y) % 32;
        return !g ? (n ? '#4B1A72' : '#E8943A') : g < 7 ? (n ? '#2D1A62' : '#FFC46B') : n ? '#35206F' : '#FFD99A';
      }),
      floor: boards(6, n ? '#241050' : '#E7CFF5', n ? '#150B31' : '#D9BDEE'), plinthe: n ? '#FF4FD8' : '#E8943A', glow: n && 'rgba(255, 79, 216, .45)',
    };
  },
  circuit: n => { // une puce en haut de la tuile, pistes droites et à 45° jusqu'à des pastilles ; tout est pris modulo la tuile, donc sans couture
    const W = 68, H = 72, cell = {}, set = (x, y, c) => { cell[(x + W) % W + ',' + (y + H) % H] = c; };
    const tr = n ? ['#4FE3FF', '#FF4FD8'] : ['#8FF0FF', '#F4B5E8'], gold = n ? '#FFC46B' : '#FFD99A', hole = n ? '#150B31' : '#FFF7FE';
    const paths = [ // [couleur, points…] : chaque piste finit sur une pastille
      [0, [29, 11], [29, 15], [24, 20], [24, 30]], [1, [33, 11], [33, 18], [39, 24], [52, 24]], [0, [37, 11], [37, 13], [41, 17], [50, 17]],
      [1, [31, 4], [31, -4]], [0, [35, 4], [35, 1], [38, -2], [46, -2]],
      [1, [6, 42], [6, 36], [12, 30], [18, 30]], [0, [24, 34], [24, 38], [20, 42], [14, 42]], [0, [6, 46], [6, 54], [10, 58], [22, 58]], // à gauche de la fenêtre
      [1, [54, 26], [54, 34], [60, 40], [66, 40]], [0, [42, 32], [42, 46], [48, 52], [60, 52]], [1, [38, 40], [38, 56], [44, 62], [56, 62]], // à droite
    ];
    for (const [k, ...p] of paths) for (let i = 1; i < p.length; i++) {
      let [x, y] = p[i - 1]; const [bx, by] = p[i];
      for (;; x += Math.sign(bx - x), y += Math.sign(by - y)) { set(x, y, tr[k]); if (x === bx && y === by) break; }
    }
    for (const [x, y] of [[24, 32], [54, 24], [52, 17], [31, -6], [48, -2], [6, 44], [20, 30], [12, 42], [24, 58], [68, 40], [42, 30], [62, 52], [38, 38], [58, 62]]) // pastilles : un anneau doré percé
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) set(x + i, y + j, i || j ? gold : hole);
    for (let y = 4; y <= 11; y++) for (let x = 28; x <= 38; x++) // la puce, pattes en haut et en bas
      if (y > 4 && y < 11) set(x, y, x === 29 && y === 6 ? (n ? '#7A2380' : '#FBE9FF') : y === 5 ? (n ? '#35206F' : '#E7CFF5') : n ? '#2D1A62' : '#D9BDEE');
      else if (x % 2) set(x, y, n ? '#7A2380' : '#C9A6E4');
    return {
      wall: pxTile(W, H, (x, y) => cell[x + ',' + y] || (n ? '#150B31' : '#D9F7FF')),
      floor: pxTile(16, 16, (x, y) => !x || !y ? (n ? '#150B31' : '#D9BDEE') : (x === 4 || x === 11) && (y === 4 || y === 11) ? (n ? '#35206F' : '#C9A6E4') : n ? '#241050' : '#E7CFF5'), // dalles de faux plancher
      plinthe: n ? '#4FE3FF' : '#8FF0FF', glow: n && 'rgba(79, 227, 255, .5)',
    };
  },
  jouy: n => { // toile de Jouy : de petites scènes (maison, arbre, moutons, oiseaux) en haut et de chaque côté de la fenêtre, trait et demi-teinte d'une seule couleur
    const TREE = ['...aaa...', '.aabbbaa.', 'abbbabbba', 'abbabbbba', 'abbbbbaba', '.abbabba.', '..aabaa..', '....a....', '....a....', '...aaa...'];
    const HOUSE = ['.....a..a..', '....aba.a..', '...abbbaa..', '..abbbbba..', '.abbbbbbba.', 'aaaaaaaaaaa', '.a.......a.', '.a.bb.aa.a.', '.a.bb.ab.a.', '.a....ab.a.', 'aaaaaaaaaaa'];
    const SHEEP = ['..bbbbb.', 'aabbbbbb', 'aabbbbbb', '..bbbbb.', '..a...a.'], BIRD = ['aa.aa', '..a..'], GRASS = ['a.a', '.a.'];
    const W = 68, H = 72, cell = {}, stamp = (s, x0, y0, flip) => s.forEach((r, j) => [...r].forEach((ch, i) => {
      if (ch !== '.') cell[(x0 + (flip ? r.length - 1 - i : i)) % W + ',' + (y0 + j) % H] = ch;
    }));
    for (const [a, b, y] of [[12, 46, 19], [2, 31, 44], [38, 67, 41]]) for (let x = a; x < b; x++) if (x % 4) stamp(['b'], x, y); // le sol de chaque scène
    stamp(HOUSE, 14, 8); stamp(TREE, 27, 9); stamp(SHEEP, 37, 14); stamp(BIRD, 50, 10); stamp(GRASS, 47, 17); // en haut, entre x 12 et 56, sous le badge (y < 8)
    stamp(TREE, 4, 34); stamp(SHEEP, 15, 39); stamp(GRASS, 26, 42); stamp(BIRD, 20, 29); // à gauche de la fenêtre (x 0 à 31)
    stamp(HOUSE, 41, 30); stamp(SHEEP, 55, 36, true); stamp(BIRD, 60, 25); // à droite (x 37 à 67)
    const col = { a: n ? '#7A2380' : '#D9BDEE', b: n ? '#35206F' : '#E7CFF5' };
    return {
      wall: pxTile(W, H, (x, y) => col[cell[x + ',' + y]] || (n ? '#241050' : '#FBE9FF')),
      floor: boards(6, n ? '#201246' : '#E7CFF5', n ? '#150B31' : '#D9BDEE'), plinthe: n ? '#FF8FE6' : '#D9BDEE', glow: n && 'rgba(255, 143, 230, .4)',
    };
  },
  // tableauNoir, herbier et memphis : même tuile de 68 × 72 et mêmes zones que liege, circuit et jouy (haut entre x 12 et 56, x 0 à 31 et 37 à 67 de chaque côté de la fenêtre)
  tableauNoir: n => { // ardoise à la craie : formules, schémas, flèches et étoiles ; le cadre en bois est un calque à part, en haut du mur
    const W = 68, H = 72, cell = {}, set = (x, y, c) => { cell[(x + W) % W + ',' + (y + H) % H] = c; };
    const bg = n ? mixHex('#2D1A62', '#22A783', .12) : mixHex(mixHex('#22A783', '#7A2380', .35), '#D9BDEE', .2), dust = mixHex(bg, n ? '#8FF0FF' : '#FFF7FE', .12);
    const [w, p, c] = n ? ['#4FE3FF', '#FF4FD8', '#8FF0FF'] : ['#FFF7FE', '#F4B5E8', '#BFF6FF']; // craie blanche, rose et bleue ; néon la nuit
    const stamp = (s, x0, y0, col) => s.forEach((r, j) => [...r].forEach((ch, i) => ch === '#' && set(x0 + i, y0 + j, col)));
    const line = (x0, y0, x1, y1, col) => { const m = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= m; i++) set(Math.round(x0 + (x1 - x0) * i / m), Math.round(y0 + (y1 - y0) * i / m), col); };
    const STAR = ['..#..', '.###.', '#####', '.###.', '.#.#.'], ARROW = ['....#..', '.....#.', '#######', '.....#.', '....#..'];
    stamp(['....##.....#...##.........##', '.....#.....#....#..........#', '.##.#...#..##..#..###..##.#.', '#.#.##.###.#.#.##.....#...##', '#.#.....#..#.#....###.#.....', '.##........##..........##...'], 14, 10, w); // a²+b²=c²
    line(46, 9, 46, 17, c); line(46, 17, 55, 17, c); line(46, 9, 55, 17, c); set(47, 16, c); set(48, 16, c); set(48, 15, c); // son triangle rectangle
    stamp(ARROW, 18, 18, p);
    line(4, 27, 4, 45, w); line(4, 41, 28, 41, w); stamp(['.#.', '#.#'], 3, 27, w); stamp(['#.', '.#', '#.'], 28, 40, w); // un graphique : axes fléchés…
    const sine = u => 35 - Math.round(4 * Math.sin(u * Math.PI / 5.5));
    for (let u = 0; u < 21; u++) line(6 + u, sine(u), 7 + u, sine(u + 1), p); // … et une sinusoïde
    stamp(STAR, 20, 52, c); stamp(STAR, 8, 58, w);
    stamp(['..................##', '###................#', '#...###.####...##.#.', '##......#.#.#.#...##', '#...###.#.#.#.#.....', '###.....#.#.#..##...'], 40, 28, w); // E=mc²
    for (let a = 0; a < 40; a++) set(56 + Math.round(5 * Math.cos(a * Math.PI / 20)), 46 + Math.round(5 * Math.sin(a * Math.PI / 20)), p); // un cercle et son rayon
    set(56, 46, w); line(57, 46, 60, 46, w);
    stamp(ARROW, 40, 50, c); stamp(STAR, 44, 60, p);
    return {
      wall: `${pxURL(16, 4, (x, y) => !y || y === 3 ? (n ? '#201246' : '#E8943A') : y === 1 ? (n ? '#7A2380' : '#FFD99A') : x % 8 === 5 ? (n ? '#35206F' : '#E8943A') : n ? '#4B1A72' : '#FFC46B')} 0 0 / ${16 * PX_EM}em ${4 * PX_EM}em repeat-x, `
        + pxTile(W, H, (x, y) => { const k = cell[x + ',' + y];
          if (k) return hash2(x, y) % 5 ? k : mixHex(k, bg, .5); // la craie s'accroche mal : quelques pixels à moitié effacés
          return hash2(x, y) % 23 && !(((x - 50) / 11) ** 2 + ((y - 66) / 3) ** 2 < 1 && hash2(y, x) % 3) ? bg : dust; }), // poussière de craie, un coup d'éponge sous la fenêtre
      floor: boards(6, n ? '#241050' : '#E7CFF5', n ? '#150B31' : '#D9BDEE'), plinthe: n ? '#4FE3FF' : '#E8943A', glow: n && 'rgba(79, 227, 255, .45)', // la plinthe sert de rebord à craies
    };
  },
  herbier: n => { // planches d'herbier : une plante séchée par feuille de papier, scotchée aux coins du haut, une étiquette en bas à droite
    const PLANTS = [
      ['....l....', '...lsl...', '..l.s.l..', '...lsl...', '.ll.s.ll.', '...lsl...', '.ll.s.ll.', '....s....', '....s....'], // fougère
      ['.p.p...', 'ppcpp..', '.p.p...', '..s....', '..s.ll.', '..sll..', 'ls.....', '.ls....', '..s....'], // fleur
      ['...l...', '..lll..', '.lllll.', '.llvll.', 'lllvlll', '.llvll.', '..lvl..', '...v...', '...s...'], // feuille
      ['..q..', '.q.q.', '..q..', '.qsq.', '..s..', '.qsq.', '..s..', '..s..', '..s..'], // lavande
    ];
    const SHEETS = [[14, 8, 13, 14, 0], [38, 9, 12, 13, 1], [3, 27, 13, 16, 2], [18, 42, 12, 14, 3], [40, 28, 12, 15, 3], [54, 41, 12, 15, 0]]; // x, y, largeur, hauteur, plante ; rien sous la fenêtre (y > 57)
    const col = { l: '#4FE3B0', s: '#22A783', v: '#22A783', p: '#FF8FE6', c: '#FFC46B', q: n ? '#F4B5E8' : '#C9A6E4' }; // feuille, tige, nervure, pétale, cœur, lavande
    const paper = n ? '#35206F' : '#FFF7FE', tape = n ? '#7A2380' : '#FFD99A', bg = n ? '#241050' : '#E7CFF5';
    return {
      wall: pxTile(68, 72, (x, y) => {
        for (const [a, b, w, h, k] of SHEETS) {
          const u = x - a, v = y - b;
          if ((v === -1 || v === 0) && (u >= 0 && u < 3 || u >= w - 3 && u < w)) return tape; // deux bouts de scotch
          if (u >= 0 && v >= 0 && u < w && v < h) {
            const lu = u - (w - 8), lv = v - (h - 4); // l'étiquette, 7 × 3 : un cadre et un trait
            if (lu >= 0 && lv >= 0 && lu < 7 && lv < 3) return lv !== 1 || !lu || lu === 6 ? (n ? '#FF8FE6' : '#F4B5E8') : lu < 5 ? (n ? '#D9BDEE' : '#C9A6E4') : n ? '#2D1A62' : '#FFF7FE';
            const P = PLANTS[k], pu = u - (w - P[0].length >> 1), pv = v - 2, ch = P[pv]?.[pu];
            return col[ch] || paper;
          }
          if (u >= 1 && v >= 1 && u <= w && v <= h) return n ? '#150B31' : '#D9BDEE'; // ombre de la planche
        }
        return hash2(x, y) % 19 ? bg : n ? '#2D1A62' : '#D9BDEE'; // une toile de lin
      }),
      floor: boards(6, n ? '#201246' : '#FFD99A', n ? '#150B31' : '#FFC46B'), plinthe: n ? '#4FE3B0' : '#E8943A', glow: n && 'rgba(79, 227, 176, .4)',
    };
  },
  memphis: n => { // années 80 : zigzags, triangles, demi-cercles, anneaux, grilles de points, et des confettis partout sauf sous le minuteur et le badge
    const W = 68, H = 72, cell = {}, set = (x, y, c) => { cell[(x + W) % W + ',' + (y + H) % H] = c; };
    const m = '#FF4FD8', cy = '#4FE3FF', am = '#FFC46B', ink = n ? '#7A2380' : '#2D1A62';
    const zig = (x0, y0, len, c) => { for (let i = 0; i < len; i++) { const y = y0 + [0, 1, 2, 1][i % 4]; set(x0 + i, y, c); set(x0 + i, y + 1, c); } };
    const tri = (x0, y0, s, c, hollow) => { for (let j = 0; j < s; j++) for (let i = -j; i <= j; i++) if (!hollow || j === s - 1 || Math.abs(i) === j) set(x0 + i, y0 + j, c); };
    const half = (cx, cy0, r, c, down) => { for (let j = 0; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + r) set(cx + i, cy0 + (down ? j : -j), c); };
    const ring = (cx, cy0, r, c) => { for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) if (Math.abs(Math.hypot(i, j) - r) < .6) set(cx + i, cy0 + j, c); };
    const grid = (x0, y0, a, b, c) => { for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) set(x0 + 2 * i, y0 + 2 * j, c); };
    const free = (x, y) => y >= 8 && !(y < 23 && (x >= 57 || x <= 11)); // ni le badge ni le minuteur
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (free(x, y) && free(x + 1, y + 1) && hash2(x, y) % 113 === 0) { // les confettis : un trait de 2 pixels
      const h = hash2(y, x), c = [m, cy, am][h % 3]; set(x, y, c); h & 4 ? set(x + 1, y, c) : set(x, y + 1, c);
    }
    zig(14, 10, 13, cy); tri(34, 10, 6, m); half(48, 16, 5, am); grid(16, 17, 5, 2, ink); // en haut
    half(8, 29, 5, cy, true); tri(23, 26, 5, am, true); zig(3, 40, 17, m); grid(22, 44, 5, 3, ink); ring(8, 51, 3, m); tri(25, 52, 4, cy); // à gauche de la fenêtre
    grid(40, 27, 4, 4, ink); zig(50, 29, 14, am); tri(45, 38, 6, cy); half(60, 44, 5, m, true); ring(42, 51, 3, am); zig(52, 53, 12, cy); // à droite ; sous la fenêtre (y > 57), rien que des confettis
    return {
      wall: pxTile(W, H, (x, y) => cell[x + ',' + y] || (n ? '#241050' : '#FBE9FF')),
      floor: pxTile(8, 8, (x, y) => (x + y) % 8 < 2 ? (n ? '#35206F' : '#F4B5E8') : n ? '#201246' : '#E7CFF5'), plinthe: n ? '#FF4FD8' : '#2D1A62', glow: n && 'rgba(255, 79, 216, .45)',
    };
  },
  // labo et etabli : même tuile de 68 × 72 et mêmes zones que memphis ; crayons : un calque collé en bas du mur, comme le comptoir du Café
  labo: n => { // carreaux pâles, un tableau périodique sans lettres en haut, une étagère de verrerie de chaque côté de la fenêtre ; la nuit, les liquides luisent
    const W = 68, H = 72, cell = {}, glow = {}, set = (x, y, c) => { cell[(x + W) % W + ',' + (y + H) % H] = c; };
    const L = n ? ['#4FE3B0', '#FF4FD8', '#4FE3FF', '#FFC46B'] : ['#4FE3B0', '#FF8FE6', '#4FE3FF', '#FFC46B'], bg = n ? '#201246' : '#D9F7FF', glass = n ? '#4B1A72' : '#C9A6E4'; // liquides menthe, rose, cyan, ambre
    const ERLEN = ['...kkk...', '...geg...', '...geg...', '..geeeg..', '..geeeg..', '.glllllg.', '.ghllllg.', 'glllllllg', 'glllllllg', '.ggggggg.'];
    const FLASK = ['..geg..', '..geg..', '..geg..', '.geeeg.', 'geeeeeg', 'glllllg', 'ghllllg', 'glllllg', '.glllg.', '..ggg..'];
    const BEAKER = ['geeeeeg', 'geeeeeg', 'glllllg', 'ghllllg', 'glllllg', 'glllllg', 'ggggggg'];
    const RACK = ['.geg.geg.geg.', '.geg.geg.geg.', 'rrrrrrrrrrrrr', 'rgag.geg.gegr', 'rgag.gbg.gegr', 'rgag.gbg.gcgr', 'rgag.gbg.gcgr', 'r.g...g...g.r']; // trois tubes à essai
    const stamp = (s, x0, y0, d) => s.forEach((r, j) => [...r].forEach((ch, i) => { // d : le numéro du liquide (un par tube pour le portoir)
      if (ch !== '.') set(x0 + i, y0 + j, 'abcl'.includes(ch) ? d['abcl'.indexOf(ch) % 3] : ch === 'h' ? 'h' + d[0] : ch);
    }));
    const shelf = (a, b, y) => { for (let x = a; x <= b; x++) { set(x, y, 's'); set(x, y + 1, 'S'); } for (const x of [a + 2, b - 2]) for (let j = 2; j < 5; j++) set(x, y + j, 'S'); };
    const bubbles = (x, y, d) => { set(x, y, 'o' + d); set(x + 1, y - 2, 'o' + d); };
    for (let y = 8; y <= 22; y++) for (let x = 12; x <= 56; x++) set(x, y, x === 12 || x === 56 || y === 8 || y === 22 ? 'F' : 'B'); // le tableau, entre le badge et le minuteur
    const TAB = n ? ['#FF4FD8', '#FFC46B', '#4FE3FF', '#4FE3B0', '#FF8FE6'] : ['#FF8FE6', '#FFD99A', '#8FF0FF', '#4FE3B0', '#D9BDEE'];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 14; c++) if (r === 3 || (r ? c < 2 || c > 7 : !c || c === 13)) { // la forme du tableau périodique, des cases de 2 × 2 sans lettres
      const k = TAB[!c ? 0 : c < 2 ? 1 : c < 8 ? 2 : c < 13 ? 3 : 4], v = n ? mixHex(k, '#150B31', .45) : mixHex(k, '#FFF7FE', .2);
      for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) set(14 + 3 * c + i, 10 + 3 * r + j, v);
    }
    shelf(1, 30, 46); stamp(ERLEN, 1, 36, '0'); stamp(RACK, 11, 38, '132'); stamp(BEAKER, 24, 39, '1'); bubbles(26, 37, '1'); // à gauche de la fenêtre
    shelf(38, 66, 42); stamp(FLASK, 39, 32, '2'); bubbles(41, 30, '2'); stamp(BEAKER, 48, 35, '3'); stamp(ERLEN, 57, 32, '0'); // à droite ; rien sous la fenêtre (y > 57)
    const liq = k => /^[0-3]$/.test(k), at = (x, y) => cell[(x + W) % W + ',' + (y + H) % H];
    if (n) for (const [p, k] of Object.entries(cell)) if (liq(k)) { const [x, y] = p.split(',').map(Number); // un halo autour du verre
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (Math.abs(i) + Math.abs(j) <= 2 && !at(x + i, y + j)) glow[(x + i + W) % W + ',' + (y + j + H) % H] = k; }
    const NAMED = { e: n ? '#241050' : '#FFF7FE', k: n ? '#35206F' : '#E8943A', r: n ? '#35206F' : '#FFD99A', s: n ? '#4B1A72' : '#FFF7FE', S: n ? '#2D1A62' : '#C9A6E4', F: n ? '#4B1A72' : '#C9A6E4', B: n ? '#150B31' : '#FFF7FE' };
    const colour = (x, y, k) => {
      if (k[0] === '#') return k;
      if (liq(k)) return L[k];
      if (k[0] === 'h') return mixHex(L[k[1]], '#FFF7FE', .55); // le reflet
      if (k[0] === 'o') return n ? L[k[1]] : mixHex(L[k[1]], bg, .35); // des bulles
      if (k === 'g') { const d = n && [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([i, j]) => at(x + i, y + j)).find(liq); return d ? mixHex(L[d], glass, .5) : glass; } // la nuit, le verre prend la couleur du liquide
      return NAMED[k];
    };
    return {
      wall: pxTile(W, H, (x, y) => { const k = cell[x + ',' + y], g = glow[x + ',' + y];
        return k ? colour(x, y, k) : g ? mixHex(L[g], bg, .78) : x % 17 === 0 || y % 18 === 0 ? (n ? '#241050' : '#BFF6FF') : bg; }),
      floor: pxTile(12, 12, (x, y) => !x || !y ? (n ? '#150B31' : '#D9BDEE') : n ? '#241050' : '#E7CFF5'), plinthe: n ? '#4FE3B0' : '#8FF0FF', glow: n && 'rgba(79, 227, 176, .45)',
    };
  },
  etabli: n => { // panneau perforé (un trou tous les 4 px), des outils pendus à une cheville, chacun dans sa silhouette peinte ; établi en bois au sol
    const W = 68, H = 72, cell = {}, ring = {}, pegs = [], set = (x, y, c) => { cell[(x + W) % W + ',' + (y + H) % H] = c; };
    const T = {
      marteau: ['mmmmmm...', 'mmmmmmmm.', 'mmmmmm..m', '..hh.....', '..hh.....', '..hh.....', '..hh.....', '..dd.....', '..dd.....', '..dd.....', '..dd.....'],
      cle: ['c...c', 'c...c', 'cc.cc', '.ccc.', '..c..', '..c..', '..c..', '..c..', '..c..', '.ccc.', 'cc.cc', 'cc.cc', '.ccc.'],
      ciseaux: ['ppp.ppp', 'p.p.p.p', 'ppp.ppp', '.p...p.', '..pdp..', '..mmm..', '..m.m..', '..m.m..', '..m.m..', '..m.m..'],
      pinceau: ['vvv', 'v.v', 'vvv', '.v.', '.v.', '.v.', '.v.', '.v.', 'mmm', 'mmm', 'bbb', 'bbb', 'bbb', '.b.'],
      metre: ['.yyyyy...', 'yyyyyyy..', 'yykkkyy..', 'yyk.kyy..', 'yykkkyy..', 'yyyyyyyww', '.yyyyy..w'], // mètre ruban, le ruban qui dépasse
      regle: Array.from({ length: 22 }, (_, j) => (j % 2 ? 'r' : 'k') + (j % 4 ? 'r' : 'k') + 'r'), // graduations tous les 2 px, plus longues tous les 4
    };
    const C = n ? { m: '#7A2380', h: '#4B1A72', d: '#35206F', c: '#7A2380', p: '#4B1A72', v: '#4B1A72', b: '#7A2380', y: '#4B1A72', k: '#7A2380', w: '#7A2380', r: '#4B1A72' }
      : { m: '#8FF0FF', h: '#FFC46B', d: '#FF8FE6', c: '#4FE3FF', p: '#FF4FD8', v: '#4FE3B0', b: '#FF8FE6', y: '#FFC46B', k: '#E8943A', w: '#FFD99A', r: '#FFD99A' };
    const hang = (t, hx, y0) => { const s = T[t], x0 = hx - (s[0].length >> 1); // hx, y0 - 1 : un trou du panneau (x et y ≡ 2 modulo 4), où est la cheville
      s.forEach((r, j) => [...r].forEach((ch, i) => ch !== '.' && set(x0 + i, y0 + j, ch))); pegs.push([hx, y0 - 1]); };
    hang('marteau', 18, 11); hang('metre', 34, 11); hang('ciseaux', 50, 11); // en haut, entre le badge et le minuteur
    hang('regle', 6, 31); hang('cle', 14, 31); hang('pinceau', 22, 31); // à gauche de la fenêtre
    hang('cle', 42, 31); hang('marteau', 54, 31); hang('regle', 62, 31); hang('metre', 50, 47); // à droite ; rien sous la fenêtre
    for (const p of Object.keys(cell)) { const [x, y] = p.split(',').map(Number); // la silhouette peinte autour de chaque outil
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = (x + i + W) % W + ',' + (y + j + H) % H; if (!cell[q]) ring[q] = 1; } }
    for (const [x, y] of pegs) set(x, y, 'P');
    const bd = n ? '#241050' : '#FBE9FF', hole = n ? mixHex('#4FE3FF', bd, .75) : '#D9BDEE', paint = n ? mixHex('#FF4FD8', bd, .5) : '#F4B5E8', peg = n ? '#4FE3FF' : '#C9A6E4';
    return {
      wall: pxTile(W, H, (x, y) => { const k = cell[x + ',' + y]; return k === 'P' ? peg : k ? C[k] : ring[x + ',' + y] ? paint : x % 4 === 2 && y % 4 === 2 ? hole : bd; }),
      floor: pxTile(32, 16, (x, y) => { const s = y >> 2; // le plateau de l'établi : des lattes de 4 px aux joints décalés, un peu de sciure
        if (y % 4 === 3 || x === (s * 13 + 5) % 32) return n ? '#150B31' : '#E8943A';
        if (hash2(x, y) % 89 === 0) return n ? '#4B1A72' : mixHex('#FFD99A', '#FFF7FE', .5); // de la sciure
        return s % 2 ? (n ? '#2D1A62' : '#FFC46B') : n ? '#35206F' : '#FFD99A'; }),
      plinthe: n ? '#4FE3FF' : '#E8943A', glow: n && 'rgba(79, 227, 255, .4)',
    };
  },
  crayons: n => { // de grands crayons debout côte à côte au bas du mur, pointes taillées en haut ; au-dessus, un papier à dessin calme
    const P = [['#FF8FE6', '#FF4FD8'], ['#4FE3FF', '#4FE3FF'], ['#FFC46B', '#FFC46B'], ['#4FE3B0', '#4FE3B0'], ['#C9A6E4', '#FF8FE6'], ['#FF4FD8', '#FF4FD8'], ['#8FF0FF', '#8FF0FF'], ['#F4B5E8', '#FF8FE6']]; // [corps le jour, mine néon la nuit]
    const TOP = [2, 0, 3, 1, 4, 1, 0, 2], V = ['#35206F', '#4B1A72', '#2D1A62'], bg = n ? '#241050' : '#FBE9FF', BH = 26; // 8 crayons de 8 px : une bande de 64 × 26
    const free = (x, y) => y >= 8 && y < 44 && !(y < 23 && (x >= 57 || x <= 11)); // pas de trait sous le badge, sous le minuteur ni derrière les crayons
    const band = (x, y) => {
      const i = x >> 3, u = x & 7, r = y - TOP[i], [day, neon] = P[i], body = n ? V[i % 3] : day, d = Math.abs(u - 3);
      const lead = n ? neon : mixHex(day, '#7A2380', .2), wood = n ? (u > 3 ? '#4B1A72' : '#7A2380') : u > 3 ? '#FFC46B' : '#FFD99A', halo = n && mixHex(neon, bg, .65);
      if (u === 7) return ''; // le papier entre deux crayons
      if (r < 0) return r === -1 && !d && halo || '';
      if (r < 2) return d <= r ? lead : d === r + 1 && halo || ''; // la mine, un halo néon la nuit
      if (r < 6) return d <= [1, 2, 2, 3][r - 2] ? wood : ''; // le bois taillé
      if (r === 6 && u % 2) return wood; // le bord festonné de la peinture
      if (y === BH - 6) return n ? neon : mixHex(body, '#2D1A62', .25); // l'anneau de la marque
      return !u ? mixHex(body, '#2D1A62', .3) : u < 3 ? (n ? mixHex(body, '#7A2380', .4) : mixHex(body, '#FFF7FE', .35)) : u < 5 ? body : mixHex(body, '#2D1A62', n ? .25 : .15); // six pans : clair, moyen, sombre
    };
    return {
      wall: `${pxURL(64, BH, band)} 0 100% / ${64 * PX_EM}em ${BH * PX_EM}em repeat-x, ` + pxTile(68, 72, (x, y) => { // quelques petits traits de crayon sur le papier (tuile de 68 × 72 comme memphis)
        const m = [0, 1, 2].map(i => [(x - i + 68) % 68, y + i]).find(([a, b]) => free(a, b) && hash2(a, b) % 271 === 0);
        return m ? mixHex(P[(hash2(...m) >>> 9) % 8][+n], bg, n ? .7 : .6) : bg; }),
      floor: boards(6, n ? '#2D1A62' : '#FFD99A', n ? '#150B31' : '#FFC46B'), plinthe: n ? '#FF4FD8' : '#FF8FE6', glow: n && 'rgba(255, 79, 216, .4)',
    };
  },
  // beton et timbres : tuile de 68 × 72 et mêmes zones que memphis (badge : x ≤ 26, y < 8 ; minuteur : x ≥ 57, y < 12 ; fenêtre : x ≥ 32 puis x < 37, y de 22 à 57)
  beton: n => { // béton banché : panneaux de coffrage de 34 × 24 aux joints réguliers, trous de banches en grille, empreintes de planches et bullage ; sol en résine lisse
    const grey = mixHex(mixHex('#D9BDEE', '#D9F7FF', .35), '#FFD99A', .15), ink = '#2D1A62'; // un gris tiré vers les violets clairs
    const hole = (u, v) => (u === 7 || u === 8 || u === 24 || u === 25) && (v === 5 || v === 6 || v === 16 || v === 17);
    return {
      wall: pxTile(68, 72, (x, y) => {
        const u = x % 34, v = y % 24, k = hash2(x / 34 | 0, y / 24 | 0) % 3, h = hash2(x, y), hidden = y < 12 && (x <= 26 && y < 8 || x >= 57); // ni sous le badge ni sous le minuteur
        const tone = n ? ['#241050', '#2D1A62', '#201246'][k] : mixHex(grey, '#FFF7FE', k * .15); // chaque panneau sa nuance
        if (u === 33 || v === 23) return n ? '#110927' : mixHex(grey, ink, .25); // le joint
        if (u === 0 || v === 0) return n ? '#35206F' : mixHex(grey, '#FFF7FE', .6); // l'arête éclairée du panneau
        if (!hidden && hole(u, v)) return n ? '#110927' : mixHex(grey, ink, .45); // trou de banche
        if (!hidden && (hole(u - 1, v) || hole(u, v - 1) || hole(u - 1, v - 1))) return n ? '#4B1A72' : mixHex(grey, '#FFF7FE', .7); // son bord éclairé
        const dy = v - (v < 12 ? 6 : 17); // une coulure sous certains trous
        if (!hidden && (u === 7 || u === 24) && dy > 1 && dy <= hash2(x / 17 | 0, y / 12 | 0) % 5) return n ? '#201246' : mixHex(tone, ink, .1);
        if (v % 6 === 3 && hash2(x >> 2, y) % 3) return n ? mixHex(tone, '#110927', .3) : mixHex(tone, ink, .06); // l'empreinte des planches
        return h % 61 === 0 ? (n ? '#150B31' : mixHex(tone, ink, .2)) : h % 83 === 0 ? (n ? '#35206F' : mixHex(tone, '#FFF7FE', .5)) : tone; // le bullage
      }),
      floor: pxTile(32, 16, (x, y) => { const s = ((x - 2 * y) % 32 + 32) % 32; // résine lisse : un reflet en biais, de rares grains
        const base = n ? '#201246' : mixHex(grey, '#C9A6E4', .45);
        return s < 2 ? mixHex(base, n ? '#4B1A72' : '#FFF7FE', .35) : hash2(x, y) % 67 === 0 ? mixHex(base, n ? '#110927' : ink, .12) : base; }),
      plinthe: n ? '#4FE3FF' : mixHex(grey, ink, .35), glow: n && 'rgba(79, 227, 255, .5)',
    };
  },
  timbres: n => { // un album : des timbres dentelés épinglés en rangées clairsemées, chacun sa petite image, un coin oblitéré par un tampon ondulé
    const W = 68, H = 72, cell = {}, solid = {}, key = (x, y) => (x + W) % W + ',' + (y + H) % H;
    const paper = n ? '#241050' : mixHex('#FFF7FE', '#FFD99A', .4), frame = n ? '#35206F' : '#FFF7FE', ink = n ? '#7A2380' : '#4B1A72';
    const IMG = { // 7 × 8 ; a, b, c, d : les couleurs du dessin
      fleur: ['.a.a.a.', '.abaaa.', '.aaaaa.', '..aaa..', '...c...', '.c.c.c.', '..ccc..', '...c...'], // une tulipe
      oiseau: ['....aa.', '....bac', 'a..aaa.', 'aaaaaa.', '.aaaaa.', '..aaa..', '..c.c..', '.......'],
      montagne: ['.....cc', '..b..cc', '.bab...', '.aaa.b.', 'aaaabab', 'aaaaaaa', 'aaaaaaa', 'aaaaaaa'],
      coeur: ['.......', '.aa.aa.', 'abaaaaa', 'aaaaaaa', '.aaaaa.', '..aaa..', '...a...', '.......'],
      etoile: ['...a...', '...a...', 'aaabaaa', '.aaaaa.', '..aaa..', '.aa.aa.', '.a...a.', '.......'],
      bateau: ['...d...', '...da..', '...daa.', '...daaa', '...d...', 'bbbbbbb', '.bbbbb.', 'c.c.c.c'],
    };
    const neon = { a: '#FF4FD8', b: '#FFF7FE', c: '#4FE3B0' };
    const COL = { // le fond de l'image et les couleurs du dessin, le jour
      fleur: { bg: '#D9F7FF', a: '#FF8FE6', b: '#FBE9FF', c: '#22A783' }, oiseau: { bg: '#F4B5E8', a: '#4FE3FF', b: '#2D1A62', c: '#FFC46B' },
      montagne: { bg: '#BFF6FF', a: '#8E5BB5', b: '#FFF7FE', c: '#FFC46B' }, coeur: { bg: '#FFD99A', a: '#FF4FD8', b: '#FBE9FF' },
      etoile: { bg: '#E7CFF5', a: '#FFC46B', b: '#FFF7FE' }, bateau: { bg: '#BFF6FF', a: '#FFF7FE', b: '#FF4FD8', c: '#4FE3FF', d: '#7A2380' },
    };
    const NIGHT = { // la nuit : fonds violets, dessins néon
      fleur: { bg: '#201246', ...neon }, oiseau: { bg: '#2D1A62', a: '#4FE3FF', b: '#FFF7FE', c: '#FFC46B' }, montagne: { bg: '#150B31', a: '#4FE3FF', b: '#FFF7FE', c: '#FFC46B' },
      coeur: { bg: '#2D1A62', a: '#FF4FD8', b: '#FFF7FE' }, etoile: { bg: '#201246', a: '#FFC46B', b: '#FFF7FE' }, bateau: { bg: '#150B31', a: '#4FE3FF', b: '#FF4FD8', c: '#4FE3FF', d: '#FFC46B' },
    };
    const PIN = n ? ['#4FE3FF', '#FF4FD8', '#FFC46B'] : ['#FF4FD8', '#4FE3FF', '#FFC46B'];
    const stamp = (img, x0, y0, mx, my, p) => { // 13 × 15 : dentelure (une dent sur deux), marge blanche, image ; (mx, my) : le coin du tampon (0 ou 1)
      const C = (n ? NIGHT : COL)[img];
      for (let j = 0; j < 15; j++) for (let i = 0; i < 13; i++) {
        const edge = !i || i === 12 || !j || j === 14;
        if (edge && (i + j) % 2 === 0) continue; // les trous de la perforation
        const m = IMG[img][j - 4]?.[i - 3];
        solid[key(x0 + i, y0 + j)] = 1; cell[key(x0 + i, y0 + j)] = edge || i === 1 || i === 11 || j === 1 || j === 13 ? frame : m && m !== '.' ? C[m] : C.bg;
      }
      const cx = x0 + (mx ? 11 : 1), cy = y0 + (my ? 11 : 3), s = mx ? 1 : -1; // le tampon : deux vagues sur le coin, qui débordent un peu
      for (const w of [-2, 2]) for (let i = -4; i < 4; i++) { const k = key(cx + s * i, cy + w + [0, 1, 1, 1, 0, -1, -1, -1][(i + 8) % 8]); cell[k] = mixHex(cell[k] || paper, ink, n ? .6 : .4); }
      cell[key(x0 + 6, y0)] = mixHex(p, '#FFF7FE', .5); cell[key(x0 + 7, y0)] = cell[key(x0 + 6, y0 + 1)] = p; cell[key(x0 + 7, y0 + 1)] = mixHex(p, ink, .4); // l'épingle, à cheval sur la dentelure
    };
    stamp('fleur', 14, 8, 1, 0, PIN[0]); stamp('bateau', 40, 8, 0, 1, PIN[1]); // en haut, entre le badge et le minuteur
    stamp('oiseau', 3, 26, 1, 1, PIN[2]); stamp('coeur', 16, 42, 0, 0, PIN[1]); // à gauche de la fenêtre
    stamp('montagne', 41, 26, 1, 0, PIN[0]); stamp('etoile', 53, 42, 0, 1, PIN[2]); // à droite ; rien sous la fenêtre
    const shadow = n ? '#150B31' : mixHex(paper, '#7A2380', .18);
    return {
      wall: pxTile(W, H, (x, y) => cell[x + ',' + y] || (solid[key(x - 1, y - 1)] ? shadow : hash2(x, y) % 53 === 0 ? mixHex(paper, n ? '#4B1A72' : '#E8943A', .12) : paper)), // l'ombre du timbre, les fibres du papier
      floor: boards(6, n ? '#2D1A62' : '#FFD99A', n ? '#150B31' : '#FFC46B'), plinthe: n ? '#FF4FD8' : '#C9A6E4', glow: n && 'rgba(255, 79, 216, .4)',
    };
  },
  azulejos: n => { // carreaux de faïence de 16 px : une fleur au centre, des diagonales qui se croisent en X sur les joints (un treillis) ; en haut, des carreaux blancs et une frise
    const Q = ['bcaaaa.c', 'caaa...', '......', 'cc...', '....', 'a.c', 'ac', 'a']; // un huitième du carreau : ligne p, colonne q - p (p ≤ q : écarts au centre)
    const C = n ? { a: mixHex('#4FE3FF', '#241050', .25), b: '#FF4FD8', c: '#4B1A72' } : { a: mixHex(mixHex('#4B1A72', '#4FE3FF', .45), '#FFF7FE', .2), b: '#2D1A62', c: '#8FF0FF' };
    const bg = n ? '#241050' : '#FFF7FE', joint = n ? '#150B31' : mixHex('#D9BDEE', '#FFF7FE', .5);
    const tile = (x, y) => { const u = x % 16, v = y % 16; if (u === 15 || v === 15) return joint;
      const dx = Math.abs(u - 7), dy = Math.abs(v - 7), m = Q[Math.min(dx, dy)][Math.abs(dx - dy)]; return m === '.' ? bg : C[m]; };
    const frise = (x, y) => { const u = x % 8, d = Math.hypot(u - 3.5, y - 4.5); // des médaillons en chaîne entre deux filets
      if (x % 16 === 15) return joint;
      if (y === 0 || y === 9) return C.a;
      if (Math.abs(d - 2.6) < .6) return C.a; if (d < 1.6) return C.c;
      return (u === 7 || u === 0) && (y === 4 || y === 5) ? C.c : bg; };
    const top = 12, fh = 10, at = e => `${e * PX_EM}em`; // carreaux blancs sous le badge et le minuteur, frise juste au-dessus de la fenêtre
    return {
      wall: `${pxURL(16, fh, frise)} 0 ${at(top)} / ${at(16)} ${at(fh)} repeat-x, ${pxURL(16, top, (x, y) => x % 16 === 15 ? joint : bg)} 0 0 / ${at(16)} ${at(top)} repeat-x, `
        + `${pxURL(16, 16, tile)} 0 ${at(top + fh)} / ${at(16)} ${at(16)}`,
      floor: pxTile(16, 16, (x, y) => ((x >> 3) + (y >> 3)) % 2 ? (n ? '#2D1A62' : '#D9F7FF') : n ? '#201246' : '#FFF7FE'),
      plinthe: n ? '#4FE3FF' : C.a, glow: n && 'rgba(79, 227, 255, .5)',
    };
  },
  // nuancier, graffiti et marbre : tuile de 68 × 72 et mêmes zones que memphis
  nuancier: n => { // des bandes de nuancier épinglées : 4 ou 5 pastilles d'une teinte du clair au foncé, un trou en haut, un trait d'étiquette en bas
    const W = 68, H = 72, cell = {}, solid = {}, key = (x, y) => (x + W) % W + ',' + (y + H) % H;
    const bg = n ? '#201246' : mixHex('#FBE9FF', '#D9BDEE', .35), card = n ? '#35206F' : '#FFF7FE', ink = n ? '#4B1A72' : '#D9BDEE';
    const ramp = c => n ? [.82, .64, .45, .22, 0].map(t => mixHex(c, '#241050', t)) : [.72, .48, .25, 0, -1].map(t => t < 0 ? mixHex(c, '#2D1A62', .35) : mixHex(c, '#FFF7FE', t));
    const strip = (x0, y0, c, k, flat) => { // 7 de large (ou de haut si flat) : bord, 3 px pour le trou, k pastilles de 4 px, 3 px pour l'étiquette
      const R = ramp(c), len = 1 + 3 + 5 * k - 1 + 3 + 1;
      for (let a = 0; a < len; a++) for (let b = 0; b < 7; b++) {
        const [x, y] = flat ? [x0 + a, y0 + b] : [x0 + b, y0 + a], s = a - 4, chip = s >= 0 && s % 5 < 4 && s < 5 * k - 1 && b > 0 && b < 6;
        solid[key(x, y)] = 1;
        cell[key(x, y)] = chip ? R[s / 5 | 0] : a === 2 && (b === 3) ? bg : a === len - 3 && b > 1 && b < 5 ? ink : card; // le trou, puis le trait de l'étiquette
      }
    };
    strip(18, 16, '#FF4FD8', 5, 1); // en haut, couchée entre le badge et le minuteur
    strip(4, 26, '#4FE3FF', 5); strip(17, 31, '#FFC46B', 4); // à gauche de la fenêtre
    strip(42, 29, '#4FE3B0', 4); strip(55, 25, '#8E5BB5', 5); // à droite ; rien sous la fenêtre
    const shadow = n ? '#150B31' : mixHex(bg, '#7A2380', .18);
    return {
      wall: pxTile(W, H, (x, y) => cell[x + ',' + y] || (solid[key(x - 1, y - 1)] ? shadow : bg)),
      floor: boards(6, n ? '#2D1A62' : '#FFD99A', n ? '#150B31' : '#FFC46B'), plinthe: n ? '#4FE3FF' : '#C9A6E4', glow: n && 'rgba(79, 227, 255, .4)',
    };
  },
  graffiti: n => { // un mur lisse bombé de grandes formes sans lettres : bulles, étoiles, flèche, cœur, coulures et éclaboussures ; contours épais, néon la nuit
    const W = 68, H = 72, cell = {}, key = (x, y) => (x + W) % W + ',' + (y + H) % H;
    const bg = n ? '#150B31' : '#FBE9FF', ink = '#2D1A62';
    const COL = n ? ['#FF4FD8', '#4FE3FF', '#FFC46B', '#4FE3B0'] : ['#FF8FE6', '#8FF0FF', '#FFC46B', '#4FE3B0'];
    const star = (cx, cy, ro, ri) => (x, y) => { const d = Math.hypot(x - cx, y - cy), k = (((Math.atan2(y - cy, x - cx) + Math.PI / 2) / (2 * Math.PI / 5)) % 1 + 1) % 1;
      return d <= ri + (ro - ri) * Math.abs(2 * k - 1); };
    const disc = (cx, cy, r) => (x, y) => Math.hypot(x - cx, y - cy) <= r;
    const heart = (cx, cy, s) => (x, y) => { const u = (x - cx) / s, v = (cy - y) / s; return (u * u + v * v - 1) ** 3 - u * u * v ** 3 <= 0; };
    const arrow = (x0, x1, cy) => (x, y) => x >= x0 && x <= x1 - 3 && Math.abs(y - cy) <= 1 || x > x1 - 4 && x <= x1 && Math.abs(y - cy) <= x1 - x;
    const drip = (x0, y0, len) => (x, y) => x >= x0 && x <= x0 + 1 && y >= y0 && y <= y0 + len || Math.hypot(x - x0 - .5, y - y0 - len) <= 1.3; // une coulure qui finit en goutte
    const paint = (c, ...fs) => { // fs : les morceaux de la forme ; contour de 2 px, et la nuit un halo autour
      const inside = (x, y) => fs.some(f => f(x, y)), fill = [];
      for (let y = -4; y < H + 4; y++) for (let x = -4; x < W + 4; x++) if (inside(x, y)) fill.push([x, y]);
      const ring = {};
      for (const [x, y] of fill) for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const d = Math.max(Math.abs(i), Math.abs(j)), q = [x + i, y + j];
        if (!inside(...q) && (ring[q] ?? 9) > d) ring[q] = d; }
      for (const [q, d] of Object.entries(ring)) { const [x, y] = q.split(',').map(Number), k = key(x, y);
        if (d <= 2) cell[k] = n ? c : ink; else if (n && !cell[k]) cell[k] = mixHex(c, bg, d === 3 ? .55 : .78); }
      for (const [x, y] of fill) cell[key(x, y)] = n ? mixHex(c, '#2D1A62', .85) : c; // la nuit, l'intérieur reste sombre et le contour néon brille
      return inside;
    };
    const shine = (x, y) => { cell[key(x, y)] = cell[key(x + 1, y)] = cell[key(x, y + 1)] = n ? '#FFF7FE' : '#FFF7FE'; }; // le reflet de la bombe
    paint(COL[1], arrow(16, 36, 17)); paint(COL[2], star(46, 15, 5, 2.5)); // en haut, entre le badge et le minuteur : une flèche et une étoile
    paint(COL[0], disc(10, 33, 5), drip(7, 37, 6), drip(12, 37, 9)); shine(8, 30); // à gauche : une bulle qui coule
    paint(COL[3], heart(23, 48, 4.5), drip(22, 51, 4)); // et un cœur
    paint(COL[2], disc(44, 47, 4)); paint(COL[1], disc(50, 39, 3)); shine(42, 45); shine(49, 38); // à droite : des bulles
    paint(COL[0], star(59, 30, 6, 3), drip(58, 34, 7)); // et une étoile qui coule ; sous la fenêtre (y > 57), que des éclaboussures
    const free = (x, y) => y >= 8 && !(y < 23 && (x >= 57 || x <= 11));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (free(x, y) && !cell[key(x, y)] && hash2(x, y) % 233 === 0) { // des éclaboussures : une tache et ses gouttelettes
      const h = hash2(y, x), c = n ? COL[h % 4] : mixHex(COL[h % 4], ink, .15);
      for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1], ...(h & 8 ? [[-2, -1], [3, 2]] : [[3, -1], [-1, 3]])]) if (!cell[key(x + i, y + j)]) cell[key(x + i, y + j)] = c;
    }
    return {
      wall: pxTile(W, H, (x, y) => cell[x + ',' + y] || (hash2(x, y) % 41 === 0 ? mixHex(bg, n ? '#4B1A72' : '#D9BDEE', .5) : bg)), // un enduit lisse, à peine grenu
      floor: pxTile(16, 16, (x, y) => !x || !y ? (n ? '#110927' : '#C9A6E4') : hash2(x, y) % 23 === 0 ? (n ? '#35206F' : '#FBE9FF') : n ? '#201246' : '#D9BDEE'), // dalles de trottoir
      plinthe: n ? '#FF4FD8' : '#2D1A62', glow: n && 'rgba(255, 79, 216, .45)',
    };
  },
  marbre: n => { // papier marbré : des bandes de couleur ondulées puis peignées ; toutes les ondes ont un nombre entier de périodes par tuile, donc pas de couture
    const W = 68, H = 72, BH = 9, T = 2 * Math.PI; // 4 bandes de 9 px : un motif de 36 px, qui divise 72
    const C = n ? ['#241050', '#2D1A62', '#201246', '#35206F'] : ['#F4B5E8', '#D9F7FF', '#FFD99A', '#E7CFF5'].map(c => mixHex(c, '#FFF7FE', .3));
    const VEIN = n ? ['#FF4FD8', '#4FE3FF'].map(c => mixHex(c, '#2D1A62', .3)) : ['#FFF7FE', mixHex('#D9BDEE', '#7A2380', .2)];
    const band = (x, y) => { const u = x + 3 * Math.sin(T * 2 * y / H); // le peigne tire les bandes de biais
      return (y + 5 * Math.sin(T * u / W) + 3 * Math.sin(T * (3 * u / W + y / H)) + .8 * Math.sin(T * 6 * u / W)) / BH; };
    return {
      wall: pxTile(W, H, (x, y) => { const b = band(x, y), idx = (x, y) => ((Math.floor(band(x, y)) % 4) + 4) % 4, i = idx(x, y), f = b - Math.floor(b);
        if (i !== idx(x, y - 1) || i !== idx(x - 1, y)) return VEIN[i % 2]; // une veine continue d'un pixel à chaque changement de bande (les ondes bouclent, donc y - 1 et x - 1 aussi)
        if (!n && f > .5 && f < .5 + 1 / BH && i % 2) return mixHex(C[i], '#FFF7FE', .45); // un trait peigné au milieu d'une bande sur deux
        return C[i]; }),
      floor: boards(6, n ? '#2D1A62' : '#E7CFF5', n ? '#150B31' : '#D9BDEE'), plinthe: n ? '#4FE3FF' : '#C9A6E4', glow: n && 'rgba(79, 227, 255, .4)',
    };
  },
  // kaleidoscope, vannerie et aquarelle : tuile de 68 × 72 et mêmes zones que memphis (vannerie : une trame fine et douce, partout pareille)
  kaleidoscope: n => { // des rosaces à 8 branches en miroir, faites d'éclats en triangles, sur un fond uni ; chaque éclat a son bord plus foncé (le néon la nuit)
    const W = 68, H = 72, cell = {}, key = (x, y) => (x + W) % W + ',' + (y + H) % H, S = Math.PI / 4;
    const bg = n ? '#241050' : '#FBE9FF', COL = n ? ['#FF4FD8', '#4FE3FF', '#FFC46B', '#4FE3B0'] : ['#FF8FE6', '#8FF0FF', '#FFD99A', '#4FE3B0', '#F4B5E8', '#BFF6FF'];
    const rosace = (cx, cy, R, s) => {
      const cls = (x, y) => { const d = Math.hypot(x - cx, y - cy) / R; if (d >= 1) return -1;
        let t = ((Math.atan2(y - cy, x - cx) % S) + S) % S; if (t > S / 2) t = S - t; // replié en miroir dans 1/16 de tour
        const r = d * 4, k = r | 0; return k * 2 + (t / (S / 2) < r - k ? 0 : 1); }; // 4 anneaux, deux triangles par anneau
      for (let y = cy - R; y <= cy + R; y++) for (let x = cx - R; x <= cx + R; x++) { const c = cls(x, y); if (c < 0) continue;
        const col = COL[(c + s) % COL.length], edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => cls(x + i, y + j) !== c);
        cell[key(x, y)] = Math.hypot(x - cx, y - cy) < 1.2 ? (n ? '#FFF7FE' : '#FFC46B') : edge ? (n ? col : mixHex(col, '#7A2380', .3)) : n ? mixHex(col, '#241050', .74) : col; }
    };
    rosace(34, 15, 6, 0); // en haut, entre le badge et le minuteur
    rosace(15, 37, 10, 1); // à gauche de la fenêtre, au-dessus de l'étagère
    rosace(52, 40, 10, 2); rosace(42, 53, 4, 4); // à droite ; sous la fenêtre, rien
    const free = (x, y) => y >= 8 && !(y < 23 && (x >= 57 || x <= 11));
    return {
      wall: pxTile(W, H, (x, y) => cell[x + ',' + y] || (free(x, y) && hash2(x, y) % 157 === 0 ? (n ? COL[hash2(y, x) % 4] : mixHex(COL[hash2(y, x) % 6], '#7A2380', .15)) : bg)), // quelques paillettes perdues
      floor: pxTile(16, 16, (x, y) => Math.abs((x & 15) - 7.5) + Math.abs((y & 15) - 7.5) < 7 ? (n ? '#2D1A62' : '#E7CFF5') : n ? '#201246' : '#D9BDEE'), // carreaux en losange
      plinthe: n ? '#FF4FD8' : '#C9A6E4', glow: n && 'rgba(255, 79, 216, .4)',
    };
  },
  vannerie: n => { // osier tressé en damier : des paires de brins horizontaux puis verticaux, chaque brin clair au-dessus, foncé au bord et aux bouts qui passent dessous
    const lit = n ? mixHex('#4B1A72', '#7A2380', .6) : mixHex('#FFD99A', '#FFF7FE', .45), base = n ? '#4B1A72' : mixHex('#FFD99A', '#FFC46B', .45);
    const dark = n ? '#35206F' : mixHex('#FFC46B', '#7A2380', .14), hole = n ? '#150B31' : mixHex('#FFC46B', '#7A2380', .32), glint = mixHex('#7A2380', '#FFC46B', .35);
    return {
      wall: pxTile(16, 16, (x, y) => { const hz = ((x >> 3) + (y >> 3)) % 2, a = hz ? x & 7 : y & 7, b = hz ? y & 3 : x & 3; // a : le long du brin ; b : à travers
        if ((x & 7) === 0 && (y & 7) === 0) return hole; // un petit jour entre les tresses
        if (b === 3 || a === 0 || a === 7) return dark;
        if (b === 0) return n && a > 2 && a < 5 && hash2(x >> 3, y >> 2) % 3 === 0 ? glint : lit; // la nuit, un reflet ambre sur un brin sur trois
        return hash2(x, y) % 11 === 0 ? mixHex(base, dark, .5) : base; }), // une fibre
      floor: pxTile(8, 8, (x, y) => ((x < 4 ? x + y : 7 - x + y) & 3) < 2 ? (n ? '#2D1A62' : mixHex('#FFD99A', '#22A783', .18)) : n ? '#201246' : mixHex('#FFC46B', '#22A783', .25)), // jonc de mer en chevrons
      plinthe: n ? '#FFC46B' : mixHex('#FFC46B', '#7A2380', .3), glow: n && 'rgba(255, 196, 107, .3)',
    };
  },
  aquarelle: n => { // des lavis : cœur pâle, tramé vers un ton plus soutenu, bord plus foncé ; des coulures, des éclaboussures, un papier à grain
    const W = 68, H = 72, cell = {}, key = (x, y) => (x + W) % W + ',' + (y + H) % H, B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const bg = n ? '#201246' : '#FFF7FE', COL = n ? ['#FF4FD8', '#4FE3FF', '#FFC46B', '#4FE3B0'] : ['#F4B5E8', '#BFF6FF', '#FFD99A', '#4FE3B0', '#D9BDEE'];
    const tone = (c, k) => n ? [mixHex(c, '#241050', .82), mixHex(c, '#241050', .7), c][k] : [mixHex(c, '#FFF7FE', .7), mixHex(c, '#FFF7FE', .35), mixHex(c, '#7A2380', .18)][k];
    const put = (x, y, c) => { const k = key(x, y); cell[k] = cell[k] && !n ? mixHex(cell[k], c, .5) : c; }; // deux lavis qui se chevauchent se mélangent
    const tache = (cx, cy, R, c, ph, drips = []) => {
      const f = (x, y) => { const a = Math.atan2(y - cy, x - cx); return Math.hypot((x - cx) / 1.25, y - cy) / (R * (1 + .08 * Math.sin(2 * a + ph) + .06 * Math.sin(3 * a + 2 * ph))); }; // une flaque un peu plus large que haute, aux bords irréguliers
      const ins = (x, y) => f(x, y) < 1 || drips.some(([dx, len]) => x === cx + dx && y > cy && y <= cy + R + len) || drips.some(([dx, len]) => Math.hypot(x - cx - dx, y - cy - R - len - 1) < 1.3);
      for (let y = cy - 2 * R; y <= cy + 2 * R + 12; y++) for (let x = cx - 2 * R; x <= cx + 2 * R; x++) { if (!ins(x, y)) continue;
        const v = Math.min(f(x, y), 1), t = (B4[(y & 3) * 4 + (x & 3)] + .5) / 16;
        put(x, y, tone(c, [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => !ins(x + i, y + j)) ? 2 : v < .5 || v < .85 && (v - .5) / .35 < t ? 0 : 1)); }
    };
    tache(29, 15, 5, COL[0], 1); tache(37, 13, 4, COL[1], 4); // en haut, entre le badge et le minuteur
    tache(13, 32, 7, COL[1], 2, [[-3, 4], [2, 8]]); tache(23, 41, 5, COL[2], 5); // à gauche de la fenêtre, au-dessus de l'étagère
    tache(52, 33, 8, COL[n ? 0 : 4], 0, [[1, 7]]); tache(44, 46, 5, COL[n ? 3 : 0], 6); tache(59, 49, 4, COL[2], 2); // à droite ; sous la fenêtre, que des éclaboussures
    const free = (x, y) => y >= 8 && !(y < 23 && (x >= 57 || x <= 11));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (free(x, y) && !cell[key(x, y)] && hash2(x, y) % 211 === 0) { const h = hash2(y, x), c = tone(COL[h % COL.length], 2);
      for (const [i, j] of [[0, 0], ...(h & 8 ? [[1, 0], [-2, 2]] : [[0, 1], [3, -1]])]) if (!cell[key(x + i, y + j)]) cell[key(x + i, y + j)] = c; } // des éclaboussures et leurs gouttelettes
    return {
      wall: pxTile(W, H, (x, y) => cell[x + ',' + y] || (hash2(x, y) % 13 === 0 ? (n ? '#241050' : mixHex('#FBE9FF', '#FFF7FE', .4)) : bg)), // le grain du papier
      floor: boards(6, n ? '#2D1A62' : '#FBE9FF', n ? '#150B31' : '#E7CFF5'), plinthe: n ? '#4FE3FF' : '#D9BDEE', glow: n && 'rgba(79, 227, 255, .4)',
    };
  },
  // engrenages, pierreSeche et papyrus : tuile de 68 × 72 et mêmes zones que memphis (la frise du papyrus est un calque collé en bas du mur, comme les crayons)
  engrenages: n => { // plaques de métal rivetées, de grandes roues dentées (dents nettes, jante, rayons, moyeu) et un tuyau à brides ; la nuit, liseré néon et rivets ambre
    const W = 68, H = 72, cell = {}, key = (x, y) => (x + W) % W + ',' + (y + H) % H, at = (x, y) => cell[key(x, y)];
    const free = (x, y) => y >= 8 && !(y < 23 && (x >= 57 || x <= 11)); // ni le badge ni le minuteur
    const plate = n ? '#241050' : '#E7CFF5', seam = n ? '#150B31' : '#D9BDEE';
    const BRASS = n ? ['#35206F', '#4B1A72', '#4FE3FF'] : ['#FFC46B', '#FFD99A', mixHex('#FFC46B', '#7A2380', .35)]; // [corps, reflet, bord]
    const COPPER = n ? ['#35206F', '#4B1A72', '#FF4FD8'] : [mixHex('#FFC46B', '#FF8FE6', .55), mixHex('#FFD99A', '#F4B5E8', .5), mixHex('#FF8FE6', '#7A2380', .4)];
    const gear = (cx, cy, R, teeth, spokes, C) => {
      const arm = (a, d, k, N, half) => { const t = a - k * 2 * Math.PI / N; return Math.abs(Math.sin(t)) * d < half && Math.cos(t) > 0; }; // une bande droite qui part du centre
      const part = (x, y) => { const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), Rb = R - 2;
        if (d > R + .5) return 0;
        if (d > Rb) return [...Array(teeth).keys()].some(k => arm(a + Math.PI / teeth, d, k, teeth, R > 6 ? 1.6 : 1.3)) ? 1 : 0; // les dents, à bords droits
        if (d < 1.5) return 3; if (d < 3.2) return 2; // l'axe, le moyeu
        if (d > Rb - 2) return 1; // la jante
        return !spokes || [...Array(spokes).keys()].some(k => arm(a, d, k, spokes, 1.1)) ? 1 : -1; }; // les rayons, et des trous entre eux
      for (let y = cy - R - 1; y <= cy + R + 1; y++) for (let x = cx - R - 1; x <= cx + R + 1; x++) { const p = part(x, y); if (!p) continue;
        if (p < 0) { cell[key(x, y)] = n ? '#150B31' : mixHex(plate, '#7A2380', .2); continue; }
        const out = ([i, j]) => part(x + i, y + j) < 1, lo = [[1, 0], [0, 1]].some(out), hi = [[-1, 0], [0, -1]].some(out);
        cell[key(x, y)] = p === 3 ? seam : p === 2 ? (n ? '#FFC46B' : C[1]) : n ? (lo || hi ? C[2] : C[0]) : lo ? C[2] : hi ? C[1] : C[0]; } // jour : clair en haut à gauche, foncé en bas à droite
    };
    gear(34, 15, 6, 7, 3, COPPER); // en haut, entre le badge et le minuteur
    gear(15, 37, 11, 12, 5, BRASS); gear(22, 52, 6, 7, 4, COPPER); // à gauche de la fenêtre
    gear(50, 37, 10, 11, 5, COPPER); gear(62, 50, 5, 6, 0, BRASS); gear(44, 53, 4, 5, 0, BRASS); // à droite
    for (let x = 0; x < W; x++) for (let y = 61; y <= 67; y++) { const fl = x % 17 < 2, v = y - 63; // un long tuyau de cuivre à brides, sous la fenêtre
      if (!fl && (v < 0 || v > 3) || at(x, y)) continue;
      cell[key(x, y)] = fl ? (x % 17 ? COPPER[2] : COPPER[1]) : [COPPER[2], COPPER[1], COPPER[0], COPPER[2]][v]; }
    return {
      wall: pxTile(W, H, (x, y) => { const c = cell[x + ',' + y], u = x % 34, v = y % 36;
        if (c) return c;
        if (u === 33 || v === 35) return seam; // les joints des plaques
        if (free(x, y) && (u === 3 || u === 30) && (v === 3 || v === 32)) return n ? '#FFC46B' : '#C9A6E4'; // les rivets
        if (free(x, y) && (u === 2 || u === 29) && (v === 2 || v === 31)) return n ? mixHex('#FFC46B', plate, .6) : '#FBE9FF'; // leur reflet (leur lueur la nuit)
        if (!n && at(x - 1, y - 1)) return mixHex(plate, '#7A2380', .1); // l'ombre des roues
        return hash2(x, y) % 23 === 0 ? (n ? '#201246' : mixHex(plate, '#D9BDEE', .5)) : plate; }),
      floor: pxTile(8, 8, (x, y) => (((x >> 2) + (y >> 2)) % 2 ? ((x - y) & 3) === 0 : ((x + y) & 3) === 0) ? (n ? '#4B1A72' : '#FBE9FF') : n ? '#201246' : '#D9BDEE'), // tôle larmée
      plinthe: n ? '#4FE3FF' : mixHex('#FFC46B', '#7A2380', .35), glow: n && 'rgba(79, 227, 255, .4)',
    };
  },
  pierreSeche: n => { // des assises de hauteurs inégales, des pierres plates de largeurs variées aux coins usés et aux joints en biais, sans mortier ; mousse et petites fleurs
    const W = 68, rows = [], free = (x, y) => y >= 8 && !(y < 23 && (x >= 57 || x <= 11));
    const TONE = n ? ['#35206F', '#2D1A62', mixHex('#35206F', '#4B1A72', .5), '#3A1C6E'] : ['#E7CFF5', '#D9BDEE', mixHex('#E7CFF5', '#D9F7FF', .45), mixHex('#D9BDEE', '#FBE9FF', .45)];
    const joint = n ? '#150B31' : mixHex('#D9BDEE', '#7A2380', .2), moss = n ? [mixHex('#4FE3B0', '#35206F', .3), mixHex('#22A783', '#35206F', .3)] : [mixHex('#4FE3B0', '#FBE9FF', .3), mixHex('#22A783', '#D9BDEE', .3)];
    let top = 0;
    [4, 7, 3, 6, 9, 5, 4, 8, 3, 6, 5, 7, 5].forEach((h, j) => { // 72 px
      const cuts = [0]; while (cuts.at(-1) < W) cuts.push(cuts.at(-1) + 6 + hash2(j, cuts.length) % 13);
      if (W - cuts.at(-2) < 5) cuts.splice(-2, 1); cuts[cuts.length - 1] = W;
      rows.push({ top, h, o: hash2(j, 5) % W, sl: hash2(j, 9) & 1 ? 1 : -1, cuts }); top += h; });
    console.assert(top === 72 && rows.every(r => r.cuts.at(-1) === W && r.cuts.every((c, i) => !i || c - r.cuts[i - 1] >= 5)), 'pierreSeche : assises de 72 px, pierres de 5 px au moins');
    return {
      wall: pxTile(W, 72, (x, y) => {
        const r = rows.find(r => y < r.top + r.h), v = y - r.top, u = (x - r.o + Math.floor(r.sl * v / 2) + 2 * W) % W, i = r.cuts.findIndex(c => c > u) - 1; // des joints en biais
        const a = r.cuts[i], w = r.cuts[i + 1] - a, lx = u - a, s = hash2(r.top, a), h = r.h, tone = TONE[s % 4], vt = s % 3 === 0 && h > 4 ? 1 : 0; // vt : une pierre plus mince, le joint du dessus plus large
        if (lx === w - 1 || v === h - 1 || v < vt) return joint; // les joints creux
        if ((lx === 0 || lx === w - 2) && (v === vt || v === h - 2)) return joint; // les coins usés
        if (v === h - 2 && (s & 2 ? lx < w / 3 : lx > w * 2 / 3)) return joint; // une pierre plus mince d'un côté
        const len = 3 + s % 5, m0 = s & 8 ? 1 : Math.max(1, w - 2 - len), mossy = s % 6 === 0 && free(x, y) && lx >= m0 && lx < m0 + len, f = lx - m0 - 1;
        if (mossy && (s >> 4) % 3 === 0 && v - vt < 3 && f >= 0 && f < 3 && h > 4) { // une petite fleur sur la mousse
          if (f === 1 && v - vt === 1) return '#FFC46B';
          if (f === 1 || v - vt === 1) return n ? '#FF4FD8' : '#FF8FE6'; }
        if (mossy && v - vt < 2 && hash2(x, y) % 4) return moss[v - vt]; // la mousse sur le dessus
        if (mossy && n && v - vt === 2) return mixHex(tone, '#4FE3B0', .2); // elle luit un peu la nuit
        if (v === vt) return mixHex(tone, n ? '#4B1A72' : '#FFF7FE', .5); // le dessus éclairé
        if (v === h - 2 || lx === w - 2) return mixHex(tone, n ? '#150B31' : '#7A2380', n ? .35 : .1); // l'ombre dans le joint
        return hash2(x, y) % 17 === 0 ? mixHex(tone, joint, .25) : tone; }),
      floor: pxTile(32, 16, (x, y) => { const row = y >> 3, c = row ? [6, 22] : [0, 13], s = hash2(row, x >= c[1] || x < c[0] ? 1 : 0);
        if (y % 8 === 7 || c.includes(x)) return n ? '#150B31' : mixHex('#D9BDEE', '#7A2380', .2); // des dalles de pierre
        return hash2(x, y) % 13 === 0 ? (n ? '#201246' : '#D9BDEE') : n ? ['#2D1A62', '#241050'][s % 2] : ['#E7CFF5', mixHex('#E7CFF5', '#D9BDEE', .5)][s % 2]; }),
      plinthe: n ? '#4FE3B0' : mixHex('#D9BDEE', '#7A2380', .3), glow: n && 'rgba(79, 227, 176, .35)',
    };
  },
  papyrus: n => { // fibres croisées (horizontales dessus, verticales dessous), deux feuilles collées par tuile aux bords irréguliers ; un lotus, des roseaux et un ibis peints, sans écriture
    const W = 68, H = 72, cell = {}, key = (x, y) => (x + W) % W + ',' + (y + H) % H;
    const base = n ? '#2D1A62' : mixHex('#FFD99A', '#FFF7FE', .45), ink = n ? '#4FE3FF' : '#2D1A62';
    const COL = { p: n ? '#FF4FD8' : mixHex('#FF8FE6', '#7A2380', .25), P: n ? mixHex('#FF4FD8', base, .55) : '#F4B5E8', g: n ? '#4FE3B0' : '#22A783', G: n ? mixHex('#4FE3B0', base, .55) : '#4FE3B0',
      k: ink, b: n ? '#4B1A72' : '#D9BDEE', e: n ? '#FFC46B' : '#FFF7FE', a: n ? '#FFC46B' : mixHex('#FFC46B', '#7A2380', .35), w: n ? '#4FE3FF' : '#8FF0FF' };
    const stamp = (s, x0, y0) => s.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') cell[key(x0 + i, y0 + j)] = COL[ch]; }));
    stamp(['.....p.....', '....pPp....', '..p.pPp.p..', '.pPppPppPp.', '.pPPpPpPPp.', '..pPPPPPp..', '...ppppp...', 'gg...g...gg', '.GGg.g.gGG.', '...gGgGg...'], 29, 10); // le lotus, en haut entre le badge et le minuteur
    for (const [sx, top] of [[4, 34], [9, 28], [14, 37], [19, 31], [24, 39]]) { // des roseaux à gauche de la fenêtre, sur l'eau
      for (let y = top; y <= 56; y++) cell[key(sx, y)] = COL.g;
      for (let j = 0; j < 4; j++) { cell[key(sx, top + j)] = COL.a; cell[key(sx + 1, top + j)] = COL.a; } // l'épi
      const d = hash2(sx, top) & 1 ? 1 : -1; for (let j = 0; j < 6; j++) cell[key(sx + d * (1 + (j >> 1)), top + 14 - j)] = COL.G; } // une feuille en lame
    for (let x = 2; x <= 27; x++) if (x % 3) cell[key(x, 57 + (x % 6 < 3 ? 0 : 1))] = COL.w; // des vaguelettes
    stamp(['.....kkk........', '....kkekk.......', '...kk..kk.......', '..k....kk.......', '.k.....kk.......', 'k......kk.......', '.......kkk......', '........bbbbbb..',
      '.......kbbbbbbbk', '.......kbbbbbbkk', '........kbbbbkk.', '..........k.k...', '..........k.k...', '..........k..k..', '.........kk.kk..'], 44, 31); // l'ibis à droite, son long bec courbé
    for (let x = 40; x <= 64; x++) if (x % 3) cell[key(x, 46 + (x % 6 < 3 ? 0 : 1))] = COL.w;
    const FH = 8, frise = (x, y) => { const line = 1 + (Math.abs((x % 8) - 3.5) | 0); // une frise de zigzags en bas du mur
      if (!y || y === FH - 1) return n ? '#FF4FD8' : COL.a;
      if (y === line || y === line + 1) return n ? '#4FE3FF' : mixHex('#4FE3FF', '#2D1A62', .35);
      return y < line ? (n ? '#35206F' : '#F4B5E8') : n ? '#241050' : '#BFF6FF'; };
    return {
      wall: `${pxURL(8, FH, frise)} 0 100% / ${8 * PX_EM}em ${FH * PX_EM}em repeat-x, ` + pxTile(W, H, (x, y) => {
        if (cell[x + ',' + y]) return cell[x + ',' + y];
        const e = hash2(y >> 1, 3) % 3 - 1, u = (x - e + W) % 34; // le bord irrégulier de chaque feuille
        if (u === 0) return n ? '#150B31' : mixHex('#FFC46B', '#7A2380', .2);
        if (u === 1) return n ? '#35206F' : mixHex(base, '#FFF7FE', .5);
        if (hash2(7, y) % 4 === 0 && hash2(x >> 2, y) % 5) return n ? '#35206F' : mixHex(base, '#FFC46B', .3); // une fibre horizontale
        if (hash2(x, 11) % 5 === 0 && hash2(x, y >> 1) % 3) return n ? '#241050' : mixHex(base, '#FFC46B', .15); // une fibre verticale, dessous
        return base; }),
      floor: boards(8, n ? '#241050' : mixHex('#FFD99A', '#FFF7FE', .2), n ? '#150B31' : '#FFC46B'), plinthe: n ? '#FF4FD8' : mixHex('#FFC46B', '#7A2380', .35), glow: n && 'rgba(255, 79, 216, .4)',
    };
  },
  bd: n => { // deux rangées de cases (largeurs différentes), trame de points dans chaque case, une explosion à pointes dans l'une d'elles
    const bg = n ? ['#2D1A62', '#35206F', '#241050', '#4B1A72'] : ['#D9F7FF', '#FBE9FF', '#FFD99A', '#F4B5E8'];
    const dot = n ? ['#4FE3FF', '#FF4FD8', '#FFC46B', '#8FF0FF'] : ['#8FF0FF', '#FF8FE6', '#FFC46B', '#BFF6FF'];
    const gut = n ? '#150B31' : '#FFF7FE', ink = n ? '#FF4FD8' : '#2D1A62';
    return { wall: pxTile(48, 48, (x, y) => {
      const row = y >= 24 ? 1 : 0, v = y % 24, cut = row ? 30 : 17;
      if (v < 2 || x < 2 || x === cut || x === cut + 1) return gut;
      if (v === 2 || v === 23 || x === 2 || x === 47 || x === cut - 1 || x === cut + 2) return ink;
      const k = row * 2 + (x > cut ? 1 : 0);
      if (k === 1) { const dx = x - 32, dy = v - 12, d = Math.hypot(dx, dy), r = Math.cos(Math.atan2(dy, dx) * 6) > 0 ? 8 : 5; // l'explosion
        if (d < r - 1) return n ? '#FFC46B' : '#FFD99A'; if (d < r) return ink; }
      return x % 3 === 0 && v % 3 === (row ? 1 : 0) ? dot[k] : bg[k]; }),
      floor: boards(8, n ? '#201246' : '#E7CFF5', n ? '#4B1A72' : '#D9BDEE'), plinthe: n ? '#FF4FD8' : '#2D1A62', glow: n && 'rgba(255, 79, 216, .35)' };
  },
  patchwork: n => { // carrés de 16 px cousus (point avant en pointillé), chacun avec son motif et sa couleur
    const day = ['#FBE9FF', '#D9F7FF', '#F4B5E8', '#BFF6FF', '#E7CFF5', '#FFD99A'], nite = ['#2D1A62', '#35206F', '#4B1A72', '#241050', '#3A1C6E', '#201246'];
    return { wall: pxTile(48, 48, (x, y) => {
      const i = x >> 4, j = y >> 4, u = x & 15, v = y & 15, h = hash2(i, j + 7), c = (n ? nite : day)[h % 6];
      const ink = n ? (h % 2 ? '#FF4FD8' : '#4FE3FF') : mixHex(c, '#7A2380', .35);
      if ((u === 1 || u === 14 || v === 1 || v === 14) && u > 0 && v > 0 && u < 15 && v < 15 && (u + v) % 2) return n ? '#7A2380' : mixHex(c, '#4B1A72', .25); // la couture
      if (u === 0 || v === 0) return n ? '#150B31' : '#D9BDEE';
      const m = h >> 3 & 3;
      if (m === 0 && (u - 2) % 4 === 1 && (v - 2) % 4 === 1 && u < 13 && v < 13) return ink; // pois
      if (m === 1 && v > 2 && v < 13 && v % 3 === 0) return ink; // rayures
      if (m === 2 && u > 2 && v > 2 && u < 13 && v < 13 && ((u >> 1) + (v >> 1)) % 2) return mixHex(c, ink, .5); // damier
      if (m === 3 && [[6, 6], [9, 6], [5, 7], [6, 7], [7, 7], [8, 7], [9, 7], [10, 7], [6, 8], [7, 8], [8, 8], [9, 8], [7, 9], [8, 9]].some(([a, b]) => a === u && b === v)) return ink; // cœur
      return c; }),
      floor: boards(8, n ? '#201246' : '#E7CFF5', n ? '#4B1A72' : '#D9BDEE'), plinthe: n ? '#FF4FD8' : '#D9BDEE', glow: n && 'rgba(255, 79, 216, .35)' };
  },
  carton: n => ({ // carton ondulé en panneaux, un bout de scotch sur chaque jointure, une étoile et un cœur dessinés au feutre
    wall: pxTile(48, 48, (X, Y) => { const x = X % 24, y = Y % 24, star = X < 24 && Y < 24, heart = X >= 24 && Y < 24;
      if (star && ((x === 3 || x === 7 || x === 5) && y === 6 || x === 5 && (y === 4 || y === 8) || (x === 4 || x === 6) && (y === 5 || y === 7))) return n ? '#4FE3FF' : '#FF4FD8'; // l'étoile
      if (heart && ((y === 16 && (x === 15 || x === 17)) || (y === 17 && x >= 14 && x <= 18) || (y === 18 && x >= 15 && x <= 17) || (y === 19 && x === 16))) return '#FF4FD8'; // le cœur
      if (x === 23 && (y < 10 || y > 13)) return n ? '#201246' : '#E8943A'; // la jointure
      if (x >= 21 && y >= 10 && y <= 13) return n ? '#7A2380' : '#FFF7FE'; // le scotch
      return x % 2 ? (n ? '#35206F' : '#FFC46B') : n ? '#4B1A72' : '#FFD99A'; }),
    floor: boards(8, n ? '#2D1A62' : '#FFC46B', n ? '#FFC46B' : '#E8943A'), plinthe: n ? '#4FE3FF' : '#E8943A', glow: n && 'rgba(79, 227, 255, .35)',
  }),
  bouleau: n => ({ // deux troncs de bouleau par tuile, taches sombres en tirets
    wall: pxTile(32, 48, (x, y) => { for (const [a, w] of [[6, 4], [21, 3]]) if (x >= a && x < a + w) {
        if (x === a + w - 1) return n ? '#8E5BB5' : '#E7CFF5'; return hash2(x >> 1, (y + a) >> 2) % 3 === 0 && (y + a) % 6 < 1 ? (n ? '#2D1A62' : '#8E5BB5') : n ? '#C9A6E4' : '#FFF7FE'; }
      return n ? '#241050' : '#D9F7FF'; }),
    floor: boards(7, n ? '#201246' : '#E7CFF5', n ? '#4FE3B0' : '#4FE3B0'), plinthe: n ? '#4FE3B0' : '#22A783', glow: n && 'rgba(79, 227, 176, .35)',
  }),
  piedDePoule: n => ({ // un carré plein, un carré vide, et des dents en diagonale dans les deux autres
    wall: pxTile(8, 8, (x, y) => (x < 4 && y < 4) || (!(x >= 4 && y >= 4) && (x - y + 8) % 4 < 2) ? (n ? '#35206F' : '#E7CFF5') : n ? '#201246' : '#FBE9FF'),
    floor: boards(6, n ? '#241050' : '#E7CFF5', n ? '#FF4FD8' : '#8E5BB5'), plinthe: n ? '#FF4FD8' : '#8E5BB5', glow: n && 'rgba(255, 79, 216, .4)',
  }),
  mariniere: n => ({ // rayures horizontales de marinière, de petits points entre les bandes
    wall: pxTile(16, 12, (x, y) => y % 12 < 4 ? (n ? (y % 12 === 0 ? '#4FE3FF' : '#35206F') : y % 12 === 0 ? '#BFF6FF' : '#8FF0FF') : y % 12 === 6 && x % 4 === 0 ? (n ? '#2D1A62' : '#FBE9FF') : n ? '#241050' : '#FFF7FE'),
    floor: boards(7, n ? '#201246' : '#D9BDEE', n ? '#4FE3FF' : '#8E5BB5'), plinthe: n ? '#FF4FD8' : '#4FE3FF', glow: n && 'rgba(79, 227, 255, .4)',
  }),
  metro: n => ({ // carreaux de métro biseautés en quinconce, une frise tous les 48 px
    wall: pxTile(16, 48, (x, y) => { if (y >= 40 && y < 44) return y === 40 || y === 43 ? (n ? '#201246' : '#D9BDEE') : n ? '#FF4FD8' : '#8FF0FF';
      const r = y >> 2, xx = (x + (r % 2) * 4) % 8, yy = y % 4; if (yy === 3 || xx === 7) return n ? '#201246' : '#D9BDEE';
      return yy === 0 || xx === 0 ? (n ? '#4B1A72' : '#FFF7FE') : yy === 2 && xx > 3 ? (n ? '#2D1A62' : '#E7CFF5') : n ? '#35206F' : '#FBE9FF'; }),
    floor: boards(8, n ? '#201246' : '#C9A6E4', n ? '#FFC46B' : '#FFD99A'), plinthe: n ? '#4FE3FF' : '#8E5BB5', glow: n && 'rgba(255, 79, 216, .4)',
  }),
  damasse: n => { // un motif baroque symétrique (une demi-forme en miroir), en quinconce, ton sur ton
    const M = ['.......a', '......a.', '.....a.a', '....a..a', '...a.aa.', '..a.a..a', '.a.a.aa.', 'a.a.a..a', '.a.a.aa.', '..a.a..a', '...a.aa.', '....a..a', '.....a.a', '......a.', '.......a', '........']; // un losange à filets imbriqués
    return {
      wall: pxTile(32, 40, (x, y) => { const r = y / 20 | 0, xx = (x + r * 8) % 16, yy = y % 20 - 2, c = xx < 8 ? xx : 15 - xx; return yy >= 0 && yy < 16 && M[yy][c] === 'a' ? (n ? '#4B1A72' : '#FBE9FF') : n ? '#2D1A62' : '#E7CFF5'; }),
      floor: boards(6, n ? '#241050' : '#D9BDEE', n ? '#150B31' : '#8E5BB5'), plinthe: n ? '#FFC46B' : '#E8943A', glow: n && 'rgba(255, 196, 107, .45)',
    };
  },
  atelier: n => { // taches de peinture : néon la nuit sur le violet des immeubles
    const cols = n ? ['#FF4FD8', '#4FE3FF', '#FFC46B', '#4FE3B0', '#FF8FE6'] : ['#FF8FE6', '#8FF0FF', '#FFC46B', '#4FE3B0', '#FF4FD8'];
    const splats = [[6, 7, 2], [27, 12, 1.5], [16, 26, 2], [34, 32, 1.6], [8, 34, 1.2]], drops = [[9, 4, 0], [3, 10, 0], [30, 9, 1], [24, 14, 1], [19, 23, 2], [12, 28, 2], [37, 29, 3], [31, 36, 3], [11, 31, 4]];
    return {
      wall: pxTile(40, 40, (x, y) => {
        const s = splats.findIndex(([a, b, r]) => (x - a) ** 2 + (y - b) ** 2 <= r * r), d = drops.find(([a, b]) => a === x && b === y);
        return s >= 0 ? cols[s] : d ? cols[d[2]] : n ? '#2D1A62' : '#FBE9FF';
      }),
      floor: pxTile(28, 12, (x, y) => {
        const d = [[5, 2, 0], [19, 8, 1], [11, 9, 2], [24, 3, 3]].find(([a, b]) => (x === a || x === a + 1) && y === b);
        return d ? cols[d[2]] : y % 6 === 5 || x === (y < 6 ? 0 : 13) ? (n ? '#150B31' : '#FFC46B') : (n ? '#241050' : '#FFD99A');
      }),
      plinthe: n ? '#FF4FD8' : '#FFF7FE', glow: n && 'rgba(255, 79, 216, .6)',
    };
  },
  nuages: n => ({ // nuages qui se répètent sans couture (distances prises modulo la tuile)
    wall: pxTile(32, 32, (x, y) => {
      const wrap = v => ((v % 32) + 48) % 32 - 16;
      for (const [bx, by, r, base] of [[9, 10, 4, 12], [14, 8, 5, 12], [19, 10, 4, 12], [25, 26, 3, 28], [29, 24, 4, 28], [2, 26, 3, 28]]) { // [x, y, rayon, bas plat]
        const dx = wrap(x - bx), dy = wrap(y - by), dyBase = wrap(y - base);
        if (dx * dx + dy * dy <= r * r && dyBase <= 0) return dyBase === 0 ? (n ? '#35206F' : '#D9F7FF') : (n ? '#4B1A72' : '#FFF7FE');
      }
      if (n && [[4, 4], [22, 17], [12, 29], [28, 6]].some(([a, b]) => a === x && b === y)) return '#FFD99A';
      return n ? '#241050' : '#BFF6FF';
    }),
    floor: pxTile(16, 8, (x, y) => y <= 5 && Math.abs(Math.hypot(x % 8 - 3.5, y - 5) - 3.5) < .5 ? (n ? '#4B1A72' : '#D9F7FF') : (n ? '#35206F' : '#FFF7FE')),
    plinthe: n ? '#4FE3FF' : '#D9F7FF', glow: n && 'rgba(79, 227, 255, .55)',
    // arc-en-ciel posé sur le coin gauche de la fenêtre, qui finit dans un nuage : à gauche de la barre du minuteur, jamais dessous
    extra: sel => `${sel}[data-saison=""] .wall::before { content: ""; position: absolute; left: calc(var(--winL) - 3.6em); top: calc(24% / .74 - 2.1em); /* .wall = 74 % de la pièce */ width: 4em; height: 2.125em;
      background: ${pxURL(32, 17, (x, y) => {
        const cl = SPR.nuage[y - 11]?.[x]; if (cl && cl !== '.') return cl === 'w' ? (n ? '#4B1A72' : '#FFF7FE') : (n ? '#35206F' : '#D9F7FF');
        const d = Math.hypot(x + .5 - 16, y + .5 - 17), b = Math.floor((16 - d) / 2);
        return d <= 16 && b < 5 ? (n ? ['#FF4FD8', '#FFC46B', '#4FE3B0', '#4FE3FF', '#8E5BB5'] : ['#FF8FE6', '#FFD99A', '#B8F5E0', '#8FF0FF', '#C9A6E4'])[b] : '';
      })} 0 0 / 100% 100%; ${n ? 'filter: drop-shadow(0 0 .3em #FF4FD8);' : ''} }`,
  }),
  cinema: n => ({ // rideaux de velours plissés avec un galon doré, moquette à losanges
    wall: `linear-gradient(${n ? '#FFC46B' : '#E8943A'} 0 0) 0 0 / 100% ${2 * PX_EM}em no-repeat, `
      + pxTile(16, 4, x => (n ? ['#201246', '#35206F', '#4B1A72', '#7A2380'] : ['#FF4FD8', '#FF8FE6', '#F4B5E8', '#FFB8EE'])[[0, 1, 1, 2, 2, 2, 3, 3, 3, 2, 2, 2, 1, 1, 1, 0][x]]),
    floor: pxTile(16, 16, (x, y) => { const d = Math.abs(x - 8) + Math.abs(y - 8); return d === 6 ? '#FFC46B' : d <= 1 || !x && !y ? (n ? '#FF4FD8' : '#4FE3FF') : (n ? '#201246' : '#4B1A72'); }),
    plinthe: '#FFC46B', glow: n && 'rgba(255, 196, 107, .5)',
  }),
  igloo: n => ({ // blocs de glace en quinconce, neige au sol
    wall: pxTile(24, 12, (x, y) => {
      const off = (y / 6 | 0) % 2 ? 12 : 0, bx = (x + off) % 24;
      if (y % 6 === 5 || bx === 23) return n ? '#201246' : '#8FF0FF';
      if (y % 6 === 0 || !bx) return n ? '#4B1A72' : '#FFF7FE';
      return n ? '#35206F' : '#D9F7FF';
    }),
    floor: pxTile(16, 8, (x, y) => hash2(x, y) % 13 === 0 ? (n ? '#4B1A72' : '#BFF6FF') : (n ? '#241050' : '#FFF7FE')),
    plinthe: n ? '#4FE3FF' : '#BFF6FF', glow: n && 'rgba(79, 227, 255, .5)',
  }),
  wagon: n => ({ // panneaux de bois moulurés sous une barre en laiton, moquette à losanges
    wall: `linear-gradient(${n ? '#FFC46B' : '#E8943A'} 0 0) 0 0 / 100% ${2 * PX_EM}em no-repeat, ` + pxTile(20, 20, (x, y) => {
      if (!x || !y) return n ? '#150B31' : '#74449B';
      if (x === 1 || y === 1) return n ? '#7A2380' : '#E7CFF5';
      if (x === 19 || y === 19) return n ? '#201246' : '#8E5BB5';
      return n ? '#35206F' : '#C9A6E4';
    }),
    floor: pxTile(12, 12, (x, y) => (x + y) % 6 === 0 || (x - y + 12) % 6 === 0 ? (n ? '#7A2380' : '#FF8FE6') : (n ? '#4B1A72' : '#F4B5E8')),
    plinthe: n ? '#FFC46B' : '#74449B', glow: n && 'rgba(255, 196, 107, .5)',
    // porte-bagages en filet de chaque côté de la fenêtre, à 15 % de la pièce (.wall = 74 %) ; valises et liseuses : ROOMS.wagon.html
    extra: sel => `${sel}[data-saison=""] .wall::before, ${sel}[data-saison=""] .wall::after { content: ""; position: absolute; top: calc(15% / .74); left: 0; width: calc(var(--winL) - 1.4em); height: ${8 * PX_EM}em;
      background: ${pxTile(24, 8, (x, y) => y === 0 || y === 4 ? (n ? '#FFC46B' : '#E8943A') : y < 4 ? ((x + y) % 4 && (x - y + 24) % 4 ? '' : n ? '#7A2380' : '#74449B') : x === 3 || x === 4 && y === 5 ? (n ? '#E8943A' : '#2D1A62') : '')} repeat-x; }
      ${sel}[data-saison=""] .wall::after { left: auto; right: 0; }`,
  }),
  cabine: n => ({ // planches peintes à l'horizontale, pont en bois, un hublot de chaque côté de la fenêtre
    wall: pxTile(32, 12, (x, y) => y % 6 === 5 ? (n ? '#110927' : '#BFF6FF') : y % 6 === 0 ? (n ? '#35206F' : '#FFF7FE') : x === (y < 6 ? 7 : 23) ? (n ? '#201246' : '#BFF6FF') : (n ? '#241050' : '#D9F7FF')),
    floor: boards(5, n ? '#2D1A62' : '#FFC46B', n ? '#150B31' : '#E8943A'), plinthe: n ? '#FFC46B' : '#E8943A', glow: n && 'rgba(255, 196, 107, .5)',
    extra: sel => `${sel}[data-saison=""] .wall::before, ${sel}[data-saison=""] .wall::after { content: ""; position: absolute; left: calc(var(--winL) - 3.4em); top: 30%; width: ${10 * 4 / 16}em; height: ${10 * 4 / 16}em;
      background: ${pxURL(10, 10, (x, y) => { const ch = SPR.hublot[y][x]; return ch === '.' ? '' : n && { b: '#241050', c: '#4FE3FF', w: '#BFF6FF' }[ch] || PXC[ch]; })} 0 0 / 100% 100%; }
      ${sel}[data-saison=""] .wall::after { left: auto; right: calc(var(--winL) - 3.4em); }`,
  }),
  chateau: n => ({ // pierres taillées en quinconce, grandes dalles, deux torches de part et d'autre de la fenêtre
    wall: pxTile(24, 12, (x, y) => {
      const row = y / 6 | 0, off = row % 2 ? 6 : 0, bx = (x + off) % 12;
      if (y % 6 === 5 || bx === 11) return n ? '#201246' : '#C9A6E4';
      if (!bx || y % 6 === 0) return n ? '#4B1A72' : '#FBE9FF'; // arête éclairée en haut à gauche
      return ((((x + off) % 24) / 12 | 0) + row) % 2 ? (n ? '#2D1A62' : '#D9BDEE') : (n ? '#35206F' : '#E7CFF5');
    }),
    floor: pxTile(32, 16, (x, y) => y % 8 === 7 || (x + ((y / 8 | 0) % 2 ? 8 : 0)) % 16 === 15 ? (n ? '#150B31' : '#C9A6E4') : (n ? '#201246' : '#D9BDEE')),
    plinthe: n ? '#FFC46B' : '#8E5BB5', glow: n && 'rgba(255, 196, 107, .5)',
    extra: sel => `${sel}[data-saison=""] .wall::before, ${sel}[data-saison=""] .wall::after { content: ""; position: absolute; left: calc(var(--winL) - 2.2em); top: 34%; width: ${5 * 4 / 16}em; height: ${10 * 4 / 16}em;
      background: ${pxURL(5, 10, (x, y) => PXC[SPR.torche[y][x]] || '')} 0 0 / 100% 100%; ${n ? 'filter: drop-shadow(0 0 .3em #FFC46B) drop-shadow(0 0 .8em #FF8FE6);' : ''} }
      ${sel}[data-saison=""] .wall::after { left: auto; right: calc(var(--winL) - 2.2em); }`,
  }),
};
// Les autres chambres et les saisons : tuiles de jour seulement, la nuit garde le voile violet (style.css).
// Les saisons gardent leur sélecteur .scene[data-saison=…], plus précis que les chambres, donc leur mur l'emporte.
const halloween = n => ({ // chauves-souris et petites étoiles ambrées
  wall: pxTile(24, 24, (x, y) => {
    for (const [a, b, c] of n ? [[2, 4, '#110927'], [14, 16, '#150B31']] : [[2, 4, '#8E5BB5'], [14, 16, '#74449B']]) { const ch = SPR.chauveSouris[y - b]?.[x - a]; if (ch && ch !== '.') return c; }
    return x === 18 && y === 5 || x === 6 && y === 19 ? (n ? '#FFD99A' : '#FFC46B') : n ? '#35206F' : '#E7CFF5'; }),
  floor: boards(6, n ? '#201246' : '#74449B', n ? '#110927' : '#4B1A72'), night: !n && halloween(true),
});
const nouvelAn = n => ({ // petites étoiles ambrées et magenta ; la nuit, un ciel de réveillon
  wall: pxTile(20, 20, (x, y) => {
    for (const [a, b, c] of [[5, 5, '#FFC46B'], [15, 14, '#FF4FD8']]) { const dx = Math.abs(x - a), dy = Math.abs(y - b); if (!dx && !dy) return '#FFF7FE'; if (!dx && dy <= 1 || !dy && dx <= 1) return c; }
    return n ? '#241050' : '#E7CFF5'; }),
  floor: boards(6, n ? '#201246' : '#C9A6E4', n ? '#150B31' : '#8E5BB5'), night: !n && nouvelAn(true),
});
const carnaval = n => ({ // losanges d'arlequin
  wall: pxTile(16, 16, (x, y) => { const d = (Math.abs(x - 7.5) + Math.abs(y - 7.5)) / 8; return d < .95 ? (n ? '#4B1A72' : '#F4B5E8') : d < 1.1 ? (n ? '#7A2380' : '#FFC46B') : (n ? '#241050' : '#D9F7FF'); }),
  floor: boards(6, n ? '#201246' : '#C9A6E4', n ? '#150B31' : '#8E5BB5'), night: !n && carnaval(true),
});
const musique = n => ({ // notes néon, piste de danse
  wall: pxTile(20, 20, (x, y) => {
    for (const [a, b, c] of n ? [[3, 3, '#7A2380'], [13, 12, '#4B1A72']] : [[3, 3, '#F4B5E8'], [13, 12, '#BFF6FF']]) { const ch = SPR.noteMus[y - b]?.[x - a]; if (ch && ch !== '.') return c; }
    return n ? '#241050' : '#E7CFF5'; }),
  floor: pxTile(8, 8, (x, y) => ((x >> 2) + (y >> 2)) % 2 ? (n ? '#4B1A72' : '#F4B5E8') : (n ? '#201246' : '#D9F7FF')), night: !n && musique(true),
});
const FLAT_PX = {
  '[data-chambre=fleurie]': {
    wall: pxTile(14, 14, (x, y) => x >= 2 && x < 4 && y >= 2 && y < 4 ? '#FF8FE6' : x >= 9 && x < 11 && y >= 9 && y < 11 ? '#8FF0FF' : '#FBE9FF'),
    floor: boards(6, '#E7CFF5', '#D9BDEE') },
  '[data-chambre=serre]': {
    wall: pxTile(16, 4, x => x >= 14 ? '#8FF0FF' : '#D9F7FF'),
    floor: pxTile(8, 8, (x, y) => (x + y >> 2) % 2 ? '#E7CFF5' : '#FBE9FF') },
  '[data-chambre=zen]': {
    wall: pxTile(14, 14, (x, y) => x === 13 || y === 13 ? '#F4B5E8' : '#FBE9FF'),
    floor: pxTile(24, 12, (x, y) => x === 23 || y === 11 ? '#8FF0FF' : '#BFF6FF') },
  '.scene[data-saison=chandeleur]': { // carreaux de cuisine
    wall: pxTile(10, 10, (x, y) => x === 9 || y === 9 ? '#FFD99A' : x === 1 && y === 1 ? '#FFF7FE' : '#FBE9FF'),
    floor: boards(6, '#FFC46B', '#E8943A') },
  '.scene[data-saison=avril]': { // petits poissons de papier
    wall: pxTile(24, 24, (x, y) => { const ch = SPR.poissonPapier[y - 9]?.[x - 7]; return ch && ch !== '.' ? (ch === 'k' ? '#F4B5E8' : '#FBE9FF') : '#D9F7FF'; }),
    floor: boards(6, '#E7CFF5', '#D9BDEE') },
  '.scene[data-saison=printemps]': {
    wall: pxTile(16, 16, (x, y) => { // petites fleurs : cœur ambre, pétales roses
      for (const [a, b, c] of [[4, 4, '#FF8FE6'], [12, 12, '#FFB8EE']]) { const d = Math.abs(x - a) + Math.abs(y - b); if (!d) return '#FFD99A'; if (d === 1) return c; }
      return '#FBE9FF'; }),
    floor: boards(6, '#B8F5E0', '#4FE3B0') },
  '.scene[data-saison=ete]': {
    wall: pxTile(20, 4, x => x < 10 ? '#D9F7FF' : '#FFF7FE'),
    floor: pxTile(8, 6, (x, y) => x === 1 && y === 1 || x === 5 && y === 4 ? '#FFC46B' : '#FFE3D3') },
  '.scene[data-saison=automne]': {
    wall: pxTile(16, 16, (x, y) => x === 15 ? '#FFC46B' : y === 15 ? '#F4B5E8' : '#FFE3D3'),
    floor: boards(6, '#8E5BB5', '#74449B') },
  '.scene[data-saison=halloween]': halloween(false), // la seule saison avec des couleurs de nuit (night) : sous le voile violet, les chauves-souris disparaissaient
  '.scene[data-saison=hiver]': {
    wall: pxTile(16, 16, (x, y) => x === 3 && y === 3 || x === 11 && y === 11 ? '#FFF7FE' : x === 12 && y === 4 ? '#BFF6FF' : '#D9F7FF'),
    floor: boards(6, '#C9A6E4', '#8E5BB5') },
  '.scene[data-saison=examens]': { // papier quadrillé
    wall: pxTile(12, 12, (x, y) => x === 11 || y === 11 ? '#D9F7FF' : '#FFF7FE'),
    floor: boards(6, '#E7CFF5', '#C9A6E4') },
  '.scene[data-saison=nouvelAn]': nouvelAn(false),
  '.scene[data-saison=carnaval]': carnaval(false),
  '.scene[data-saison=paques]': { // petits œufs pastel à rayure ambrée
    wall: pxTile(24, 24, (x, y) => {
      for (const [a, b, c] of [[6, 5, '#FF8FE6'], [18, 17, '#8FF0FF']]) { const dx = x - a, dy = y - b; if (dy >= 0 && dy < 4 && (dx === 0 || dx === 1 || dy > 0 && dy < 3 && (dx === -1 || dx === 2))) return dy === 2 ? '#FFD99A' : c; }
      return '#FBE9FF'; }),
    floor: boards(6, '#B8F5E0', '#4FE3B0') },
  '.scene[data-saison=musique]': musique(false),
  '.scene[data-saison=rentree]': { // cahier à grands carreaux
    wall: pxTile(8, 8, (x, y) => y === 7 ? '#F4B5E8' : y === 3 || x === 7 ? '#D9F7FF' : '#FFF7FE'),
    floor: boards(6, '#FFD99A', '#E8943A') },
  '.scene[data-saison=valentin]': {
    wall: pxTile(24, 24, (x, y) => { // petits cœurs rose et lilas, espacés, sur fond clair
      for (const [a, b, c] of [[6, 5, '#F4B5E8'], [18, 17, '#E7CFF5']]) { const dx = x - a, dy = y - b; if (dy === 0 && (dx === -1 || dx === 1) || dy === 1 && Math.abs(dx) <= 2 || dy === 2 && Math.abs(dx) <= 1 || dy === 3 && !dx) return c; }
      return '#FBE9FF'; }),
    floor: boards(6, '#F4B5E8', '#FF8FE6') },
};
// un dessin de SPR en image CSS (pour les ::before / ::after, qui ne peuvent pas contenir de SVG)
const pxImg = name => `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(pix(name, 1).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '))}")`;
function roomCSS() { // une feuille de style générée : jour, puis nuit (body.night, plus précis)
  let css = `:root { --px-coeur: ${pxImg('coeurMini')}; --px-zed: ${pxImg('zed')}; --px-etoile: ${pxImg('etoile')}; }
` + Object.entries(FLAT_PX).map(([sel, r]) => `${sel} .wall { background: ${r.wall}; } ${sel} .floor { background: ${r.floor}; box-shadow: none; }\n`
    + (r.night ? `body.night ${sel} .wall { background: ${r.night.wall}; } body.night ${sel} .floor { background: ${r.night.floor}; }\n` : '')).join('');
  for (const [id, f] of Object.entries(ROOM_PX)) for (const n of [false, true]) {
    const r = f(n), sel = `${n ? 'body.night ' : ''}[data-chambre=${id}]`;
    css += `${sel} .wall { background: ${r.wall}; } ${sel} .floor { background: linear-gradient(${r.plinthe} 0 0) 0 0 / 100% ${2 * PX_EM}em no-repeat, ${r.floor}; box-shadow: ${r.glow ? `0 -2px 12px ${r.glow}` : 'none'}; } ${r.extra ? r.extra(sel) : ''}\n`;
  }
  for (const [id, f] of Object.entries(VIEW_PX)) for (const n of [false, true])
    css += `${n ? 'body.night ' : ''}.sky.v-${id} { background: ${pxURL(96, 48, f(n))} 0 0 / 100% 100%; image-rendering: pixelated; }
`;
  document.head.insertAdjacentHTML('beforeend', `<style id="pxRooms">${css}</style>`);
}
const rugCache = {};
const rugBg = c => `background: ${rugCache[c] ||= pxURL(60, 12, (x, y) => { // tapis rond en pixels : bord, liseré clair, centre
  const d = ((x + .5 - 30) / 30) ** 2 + ((y + .5 - 6) / 6) ** 2, e = ((x + .5 - 30) / 25) ** 2 + ((y + .5 - 6) / 4.2) ** 2, f = ((x + .5 - 30) / 22) ** 2 + ((y + .5 - 6) / 3.2) ** 2;
  if (d > 1) return '';
  if (c === 'arcEnCiel') return e > 1 ? '#2D1A62' : ['#8E5BB5', '#4FE3FF', '#4FE3B0', '#FFC46B', '#FF4FD8'][Math.min(4, (1 - Math.sqrt(e)) * 5 | 0)];
  if (c === 'damier') return e > 1 ? '#4FE3FF' : ((x >> 2) + (y >> 1)) % 2 ? '#241050' : '#FF4FD8';
  return e > 1 ? mixHex(c, LINE, .35) : f > 1 ? mixHex(c, '#FFFFFF', .5) : c;
})} center / 100% 100% no-repeat`;
// Vues en une seule image de pixels (96 × 48, étirée à la taille de la fenêtre), dessinées par roomCSS : t(x, y) = couleur
const hash2 = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return (h ^ h >>> 16) >>> 0; }; // pseudo-hasard sans motif visible
const RUE_BAT = [[0, -1], [24, 4], [50, -1], [72, 7]], RUE_LAMP = [22, 47, 72]; // vue Rue animée : immeubles [début, corniche] (-1 = plus haut que la fenêtre), réverbères
const VIEW_PX = {
  mer: n => (x, y) => {
    if (x % 5 < 2 && y >= 47 - ((x * 5) % 7 > 3 ? 6 : 3)) return n ? '#22A783' : '#4FE3B0'; // algues
    for (const [fx, fy, c] of [[14, 18, '#FF8FE6'], [70, 30, '#FFC46B'], [44, 10, '#FF4F6D']]) { // poissons
      if ((y === fy || y === fy + 1) && x >= fx && x < fx + 5) return x === fx + 1 && y === fy ? '#2D1A62' : c;
      if ((y === fy - 1 || y === fy + 2) && x === fx + 5) return c;
    }
    if (hash2(x, y) % 97 === 0) return n ? '#4FE3FF' : '#FFF7FE'; // bulles
    return (n ? ['#241050', '#201246', '#110927'] : ['#BFF6FF', '#8FF0FF', '#4FE3FF'])[y < 16 ? 0 : y < 32 ? 1 : 2];
  },
  espace: n => (x, y) => {
    const dx = x - 66, dy = y - 22, inPlanet = dx * dx + dy * dy <= 64;
    if (!inPlanet && Math.abs(dy + dx * .25) < .6 && Math.abs(dx) <= 16) return '#FFC46B'; // anneau
    if (inPlanet) return dx < -2 && dy < -2 ? '#FFB8EE' : '#FF8FE6';
    if ((x - 22) ** 2 + (y - 36) ** 2 <= 9) return '#4FE3FF';
    if (hash2(x, y) % 53 === 0) return ['#FFF7FE', '#BFF6FF', '#FFD99A'][(x + y) % 3];
    return n ? '#110927' : '#241050';
  },
  foret: n => (x, y) => {
    for (const [top, step, off, c] of [[22, 12, 6, n ? '#150B31' : '#22A783'], [12, 12, 0, n ? '#201246' : '#4FE3B0']]) { // sapins : rangée de devant, puis de derrière
      const tx = ((x - off) % step + step) % step - step / 2;
      if (y >= top && Math.abs(tx) <= (y - top) * .45) return c;
    }
    if (n && y > 18 && hash2(x, y) % 71 === 0) return '#FFD99A'; // lucioles
    return n ? (y < 24 ? '#110927' : '#241050') : (y < 24 ? '#8FF0FF' : '#D9F7FF');
  },
  aurore: n => (x, y) => { // crêtes enneigées ; l'aurore est animée par-dessus (PXANIM.aurore)
    const front = 38 + Math.round(Math.sin(x * .15) * 2 + Math.sin(x * .05) * 2);
    if (y >= front) return hash2(x, y) % 11 === 0 ? (n ? '#4B1A72' : '#E7CFF5') : (n ? '#35206F' : '#FBE9FF');
    const top = auroreMont(x);
    if (y >= top) return y < top + 3 + hash2(x, 0) % 2 && top < 30 ? (n ? '#D9BDEE' : '#FFF7FE') : (x % 12 < 6 ? (n ? '#2D1A62' : '#C9A6E4') : (n ? '#201246' : '#D9BDEE'));
    if (n && hash2(x, y) % 41 === 0) return y % 2 ? '#FFF7FE' : '#BFF6FF';
    return n ? (y < 16 ? '#110927' : y < 30 ? '#241050' : '#35206F') : (y < 12 ? '#8FF0FF' : y < 24 ? '#BFF6FF' : '#D9F7FF');
  },
  couchant: n => (x, y) => { // soleil rayé qui se couche sur la mer (néon la nuit)
    const d = Math.hypot(x - 48, y - 29);
    if (y < 28) {
      if (d < 12 && ![21, 24, 26].includes(y)) return n ? (d < 8 ? '#FFC46B' : '#FF4FD8') : '#FFF7FE';
      if (n && hash2(x, y) % 47 === 0) return '#FFF7FE';
      return (n ? ['#110927', '#241050', '#4B1A72', '#7A2380', '#7A2380'] : ['#E7CFF5', '#F4B5E8', '#FF8FE6', '#FFD99A', '#FFC46B'])[y < 7 ? 0 : y < 14 ? 1 : y < 20 ? 2 : y < 25 ? 3 : 4];
    }
    if (Math.abs(x - 48) < 12 - (y - 28) * .4 && (y + (x >> 1)) % 3 === 0) return n ? '#FF4FD8' : '#FFD99A'; // reflet
    return y < 34 ? (n ? '#241050' : '#8FF0FF') : (n ? '#150B31' : '#4FE3FF');
  },
  lavande: n => (x, y) => { // rangs de lavande vers l'horizon, un arbre et une petite maison
    const hor = 18 + Math.round(Math.sin(x * .08) * 2);
    if ((x - 78) ** 2 + (y - 8) ** 2 <= (n ? 9 : 16)) return n ? '#E7CFF5' : '#FFD99A';
    if ((x - 20) ** 2 + (y - 11) ** 2 <= 10) return n ? '#150B31' : '#22A783';
    if (x === 20 && y > 11 && y < hor + 2) return n ? '#150B31' : '#74449B';
    if (x >= 66 && x < 72 && y >= 15 && y < 19) return x === 68 && y === 16 ? (n ? '#FFC46B' : '#BFF6FF') : (n ? '#2D1A62' : '#FFF7FE');
    if (y >= 13 && y < 15 && Math.abs(x - 68.5) <= 4 - (y - 13) * 2 + 2) return n ? '#4B1A72' : '#FF8FE6';
    if (y < hor) return n && hash2(x, y) % 43 === 0 ? '#FFF7FE' : n ? (y < 8 ? '#110927' : y < 14 ? '#241050' : '#35206F') : (y < 8 ? '#BFF6FF' : y < 14 ? '#D9F7FF' : '#FBE9FF');
    if (y < hor + 2) return n ? '#2D1A62' : '#B8F5E0';
    const u = (x - 48) / (y - 12), row = Math.floor(u * 5 + 100) % 2;
    if (row) return n ? '#201246' : '#4FE3B0';
    return hash2(x, y) % 4 === 0 ? (n ? '#7A2380' : '#C9A6E4') : (n ? '#4B1A72' : '#8E5BB5');
  },
  foraine: n => (x, y) => { // grande roue et chapiteau rayé (nacelles : PXANIM.foraine)
    const dx = x - 30, dy = y - 22, d = Math.hypot(dx, dy);
    if (d < 2) return '#FFC46B';
    if (d >= 15 && d < 16.5) return n ? '#4B1A72' : '#FFF7FE';
    if (d < 15 && (!dx || !dy || Math.abs(dx) === Math.abs(dy))) return n ? '#35206F' : '#F4B5E8';
    if (y > 22 && y < 44 && (Math.abs(x - 30 + (y - 22) * .36) < .7 || Math.abs(x - 30 - (y - 22) * .36) < .7)) return n ? '#2D1A62' : '#C9A6E4';
    if (x === 75 && y >= 18 && y < 23) return '#2D1A62';
    if (x > 75 && x < 79 && y >= 18 && y < 20) return '#FF4FD8';
    if (y >= 23 && y < 31 && Math.abs(x - 75) <= (y - 23) * 1.6 + 1) return (x >> 1) % 2 ? (n ? '#7A2380' : '#FF4FD8') : (n ? '#4B1A72' : '#FFF7FE');
    if (y >= 31 && y < 44 && x >= 63 && x < 88) return x >= 73 && x < 78 && y >= 36 ? '#2D1A62' : (x >> 2) % 2 ? (n ? '#7A2380' : '#FF8FE6') : (n ? '#4B1A72' : '#FFF7FE');
    if (y >= 44) return n ? '#150B31' : '#D9BDEE';
    if (n && hash2(x, y) % 47 === 0) return '#FFF7FE';
    return n ? (y < 15 ? '#110927' : y < 30 ? '#241050' : '#35206F') : (y < 15 ? '#BFF6FF' : y < 30 ? '#D9F7FF' : '#FBE9FF');
  },
  gare: n => (x, y) => { // quai, rails et ville au loin (le train : PXANIM.gare)
    if (y >= 38) return y === 38 ? '#FFC46B' : x % 12 === 0 ? (n ? '#2D1A62' : '#E7CFF5') : (n ? '#35206F' : '#FBE9FF');
    if (y >= 31) return y === 33 || y === 36 ? (n ? '#7A2380' : '#C9A6E4') : x % 4 === 0 && y > 33 ? (n ? '#150B31' : '#74449B') : (n ? '#201246' : '#8E5BB5');
    if (x % 32 === 6 && y >= 12) return '#2D1A62'; // poteaux
    if (y === 13) return n ? '#4B1A72' : '#8E5BB5'; // caténaire
    if (y >= 19 + hash2(x >> 3, 7) % 7) return n && x % 3 === 1 && y % 3 === 1 && hash2(x, y) % 3 ? '#FFC46B' : n ? '#201246' : '#C9A6E4';
    if (n && hash2(x, y) % 47 === 0) return '#FFF7FE';
    return n ? (y < 10 ? '#110927' : '#241050') : (y < 10 ? '#BFF6FF' : '#D9F7FF');
  },
  train: n => (x, y) => { // le ciel seul, immobile : lune et étoiles la nuit, soleil le jour (le paysage qui défile : PXANIM.train)
    if (n && (x - 74) ** 2 + (y - 8) ** 2 <= 12 && (x - 76) ** 2 + (y - 7) ** 2 > 9) return '#FFF7FE';
    if (!n && (x - 74) ** 2 + (y - 9) ** 2 <= 14) return (x - 73) ** 2 + (y - 8) ** 2 <= 2 ? '#FFF7FE' : '#FFD99A';
    if (n && y < 30 && hash2(x, y) % 43 === 0) return y % 3 ? '#FFF7FE' : '#BFF6FF';
    return n ? (y < 10 ? '#110927' : y < 20 ? '#241050' : '#35206F') : (y < 10 ? '#BFF6FF' : y < 20 ? '#D9F7FF' : '#FBE9FF');
  },
  abysses: n => (x, y) => { // grand fond : rayons de lumière le jour, plantes lumineuses (méduses : PXANIM.abysses)
    const floor = 41 + Math.round(Math.sin(x * .2) * 1.5 + Math.sin(x * .07) * 2), top = floor - 6 - hash2(x, 1) % 4;
    if (x % 13 === 5 && y >= top && y < floor) return y === top ? '#4FE3FF' : (n ? '#FF4FD8' : '#FF8FE6');
    if (y >= floor) return hash2(x, y) % 9 === 0 ? (n ? '#4B1A72' : '#8E5BB5') : (n ? '#150B31' : '#4B1A72');
    if (!n && y < 26 && (x + (y >> 1)) % 18 < 2) return '#8FF0FF'; // rayons
    if (hash2(x, y) % 67 === 0) return n ? '#4B1A72' : '#E7CFF5'; // neige marine
    return n ? (y < 16 ? '#241050' : y < 32 ? '#150B31' : '#110927') : (y < 12 ? '#4FE3FF' : y < 24 ? '#8E5BB5' : y < 36 ? '#74449B' : '#4B1A72');
  },
  toits: n => (x, y) => { // toits de zinc, cheminées, lucarnes et une tour au loin (chat et fumée : PXANIM.toits)
    if (y >= 30) {
      if (y === 30) return '#2D1A62';
      const wx = x % 24;
      if (wx >= 17 && wx < 22 && y >= 36 && y < 42) return wx === 17 || wx === 21 || y === 36 ? (n ? '#C9A6E4' : '#FFF7FE') : wx === 19 ? (n ? '#E8943A' : '#C9A6E4') : (n ? '#FFC46B' : '#BFF6FF');
      if (wx >= 16 && wx < 23 && y === 35) return n ? '#4B1A72' : '#8E5BB5';
      return x % 4 === 0 ? (n ? '#201246' : '#8E5BB5') : (n ? '#2D1A62' : '#C9A6E4');
    }
    if (y >= 23 && (x >= 12 && x < 16 || x >= 60 && x < 64)) return y === 23 ? '#E8943A' : (n ? '#4B1A72' : '#FF8FE6'); // cheminées
    const tw = (y - 5) * .16;
    if (y > 5 && Math.abs(x - 78) <= tw && (Math.abs(x - 78) > tw - 1 || y % 6 === 0 || y > 24)) return n ? '#4B1A72' : '#D9BDEE';
    if (n && x === 78 && y === 5) return '#FFC46B';
    if (y >= 25 + hash2(x >> 3, 3) % 3) return n ? '#201246' : '#E7CFF5'; // toits au loin
    if (n && (x - 40) ** 2 + (y - 8) ** 2 <= 12 && (x - 42) ** 2 + (y - 7) ** 2 > 9) return '#FFF7FE'; // lune
    if (n && hash2(x, y) % 47 === 0) return '#FFF7FE';
    return n ? (y < 10 ? '#110927' : y < 20 ? '#241050' : '#35206F') : (y < 10 ? '#BFF6FF' : y < 20 ? '#D9F7FF' : '#FBE9FF');
  },
  desert: n => (x, y) => { // dunes, cactus, soleil ou lune (étoile filante, boule d'herbe : PXANIM.desert)
    const d1 = 28 + Math.round(Math.sin(x * .08) * 3), d2 = 37 + Math.round(Math.sin(x * .11 + 2) * 3);
    for (const [cx, h] of [[20, 10], [71, 7]]) {
      const b = 37 + Math.round(Math.sin(cx * .11 + 2) * 3), t = b - h;
      if ((x === cx || x === cx + 1) && y >= t && y <= b || x === cx - 2 && y >= t + 2 && y <= t + 5 || y === t + 5 && x === cx - 1
        || x === cx + 3 && y >= t + 1 && y <= t + 4 || y === t + 4 && x === cx + 2) return n ? '#150B31' : '#22A783';
    }
    if (y >= d2) return (x * 2 + y * 5) % 13 === 0 ? (n ? '#201246' : '#E8943A') : (n ? '#2D1A62' : '#FFC46B');
    if (y >= d1) return n ? '#35206F' : '#FFD99A';
    if ((x - 74) ** 2 + (y - 10) ** 2 <= 16) return n ? ((x - 72) ** 2 + (y - 11) ** 2 <= 1 ? '#E7CFF5' : '#FFF7FE') : '#FFC46B';
    if (n && hash2(x, y) % 41 === 0) return '#FFF7FE';
    return n ? (y < 10 ? '#110927' : y < 20 ? '#241050' : '#4B1A72') : (y < 10 ? '#8FF0FF' : y < 20 ? '#BFF6FF' : '#FBE9FF');
  },
  montgolfieres: n => (x, y) => { // ciel ouvert sur deux rangs de collines (les ballons : PXANIM.montgolfieres)
    const h1 = 36 + Math.round(Math.sin(x * .07) * 3), h2 = 41 + Math.round(Math.sin(x * .1 + 1.5) * 2);
    if (y >= h2) return (x + y) % 9 === 0 ? (n ? '#201246' : '#4FE3B0') : (n ? '#241050' : '#B8F5E0');
    if (y >= h1) return n ? '#2D1A62' : '#BFF6FF';
    if (n) return hash2(x, y) % 53 === 0 ? '#FFF7FE' : y < 12 ? '#110927' : y < 26 ? '#241050' : '#4B1A72';
    if ((x - 20) ** 2 / 4 + (y - 9) ** 2 <= 4 || (x - 64) ** 2 / 5 + (y - 14) ** 2 <= 3) return '#FFF7FE'; // nuages
    return y < 12 ? '#8FF0FF' : y < 26 ? '#BFF6FF' : '#FBE9FF';
  },
  lac: n => (x, y) => { // un lac entre les sapins et un ponton en bois (reflet, canard, lucioles : PXANIM.lac)
    if (y >= 36 && y <= 37 && x < 34) return n ? '#4B1A72' : '#FFC46B'; // planches du ponton
    if ((x === 6 || x === 18 || x === 30) && y > 37 && y < 44) return n ? '#201246' : '#E8943A'; // pieux
    if (y >= 24) return (x * 3 + y * 7) % 17 === 0 ? (n ? '#35206F' : '#D9F7FF') : (n ? '#241050' : '#8FF0FF');
    const tx = x % 7 - 3, top = 14 + hash2(x / 7 | 0, 3) % 5; // sapins de hauteurs variées, rive pleine en bas
    if (y >= 22 || y >= top && Math.abs(tx) <= (y - top) * .5 + .5) return n ? '#150B31' : '#22A783';
    if ((x - 70) ** 2 + (y - 8) ** 2 <= 9) return n ? '#FFF7FE' : '#FFC46B';
    if (n) return hash2(x, y) % 47 === 0 ? '#FFF7FE' : y < 10 ? '#110927' : '#241050';
    return y < 10 ? '#8FF0FF' : y < 18 ? '#BFF6FF' : '#FBE9FF';
  },
  banquise: n => (x, y) => { // icebergs sur la mer, banquise au premier plan (pingouin et neige : PXANIM.banquise)
    if (y >= 43 - (x > 60 ? 1 : 0)) return y < 44 ? (n ? '#8FF0FF' : '#FFF7FE') : n ? '#35206F' : '#D9F7FF'; // la banquise
    for (const [cx, w, h] of [[18, 12, 14], [52, 7, 8], [80, 10, 11]]) {
      const top = 32 - h, half = (y - top) * w / h;
      if (y >= top && y < 33 && Math.abs(x - cx) <= half) return x < cx - half / 3 ? (n ? '#4B1A72' : '#FFF7FE') : n ? '#35206F' : '#8FF0FF';
    }
    if (y >= 32) return (x * 5 + y * 3) % 13 === 0 ? (n ? '#4B1A72' : '#BFF6FF') : n ? '#201246' : '#4FE3FF'; // la mer
    if (n) return hash2(x, y) % 43 === 0 ? '#FFF7FE' : y < 14 ? '#110927' : '#241050';
    return y < 12 ? '#BFF6FF' : y < 24 ? '#D9F7FF' : '#FBE9FF';
  },
  fusee: n => (x, y) => { // pas de tir, tour de lancement en treillis et collines (la fusée : PXANIM.fusee)
    if (y >= 38) return y === 38 ? (n ? '#4B1A72' : '#C9A6E4') : n ? '#201246' : '#D9BDEE';
    if (y >= 36 && x >= 14 && x <= 30) return n ? '#35206F' : '#8E5BB5'; // le pas de tir
    if ((x === 26 || x === 28 || x === 27 && y % 3 === 0) && y >= 20) return n ? '#FF4FD8' : '#74449B'; // la tour
    if (y >= 30 + Math.round(Math.sin(x * .09) * 3)) return n ? '#241050' : '#E7CFF5';
    if (n) return hash2(x, y) % 37 === 0 ? '#FFF7FE' : y < 16 ? '#110927' : '#241050';
    return y < 12 ? '#8FF0FF' : y < 24 ? '#BFF6FF' : '#FBE9FF';
  },
  cascade: n => (x, y) => { // falaises couvertes de végétation, chute d'eau et bassin (l'eau qui coule : PXANIM.cascade)
    if (y >= 40) return y === 40 ? (n ? '#4FE3FF' : '#FFF7FE') : (x * 3 + y * 5) % 11 === 0 ? (n ? '#35206F' : '#BFF6FF') : n ? '#241050' : '#8FF0FF';
    const [L, R] = cascadeBord(y), top = 5 + hash2(x >> 2, 1) % 4;
    if (y >= 8 && x > L && x < R) return n ? '#201246' : '#BFF6FF';
    if (y >= top) return y < top + 3 ? (!n && hash2(x, y) % 5 === 0 ? '#4FE3B0' : n ? '#150B31' : '#22A783')
      : hash2(x >> 1, y >> 1) % 6 === 0 ? (n ? '#150B31' : '#8E5BB5') : n ? '#2D1A62' : '#C9A6E4';
    if (n) return hash2(x, y) % 47 === 0 ? '#FFF7FE' : '#110927';
    return y < 3 ? '#8FF0FF' : '#BFF6FF';
  },
  volcan: n => (x, y) => { // une île volcanique et ses coulées de lave (fumée et éruption : PXANIM.volcan)
    if (y >= 41) return (x * 3 + y * 7) % 13 === 0 ? (n ? '#35206F' : '#BFF6FF') : n ? '#201246' : '#8FF0FF';
    const h = Math.abs(x - 48);
    if (y >= 14 && h <= 4 + (y - 14) * 1.3) {
      if (y === 14 && h <= 3) return n ? '#FF4FD8' : '#FFC46B'; // le cratère
      const lave = y < 34 && Math.abs(x - 48 - Math.round(Math.sin(y * .45) * 2) - (y > 22 ? (y - 22) * .4 : 0)) < 1 || y > 16 && y < 26 && Math.abs(x - 46 + (y - 14) * .5) < 1;
      if (lave) return y % 3 ? (n ? '#FF4FD8' : '#FF8FE6') : '#FFC46B';
      return x > 48 + (y - 14) * .4 ? (n ? '#2D1A62' : '#8E5BB5') : n ? '#4B1A72' : '#C9A6E4';
    }
    if (n) return hash2(x, y) % 43 === 0 ? '#FFF7FE' : y < 14 ? '#110927' : '#241050';
    return y < 12 ? '#BFF6FF' : y < 26 ? '#D9F7FF' : '#FBE9FF';
  },
  moulins: n => (x, y) => { // des rangs de tulipes, des collines et trois moulins (les ailes : PXANIM.moulins)
    if (y >= 34) return (n ? ['#7A2380', '#150B31', '#35206F', '#150B31', '#4B1A72', '#150B31'] : ['#FF8FE6', '#4FE3B0', '#FFD99A', '#4FE3B0', '#FF4FD8', '#4FE3B0'])[((y - 34) >> 1) % 6];
    for (const [cx, hy] of MOULINS) {
      const d = Math.abs(x - cx);
      if (y >= hy - 3 && y <= hy && d <= y - hy + 3) return n ? '#7A2380' : '#FF8FE6'; // le toit
      if (y > hy && d <= 1.5 + (y - hy) * .12) {
        if (d < 1 && (y === hy + 5 || y >= 32)) return y >= 32 ? LINE : n ? '#FFC46B' : '#BFF6FF'; // fenêtre (allumée la nuit) et porte
        return x > cx ? (n ? '#35206F' : '#E7CFF5') : n ? '#4B1A72' : '#FFF7FE';
      }
    }
    if (y >= 29 + Math.round(Math.sin(x * .07) * 2)) return n ? '#201246' : '#B8F5E0';
    if (n) return hash2(x, y) % 47 === 0 ? '#FFF7FE' : y < 14 ? '#110927' : '#241050';
    return y < 12 ? '#8FF0FF' : y < 22 ? '#BFF6FF' : '#FBE9FF';
  },
  lanternes: n => (x, y) => { // un lac entre des collines, ciel de crépuscule le jour (les lanternes : PXANIM.lanternes)
    if (y >= 36) return (x * 5 + y * 3) % 11 === 0 ? (n ? '#4B1A72' : '#FBE9FF') : n ? '#201246' : '#BFF6FF';
    if (y >= 30 + Math.round(Math.sin(x * .08) * 3 + Math.sin(x * .21) * 1.5)) return n ? '#150B31' : '#C9A6E4';
    if (n) return hash2(x, y) % 47 === 0 ? '#FFF7FE' : y < 14 ? '#110927' : y < 26 ? '#241050' : '#4B1A72';
    return y < 12 ? '#F4B5E8' : y < 24 ? '#FBE9FF' : '#FFD99A';
  },
  phare: n => (x, y) => { // un phare rayé sur son rocher, la mer et une côte au loin (faisceau, voilier, mouettes : PXANIM.phare)
    if (y >= 33) return (x * 5 + y * 3) % 11 === 0 ? (n ? '#35206F' : '#FFF7FE') : n ? '#201246' : '#8FF0FF';
    if (x >= 6 && x <= 30 && y >= 27 + Math.abs(x - 18) * .4) return x > 18 ? (n ? '#150B31' : '#8E5BB5') : n ? '#2D1A62' : '#C9A6E4';
    if (x >= 16 && x <= 20 && y >= 11) return ((y - 11) >> 2) % 2 ? '#FF4FD8' : n ? '#C9A6E4' : '#FFF7FE';
    if (y === 10 && x >= 15 && x <= 21) return n ? '#150B31' : LINE;
    if (y >= 7 && y <= 9 && x >= 16 && x <= 20) return x === 16 || x === 20 ? (n ? '#150B31' : LINE) : n ? '#FFC46B' : '#BFF6FF';
    if (y === 6 && x >= 16 && x <= 20 || y === 5 && x >= 17 && x <= 19) return n ? '#7A2380' : '#FF4FD8';
    if (y >= 30 + Math.round(Math.sin(x * .1) * 2)) return n ? '#150B31' : '#B8F5E0';
    if (n) return hash2(x, y) % 43 === 0 ? '#FFF7FE' : y < 14 ? '#110927' : '#241050';
    return y < 12 ? '#BFF6FF' : y < 24 ? '#D9F7FF' : '#FBE9FF';
  },
  koi: n => (x, y) => { // bassin, nénuphars, torii et lanterne de pierre (les carpes : PXANIM.koi)
    if (y >= 25) {
      for (const [cx, cy] of [[14, 30], [70, 43], [84, 29], [30, 44]]) { const d = Math.hypot(x - cx, (y - cy) * 1.5); if (d < 1) return '#FF8FE6'; if (d < 3 && !(x > cx && y === cy)) return n ? '#35206F' : '#4FE3B0'; }
      return (x * 3 + y * 7) % 17 === 0 ? (n ? '#35206F' : '#FFF7FE') : n ? '#241050' : '#BFF6FF';
    }
    if (y === 24) return hash2(x >> 1, 3) % 3 ? (n ? '#4B1A72' : '#C9A6E4') : n ? '#35206F' : '#E7CFF5'; // les pierres du bord
    const st = n ? '#4B1A72' : '#C9A6E4'; // la lanterne de pierre
    if (y === 13 && x >= 7 && x <= 13 || y >= 22 && x >= 8 && x <= 12 || y >= 17 && x >= 9 && x <= 11) return st;
    if (y >= 14 && y <= 16 && x >= 8 && x <= 12) return x === 8 || x === 12 ? st : n ? '#FFC46B' : '#E7CFF5';
    const tr = n ? '#7A2380' : '#FF4FD8'; // le torii
    if (y === 5 && x >= 29 && x <= 49 || y === 4 && (x === 29 || x === 49) || y === 8 && x >= 31 && x <= 47 || (x === 33 || x === 45) && y > 5 && y < 24) return y === 5 ? (n ? '#150B31' : LINE) : tr;
    if (y >= 17 + Math.round(Math.sin(x * .15) * 2 + Math.sin(x * .37))) return hash2(x, y) % 7 === 0 ? (n ? '#150B31' : '#22A783') : n ? '#201246' : '#4FE3B0';
    if (n) return hash2(x, y) % 43 === 0 ? '#FFF7FE' : y < 12 ? '#110927' : '#241050';
    return y < 8 ? '#BFF6FF' : y < 16 ? '#D9F7FF' : '#FBE9FF';
  },
  cerfsVolants: n => (x, y) => { // une prairie fleurie et des collines au loin (les cerfs-volants : PXANIM.cerfsVolants)
    if (y >= 37 + Math.round(Math.sin(x * .06) * 3)) return hash2(x, y) % 23 === 0 ? (n ? '#35206F' : hash2(x, 1) % 2 ? '#FF8FE6' : '#FFC46B') : n ? '#201246' : '#B8F5E0';
    if (y >= 31 + Math.round(Math.sin(x * .04 + 1) * 3)) return n ? '#2D1A62' : '#E7CFF5';
    if (n) return hash2(x, y) % 43 === 0 ? '#FFF7FE' : y < 14 ? '#110927' : '#241050';
    if (y >= 4 && y <= 6 && Math.abs(x - 70) < (y === 4 ? 4 : 8)) return '#FFF7FE'; // un nuage
    return y < 12 ? '#8FF0FF' : y < 24 ? '#BFF6FF' : '#D9F7FF';
  },
  savane: n => (x, y) => { // herbes dorées, un acacia et des collines (girafe et oiseaux : PXANIM.savane)
    if (y >= 37) return hash2(x, y) % 7 === 0 ? (n ? '#2D1A62' : '#FFC46B') : n ? '#201246' : '#FFD99A'; // plus clair que la girafe
    if (y >= 17 && y <= 21 && Math.abs(x - 24) <= 12 - Math.abs(y - 19) * 2) return n ? '#150B31' : y === 17 ? '#4FE3B0' : '#22A783'; // le feuillage plat
    if (y > 21 && (x === 23 || x === 24 || y <= 25 && (x === 24 + 25 - y || x === 23 - 25 + y))) return n ? '#150B31' : '#8E5BB5'; // tronc et branches
    if (y >= 29 + Math.abs(x - 74) * .2 + Math.round(Math.sin(x * .3))) return n ? '#2D1A62' : '#F4B5E8';
    if (n) return hash2(x, y) % 43 === 0 ? '#FFF7FE' : y < 14 ? '#110927' : y < 28 ? '#241050' : '#4B1A72';
    return y < 14 ? '#BFF6FF' : y < 26 ? '#FBE9FF' : '#FFD99A';
  },
  ferme: n => (x, y) => { // une grange, un bout de barrière au milieu du pré, des collines (les moutons : PXANIM.ferme)
    if ((x === 46 || x === 52 || x === 58) && y >= 33 && y <= 40 || (y === 35 || y === 38) && x >= 46 && x <= 58) return n ? '#4B1A72' : '#FFF7FE'; // la barrière
    if (y >= 40) return hash2(x, y) % 17 === 0 ? (n ? '#35206F' : '#FFF7FE') : n ? '#201246' : '#B8F5E0';
    if (y >= 32 && y < 40 && x >= 10 && x <= 16) return x === 10 || x === 16 || y === 32 || x - 10 === y - 33 || 16 - x === y - 33 ? (n ? '#C9A6E4' : '#FFF7FE') : n ? '#35206F' : '#FF4FD8'; // la porte
    if (y >= 27 && y <= 29 && x >= 12 && x <= 14) return n ? '#FFC46B' : '#FFF7FE'; // la lucarne, allumée la nuit
    if (y >= 26 && x >= 6 && x <= 20) return n ? '#7A2380' : '#FF8FE6';
    if (y >= 19 && y < 26 && Math.abs(x - 13) <= (y - 18) * 1.3) return n ? '#4B1A72' : '#8E5BB5'; // le toit
    if (y >= 30 + Math.round(Math.sin(x * .07) * 3)) return n ? '#2D1A62' : '#E7CFF5';
    if (n) return hash2(x, y) % 43 === 0 ? '#FFF7FE' : y < 14 ? '#110927' : '#241050';
    return y < 12 ? '#8FF0FF' : y < 24 ? '#BFF6FF' : '#D9F7FF';
  },
  potager: n => (x, y) => { // des sillons, un épouvantail et une haie (les légumes et l'oiseau : PXANIM.potager)
    const sh = n ? '#4B1A72' : '#FF8FE6';
    if (y === 14 && x >= 11 && x <= 17 || y === 13 && x >= 12 && x <= 16) return n ? '#35206F' : '#8E5BB5'; // le chapeau
    if ((x - 14) ** 2 + (y - 17) ** 2 <= 4.5) return n ? '#C9A6E4' : '#FFD99A'; // la tête
    if (y === 21 && x >= 8 && x <= 20 || y >= 20 && y <= 26 && x >= 12 && x <= 16) return sh; // les bras et la chemise
    if (x === 14 && y > 26 && y <= 31) return n ? '#150B31' : '#8E5BB5';
    if (y >= 28) return (y - 28) % 4 === 3 ? (n ? '#2D1A62' : '#C9A6E4') : n ? '#201246' : '#E7CFF5';
    if (y >= 23 + Math.round(Math.sin(x * .2) + Math.sin(x * .07) * 2)) return hash2(x, y) % 6 === 0 ? (n ? '#150B31' : '#22A783') : n ? '#201246' : '#4FE3B0';
    if (n) return hash2(x, y) % 43 === 0 ? '#FFF7FE' : y < 14 ? '#110927' : '#241050';
    return y < 10 ? '#8FF0FF' : y < 20 ? '#BFF6FF' : '#FBE9FF';
  },
  rizieres: n => (x, y) => { // des terrasses inondées sous des montagnes dans la brume (l'aigrette et les reflets : PXANIM.rizieres)
    for (let t = 3; t >= 0; t--) { const b = rizBord(x, t); if (y >= b) return y === b ? (n ? '#150B31' : '#22A783') : hash2(x, y) % 9 === 0 ? (n ? '#2D1A62' : '#4FE3B0') : n ? '#241050' : '#BFF6FF'; }
    if (y >= 5 + Math.abs(((x + 10) % 40) - 20) * .45) return n ? '#2D1A62' : '#E7CFF5';
    if (n) return hash2(x, y) % 43 === 0 ? '#FFF7FE' : '#110927';
    return y < 6 ? '#BFF6FF' : '#FBE9FF';
  },
  iles: n => (x, y) => { // ciel et mer de nuages (les îles bougent : PXANIM.iles)
    if (y >= 40 + Math.round(Math.sin(x * .25) + Math.sin(x * .09) * 1.5)) return n ? '#35206F' : '#FFF7FE';
    if (n) return hash2(x, y) % 43 === 0 ? '#FFF7FE' : y < 16 ? '#110927' : y < 30 ? '#241050' : '#4B1A72';
    return y < 14 ? '#8FF0FF' : y < 28 ? '#BFF6FF' : '#D9F7FF';
  },
  canal: n => (x, y) => { // des façades colorées le long du canal et leur reflet dans l'eau (la gondole : PXANIM.canal)
    const i = x / 12 | 0, top = 10 + hash2(i, 3) % 10, xx = x % 12;
    const col = (n ? ['#4B1A72', '#35206F', '#7A2380', '#2D1A62'] : ['#FFD99A', '#F4B5E8', '#BFF6FF', '#E7CFF5'])[hash2(i, 4) % 4];
    const facade = yy => { // couleur de la façade au point (x, yy), ou null au-dessus du toit
      if (yy < top) return null;
      if (yy === top) return n ? '#150B31' : '#8E5BB5';
      if (yy >= 30 && xx >= 5 && xx <= 6) return LINE; // la porte
      if ((xx === 3 || xx === 4 || xx === 7 || xx === 8) && (yy - top) % 5 >= 2 && (yy - top) % 5 <= 3 && yy < 29) return n ? (hash2(i * 7 + xx, yy) % 3 ? '#FFC46B' : '#150B31') : '#BFF6FF';
      return xx === 11 ? (n ? '#201246' : '#C9A6E4') : col;
    };
    if (y >= 34) { const r = facade(67 - y), w = n ? '#201246' : '#8FF0FF'; return y === 34 ? (n ? '#4B1A72' : '#C9A6E4') : r && (x + y) % 2 ? mixHex(r, w, .55) : w; } // le quai puis le reflet tramé
    const c = facade(y); if (c) return c;
    if (n) return hash2(x, y) % 43 === 0 ? '#FFF7FE' : y < 14 ? '#110927' : '#241050';
    return y < 8 ? '#BFF6FF' : '#D9F7FF';
  },
  grotte: n => (x, y) => { // stalactites, roche, cristaux et un petit bassin (gouttes et éclats : PXANIM.grotte)
    for (const [cx, b, h, c] of CRISTAUX) { const top = b - h, half = y < top + 4 ? (y - top) * .6 : 2.2; if (y >= top && y <= b && Math.abs(x - cx) <= half) {
      const cl = n ? [['#4FE3FF', '#35206F'], ['#FF4FD8', '#4B1A72']][c] : [['#BFF6FF', '#4FE3FF'], ['#FFB8EE', '#FF4FD8']][c]; return cl[x > cx ? 1 : 0]; } }
    if (y < grotteStal(x) || y >= 42 || x < 3 + Math.round(Math.sin(y * .3) * 2) || x > 92 + Math.round(Math.sin(y * .4) * 2)) return hash2(x >> 1, y >> 1) % 11 === 0 ? (n ? '#2D1A62' : '#8E5BB5') : n ? '#201246' : '#C9A6E4';
    if (y >= 37 && x > 28 && x < 50) return y === 37 ? (n ? '#4FE3FF' : '#FFF7FE') : n ? '#241050' : '#8FF0FF'; // le bassin
    return hash2(x, y) % 23 === 0 ? (n ? '#201246' : '#D9BDEE') : n ? '#150B31' : '#E7CFF5';
  },
  place: n => (x, y) => { // des pavés, une fontaine, un réverbère et des platanes (l'eau et les pigeons : PXANIM.place)
    const st = n ? '#4B1A72' : '#D9BDEE';
    if (x >= 19 && x <= 20 && y >= 14 && y < 32) return n ? '#150B31' : LINE; // le réverbère
    if (y >= 11 && y <= 13 && x >= 18 && x <= 21) return n ? '#FFC46B' : '#FFD99A';
    if (y >= 28 && y <= 32 && Math.abs(x - 40) <= 12) return y === 28 ? (n ? '#4FE3FF' : '#8FF0FF') : st; // le bassin
    if (y >= 18 && y < 28 && x >= 39 && x <= 41 || y === 17 && Math.abs(x - 40) <= 5) return st;
    if (y >= 32) { const r = y / 3 | 0; return y % 3 === 2 || (x + r % 2 * 2) % 4 === 3 ? (n ? '#150B31' : '#C9A6E4') : n ? '#2D1A62' : '#E7CFF5'; } // les pavés
    for (const cx of [8, 62, 84]) { if ((x - cx) ** 2 / 64 + (y - 13) ** 2 / 30 <= 1) return hash2(x, y) % 5 === 0 ? (n ? '#201246' : '#22A783') : n ? '#150B31' : '#4FE3B0'; if (Math.abs(x - cx) <= 1 && y > 17 && y < 32) return n ? '#150B31' : '#8E5BB5'; }
    if (n) return hash2(x, y) % 43 === 0 ? '#FFF7FE' : y < 14 ? '#110927' : '#241050';
    return y < 10 ? '#BFF6FF' : y < 22 ? '#D9F7FF' : '#FBE9FF';
  },
  chantier: n => (x, y) => { // une palissade de chantier, un terrain et la ville au loin (la tour et la grue : PXANIM.chantier)
    if (y >= 40) return hash2(x, y) % 7 === 0 ? (n ? '#2D1A62' : '#E8943A') : n ? '#201246' : '#FFD99A';
    if (y >= 36 && x >= 50) return (x + y) % 6 < 3 ? '#FF4FD8' : n ? '#C9A6E4' : '#FFF7FE'; // la palissade rayée
    const b = 28 + hash2(x >> 3, 5) % 6; if (y >= b) return (x % 4 === 1 && (y - b) % 3 === 1) ? (n ? '#FFC46B' : '#BFF6FF') : n ? '#2D1A62' : '#E7CFF5'; // la ville au loin
    if (n) return hash2(x, y) % 43 === 0 ? '#FFF7FE' : y < 14 ? '#110927' : '#241050';
    return y < 12 ? '#8FF0FF' : y < 24 ? '#BFF6FF' : '#D9F7FF';
  },
  marais: n => (x, y) => { // une mare, des roseaux et des nénuphars (la grenouille et les libellules : PXANIM.marais)
    for (const [cx, cy, r] of MARE) { const q = (x - cx) ** 2 / (r * r) + (y - cy) ** 2 / (r * r * .4); if (q <= 1 && !(x > cx && Math.abs(y - cy) < 1 && x < cx + r)) return q > .55 ? (n ? '#4FE3B0' : '#22A783') : n ? '#2D1A62' : '#8FF0B8'; }
    if (x === 37 && y === 28 || x === 36 && y === 28) return n ? '#FF4FD8' : '#FF8FE6'; // une fleur de nénuphar
    if (x < 7 && y > 10 + (x * 5) % 4 && y < 40 && x % 2 === 0) return y < 14 + (x * 5) % 4 ? (n ? '#4B1A72' : '#8E5BB5') : n ? '#22A783' : '#4FE3B0'; // les roseaux et leurs massettes
    if (y >= 22) { const rid = (y + (x >> 3)) % 5 === 0 && hash2(x >> 2, y) % 3 === 0; return rid ? (n ? '#4B1A72' : '#BFF6FF') : n ? '#241050' : '#8FF0FF'; }
    if (y >= 18) return hash2(x, y) % 4 === 0 ? (n ? '#150B31' : '#22A783') : n ? '#201246' : '#4FE3B0'; // la berge en face
    if (n) return hash2(x, y) % 43 === 0 ? '#FFF7FE' : y < 9 ? '#110927' : '#241050';
    return y < 8 ? '#BFF6FF' : '#D9F7FF';
  },
  camping: n => (x, y) => { // une tente rayée, un feu de camp, des sapins et un lac (les flammes : PXANIM.camping)
    const d = y - 24; if (d >= 0 && y <= 38 && Math.abs(x - 16) <= d * .8) return Math.abs(x - 16) <= 1 && y > 31 ? (n ? '#2D1A62' : LINE) : Math.abs(Math.abs(x - 16) - d * .8) < 1 ? (n ? '#4B1A72' : '#8E5BB5') : (x >> 1) % 2 ? (n ? '#7A2380' : '#FF8FE6') : n ? '#4B1A72' : '#FBE9FF'; // la tente
    if (y === 38 && x >= 33 && x <= 41) return n ? '#4B1A72' : '#8E5BB5'; // les bûches
    for (const [cx, b] of [[52, 30], [62, 28], [74, 31], [86, 29], [4, 26]]) if (y < b && y > b - 16 && Math.abs(x - cx) <= (y - b + 16) * .3) return n ? '#150B31' : '#22A783'; // les sapins
    if (y >= 30) return y < 33 && x > 46 ? (n ? '#241050' : '#8FF0FF') : hash2(x, y) % 6 === 0 ? (n ? '#150B31' : '#22A783') : n ? '#201246' : '#4FE3B0';
    if (n) return hash2(x, y) % 37 === 0 ? '#FFF7FE' : y < 12 ? '#110927' : '#241050';
    return y < 10 ? '#BFF6FF' : y < 20 ? '#D9F7FF' : '#FBE9FF';
  },
  verger: n => (x, y) => { // des pommiers en rangs, un panier et une échelle (pommes qui tombent, oiseaux, chouette : PXANIM.verger)
    if (y >= 33 && y <= 37 && x >= 32 && x <= 41) return y === 33 || x === 32 || x === 41 ? (n ? '#7A2380' : '#8E5BB5') : n ? '#4B1A72' : '#E8943A'; // le panier
    if (x === 24 || x === 27) { if (y >= 16 && y <= 37) return n ? '#4B1A72' : '#E8943A'; } else if (x > 24 && x < 27 && y >= 16 && y <= 37 && y % 4 === 0) return n ? '#4B1A72' : '#E8943A'; // l'échelle
    for (const [cx, cy] of VERGER) {
      const q = ((x - cx) / 9) ** 2 + ((y - cy) / 7) ** 2;
      if (q <= 1) return hash2(x, y) % 13 === 0 ? (n ? '#7A2380' : '#FF4FD8') : hash2(x >> 1, y >> 1) % 4 === 0 ? (n ? '#150B31' : '#22A783') : n ? '#201246' : '#4FE3B0'; // feuillage et pommes
      if (Math.abs(x - cx) <= 1 && y > cy + 5 && y < 38) return n ? '#150B31' : '#8E5BB5';
    }
    if (y >= 30) return (x + y * 2) % 9 === 0 ? (n ? '#2D1A62' : '#22A783') : n ? '#201246' : '#8FF0B8';
    if (n) return hash2(x, y) % 41 === 0 ? '#FFF7FE' : y < 12 ? '#110927' : '#241050';
    return y < 10 ? '#BFF6FF' : y < 22 ? '#D9F7FF' : '#FBE9FF';
  },
  patinoire: n => (x, y) => { // une piste de glace ovale entourée d'une balustrade, des sapins derrière (patineurs et guirlande : PXANIM.patinoire)
    const q = ((x - 26) / 22) ** 2 + ((y - 34) / 6) ** 2;
    if (q <= 1) return q > .82 ? (n ? '#7A2380' : '#FF8FE6') : (x + y * 3) % 11 === 0 ? (n ? '#4B1A72' : '#FFF7FE') : n ? '#35206F' : '#D9F7FF'; // la glace et sa bordure
    for (const cx of [6, 20, 40, 58, 74, 88]) if (y < 28 && y > 14 && Math.abs(x - cx) <= (y - 14) * .3) return hash2(x, y) % 9 === 0 ? (n ? '#FFF7FE' : '#FBE9FF') : n ? '#150B31' : '#22A783'; // sapins enneigés
    if (y >= 26) return n ? '#201246' : '#FBE9FF'; // la neige
    if (n) return hash2(x, y) % 41 === 0 ? '#FFF7FE' : y < 12 ? '#110927' : '#241050';
    return y < 10 ? '#BFF6FF' : y < 20 ? '#D9F7FF' : '#E7CFF5';
  },
  dirigeables: n => (x, y) => { // un ciel en bandes, des toits lointains sous une mer de nuages (les dirigeables : PXANIM.dirigeables)
    const c = 30 + Math.round(Math.sin(x * .25) * 1.5 + Math.sin(x * .09) * 2);
    if (y >= c) return y === c ? (n ? '#7A2380' : '#FFF7FE') : hash2(x >> 2, y >> 1) % 5 === 0 ? (n ? '#2D1A62' : '#E7CFF5') : n ? '#35206F' : '#FBE9FF'; // les nuages
    const b = 26 - hash2(x >> 2, 9) % 5; if (y >= b) return (x % 3 === 1 && y > b + 1 && hash2(x, y) % 2) ? (n ? '#FFC46B' : '#BFF6FF') : n ? '#201246' : '#D9BDEE'; // les toits qui dépassent
    if (n) return hash2(x, y) % 39 === 0 ? '#FFF7FE' : y < 10 ? '#110927' : y < 20 ? '#241050' : '#4B1A72';
    return y < 8 ? '#8FF0FF' : y < 16 ? '#BFF6FF' : y < 22 ? '#D9F7FF' : '#F4B5E8';
  },
  aeroport: n => (x, y) => { // une tour de contrôle, un hangar, la piste et ses marquages (l'avion et les feux : PXANIM.aeroport)
    if (y >= 12 && y <= 14 && x >= 7 && x <= 13) return y === 13 ? (n ? '#4FE3FF' : '#BFF6FF') : n ? '#2D1A62' : '#8E5BB5'; // la vigie
    if (x >= 9 && x <= 11 && y > 14 && y < 35) return n ? '#201246' : '#C9A6E4'; // la tour
    if (y >= 26 && y < 35 && x >= 18 && x <= 34) { const r = Math.abs(x - 26); return y < 26 + r * .4 ? (n ? '#241050' : '#D9F7FF') : y === 34 && r < 4 ? (n ? '#150B31' : LINE) : n ? '#2D1A62' : '#E7CFF5'; } // le hangar
    if (y >= 36 && y <= 40) return y === 38 && x % 8 < 4 ? (n ? '#C9A6E4' : '#FFF7FE') : n ? '#150B31' : '#8E5BB5'; // la piste
    if (y >= 35) return n ? '#201246' : '#4FE3B0';
    if (n) return hash2(x, y) % 41 === 0 ? '#FFF7FE' : y < 12 ? '#110927' : '#241050';
    return y < 10 ? '#8FF0FF' : y < 22 ? '#BFF6FF' : '#D9F7FF';
  },
  pont: n => (x, y) => { // un pont suspendu au-dessus d'une baie : pylônes, câble porteur, suspentes, tablier (voitures et lumières : PXANIM.pont)
    const py = n ? '#7A2380' : '#FF8FE6', cab = ponTablier(x);
    if ((x === 12 || x === 13 || x === 44 || x === 45) && y >= 6 && y < 34) return py; // les pylônes
    if ((y === 10 || y === 17) && ((x > 11 && x < 14) || (x > 43 && x < 46))) return py;
    if (Math.abs(y - cab) < .8 && y < 24 && x < 60) return py; // le câble porteur
    if (x % 3 === 0 && y > cab && y < 24 && x < 58 && x > 2) return n ? '#4B1A72' : '#F4B5E8'; // les suspentes
    if (y === 24 || y === 25) return n ? '#201246' : '#C9A6E4'; if (y === 26) return n ? '#150B31' : '#8E5BB5'; // le tablier
    if (y >= 28) return hash2(x >> 1, y) % 17 === 0 ? (n ? '#4FE3FF' : '#FFF7FE') : n ? '#241050' : '#8FF0FF'; // la baie
    if (y >= 20 && y < 28 && y > 22 + Math.round(Math.sin(x * .08) * 3)) return n ? '#150B31' : '#D9BDEE'; // les collines en face
    if (n) return hash2(x, y) % 41 === 0 ? '#FFF7FE' : y < 12 ? '#110927' : '#241050';
    return y < 8 ? '#8FF0FF' : y < 18 ? '#BFF6FF' : '#FBE9FF';
  },
  flamants: n => (x, y) => { // une lagune rose et cyan, des palmiers sur la rive d'en face, le reflet du soleil ou de la lune (les flamants : PXANIM.flamants)
    if (y >= 22) {
      if (Math.abs(x - 40) < (n ? 3 : 2) && y > 23 && (n || y < 34) && hash2(x, y) % 4 === 0) return n ? '#E7CFF5' : '#FFF7FE'; // le reflet de la lune, ou du soleil au loin
      const v = hash2(x >> 2, y) % 23 === 0; // les vaguelettes
      return y < 24 ? (n ? '#4B1A72' : '#F4B5E8') : y < 31 ? (v ? (n ? '#4B1A72' : '#FFF7FE') : n ? '#35206F' : '#BFF6FF') : v ? (n ? '#35206F' : '#D9F7FF') : n ? '#241050' : '#8FF0FF';
    }
    for (const px of [70, 84]) { const top = 9 + px % 3, cx = px + Math.round((20 - top) * .25), dx = Math.abs(x - cx), dy = y - top; // les palmiers
      if (y >= top && y < 21 && x === px + Math.round((20 - y) * .25)) return n ? '#150B31' : '#8E5BB5';
      if (dy === -1 && dx <= 1 || dy === 0 && dx <= 3 || dy === 1 && (dx === 3 || dx === 4) || dy === 2 && dx === 5) return n ? '#150B31' : '#22A783';
    }
    if (y >= 19 + Math.round(Math.sin(x * .13) * 1.2)) return n ? '#201246' : '#D9BDEE'; // la rive d'en face
    if ((x - 40) ** 2 + (y - 9) ** 2 <= 9) return n ? '#FFF7FE' : '#FFD99A'; // la lune ou le soleil
    if (n) return hash2(x, y) % 41 === 0 ? '#FFF7FE' : y < 9 ? '#110927' : y < 16 ? '#241050' : '#4B1A72';
    return y < 7 ? '#8FF0FF' : y < 13 ? '#BFF6FF' : y < 17 ? '#FBE9FF' : '#F4B5E8';
  },
  geysers: n => (x, y) => { // une plaine volcanique au pied des montagnes, des bassins turquoise cerclés d'ocre, le cône du geyser (jaillissement et vapeur : PXANIM.geysers)
    if (y >= 29 && y <= 34 && Math.abs(x - 21) <= Math.round(Math.sqrt((y - 28.5) / 5.5) * 8)) return y === 29 && x === 21 ? (n ? '#150B31' : '#8E5BB5') : x < 21 ? (n ? '#35206F' : '#FFF7FE') : n ? '#2D1A62' : '#FFD99A'; // le dôme de concrétions
    for (const [cx, cy, rx, ry] of GEYSERS) { const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
      if (q <= 1) return q < .35 ? (n ? '#8FF0FF' : '#4FE3FF') : n ? '#4FE3FF' : '#8FF0FF';
      if (q <= 1.5) return n ? '#7A2380' : '#FFF7FE'; // le liseré de concrétions
      if (q <= 2.3) return n ? '#35206F' : '#FFC46B'; // l'ocre
    }
    if (y >= 24) return hash2(x >> 1, y) % 11 === 0 ? (n ? '#2D1A62' : '#E7CFF5') : n ? '#201246' : '#D9BDEE'; // la plaine
    const m = 18 + Math.round(Math.sin(x * .08 + 1) * 4 + Math.sin(x * .21) * 1.5);
    if (y >= m) return y < m + 2 && m < 16 ? (n ? '#4B1A72' : '#FFF7FE') : n ? '#150B31' : '#C9A6E4'; // les montagnes, de la neige sur les sommets
    if (n) return hash2(x, y) % 41 === 0 ? '#FFF7FE' : y < 10 ? '#110927' : y < 18 ? '#241050' : '#4B1A72';
    return y < 8 ? '#8FF0FF' : y < 15 ? '#BFF6FF' : y < 20 ? '#D9F7FF' : '#FBE9FF';
  },
  plage: n => (x, y) => { // le sable, des coquillages, le lagon et le reflet du soleil ou du croissant de lune (palmier, vagues, crabe : PXANIM.plage)
    const b = plageBord(x);
    if (y >= b + 2) return hash2(x, y) % 89 === 0 ? '#FF8FE6' : hash2(x, y) % 19 === 0 ? (n ? '#7A2380' : '#FFF7FE') : n ? '#4B1A72' : '#FFD99A'; // le sable sec, des coquillages
    if (y >= b) return n ? '#35206F' : '#FFC46B'; // le sable mouillé
    if (y >= 19) { if (Math.abs(x - 44) < 3 && (x + y) % 3 === 0) return n ? '#E7CFF5' : '#FFF7FE'; // le reflet
      return y < 22 ? (n ? '#241050' : '#4FE3FF') : hash2(x >> 2, y) % 29 === 0 ? (n ? '#35206F' : '#D9F7FF') : n ? '#2D1A62' : '#8FF0FF'; } // le large, puis le lagon
    if (n) { if ((x - 44) ** 2 + (y - 8) ** 2 <= 10 && (x - 46) ** 2 + (y - 7) ** 2 > 8) return '#FFF7FE'; // le croissant de lune
      return hash2(x, y) % 37 === 0 ? '#FFF7FE' : y < 9 ? '#110927' : y < 15 ? '#241050' : '#4B1A72'; }
    if ((x - 44) ** 2 + (y - 8) ** 2 <= 10) return '#FFD99A'; // le soleil
    return y < 6 ? '#8FF0FF' : y < 12 ? '#BFF6FF' : y < 16 ? '#D9F7FF' : '#FBE9FF';
  },
  radiotelescopes: n => (x, y) => { // une plaine au pied des collines et la cabine de contrôle ; la nuit, la Voie lactée (les antennes : PXANIM.radiotelescopes)
    if (x >= 50 && x <= 56 && y >= 36 && y <= 41) return y === 36 ? (n ? '#4B1A72' : '#8E5BB5') : n ? '#2D1A62' : '#FFF7FE'; // la cabine (sa fenêtre : PXANIM)
    if (y >= 31) return hash2(x >> 1, y) % 7 === 0 ? (n ? '#150B31' : '#22A783') : n ? '#201246' : '#4FE3B0'; // la plaine
    if (y >= 28 + Math.round(Math.sin(x * .09 + 2) * 2 + Math.sin(x * .23))) return n ? '#150B31' : '#D9BDEE'; // les collines au loin
    if (n) { const v = Math.abs(x - 22 - y * 1.2) / 1.56; // la Voie lactée traverse le ciel en diagonale, à droite de la grande antenne
      if (hash2(x, y) % (v < 4 ? 4 : 41) === 0) return v < 4 && hash2(y, x) % 3 === 0 ? '#8FF0FF' : '#FFF7FE';
      return v < 1.5 && (x + y) % 2 ? '#4B1A72' : v < 4 ? '#35206F' : y < 12 ? '#110927' : '#241050'; }
    if (((x - 36) / 6) ** 2 + ((y - 6) / 1.6) ** 2 <= 1 || ((x - 39) / 3) ** 2 + ((y - 4.5) / 1.5) ** 2 <= 1 || ((x - 76) / 8) ** 2 + ((y - 10) / 1.8) ** 2 <= 1) return '#FFF7FE'; // des nuages
    return y < 8 ? '#8FF0FF' : y < 16 ? '#BFF6FF' : y < 24 ? '#D9F7FF' : '#FBE9FF';
  },
  futur: n => (x, y) => { // une ville du futur : tour à soucoupe, tour capsule et flèche à gauche, passerelles de verre, le rail du monorail ; fenêtres néon la nuit (voitures volantes, monorail, feux : PXANIM.futur)
    const vitre = (l, r) => n ? (x === l ? '#4B1A72' : x === r ? '#201246' : y % 3 === 1 && hash2(x, y) % 4 === 0 ? ['#4FE3FF', '#FF4FD8', '#FFC46B'][hash2(y, x) % 3] : '#35206F') // fenêtres allumées
      : x === l ? '#FFF7FE' : x === r || y % 3 === 0 ? '#D9BDEE' : x === l + 1 ? '#BFF6FF' : '#8FF0FF'; // le verre, les planchers, le reflet à gauche, l'ombre à droite
    if (y >= 41) return y === 41 ? (n ? '#4FE3FF' : '#FFF7FE') : n ? '#150B31' : '#D9BDEE'; // la dalle
    if (y === 30) return n ? '#4B1A72' : '#FFF7FE'; if (y === 31) return n ? (x % 4 ? '#201246' : '#FF4FD8') : '#C9A6E4'; // le rail du monorail
    if (y > 31 && [7, 29, 51, 73].some(p => x >= p && x <= p + 1 + (y > 38))) return n ? '#2D1A62' : '#E7CFF5'; // ses piliers
    if (y === 17 && x > 11 && x < 19 || y === 25 && x > 26 && x < 36) return n ? '#4FE3FF' : '#8FF0FF'; // les passerelles : le tube de verre…
    if (y === 18 && x > 11 && x < 19 || y === 26 && x > 26 && x < 36) return n ? '#35206F' : '#FFF7FE'; // …et le tablier
    if (x === 10 && y >= 1 && y < 8 || ((x - 10) / 2) ** 2 + (y - 8) ** 2 <= 1) return n ? '#4B1A72' : '#FFF7FE'; // l'aiguille de la tour à soucoupe
    if (((x - 10) / 6.5) ** 2 + ((y - 10.5) / 1.6) ** 2 <= 1) return y === 10 ? (n ? (x % 2 ? '#4FE3FF' : '#201246') : '#8FF0FF') : n ? '#2D1A62' : y < 10 ? '#FFF7FE' : '#D9BDEE'; // la soucoupe et son anneau de hublots
    if (x >= 9 && x <= 11 && y > 11) return y === 23 ? (n ? '#FF4FD8' : '#FF8FE6') : vitre(9, 11); // le fût
    if (x >= 19 && x <= 26 && (y >= 12 || (x - 22.5) ** 2 + (y - 12) ** 2 <= 13)) return vitre(19, 26); // la tour capsule
    const hw = .6 + (y - 3) * .09; // la flèche, effilée vers le haut, avec deux anneaux
    if (x === 38 && y >= 1 && y < 4 || y >= 4 && Math.abs(x - 38) <= hw + (y === 15 || y === 27 ? 1 : 0)) return y === 15 || y === 27 ? (n ? '#FF4FD8' : '#FF8FE6') : vitre(Math.round(38 - hw), Math.round(38 + hw));
    if (x >= 58 && x <= 65 && y >= 15 + (x === 58 || x === 65) || x >= 60 && x <= 63 && y >= 13) return vitre(58, 65); // à droite, derrière la bulle : une tour arrondie…
    if (x === 75 && y >= 2 || x >= 72 && x <= 78 && y >= 9 + (x === 72 || x === 78)) return x === 75 && y < 9 ? (n ? '#4B1A72' : '#FFF7FE') : vitre(72, 78); // …une tour à antenne…
    const ar = (x - 89.5) ** 2 + (y - 12) ** 2; // …et une tour couronnée d'un anneau
    if (ar <= 16 && ar > 5 || x >= 86 && x <= 93 && y >= 17) return ar <= 16 && y < 17 ? (n ? '#FF4FD8' : '#FFF7FE') : vitre(86, 93);
    const i = Math.floor(x / 7), bl = i * 7 + hash2(i, 6) % 3, top = 19 + hash2(i, 7) % 9; // les tours du fond, arrondies ou en aiguille, plus pâles
    if (hash2(i, 9) % 4 && x >= bl && x < bl + 4 && (y > top || y === top && x > bl && x < bl + 3 || hash2(i, 8) % 3 === 0 && x === bl + 1 && y >= top - 4))
      return n ? (y % 3 === 1 && hash2(x, y) % 6 === 0 ? '#4B1A72' : '#201246') : x === bl + 3 ? '#D9BDEE' : '#E7CFF5';
    if (n) return hash2(x, y) % 41 === 0 && y < 22 ? '#FFF7FE' : y < 10 ? '#110927' : y < 20 ? '#241050' : y < 30 ? '#4B1A72' : '#7A2380';
    return y < 6 ? '#8FF0FF' : y < 14 ? '#BFF6FF' : y < 22 ? '#D9F7FF' : '#FBE9FF';
  },
  canopee: n => (x, y) => { // la cime des arbres tropicaux vue d'en haut : feuillage devant, la grosse branche du toucan, des lianes, la forêt au loin ; lune et étoiles la nuit (animaux : PXANIM.canopee)
    const feuille = (cx, cy, r, c) => { // un houppier : liseré éclairé en haut à gauche, clair, moyen, sombre en bas à droite, des feuilles en relief
      const q = ((x - cx) ** 2 + (y - cy) ** 2) / (r * r); if (q > 1 + (hash2(x, y) % 5 === 0 ? .25 : 0)) return '';
      const l = (x - cx + y - cy) / r; return ((x - 1 - cx) ** 2 + (y - 1 - cy) ** 2) / (r * r) > 1 && l < 0 ? c[3] : hash2(x >> 1, y) % 7 === 0 ? c[0] : l < -.5 ? c[0] : l > .5 ? c[2] : c[1];
    };
    const PRE = n ? ['#2D1A62', '#201246', '#150B31', '#4B1A72'] : ['#4FE3B0', '#22A783', mixHex('#22A783', '#2D1A62', .35), mixHex('#4FE3B0', '#FFF7FE', .4)],
      LOIN = n ? ['#4B1A72', '#35206F', '#2D1A62', '#7A2380'] : [mixHex('#4FE3B0', '#FBE9FF', .45), mixHex('#4FE3B0', '#FBE9FF', .25), mixHex('#22A783', '#FBE9FF', .3), mixHex('#4FE3B0', '#FFF7FE', .7)];
    if (((x - 10) / 6.5) ** 2 + ((y - 37) / 1.7) ** 2 <= 1) return y === 37 && x > 4 ? (n ? '#2D1A62' : '#22A783') : n ? '#201246' : mixHex('#22A783', '#2D1A62', .35); // la grande feuille de la grenouille
    for (const [cx, cy, r] of [[4, 42, 9], [20, 44, 9], [37, 42, 8], [53, 45, 9], [69, 42, 8], [85, 44, 9], [99, 41, 7]]) { const c = feuille(cx, cy, r, PRE); if (c) return c; } // le premier plan
    const b = canoBranche(x); // la grosse branche, qui part du tronc à gauche
    if (x >= 4 && x <= 44 && (y === b || y === b + 1 && x < 36)) return y === b ? (n ? '#4B1A72' : '#C9A6E4') : n ? '#201246' : '#8E5BB5';
    if (x === 31 && y === b - 1 || x === 32 && y === b - 2) return n ? '#201246' : '#8E5BB5'; // une brindille
    for (const [cx, cy, r] of [[45, canoBranche(44), 3], [41, 16, 2.5]]) { const c = feuille(cx, cy, r, PRE); if (c) return c; } // des feuilles au bout
    if (x >= 3 && x <= 6 && y > 10) return x === 3 ? (n ? '#4B1A72' : '#C9A6E4') : y % 5 === 0 ? (n ? '#150B31' : '#74449B') : n ? '#201246' : '#8E5BB5'; // le tronc
    if (x >= 80 && x <= 82 && y > 12) return n ? '#201246' : '#8E5BB5';
    for (const [cx, cy, r] of [[2, 4, 8], [13, 2, 7], [22, 5, 5], [9, 10, 5], [72, 6, 7], [84, 3, 8], [94, 8, 6]]) { const c = feuille(cx, cy, r, PRE); if (c) return c; } // les cimes d'en haut
    for (const vx of [16, 25, 42, 60, 67, 90]) { const top = vx < 28 ? 8 : vx < 48 ? canoBranche(vx) : 10, bot = top + 8 + hash2(vx, 3) % 12, lx = vx + Math.round(Math.sin(y * .35 + vx) * .8); // les lianes
      if (y > top && y < bot && (x === lx || y % 4 === 0 && x === lx + (y % 8 ? 1 : -1))) return n ? '#2D1A62' : '#22A783'; }
    for (const [cx, cy, r] of [[12, 28, 6], [26, 26, 7], [44, 29, 6], [60, 27, 7], [77, 25, 8], [93, 29, 6]]) { const c = feuille(cx, cy, r, LOIN); if (c) return c; } // les arbres un peu plus loin
    if (y >= 20 + Math.round(Math.sin(x * .3) + Math.sin(x * .11) * 1.5)) return n ? '#241050' : mixHex('#4FE3B0', '#FBE9FF', .65); // la forêt au loin
    if ((x - 42) ** 2 + (y - 5) ** 2 <= 10 && !(n && (x - 44) ** 2 + (y - 4) ** 2 <= 8)) return n ? '#FFF7FE' : '#FFD99A'; // le soleil, ou le croissant de lune
    if (n) return hash2(x, y) % 41 === 0 ? '#FFF7FE' : y < 9 ? '#110927' : y < 16 ? '#241050' : '#4B1A72';
    return y < 6 ? '#8FF0FF' : y < 13 ? '#BFF6FF' : '#D9F7FF';
  },
  mars: n => { // une base sur Mars : falaises en strates, sol rouge-rose rocailleux, le dôme et son sas, l'aire de la navette, l'antenne, des panneaux solaires, deux petites lunes (navette, rover, tourbillon, feux : PXANIM.mars)
    const C = n ? { sol: '#4B1A72', loin: '#35206F', roc: '#2D1A62', clair: '#7A2380', bloc: '#35206F', fal: '#150B31', strate: '#201246', arete: '#35206F' }
      : { sol: MARS_SOL, loin: mixHex(MARS_SOL, '#FBE9FF', .4), roc: mixHex(MARS_SOL, '#7A2380', .45), clair: mixHex(MARS_SOL, '#FFF7FE', .55), bloc: mixHex(MARS_SOL, '#7A2380', .22), fal: mixHex(MARS_SOL, '#7A2380', .22), strate: mixHex(MARS_SOL, '#7A2380', .38), arete: mixHex(MARS_SOL, '#FFF7FE', .25) };
    const D = n ? ['#FFD99A', '#FFC46B', mixHex('#FFC46B', '#7A2380', .3), mixHex('#FFC46B', '#7A2380', .55), '#7A2380'] : ['#FFF7FE', '#FBE9FF', '#D9BDEE', '#C9A6E4', '#8E5BB5']; // le dôme : reflet, verre, ombre, armature, bord
    const metal = n ? '#35206F' : '#8E5BB5';
    return (x, y) => {
      if (y === 23 && x >= 40 && x <= 46) return x === 40 || x === 46 ? metal : n ? '#7A2380' : '#FFF7FE'; // l'antenne : la parabole…
      if (y === 24 && x >= 41 && x <= 45) return n ? '#4B1A72' : '#D9BDEE';
      if (x === 43 && y === 22 || x === 43 && y >= 25 && y <= 36 || (x === 42 || x === 44) && y === 37) return metal; // …et son mât
      if (x >= 1 && x <= 13 && y === 38) return x % 3 === 1 ? (n ? '#4FE3FF' : '#FF4FD8') : n ? '#35206F' : '#E7CFF5'; // l'aire de la navette
      if (x >= 1 && x <= 13 && y === 39) return n ? '#201246' : '#8E5BB5';
      if (x >= 13 && x <= 18 && y >= 33 && y <= 36 && (y > 33 || x > 13)) // le sas, sa porte et son hublot
        return x === 13 ? (y === 34 ? (n ? '#FFD99A' : '#4FE3FF') : n ? '#FFC46B' : '#4B1A72') : y === 33 ? (n ? '#7A2380' : '#FFF7FE') : x === 16 || y === 36 ? (n ? '#35206F' : '#C9A6E4') : n ? '#4B1A72' : '#E7CFF5';
      const du = (x + .5 - 29) / 11, dv = (36.5 - y) / 10.5, q = du * du + dv * dv; // le dôme géodésique
      if (y <= 36 && q <= 1) {
        if (q > .82) return D[4];
        if (y === 34 && Math.abs(du) < .8) return x % 3 === 1 ? (n ? '#FFF7FE' : '#4FE3FF') : D[3]; // la rangée de hublots
        const lon = du / Math.sqrt(1 - Math.min(.96, dv * dv));
        if (Math.abs(Math.abs(lon) - .5) < .08 || Math.abs(lon) < .05 || Math.abs(dv - .55) < .05) return D[3];
        return du < -.2 && dv > .45 ? D[0] : du > .42 ? D[2] : D[1];
      }
      if (y === 37 && x >= 17 && x <= 41) return metal; // le socle
      if (x >= 60 && x <= 79 && (x - 60) % 10 < 8) { // les panneaux solaires
        if (y === 33) return n ? '#35206F' : '#8FF0FF';
        if (y === 34) return x % 3 === 0 ? (n ? '#150B31' : '#2D1A62') : n ? '#241050' : '#4FE3FF';
        if ((y === 35 || y === 36) && (x - 60) % 10 % 5 === 1) return metal;
      }
      for (const [bx, by, rx, ry] of [[58, 40, 3, 2], [71, 41, 4, 2.2], [89, 38, 3, 1.8]]) { const a = (x + .5 - bx) / rx, b = (y + .5 - by) / ry; // des rochers
        if (a * a + b * b <= 1) return a + b < -.6 ? C.clair : a + b > .5 ? C.roc : C.bloc; }
      if (((x + .5 - 78) / 6) ** 2 + ((y + .5 - 30) / 1.6) ** 2 <= 1) return y < 30 ? C.roc : C.clair; // un cratère
      if (y >= 26) { // le sol, semé de cailloux
        if (y < 29) return hash2(x, y) % 17 === 0 ? C.bloc : C.loin;
        return hash2(x >> 1, y) % 29 === 0 ? C.roc : hash2(x >> 1, y + 1) % 29 === 0 ? C.clair : C.sol;
      }
      const top = marsFalaise(x); // les falaises en strates
      if (y >= top) return y === top ? C.arete : (y - top) % 3 === 2 || x >= 21 && x <= 24 ? C.strate : C.fal;
      if (((x + .5 - 20) / 2.4) ** 2 + ((y + .5 - 6) / 1.8) ** 2 <= 1) return x === 19 && y === 6 ? (n ? '#FFC46B' : '#D9BDEE') : x > 20 ? (n ? '#FFC46B' : '#C9A6E4') : n ? '#FFD99A' : '#FFF7FE'; // Phobos…
      if ((x - 37) ** 2 + (y - 3) ** 2 <= 1) return n ? '#E7CFF5' : '#FFF7FE'; // …et Deimos
      if (n) return hash2(x, y) % 37 === 0 ? (hash2(y, x) % 3 ? '#FFF7FE' : '#8FF0FF') : y < 9 ? '#110927' : '#241050';
      const sd = (x - 74) ** 2 + (y - 7) ** 2; if (sd <= 10) return sd <= 4 ? '#FFF7FE' : '#FFD99A'; // le petit soleil
      return y < 5 ? '#D9BDEE' : y < 10 ? '#E7CFF5' : y < 16 ? '#FBE9FF' : '#FFD99A';
    };
  },
  souk: n => { // un souk : des étals sous des auvents rayés, des pyramides d'épices, des paniers, le fil des lanternes, des murs ocre rose à moucharabiehs, un minaret (lanternes, passants, chat : PXANIM.souk)
    const mur = n ? '#2D1A62' : mixHex('#FFD99A', '#F4B5E8', .5), mur2 = n ? '#35206F' : mixHex('#FFD99A', '#FBE9FF', .4), ombre = n ? '#150B31' : mixHex(mur, '#7A2380', .38), arete = n ? '#4B1A72' : '#FFF7FE';
    const AUV = n ? [['#7A2380', '#4B1A72'], ['#4B1A72', '#7A2380'], ['#35206F', '#7A2380']] : [['#FF4FD8', '#FFF7FE'], ['#4FE3FF', '#FFF7FE'], ['#FFC46B', '#FFF7FE']], PLI = AUV.map(p => p.map(c => mixHex(c, '#2D1A62', .25)));
    const EP = [['#FFC46B', '#FFD99A', mixHex('#FFC46B', '#7A2380', .3)], ['#FF8FE6', '#F4B5E8', '#FF4FD8'], ['#4FE3B0', mixHex('#4FE3B0', '#FFF7FE', .5), '#22A783']].map(c => n ? c.map(v => mixHex(v, '#241050', .4)) : c);
    const PAN = [['#7A2380', mixHex('#7A2380', '#FF8FE6', .45)], ['#22A783', '#4FE3B0'], ['#FFC46B', '#FFD99A'], ['#FF8FE6', '#F4B5E8']].map(c => n ? c.map(v => mixHex(v, '#241050', .45)) : c); // dattes, olives, citrons, boutons de rose
    const MS = [mixHex(mur, '#7A2380', .15), mixHex(mur2, '#7A2380', .15)], ombre2 = mixHex(ombre, '#110927', .3); // murs dans l'ombre, haut de l'ombre sous l'auvent
    const osier = n ? ['#4B1A72', '#35206F', '#7A2380'] : ['#FFC46B', mixHex('#FFC46B', '#7A2380', .3), '#FFD99A'];
    return (x, y) => {
      const pan = SOUK_PANIERS.find(([px]) => x >= px && x < px + 6); // les paniers, devant les étals
      if (pan && y >= 32 && y <= 36) { const i = x - pan[0], bord = i === 0 || i === 5, c = PAN[pan[1]];
        if (y === 33 || y === 32 && !bord) return hash2(x, y) % 3 ? c[0] : c[1];
        if (y === 34) return osier[2];
        if (y === 35 || !bord) return (x + y) % 2 ? osier[0] : osier[1]; }
      if (y === 35) return n ? '#201246' : '#D9BDEE'; // l'ombre au pied des étals
      if (y > 35) { const r = y - 36; return r % 3 === 2 || (x + (r / 3 | 0) * 3) % 6 === 0 ? (n ? '#201246' : '#D9BDEE') : n ? '#241050' : '#E7CFF5'; } // les pavés
      const e = SOUK_ETALS.findIndex(([a, b]) => x >= a && x <= b);
      if (e >= 0) { const [a, b] = SOUK_ETALS[e];
        if ((x === a || x === b) && y >= 21) return n ? '#150B31' : '#8E5BB5'; // les poteaux
        if (y === 29) return n ? '#4B1A72' : '#8E5BB5'; // le comptoir…
        if (y >= 30) return (x + y) % 4 === 0 || (x - y + 64) % 4 === 0 ? (n ? '#4B1A72' : '#4FE3FF') : n ? '#2D1A62' : '#FFF7FE'; // …et son devant en zellige
        for (const [cx, h, k] of SOUK_EPICES) { const r = y - 28 + h, dx = x - cx, hw = Math.round(r * .5); // les pyramides d'épices sur leurs plateaux
          if (y === 28 && Math.abs(dx) <= Math.round((h - 1) * .5) + 1) return n ? '#7A2380' : '#FFD99A';
          if (y < 28 && r >= 0 && Math.abs(dx) <= hw) return r === 0 || hw && dx === -hw ? EP[k][1] : dx > hw / 2 ? EP[k][2] : hash2(x, y) % 6 ? EP[k][0] : EP[k][1]; }
        if (y >= 17 && y <= 21) { const st = ((x - a) / 3 | 0) % 2; // l'auvent rayé, festonné
          if (y === 17 && x > a && x < b) return PLI[e][st];
          if (y > 17 && (y < 21 || (x - a) % 3 !== 2)) return AUV[e][st]; }
        if (y >= 21) { if ((x - a) % 6 === 4 && y <= 24) return y === 22 ? (n ? '#4B1A72' : '#8E5BB5') : (x >> 1) % 2 ? (n ? '#4B1A72' : '#22A783') : n ? '#7A2380' : '#FF4FD8'; // des bouquets d'herbes et de piments
          return y === 22 ? ombre2 : ombre; } // l'ombre sous l'auvent
      }
      if (x <= 58 && y === soukFil(x)) return n ? '#4B1A72' : '#7A2380'; // le fil des lanternes
      for (const [fx, fy] of SOUK_FENETRES) if (x >= fx && x <= fx + 3 && y >= fy && y <= fy + 4 && (y > fy || x > fx && x < fx + 3)) return (x + y) % 2 ? (n ? '#FFC46B' : '#4B1A72') : n ? '#4B1A72' : '#8E5BB5'; // les moucharabiehs
      if (x >= 80 && x <= 85 && y >= 1) { // le minaret, derrière la bulle
        if (y === 1) return x % 2 ? mur2 : n ? '#110927' : '#BFF6FF';
        if (y === 3) return n ? '#22A783' : '#4FE3B0';
        if (x >= 82 && x <= 83 && y >= 5 && y <= 7) return n ? '#FFC46B' : '#4B1A72';
        return x === 85 ? ombre : mur2;
      }
      if ((x === 82 || x === 83) && y === 0) return '#FFC46B';
      const top = x < 28 ? 6 : x < 59 ? 8 : 6, c = x >= 28 && x < 59 ? mur2 : mur; // les murs, crénelés
      if (y >= top || y === top - 1 && x % 4 < 2) return y >= 30 ? (((x >> 1) + (y >> 1)) % 2 ? (n ? '#35206F' : '#4FE3FF') : n ? '#201246' : '#FFF7FE') : y < top ? arete : x === 27 || x === 59 || hash2(x, y) % 23 === 0 ? MS[+(c === mur2)] : c;
      if (n) return (x - 42) ** 2 + (y - 3) ** 2 <= 5 && (x - 43) ** 2 + (y - 2) ** 2 > 4 ? '#FFF7FE' : hash2(x, y) % 23 === 0 ? '#FFF7FE' : '#110927';
      return y < 3 ? '#8FF0FF' : '#BFF6FF';
    };
  },
  moulinEau: n => { // un moulin en pierre au bord de la rivière, son bief en bois sur pilotis, la berge, des arbres et des collines (roue, eau, canard, barque, lucioles : PXANIM.moulinEau)
    const mur = n ? '#35206F' : '#E7CFF5', joint = n ? '#201246' : '#C9A6E4', ombre = n ? '#2D1A62' : '#D9BDEE', eau = n ? '#241050' : '#4FE3FF', bois = n ? '#35206F' : '#8E5BB5', W = MOULIN_EAU;
    const toit = n ? '#150B31' : '#7A2380', toit2 = n ? '#110927' : '#4B1A72';
    return (x, y) => {
      if (y >= W) { // la rivière et le reflet du moulin
        if (x >= 1 && x <= 23 && y > W && y < W + 5 && (x + y) % 2) return n && x >= 10 && x <= 12 && y <= W + 3 ? '#FFC46B' : mixHex(eau, mur, .35); // un reflet tremblé
        return hash2(x >> 2, y) % 9 === 0 ? (n ? '#35206F' : '#BFF6FF') : y === W ? (n ? '#35206F' : '#8FF0FF') : eau;
      }
      if (x >= 17 && x <= 18 && y >= 3 && y <= 8) return y === 3 ? joint : mur; // la cheminée
      const hw = Math.round((y - 5) * 1.7); // le toit
      if (y >= 5 && y <= 12 && Math.abs(x - 12) <= hw) return Math.abs(x - 12) === hw || y === 12 ? toit2 : y % 2 === 0 && (x + y) % 4 === 0 ? toit2 : toit;
      if (x >= 1 && x <= 23 && y >= 13) { // le mur de pierre, la fenêtre, la porte
        if (x >= 9 && x <= 13 && y >= 18 && y <= 22) { if (x === 9 || x === 13 || y === 18 || y === 22 || x === 11 || y === 20) return n ? '#4B1A72' : '#8E5BB5';
          return n ? (x === 10 && y === 19 ? '#FFD99A' : '#FFC46B') : x === 10 && y === 19 ? '#FFF7FE' : '#4FE3FF'; }
        if (x >= 4 && x <= 7 && y >= 29 && (y > 29 || x > 4 && x < 7)) return x === 4 || x === 7 || y === 29 ? toit2 : n ? '#150B31' : '#7A2380';
        const c = (y - 13) / 3 | 0;
        if (y >= 35 || (y - 13) % 3 === 2 || (x + c * 2) % 5 === 0) return joint;
        return x >= 21 ? ombre : hash2(x, y) % 17 === 0 ? ombre : mur;
      }
      if (y === 26 && x >= 24 && x <= 31) return toit2; // l'axe de la roue
      if (x >= 34 && y >= 11 && y <= 13) return y === 11 ? (n ? '#35206F' : '#4FE3FF') : x % 6 === 0 ? toit2 : bois; // le bief
      if ((x === 52 || x === 64 || x === 76 || x === 88) && y > 13) return bois; // ses pilotis
      if (y >= 31 + Math.round(Math.sin(x * .2))) return hash2(x, y) % 7 === 0 ? (n ? '#150B31' : '#22A783') : n ? '#201246' : '#4FE3B0'; // la berge
      for (const [tx, ty, r] of [[62, 22, 6], [74, 19, 7], [86, 23, 6]]) { const q = (x - tx) ** 2 + (y - ty) ** 2; // des arbres
        if (q <= r * r) return x - tx + y - ty < -r / 2 ? (n ? '#201246' : '#4FE3B0') : n ? '#150B31' : '#22A783';
        if (x === tx && y > ty) return n ? '#150B31' : '#7A2380'; }
      if (y >= 22 + Math.round(Math.sin(x * .07) * 3 + Math.sin(x * .19))) return n ? '#2D1A62' : '#D9BDEE'; // les collines
      const m = (x - 50) ** 2 + (y - 6) ** 2;
      if (n) return m <= 9 && (x - 52) ** 2 + (y - 5) ** 2 > 6 ? '#FFF7FE' : hash2(x, y) % 41 === 0 ? '#FFF7FE' : y < 8 ? '#110927' : y < 16 ? '#241050' : '#4B1A72';
      if (m <= 8) return m <= 2 ? '#FFF7FE' : '#FFD99A';
      return y < 4 ? '#8FF0FF' : y < 10 ? '#BFF6FF' : y < 16 ? '#D9F7FF' : '#FBE9FF';
    };
  },
  ecole: n => { // une école : la façade, ses fenêtres, l'horloge, le clocheton, la porte, un marronnier et son banc, une haie, le préau, une marelle à la craie dans la cour (cloche, aiguilles, enfants, halos : PXANIM.ecole)
    const mur = n ? '#2D1A62' : '#FBE9FF', pil = n ? '#201246' : '#E7CFF5', toit = n ? '#150B31' : '#7A2380', toit2 = n ? '#110927' : '#4B1A72', cadre = n ? '#35206F' : '#8E5BB5';
    const sol = n ? '#201246' : '#E7CFF5', craie = n ? '#35206F' : '#FFF7FE', feuille = n ? ['#150B31', '#201246'] : ['#22A783', '#4FE3B0'], bois = n ? '#35206F' : '#7A2380';
    return (x, y) => {
      const dx = x - 6, dy = y - 13; // le marronnier, en fleurs le jour
      if (y < 23 && dx * dx + dy * dy <= 52 + hash2(x >> 1, y >> 1) % 3 * 10) return !n && hash2(x, y) % 11 === 0 ? '#FBE9FF' : dx + dy < -4 ? feuille[1] : feuille[0];
      if (x >= 5 && x <= 7 && y >= 20 && y < 34) return n ? '#150B31' : x === 7 ? '#7A2380' : '#8E5BB5';
      if (x >= 9 && x <= 17 && (y === 29 || y === 31) || (x === 10 || x === 16) && (y === 30 || y === 32 || y === 33)) return bois; // le banc
      if (y >= 34) { // la cour et la marelle
        if (y >= 35 && y <= 41 && x >= 6 && x <= 34) {
          if (x === 34 && (y === 35 || y === 41)) return sol; // le ciel, arrondi
          if (y === 35 || y === 41 || ECOLE_MARELLE.includes(x) || y === 38 && (x > 18 && x < 22 || x > 26 && x < 30)) return craie;
        }
        return y === 34 ? (n ? '#150B31' : '#D9BDEE') : hash2(x, y) % 19 === 0 ? (n ? '#241050' : '#D9BDEE') : sol;
      }
      if (x >= 15 && x <= 45 && y >= 11) { // la façade
        const cq = (x - 30) ** 2 + (y - 14) ** 2; // l'horloge
        if (cq <= 5) return n ? '#4B1A72' : '#FFF7FE';
        if (cq <= 10) return n ? '#150B31' : '#4B1A72';
        for (const c of ECOLE_FEN) for (const t of [16, 24]) if (x >= c && x <= c + 3 && y >= t && y <= t + 4) {
          if (x === c || x === c + 3 || y === t || y === t + 4) return cadre;
          if (n) return c === 40 && t === 16 ? (y === t + 2 ? '#FFD99A' : '#FFC46B') : '#150B31'; // une seule fenêtre allumée
          return x === c + 1 && y === t + 1 ? '#BFF6FF' : '#4FE3FF';
        }
        if (x >= 27 && x <= 33 && y >= 24) return x === 27 || x === 33 || x === 30 || y === 24 ? cadre : n ? '#150B31' : '#22A783'; // la porte
        if (x <= 16 || x >= 44 || y === 11 || y >= 31) return pil;
        return hash2(x, y) % 29 === 0 ? pil : mur;
      }
      if (y >= 6 && y <= 10 && x >= 23 - y && x <= 37 + y) return y === 10 ? toit2 : y % 2 && x % 3 === 0 ? toit2 : toit; // le toit
      if (x >= 28 && x <= 32 && y >= 1 && y <= 5) return y === 1 ? toit : x === 28 || x === 32 ? pil : n ? '#110927' : '#4B1A72'; // le clocheton
      if (x === 30 && y === 0) return toit;
      if (x === 54 && y >= 23) return n ? '#35206F' : '#4B1A72'; // le lampadaire
      if (x >= 53 && x <= 55 && (y === 21 || y === 22)) return y === 21 ? toit2 : n ? '#FFD99A' : '#E7CFF5';
      if (x >= 58 && y >= 17) { // le préau
        if (y <= 19) return y === 19 ? toit2 : toit;
        if ((x - 60) % 11 === 0) return n ? '#35206F' : '#FBE9FF';
        return n ? '#110927' : '#D9BDEE';
      }
      if (x >= 46 && y >= 30 - (hash2(x >> 1, 3) % 2)) return hash2(x, y) % 5 === 0 ? feuille[1] : feuille[0]; // la haie
      if (n) return y < 16 && hash2(x, y) % 37 === 0 ? '#FFF7FE' : y < 8 ? '#110927' : y < 18 ? '#241050' : '#4B1A72';
      return y < 5 ? '#8FF0FF' : y < 11 ? '#BFF6FF' : y < 18 ? '#D9F7FF' : '#FBE9FF';
    };
  },
  vignoble: n => { // un coteau de vignes en rangs de plus en plus larges vers le bas, des grappes, un chemin, un mas provençal et son pigeonnier, un cyprès, des collines (tracteur, vendangeurs, oiseaux, lucioles, halos : PXANIM.vignoble)
    const sol = n ? '#201246' : '#F4B5E8', sol2 = n ? '#150B31' : '#FF8FE6', vigne = n ? ['#35206F', '#4B1A72'] : ['#22A783', '#4FE3B0'], raisin = '#7A2380';
    const mur = n ? '#35206F' : '#FFD99A', mur2 = n ? '#2D1A62' : '#FFC46B', tuile = n ? '#150B31' : '#FF8FE6', tuile2 = n ? '#110927' : '#7A2380';
    return (x, y) => {
      const c = vigneChemin(x);
      if (y === c || y === c + 1) return hash2(x, y) % 6 === 0 ? (n ? '#201246' : '#E7CFF5') : n ? '#241050' : '#FBE9FF'; // le chemin
      if (y === 9 && x >= 16 && x <= 18 || y === 10 && x >= 14 && x <= 20) return y === 10 ? tuile2 : tuile; // le toit du pigeonnier
      if (x >= 15 && x <= 19 && y >= 11 && y < c) { if (x === 17 && (y === 13 || y === 14)) return n ? '#FFC46B' : '#4B1A72'; return x === 19 || hash2(x, y) % 9 === 0 ? mur2 : mur; } // le pigeonnier
      if (y >= 14 && y <= 16 && Math.abs(x - 9) <= 4 + (y - 14) * 2) return y === 16 || (x + y) % 3 === 0 ? tuile2 : tuile; // le toit de tuiles
      if (x >= 2 && x <= 14 && y >= 17 && y < c) { // le mas : volets, fenêtres, porte
        for (const [wx, wy] of VIGNE_FEN) if (wy === 20 && y >= 20 && y <= 21) { if (x === wx - 1 || x === wx) return n ? (y === 20 ? '#FFD99A' : '#FFC46B') : '#4B1A72'; if (x === wx - 2 || x === wx + 1) return n ? '#201246' : '#22A783'; }
        if (x >= 9 && x <= 10 && y >= c - 4) return n ? '#150B31' : '#7A2380';
        return hash2(x, y) % 9 === 0 ? mur2 : mur;
      }
      const w = y < 10 ? 0 : y < 14 ? 1 : 2; // le cyprès
      if (y >= 8 && y < c && Math.abs(x - 23) <= w) return n ? '#150B31' : x < 23 ? '#4FE3B0' : '#22A783';
      const d = y - vigneTop(x);
      if (d >= 0) { // les rangs de vigne
        let i = VIGNE_RANGS.length - 1; while (VIGNE_RANGS[i][0] > d) i--;
        const [o, t] = VIGNE_RANGS[i], l = d - o, grappe = i >= 3 && x % 3 === 1 && hash2(x >> 1, i) % 3 === 0;
        if (l < t) return grappe && l === t - 1 ? raisin : i < 3 && (x + i) % 3 === 0 ? sol : l === 0 && hash2(x >> 1, i) % 3 ? vigne[1] : vigne[0]; // des ceps espacés au loin, le haut des feuilles éclairé
        if (grappe && l === t) return raisin; // le bas de la grappe
        return hash2(x, y) % 17 === 0 ? sol2 : sol;
      }
      if (y >= 13 + Math.round(Math.sin(x * .08 + 2) * 2 + Math.sin(x * .23))) return n ? '#2D1A62' : '#D9BDEE'; // les collines
      const m = (x - 38) ** 2 + (y - 5) ** 2;
      if (n) return m <= 9 && (x - 40) ** 2 + (y - 4) ** 2 > 6 ? '#FFF7FE' : hash2(x, y) % 41 === 0 ? '#FFF7FE' : y < 6 ? '#110927' : y < 11 ? '#241050' : '#4B1A72';
      if (m <= 8) return m <= 2 ? '#FFF7FE' : '#FFD99A';
      return y < 4 ? '#8FF0FF' : y < 9 ? '#BFF6FF' : y < 13 ? '#D9F7FF' : '#FBE9FF';
    };
  },
  ruines: n => { // des ruines face à la Méditerranée : un arc, une grande colonne brisée, une plus courte, une colonnade et son architrave, un fronton tombé, une pierre, du lierre et des herbes, un cap (lézard, papillons, cailloux, chouette : PXANIM.ruines)
    const pierre = n ? '#35206F' : '#FBE9FF', ombre = n ? '#2D1A62' : '#E7CFF5', joint = n ? '#201246' : '#D9BDEE', bord = n ? '#4FE3FF' : '#FFF7FE', lierre = n ? ['#150B31', '#201246'] : ['#22A783', '#4FE3B0'], C = RUINES_COL;
    const colonne = (x, y, x0, top) => x === x0 ? bord : x === x0 + 4 || y === top || y % 6 === 4 ? joint : x === x0 + 1 || x === x0 + 3 ? ombre : pierre; // fûts cannelés, tambours
    return (x, y) => {
      if (x >= 6 && x <= 16 && y >= 36 && !(y === 36 && (x === 6 || x === 16))) return y === 36 ? (n ? '#4B1A72' : '#FFF7FE') : x === 16 ? joint : ombre; // la pierre du lézard
      const pw = (y - 34) * 1.5; // le fronton tombé, sa corniche et sa fissure
      if (y >= 34 && y <= 40 && Math.abs(x - 52) <= pw) return Math.abs(x - 52) > pw - 1.5 || y === 40 ? (x < 52 && y < 40 && n ? bord : pierre) : x === 54 - (y % 2) ? joint : ombre;
      if (x >= C && x < C + 5 && y >= RUINES_HAUT[x - C] && y <= 34) return x <= C + 1 && y >= 18 && y <= 30 && hash2(x, y >> 1) % 3 === 0 ? lierre[(x + y) % 2] : colonne(x, y, C, RUINES_HAUT[x - C]); // la grande colonne
      const ct = 22 + [1, 0, 2, 1, 3][x - 37]; // la colonne courte
      if (x >= 37 && x <= 41 && y >= ct && y <= 34) return colonne(x, y, 37, ct);
      if ((y === 35 || y === 36) && (x >= C - 2 && x <= C + 6 || x >= 35 && x <= 43)) return y === 35 ? pierre : joint; // leurs socles
      const ad = Math.hypot(x - 11, y - 15); // l'arc, ébréché en haut à droite
      if (y <= 15 && ad > 4.5 && ad <= 8.5 && !(x > 14 && y < 10) || y > 15 && y <= 36 && (x >= 3 && x <= 6 || x >= 16 && x <= 19)) {
        if (x <= 8 && y >= 8 && y <= 26 && hash2(x, y >> 1) % 3 === 0) return lierre[(x + y) % 2]; // le lierre qui pend
        if (y > 15 ? x === 3 || x === 16 : ad > 7.7) return bord;
        if (y > 15 ? y % 4 === 0 : Math.atan2(15 - y, x - 11) / Math.PI * 7 % 1 < .18) return joint;
        return x === 19 || x === 6 ? ombre : pierre;
      }
      for (const cx of [62, 72, 82]) { // la colonnade
        if (x >= cx && x < cx + 4 && y >= 15 && y <= 34) return x === cx ? bord : x === cx + 3 || y % 6 === 4 ? joint : x === cx + 2 ? ombre : pierre;
        if (x >= cx - 1 && x <= cx + 4 && (y === 35 || y === 36)) return y === 35 ? pierre : joint;
      }
      if (y >= 12 && y <= 14 && x >= 60 && x <= 86 - (y - 12) * 2) return y === 14 ? joint : y === 12 && n ? bord : pierre; // l'architrave, cassée à droite
      if ((y === 35 || y === 36) && hash2(x, 5) % 5 === 0 && (y === 36 || hash2(x, 6) % 2)) return lierre[1]; // les herbes
      if (y >= 37) return y === 37 && hash2(x, 3) % 4 === 0 ? lierre[0] : hash2(x, y) % 7 === 0 ? (n ? '#2D1A62' : '#FFC46B') : n ? '#201246' : '#FFD99A'; // le sol
      if (x >= 66 && y >= 19 && y < 24 && y >= 24 - Math.round(4 * Math.sin((x - 66) / 30 * Math.PI))) return n ? '#2D1A62' : '#D9BDEE'; // le cap
      if (y >= 24) { // la mer et le reflet du soleil ou de la lune
        if (x >= 34 && x <= 38 && (x + y) % 3 === 0) return n ? '#E7CFF5' : '#FFF7FE';
        return hash2(x, y) % 31 === 0 ? (n ? '#4B1A72' : '#FFF7FE') : n ? '#241050' : y < 27 ? '#4FE3FF' : '#8FF0FF';
      }
      const m = (x - 36) ** 2 + (y - 6) ** 2;
      if (n) return m <= 9 && (x - 38) ** 2 + (y - 5) ** 2 > 6 ? '#FFF7FE' : hash2(x, y) % 37 === 0 ? '#FFF7FE' : y < 8 ? '#110927' : y < 16 ? '#241050' : '#4B1A72';
      if (m <= 8) return m <= 2 ? '#FFF7FE' : '#FFD99A';
      return y < 6 ? '#4FE3FF' : y < 12 ? '#8FF0FF' : y < 18 ? '#BFF6FF' : '#D9F7FF';
    };
  },
  oasis: n => { // un bassin bordé d'herbe, deux palmiers dattiers et leurs dattes, une tente nomade rayée, des dunes, un ciel très étoilé la nuit (palmes, scintillement, caravane, oiseau, lanterne : PXANIM.oasis)
    const sable = n ? ['#35206F', '#2D1A62'] : ['#FFD99A', '#FFC46B'], tronc = n ? ['#150B31', '#110927'] : ['#7A2380', '#4B1A72'];
    return (x, y) => {
      if (y >= 29 && y <= 37 && x >= (y === 29 ? 1 : 0) && x <= (y === 29 ? 10 : 11)) { // la tente nomade, ses bandes et son entrée
        if (x >= 4 && x <= 7 && y >= 32) return n ? '#110927' : '#4B1A72';
        if (y === 29 || x === 0 || x === 11) return n ? '#2D1A62' : '#7A2380';
        return (y >> 1) % 2 ? (n ? '#4B1A72' : '#FF4FD8') : n ? '#35206F' : '#FBE9FF';
      }
      for (const [tx, ty, bx] of OASIS_PALMIERS) { // les troncs penchés, bagués, et les dattes
        if (y > ty && y <= 37 && (x === tx - 1 || x === tx + 1) && y <= ty + 2 && hash2(x, y) % 3) return n ? '#4B1A72' : '#FFC46B';
        const cx = tx + Math.round(((y - ty) / (36 - ty)) ** 2 * (bx - tx));
        if (y >= ty && y <= 37 && (x === cx || x === cx + 1)) return y % 2 ? tronc[1] : tronc[0];
      }
      if (oasisEau(x, y)) return y === OASIS_BASSIN[1] - OASIS_BASSIN[3] ? (n ? '#4B1A72' : '#8FF0FF') : n ? '#110927' : '#4FE3FF'; // l'eau, miroir sombre la nuit
      if (oasisEau(x, y, 2)) return hash2(x, y) % 4 ? (n ? '#150B31' : '#22A783') : n ? '#201246' : '#4FE3B0'; // la berge
      const r = oasisDune(x);
      const v = 27 + Math.round(Math.sin(x * .13 + 2)); // le sable devant, ridé, sous une petite crête
      if (y >= v) return y === v || hash2(x >> 1, y) % 9 === 0 ? sable[1] : sable[0];
      if (y >= r) return oasisDune(x + 1) < r || y === r && hash2(x, 3) % 3 === 0 ? sable[1] : sable[0]; // les dunes, ombrées sur leur pente
      const m = (x - 27) ** 2 + (y - 6) ** 2;
      if (n) return m <= 9 && (x - 29) ** 2 + (y - 5) ** 2 > 6 ? '#FFF7FE' : hash2(x, y) % 13 === 0 ? (hash2(y, x) % 3 ? '#FFF7FE' : '#BFF6FF') : y < 7 ? '#110927' : y < 14 ? '#241050' : '#4B1A72';
      if (m <= 8) return m <= 2 ? '#FFF7FE' : '#FFD99A';
      return y < 5 ? '#4FE3FF' : y < 10 ? '#8FF0FF' : y < 15 ? '#BFF6FF' : '#D9F7FF';
    };
  },
  rucher: n => { // trois ruches en bois peintes dans un pré fleuri, des rangs de lavande devant, une haie, un arbre, des collines (abeilles, essaim, papillon, lucioles, chouette, hérisson : PXANIM.rucher)
    return (x, y) => {
      for (const [hx, c] of RUCHES) { // les ruches : toit, deux hausses, trou d'envol, planche, pieds
        if (y >= 25 && y <= 26 && x >= hx - 1 && x <= hx + 8) return y === 25 ? (n ? '#4B1A72' : '#FFF7FE') : n ? '#35206F' : '#D9BDEE';
        if (y >= 27 && y <= 35 && x >= hx && x <= hx + 7) {
          if (y === 35 && x >= hx + 2 && x <= hx + 5) return n ? '#110927' : '#4B1A72';
          const sh = x === hx + 7 || y === 31 ? (n ? .45 : .3) : 0;
          return n ? mixHex('#35206F', '#150B31', sh) : mixHex(c, '#7A2380', sh);
        }
        if (y === 36 && x >= hx - 1 && x <= hx + 8) return n ? '#2D1A62' : '#FFC46B';
        if (y >= 37 && y <= 38 && (x === hx || x === hx + 7)) return n ? '#150B31' : '#4B1A72';
      }
      if (y >= 12 && y <= 36 && (x === 4 || x === 5) || y === 19 && x >= 6 && x <= 9) return n ? '#150B31' : x === 5 ? '#4B1A72' : '#7A2380'; // le tronc et sa branche
      if ((x - 5) ** 2 + (y - 11) ** 2 <= 36) return n ? (hash2(x, y) % 5 ? '#150B31' : '#201246') : hash2(x, y) % 5 ? '#22A783' : (x - 3) ** 2 + (y - 8) ** 2 < 10 ? '#4FE3B0' : '#7A2380'; // le feuillage, quelques fruits
      if (y >= 38) { // les rangs de lavande : des touffes en quinconce, épis clairs en haut, tiges en bas
        const r = Math.floor((y - 38) / 3), l = (y - 38) % 3, d = Math.abs((x + r * 3) % 6 - 2.5);
        if (l === 0 && d < 1.5 || l === 1 && d < 2.5) return (l === 0) === (x % 2 === 0) ? (n ? '#4B1A72' : '#D9BDEE') : n ? '#35206F' : '#7A2380';
        return l === 2 && d < 1.5 ? (n ? '#150B31' : '#22A783') : n ? '#201246' : '#4FE3B0';
      }
      if (y >= 27) return hash2(x, y) % 11 === 0 ? (n ? '#4B1A72' : ['#FFF7FE', '#FF4FD8', '#FFC46B'][hash2(y, x) % 3]) : n ? '#201246' : '#4FE3B0'; // le pré fleuri
      if (y >= 22 - (hash2(x >> 2, 9) % 2)) return n ? '#150B31' : hash2(x, y) % 6 ? '#22A783' : '#4FE3B0'; // la haie
      if (y >= 16 + Math.round(Math.sin(x * .09 + 1) * 2 + Math.sin(x * .27))) return n ? '#2D1A62' : '#D9BDEE'; // les collines
      const m = (x - 26) ** 2 + (y - 6) ** 2;
      if (n) return m <= 9 && (x - 28) ** 2 + (y - 5) ** 2 > 6 ? '#FFF7FE' : hash2(x, y) % 31 === 0 ? '#FFF7FE' : y < 7 ? '#110927' : y < 13 ? '#241050' : '#4B1A72';
      if (m <= 8) return m <= 2 ? '#FFF7FE' : '#FFD99A';
      return y < 5 ? '#4FE3FF' : y < 10 ? '#8FF0FF' : y < 15 ? '#BFF6FF' : '#D9F7FF';
    };
  },
  baleine: n => (x, y) => { // le large : un horizon, la mer qui moutonne et le reflet du soleil ou de la lune (la baleine : PXANIM.baleine)
    if (y >= 24) { const ref = Math.abs(x - 40) < 3 - (y - 24) * .08 && (x + y) % 3; if (ref) return n ? '#E7CFF5' : '#FFF7FE';
      return hash2(x >> 1, y) % 11 === 0 ? (n ? '#4B1A72' : '#FFF7FE') : y < 30 ? (n ? '#35206F' : '#BFF6FF') : n ? '#241050' : '#8FF0FF'; }
    if ((x - 40) ** 2 + (y - 14) ** 2 <= 10) return n ? '#E7CFF5' : '#FFD99A'; // la lune ou le soleil
    if (n) return hash2(x, y) % 41 === 0 ? '#FFF7FE' : y < 12 ? '#110927' : '#241050';
    return y < 8 ? '#8FF0FF' : y < 16 ? '#BFF6FF' : y < 21 ? '#D9F7FF' : '#F4B5E8';
  },
  cafeFace: n => (x, y) => { // la façade du café d'en face, son store rayé et le trottoir (passants : PXANIM.cafeFace)
    if (x === 90 && y >= 20 && y < 42) return '#2D1A62'; // réverbère
    if (y >= 17 && y <= 18 && x >= 88 && x <= 92) return n ? '#FFC46B' : '#FFD99A';
    if (y >= 43) return y === 45 && x % 10 < 5 ? '#FFD99A' : n ? '#201246' : '#8E5BB5';
    if (y === 42) return n ? '#4B1A72' : '#C9A6E4';
    if (y >= 38) return x % 10 === 0 ? (n ? '#201246' : '#D9BDEE') : (n ? '#35206F' : '#E7CFF5');
    if (y < 5) return n ? (hash2(x, y) % 31 === 0 ? '#FFF7FE' : '#110927') : '#BFF6FF';
    if (y >= 19 && y <= 22) return (x >> 2) % 2 ? '#FF4FD8' : '#FFF7FE'; // store
    if (y === 23) return x % 4 < 2 ? '#FF4FD8' : n ? '#4B1A72' : '#F4B5E8';
    if (y >= 15 && y <= 17 && x >= 36 && x <= 59) return y === 16 && x > 37 && x < 58 && x % 2 ? (n ? '#4FE3FF' : '#8FF0FF') : '#2D1A62'; // enseigne
    if (y >= 24 && y <= 37 && x >= 44 && x <= 51) return y >= 26 && y <= 32 && x >= 46 && x <= 49 ? (n ? '#FFD99A' : '#BFF6FF') : '#2D1A62'; // porte
    if (y >= 24 && y <= 37 && x >= 12 && x <= 83) { // vitrine : tables à l'intérieur
      if (y === 24 || y === 37 || x === 12 || x === 83 || x === 28 || x === 67) return '#2D1A62';
      if (y === 33 && x % 12 >= 3 && x % 12 <= 8 || y > 33 && (x % 12 === 5)) return n ? '#7A2380' : '#8E5BB5';
      return n ? '#FFC46B' : '#D9F7FF';
    }
    for (const a of [8, 44, 80]) if (y >= 8 && y <= 13 && x >= a && x < a + 8) return x === a || x === a + 7 || y === 8 ? '#2D1A62' : n ? (hash2(a, 2) % 2 ? '#FFC46B' : '#201246') : '#BFF6FF';
    return y % 4 === 3 || (x + ((y >> 2) % 2) * 4) % 8 === 7 ? (n ? '#35206F' : '#FF8FE6') : (n ? '#4B1A72' : '#F4B5E8'); // briques
  },
  rue: n => { // la Mini ville vue du rez-de-chaussée : boutiques sous leur store, réverbères, trottoir et chaussée (passants, vélo, voitures : PXANIM.rue)
    const mur = n ? ['#2D1A62', '#35206F', '#201246', '#2D1A62'] : ['#E7CFF5', '#F4B5E8', '#D9BDEE', '#FBE9FF'], store = ['#FF4FD8', '#4FE3FF', '#FFC46B', '#FF8FE6'];
    const fen = ['#FFC46B', '#FFC46B', '#FFD99A', '#FF8FE6', '#8FF0FF'], ciel = n ? '#110927' : '#BFF6FF';
    const base = (x, y) => {
      if (y >= 46) return n ? '#2D1A62' : '#E7CFF5'; // notre trottoir
      if (y >= 37) return y === 41 && x % 10 < 5 ? (n ? '#FFC46B' : '#FFD99A') : n ? '#201246' : '#8E5BB5'; // chaussée
      if (y === 36) return n ? '#150B31' : '#C9A6E4'; // bordure
      if (y >= 33) return x % 8 === 0 ? (n ? '#2D1A62' : '#E7CFF5') : n ? '#35206F' : '#FBE9FF'; // trottoir d'en face
      const i = RUE_BAT.findLastIndex(([a]) => x >= a), [a, top] = RUE_BAT[i], e = (RUE_BAT[i + 1]?.[0] ?? 96) - a, bx = x - a, m = mur[i];
      if (y < top) return n && hash2(x, y) % 37 === 0 ? '#FFF7FE' : ciel;
      if (y === top) return n ? '#4B1A72' : '#C9A6E4'; // corniche
      if (x >= 69 && x <= 70 && y >= 3 && y <= 12) return n ? (x === 69 ? '#FF4FD8' : '#FF8FE6') : (x === 69 ? '#FF8FE6' : '#F4B5E8'); // enseigne verticale
      if (y === 32) return n ? '#150B31' : '#C9A6E4'; // soubassement
      if (y >= 23) { // vitrine et porte (à droite ou à gauche selon la boutique)
        if (bx < 2 || bx > e - 3) return m;
        const d0 = i % 2 ? 4 : e - 8, door = bx >= d0 && bx < d0 + 4;
        if (y === 23 || bx === 2 || bx === e - 3 || door && (bx === d0 || bx === d0 + 3)) return '#2D1A62';
        if (door) return y < 28 ? (n ? '#FFD99A' : '#BFF6FF') : n ? '#150B31' : '#8E5BB5';
        if (n) return y === 28 ? '#E8943A' : y > 25 && y < 28 && hash2(x, 1) % 3 === 0 ? store[(i + 2) % 4] : '#FFC46B'; // étagères éclairées
        return (bx + y) % 9 === 0 ? '#FFF7FE' : '#D9F7FF'; // reflet sur la vitre
      }
      if (y === 22) return bx % 4 < 2 ? store[i] : m; // festons du store
      if (y >= 19) return (bx >> 1) % 2 ? store[i] : n ? '#D9BDEE' : '#FFF7FE'; // store rayé
      if (y >= 16 && i % 2 === 0 && bx >= 4 && bx <= e - 5) return y === 17 && x % 2 ? (n ? store[i + 1] : '#8FF0FF') : '#2D1A62'; // enseigne
      const wx = (bx - 2) % 6, row = (y - 3) / 6 | 0, wy = (y - 3) % 6; // fenêtres des étages, 3 × 4 tous les 6 pixels
      if (bx >= 2 && wx < 3 && bx - wx + 3 < e - 1 && y >= 3 && y < 15 && 3 + row * 6 > top && wy < 5) {
        if (wy === 4) return n ? '#4B1A72' : '#FFF7FE'; // appui
        if (!n) return wx === 0 && wy === 0 ? '#FFF7FE' : '#BFF6FF';
        const h = hash2(x - wx, row); return h % 5 < 3 ? fen[h % fen.length] : '#150B31';
      }
      return m;
    };
    return (x, y) => {
      const c = base(x, y), lx = RUE_LAMP.find(l => Math.abs(x - l) <= 4);
      if (lx == null) return c;
      if (x === lx && y >= 16 && y <= 35) return n ? '#110927' : '#2D1A62'; // réverbère
      if (y === 15 && Math.abs(x - lx) <= 1) return '#2D1A62';
      if (y === 16 && Math.abs(x - lx) <= 1) return n ? '#BFF6FF' : '#FFF7FE';
      if (!n) return c;
      const d = Math.hypot(x - lx, y - 16.5); // halo néon cyan, mêlé aux couleurs du dessous (comme les néons de la Mini ville)
      if (d < 4) return mixHex(c, '#4FE3FF', d < 2.5 ? .4 : .2);
      return y >= 33 && y <= 35 && Math.abs(x - lx) <= y - 30 ? mixHex(c, '#4FE3FF', .2) : c; // flaque de lumière sur le trottoir
    };
  },
  montagne: n => (x, y) => { // sommets enneigés, câble du téléphérique et chalet (la cabine : PXANIM.montagne)
    const ridge = Math.min(...[[20, 14], [62, 8], [88, 18]].map(([a, b]) => b + Math.abs(x - a) * .8)), hill = 40 + Math.round(Math.sin(x * .15) * 1.5);
    if (x >= 59 && x <= 65 && y >= 9 && y <= 12 || x >= 4 && x <= 9 && y >= 38 && y <= 42) return y === 9 || y === 38 ? '#2D1A62' : '#E8943A'; // gares
    if (x >= 6 && x <= 62 && y === Math.round(40 - (x - 6) * .5)) return n ? '#7A2380' : '#2D1A62'; // câble
    if (x === 34 && y > 26 && y < hill) return n ? '#7A2380' : '#2D1A62'; // pylône
    if (x >= 78 && x <= 86 && y >= 34 && y < hill) return y === 34 || x === 78 || x === 86 ? '#2D1A62' : x === 82 && y === 36 ? (n ? '#FFC46B' : '#BFF6FF') : '#FFC46B'; // chalet
    if (y >= hill) return (x % 7 === 3 && y < hill + 3) ? (n ? '#22A783' : '#22A783') : n ? '#150B31' : '#4FE3B0';
    if (y >= ridge) return y < ridge + 3 ? (n ? '#E7CFF5' : '#FFF7FE') : n ? '#2D1A62' : '#D9BDEE';
    if (n && hash2(x, y) % 47 === 0) return '#FFF7FE';
    return n ? (y < 12 ? '#110927' : y < 24 ? '#241050' : '#35206F') : (y < 12 ? '#8FF0FF' : y < 24 ? '#BFF6FF' : '#D9F7FF');
  },
  cerisier: n => (x, y) => { // cerisier en fleurs sur une colline, pétales au sol (et qui tombent : PXANIM.petales)
    const hill = 38 + Math.round(Math.sin(x * .06 + 1) * 3);
    for (const [cx, cy, r] of [[22, 15, 8], [34, 11, 9], [47, 15, 8], [29, 22, 7], [42, 21, 7]]) {
      const dx = x - cx, dy = y - cy;
      if (dx * dx + dy * dy <= r * r) return dx + dy > r * .6 ? (n ? '#4B1A72' : '#FF8FE6') : dx + dy < -r * .7 ? (n ? '#F4B5E8' : '#FBE9FF') : hash2(x, y) % 9 === 0 ? (n ? '#FF8FE6' : '#FF4FD8') : (n ? '#7A2380' : '#FFB8EE');
    }
    if (y > 20 && y < hill + 1 && Math.abs(x - 33 - (y - 40) * .15) < 1.6 + (y - 20) * .05) return n ? '#150B31' : '#74449B'; // tronc
    if (y >= hill) return hash2(x, y) % 13 === 0 ? (n ? '#FF8FE6' : '#FFB8EE') : (n ? '#201246' : '#4FE3B0');
    if (n && hash2(x, y) % 47 === 0) return '#FFF7FE';
    return n ? (y < 14 ? '#110927' : y < 28 ? '#241050' : '#35206F') : (y < 14 ? '#D9F7FF' : y < 28 ? '#FBE9FF' : '#E7CFF5');
  },
};
// Vues de la fenêtre
const VIEWS = {
  ciel: { name: 'Ciel changeant', icon: '⛅', price: 0, desc: 'Soleil le jour, lune la nuit',
    html: () => `<div class="sky"><span class="stars"></span><span class="sun">${pix('soleil')}</span><span class="moon">${pix('croissant')}</span><span class="cloud c1">${pix('nuage')}</span><span class="cloud c2">${pix('nuage')}</span></div>` },
  neige: { name: 'Neige', icon: '❄️', price: 200, desc: 'Des flocons qui tombent doucement',
    html: () => `<div class="sky v-neige">${Array.from({ length: 16 }, (_, i) => `<i style="left:${(i * 37) % 100}%;animation-duration:${4 + (i % 4)}s;animation-delay:-${(i * 0.7).toFixed(1)}s"></i>`).join('')}</div>` },
  etoiles: { name: 'Nuit étoilée', icon: '🌌', price: 250, desc: 'Étoiles qui scintillent et étoiles filantes',
    html: () => `<div class="sky v-etoiles"><span class="stars"></span><span class="stars s2"></span><span class="moon">${pix('croissant')}</span><i class="shoot"></i><i class="shoot s2"></i></div>` },
  orage: { name: 'Orage', icon: '⛈️', price: 300, desc: 'Pluie battante et éclairs', rain: .9,
    html: () => `<div class="sky v-orage">${['c1', 'c2', 'c3'].map(c => `<span class="cloud ${c}">${pix('nuageOrage')}</span>`).join('')}<svg class="bolt" viewBox="0 0 20 40" aria-hidden="true"><path d="M12 0L2 22h7L5 40l13-25h-7z" fill="#FFD99A"/></svg><span class="flash"></span></div>` },
  ville: { name: 'Mini ville', icon: '🌃', price: 450, desc: 'Une ville en pixels qui vit la nuit. Clique sur un immeuble !',
    html: () => `<canvas class="ville" width="${VILLE.W}" height="${VILLE.H}" aria-hidden="true"></canvas>` },
  pluie: { name: 'Pluie en ville', icon: '☔', price: 450, desc: 'La Mini ville sous la pluie, avec des parapluies dans la rue', rain: .5,
    html: () => `<canvas class="ville" data-pluie width="${VILLE.W}" height="${VILLE.H}" aria-hidden="true"></canvas>` },
  rue: { name: 'Rue animée', icon: '🚲', price: 450, desc: 'La Mini ville vue du rez-de-chaussée, avec passants et voitures' },
  mer: { name: 'Fond marin', icon: '🐠', price: 300, desc: 'Des poissons, des bulles et des algues' },
  foret: { name: 'Forêt', icon: '🌲', price: 300, desc: 'Des sapins, et des lucioles la nuit', html: () => `<div class="sky v-foret">${pxa('lucioles')}</div>` },
  espace: { name: 'Espace', icon: '🪐', price: 400, desc: 'Une planète à anneau dans les étoiles' },
  lavande: { name: 'Champ de lavande', icon: '💜', price: 250, desc: 'Des rangs de lavande, papillons le jour et lucioles la nuit' },
  couchant: { name: 'Coucher de soleil', icon: '🌅', price: 300, desc: 'Un soleil rayé sur la mer, néon la nuit, et un voilier' },
  cerisier: { name: 'Cerisier en fleurs', icon: '🌸', price: 300, desc: 'Un cerisier rose qui perd ses pétales', html: () => `<div class="sky v-cerisier">${pxa('petales')}</div>` },
  foraine: { name: 'Fête foraine', icon: '🎡', price: 400, desc: "Une grande roue dont les nacelles s'allument une à une pendant le travail" },
  gare: { name: 'Quai de gare', icon: '🚆', price: 350, desc: 'Un train passe à chaque fin de phase, fenêtres ambrées la nuit' },
  train: { name: 'Train de nuit', icon: '🚂', price: 400, desc: 'Le paysage défile : montagnes, villages éclairés, poteaux et passages à niveau' },
  abysses: { name: 'Abysses', icon: '🪼', price: 400, desc: 'Le grand fond, avec des méduses qui brillent la nuit' },
  toits: { name: 'Toits de Paris', icon: '🐈', price: 350, desc: 'Toits de zinc et un chat qui se promène pendant les pauses' },
  desert: { name: 'Désert', icon: '🏜️', price: 300, desc: 'Des dunes et des cactus, des étoiles filantes la nuit' },
  cafeFace: { name: "Café d'en face", icon: '☕', price: 350, desc: 'Une vitrine animée, et plus de passants pendant les pauses' },
  montagne: { name: 'Téléphérique', icon: '🚡', price: 400, desc: 'La cabine monte vers le sommet au fil de ta séance' },
  montgolfieres: { name: 'Montgolfières', icon: '🎈', price: 350, desc: 'Des ballons qui montent au-dessus des collines, brûleurs allumés la nuit' },
  lac: { name: 'Lac tranquille', icon: '🦆', price: 300, desc: 'Un ponton sur un lac entre les sapins, un canard le jour et des lucioles la nuit' },
  banquise: { name: 'Banquise', icon: '🐧', price: 350, desc: 'Des icebergs, un pingouin qui glisse le jour, et la nuit des pingouins qui se baladent sous la neige' },
  fusee: { name: 'Base de lancement', icon: '🚀', price: 400, desc: 'Une fusée décolle toutes les 30 secondes et à chaque fin de phase' },
  cascade: { name: 'Cascade', icon: '💧', price: 350, desc: "Une chute d'eau entre deux falaises, néon cyan la nuit" },
  volcan: { name: 'Volcan', icon: '🌋', price: 400, desc: 'Une île volcanique qui fume, et une éruption à chaque fin de phase' },
  moulins: { name: 'Moulins à vent', icon: '🌷', price: 350, desc: 'Des champs de tulipes et des moulins qui tournent plus vite pendant le travail' },
  lanternes: { name: 'Fête des lanternes', icon: '🏮', price: 400, desc: 'Des lanternes qui montent au-dessus du lac, plus nombreuses pendant les pauses' },
  phare: { name: 'Phare', icon: '🌊', price: 400, desc: 'Un phare sur son rocher, dont le faisceau balaie la mer la nuit' },
  koi: { name: 'Jardin japonais', icon: '🎏', price: 400, desc: 'Un bassin où tournent des carpes koï, plus vite pendant les pauses' },
  cerfsVolants: { name: 'Cerfs-volants', icon: '🪁', price: 350, desc: 'Des cerfs-volants dans le vent, plus nombreux pendant les pauses' },
  savane: { name: 'Savane', icon: '🦒', price: 400, desc: 'Une girafe traverse la savane dorée, et une autre la suit pendant les pauses' },
  ferme: { name: 'Ferme aux moutons', icon: '🐑', price: 350, desc: 'Les moutons broutent le jour, et sautent la barrière la nuit et pendant les pauses' },
  potager: { name: 'Potager', icon: '🥕', price: 400, desc: 'Les légumes poussent avec tes minutes du jour, tout est mûr à 2 h' },
  baleine: { name: 'Baleine', icon: '🐋', price: 400, desc: 'La baleine fait surface et souffle toutes les 30 s et à chaque fin de phase ; plancton lumineux la nuit' },
  flamants: { name: 'Lagune aux flamants', icon: '🦩', price: 400, desc: 'Des flamants sur une patte plongent la tête ; l’un s’envole toutes les 30 s et à chaque fin de phase, ils dorment la nuit' },
  geysers: { name: 'Geysers', icon: '♨️', price: 450, desc: 'Des bassins turquoise qui fument ; le geyser jaillit toutes les 30 s et à chaque fin de phase, les bassins luisent la nuit' },
  plage: { name: 'Plage tropicale', icon: '🌴', price: 400, desc: "Les vagues roulent jusqu'au sable, le palmier ondule, un crabe court (deux pendant les pauses) et une noix de coco tombe toutes les 30 s et à chaque fin de phase ; vagues lumineuses la nuit" },
  radiotelescopes: { name: 'Radiotélescopes', icon: '📡', price: 450, desc: 'Les antennes pivotent lentement et émettent pendant le travail ; un signal arrive toutes les 30 s et à chaque fin de phase, feux magenta sous la Voie lactée la nuit' },
  futur: { name: 'Ville du futur', icon: '🚝', price: 450, desc: 'Des voitures volantes filent sur leurs couloirs (plus nombreuses pendant les pauses) et un monorail traverse toutes les 30 s et à chaque fin de phase ; fenêtres et couloirs néon la nuit' },
  canopee: { name: 'Canopée tropicale', icon: '🦜', price: 400, desc: 'Un toucan sautille de branche en branche, un singe se balance pendant les pauses et un perroquet traverse toutes les 30 s le jour et à chaque fin de phase ; lucioles et grenouille aux yeux brillants la nuit' },
  mars: { name: 'Base martienne', icon: '🛰️', price: 450, desc: 'Un rover avance et recule en laissant des traces, un tourbillon de poussière passe pendant les pauses et une navette décolle puis revient se poser près du dôme toutes les 30 s et à chaque fin de phase ; dôme ambré et feux néon la nuit' },
  souk: { name: 'Marché aux épices', icon: '🌶️', price: 400, desc: 'Des passants flânent entre les étals (plus nombreux pendant les pauses), les lanternes se balancent et un chat traverse toutes les 30 s et à chaque fin de phase ; lanternes allumées la nuit' },
  moulinEau: { name: 'Moulin à eau', icon: '🏞️', price: 450, desc: 'La grande roue à aubes tourne (plus vite pendant le travail), l\'eau tombe des aubes et éclabousse, un canard nage le jour ; une barque ou une feuille descend la rivière toutes les 30 s et à chaque fin de phase ; fenêtre allumée, reflets de lune et lucioles la nuit' },
  ecole: { name: 'Cour d\'école', icon: '🏫', price: 400, desc: 'Pendant les pauses, des enfants sautent à la corde et jouent à la marelle ; pendant le travail, un seul lit sur le banc ; la cloche sonne toutes les 30 s et à chaque fin de phase ; la nuit, cour vide, une fenêtre allumée et le lampadaire' },
  vignoble: { name: 'Vignoble', icon: '🍇', price: 400, desc: 'Des coteaux de vignes en rangs et un mas provençal ; pendant les pauses, les vendangeurs cueillent le raisin et portent leur hotte ; un petit tracteur et sa remorque de raisin passent toutes les 30 s et à chaque fin de phase ; oiseaux le jour ; la nuit, mas éclairé, lune et lucioles' },
  ruines: { name: 'Ruines antiques', icon: '🏛️', price: 450, desc: 'Colonnes brisées, un arc, un fronton tombé et du lierre face à la Méditerranée ; un lézard se dore sur une pierre et file à chaque fin de phase ; papillons pendant les pauses ; des cailloux roulent d\'une colonne toutes les 30 s ; la nuit, une chouette aux yeux brillants veille' },
  oasis: { name: 'Oasis', icon: '🐪', price: 400, desc: 'Un bassin bordé de palmiers dattiers et une tente nomade rayée au milieu des dunes ; les palmes ondulent et l\'eau scintille ; une caravane de dromadaires traverse toutes les 30 s et à chaque fin de phase ; un oiseau vient boire pendant les pauses ; la nuit, lanterne dans la tente, étoiles et lune dans le bassin' },
  rucher: { name: 'Rucher', icon: '🐝', price: 400, desc: 'Des ruches en bois peintes dans un pré fleuri et des rangs de lavande ; les abeilles butinent en boucles, nombreuses pendant le travail, et rentrent pendant les pauses où passe un papillon ; un essaim tourbillonne toutes les 30 s et à chaque fin de phase ; la nuit, ruches endormies, lucioles, chouette et hérisson' },
  pont: { name: 'Pont suspendu', icon: '🌉', price: 400, desc: 'Des voitures traversent le pont ; câbles illuminés la nuit' },
  aeroport: { name: 'Aéroport', icon: '✈️', price: 400, desc: 'Un avion décolle à chaque fin de phase ; balise de la tour et feux de piste la nuit' },
  dirigeables: { name: 'Dirigeables', icon: '🎈', price: 400, desc: 'Des dirigeables rayés dérivent au-dessus des nuages ; hublots allumés la nuit' },
  patinoire: { name: 'Patinoire', icon: '⛸️', price: 350, desc: 'Des patineurs tournent sur la glace, plus nombreux pendant les pauses ; une guirlande la nuit' },
  verger: { name: 'Verger', icon: '🍎', price: 350, desc: 'Une pomme tombe dans le panier à chaque fin de phase ; une chouette veille la nuit' },
  camping: { name: 'Camping', icon: '🏕️', price: 350, desc: 'Une tente et un feu de camp qui crépite, la lanterne s’allume la nuit' },
  marais: { name: 'Mare aux grenouilles', icon: '🐸', price: 350, desc: 'Une grenouille saute de nénuphar en nénuphar à chaque fin de phase, des libellules le jour' },
  chantier: { name: 'Chantier', icon: '🏗️', price: 400, desc: 'La tour gagne un étage par quart d’heure révisé aujourd’hui, la grue monte des blocs pendant le travail' },
  grotte: { name: 'Grotte de cristaux', icon: '💎', price: 450, desc: 'Des cristaux qui scintillent, des gouttes qui tombent dans le bassin' },
  place: { name: 'Place du village', icon: '⛲', price: 350, desc: 'Une fontaine et des pigeons qui s’envolent à chaque fin de phase' },
  canal: { name: 'Canal', icon: '🛶', price: 400, desc: 'Des façades colorées qui se reflètent dans l’eau, et une gondole qui passe' },
  rizieres: { name: 'Rizières en terrasses', icon: '🌾', price: 400, desc: 'Des terrasses inondées où une aigrette pêche, la lune s’y reflète la nuit' },
  iles: { name: 'Îles flottantes', icon: '🏝️', price: 450, desc: 'Des îles qui flottent au-dessus des nuages, avec leur cascade' },
  aurore: { name: 'Aurore boréale', icon: '🏔️', price: 400, desc: 'Des montagnes enneigées, et une aurore qui danse la nuit' },
};
// Pâques : 3 œufs cachés chaque jour à des places tirées de la date, 5 pièces chacun
const EGG_SPOTS = [[5, 90], [26, 96], [33, 74], [72, 97], [90, 93], [9, 66], [93, 64]];
function eggHunt() {
  const d = today(), found = S.oeufs.d === d ? S.oeufs.n : [], a = hash2(+d.replace(/-/g, ''), 5) % EGG_SPOTS.length;
  return [0, 1, 2].filter(i => !found.includes(i)).map(i => { const [x, y] = EGG_SPOTS[(a + i * 2) % EGG_SPOTS.length];
    return `<button class="oeuf" data-oeuf="${i}" style="left:${x}%;top:${y}%" aria-label="Œuf caché">${pix('oeufPaques', 2, ['pg', 'po', 'pC'][i])}</button>`; }).join('');
}
function findEgg(i) {
  const d = today(); if (S.oeufs.d !== d) S.oeufs = { d, n: [] };
  if (S.oeufs.n.includes(i) || i < 0 || i > 2) return;
  S.oeufs.n.push(i); addCoins(CFG.eggHunt, 'Œuf de Pâques trouvé');
  toast(`🥚 Œuf trouvé ! +${CFG.eggHunt} 🪙 (${S.oeufs.n.length}/3 aujourd'hui)`); save(); renderAll();
}
const seasonOpts = cur => SEASON_KEYS.map(k => `<option value="${k}"${k === cur ? ' selected' : ''}>${SEASONS[k].icon} ${SEASONS[k].name}</option>`).join('');
function roomHTML(trying, eqMain = S.equip, eqPartner = S.partnerEquip, view = S.view, season = S.season, room = S.room, decoOn = S.decor.on, pos = S.decoPos, sp = S.species, partner = S.partner, shiny = S.shiny) { // trying : objet affiché à l'essai, sans l'acheter ; sp, partner, shiny : les compagnons d'une chambre d'ami
  let on = Object.keys(DECOR).filter(id => decoOn.includes(id) && (!DECOR[id].season || DECOR[id].season === season));
  if (trying && !on.includes(trying)) on = [...on.filter(id => !sameSpot(trying, id)), trying];
  const rug = on.map(id => DECOR[id].rug).find(Boolean);
  // le tapis est posé sur le sol, sous tout le reste ; les objets posés au sol (placés avec bottom:) sont plus près de nous
  // que les compagnons, donc dessinés devant eux : un compagnon ne cache jamais le nounours ou le bocal
  // chaque objet est dans un .dk de la taille de la pièce : le déplacer (S.decoPos, en % de la pièce) bouge tous ses dessins ensemble
  const floor = id => /bottom:/.test(DECOR[id].html), at = p => p ? ` style="translate:${p[0]}% ${p[1]}%"` : '',
    deco = list => list.map(id => DECOR[id].html ? `<div class="dk" data-dk="${id}"${at(pos[id])}>${DECOR[id].html}</div>` : '').join('');
  return `<div class="wall"></div><div class="floor"></div>${rug ? `<div class="rug" style="${rugBg(rug)}"></div>` : ''}
    <div class="window">${VIEWS[view].html?.() ?? `<div class="sky v-${view}">${pxa(view)}</div>`}<div class="rain"${VIEWS[view].rain ? ` style="--rain:${VIEWS[view].rain}"` : ''}></div><div class="frame"></div></div>${SEASONS[season].base}${!season && ROOMS[room].html || ''}
    ${deco(on.filter(id => !floor(id)))}${petsHTML(sp, partner, eqMain, eqPartner, shiny)}${deco(on.filter(floor))}${season === 'paques' ? eggHunt() : ''}
    <select class="season-pick" data-season-pick aria-label="Saison de la chambre">${seasonOpts(season)}</select>`;
}

// ---------- Objet acheté qui se pose dans la chambre ----------
let fxDropQ = []; // achetés depuis la dernière visite de la chambre (en mémoire seulement)
const fxDropMove = {
  sol: h => [{ translate: `0 -${h}em`, scale: '.96 1.06', opacity: 0, easing: 'cubic-bezier(.5, 0, .9, .6)' }, { opacity: 1, offset: .12 },
    { translate: '0 0', scale: '.96 1.06', offset: .42 }, { translate: '0 0', scale: '1.12 .84', offset: .5, easing: 'ease-out' }, { translate: '0 -.4em', scale: '.97 1.04', offset: .68, easing: 'ease-in' },
    { translate: '0 0', scale: '1.05 .94', offset: .84 }, { translate: '0 0', scale: '1 1', opacity: 1 }],
  mur: (h, a) => [{ translate: `0 -${h}em`, rotate: `${a}deg`, opacity: 0, easing: 'ease-in' }, { opacity: 1, offset: .2 }, { translate: '0 0', rotate: `${a}deg`, offset: .32, easing: 'ease-in-out' },
    ...[-.7, .45, -.2].map((k, i) => ({ translate: '0 0', rotate: `${a * k}deg`, offset: .5 + i * .17, easing: 'ease-in-out' })), { translate: '0 0', rotate: '0deg', opacity: 1 }],
};
// grains de poussière (au ras du sol) ou éclats (autour de l'objet), en pixels ; x, y, w, h en px dans host
function fxDropBits(host, cls, n, x, y, w, h, delay) {
  const box = document.createElement('div'); box.className = `fx-drop ${cls}`; box.setAttribute('aria-hidden', 'true');
  box.innerHTML = '<i></i>'.repeat(n); host.append(box);
  [...box.children].forEach((b, i) => {
    const k = n > 1 ? i / (n - 1) * 2 - 1 : 0, dust = cls === 'poussiere'; // k : de -1 (gauche) à 1 (droite)
    b.style.left = `${x + k * w * (dust ? .42 : .5)}px`; b.style.top = `${dust ? y : y + h * [.1, .75, -.05, .9, .3][i % 5]}px`;
    b.animate(dust ? [{ translate: '0 0', scale: 1, opacity: 1, easing: 'ease-out' }, { opacity: .9, offset: .5 }, { translate: `${k * 1.5}em ${-.35 - (i * 7 % 5) * .22}em`, scale: .5, opacity: 0 }]
      : [{ scale: 0, opacity: 1 }, { scale: 1, opacity: 1, offset: .4 }, { scale: 0, opacity: 1 }], { duration: dust ? 480 : 380, delay: delay + (dust ? 0 : i * 45) });
  });
  setTimeout(() => box.remove(), delay + 800);
}
function fxDrop() { // joué quand la chambre est à l'écran ; si renderAll() la redessine en route, l'objet est simplement à sa place
  if (!fxDropQ.length || !$('#study').classList.contains('active') || document.querySelector('dialog[open]')) return;
  const ids = fxDropQ.filter(id => S.decor.on.includes(id)); fxDropQ = [];
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let delay = 200;
  for (const id of ids) {
    const d = DECOR[id];
    if (d.rug) { // le tapis se déroule depuis le milieu
      const el = $('#scene .rug'), w = el.offsetWidth;
      el.animate([{ clipPath: 'ellipse(5% 40% at 50% 50%)', opacity: 0 }, { opacity: 1, offset: .15 }, { clipPath: 'ellipse(75% 75% at 50% 50%)', opacity: 1 }], { duration: 700, delay, fill: 'backwards', easing: 'cubic-bezier(.4, .2, .4, 1)' });
      for (const c of [-.5, .5]) fxDropBits(el.parentNode, 'poussiere', 5, el.offsetLeft + c * w, el.offsetTop + el.offsetHeight * .7, w * .1, 0, delay + 420); // offsetLeft = milieu du tapis (translateX(-50%))
      delay += 350; continue;
    }
    const dk = $(`#scene .dk[data-dk="${id}"]`); if (!dk) continue; // objet d'une autre saison
    const pose = /bottom:/.test(d.html) || ['bureau', 'rebord', 'murBas'].includes(d.spot);
    [...dk.children].forEach((el, i) => {
      const at = delay + i * 80, up = el.style.transform, x = el.offsetLeft + el.offsetWidth / 2, y = el.offsetTop, w = el.offsetWidth, h = el.offsetHeight; // up : objet accroché par le bas (translateY(-100%))
      const ledge = el.classList.contains('ledge'), hang = d.spot === 'plafond', wide = w > dk.offsetWidth / 4 || el.classList.contains('curtain'); // wide : ne se balance pas
      const origin = { transformOrigin: pose && !up ? '50% 100%' : '50% 0' }; // avec up, le bas visible de l'objet est le haut de sa boîte
      const move = pose ? fxDropMove.sol(ledge || d.spot === 'rebord' ? 2.5 : 5) : fxDropMove.mur(hang ? 5 : .8, wide ? 0 : hang ? 7 : 5);
      (ledge ? [...el.children] : [el]).forEach(t => t.animate(move.map(k => ({ ...k, ...origin })), { duration: 800, delay: at, fill: 'backwards' }));
      if (pose) fxDropBits(dk, 'poussiere', ledge || d.spot === 'rebord' ? 6 : 10, x, up ? y : y + (ledge ? el.clientHeight : h), w, 0, at + 340);
      else fxDropBits(dk, 'eclat', wide ? 9 : 5, x, y, w, h, at + 260);
    });
    delay += 350;
  }
}
document.addEventListener('close', fxDrop, true); // une fenêtre cachait la chambre

// ---------- Vue « Mini ville » : la ville en pixel-art du portfolio, en petit ----------
// Dessinée dans un canvas hors écran de W×H pixels, puis copiée dans chaque fenêtre qui affiche cette vue.
const VILLE = (() => {
  const W = 160, H = 66;
  const FEN = ['#FFC46B', '#FFC46B', '#FFC46B', '#FFD99A', '#FF8FE6', '#8FF0FF'], NEONS = ['#FF4FD8', '#4FE3FF'];
  const COUCHES = [ // du fond vers le premier plan
    { corps: '#2D1A62', eteinte: '#35206F', hMin: 0.3, hMax: 0.62, lMin: 9, lMax: 20, fw: 1, fh: 1, px: 3, py: 3, densite: 0.16, brume: [120, 40, 150, 0.32] },
    { corps: '#201246', eteinte: '#2A1957', hMin: 0.24, hMax: 0.5, lMin: 13, lMax: 26, fw: 2, fh: 2, px: 4, py: 4, densite: 0.28, brume: [60, 18, 96, 0.38] },
    { corps: '#150B31', eteinte: '#1F1243', hMin: 0.16, hMax: 0.38, lMin: 18, lMax: 34, fw: 2, fh: 3, px: 5, py: 5, densite: 0.36, neon: true },
  ];
  const off = document.createElement('canvas'); off.width = W; off.height = H;
  const c = off.getContext('2d', { alpha: false });
  const reduit = matchMedia('(prefers-reduced-motion: reduce)');
  const entre = (a, b) => a + Math.random() * (b - a);
  let couches, fenetres, etoiles, gouttes, filantes = [], t = 0, dernier = 0, raf = 0, prochaine = 200;

  function generer() { // toujours la même ville (graine fixe)
    let g = 2026;
    const al = () => (g = (Math.imul(g, 1664525) + 1013904223) >>> 0) / 4294967296, en = (a, b) => a + al() * (b - a);
    fenetres = [];
    couches = COUCHES.map((d, idx) => {
      const bats = [];
      for (let x = Math.floor(al() * 6) - 4; x < W + 4;) {
        const w = Math.round(en(d.lMin, d.lMax)), h = Math.round(H * en(d.hMin, d.hMax));
        const b = { x, w, h, fen: [], etages: 0, cascade: null, toit: null, enseigne: null }, r = al();
        if (r < 0.28 && idx > 0) b.toit = { type: 'antenne', h: Math.round(en(3, 7)), dx: Math.floor(en(2, w - 2)), phase: Math.floor(al() * 90) };
        else if (r < 0.55) { const lw = Math.max(4, Math.round(w * en(0.35, 0.6))); b.toit = { type: 'marche', w: lw, h: Math.round(en(2, 4)), dx: Math.floor(en(1, w - lw)) }; }
        const mx = idx ? 2 : 1, dy = idx ? 4 : 3;
        const cols = Math.max(1, Math.floor((w - mx * 2 + (d.px - d.fw)) / d.px)), decal = Math.floor((w - (cols * d.px - (d.px - d.fw))) / 2);
        b.etages = Math.max(0, Math.floor((h - dy - 3) / d.py));
        for (let ly = 0; ly < b.etages; ly++) for (let cx = 0; cx < cols; cx++) {
          const f = { b, x: decal + cx * d.px, y: dy + ly * d.py, etage: b.etages - 1 - ly, on: al() < d.densite, coul: FEN[Math.floor(al() * FEN.length)] };
          b.fen.push(f); fenetres.push(f);
        }
        if (d.neon && w >= 22 && al() < 0.38) b.enseigne = { x: al() < 0.5 ? 1 : w - 4, y: Math.round(en(4, Math.max(5, h * 0.3))), w: 3, h: Math.round(en(6, 10)), coul: NEONS[Math.floor(al() * 2)], panne: 0 };
        bats.push(b); x += w + Math.round(en(idx ? 1 : 0, idx ? 5 : 3));
      }
      return { d, bats };
    });
    etoiles = Array.from({ length: 40 }, () => ({ x: Math.floor(al() * W), y: Math.floor(al() * H * 0.62), v: en(0.01, 0.05), p: al() * 6.28, b: al() < 0.12 }));
    gouttes = Array.from({ length: 50 }, () => goutte(true));
  }
  const goutte = partout => ({ x: entre(-20, W + 40), y: partout ? entre(-H, H) : entre(-30, -4), l: Math.round(entre(3, 6)), v: entre(1.6, 2.8), a: entre(0.12, 0.3) });
  const filante = (x = entre(W * 0.2, W * 0.9), y = entre(3, H * 0.3)) => filantes.push({ x, y, vx: -entre(1.4, 2.1), vy: entre(0.45, 0.75), vie: 1 });

  function mettreAJour(dt) {
    if (Math.random() < dt * 0.06) { // une fenêtre s'allume ou s'éteint
      const f = fenetres[Math.floor(Math.random() * fenetres.length)];
      if (f && !f.b.cascade) { f.on = !f.on; if (f.on) f.coul = FEN[Math.floor(Math.random() * FEN.length)]; }
    }
    for (const { bats } of couches) for (const b of bats) {
      const e = b.enseigne;
      if (e) { if (e.panne > 0) e.panne -= dt; else if (Math.random() < 0.0025 * dt) e.panne = entre(6, 26); } // néon en panne
      if (b.cascade) cascade(b, Math.floor((t - b.cascade.debut) / 2.5));
    }
    if ((prochaine -= dt) <= 0) { filante(); prochaine = entre(360, 820); }
  }
  function cascade(b, n) { // les étages s'allument (ou s'éteignent) un par un
    for (const f of b.fen) {
      if (b.cascade.mode === 'on' && f.etage <= n && !f.on) { f.on = true; f.coul = b.cascade.coul; }
      else if (b.cascade.mode === 'off' && b.etages - 1 - f.etage <= n) f.on = false;
    }
    if (n >= b.etages) b.cascade = null;
  }

  function dessiner(dt, anime) {
    const g = c.createLinearGradient(0, 0, 0, H);
    [[0, '#110927'], [0.45, '#241050'], [0.75, '#4B1A72'], [1, '#7A2380']].forEach(([o, k]) => g.addColorStop(o, k));
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    const lueur = c.createRadialGradient(W * 0.35, H * 1.05, 0, W * 0.35, H * 1.05, W * 0.7);
    lueur.addColorStop(0, 'rgba(255, 79, 216, 0.35)'); lueur.addColorStop(1, 'rgba(255, 79, 216, 0)');
    c.fillStyle = lueur; c.fillRect(0, 0, W, H);
    for (const e of etoiles) {
      c.globalAlpha = anime ? 0.35 + 0.65 * Math.abs(Math.sin(t * e.v + e.p)) : 0.7;
      c.fillStyle = e.b ? '#BFF6FF' : '#FFFFFF'; c.fillRect(e.x, e.y, 1, 1);
    }
    c.globalAlpha = 1;
    const lx = Math.round(W * 0.82), ly = Math.round(H * 0.2), r = 5; // lune
    const halo = c.createRadialGradient(lx, ly, r * 0.5, lx, ly, r * 5);
    halo.addColorStop(0, 'rgba(255, 220, 255, 0.28)'); halo.addColorStop(1, 'rgba(255, 220, 255, 0)');
    c.fillStyle = halo; c.fillRect(lx - r * 5, ly - r * 5, r * 10, r * 10);
    c.fillStyle = '#FBE9FF'; c.beginPath(); c.arc(lx, ly, r, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#E7CFF5'; c.fillRect(lx - 2, ly - 1, 2, 2); c.fillRect(lx + 1, ly + 2, 1, 1);
    if (anime) for (let i = filantes.length - 1; i >= 0; i--) {
      const f = filantes[i];
      f.x += f.vx * dt; f.y += f.vy * dt; f.vie -= 0.012 * dt;
      if (f.vie <= 0 || f.x < -20) { filantes.splice(i, 1); continue; }
      for (let k = 0; k < 8; k++) {
        c.globalAlpha = f.vie * (1 - k / 8); c.fillStyle = k ? '#BFF6FF' : '#FFFFFF';
        c.fillRect(Math.round(f.x - f.vx * k * 0.9), Math.round(f.y - f.vy * k * 0.9), 1, 1);
      }
    }
    c.globalAlpha = 1;
    for (const { d, bats } of couches) {
      for (const b of bats) {
        const by = H - b.h;
        c.fillStyle = d.corps; c.fillRect(b.x, by, b.w, b.h);
        if (b.toit?.type === 'marche') c.fillRect(b.x + b.toit.dx, by - b.toit.h, b.toit.w, b.toit.h);
        if (b.toit?.type === 'antenne') {
          c.fillRect(b.x + b.toit.dx, by - b.toit.h, 1, b.toit.h);
          if (!anime || (t + b.toit.phase) % 90 < 40) { c.fillStyle = '#FF5A7A'; c.fillRect(b.x + b.toit.dx, by - b.toit.h - 1, 1, 1); }
        }
        for (const f of b.fen) { c.fillStyle = f.on ? f.coul : d.eteinte; c.fillRect(b.x + f.x, by + f.y, d.fw, d.fh); }
        const e = b.enseigne;
        if (!e) continue;
        if (anime && e.panne > 0 && Math.random() < 0.5) { c.fillStyle = '#3A2357'; c.fillRect(b.x + e.x, by + e.y, e.w, e.h); continue; }
        c.fillStyle = e.coul;
        c.globalAlpha = 0.22; c.fillRect(b.x + e.x - 2, by + e.y - 2, e.w + 4, e.h + 4);
        c.globalAlpha = 0.45; c.fillRect(b.x + e.x - 1, by + e.y - 1, e.w + 2, e.h + 2);
        c.globalAlpha = 1; c.fillRect(b.x + e.x, by + e.y, e.w, e.h);
        c.fillStyle = '#FFFFFF'; c.fillRect(b.x + e.x + 1, by + e.y + 1, 1, e.h - 2);
      }
      if (d.brume) { // brume entre les plans
        const [rr, gg, bb, a] = d.brume, haut = H * 0.35, gr = c.createLinearGradient(0, haut, 0, H);
        gr.addColorStop(0, `rgba(${rr},${gg},${bb},0)`); gr.addColorStop(1, `rgba(${rr},${gg},${bb},${a})`);
        c.fillStyle = gr; c.fillRect(0, haut, W, H - haut);
      }
    }
    if (!anime) return;
    c.strokeStyle = 'rgb(190, 200, 255)'; c.lineWidth = 1;
    gouttes.forEach((g, i) => {
      g.y += g.v * dt; g.x -= g.v * 0.22 * dt;
      if (g.y > H + 8) return (gouttes[i] = goutte(false));
      c.globalAlpha = g.a; c.beginPath();
      c.moveTo(Math.round(g.x) + 0.5, Math.round(g.y)); c.lineTo(Math.round(g.x + g.l * 0.22) + 0.5, Math.round(g.y - g.l)); c.stroke();
    });
    c.globalAlpha = 1;
  }
  const PARAPLUIES = [[0, .3, '#FF4FD8'], [55, .22, '#4FE3FF'], [100, -.26, '#FFC46B'], [140, -.18, '#FF8FE6']]; // [départ, vitesse, couleur]
  function pluie(k) { // vue « Pluie en ville » : averse plus forte, rue mouillée et parapluies qui passent
    k.fillStyle = '#201246'; k.fillRect(0, H - 2, W, 2);
    k.fillStyle = 'rgba(191, 246, 255, .45)';
    for (let i = 0; i < 60; i++) k.fillRect((i * 37 + Math.floor(t * .4)) % W, (i * 53 + Math.floor(t * 3)) % (H + 6) - 6, 1, 3);
    for (const [x0, v, col] of PARAPLUIES) {
      const x = Math.floor(((x0 + t * v) % (W + 10) + W + 10) % (W + 10)) - 5, pas = Math.floor(t / 8) % 2;
      k.fillStyle = col; k.fillRect(x + 1, H - 7, 3, 1); k.fillRect(x, H - 6, 5, 1);
      k.fillStyle = '#E7CFF5'; k.fillRect(x + 2, H - 5, 1, 2); k.fillRect(x + 1 + pas, H - 3, 1, 1); k.fillRect(x + 3 - pas, H - 3, 1, 1);
      k.fillStyle = col; k.globalAlpha = .35; k.fillRect(x, H - 1, 5, 1); k.globalAlpha = 1; // reflet dans la flaque
    }
  }
  const copier = cvs => cvs.forEach(k => { const g = k.getContext('2d'); g.drawImage(off, 0, 0); if (k.dataset.pluie != null) pluie(g); });
  function image(now) {
    const cvs = document.querySelectorAll('canvas.ville');
    if (!cvs.length) { raf = 0; return; } // plus aucune fenêtre avec la ville : on s'arrête
    if (dernier && now - dernier < 45) return void (raf = requestAnimationFrame(image)); // 20 images/s suffisent au pixel art (les vitesses suivent dt)
    const dt = dernier ? Math.min(3, (now - dernier) / 16.667) : 1;
    dernier = now; t += dt;
    mettreAJour(dt); dessiner(dt, true); copier(cvs);
    raf = requestAnimationFrame(image);
  }
  return {
    W, H,
    sync() { // à appeler après chaque rendu d'une pièce
      const cvs = document.querySelectorAll('canvas.ville');
      if (!cvs.length) return;
      if (!couches) generer();
      if (reduit.matches) { dessiner(0, false); copier(cvs); }
      else if (!raf) { dernier = 0; raf = requestAnimationFrame(image); }
    },
    click(e) { // clic sur un immeuble : cascade d'étages ; dans le ciel : étoile filante
      const rect = e.target.getBoundingClientRect(), x = (e.clientX - rect.left) / rect.width * W, y = (e.clientY - rect.top) / rect.height * H;
      for (let i = couches.length - 1; i >= 0; i--) for (const b of couches[i].bats) {
        if (x < b.x || x >= b.x + b.w || y < H - b.h || !b.fen.length) continue;
        const mode = b.fen.filter(f => f.on).length / b.fen.length > 0.55 ? 'off' : 'on';
        b.cascade = { debut: t, mode, coul: FEN[Math.floor(Math.random() * FEN.length)] };
        if (reduit.matches) { cascade(b, b.etages); this.sync(); }
        return;
      }
      if (!reduit.matches) filante(x + 12, y - 4);
    },
  };
})();

// ---------- Ambiance sonore ----------
// Deux sortes de sons : des fichiers MP3 (dossier sons/, `files`) lus par un élément <audio> dont on règle le volume,
// et des sons générés en WebAudio (`build`). Les fichiers ne passent pas par WebAudio : ouverts en file://,
// createMediaElementSource les rendrait muets (restriction d'origine).
let AC;
const MIX = {};
const listenT = {}; // minuteurs des extraits écoutés dans la boutique
const ctx = () => { AC ||= new AudioContext(); if (AC.state === 'suspended') AC.resume(); return AC; };
function noise(brown) {
  const a = ctx(), n = a.sampleRate * 3, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
  let l = 0;
  for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; d[i] = brown ? (l = (l + 0.02 * w) / 1.02) * 3.5 : w; }
  const s = a.createBufferSource(); s.buffer = b; s.loop = true; s.start(); return s;
}
const filt = (type, f, q = 1) => { const x = ctx().createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; return x; };
const lfo = (rate, depth, param) => { const o = ctx().createOscillator(), g = ctx().createGain(); o.frequency.value = rate; g.gain.value = depth; o.connect(g).connect(param); o.start(); };
const SOUNDS = {
  // fichiers de Pixabay (licence Pixabay : usage libre, sans attribution obligatoire)
  lofi: { gain: 0.8, files: ['sons/lofi-1.mp3', 'sons/lofi-2.mp3', 'sons/lofi-3.mp3', 'sons/lofi-4.mp3'] }, // enchaînés au hasard
  rain: { gain: 1, files: ['sons/pluie.mp3'] },
  wind: { gain: 1, files: ['sons/vent.mp3'] },
  cars: { gain: 1, files: ['sons/voitures.mp3'] },
  cafe: { gain: 1.2, build: out => {
    const a = ctx(), g = a.createGain(); g.gain.value = 0.6;
    noise(true).connect(filt('bandpass', 500, 0.8)).connect(g).connect(out); lfo(0.3, 0.2, g.gain); // brouhaha
    const clink = () => { // tasse qui tinte de temps en temps
      const t = a.currentTime, o = a.createOscillator(), e = a.createGain();
      o.frequency.value = 2400 + Math.random() * 1600;
      e.gain.setValueAtTime(0.04, t); e.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
      o.connect(e).connect(out); o.start(t); o.stop(t + 0.45);
      setTimeout(clink, 1500 + Math.random() * 5000);
    };
    clink();
  } },
  foret: { gain: 1, build: out => {
    const a = ctx(), f = filt('bandpass', 800, 0.5), g = a.createGain(); g.gain.value = 0.25;
    noise(true).connect(f).connect(g).connect(out); lfo(0.1, 150, f.frequency); // feuillage
    const chirp = () => { // quelques notes d'oiseau qui montent
      const t = a.currentTime;
      for (let i = 0, n = 2 + Math.random() * 3; i < n; i++) {
        const o = a.createOscillator(), e = a.createGain(), s = t + i * 0.13, base = 2500 + Math.random() * 1500;
        o.frequency.setValueAtTime(base, s); o.frequency.exponentialRampToValueAtTime(base * 1.4, s + 0.08);
        e.gain.setValueAtTime(0.0001, s); e.gain.linearRampToValueAtTime(0.03, s + 0.02); e.gain.exponentialRampToValueAtTime(0.0001, s + 0.1);
        o.connect(e).connect(out); o.start(s); o.stop(s + 0.12);
      }
      setTimeout(chirp, 2000 + Math.random() * 5000);
    };
    chirp();
  } },
  feu: { gain: 1, build: out => {
    const a = ctx(), f = filt('lowpass', 260, 0.7), g = a.createGain(); g.gain.value = 0.7;
    noise(true).connect(f).connect(g).connect(out); lfo(0.13, 0.2, g.gain); lfo(0.07, 60, f.frequency); // grondement qui respire
    const n = a.sampleRate * 0.05, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const pop = (s, big) => { // un craquement : 5 à 40 ms de bruit filtré, jamais très aigu
      const src = a.createBufferSource(), e = a.createGain(), len = big ? 0.02 + Math.random() * 0.02 : 0.004 + Math.random() * 0.01;
      src.buffer = b; src.playbackRate.value = 0.7 + Math.random() * 0.6;
      e.gain.setValueAtTime((big ? 0.25 : 0.08) * (0.3 + Math.random() * 0.7), s); e.gain.exponentialRampToValueAtTime(0.0001, s + len);
      src.connect(filt('bandpass', big ? 500 + Math.random() * 700 : 1000 + Math.random() * 2200, 1.2)).connect(e).connect(out);
      src.start(s); src.stop(s + len + 0.01);
    };
    const crackle = () => { // une seule boucle par construction ; rien n'est créé tant que le volume est à 0
      if (out.gain.value > 0.001) {
        const t = a.currentTime, k = Math.random() < 0.2 ? 2 + Math.floor(Math.random() * 4) : 1; // parfois une petite salve
        for (let i = 0; i < k; i++) pop(t + i * (0.02 + Math.random() * 0.06), Math.random() < 0.12);
      }
      setTimeout(crackle, 80 + Math.random() * 700);
    };
    crackle();
  } },
};
function track(files) { // un fichier en boucle, ou plusieurs enchaînés dans un ordre tiré au hasard
  const el = new Audio(), list = shuffle(files); let i = 0;
  el.src = list[0]; el.loop = list.length === 1;
  el.addEventListener('ended', () => { el.src = list[++i % list.length]; el.play().catch(() => {}); });
  return el;
}
function setVol(k, v, keep = true) { // keep = false : extrait de la boutique, le volume réglé par le joueur ne change pas
  if (keep) S.vol[k] = v;
  if (k === 'rain') document.body.style.setProperty('--rain', v ? 0.4 + v * 0.6 : 0);
  if (SOUNDS[k].files) { // le fichier n'est chargé que la première fois qu'on monte son volume
    if (v > 0 && !MIX[k]) MIX[k] = track(SOUNDS[k].files);
    if (MIX[k]) { MIX[k].volume = Math.min(1, v * SOUNDS[k].gain); if (v) MIX[k].play().catch(() => {}); else MIX[k].pause(); }
    return;
  }
  if (!AC && !v) return;
  if (v > 0 && !MIX[k]) { const g = ctx().createGain(); g.gain.value = 0; g.connect(AC.destination); SOUNDS[k].build(g); MIX[k] = g; }
  if (MIX[k]) MIX[k].gain.setTargetAtTime(v * SOUNDS[k].gain, ctx().currentTime, 0.3);
}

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
      toast(`🎉 Tes ${S.cfg.rounds} pomodoros sont terminés, bravo !`);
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
function fxCoinCount(air) { fxCoinAir = air; $('#coins').textContent = Math.max(0, S.coins - air); }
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
  $('#gameBtn').hidden = T.phase === 'work';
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

// ---------- Outils : à faire, fiches ----------
// Paquet en cours de révision (fenêtre #deckDlg) : ids = ordre des cartes, i = carte affichée,
// ko = cartes marquées 💔, ok = nombre de ❤️, flip = carte retournée, back = la réponse s'affiche au recto
let deck = null;
S.cardType = S.cardType === true; // « ⌨️ Taper la réponse » dans la fenêtre des fiches (false par défaut, sauvegarde importée : non fiable)
// Fiche à trous (syntaxe d'Anki) : {{c1::réponse}} ou {{c1::réponse::indice}}, autant de trous qu'on veut, tous cachés à la fois.
// Rend q (les trous en […] ou [indice]) et a (le texte entier, trous surlignés), déjà échappés, et gaps = les réponses.
function clozeParts(text) {
  const s = String(text ?? ''), re = /\{\{c\d+::([\s\S]*?)(?:::([\s\S]*?))?\}\}/g, gaps = []; let q = '', a = '', at = 0, m;
  while ((m = re.exec(s))) {
    const before = esc(s.slice(at, m.index)); at = re.lastIndex; gaps.push(m[1]);
    q += `${before}<mark class="gap">[${m[2] ? esc(m[2]) : '…'}]</mark>`; a += `${before}<mark class="gap">${esc(m[1])}</mark>`;
  }
  return { q: q + esc(s.slice(at)), a: a + esc(s.slice(at)), gaps };
}
console.assert(JSON.stringify(clozeParts('Paris')) === JSON.stringify({ q: 'Paris', a: 'Paris', gaps: [] })
  && clozeParts('La {{c1::Seine}} coule').q === 'La <mark class="gap">[…]</mark> coule' && clozeParts('La {{c1::Seine}} coule').a === 'La <mark class="gap">Seine</mark> coule'
  && clozeParts('{{c1::H2O::formule}}').q === '<mark class="gap">[formule]</mark>' && clozeParts('{{c1::H2O::formule}}').gaps[0] === 'H2O'
  && clozeParts('{{c1::a}} et {{c2::b}}').gaps.join() === 'a,b' && clozeParts('{{c1::a}} et {{c2::b}}').q.split('[…]').length === 3
  && JSON.stringify(clozeParts('{{c1::rien')) === JSON.stringify({ q: '{{c1::rien', a: '{{c1::rien', gaps: [] })
  && clozeParts('<i>{{c1::<b>}}').q === '&#60;i&#62;<mark class="gap">[…]</mark>' && clozeParts('<i>{{c1::<b>}}').a.endsWith('&#60;b&#62;</mark>'), 'clozeParts');
// Mode « taper la réponse » : sans tenir compte des majuscules, accents, ponctuation et espaces en trop.
// 'presque' = petite faute de frappe (distance de Levenshtein ≤ 1 jusqu'à 6 lettres, ≤ 2 au-delà).
function answerMatch(typed, expected) {
  const norm = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const t = norm(typed), e = norm(expected);
  if (t === e) return 'ok';
  if (!t) return 'non';
  let row = [...Array(e.length + 1).keys()];
  for (let i = 1; i <= t.length; i++) {
    const next = [i];
    for (let j = 1; j <= e.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (t[i - 1] === e[j - 1] ? 0 : 1));
    row = next;
  }
  return row[e.length] <= (e.length <= 6 ? 1 : 2) ? 'presque' : 'non';
}
console.assert(answerMatch('  la SEINE !', 'La Seine') === 'ok' && answerMatch('ete', 'Été') === 'ok' && answerMatch('Rome', 'Paris') === 'non'
  && answerMatch('chein', 'chien') === 'non' && answerMatch('chin', 'chien') === 'presque' && answerMatch('photosinthese', 'photosynthèse') === 'presque'
  && answerMatch('fotosinthese', 'photosynthèse') === 'non' && answerMatch('', 'x') === 'non' && answerMatch('a, b', 'a b') === 'ok', 'answerMatch');
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const subOf = c => S.subjects.some(s => s.id === c.sub) ? c.sub : 0; // matière supprimée : la fiche passe dans « Sans matière »
const deckCards = sub => S.cards.filter(c => subOf(c) === sub);
// Répétition espacée : due = date où la carte revient (absente = à revoir). Réussie : boîte suivante, revient dans CFG.cardDays[boîte] jours.
const dateIn = n => new Date((dayNum(today()) + n) * 864e5).toISOString().slice(0, 10); // AAAA-MM-JJ dans n jours
const isDue = c => !c.due || c.due <= today();
// Mémorisation d'une matière (Outils) : c.ok / c.ko = ❤️ / 💔 donnés à la fiche, pct = part de ❤️ (null : jamais répondue), boxes = fiches par boîte 0 à 4
function memoStats(cards, subId) {
  const r = { n: 0, ok: 0, ko: 0, pct: null, due: 0, boxes: [0, 0, 0, 0, 0] };
  for (const c of cards) {
    if (subOf(c) !== subId) continue;
    r.n++; r.ok += c.ok || 0; r.ko += c.ko || 0; if (isDue(c)) r.due++;
    r.boxes[Math.min(4, Math.max(0, c.box | 0))]++;
  }
  if (r.ok + r.ko) r.pct = Math.round(100 * r.ok / (r.ok + r.ko));
  return r;
}
console.assert(JSON.stringify(memoStats([], 0)) === '{"n":0,"ok":0,"ko":0,"pct":null,"due":0,"boxes":[0,0,0,0,0]}', 'memoStats vide');
console.assert((m => m.n === 2 && m.pct === null && m.due === 1 && m.boxes.join() === '1,0,0,1,0')(memoStats([{ sub: null, box: 0 }, { sub: null, box: 3, due: '9999-12-31' }], 0)), 'memoStats jamais répondue');
console.assert((m => m.n === 3 && m.ok === 3 && m.ko === 1 && m.pct === 75 && m.due === 2 && m.boxes.join() === '1,0,1,0,1')(
  memoStats([{ sub: null, box: 0, ko: 1 }, { sub: null, box: 2, ok: 2, due: '2000-01-01' }, { sub: null, box: 9, ok: 1, due: '9999-12-31' }], 0)), 'memoStats mélangé');
console.assert(memoStats([{ sub: null, box: 0 }], -12345).n === 0, 'memoStats autre matière');
const cardId = () => Math.max(Date.now(), ...S.cards.map(c => c.id + 1)); // jamais deux fiches avec le même id, même après un import
// Import : fichier d'Anki (« Notes en texte brut » : en-têtes #separator:, #html:, #… column:) ou CSV/TSV.
// Une fiche par ligne : question puis réponse ; guillemets à la CSV ("a;b", "" = "), colonnes d'Anki (guid, type, paquet, tags) ignorées.
function parseCards(text) {
  let s = text.replace(/^﻿/, ''); const head = {};
  while (s.startsWith('#')) {
    const end = s.indexOf('\n'), m = (end < 0 ? s : s.slice(0, end)).trim().match(/^#([^:]+):(.*)$/);
    if (m) head[m[1].trim().toLowerCase()] = m[2].trim();
    s = end < 0 ? '' : s.slice(end + 1);
  }
  const first = s.split('\n').find(l => l.trim()) || '', named = { tab: '\t', comma: ',', semicolon: ';', pipe: '|', space: ' ', colon: ':' };
  const sep = named[head.separator] || (head.separator?.length === 1 ? head.separator : first.includes('\t') ? '\t' : first.includes(';') ? ';' : ',');
  const skip = new Set(['guid', 'notetype', 'deck', 'tags'].map(k => +head[k + ' column'] - 1).filter(n => n >= 0));
  const html = head.html === 'true' || /<(br|div|p|b|i|span)\b/i.test(s);
  const rows = []; let row = [], f = '', quoted = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (quoted) { if (ch !== '"') f += ch; else if (s[i + 1] === '"') { f += '"'; i++; } else quoted = false; }
    else if (ch === '"' && !f) quoted = true;
    else if (ch === sep) { row.push(f); f = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && s[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
    else f += ch;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  const clean = t => (html ? t.replace(/<br\s*\/?>|<\/(div|p)>/gi, '\n').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&') : t).trim();
  const cards = rows.map(r => r.filter((_, i) => !skip.has(i)).map(clean)).filter(r => r[0] && (r[1] || clozeParts(r[0]).gaps.length)) // note « Texte à trous » d'Anki : souvent sans verso
    .map(([q, a = '']) => ({ q: q.slice(0, 200), a: a.slice(0, 300) }));
  const title = /^(question|questions|recto|front|terme|mot)$/i; // ligne de titres d'un tableau
  return cards.length && title.test(cards[0].q) ? cards.slice(1) : cards;
}
console.assert(JSON.stringify(parseCards('#separator:tab\n#html:true\nLa {{c1::<b>Seine</b>}}\t\n{{c1::Rome}}\nsans trou\t\n')) === JSON.stringify([{ q: 'La {{c1::Seine}}', a: '' }, { q: '{{c1::Rome}}', a: '' }]), 'import des fiches à trous');
function openDeck(sub, ids) { // sans ids : les cartes du jour, ou toutes si le paquet est à jour (révision libre)
  const all = deckCards(sub), due = all.filter(isDue);
  deck = { sub, ids: ids || (due.length ? due : all).map(c => c.id), free: !ids && !due.length, i: 0, ko: [], ok: 0, flip: false, back: deck?.back || false };
  renderDeck(); if (!$('#deckDlg').open) $('#deckDlg').showModal();
}
function renderDeck() {
  const d = deck, c = S.cards.find(x => x.id === d.ids[d.i]);
  const head = `<button class="deck-close" data-deck-stop aria-label="Fermer les fiches">✕</button><h2 id="deckTitle">🃏 ${esc(d.sub === null ? 'Fiches de la pause' : d.sub ? subName(d.sub) : 'Sans matière')}`;
  const next = deckCards(d.sub).map(c => c.due || today()).sort()[0], days = next ? dayNum(next) - dayNum(today()) : 0;
  // fiche à trous : toujours la phrase à trous au recto (« Réponse au recto » ne la retourne pas), le verso éventuel en note
  const z = c && clozeParts(c.q), cloze = z?.gaps.length, back = d.back && !cloze;
  // dans un <span> : la face est une grille, le texte et ses <mark> doivent rester sur la même ligne
  const [qa, aq] = !c ? [] : cloze ? [`<span>${z.q}</span>`, `<span>${z.a}</span>` + (c.a ? `<span class="cloze-note">${esc(c.a)}</span>` : '')] : [esc(c.q), esc(c.a)];
  const typed = c && d.typed?.id === c.id && d.typed, expect = c && (cloze ? z.gaps.join(', ') : back ? c.q : c.a);
  const verdict = { ok: '✅ Bonne réponse !', presque: '🤏 Presque : une petite faute de frappe', non: '❌ Pas tout à fait' };
  const typeRow = !c || !S.cardType ? '' : typed
    ? `<p class="deck-verdict ${typed.v}" role="status"><b>${verdict[typed.v]}</b><br>Ta réponse : ${esc(typed.text) || '—'} · Attendu : ${esc(expect)}</p>`
    : `<form class="deck-type row"><input id="deckTyped" maxlength="300" autocomplete="off" placeholder="Ta réponse" aria-label="Ta réponse"><button class="btn primary">Vérifier</button></form>`;
  const tip = typed ? (typed.v === 'non' ? 'ko' : 'ok') : ''; // le verdict met en avant un cœur, c'est toujours le joueur qui choisit
  $('#deckBody').innerHTML = !c
    ? `${head}</h2><p class="deck-end">Paquet terminé ! ❤️ ${d.ok} apprise${d.ok > 1 ? 's' : ''} · 💔 ${d.ko.length} à revoir</p>
      ${d.sub === null ? '' : `<p class="hint">Prochaine révision de ce paquet : ${days <= 0 ? "aujourd'hui" : days === 1 ? 'demain' : `dans ${days} jours`}</p>`}
      <div class="row choice">${d.ko.length ? `<button class="btn primary" data-deck-retry>💔 Réviser les cartes non apprises (${d.ko.length})</button>` : ''}
      <button class="btn" data-deck-stop>M'arrêter là</button></div>`
    : `${head} <small class="hint">${d.i + 1} / ${d.ids.length}${d.free ? " · révision libre, rien n'est à revoir aujourd'hui" : ''}</small></h2>
      <button class="flipcard" data-deck-flip aria-label="Retourner la carte">
        <span class="inner"><span class="face front"><small>${back ? 'Réponse' : cloze ? 'Fiche à trous' : 'Question'}</small>${back ? aq : qa}</span>
        <span class="face back" aria-hidden="true"><small>${back ? 'Question' : 'Réponse'}</small>${back ? qa : aq}</span></span></button>
      ${typeRow}
      <div class="deck-row"><button class="heart ko ${tip === 'ko' ? 'tip' : ''}" data-deck-mark="ko" aria-label="Pas encore apprise">💔</button>
        <span class="hint">Clique sur la carte pour la retourner</span>
        <button class="heart ok ${tip === 'ok' ? 'tip' : ''}" data-deck-mark="ok" aria-label="Apprise">❤️</button></div>
      <div class="row choice"><button class="btn" data-deck-shuffle>🔀 Mélanger</button>
        <button class="btn" data-deck-face>🔄 ${d.back ? 'Question au recto' : 'Réponse au recto'}</button>
        <button class="btn" data-deck-type aria-pressed="${S.cardType}">⌨️ Taper la réponse</button>
        <button class="btn" data-card-edit="${c.id}">✏️ Modifier</button></div>`;
  $('#deckTyped')?.focus();
}
let editId = null; // fiche ouverte dans #cardDlg
function openCard(id) { // depuis « Mes fiches » ou pendant une révision
  const c = S.cards.find(x => x.id === id); editId = id;
  $('#editSub').innerHTML = $('#cardSub').innerHTML; $('#editSub').value = subOf(c) || '';
  $('#editQ').value = c.q; $('#editA').value = c.a; $('#cardDlg').showModal();
}
function renderTools() {
  $('#todoList').innerHTML = S.todos.length ? S.todos.map(t => `<div class="todo ${t.done ? 'done' : ''}">
      <button class="check" data-todo="${t.id}" aria-pressed="${t.done}" aria-label="${t.done ? 'Décocher' : 'Cocher'} : ${esc(t.text)}">${t.done ? '✅' : '⬜'}</button>
      <span>${esc(t.text)}</span>
      ${t.done ? '' : `<button class="del" data-todo-goal="${t.id}" title="En faire l'objectif de la session" aria-label="En faire l'objectif de la session : ${esc(t.text)}">🎯</button>`}
      <button class="del" data-todo-del="${t.id}" aria-label="Supprimer : ${esc(t.text)}">🗑️</button></div>`).join('')
    : '<p class="empty-msg">Rien à faire pour l\'instant.</p>';
  const opts = '<option value="">Sans matière</option>' + S.subjects.map(x => `<option value="${x.id}">${esc(x.name)}</option>`).join('');
  setOptions($('#cardSub'), opts);
  const decks = [...S.subjects.map(s => [s.id, s.name, s.color]), [0, 'Sans matière', 'var(--lav-d)']]
    .map(([id, name, col]) => [id, name, col, deckCards(id).length]).filter(([id, , , n]) => id || n);
  $('#deckList').innerHTML = S.cards.length ? decks.map(([id, name, col, n]) =>
    `<button class="deck-btn" data-deck="${id}" style="--c:${col}" ${n ? '' : 'disabled'}><b>${esc(name)}</b><small>${n} carte${n > 1 ? 's' : ''}${n ? ` · ${(k => k ? `${k} à revoir` : 'à jour ✓')(deckCards(id).filter(isDue).length)}` : ''}</small></button>`).join('')
    : '<p class="empty-msg">Ajoute ta première fiche : une question d\'un côté, la réponse de l\'autre.</p>';
  $('#memoBox').hidden = !S.cards.length;
  $('#memoList').innerHTML = decks.filter(([, , , n]) => n).map(([id, name, col]) => {
    const m = memoStats(S.cards, id), box = m.boxes.map((k, i) => `Boîte ${i + 1} : ${k} fiche${k > 1 ? 's' : ''}`);
    return `<div class="memo-row" style="--c:${col}"><b>${esc(name)}</b>
      <small>${m.n} fiche${m.n > 1 ? 's' : ''} · ${m.pct === null ? '—' : m.pct + ' %'} ❤️ · ${m.due ? `${m.due} à revoir` : 'à jour ✓'}</small>
      <span class="memo-bar" role="img" aria-label="${box.join(', ')}">${m.boxes.map((k, i) => k ? `<i class="b${i}" style="flex-grow:${k}" title="${box[i]}"></i>` : '').join('')}</span></div>`;
  }).join('');
  $('#cardCount').textContent = `Mes fiches (${S.cards.length})`;
  $('#cardList').innerHTML = S.cards.map(c => `<div class="subject"><span class="name">${esc(c.q)}<br><small>${esc(c.a)}</small></span>
    <button class="del" data-card-edit="${c.id}" aria-label="Modifier la fiche : ${esc(c.q)}">✏️</button>
    <button class="del" data-card-del="${c.id}" aria-label="Supprimer la fiche : ${esc(c.q)}">🗑️</button></div>`).join('');
}

// ---------- Réglages ----------
function renderSettings() {
  $('#fontSize').value = S.font; $('#autoNight').checked = S.autoNight; $('#semi').checked = S.semi; renderCloud();
  $('#txList').innerHTML = S.tx.length ? S.tx.slice(0, 100).map(t => `<div class="tx"><small>${new Date(t.at).toLocaleString('fr', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</small>
    <span>${esc(t.why)}</span><b>${t.n > 0 ? '+' : '−'}${Math.abs(t.n)} 🪙</b></div>`).join('')
    : '<p class="empty-msg">Aucune transaction pour l\'instant.</p>';
}
function exportSave() {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' }));
  a.download = `chambre-etude-${today()}.json`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
// Photo de la chambre (📸 de la Boutique) : la pièce de l'onglet Réviser (sans essais), copiée avec les règles CSS de la page
// dans un SVG <foreignObject>, dessinée en 1800 × 1296 sur un canvas, puis téléchargée en PNG.
// En file://, Chrome refuse de lire les règles de style.css (cssRules) : la photo échoue avec un toast.
async function roomPhoto() {
  const W = 900, H = 648, k = 2, sc = $('#scene'), src = sc.querySelector('.room'), room = src.cloneNode(true);
  try {
    room.querySelectorAll('.season-pick, .fx-level').forEach(e => e.remove());
    const cvs = src.querySelectorAll('canvas'); // objets animés et mini ville : leur image du moment
    room.querySelectorAll('canvas').forEach((c, i) => {
      const img = new Image(); img.src = cvs[i].toDataURL(); img.className = c.className; img.style.cssText = c.style.cssText;
      if (c.classList.contains('ville')) img.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated';
      c.replaceWith(img);
    });
    const body = document.createElement('body'), st = document.createElement('style'), box = document.createElement('div');
    st.textContent = [...document.styleSheets].map(s => [...s.cssRules].map(r => r.cssText).join('\n')).join('\n');
    body.className = document.body.className; body.style.cssText = `${document.body.style.cssText};margin:0;padding:0;background:none`;
    box.id = 'scene'; box.className = sc.className; Object.assign(box.dataset, sc.dataset);
    box.style.cssText = `width:${W}px;--z:1;--H:${H}px;--fs:35.2px;border-radius:0`;
    box.append(room); body.append(st, box);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W * k}" height="${H * k}" viewBox="0 0 ${W} ${H}"><foreignObject width="${W}" height="${H}">${new XMLSerializer().serializeToString(body)}</foreignObject></svg>`;
    const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await img.decode();
    const cv = Object.assign(document.createElement('canvas'), { width: W * k, height: H * k }), g = cv.getContext('2d');
    g.imageSmoothingEnabled = false; g.drawImage(img, 0, 0);
    const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
    if (!blob) throw new Error('toBlob');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `chambre-${today()}.png`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('Photo enregistrée 📸');
  } catch (err) { console.warn('photo', err); toast('La photo n\'a pas marché sur ce navigateur'); }
}
async function importSave(file) {
  let data;
  try { data = JSON.parse(await file.text()); } catch {}
  const arrays = ['subjects', 'sessions', 'pets', 'eggs', 'ach', 'owned', 'todos', 'cards', 'exams', 'tx', 'rooms', 'views'];
  if (!data || typeof data !== 'object' || typeof data.coins !== 'number' || !Array.isArray(data.subjects) || arrays.some(k => k in data && !Array.isArray(data[k])))
    return toast("Ce fichier ne ressemble pas à une sauvegarde de la Chambre d'Étude 🤔");
  if (!confirm('Remplacer toutes tes données actuelles par cette sauvegarde ?')) return;
  data.savedAt = Date.now(); // plus récente que la copie en ligne : c'est elle qui sera envoyée au compte
  if (!store.set('jardin', JSON.stringify(data))) return toast('⚠️ Impossible d\'enregistrer dans ce navigateur');
  store.set('jardin_timer', 'null');
  location.reload();
}

// ---------- Premier lancement ----------
const tuto = { step: 0, pick: 'pingouin', name: null };
const PALETTE = ['#FF8FE6', '#4FE3FF', '#C9A6E4', '#FFC46B', '#8FF0FF', '#FF4FD8'];
function renderTuto() {
  $('#tutoBody').innerHTML = `<p class="hint">Étape ${tuto.step + 1} / 3</p>` + [
    `<h2 id="tutoTitle">🌷 Bienvenue dans la Chambre d'Étude</h2>
      <p>Ici, tu révises avec un minuteur et un petit compagnon qui t'encourage.</p>
      <p>⏱️ Chaque minute de révision rapporte des pièces 🪙, fait couver tes œufs 🥚 et renforce votre amitié 💗.</p>
      <p>💗 10 min de révision = 10 % d'un niveau d'amitié. Mais attention : après ${CFG.decayHours} h sans réviser, ton compagnon perd ${CFG.decayRate * 100} % de son amitié, sans jamais redescendre de niveau.</p>
      <p>🔥 Coche « Je suis là » chaque jour pour faire grandir ta série et gagner des cadeaux.</p>`,
    `<h2 id="tutoTitle">🐾 Choisis ton premier compagnon</h2>
      <div class="grid tuto-picks">${['pingouin', 'chat', 'lapin'].map(k => `<button class="coll ${tuto.pick === k ? 'sel' : ''}" data-tuto-pick="${k}" aria-pressed="${tuto.pick === k}" style="--r:${RARITY.commun.color}">${petSVG(k)}<b>${SPECIES[k].name}</b></button>`).join('')}</div>
      <label class="field">Son nom <input id="tutoName" maxlength="20" value="${esc(tuto.name || SPECIES[tuto.pick].dflt)}"></label>`,
    `<h2 id="tutoTitle">📚 Tes matières</h2>
      <p>Écris les matières que tu révises, séparées par des virgules. Tu pourras les changer plus tard.</p>
      <input id="tutoSubs" class="wide-input" maxlength="300" value="Maths, Français, Histoire" aria-label="Matières">`,
  ][tuto.step] + `<button class="btn primary wide" data-tuto-next>${tuto.step < 2 ? 'Suivant' : "C'est parti ! 🌸"}</button>`;
}
function finishTuto() {
  const subs = $('#tutoSubs').value.split(',').map(x => x.trim().slice(0, 30)).filter(Boolean).slice(0, 12);
  if (subs.length) S.subjects = subs.map((name, i) => ({ id: Date.now() + i, name, color: PALETTE[i % PALETTE.length], min: 0 }));
  S.pets = [tuto.pick]; S.species = tuto.pick; addMemory(tuto.pick, 'meet');
  if (tuto.name) S.names[tuto.pick] = tuto.name;
  $('#tuto').close(); say('idle'); save(); renderAll();
}

function renderMissions() {
  const d = dayStats(), ev = eventOf(today());
  $('#eventCard').innerHTML = `<p class="event-big">${ev.icon} ${ev.name}</p><p>${ev.desc}</p>
    <p class="hint">Un événement par mois, du 1er au ${CFG.eventDays}.</p>`;
  $('#missionList').innerHTML = missionsOf(d.date).map(m => {
    const val = Array.isArray(d[m.key]) ? d[m.key].length : d[m.key]; // subjects, todos : listes d'ids du jour
    const done = val >= m.goal, claimed = d.claimed.includes(m.id);
    const reward = m.reward * (ev.missionMult || 1);
    return `<div class="mission"><div class="info"><b>${m.text}</b> · ${reward} 🪙
      <div class="progress"><i style="width:${Math.min(100, val / m.goal * 100)}%"></i></div>
      <small>${Math.min(val, m.goal)} / ${m.goal}</small></div>
      ${claimed ? '<span>✅ Réclamé</span>' : `<button class="btn primary" data-claim="${m.id}" ${done ? '' : 'disabled'}>Réclamer</button>`}</div>`;
  }).join('');
  const wk = mondayOf(d.date), steps = questOf(wk), ok = questDone(steps, S.sessions, wk), cur = ok.indexOf(false);
  $('#questList').innerHTML = steps.map((st, i) => {
    const v = questVal(st, S.sessions, wk), f = x => st.min ? fmtMin(x) : Math.floor(x);
    return `<div class="mission${cur >= 0 && i > cur ? ' locked' : ''}"><div class="info"><b>${ok[i] ? '✅' : i === cur ? `${i + 1}.` : '🔒'} ${st.text}</b>
      ${i === cur ? `<div class="progress"><i style="width:${Math.min(100, v / st.goal * 100)}%"></i></div><small>${f(Math.min(v, st.goal))} / ${f(st.goal)}</small>` : ''}</div></div>`;
  }).join('') + `<div class="mission"><div class="info"><b>Récompense</b> · ${CFG.questReward} 🪙 + 1 accélérateur d'œuf ⚡
      <small class="hint">${S.questsDone ? '' : 'La première quête réussie débloque un accessoire exclusif. '}Nouvelle quête chaque lundi.</small></div>
    ${S.quest?.week === wk && S.quest.claimed ? '<span>✅ Réclamé</span>' : `<button class="btn primary" data-quest-claim ${cur < 0 ? '' : 'disabled'}>Réclamer</button>`}</div>`;
  $('#adventCard').hidden = d.date.slice(5, 7) !== '12';
  if ($('#adventCard').hidden) return;
  const max = adventMax(d.date), opened = adventOf().opened;
  $('#adventGrid').innerHTML = ADVENT.map((r, i) => {
    const n = i + 1, label = `Case ${n}`;
    if (opened.includes(n)) return `<button class="adv open${adventJust === n ? ' just' : ''}" disabled aria-label="${label} : ouverte">${r.decor ? thumb(DECOR[r.decor].icon) : r.coins ? `<b>${r.coins}</b>🪙` : r.boost ? '⚡' : '🧊'}</button>`;
    if (n <= max) return `<button class="adv ready" data-advent="${n}" aria-label="${label} : à ouvrir">${n}</button>`;
    return `<button class="adv soon" disabled aria-label="${label} : pas encore">${n}</button>`;
  }).join('');
  adventJust = null;
}
// Calendrier de l'Avent : remis à zéro chaque année
let adventJust = null; // case qui vient d'être ouverte (animation)
const adventOf = () => { const y = +today().slice(0, 4); return S.advent?.year === y ? S.advent : (S.advent = { year: y, opened: [] }); };
function openAdvent(n) {
  const a = adventOf(), r = ADVENT[n - 1];
  if (!r || a.opened.includes(n) || n > adventMax(today())) return;
  a.opened.push(n); adventJust = n;
  const why = "Calendrier de l'Avent";
  if (r.decor && !S.decor.owned.includes(r.decor)) { S.decor.owned.push(r.decor); toast(`🎄 Case ${n} : ${DECOR[r.decor].name}, un objet exclusif ! Place-le depuis Boutique › Décor`); }
  else if (r.boost) { S.boosts += r.boost; toast(`🎄 Case ${n} : un accélérateur d'œuf ⚡`); }
  else if (r.freeze && S.freezes < CFG.freezeMax) { S.freezes++; toast(`🎄 Case ${n} : un gel de série 🧊`); }
  else { const c = r.coins || CFG.adventSpare; addCoins(c, why); toast(`🎄 Case ${n} : +${c} 🪙`); } // gel en trop ou objet déjà gagné : des pièces
  save(); renderAll();
}

function renderSubjects() {
  $('#subjectList').innerHTML = S.subjects.length
    ? S.subjects.map(s => `<div class="subject"><input type="color" data-sub-color="${s.id}" value="${esc(s.color)}" aria-label="Couleur de ${esc(s.name)}">
        <input class="name" data-sub-name="${s.id}" value="${esc(s.name)}" maxlength="30" aria-label="Renommer ${esc(s.name)}"><span>${fmtMin(s.min)}</span>
        <button class="del" data-del="${s.id}" aria-label="Supprimer ${esc(s.name)}">🗑️</button></div>`).join('')
    : '<p class="empty-msg">Aucune matière pour l\'instant.</p>';
}

let tryDecor = null;    // objet de déco essayé dans l'aperçu de l'onglet Déco
let tryOn = null;       // cosmétique essayé sans l'acheter : { id, who }
let preview = null;     // espèce affichée en aperçu sur la page Compagnons ('pingouine' = Perle)
let dressing = 'main';  // 'main' ou 'partner' : à qui vont les cosmétiques
const previewBtn = (k, svg, label) => `<button class="preview-btn" data-preview="${k}" aria-label="Voir l'aperçu : ${label}">${svg}</button>`;

// carte de boutique : acheter si pas possédé, sinon activer / retirer
const shopItem = (preview, name, attr, owned, active, price, onLabel = 'Retirer', offLabel = 'Utiliser') =>
  `<div class="item ${active ? 'worn' : ''}">${preview}<b>${name}</b>
    <button class="btn ${owned ? '' : 'primary'}" ${attr} ${!owned && S.coins < price ? 'disabled' : ''}>${!owned ? `${price} 🪙` : active ? onLabel : offLabel}</button></div>`;

let tryTheme = null;    // thème essayé depuis la boutique
let shopCat = 'oeufs';  // catégorie affichée dans la boutique
const selPet = () => preview && SPECIES[preview]?.rarity ? preview : S.species; // compagnon affiché dans la fiche
const card = (pv, name, desc, action, cls = '') => `<div class="item ${cls}">${pv}<b>${name}</b>${desc ? `<small>${desc}</small>` : ''}${action}</div>`;
const buyBtn = (attr, price) => `<button class="btn primary" ${attr} ${S.coins < price ? 'disabled' : ''}>${price} 🪙</button>`;
const petOpen = P => !P.month || eventOf(today()) !== CALM && +today().slice(5, 7) === P.month; // compagnon d'événement : seulement pendant l'événement de son mois
function howToGet(k) {
  const P = SPECIES[k], a = ACH.find(a => a.reward.pet === k), st = Object.keys(STREAK_REWARDS).find(n => STREAK_REWARDS[n].pet === k);
  if (a) return `succès « ${a.name} »`;
  if (st) return `${st} jours de série (exclusif)`;
  if (P.month) return `${P.price} 🪙, seulement du 1er au ${CFG.eventDays} ${new Date(2000, P.month - 1, 15).toLocaleDateString('fr', { month: 'long' })} (événement)`;
  const eggs = Object.keys(EGGS).filter(e => EGGS[e].odds[P.rarity]).map(e => EGGS[e].name.toLowerCase());
  return [P.price != null && `${P.price} 🪙`, ...eggs].filter(Boolean).join(' ou ');
}

// Dans l'onglet Réviser, la pièce mesure environ 900 px de large (--H de haut) et s'affiche à l'échelle --z :
// assez de place pour la déco, et une hauteur qui remplit l'écran (75 %). L'aperçu de la boutique reste à 400 px.
function fitScene() {
  for (const sc of [$('#scene'), $('#decoScene')]) {
    const w = sc.clientWidth;
    if (!w) continue; // onglet caché : refait quand il s'affiche (ResizeObserver)
    // l'aperçu de la boutique est la même chambre de 900 de large, simplement réduite (pas de minimum), pour que la déco y soit placée pareil
    const shop = sc.id === 'decoScene', z = shop ? w / 900 : Math.min(2, Math.max(0.75, w / 900));
    const h = shop ? Math.min(Math.max(260, w * 0.72), 520) : Math.max(400, Math.min(innerHeight * 0.75, w * 0.72, 800));
    sc.style.setProperty('--z', z.toFixed(3)); sc.style.setProperty('--H', `${(h / z).toFixed(1)}px`);
    sc.style.setProperty('--fs', `${(35.2 * Math.min(1, w / z / 900)).toFixed(2)}px`); // chambre plus étroite que 900 : dessins plus petits, mêmes proportions
  }
}

// fiche d'un compagnon possédé qui n'est pas l'actif : le choisir, ou l'envoyer en expédition / le rappeler (une seule à la fois)
const expeHTML = k => S.expe?.sp === k
  ? `<p>🧭 En expédition depuis le ${new Date(S.expe.from + 'T12:00').toLocaleDateString('fr', { day: 'numeric', month: 'long' })} · ${Math.floor(S.expe.min)} min</p>
    <button class="btn primary wide" data-expe-back>Rappeler</button>`
  : `<button class="btn primary wide" data-adopt="${k}">Choisir comme compagnon actif</button>` + (S.expe
    ? `<small class="hint">🧭 ${esc(nameOf(S.expe.sp))} est déjà en expédition</small>` : `<button class="btn wide" data-expe="${k}">🧭 Envoyer en expédition</button>`);
function expeBack() {
  const e = S.expe, r = expeReward(e.min), why = 'Expédition', got = [];
  S.expe = null; S.expeBest = Math.max(S.expeBest, e.min);
  if (r.coins) { addCoins(r.coins, why); got.push(`+${r.coins} 🪙`); }
  if (r.boost) { S.boosts++; got.push("1 accélérateur d'œuf ⚡"); }
  if (r.souvenir && !S.decor.owned.includes('boussole')) { S.decor.owned.push('boussole'); got.push('un souvenir : la Boussole (Boutique › Décor)'); }
  else if (r.souvenir) { addCoins(CFG.expeSpare, `${why} (souvenir)`); got.push(`+${CFG.expeSpare} 🪙 de souvenir`); }
  toast(got.length ? `🧭 ${nameOf(e.sp)} est rentré·e : ${got.join(' · ')}` : `🧭 ${nameOf(e.sp)} est rentré·e les mains vides (il faut au moins ${CFG.expeMinMin} min de révision)`);
  say('expe'); save(); renderAll();
}

function renderCompanions() {
  $$('.scene:not(.friend-room)').forEach(s => s.classList.toggle('has-partner', S.partner));
  $('#scene').dataset.chambre = S.room; $('#scene').dataset.saison = S.season;
  $('#scene .room').innerHTML = roomHTML(); fxLevelPlace();
  VILLE.sync(); PXA.sync();
  const sel = selPet(), owned = S.pets.includes(sel), pvPartner = S.partner || preview === 'pingouine';
  $('#bigStage').classList.toggle('has-partner', pvPartner);
  $('#bigStage').classList.toggle('locked', !owned);
  $('#bigStage').innerHTML = petsHTML(sel, pvPartner, sel === S.species ? S.equip : {}, S.partnerEquip);
  $('#previewNote').innerHTML = preview === 'pingouine' && !S.partner
    ? `👀 Aperçu : ${esc(nameOf('pingouine'))} · à débloquer pour ${PARTNER_PRICE} 🪙 <button class="link" data-preview="">Revenir</button>` : '';
  $('#nameField').hidden = !owned;
  if (document.activeElement !== $('#petName')) $('#petName').value = nameOf(sel);

  // fiche du compagnon
  const P = SPECIES[sel], Rr = RARITY[P.rarity], pa = S.friend[sel] || 0, lv = levelOf(pa), hi = LEVELS[lv];
  const story = P.story.map((t, i) => lv >= storyLevel(i) ? `<p>📖 ${t}</p>` : `<p class="hint">🔒 Souvenir débloqué au niveau ${storyLevel(i)} d'amitié</p>`).join('');
  const worn = Object.values(S.equip).filter(Boolean).map(id => COSMETICS[id].name).join(', ') || 'aucun accessoire';
  $('#petDetail').innerHTML = `<h2>${owned ? esc(nameOf(sel)) : '???'} <span class="rarity" style="--r:${Rr.color}">${Rr.name}</span></h2>` + (owned
    ? `<p class="hint">${P.name} · Niveau ${lv} d'amitié</p>
      <div class="progress" role="progressbar" aria-label="Amitié" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${hi ? Math.round((pa - LEVELS[lv - 1]) / (hi - LEVELS[lv - 1]) * 100) : 100}"><i style="width:${hi ? (pa - LEVELS[lv - 1]) / (hi - LEVELS[lv - 1]) * 100 : 100}%"></i></div>
      <small class="hint">${hi ? `${pa - LEVELS[lv - 1]} / ${hi - LEVELS[lv - 1]} PA avant le niveau ${lv + 1}` : 'Amitié maximale ✨'}</small>${S.shiny.includes(sel) ? '<p>✨ Chromatique</p>' : ''}${story}
      ${sel === S.species ? `<p>👗 Porte : ${esc(worn)}</p><p class="active-tag">✓ Compagnon actif</p>` : expeHTML(sel)}${journalHTML(sel)}`
    : `<p>Obtenu avec : ${howToGet(sel)}</p>` + (P.price != null && petOpen(P) ? `<button class="btn primary wide" data-adopt="${sel}" ${S.coins < P.price ? 'disabled' : ''}>Adopter · ${P.price} 🪙</button>` : ''));

  $('#collCount').textContent = `${S.pets.length} / ${COLL.length}`;
  $('#adopt').innerHTML = COLL.map(k => {
    const own = S.pets.includes(k), Rk = RARITY[SPECIES[k].rarity];
    return `<button class="coll ${own ? '' : 'locked'} ${k === sel ? 'sel' : ''}" data-preview="${k}" style="--r:${Rk.color}" aria-label="${own ? esc(nameOf(k)) : 'Compagnon mystère'}, ${Rk.name}">
      ${petSVG(k, k === S.species ? S.equip : {})}<b>${own ? esc(nameOf(k)) : '???'}${S.shiny.includes(k) ? ' <span aria-label="chromatique">✨</span>' : ''}</b>
      <small>${own ? (k === S.species ? '✓ Actif' : S.expe?.sp === k ? '🧭 En expédition' : Rk.name) : `Obtenu avec : ${howToGet(k)}`}</small></button>`;
  }).join('');

  $('#eggs').innerHTML = S.eggs.length ? S.eggs.map((e, i) => {
    const E = EGGS[e.type], r = Math.min(1, e.min / E.min);
    return `<div class="mission"><span class="egg-icon" style="--r:${E.color}">🥚</span><div class="info"><b>${E.name}</b>
      <div class="progress" role="progressbar" aria-label="Éclosion" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(r * 100)}"><i style="width:${r * 100}%"></i></div>
      <small>${Math.floor(Math.min(e.min, E.min))} / ${E.min} min de révision</small></div>
      ${r < 1 && S.boosts ? `<button class="btn" data-boost="${i}" aria-label="Utiliser un accélérateur (${S.boosts} en réserve)">⚡ +${CFG.boostMin / 60} h</button>` : ''}
      <button class="btn primary" data-hatch="${i}" ${r < 1 ? 'disabled' : ''}>${r < 1 ? 'En couvaison' : 'Faire éclore ✨'}</button></div>`;
  }).join('') : '<p class="empty-msg">Aucun œuf pour l\'instant. Tu peux en acheter à la boutique ou en gagner avec les succès.</p>';

  const cur = favKey(favOf());
  // aperçu : la même chambre de 900 de large, réduite (voir .fav-thumb), inerte pour qu'on ne clique pas dedans
  $('#favList').innerHTML = S.favRooms.length ? S.favRooms.map(p => `<div class="todo fav">
      <div class="scene fav-thumb${S.partner ? ' has-partner' : ''}" data-chambre="${p.room}" data-saison="${p.season}" inert aria-hidden="true"><div class="room">${roomHTML(null, S.equip, S.partnerEquip, p.view, p.season, p.room, p.on, p.pos)}</div></div>
      <span><b>${esc(p.name)}</b><br><small class="hint">${ROOMS[p.room].name} · ${VIEWS[p.view].icon} ${VIEWS[p.view].name}${p.season ? ` · ${SEASONS[p.season].icon} ${SEASONS[p.season].name}` : ''} · ${p.on.length} déco</small></span>
      ${favKey(p) === cur ? '<button class="btn" disabled>✓ Installée</button>' : `<button class="btn primary" data-fav-use="${p.id}" aria-label="Installer : ${esc(p.name)}">Installer</button>`}
      <button class="del" data-fav-del="${p.id}" aria-label="Supprimer : ${esc(p.name)}">🗑️</button></div>`).join('')
    : "<p class='empty-msg'>Aucune chambre enregistrée pour l'instant.</p>";
  VILLE.sync(); PXA.sync();

  const pn = esc(nameOf('pingouine'));
  $('#partnerCard').innerHTML = `<div class="partner-row"><div class="partner-preview">${previewBtn('pingouine', petSVG('pingouine', S.partnerEquip), pn)}</div><div>
    <p><b>${pn}</b>, la petite amie du pingouin, vient s'installer dans ta pièce et t'encourage pendant tes révisions 💕</p>
    ${S.partner ? `<label class="field left">Son nom <input id="partnerName" maxlength="20" value="${pn}"></label>`
      : `<button class="btn primary" data-partner ${S.coins < PARTNER_PRICE ? 'disabled' : ''}>Débloquer · ${PARTNER_PRICE} 🪙</button>`}
    </div></div>`;
}

let tryRoom = null, tryView = null; // chambre et vue essayées dans la boutique
// thèmes, chambres, vues : « ✓ Actif », « Utiliser » ou le prix
const useBtn = (owned, active, attr, price) => active ? '<span class="owned">✓ Actif</span>' : owned ? `<button class="btn" ${attr}>Utiliser</button>` : buyBtn(attr, price);
const decorItem = ([id, d]) => (d.lock && !S.decor.owned.includes(id) ? (pv, name) => card(pv, name, `${d.lockIcon || '🎄'} ${d.lock}`, '', 'locked-item') : shopItem)(`<button class="preview-btn ${tryDecor === id ? 'trying' : ''}" data-try-decor="${id}" aria-label="Essayer : ${d.name}">${d.rug ? `<span class="rug-swatch" style="${rugBg(d.rug)}"></span>` : `<span class="thumb">${thumb(d.icon)}</span>`}</button>`,
      d.name, `data-decor="${id}"`, S.decor.owned.includes(id), S.decor.on.includes(id), d.price, 'Ranger', 'Placer');
const SHOP_CATS = { oeufs: '🥚 Œufs', accessoires: '👗 Accessoires', decor: '🏠 Décor', saisons: '🍂 Saisons', chambres: '🛏️ Chambres', vues: '🪟 Vues', ambiances: '🎧 Ambiances', utilitaires: '🧰 Utilitaires' };
const SHOP = {
  oeufs: () => `<p class="hint">Un œuf éclot après un temps de révision et donne un compagnon de sa rareté que tu n'as pas encore. Il se couve dans l'onglet Collection, et tes heures de révision comptent pour tous tes œufs à la fois.</p><div class="grid">` +
    Object.entries(EGGS).map(([k, E]) => card(`<span class="egg-icon" style="--r:${E.color}">🥚</span>`, E.name,
      `Éclot après ${E.min / 60} h de révision<br>${Object.keys(E.odds).map(r => `Compagnon ${RARITY[r].name.toLowerCase()} (${COLL.filter(c => SPECIES[c].rarity === r && SPECIES[c].egg !== false).length})`).join(' · ')}`,
      buyBtn(`data-egg="${k}"`, E.price))).join('') + '</div>',
  accessoires: () => {
    if (!S.partner) dressing = 'main';
    const eq = dressing === 'partner' ? S.partnerEquip : S.equip, wearer = dressing === 'partner' ? 'pingouine' : S.species;
    return (S.partner ? `<div class="modes who">Habiller :
        <button data-dress="main" class="${dressing === 'main' ? 'active' : ''}">${esc(nameOf(S.species))}</button>
        <button data-dress="partner" class="${dressing === 'partner' ? 'active' : ''}">${esc(nameOf('pingouine'))}</button></div>` : '') +
      Object.entries(SLOTS).map(([slot, title]) => `<h3 class="slot-title">${title}</h3><div class="grid">` +
        Object.entries(COSMETICS).filter(([, c]) => c.slot === slot).map(([id, c]) => {
          const pv = `<button class="preview-btn ${tryOn?.id === id && tryOn.who === dressing ? 'trying' : ''}" data-try="${id}" aria-label="Essayer : ${c.name}">${petSVG(wearer, { [slot]: id })}</button>`;
          return c.lock && !S.owned.includes(id) ? card(pv, c.name, `🔒 ${c.lock}`, '', 'locked-item')
            : shopItem(pv, c.name, `data-cos="${id}"`, S.owned.includes(id), eq[slot] === id, c.price, 'Retirer', 'Porter');
        }).join('') + '</div>').join('');
  },
  decor: () => '<div class="grid">' + Object.entries(DECOR).filter(([, d]) => !d.season).map(decorItem).join('') + '</div>',
  saisons: () => '<p class="hint">Ces objets n\'apparaissent que pendant leur saison. Change de saison avec le menu sous l\'aperçu de ta chambre.</p>' +
    SEASON_KEYS.filter(Boolean).map(k => `<h3 class="slot-title">${SEASONS[k].icon} ${SEASONS[k].name}</h3><div class="grid">` +
      Object.entries(DECOR).filter(([, d]) => d.season === k).map(decorItem).join('') + '</div>').join(''),
  ambiances: () => '<p class="hint">Clique sur une icône pour écouter un extrait. Le volume se règle dans l\'onglet Outils.</p><div class="grid">' +
    Object.entries(AMBIANCES).map(([k, a]) => card(`<button class="preview-btn" data-listen="${k}" aria-label="Écouter : ${a.name}"><span class="emoji">${a.icon}</span></button>`,
      a.name, a.desc, S.sounds.includes(k) ? '<span class="owned">✓ Possédé</span>' : buyBtn(`data-sound="${k}"`, a.price))).join('') + '</div>',
  utilitaires: () => '<div class="grid">' + card('<span class="emoji">⚡</span>', "Accélérateur d'œuf", `Ajoute ${CFG.boostMin / 60} h de couvaison à l'œuf de ton choix. En réserve : ${S.boosts}`,
      buyBtn('data-buy-boost', CFG.boostPrice)) + card('<span class="emoji">🧊</span>', 'Gel de série', `Protège ta série un jour sans révision. Réserve : ${S.freezes} / ${CFG.freezeMax}`,
      S.freezes >= CFG.freezeMax ? '<span class="owned">✓ Réserve pleine</span>' : buyBtn('data-freeze', CFG.freezePrice)) + '</div>' +
    '<h3 class="slot-title">🎨 Thèmes de couleurs</h3><p class="hint">Clique sur une pastille pour essayer. Le mode nuit reste gratuit (bouton 🌙 en haut).</p><div class="grid">' +
    Object.entries(THEMES).map(([k, t]) => card(`<button class="preview-btn ${tryTheme === k ? 'trying' : ''}" data-try-theme="${k}" aria-label="Essayer le thème ${t.name}"><span class="swatch" style="--r:${t.color}"></span></button>`, t.name, '',
      useBtn(S.themes.includes(k), S.theme === k, `data-theme="${k}"`, t.price))).join('') + '</div>',
  chambres: () => '<p class="hint">Clique sur une chambre pour l\'essayer dans l\'aperçu.</p><div class="grid">' + Object.entries(ROOMS).map(([k, r]) =>
    card(`<button class="preview-btn ${tryRoom === k ? 'trying' : ''}" data-try-room="${k}" aria-label="Essayer : ${r.name}"><span class="room-swatch" data-chambre="${k}"><span class="wall"></span><span class="floor"></span></span></button>`,
      r.name, r.desc, useBtn(S.rooms.includes(k), S.room === k, `data-room="${k}"`, r.price))).join('') + '</div>',
  vues: () => '<p class="hint">Clique sur une vue pour la voir dans la fenêtre de l\'aperçu.</p><div class="grid">' + Object.entries(VIEWS).map(([k, v]) =>
    card(`<button class="preview-btn ${tryView === k ? 'trying' : ''}" data-try-view="${k}" aria-label="Essayer : ${v.name}"><span class="emoji">${v.icon}</span></button>`,
      v.name, v.desc, useBtn(S.views.includes(k), S.view === k, `data-view="${k}"`, v.price))).join('') + '</div>',
};
function equipOrBuy(listKey, curKey, id, item) { // achète si besoin, puis utilise (thèmes, chambres, vues)
  if (!S[listKey].includes(id)) { if (!buy(item.price, item.name)) return; S[listKey].push(id); }
  S[curKey] = id; save(); renderAll();
}
function renderShop() {
  const tc = tryOn && COSMETICS[tryOn.id], withTry = (eq, who) => tc && tryOn.who === who ? { ...eq, [tc.slot]: tryOn.id } : eq;
  // essayer un objet de saison affiche sa saison ; essayer une chambre l'affiche sans saison (le mur de la saison la cacherait)
  const season = DECOR[tryDecor]?.season ?? (tryRoom ? '' : S.season);
  Object.assign($('#decoScene').dataset, { chambre: tryRoom || S.room, saison: season });
  $('#decoScene .room').innerHTML = roomHTML(tryDecor, withTry(S.equip, 'main'), withTry(S.partnerEquip, 'partner'), tryView || S.view, season, tryRoom || S.room);
  $('#shopSeason').innerHTML = seasonOpts(season);
  VILLE.sync(); PXA.sync();
  const td = tryDecor && DECOR[tryDecor];
  $('#decoNote').innerHTML = [td && `🏠 Essai : ${td.name} <button class="link" data-try-decor="${tryDecor}">Retirer l'essai</button>`,
    tryRoom && `🛏️ Essai : ${ROOMS[tryRoom].name} <button class="link" data-try-room="${tryRoom}">Retirer l'essai</button>`,
    tryView && `🪟 Essai : ${VIEWS[tryView].name} <button class="link" data-try-view="${tryView}">Retirer l'essai</button>`,
    tc && `👗 Essai : ${tc.name} <button class="link" data-try="${tryOn.id}">Retirer l'essai</button>`].filter(Boolean).join('<br>');
  $('#shopCats').innerHTML = Object.entries(SHOP_CATS).map(([k, l]) => `<button data-cat="${k}" class="${shopCat === k ? 'active' : ''}">${l}</button>`).join('');
  $('#shopItems').innerHTML = SHOP[shopCat]();
}

function renderAch() {
  $('#achCount').textContent = `${S.ach.length} / ${ACH.length}`;
  $('#achList').innerHTML = ACH.map(a => {
    const done = S.ach.includes(a.id), v = Math.min(a.val(), a.goal), r = done ? 1 : v / a.goal;
    return `<div class="ach ${done ? 'done' : ''}"><span class="ach-icon" aria-hidden="true">${a.icon}</span><div class="info"><b>${a.name}</b> · <small>${a.desc}</small>
      <div class="progress" role="progressbar" aria-label="${a.name}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(r * 100)}"><i style="width:${r * 100}%"></i></div>
      <small>${done ? '✅ Débloqué' : `${Math.floor(v)} / ${a.goal}`} · 🎁 ${rewardText(a.reward)}</small></div></div>`;
  }).join('');
}

// achat : confirmation, débit, petite animation de la bourse
function buy(price, name) {
  if (S.coins < price || !confirm(`Acheter « ${name} » pour ${price} 🪙 ?`)) return false;
  addCoins(-price, `Achat : ${name}`); S.bought++;
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) $('.coins').animate([{ transform: 'scale(1.35)' }, { transform: 'none' }], { duration: 450, easing: 'ease-out' });
  return true;
}
function hatch(i) { // tire une rareté, puis un compagnon pas encore possédé
  const e = S.eggs[i], E = EGGS[e?.type];
  if (!e || e.min < E.min) return;
  const free = r => COLL.filter(k => SPECIES[k].rarity === r && SPECIES[k].egg !== false && !S.pets.includes(k));
  let roll = Math.random();
  const rar = Object.keys(E.odds).find(r => (roll -= E.odds[r]) < 0) ?? Object.keys(E.odds).at(-1);
  const pool = free(rar).length ? free(rar) : Object.keys(E.odds).flatMap(free); // rareté complète : une autre de l'œuf
  let k = pool[Math.floor(Math.random() * pool.length)], msg;
  S.eggs.splice(i, 1); S.hatched++;
  const dull = COLL.filter(x => SPECIES[x].rarity === rar && S.pets.includes(x) && !S.shiny.includes(x)); // doublon : un compagnon déjà là peut devenir chromatique
  if (k) {
    S.pets.push(k); addMemory(k, 'meet'); msg = `Bienvenue à ${nameOf(k)} ! (${SPECIES[k].name}, ${RARITY[SPECIES[k].rarity].name})`;
    if (Math.random() < CFG.shinyOdds) { S.shiny.push(k); addMemory(k, 'shiny'); msg = `✨ Chromatique ! ${msg}`; }
  } else if (dull.length && Math.random() < CFG.shinyDupOdds) {
    k = dull[Math.floor(Math.random() * dull.length)]; S.shiny.push(k); addMemory(k, 'shiny');
    msg = `✨ Chromatique ! ${nameOf(k)} brille de nouvelles couleurs (${SPECIES[k].name}, ${RARITY[SPECIES[k].rarity].name})`;
  } else { const back = Math.round(E.price / 2); addCoins(back, `${E.name} : doublon remboursé`); msg = `Tous les compagnons de cet œuf sont déjà avec toi : +${back} 🪙`; }
  save(); renderAll();
  hatchScene(E, k, msg);
}
let hatchRun = 0; // une éclosion relancée avant la fin annule les étapes de la précédente
function hatchScene(E, k, msg) { // l'œuf tremble, se fend deux fois, éclate en deux moitiés, et le compagnon apparaît dans un halo de sa rareté
  const R = k && RARITY[SPECIES[k].rarity], fx = $('#hatchStage'), run = ++hatchRun;
  const stars = [[12, 18], [80, 12], [8, 70], [86, 64]].map(([x, y], j) => `<span class="hatch-star" style="left:${x}%;top:${y}%;--d:${j * .3}s">${pix('etoile', 5)}</span>`).join('');
  fx.style.setProperty('--r', R ? R.color : E.color);
  fx.className = 'hatch-fx';
  fx.innerHTML = `<i class="rays"></i>${stars}
    <div class="hatch-egg">${pix('oeuf', 8, E.px)}<span class="fente f1">${pix('fente1', 8)}</span><span class="fente f2">${pix('fente2', 8)}</span></div>
    <div class="shell top">${pix('coqHaut', 8, E.px)}</div><div class="shell bot">${pix('coqBas', 8, E.px)}</div>
    <div class="hatch-pet">${k ? petSVG(k) : '<span class="hatch-coin">🪙</span>'}</div>`;
  $('#hatchMsg').textContent = 'Il se passe quelque chose…';
  $('#hatchDlg').showModal();
  const rm = matchMedia('(prefers-reduced-motion: reduce)').matches, step = (ms, f) => setTimeout(() => run === hatchRun && f(), rm ? 0 : ms);
  const chroma = k && S.shiny.includes(k); // chromatique : l'œuf s'entrouvre, des étoiles jaillissent, il retremble deux fois, puis s'ouvre
  if (chroma) fx.insertAdjacentHTML('beforeend', Array.from({ length: 16 }, (_, j) =>
    `<span class="burst-star" style="--a:${j * 22.5}deg;--far:${90 + (j % 3) * 22}px;--d:${(j % 4) * .12}s">${pix('etoile', 4, j % 2 ? 'yC' : 'yP')}</span>`).join(''));
  step(800, () => fx.classList.add('f1'));
  step(1600, () => fx.classList.add('f2'));
  if (chroma) {
    step(2300, () => { fx.classList.add('ajar', 'chroma'); $('#hatchMsg').textContent = '✨ Des étoiles s\'échappent… il est chromatique !'; });
    step(4000, () => fx.classList.add('shake'));
  }
  step(chroma ? 4800 : 2300, () => {
    fx.classList.add('open');
    $('#hatchMsg').innerHTML = k
      ? `<b class="hatch-name">${esc(nameOf(k))}</b><span class="hatch-tag" style="--r:${R.color}">${R.name}</span>${S.shiny.includes(k) ? '<span class="hatch-tag shiny">✨ Chromatique</span>' : ''}<br><small>${esc(msg)}</small>`
      : esc(msg);
  });
}

function renderAll() { checkAch(); renderHeader(); renderStudy(); renderCompanions(); renderShop(); renderMissions(); renderSubjects(); renderStats(); renderAch(); renderTools(); renderSettings(); renderFriend(); renderTimer(); }

// ---------- Actions ----------
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const ds = b.dataset;

  if (ds.tab) {
    if (tryTheme) { tryTheme = null; renderHeader(); }
    $$('.tabs button').forEach(x => x.classList.toggle('active', x === b));
    $$('.panel').forEach(p => p.classList.toggle('active', p.id === ds.tab));
    fxDrop();
  }
  if (ds.mode && ds.mode !== T.mode) {
    finish(); T.mode = ds.mode; T.count = 0;
    setPhase('work'); renderStudy();
  }
  if (b.id === 'startBtn') start();
  if (b.id === 'pipBtn') togglePip();
  if (b.id === 'gameBtn') openGame(); // le choix du jeu
  if (b.id === 'gameAgain') openGame(gameKind);
  if (ds.game) openGame(ds.game);
  if (ds.pair) flipCard(+ds.pair);
  if (ds.suite) suitePress(+ds.suite);
  if ('gameClose' in ds) $('#gameDlg').close();
  if (b.id === 'breakCardsBtn') { openDeck(null, breakIds); breakIds = []; renderTimer(); } // null : fiches de plusieurs matières
  if (b.id === 'stopBtn') T.phase !== 'work' || T.mode === 'chrono' ? finish() : $('#quitDlg').showModal(); // abandonner demande confirmation
  if ('quitYes' in ds) { $('#quitDlg').close(); finish(); }
  if ('quitNo' in ds) $('#quitDlg').close();
  if ('share' in ds) shareRoom();
  if ('shareCopy' in ds) copyShareCode();
  if ('shareStop' in ds) unshareRoom();
  if ('roomNew' in ds) joinRoom(newShareCode(), true);
  if ('roomCopy' in ds) copyShareCode($('#roomCode'));
  if ('roomLeave' in ds) leaveRoom();
  if ('friendClose' in ds) $('#friendDlg').close();
  if (b.id === 'streakBadge') checkIn();
  if (b.id === 'focusBtn') {
    const on = document.body.classList.toggle('focus');
    b.textContent = on ? '↩️ Quitter la concentration' : '🎯 Concentration';
  }
  if (ds.result || ds.feel) { // bilan de fin de session
    const key = ds.result ? 'result' : 'feel', s = debriefOf;
    s[key] = s[key] === ds[key] ? null : ds[key];
    const todo = s.result === 'oui' && S.todos.find(t => !t.done && t.text === s.goal);
    if (todo) { todo.done = true; toast(`✅ Tâche cochée : ${todo.text}`); renderTools(); }
    b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b && s[key] !== null));
    save(); renderStats();
  }
  if ('debriefOk' in ds) $('#debrief').close();
  if ('notesClose' in ds) $('#notesDlg').close();
  if (b.id.startsWith('nightBtn')) {
    S.night = !S.night;
    if (S.autoNight) { S.autoNight = false; renderSettings(); toast('🌙 Nuit automatique désactivée'); }
    save(); renderHeader();
  }
  if ('talk' in ds && T.running && T.phase === 'work') { // fenêtre libre (pas modale) : la chambre et le minuteur restent utilisables
    const d = $('#notesDlg');
    if (d.open) d.close(); else { $('#notesQuick').value = S.notes; d.show(); $('#notesQuick').focus(); }
  }
  else if ('talk' in ds) {
    talk(); renderTimer();
    const a = animOf(S.species); // animation débloquée par l'amitié
    if (a) { b.classList.remove(`anim-${a}`); void b.offsetWidth; b.classList.add(`anim-${a}`); setTimeout(() => b.classList.remove(`anim-${a}`), 1300); }
  }

  if (b.id === 'treatBtn' && S.coins >= CFG.treatPrice) { // friandise : joie, et la baisse d'amitié repart de zéro
    applyDecay(); addCoins(-CFG.treatPrice, `Friandise pour ${nameOf(S.species)}`);
    S.lastStudyAt = Date.now(); S.decayed = 0; happyUntil = Date.now() + 8000; say('treat');
    toast(`🍪 ${nameOf(S.species)} est ravi ! Son amitié ne baissera pas pendant ${CFG.decayHours} h`);
    save(); renderAll();
    const p = $('#scene .pet.main'); p?.classList.add('anim-calin'); setTimeout(() => p?.classList.remove('anim-calin'), 1300);
  }
  if ('preview' in ds) { preview = ds.preview || null; renderCompanions(); }
  if (ds.try) { tryOn = tryOn?.id === ds.try && tryOn.who === dressing ? null : { id: ds.try, who: dressing }; renderShop(); }
  if (ds.dress) { dressing = ds.dress; tryOn = null; renderShop(); }
  if (ds.cat) { shopCat = ds.cat; renderShop(); }
  if (ds.range) { statRange = +ds.range; renderStats(); }
  if (ds.examDel) { if (examEdit == ds.examDel) examReset(); S.exams = S.exams.filter(x => x.id != ds.examDel); save(); renderAll(); }
  if (ds.examEdit) { // remplit le formulaire, qui enregistre alors les changements au lieu d'ajouter
    const x = S.exams.find(y => y.id == ds.examEdit); if (!x) return;
    examEdit = x.id; $('#examTitle').value = x.title || ''; $('#examSub').value = x.sub; $('#examDate').value = x.date; $('#examHours').value = x.hours;
    $('#examDate').min = x.date < dayOffset(1) ? x.date : dayOffset(1);
    $('#examSave').textContent = 'Enregistrer'; $('[data-exam-cancel]').hidden = false; $('#examTitle').focus();
  }
  if ('examCancel' in ds) examReset();
  if ('decoMove' in ds) {
    decoMove = !decoMove; $('#decoScene').classList.toggle('moving', decoMove);
    Object.assign(e.target.closest('button'), { ariaPressed: decoMove, textContent: decoMove ? '✔️ Terminé' : '✥ Déplacer la déco' });
    if (decoMove) toast('Attrape un objet de la pièce et fais-le glisser ✥');
  }
  if ('hidePets' in ds) { // aperçu de la Boutique seulement, pas sauvegardé
    const off = $('#decoScene').classList.toggle('no-pets');
    Object.assign(e.target.closest('button'), { ariaPressed: off, textContent: off ? '🐾 Montrer les compagnons' : '🙈 Cacher les compagnons' });
  }
  if (ds.favUse) useFav(S.favRooms.find(p => p.id == ds.favUse));
  if (ds.favDel) {
    const p = S.favRooms.find(p => p.id == ds.favDel);
    if (p && confirm(`Supprimer la chambre « ${p.name} » ?`)) { S.favRooms = S.favRooms.filter(x => x !== p); save(); renderCompanions(); }
  }
  if ('photo' in ds) roomPhoto();
  if ('decoReset' in ds) { S.decoPos = {}; save(); renderAll(); toast('La déco a repris sa place ↺'); }
  if (ds.todo) {
    const t = S.todos.find(t => t.id == ds.todo), d = dayStats(); t.done = !t.done;
    if (t.done && !d.todos.includes(t.id)) d.todos.push(t.id); // décocher puis recocher ne compte qu'une fois
    save(); renderTools(); renderMissions();
  }
  if (ds.todoDel) { S.todos = S.todos.filter(t => t.id != ds.todoDel); save(); renderTools(); }
  if (ds.todoGoal) {
    if (T.started && T.phase === 'work') return toast('Une session est déjà en cours : termine-la d\'abord 🍅');
    $('#goalInput').value = S.todos.find(t => t.id == ds.todoGoal).text;
    $('[data-tab=study]').click(); toast('🎯 Objectif prêt, il ne reste qu\'à démarrer !');
  }
  if ('deck' in ds) openDeck(+ds.deck);
  if ('deckFlip' in ds) { // on bascule la classe sans tout redessiner, pour garder l'animation
    deck.flip = !deck.flip; b.classList.toggle('flipped', deck.flip);
    b.querySelector('.front').setAttribute('aria-hidden', deck.flip); b.querySelector('.back').setAttribute('aria-hidden', !deck.flip);
  }
  if (ds.deckMark) {
    const c = S.cards.find(x => x.id === deck.ids[deck.i]);
    if (ds.deckMark === 'ko') { c.box = 0; c.due = today(); deck.ko.push(c.id); } // ratée : elle revient tout de suite
    else { deck.ok++; if (isDue(c)) { c.box = Math.min(c.box + 1, 4); c.due = dateIn(CFG.cardDays[c.box]); } } // réussie en avance : rien ne change
    c[ds.deckMark] = (c[ds.deckMark] || 0) + 1; // c.ok / c.ko : stats de mémorisation (révision libre comprise)
    dayStats().cards++; deck.i++; deck.flip = false; save(); renderDeck(); renderMissions();
  }
  if ('deckShuffle' in ds) { deck.ids = [...deck.ids.slice(0, deck.i), ...shuffle(deck.ids.slice(deck.i))]; deck.flip = false; renderDeck(); toast('🔀 Cartes mélangées'); }
  if ('deckFace' in ds) { deck.back = !deck.back; deck.flip = false; renderDeck(); }
  if ('deckType' in ds) { S.cardType = !S.cardType; save(); deck.flip = false; renderDeck(); }
  if ('deckRetry' in ds) openDeck(deck.sub, deck.ko);
  if ('deckStop' in ds) $('#deckDlg').close();
  if (ds.cardEdit) openCard(+ds.cardEdit);
  if ('cardCancel' in ds) $('#cardDlg').close();
  if (ds.cardDel) { S.cards = S.cards.filter(c => c.id != ds.cardDel); save(); renderTools(); }
  if (b.id === 'signupBtn' && $('#loginForm').reportValidity()) login($('#loginEmail').value.trim(), $('#loginPass').value, true);
  if (b.id === 'syncBtn') { cloudMsg = ''; renderCloud(); cloudReady ? pullCloud(false) : pullCloud(false, loadedAt); }
  if (b.id === 'deleteAccountBtn') deleteAccount();
  if (b.id === 'logoutBtn') { logout(); toast('Déconnecté. Tes données restent sur cet appareil.'); }
  if (b.id === 'exportBtn') exportSave();
  if (b.id === 'installBtn' && installEvt) { installEvt.prompt(); installEvt = null; b.hidden = true; }
  if (b.id === 'importBtn') $('#importFile').click();
  if (b.id === 'importCardsBtn') $('#importCards').click();
  if (ds.tutoPick) { tuto.pick = ds.tutoPick; tuto.name = null; renderTuto(); }
  if ('tutoNext' in ds) {
    if (tuto.step === 1) tuto.name = $('#tutoName').value.trim();
    if (tuto.step < 2) { tuto.step++; renderTuto(); } else finishTuto();
  }
  if (ds.egg) {
    const E = EGGS[ds.egg];
    if (!buy(E.price, E.name)) return;
    S.eggs.push({ type: ds.egg, min: 0 }); toast(`🥚 ${E.name} ajouté à ta couveuse (onglet Collection)`); save(); renderAll();
  }
  if (ds.hatch) hatch(+ds.hatch);
  if ('hatchOk' in ds) $('#hatchDlg').close();
  if ('yearOpen' in ds) { yearPage = 0; renderYear(); $('#yearDlg').showModal(); }
  if (ds.yearPage) { yearPage += +ds.yearPage; renderYear(); $('#yearBody .year-nav .primary').focus(); }
  if ('yearClose' in ds) $('#yearDlg').close();
  if (ds.listen) { // extrait de 4 s, puis retour au volume du joueur (relu à la fin : un second clic ne le fige plus)
    const k = ds.listen; clearTimeout(listenT[k]); setVol(k, 0.6, false);
    listenT[k] = setTimeout(() => setVol(k, S.vol[k] || 0), 4000);
  }
  if (ds.sound) {
    const a = AMBIANCES[ds.sound];
    if (S.sounds.includes(ds.sound) || !buy(a.price, a.name)) return;
    S.sounds.push(ds.sound); toast(`${a.icon} ${a.name} : règle son volume dans l'onglet Outils`); save(); renderAll();
  }
  if ('buyBoost' in ds && buy(CFG.boostPrice, "Accélérateur d'œuf")) { S.boosts++; toast('⚡ Accélérateur rangé : utilise-le sur un œuf dans ta couveuse (Collection)'); save(); renderAll(); }
  if (ds.boost && S.boosts > 0 && S.eggs[ds.boost]) { S.boosts--; S.eggs[ds.boost].min += CFG.boostMin; toast(`⚡ +${CFG.boostMin / 60} h de couvaison`); save(); renderAll(); }
  if ('freeze' in ds) {
    if (S.freezes >= CFG.freezeMax || !buy(CFG.freezePrice, 'Gel de série')) return;
    S.freezes++; toast('🧊 Gel de série en réserve'); save(); renderAll();
  }
  if (ds.tryTheme) { tryTheme = tryTheme === ds.tryTheme ? null : ds.tryTheme; renderHeader(); renderShop(); }
  if (ds.theme) { tryTheme = null; equipOrBuy('themes', 'theme', ds.theme, { ...THEMES[ds.theme], name: `Thème ${THEMES[ds.theme].name}` }); }
  if (ds.tryRoom) { tryRoom = tryRoom === ds.tryRoom ? null : ds.tryRoom; renderShop(); }
  if (ds.tryView) { tryView = tryView === ds.tryView ? null : ds.tryView; renderShop(); }
  if (ds.room) { tryRoom = null; equipOrBuy('rooms', 'room', ds.room, ROOMS[ds.room]); }
  if (ds.view) { tryView = null; equipOrBuy('views', 'view', ds.view, VIEWS[ds.view]); }
  if (ds.cos) {
    const c = COSMETICS[ds.cos], eq = dressing === 'partner' ? S.partnerEquip : S.equip;
    if (!S.owned.includes(ds.cos)) {
      if (c.lock || !buy(c.price, c.name)) return;
      S.owned.push(ds.cos); eq[c.slot] = ds.cos; tryOn = null;
      bubble = dressing === 'partner' ? `${nameOf('pingouine')} adore ${c.name.toLowerCase()} 💕` : `Merci pour ${c.name.toLowerCase()} ! 💕`;
      toast(`${c.name} acheté !`);
    } else eq[c.slot] = eq[c.slot] === ds.cos ? null : ds.cos;
    save(); renderAll();
  }
  if (ds.adopt) {
    const k = ds.adopt, P = SPECIES[k];
    if (S.expe?.sp === k) return; // en expédition : à rappeler d'abord
    if (!S.pets.includes(k)) {
      if (P.price == null || !petOpen(P) || !buy(P.price, P.name)) return;
      S.pets.push(k); addMemory(k, 'meet'); toast(`Bienvenue à ${nameOf(k)} ! 🎉`);
    }
    S.species = k; preview = null; talk(); save(); renderAll();
  }
  if (ds.expe && !S.expe && S.pets.includes(ds.expe) && ds.expe !== S.species) {
    S.expe = { sp: ds.expe, min: 0, from: today() };
    toast(`🧭 ${nameOf(ds.expe)} part en expédition : chaque minute de révision fait avancer son voyage`); save(); renderAll();
  }
  if ('expeBack' in ds && S.expe) expeBack();
  if ('partner' in ds && !S.partner) {
    if (!buy(PARTNER_PRICE, nameOf('pingouine'))) return;
    S.partner = true; preview = null;
    bubble = `${nameOf('pingouine')} est là ! Je suis trop content 💕`; toast(`${nameOf('pingouine')} a rejoint ta pièce 💕`);
    save(); renderAll();
  }
  if (ds.oeuf) findEgg(+ds.oeuf);
  if (ds.mail != null && !b.closest('#decoScene')) { // boîte aux lettres : ouvre le bilan du mois
    if (mailWaiting()) { S.mailRead = today().slice(0, 7); PXANIM.boite.w = false; save(); }
    $('.tabs [data-tab="statsTab"]').click();
    if ($('#monthCard').hidden) toast(`📭 Pas de lettre pour l'instant : ${nameOf(S.species)} t'écrira ton bilan au début du mois.`);
    else $('#monthCard').scrollIntoView({ behavior: 'smooth' });
  }
  if (ds.tryDecor) { tryDecor = tryDecor === ds.tryDecor ? null : ds.tryDecor; renderShop(); }
  if (ds.decor) {
    tryDecor = null;
    const id = ds.decor, d = DECOR[id];
    if (!S.decor.owned.includes(id)) {
      if (d.lock || !buy(d.price, d.name)) return; // exclusif : seulement par le Calendrier de l'Avent
      S.decor.owned.push(id); fxDropQ.push(id); toast(`${d.name} acheté !`);
    } else if (S.decor.on.includes(id)) { S.decor.on = S.decor.on.filter(x => x !== id); save(); return renderAll(); }
    const gone = S.decor.on.filter(x => sameSpot(id, x)); // un seul tapis, un seul objet par emplacement
    if (gone.length && !d.rug) toast(`🔁 ${d.name} prend la place de : ${gone.map(x => DECOR[x].name).join(', ')}`);
    S.decor.on = S.decor.on.filter(x => !gone.includes(x));
    S.decor.on.push(id); save(); renderAll();
  }

  if (ds.claim) {
    const d = dayStats(), m = MISSION_POOL.find(x => x.id === ds.claim);
    if (d.claimed.includes(m.id)) return;
    const gain = m.reward * (eventOf(today()).missionMult || 1);
    addCoins(gain, `Mission : ${m.text}`); d.claimed.push(m.id);
    toast(`Mission accomplie ! +${gain} 🪙`); save(); renderAll();
  }
  if (ds.advent) openAdvent(+ds.advent);
  if ('questClaim' in ds) {
    const wk = mondayOf(today());
    if (S.quest?.week === wk && S.quest.claimed || questDone(questOf(wk), S.sessions, wk).includes(false)) return;
    S.quest = { week: wk, claimed: true }; S.questsDone++; S.boosts++;
    addCoins(CFG.questReward, 'Quête de la semaine');
    toast(`🗺️ Quête de la semaine réussie ! +${CFG.questReward} 🪙 et 1 accélérateur d'œuf ⚡`); save(); renderAll();
  }
  if (ds.del) {
    const s = S.subjects.find(x => x.id == ds.del);
    if (!confirm(`Supprimer « ${s.name} » ?`)) return;
    S.subjects = S.subjects.filter(x => x !== s); save(); renderAll();
  }
});

$('#subjectForm').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('#subjectName').value.trim(); if (!name) return;
  S.subjects.push({ id: Date.now(), name, color: $('#subjectColor').value, min: 0 });
  $('#subjectName').value = ''; save(); renderAll();
});

$('#examForm').addEventListener('submit', e => {
  e.preventDefault();
  const date = $('#examDate').value, hours = Math.round(+$('#examHours').value), sub = +$('#examSub').value;
  if (!sub) return toast('Ajoute d\'abord une matière (onglet Matières) 📚');
  const old = examEdit && S.exams.find(x => x.id === examEdit);
  if (!date || daysTo(date) < 1 && date !== old?.date) return toast('Choisis une date à partir de demain 📅');
  if (!(hours >= 1 && hours <= 200)) return toast('Objectif : entre 1 et 200 heures');
  const title = $('#examTitle').value.trim();
  if (old) { Object.assign(old, { sub, date, hours }); if (title) old.title = title; else delete old.title; } // from reste : la progression continue
  else S.exams.push({ id: Date.now(), sub, date, hours, from: today(), ...(title && { title }) });
  examReset(); save(); renderAll();
});
let examEdit = null; // examen en cours de modification dans #examForm
function examReset() { examEdit = null; $('#examTitle').value = ''; $('#examSave').textContent = 'Ajouter'; $('[data-exam-cancel]').hidden = true; }
// chambres préférées (Collection) : chambre, vue, saison, déco posée et places de la déco, remises d'un clic
const favOf = () => ({ room: S.room, view: S.view, season: S.season, on: [...S.decor.on], pos: structuredClone(S.decoPos) });
const favKey = p => JSON.stringify([p.room, p.view, p.season, [...p.on].sort(), Object.entries(p.pos).sort()]);
function useFav(p) {
  if (!p) return;
  if (S.rooms.includes(p.room)) S.room = p.room;
  if (S.views.includes(p.view)) S.view = p.view;
  S.season = p.season; S.decor.on = p.on.filter(id => S.decor.owned.includes(id)); S.decoPos = structuredClone(p.pos);
  tryRoom = tryView = tryDecor = null; save(); renderAll(); toast(`🏠 « ${p.name} » est installée`);
}
$('#favForm').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('#favName').value.trim() || `Chambre ${S.favRooms.length + 1}`, old = S.favRooms.find(p => p.name === name);
  if (!old && S.favRooms.length >= CFG.favMax) return toast(`Tu as déjà ${CFG.favMax} chambres enregistrées : supprimes-en une d'abord 🗑️`);
  if (old) Object.assign(old, favOf()); else S.favRooms.push({ id: Date.now(), name, ...favOf() });
  $('#favName').value = ''; save(); renderCompanions(); toast(`🏠 « ${name} » est ${old ? 'mise à jour' : 'enregistrée'}`);
});

// ---------- Visiter la chambre d'un ami (table shared_rooms et get_shared_room() de supabase.sql) ----------
// La copie partagée ne contient que la chambre et les compagnons (ni nom, ni stats, ni texte du joueur).
const SHARE_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 32 signes sans 0/O ni 1/I : un octet % 32 reste uniforme
const newShareCode = () => [...crypto.getRandomValues(new Uint8Array(8))].map(b => SHARE_ABC[b % 32]).join('');
const shareCodeOf = s => { const c = String(s ?? '').trim().toUpperCase().replace(/[\s-]/g, ''); return /^[A-HJ-NP-Z2-9]{8}$/.test(c) ? c : null; };
const roomSnap = () => ({ ...favOf(), sp: S.species, eq: { ...S.equip }, chroma: S.shiny.includes(S.species), partner: S.partner ? { ...S.partnerEquip } : null });
const cleanEq = e => Object.fromEntries(['tete', 'yeux', 'cou'].map(k => [k, e && typeof e === 'object' && Object.hasOwn(COSMETICS, e[k]) && COSMETICS[e[k]].slot === k ? e[k] : null]));
function cleanSnap(d) { // copie venue du serveur : entrée non fiable, comme une sauvegarde importée
  if (d && typeof d === 'object') d = { ...d, view: viewOf(d.view) };
  if (!d || typeof d !== 'object' || !Object.hasOwn(ROOMS, d.room) || !Object.hasOwn(VIEWS, d.view) || !SEASON_KEYS.includes(d.season)
    || !Array.isArray(d.on) || !(Object.hasOwn(SPECIES, d.sp) && SPECIES[d.sp].rarity)) return null;
  return { room: d.room, view: d.view, season: d.season, on: d.on.filter(id => Object.hasOwn(DECOR, id)), pos: cleanPos(d.pos),
    sp: d.sp, eq: cleanEq(d.eq), chroma: d.chroma === true, partner: d.partner && typeof d.partner === 'object' ? cleanEq(d.partner) : null };
}
function shareFail(e) { // table ou fonction pas encore créées sur le serveur (SQL non appliqué) : 404 / PGRST202 / PGRST205
  toast(e.status === 404 || /^PGRST20[25]$|^42P01$/.test(e.code) ? '⚠️ Le partage n\'est pas encore activé sur le serveur' : `⚠️ Partage impossible pour l'instant (${e.message})`);
}
async function shareRoom() { // partager ou mettre à jour : on garde le code déjà donné aux amis
  if (!auth) return toast('Connecte-toi (Réglages › Compte) pour partager ta chambre');
  try {
    await freshAuth();
    const [row] = await sb('/rest/v1/shared_rooms?select=code');
    for (let retry = !row; ; retry = false) { // nouveau code : un second essai si le premier est déjà pris
      const code = row?.code || newShareCode();
      try {
        await sb('/rest/v1/shared_rooms?on_conflict=owner', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
          body: JSON.stringify({ owner: auth.id, code, data: roomSnap(), updated_at: new Date().toISOString() }) });
        S.share = { code, by: auth.id }; save(); renderShare(); return toast(row ? '🏠 Chambre partagée mise à jour' : `🏠 Chambre partagée ! Code : ${code}`);
      } catch (e) { if (!retry || e.code !== '23505') throw e; } // code déjà pris (rarissime) : un autre, une fois
    }
  } catch (e) { shareFail(e); }
}
async function unshareRoom() {
  if (!auth || !confirm('Ne plus partager ta chambre ? Le code ne marchera plus.')) return;
  try {
    await freshAuth(); await sb(`/rest/v1/shared_rooms?owner=eq.${auth.id}`, { method: 'DELETE' });
    S.share = null; save(); renderShare(); toast('🔒 Ta chambre n\'est plus partagée');
  } catch (e) { shareFail(e); }
}
async function visitRoom(input) {
  const code = shareCodeOf(input);
  if (!code) return toast('Le code fait 8 lettres et chiffres (ex : K7QM2XPA)');
  try {
    const r = await sb('/rest/v1/rpc/get_shared_room', { method: 'POST', anon: true, body: JSON.stringify({ p_code: code }) });
    const room = cleanSnap(r?.data);
    if (!room) return toast('🔎 Aucune chambre avec ce code');
    showFriendRoom(room, r.at);
  } catch (e) { shareFail(e); }
}
function showFriendRoom(r, at) { // lecture seule : scène inerte, compagnons de l'ami (pas les tiens)
  const sc = $('#friendScene'), dlg = $('#friendDlg');
  sc.dataset.chambre = r.room; sc.dataset.saison = r.season; sc.classList.toggle('has-partner', !!r.partner);
  sc.querySelector('.room').innerHTML = roomHTML(null, r.eq, r.partner || {}, r.view, r.season, r.room, r.on, r.pos, r.sp, !!r.partner, r.chroma ? [r.sp] : []);
  const d = new Date(at);
  $('#friendWhen').textContent = isNaN(d) ? '' : `Mise à jour le ${d.toLocaleDateString('fr', { day: 'numeric', month: 'long', year: 'numeric' })}`;
  if (!dlg.open) dlg.showModal();
  sc.style.setProperty('--z', (sc.clientWidth / 900).toFixed(3)); // même chambre de 900 de large, réduite (comme l'aperçu de la boutique)
  VILLE.sync(); PXA.sync();
}
function renderShare() {
  const mine = auth && S.share?.by === auth.id ? S.share.code : null;
  $('#shareBox').innerHTML = !auth ? '<p class="hint">Connecte-toi (Réglages › Compte) pour partager ta chambre.</p>'
    : mine ? `<p>Code de ta chambre : <output class="share-code" id="shareCode">${mine}</output></p>
      <div class="row"><button class="btn primary" data-share-copy>📋 Copier</button><button class="btn" data-share>🔄 Mettre à jour</button><button class="btn" data-share-stop>Ne plus partager</button></div>
      <p class="hint">« Mettre à jour » envoie ta chambre telle qu'elle est maintenant ; le code ne change pas.</p>`
    : '<button class="btn primary" data-share>🔗 Partager ma chambre</button>';
}
async function copyShareCode(el = $('#shareCode')) {
  if (!el) return;
  try { await navigator.clipboard.writeText(el.textContent); toast('📋 Code copié'); }
  catch { getSelection().selectAllChildren(el); toast('Code sélectionné : fais Ctrl+C (ou appui long › Copier)'); } // presse-papiers refusé (file://…)
}
$('#visitForm').addEventListener('submit', e => { e.preventDefault(); visitRoom($('#visitCode').value); });

// ---------- Salle d'étude partagée (table study_presence et room_members() de supabase.sql) ----------
// Aucun texte libre (ni chat, ni pseudo) : seulement le compagnon et l'état du minuteur. Sondage toutes les CFG.roomBeat s
// (la CSP n'autorise que des requêtes vers Supabase, pas de websocket temps réel).
const ROOM_STATE = { work: '📖 révise', pause: '☕ pause', idle: '💤 absent' };
function roomState() { return studying() ? 'work' : onBreak() ? 'pause' : 'idle'; }
const cleanMembers = rows => (Array.isArray(rows) ? rows : []).flatMap(r => { // réponse du serveur : entrée non fiable
  const p = r?.pet;
  return p && typeof p === 'object' && Object.hasOwn(SPECIES, p.sp) && SPECIES[p.sp].rarity && Object.hasOwn(ROOM_STATE, r.state)
    ? [{ sp: p.sp, eq: cleanEq(p.eq), chroma: p.chroma === true, state: r.state, me: r.me === true }] : [];
}).slice(0, CFG.roomMax);
async function roomBeat(hello) { // ma présence (upsert de ma ligne), puis qui est là ; recommence tant que je suis dans la salle
  clearTimeout(roomT); roomT = null; roomSent = roomState();
  const code = S.studyRoom;
  if (!code || !auth || !cloudOn()) return renderRoom();
  if (document.hidden && !T.running && Date.now() - roomHidAt > CFG.roomIdle * 1000) return; // onglet oublié : en veille jusqu'au retour
  try {
    await freshAuth();
    await sb('/rest/v1/study_presence?on_conflict=owner', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({ owner: auth.id, room: code, pet: { sp: S.species, eq: { ...S.equip }, chroma: S.shiny.includes(S.species) }, state: roomSent }) });
    const rows = document.hidden ? null : await sb('/rest/v1/rpc/room_members', { method: 'POST', body: JSON.stringify({ p_room: code }) }); // caché : personne ne regarde
    if (S.studyRoom !== code) return; // quittée entre-temps
    if (rows) roomList = cleanMembers(rows);
    roomErr = ''; if (hello) toast(hello);
  } catch (e) {
    if (S.studyRoom !== code) return;
    if (e.status === 404 || /^PGRST20[25]$|^42P01$|^42883$/.test(e.code)) { // SQL pas encore appliqué : on arrête là (une seule fois)
      S.studyRoom = null; roomList = []; save(); toast('⚠️ La salle d\'étude n\'est pas encore activée sur le serveur'); return renderRoom();
    }
    if (e.status === 401 || /refresh token|JWT/i.test(e.message)) return cloudFail(e); // session expirée : déconnexion
    roomErr = 'connexion perdue, nouvel essai…';
  }
  if (!roomT) roomT = setTimeout(roomBeat, CFG.roomBeat * 1000);
  renderRoom();
}
function joinRoom(input, created) {
  if (!auth) return toast('Connecte-toi (Réglages › Compte) pour réviser avec tes amis');
  const code = shareCodeOf(input);
  if (!code) return toast('Le code fait 8 lettres et chiffres (ex : K7QM2XPA)');
  S.studyRoom = code; roomList = []; roomErr = ''; $('#roomCodeIn').value = ''; save();
  roomBeat(created ? `✨ Salle créée ! Donne le code ${code} à tes amis` : `👥 Tu es dans la salle ${code}`);
}
async function leaveRoom() {
  clearTimeout(roomT); roomT = null; S.studyRoom = null; roomList = []; roomErr = ''; save(); renderRoom(); toast('👋 Tu as quitté la salle d\'étude');
  if (auth) try { await freshAuth(); await sb(`/rest/v1/study_presence?owner=eq.${auth.id}`, { method: 'DELETE' }); } catch {} // sinon elle disparaît de la salle d'elle-même après 90 s
}
function renderRoom() { // carte de la Collection et bandeau sous la chambre (redessinés seulement si quelque chose change)
  const code = auth ? S.studyRoom : null, n = roomList.length, key = JSON.stringify([!!auth, code, roomList, roomErr]);
  if (key === roomKey) return; roomKey = key;
  $('#roomForm').hidden = !auth || !!code;
  $('#roomBox').innerHTML = !auth ? '<p class="hint">Connecte-toi (Réglages › Compte) pour réviser avec tes amis.</p>'
    : code ? `<p>Salle <output class="share-code" id="roomCode">${code}</output> · ${n} présent${n > 1 ? 's' : ''}</p>
      <div class="row"><button class="btn primary" data-room-copy>📋 Copier le code</button><button class="btn" data-room-leave>👋 Quitter</button></div>`
    : '<button class="btn primary" data-room-new>✨ Créer une salle</button>';
  const st = $('#roomStrip'); st.hidden = !code;
  st.innerHTML = !code ? '' : `<b>👥 Salle ${code} · ${n}</b>${roomErr ? ` <small>${roomErr}</small>` : ''}<ul>${roomList.map(m => {
    const what = `${SPECIES[m.sp].name}${m.me ? ' (toi)' : ''} : ${ROOM_STATE[m.state].split(' ')[1]}`;
    return `<li class="${m.me ? 'me' : ''}" data-st="${m.state}" title="${what}">${petSVG(m.sp, m.eq, m.chroma)}<i aria-hidden="true">${ROOM_STATE[m.state].split(' ')[0]}</i><span class="sr">${what}</span></li>`;
  }).join('')}</ul>`;
}
$('#roomForm').addEventListener('submit', e => { e.preventDefault(); joinRoom($('#roomCodeIn').value); });
addEventListener('visibilitychange', () => { // retour sur l'onglet : la salle reprend tout de suite (elle était peut-être en veille)
  if (document.hidden) roomHidAt = Date.now(); else if (S.studyRoom && auth) roomBeat();
});
{ const ok = { pet: { sp: 'chat', eq: { tete: 'inconnu', cou: 'bonnet' }, chroma: true }, state: 'work', me: 1 };
  const m = cleanMembers([ok, { ...ok, state: 'dort' }, { ...ok, pet: { sp: 'pingouine' } }, null, 'x', ...Array(9).fill({ ...ok, me: true })]);
  console.assert(m.length === CFG.roomMax && m[0].sp === 'chat' && m[0].chroma && m[0].me === false && m[0].eq.tete === null && m[7].me
    && cleanMembers(null).length === 0 && cleanMembers({}).length === 0, 'cleanMembers'); }
$('#todoForm').addEventListener('submit', e => {
  e.preventDefault();
  const text = $('#todoText').value.trim(); if (!text) return;
  S.todos.push({ id: Date.now(), text, done: false }); $('#todoText').value = ''; save(); renderTools();
});
$('#cardForm').addEventListener('submit', e => {
  e.preventDefault();
  const q = $('#cardQ').value.trim(), a = $('#cardA').value.trim();
  if (!q || !a && !clozeParts(q).gaps.length) return toast('✍️ Il faut une réponse, ou un trou {{c1::…}} dans la question');
  S.cards.push({ id: cardId(), sub: +$('#cardSub').value || null, q, a, box: 0 });
  $('#cardQ').value = $('#cardA').value = ''; $('#cardQ').focus(); save(); renderTools();
});
$('#cardEditForm').addEventListener('submit', e => {
  e.preventDefault();
  const q = $('#editQ').value.trim(), a = $('#editA').value.trim();
  if (!q || !a && !clozeParts(q).gaps.length) return toast('✍️ Il faut une réponse, ou un trou {{c1::…}} dans la question');
  Object.assign(S.cards.find(c => c.id === editId), { sub: +$('#editSub').value || null, q, a }); // la boîte et la date de révision ne changent pas
  $('#cardDlg').close(); save(); renderTools(); if (deck) renderDeck();
  $(`${deck ? '#deckBody' : '#cardList'} [data-card-edit="${editId}"]`)?.focus(); // le bouton vient d'être redessiné
});
let notesTimer;
$('#notesQuick').addEventListener('input', e => { S.notes = e.target.value; clearTimeout(notesTimer); notesTimer = setTimeout(save, 400); });
$('#deckDlg').addEventListener('close', () => { deck = null; renderTools(); }); // ✕, « M'arrêter là » ou Échap
$('#deckBody').addEventListener('submit', e => { // « Vérifier » ou Entrée en mode « taper la réponse » : verdict, puis la carte se retourne
  e.preventDefault();
  const c = S.cards.find(x => x.id === deck.ids[deck.i]), z = clozeParts(c.q), text = $('#deckTyped').value.trim();
  deck.typed = { id: c.id, text, v: answerMatch(text, z.gaps.length ? z.gaps.join(' ') : deck.back ? c.q : c.a) };
  deck.flip = false; renderDeck(); $('#deckBody .flipcard').click(); // même chemin que le clic sur la carte, pour l'animation
  $('#deckBody .flipcard').focus(); // pas sur un cœur : un 2e Entrée ne doit pas noter la carte à la place du joueur
});
$('#gameDlg').addEventListener('close', () => { if (game) { cancelAnimationFrame(game.raf); game = null; } }); // partie quittée avant la fin : rien n'est gagné
// mini-jeux : flèches ou A/Q-D (clavier), ou le compagnon suit le doigt / la souris sur le terrain ; Bulles : le viseur monte aussi (flèches, Z/W-S), Espace ou Entrée éclate ; Paires : les flèches passent d'une carte à l'autre
const GAME_KEYS = { arrowleft: -1, a: -1, q: -1, arrowright: 1, d: 1 }, GAME_VKEYS = { arrowup: -1, z: -1, w: -1, arrowdown: 1, s: 1 };
$('#gameDlg').addEventListener('keydown', e => {
  const k = e.key.toLowerCase(), d = GAME_KEYS[k], v = GAME_VKEYS[k], i = e.target.dataset.pair, m = { arrowleft: -1, arrowright: 1, arrowup: -4, arrowdown: 4 }[k];
  if (!game) return;
  if (game.kind === 'paires') { if (i && m) { e.preventDefault(); $(`#gameField [data-pair="${(+i + m + 12) % 12}"]`).focus(); } return; }
  if (game.kind === 'suite') { // 1 à 4 : une dalle ; flèches : d'une dalle à l'autre (carré 2 × 2), Entrée ou Espace l'appuie
    const j = e.target.dataset.suite, a = { arrowleft: -1, arrowright: 1, arrowup: -2, arrowdown: 2 }[k];
    if (k >= '1' && k <= '4' && k.length === 1) { e.preventDefault(); if (!e.repeat) suitePress(k - 1); }
    else if (j && a) { e.preventDefault(); $(`#gameField [data-suite="${(+j + a + 4) % 4}"]`).focus(); }
    return;
  }
  if (game.kind === 'labyrinthe') { if (d || v) { e.preventDefault(); mazeStep(d || 0, v || 0); } return; } // une case par appui (la répétition de la touche fait avancer)
  if (d) { e.preventDefault(); game.dir = d; game.to = null; }
  if (v && game.kind === 'bulles') { e.preventDefault(); game.vdir = v; }
  if ((k === ' ' || k === 'enter') && game.kind === 'bulles' && e.target.id === 'gameField') { e.preventDefault(); if (!e.repeat) popBubble(game.x, game.y); }
});
$('#gameDlg').addEventListener('keyup', e => { const k = e.key.toLowerCase(); if (game && GAME_KEYS[k] === game.dir) game.dir = 0; if (game && GAME_VKEYS[k] === game.vdir) game.vdir = 0; });
const gameAim = e => { if (!game || !(e.buttons || e.type === 'pointerdown')) return; const r = $('#gameField').getBoundingClientRect(); game.to = (e.clientX - r.left) / r.width * 100; };
$('#gameField').addEventListener('pointerdown', e => {
  if (game?.kind === 'bulles') { const r = $('#gameField').getBoundingClientRect(); game.x = (e.clientX - r.left) / r.width * 100; game.y = (e.clientY - r.top) / r.height * 100; return popBubble(game.x, game.y); }
  if (game?.kind === 'etoiles') { $('#gameField').setPointerCapture(e.pointerId); gameAim(e); } // pas pour Paires : la capture enverrait le clic au terrain, pas à la carte
  if (game?.kind === 'labyrinthe') { $('#gameField').setPointerCapture(e.pointerId); game.down = [e.clientX, e.clientY]; }
});
$('#gameField').addEventListener('pointerup', e => { // Labyrinthe : un glissé file dans sa direction, un tap avance d'une case vers le point touché
  const g = game; if (g?.kind !== 'labyrinthe' || !g.down) return;
  let dx = e.clientX - g.down[0], dy = e.clientY - g.down[1]; const run = Math.hypot(dx, dy) > 20; g.down = null;
  if (!run) { const r = $('#gameField .maze-pet').getBoundingClientRect(); dx = e.clientX - r.left - r.width / 2; dy = e.clientY - r.top - r.height / 2; }
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return; // tap sur le compagnon lui-même
  if (Math.abs(dx) > Math.abs(dy)) mazeStep(Math.sign(dx), 0, run); else mazeStep(0, Math.sign(dy), run);
});
$('#gameField').addEventListener('pointermove', gameAim);
$('#loginForm').addEventListener('submit', e => { e.preventDefault(); login($('#loginEmail').value.trim(), $('#loginPass').value, false); });
addEventListener('visibilitychange', () => { if (document.hidden && pushT) pushCloud(); tabAway(document.hidden); }); // envoie tout de suite ce qui attendait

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
console.assert([['commun', 5], ['peuCommun', 5], ['rare', 4], ['epique', 4], ['legendaire', 3], ['mythique', 3]].every(([r, n]) => perRarity(r) === n) && SPECIES.hibou.egg === false, 'compagnons par rareté');
console.assert(Object.keys(EGGS).every(r => RARITY[r]) && Object.values(STREAK_REWARDS).every(r => !r.pet || SPECIES[r.pet]), 'œufs et paliers de série');
console.assert([1, 2, 3, 6, 7, 29, 30, 400].map(flameTier).join('') === '00112233', 'paliers de la flamme de série');
console.assert(Object.keys(FONT3).length === 26 && FONT3.A.length === 5, 'police de l\'enseigne');
console.assert(CAFE_MENU.length * 4 === 96 && [...CAFE_MENU].every(c => c === ' ' || FONT3[c]), 'ardoise du Café : 96 pixels, lettres connues');
console.assert(COLL.length === 38 && new Set(COLL.filter(k => SPECIES[k].month).map(k => SPECIES[k].month)).size === 12 && COLL.every(k => !SPECIES[k].month || SPECIES[k].egg === false && SPECIES[k].price) && ACH.length >= 20 && new Set(ACH.map(a => a.id)).size === ACH.length, 'collection et succès');
console.assert(Object.values(EGGS).every(E => Math.abs(Object.values(E.odds).reduce((a, b) => a + b) - 1) < 1e-9), 'probabilités des œufs');
console.assert(clampPos(500) === 90 && clampPos(-500) === -90 && clampPos(12.345) === 12.3, 'clampPos');
console.assert(Object.values(EGGS).every(E => /^([a-zA-Z]{2}){3}$/.test(E.px) && [...E.px].every(ch => PXC[ch])) && SPR.coqHaut.join('').replace(/\./g, '').length + SPR.coqBas.join('').replace(/\./g, '').length < SPR.oeuf.join('').replace(/\./g, '').length, 'œufs en pixels');
console.assert(Object.values(DECOR).every(d => d.rug || SPR[d.icon]) && Object.values(SPR).every(r => r.join('').split('').every(ch => ch === '.' || PXC[ch])), 'dessins de la déco');
console.assert(JSON.stringify(parseCards('#separator:tab\n#html:true\n#tags column:3\nQ1\tR<br>1\ttag\n"a;b"\tc &amp; d\n')) === JSON.stringify([{ q: 'Q1', a: 'R\n1' }, { q: 'a;b', a: 'c & d' }])
  && JSON.stringify(parseCards('Question;Réponse\r\n"x ""y""";z\r\nseule\n')) === JSON.stringify([{ q: 'x "y"', a: 'z' }])
  && dateIn(0) === today() && dayNum(dateIn(15)) - dayNum(today()) === 15, 'import des fiches et dates');
console.assert(Object.keys(VIEW_PX).every(k => VIEWS[k]) && Object.keys(DECOR).every(a => Object.keys(DECOR).filter(b => sameSpot(a, b)).every(b => sameSpot(b, a))), 'vues en pixels et emplacements de la déco');
console.assert([-1, 0, 7, 100, 191].every(u => trainRelief(u, 192, 6, 3, 9, 8, .8) === trainRelief(u + 192 * 3, 192, 6, 3, 9, 8, .8)) && trainRelief(0, 288, 7, 5, 29, 5, .3) >= 29, 'relief du Train de nuit périodique, sans raccord');
console.assert(Object.keys(ROOM_PX).every(k => ROOMS[k]) && mixHex('#000000', '#FFFFFF', .5) === '#808080' && luma('#FFFFFF') > 254, 'chambres en pixel art et couleurs');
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
const viewOf = v => v === 'port' ? 'phare' : v; // l'ancienne vue « Port et phare » est remplacée par « Phare »
S.views = [...new Set(S.views.map(viewOf))]; S.view = viewOf(S.view); S.favRooms.forEach?.(p => { if (p) p.view = viewOf(p.view); });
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
