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

