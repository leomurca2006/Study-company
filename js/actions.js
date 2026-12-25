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
  if (b.id === 'breathBtn') breathToggle();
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
    dayStats().cards++; deck.i++; deck.flip = false; save(); fxCard(ds.deckMark === 'ok'); renderMissions();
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
  if ('forme' in ds) { roomForme = ds.forme; renderShop(); }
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
    toast(`🧭 ${nameOf(ds.expe)} part en expédition : chaque minute de révision fait avancer son voyage`); save(); renderAll(); fxExpeSoon({ sp: ds.expe });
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
    fxPay(b, gain); toast(`Mission accomplie ! +${gain} 🪙`); save(); renderAll();
  }
  if (ds.advent) openAdvent(+ds.advent);
  if ('questClaim' in ds) {
    const wk = mondayOf(today());
    if (S.quest?.week === wk && S.quest.claimed || questDone(questOf(wk), S.sessions, wk).includes(false)) return;
    S.quest = { week: wk, claimed: true }; S.questsDone++; S.boosts++;
    addCoins(CFG.questReward, 'Quête de la semaine'); fxPay(b, CFG.questReward);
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

