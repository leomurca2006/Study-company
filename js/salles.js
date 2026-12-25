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

