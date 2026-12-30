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
  pxRoom(room); pxView(view);
  let on = Object.keys(DECOR).filter(id => decoOn.includes(id) && (!DECOR[id].season || DECOR[id].season === season));
  if (trying && !on.includes(trying)) on = [...on.filter(id => !(DECOR[trying].rug && DECOR[id].rug)), trying];
  const rug = on.map(id => DECOR[id].rug).find(Boolean);
  // le tapis est posé sur le sol, sous tout le reste ; les objets posés au sol (placés avec bottom:) sont plus près de nous
  // que les compagnons, donc dessinés devant eux : un compagnon ne cache jamais le nounours ou le bocal
  // chaque objet est dans un .dk de la taille de la pièce : le déplacer (S.decoPos, en % de la pièce) bouge tous ses dessins ensemble
  const floor = id => /bottom:/.test(DECOR[id].html), at = p => p ? ` style="translate:${p[0]}% ${p[1]}%"` : '',
    deco = list => list.map(id => DECOR[id].html ? `<div class="dk" data-dk="${id}"${at(pos[id])}>${DECOR[id].html}</div>` : '').join('');
  return `<div class="wall"></div><div class="floor"></div>${rug ? `<div class="rug" style="${rugBg(rug)}"></div>` : ''}
    <div class="window">${VIEWS[view].html?.() ?? `<div class="sky v-${view}">${pxa(view)}</div>`}<div class="rain"${VIEWS[view].rain ? ` style="--rain:${VIEWS[view].rain}"` : ''}></div><div class="frame"></div>${VIEWS[view].devant ? pxa(VIEWS[view].devant) : ''}</div>${SEASONS[season].base}${!season && ROOMS[room].html || ''}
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

