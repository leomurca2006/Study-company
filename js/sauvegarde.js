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

