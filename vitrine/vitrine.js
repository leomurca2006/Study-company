// Vitrine de présentation : chargé APRÈS app.js (mêmes variables globales : S, SPECIES, DECOR, petSVG, pix, pxa, roomHTML…).
// 1. remplit la sauvegarde de démo : tout est débloqué, avec des révisions d'exemple ;
// 2. ajoute l'onglet « ✨ Vitrine », qui montre chaque compagnon, accessoire, déco, saison, chambre, vue et animation.
{
  const DEMO_V = 1; // à incrémenter pour reremplir les sauvegardes de démo déjà ouvertes
  const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const pick = a => a[Math.floor(Math.random() * a.length)];

  // ---------- 1. Sauvegarde de démo ----------
  function seed() {
    // un compagnon par rareté reste caché dans les 6 œufs prêts, pour montrer une vraie éclosion dans la Couveuse
    const hidden = RARITY_KEYS.map(r => COLL.filter(k => SPECIES[k].rarity === r && SPECIES[k].egg !== false).at(-1));
    const subjects = [['Maths', '#FF8FE6'], ['Histoire', '#4FE3FF'], ['Anglais', '#FFC46B'], ['SVT', '#4FE3B0']].map(([name, color], i) => ({ id: i + 1, name, color, min: 0 }));
    let n = 7; const rnd = () => (n = (n * 9301 + 49297) % 233280) / 233280; // toujours les mêmes révisions d'exemple
    const sessions = [];
    for (let d = new Date(new Date().getFullYear(), 0, 1); d <= new Date(); d.setDate(d.getDate() + 1)) {
      if (rnd() < 0.3) continue;
      for (let j = 0, m = 1 + Math.floor(rnd() * 3); j < m; j++) {
        const sec = (rnd() < 0.6 ? 25 : 50) * 60, sub = 1 + Math.floor(rnd() * 4);
        const end = new Date(d); end.setHours(8 + Math.floor(rnd() * 13), Math.floor(rnd() * 60));
        if (end > new Date()) continue;
        sessions.push({ at: +end, date: end.toLocaleDateString('sv'), sec, sub, goal: '', full: rnd() < 0.8, result: null, feel: null });
        subjects[sub - 1].min += sec / 60;
      }
    }
    Object.assign(S, {
      demo: DEMO_V, coins: 5000, boosts: 5, freezes: 3, hatched: 25, partner: true, species: 'pingouin',
      pets: COLL.filter(k => !hidden.includes(k)), shiny: [COLL[2], COLL[16]].filter(k => !hidden.includes(k)),
      eggs: Object.keys(EGGS).map(type => ({ type, min: EGGS[type].min })),
      owned: Object.keys(COSMETICS), equip: { tete: null, yeux: null, cou: 'amitie' },
      decor: { owned: Object.keys(DECOR), on: S.decor.on }, rooms: Object.keys(ROOMS), views: Object.keys(VIEWS),
      themes: Object.keys(THEMES), sounds: Object.keys(AMBIANCES), ach: ACH.map(a => a.id),
      streak: { cur: 32, best: 45, last: today() }, lastStudy: today(), lastStudyAt: Date.now(), decayed: 0,
      subjects, sessions, totalMin: Math.round(sessions.reduce((t, s) => t + s.sec, 0) / 60),
      todos: [{ id: 1, text: 'Relire le chapitre 4', done: true }, { id: 2, text: 'Exercices 12 à 18', done: false }, { id: 3, text: 'Fiche sur la guerre froide', done: false }],
      cards: [{ id: 1, sub: 3, q: 'to look forward to', a: 'avoir hâte de', box: 0 }, { id: 2, sub: 1, q: 'Dérivée de x²', a: '2x', box: 1 }, { id: 3, sub: 2, q: 'Chute du mur de Berlin', a: '9 novembre 1989', box: 0 }],
      exams: [{ id: 1, sub: 1, date: (() => { const x = new Date(); x.setDate(x.getDate() + 20); return x.toLocaleDateString('sv'); })(), hours: 15, from: today(), title: 'Partiel de maths' }],
    });
    S.subjects.forEach(s => (s.min = Math.round(s.min)));
    S.friend = Object.fromEntries(S.pets.map((k, i) => [k, 120 + (i * 137) % 760]));
    S.friend.pingouin = 1000; // niveau 10 : toutes les animations d'amitié
    save();
  }
  if (S.demo !== DEMO_V) { seed(); renderAll(); }
  $('#tuto')?.open && $('#tuto').close(); // sans stockage, le tutoriel s'ouvrirait à chaque visite

  // ---------- 2. L'onglet Vitrine ----------
  $('.tabs').insertAdjacentHTML('afterbegin', '<button data-tab="vitrine">✨ Vitrine</button>');
  $('main').insertAdjacentHTML('afterbegin', '<section id="vitrine" class="panel"></section>');

  let shinyAll = false; // « ✨ Chromatiques » : toute la collection dans ses couleurs rares
  const tag = (txt, color) => `<span class="vit-tag" style="--r:${color}">${txt}</span>`;
  const originOf = k => { const s = SPECIES[k]; return s.month ? `Évènement de ${MOIS[s.month - 1]}` : s.egg === false ? 'Cadeau de série' : `Dans l'œuf ${RARITY[s.rarity].name.toLowerCase()}`; };
  const thumbAnim = (id, px = 56) => { const a = PXANIM[id]; return pxa(id, Math.max(1, Math.floor(px / Math.max(a.w, a.h)))); };
  const room = (o = {}) => `<div class="scene fav-thumb has-partner" data-chambre="${o.room ?? S.room}" data-saison="${o.season ?? ''}" inert aria-hidden="true"><div class="room">${roomHTML(null, S.equip, S.partnerEquip, o.view ?? S.view, o.season ?? '', o.room ?? S.room, o.on ?? S.decor.on, S.decoPos)}</div></div>`;
  const nameOfAnim = id => DECOR[id]?.name || VIEWS[id]?.name || ({ poissons: 'Poissons du bocal', bulles: 'Bulles' })[id] || id.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase());

  const petCard = k => {
    const s = SPECIES[k], R = RARITY[s.rarity] || { name: 'Partenaire', color: '#E7CFF5' };
    return `<button class="coll vit-card" data-vit-pet style="--r:${R.color}" aria-label="${esc(s.dflt)}, ${s.name} : jouer une animation">
      <span class="pet">${petSVG(k)}</span><b>${esc(s.dflt)}</b><small>${s.name}</small>${tag(R.name, R.color)}<small>${k === 'pingouine' ? 'Se débloque en Collection' : originOf(k)}</small></button>`;
  };
  function petsHTMLAll() {
    const keep = S.shiny; if (shinyAll) S.shiny = COLL; // petSVG lit S.shiny au moment de l'appel
    const html = [...COLL, 'pingouine'].map(petCard).join('');
    S.shiny = keep; return html;
  }

  const SECTIONS = [
    ['v-pets', '🐾 Les 32 compagnons', () => `<p class="hint">31 à collectionner, plus Perle, la partenaire. Clique sur un compagnon pour une animation d'amitié.
        <button class="btn" data-vit-shiny aria-pressed="${shinyAll}">${shinyAll ? '🎨 Couleurs normales' : '✨ Voir en chromatique'}</button></p>
      <div class="grid vit-grid" id="vitPets">${petsHTMLAll()}</div>`],
    ['v-eggs', '🥚 Les éclosions', () => `<p class="hint">Un œuf par rareté. Clique pour voir l'éclosion d'un compagnon de cette rareté (ta collection ne change pas). De vrais œufs prêts attendent aussi dans la Couveuse (🐾 Collection).</p>
      <div class="grid vit-grid">${Object.entries(EGGS).map(([r, E]) => `<button class="coll vit-card" data-vit-egg="${r}" style="--r:${E.color}">${pix('oeuf', 4, E.px)}<b>${E.name}</b><small>${fmtMin(E.min)} de révision</small></button>`).join('')}</div>`],
    ['v-moods', '💗 Humeurs et animations', () => `<p class="hint">Le compagnon change selon le minuteur, et chaque niveau d'amitié débloque une animation.</p>
      <div class="grid vit-grid">${[['studying', '📖 Révise'], ['resting', '🧘 En pause'], ['happy', '🎉 Content'], ['sleeping', '💤 Dort'], ['sad', '🥺 Triste']].map(([st, label]) =>
        `<div class="coll vit-card"><span class="pet" data-state="${st}">${petSVG('pingouin')}</span><b>${label}</b></div>`).join('')}
      ${Object.entries(ANIMS).map(([a, label]) => `<button class="coll vit-card" data-vit-anim="${a}"><span class="pet">${petSVG('pingouin')}</span><b>${label}</b><small>Clique pour la jouer</small></button>`).join('')}</div>`],
    ['v-cos', '🎀 Les accessoires', () => `<p class="hint">Ils vont à tous les compagnons, qui partagent la même silhouette.</p>
      <div class="grid vit-grid">${Object.entries(COSMETICS).map(([id, c]) => `<div class="coll vit-card"><span class="pet">${petSVG('pingouin', { [c.slot]: id })}</span><b>${c.name}</b><small>${SLOTS[c.slot]}</small><small>${c.lock ? '🔒 ' + c.lock : c.price + ' 🪙'}</small></div>`).join('')}</div>`],
    ['v-decor', '🏠 Le décor', () => `<p class="hint">Clique pour le poser dans ta chambre ou l'enlever (un seul objet par emplacement).</p>
      <div class="grid vit-grid">${Object.entries(DECOR).filter(([, d]) => !d.season).map(([id, d]) => `<button class="coll vit-card" data-decor="${id}" aria-pressed="${S.decor.on.includes(id)}">
        ${d.rug ? `<span class="vit-rug" style="--c:${/^#/.test(d.rug) ? d.rug : '#FF8FE6'}"></span>` : PXANIM[id] ? thumbAnim(id) : d.icon ? thumb(d.icon) : ''}<b>${d.name}</b>${d.desc ? `<small>${d.desc}</small>` : ''}<small>${d.price ? d.price + ' 🪙' : 'Offert'}${PXANIM[id] ? ' · animé' : ''}</small></button>`).join('')}</div>`],
    ['v-seasons', '🍂 Les saisons', () => `<p class="hint">Chaque saison change les murs, le sol et ce qui tombe, avec ses décos. « Installer » la met dans ta chambre.</p>
      <div class="grid vit-rooms">${Object.entries(SEASONS).filter(([k]) => k).map(([k, se]) => {
        const items = Object.keys(DECOR).filter(id => DECOR[id].season === k);
        return `<div class="vit-room">${room({ season: k, on: [...S.decor.on, ...items] })}<b>${se.icon} ${se.name}</b><small>${items.map(id => DECOR[id].name).join(', ') || 'Murs et sol de saison'}</small><button class="btn" data-vit-season="${k}">Installer</button></div>`;
      }).join('')}</div>`],
    ['v-rooms', '🛏️ Les chambres', () => `<div class="grid vit-rooms">${Object.entries(ROOMS).map(([k, r]) => `<div class="vit-room">${room({ room: k })}<b>${r.name}</b><small>${r.desc} · ${r.price ? r.price + ' 🪙' : 'Offerte'}</small><button class="btn" data-vit-room="${k}">Installer</button></div>`).join('')}</div>`],
    ['v-views', '🪟 Les vues de fenêtre', () => `<div class="grid vit-rooms">${Object.entries(VIEWS).map(([k, v]) => `<div class="vit-room">${room({ view: k })}<b>${v.icon} ${v.name}</b><small>${v.desc} · ${v.price ? v.price + ' 🪙' : 'Offerte'}</small><button class="btn" data-vit-view="${k}">Installer</button></div>`).join('')}</div>`],
    ['v-anims', '✨ Tous les objets animés', () => `<p class="hint">Ils suivent le minuteur, la nuit, ta semaine ou tes pièces dans le jeu.</p>
      <div class="grid vit-grid">${Object.keys(PXANIM).map(id => `<div class="coll vit-card vit-anim">${thumbAnim(id, 96)}<b>${nameOfAnim(id)}</b></div>`).join('')}</div>`],
    ['v-more', '🎨 Thèmes et ambiances', () => `<div class="grid vit-grid">${Object.entries(THEMES).map(([k, t]) => `<button class="coll vit-card" data-theme="${k}"><span class="vit-rug" style="--c:${t.color}"></span><b>Thème ${t.name}</b><small>Clique pour l'appliquer</small></button>`).join('')}
      ${Object.values(AMBIANCES).map(a => `<div class="coll vit-card"><span class="vit-emo">${a.icon}</span><b>${a.name}</b><small>${a.desc}</small></div>`).join('')}</div>
      <p class="hint">Les sons se règlent dans 🧰 Outils, le mode nuit avec 🌙 en haut.</p>`],
  ];

  function renderVitrine() {
    $('#vitrine').innerHTML = `<div class="card vit-hero">
        <h2>✨ La vitrine de la Chambre d'Étude</h2>
        <p>Tout le jeu est débloqué pour le présenter : chaque compagnon, accessoire, déco, saison, chambre, vue et animation, sans attendre qu'un œuf éclose.</p>
        <div class="vit-go"><button class="btn primary" data-vit-tab="study">⏱️ Voir la chambre</button><button class="btn" data-vit-tab="penguin">🥚 6 œufs prêts à éclore</button><button class="btn" data-vit-tab="statsTab">📊 Stats de l'année</button><button class="btn" data-vit-break>☕ Lancer une pause (mini-jeu, fiches)</button><button class="btn" data-vit-reset>↺ Remettre la démo à zéro</button></div>
        <p class="hint">Les révisions, la série et les fiches de cette démo sont des exemples inventés.</p>
        <nav class="vit-toc">${SECTIONS.map(([id, title]) => `<a href="#${id}">${title}</a>`).join('')}</nav></div>
      ${SECTIONS.map(([id, title, html]) => `<div class="card" id="${id}"><h2>${title}</h2>${html()}</div>`).join('')}`;
    VILLE.sync(); PXA.sync();
  }

  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const ds = b.dataset, go = tab => $(`.tabs [data-tab="${tab}"]`).click();
    if ('vitPet' in ds || ds.vitAnim) {
      const p = b.querySelector('.pet'), a = ds.vitAnim || pick(Object.keys(ANIMS));
      p.classList.remove(...Object.keys(ANIMS).map(x => `anim-${x}`)); void p.offsetWidth; p.classList.add(`anim-${a}`);
      setTimeout(() => p.classList.remove(`anim-${a}`), 1300);
    }
    if ('vitShiny' in ds) { shinyAll = !shinyAll; renderVitrine(); $('#v-pets').scrollIntoView(); }
    if (ds.vitEgg) { const k = pick(COLL.filter(x => SPECIES[x].rarity === ds.vitEgg)); hatchScene(EGGS[ds.vitEgg], k, `${SPECIES[k].name} · aperçu de la vitrine, ta collection ne change pas`); }
    if (ds.vitSeason) { S.season = ds.vitSeason; S.decor.on = [...new Set([...S.decor.on, ...Object.keys(DECOR).filter(id => DECOR[id].season === ds.vitSeason)])]; save(); renderAll(); go('study'); }
    if (ds.vitRoom) { S.room = ds.vitRoom; S.season = ''; save(); renderAll(); go('study'); }
    if (ds.vitView) { S.view = ds.vitView; save(); renderAll(); go('study'); }
    if (ds.vitTab) go(ds.vitTab);
    if ('vitBreak' in ds) { store.set('jardin_notif', '1'); if (T.running) pause(); T.mode = 'pomodoro'; setPhase('short'); start(); breakIds = breakPick(S.cards, CFG.breakCards); go('study'); renderTimer(); } // pause de démo : 🎮 Jouer et 📇 Réviser apparaissent
    if ('vitReset' in ds) { seed(); renderAll(); renderVitrine(); toast('↺ Démo remise à zéro'); }
    if (ds.decor && b.closest('#vitrine')) setTimeout(() => $$('#vitrine [data-decor]').forEach(x => x.setAttribute('aria-pressed', S.decor.on.includes(x.dataset.decor))));
  });

  renderVitrine();
  $('.tabs [data-tab="vitrine"]').click();
}
