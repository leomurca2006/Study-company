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
// Fiche notée : apprise, elle s'envole ; ratée, elle s'écarte et repasse sous le paquet. Une copie bouge (position fixe : la fenêtre ne défile pas), la suivante est déjà là
function fxCard(ok) {
  const old = $('#deckBody .flipcard'), r = old.getBoundingClientRect(), c = old.cloneNode(true);
  renderDeck();
  if (sansAnim()) return;
  const next = $('#deckBody .flipcard'), n = next?.getBoundingClientRect(), y = n ? n.top - r.top : 0;
  c.classList.add('fx-card', ok ? 'ok' : 'ko'); c.inert = true; c.removeAttribute('data-deck-flip');
  c.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
  $('#deckDlg').append(c);
  const dessous = { translate: `0 ${y + 12}px`, rotate: '0deg', scale: .92, zIndex: -1 };
  c.animate(ok ? [{ translate: '0 0', rotate: '0deg', opacity: 1, easing: 'cubic-bezier(.3, 0, .8, .5)' }, { translate: '0 -18px', rotate: '-2deg', opacity: 1, offset: .2 }, { opacity: 1, offset: .7 }, { translate: '70% -130%', rotate: '16deg', scale: .7, opacity: 0 }]
    : next ? [{ translate: '0 0', rotate: '0deg', scale: 1, zIndex: 2, easing: 'ease-out' }, { translate: `-58% ${y + 18}px`, rotate: '-7deg', scale: .96, zIndex: 2, offset: .45 }, { translate: `-58% ${y + 18}px`, rotate: '-7deg', scale: .96, zIndex: -1, offset: .46, easing: 'ease-in-out' }, dessous]
    : [{ translate: '0 0', opacity: 1 }, { translate: '0 40px', scale: .9, opacity: 0 }], { duration: ok ? 520 : 620, fill: 'both' }).onfinish = () => c.remove(); // dernière fiche ratée : plus de paquet, elle s'efface
  next?.firstElementChild.animate([{ scale: .92, translate: '0 12px' }, { scale: 1, translate: '0 0' }], { duration: 260, easing: 'ease-out' });
}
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

