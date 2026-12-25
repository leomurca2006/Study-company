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
    room.querySelectorAll('.season-pick, .fx-level, .fx-souffle').forEach(e => e.remove());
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
  say('expe'); save(); renderAll(); fxExpeSoon({ sp: e.sp, back: true, coins: r.coins });
}

function renderCompanions() {
  $$('.scene:not(.friend-room)').forEach(s => s.classList.toggle('has-partner', S.partner));
  $('#scene').dataset.chambre = S.room; $('#scene').dataset.saison = S.season;
  $('#scene .room').innerHTML = roomHTML(); fxLevelPlace(); breathPlace();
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

let tryRoom = null, roomForme = '', tryView = null; // chambre et vue essayées dans la boutique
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
  chambres: () => { const L = Object.entries(ROOMS).filter(([, r]) => !roomForme || formeOf(r) === roomForme); pxRooms(L.map(([k]) => k)); return '<p class="hint">Clique sur une chambre pour l\'essayer dans l\'aperçu.</p>' +
    `<div class="modes" role="group" aria-label="Filtrer par forme">${Object.entries({ '': 'Toutes', ...FORMES }).map(([f, l]) => `<button data-forme="${f}" aria-pressed="${roomForme === f}" class="${roomForme === f ? 'active' : ''}">${l}</button>`).join('')}</div>` +
    '<div class="grid">' + L.map(([k, r]) =>
    card(`<button class="preview-btn ${tryRoom === k ? 'trying' : ''}" data-try-room="${k}" aria-label="Essayer : ${r.name}"><span class="room-swatch" data-chambre="${k}"><span class="wall"></span><span class="floor"></span></span></button>`,
      r.name, r.desc, useBtn(S.rooms.includes(k), S.room === k, `data-room="${k}"`, r.price))).join('') + '</div>'; },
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

