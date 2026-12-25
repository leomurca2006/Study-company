// Vues en une seule image de pixels (96 × 48, étirée à la taille de la fenêtre), dessinées par roomCSS : t(x, y) = couleur
const hash2 = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ h >>> 13, 1274126177); return (h ^ h >>> 16) >>> 0; }; // pseudo-hasard sans motif visible
const RUE_BAT = [[0, -1], [24, 4], [50, -1], [72, 7]], RUE_LAMP = [22, 47, 72]; // vue Rue animée : immeubles [début, corniche] (-1 = plus haut que la fenêtre), réverbères
const VIEW_PX = {
  basket: n => (x, y) => { // un gymnase : le parquet, deux paniers, les gradins et le tableau des scores
    const X = Math.abs(x + .5 - 48), c = x < 48 ? '#FF6FA8' : '#4FCBF0'; if (y > 35) { const Y = y - 36, w = 38 + Y * .9; if (Math.abs(X - w) < .8 && Y > 0 || Y === 1 && X < w || Math.abs(Math.hypot(X * .42, Y - 6) - 3.4) < .45 || X < .6 && Y > 1) return '#FFFFFF'; if (X > w) return n ? '#7A3F85' : '#C98CE0'; return (x + (Y >> 1) * 5) % 13 === 0 || Y % 2 === 0 && (x + Y) % 9 === 0 ? (n ? '#8A4F5E' : '#E0A46B') : n ? '#A8656B' : '#F2BC82'; }
    if (X > 41 && X < 43 && y > 11) return n ? '#C9BDEB' : '#8F82C4'; if (X > 37 && X < 39.6 && y > 7 && y < 20) return y === 8 || y === 19 ? c : '#FFFFFF'; if (y === 12 && X > 38 && X < 43) return n ? '#C9BDEB' : '#8F82C4';
    if (X < 11 && y > 1 && y < 11) return y === 2 || y === 10 || X > 10 ? (n ? '#FFC46B' : '#8F72C9') : X < 1 ? (y === 5 || y === 7 ? '#FFFFFF' : '#2D1A62') : y > 3 && y < 9 && X > 2.4 && X < 7.6 && !(y % 2 && X > 4 && X < 6) ? (x < 48 ? '#FF8FC4' : '#8FE3FF') : '#2D1A62';
    if (y > 14 && y < 34 && X < 36) { const r = Math.floor((y - 15) / 6), j = (y - 15) % 6; return j > 3 ? (j === 4 ? (n ? '#8F7FD0' : '#E3D9F7') : n ? '#4B3A95' : '#B5A3DB') : n ? '#2A1C62' : '#D3C6EE'; }
    if (y > 32) return n ? '#FF8FE6' : '#FFB5E0'; return y < 2 ? (n ? '#4B3A95' : '#C4B5EB') : x % 16 < 2 ? (n ? '#3A2A80' : '#D9CDF5') : n ? '#241858' : '#EFE8FC';
  },
  serrePapillons: n => (x, y) => { // une serre en verre pleine de fleurs, avec une petite fontaine au milieu
    const X = x + .5, a = Math.abs(X - 48), H = hash2(x, y); if (y > 42) return (Math.floor((x + (y > 44 ? 4 : 0)) / 8) + y) % 5 === 0 || y === 43 ? (n ? '#5B4A95' : '#CDBDE3') : n ? '#7A6BB5' : '#E8DEF5';
    if (a < 12 && y > 36) { const w = y < 38 ? 12 : 10.5 - (y - 38) * .6; if (a < w) return y === 37 ? '#FFFFFF' : y < 39 ? (n ? '#5FB0EB' : '#A6EBF7') : a + y > 47 ? (n ? '#8F82C8' : '#C9BDE8') : n ? '#B5AAE3' : '#EBE3F9'; } if (a < 1.6 && y > 27) return n ? '#B5AAE3' : '#EBE3F9'; if (a < 5 && y > 26 && y < 29) return y === 27 ? '#FFFFFF' : n ? '#8F82C8' : '#C9BDE8';
    const g = 33 + Math.sin(x * .5) * 2 - Math.max(0, a - 24) * .28; if (y > g && a > 11) { for (const [c, k, C] of [[6, 30, 0], [15, 37, 1], [25, 38, 2], [33, 40, 0], [63, 40, 1], [71, 37, 2], [81, 35, 0], [90, 29, 1], [9, 40, 2], [88, 39, 0]]) { const i = X - c, j = y + .5 - k, d = Math.hypot(i, j); if (d < 1) return '#FFE27A'; if (d < 3 && Math.cos(Math.atan2(j, i) * 5) > -.4) return ['#FF6FA8', '#B98CFF', '#FF934F'][C]; } return y < g + 1 ? (n ? '#5FD0A0' : '#D3F7A6') : H % 5 === 0 ? (n ? '#3F9F85' : '#A6E38A') : (x + y) % 7 === 0 ? (n ? '#1B5558' : '#5FB56F') : n ? '#2A746B' : '#7FCB7A'; }
    const D = Math.hypot((X - 48) / 47, (y - 40) / 38); if (D > 1) return n ? (H % 29 === 0 ? '#FFFFFF' : y < 12 ? '#160B38' : '#2A1460') : y < 12 ? '#A6E3FF' : '#D3F3FF'; if (D > .965) return n ? '#E3CDFF' : '#FFFFFF';
    const m = Math.atan2(40 - y, X - 48) / Math.PI * 9; if (Math.abs(m - Math.round(m)) < .045 + .5 / Math.hypot(X - 48, 40 - y) || Math.abs(D - .66) < .018) return n ? '#9F8AE0' : '#FFFFFF'; if ((x + y) % 23 < 2) return n ? '#4B3F9A' : '#F1FDFF'; return n ? (H % 43 === 0 ? '#FFFFFF' : D > .66 ? '#2F2478' : '#3A2D8A') : D > .66 ? '#BFEFFA' : '#D6F6F7';
  },
  skatepark: n => (x, y) => { // un skatepark : une grande rampe, un mur de graffitis et la ville derrière
    const X = Math.abs(x + .5 - 48), r = X < 10 ? 41 : X < 32 ? 19 + Math.sqrt(Math.max(0, 484 - (X - 10) ** 2)) : 19;
    if (y >= r) { if (y < r + 1.4) return n ? '#FF8FE6' : '#FFFFFF'; if (y < r + 3) return n ? '#C9A6FF' : '#E3D3F9'; if (X > 32 && y > 23 && x % 7 === 3) return n ? '#4B3596' : '#A896D9'; return (y + (x >> 3)) % 6 === 0 ? (n ? '#4B3596' : '#A896D9') : n ? '#6B52B5' : '#C2B3E8'; }
    if (X > 33 && y > 11 && y < 19 && (y === 12 || x % 5 === 0)) return n ? '#4FE3FF' : '#8F7FD0';
    if (y > 26 && X < 30) { const g = Math.floor((x - 18) / 10), i = (x - 18) % 10, j = y - 28, C = ['#FF6FA8', '#FFC93C', '#4FCBF0', '#7FD98A', '#B98CFF', '#FF934F'][g]; if (j >= 0 && j < 8 && g >= 0 && g < 6) { const o = [i > 1 && i < 8 && (j < 2 || j > 5 || i < 4), Math.abs(i - 4.5) + Math.abs(j - 3.5) < 4.6, Math.hypot(i - 4.5, j - 3.5) < 4 && Math.hypot(i - 4.5, j - 3.5) > 1.8, i > 1 && i < 8 && (i < 4 || i > 5 || j < 2), Math.abs(i - 4.5) < 1.2 || j < 2 && i > 0 && i < 9, j < 5 && Math.abs(Math.abs(i - 4.5) - 2) < 2 || j > 3 && Math.abs(i - 4.5) < 7.5 - j][g]; if (o) return i + j < 5 ? '#FFFFFF' : C; } return y === 27 ? (n ? '#C98AD9' : '#FFFFFF') : y % 4 === 3 || (x + (y >> 2) % 2 * 3) % 7 === 0 ? (n ? '#3A1F6B' : '#E3B5C9') : n ? '#4F2A85' : '#F2CDDB'; }
    const k = x >> 3, h = 12 + hash2(k, 4) % 9; if (y > h && x % 8 < 7) return (x % 8 === 2 || x % 8 === 5) && (y - h) % 4 === 2 && y > h + 1 ? (n ? (hash2(x, y) % 3 ? '#FFC46B' : '#4B2A85') : '#FFFFFF') : n ? (k % 2 ? '#2D1A62' : '#35206F') : k % 2 ? '#C9BDEB' : '#D9CEF2';
    return n ? (hash2(x, y) % 37 === 0 ? '#FFFFFF' : y < 9 ? '#241050' : y < 16 ? '#4B1A72' : '#7A2380') : y < 7 ? '#A6E3FF' : y < 14 ? '#D3F1FF' : '#FFE3F0';
  },
  boulangerie: n => (x, y) => { // une boulangerie : le four à bois, les étagères de pains et le comptoir vitré
    const X = x + .5; if (y > 43) return (x >> 2) % 2 === (y > 45 ? 1 : 0) ? (n ? '#C98F9A' : '#FFF3E0') : n ? '#8F4A6B' : '#E8A888';
    const a = Math.abs(X - 20), v = y < 24 ? Math.hypot(a, (y - 24) * .95) : a; if (v < 18 && y > 6) { if (a < 8 && y > 20 && y < 34 && (y > 27 || Math.hypot(a, y - 27.5) < 8)) return a > 6.6 || y < 28 && Math.hypot(a, y - 27.5) > 6.4 ? (n ? '#6B3452' : '#B5705A') : y > 31 ? '#FF934F' : n ? '#3F1636' : '#5B2A3A'; if (y > 38) return n ? '#7A3F5E' : '#C27F68'; if (y === 35 || y === 36) return n ? '#F2C4A6' : '#FFF3E0'; return y % 4 === 0 || (x + (y >> 2) % 2 * 3) % 6 === 0 ? (n ? '#8F4F68' : '#D9A08A') : n ? '#B56F7A' : '#F2C4A8'; } if (a < 5 && y < 9) return y % 4 === 0 ? (n ? '#8F4F68' : '#D9A08A') : n ? '#B56F7A' : '#F2C4A8';
    if (x > 45 && x < 93) { if (y > 32) { if (y < 35) return y === 33 ? '#FFFFFF' : n ? '#C98F6B' : '#E3B082'; if (y < 41 && x > 47 && x < 91) { const k = Math.floor((x - 49) / 7), i = (x - 49) % 7; if (x > 48 && k < 6 && i < 5 && y > 36) return y > 39 ? (n ? '#E8C9D9' : '#FFFFFF') : [['#8A4B3F', '#FF8FC4'], ['#F2B56B', '#FF4F6F'], ['#FFE3A6', '#FFFFFF'], ['#B5703F', '#7FD98A'], ['#F2B56B', '#8F6FE0'], ['#8A4B3F', '#FFF3E0']][k][y < 38 ? 1 : 0]; return n ? '#3F2A7A' : '#D9F3FA'; } return n ? '#8A5068' : '#D99A72'; }
      for (const Y of [12, 21]) { if (y === Y || y === Y + 1) return y === Y ? (n ? '#E3B08F' : '#EBC196') : n ? '#7A4562' : '#B5784F'; const j = Y - y, k = Math.floor((x - 48) / 7), i = (x - 48) % 7 - 3; if (x > 47 && k < 6 && j > 0 && j < 5) { if (Y > 20 ? k % 2 : k % 2 === 0) { if (Math.abs(i) < 3.4 - (j - 1) * .8) return (i + j) % 3 === 0 ? '#FFE3A6' : j === 1 ? '#C97F3F' : '#E8A55C'; } else if (Math.hypot(i, (j - 2) * 1.3) < 3) return Math.abs(i) < 1 && j === 2 ? '#A8602F' : j > 2 ? '#FFD08A' : '#E8A55C'; } }
    }
    if (y < 3) return n ? '#7A4562' : '#C98F62'; return x % 8 === 0 ? (n ? '#3A2168' : '#F9E3D3') : (x + y * 3) % 31 === 0 ? (n ? '#6B4A95' : '#F2D3C4') : n ? '#442A78' : '#FFF6EC';
  },
  jeuRetro: n => (x, y) => { // un vieux jeu de plateforme : collines, blocs flottants, cristaux et une tour d'arrivée
    const X = x + .5; if (y > 38) { if (x > 57 && x < 65) return y > 44 ? (n ? '#FF4FD8' : '#FF8FC4') : n ? '#110927' : '#5B4A9A'; if (y < 41) return y === 39 ? (n ? '#7FF0C4' : '#D3F7A6') : (x * 7 % 5 < 2) ? (n ? '#22645F' : '#5FB56F') : n ? '#3FA88A' : '#8FDB7C'; return (y - 41) % 4 === 3 || (x + (Math.floor((y - 41) / 4) % 2) * 4) % 8 === 0 ? (n ? '#2A1552' : '#A8624A') : (y - 41) % 4 === 0 ? (n ? '#8F4F9A' : '#F2B08A') : n ? '#6B3585' : '#D98A62'; }
    for (const [i, j, l] of [[14, 25, 4], [38, 20, 3], [68, 26, 3]]) if (x >= i && x < i + l * 5 && y >= j && y < j + 5) { const p = (x - i) % 5, q = y - j, m = Math.floor((x - i) / 5) % 2; return p === 4 || q === 4 ? (n ? '#4B1A72' : '#A8624A') : m ? (p === 2 && q !== 2 || p === 1 && q === 0 ? '#FFFFFF' : '#FFC93C') : p === 0 || q === 0 ? (n ? '#E89ACF' : '#FFD3B0') : n ? '#A8508F' : '#E8956B'; }
    if (x > 83 && y > 14) { if (y < 18) return x % 4 < 2 ? (n ? '#C9A6E8' : '#D9C9F5') : y > 16 ? (n ? '#C9A6E8' : '#D9C9F5') : n ? '#241050' : '#BFEFFF'; if (x > 87 && x < 93 && y > 30) return y === 31 && (x === 88 || x === 92) ? (n ? '#8F6FC4' : '#C4B0EB') : n ? '#FFC46B' : '#5B4A9A'; if (x > 88 && x < 92 && y > 20 && y < 25) return n ? '#FFC46B' : '#5B4A9A'; return y % 4 === 0 || (x + (y >> 2) % 2 * 3) % 6 === 0 ? (n ? '#6B4FA8' : '#B09ADB') : n ? '#8F6FC4' : '#D3C2F2'; }
    if (y > 32 && (x > 3 && x < 11 || x > 70 && x < 78)) { const i = x > 40 ? X - 74.5 : X - 7.5, a = Math.abs(i + (y > 35 ? 0 : 1)); if (a < (y - 31) * .8) return i < -1 ? '#D9F7FF' : i > 1 ? (n ? '#3F7FD0' : '#6FB5EB') : '#8FE3FF'; }
    const c1 = 30 - 11 * Math.max(0, Math.cos((x - 26) * .075)), c2 = 33 - 8 * Math.max(0, Math.cos((x - 66) * .09)); if (y > c2) return y < c2 + 1.4 ? (n ? '#5FBFA0' : '#E3F9B8') : (x + y * 2) % 13 === 0 ? (n ? '#3F9A85' : '#C4EFA0') : n ? '#2A746E' : '#A6E08F'; if (y > c1) return y < c1 + 1.4 ? (n ? '#4F86B5' : '#D3F5E3') : n ? '#2F5590' : '#B5E8CF';
    for (const [i, j] of [[12, 8], [56, 6], [80, 10]]) if (y >= j - 3 && y <= j && Math.abs(X - i) < [3, 5, 8, 8][y - j + 3]) return n ? '#7A5FC0' : '#FFFFFF';
    return n ? (hash2(x >> 1, y >> 1) % 41 === 0 ? '#FFFFFF' : y < 9 ? '#160B38' : y < 20 ? '#2A1460' : '#4B1F80') : y < 9 ? '#7FD6FF' : y < 20 ? '#A6E6FF' : '#CFF5FF';
  },
  discotheque: n => (x, y) => { // une piste de danse : un mur d'enceintes, la table du DJ et des dalles
    const X = x + .5; if (y > 33) return y === 34 ? (n ? '#FF8FE6' : '#FFFFFF') : n ? '#2A1460' : '#D9C4F5';
    if (x > 34 && x < 62 && y > 22 && y < 34) return y === 23 ? '#FFFFFF' : y < 26 ? (n ? '#C9A6FF' : '#E3CFFF') : Math.abs(X - 48) + Math.abs(y - 29.5) * 1.4 < 5 ? '#FFC93C' : n ? '#7A2F9A' : '#C98CF0';
    for (const c of [13, 83]) if (Math.abs(X - c) < 9 && y > 9 && y < 34) { const a = Math.hypot(X - c, y - 25), b = Math.hypot(X - c, y - 14.5); if (a < 6.4) return a < 2 ? '#FFFFFF' : a > 5.2 ? (n ? '#FF8FE6' : '#FF9FD9') : n ? '#4B2A95' : '#8F72C9'; if (b < 3.4) return b < 1.2 ? '#FFFFFF' : n ? '#4FE3FF' : '#6FCBEB'; return Math.abs(X - c) > 8 || y === 10 ? (n ? '#6B4FB5' : '#C4B0EB') : n ? '#180C3F' : '#6B52A8'; }
    if (y < 2) return n ? '#6B4FB5' : '#C4B0EB'; if (y === 2) return n ? '#110927' : '#A894D9';
    const z = Math.hypot(((x + 4) % 12) - 6, ((y + 2) % 12) - 6); return z < 2.4 ? (n ? '#4B2A85' : '#F9E3FF') : n ? '#2D1866' : '#EFDDFB';
  },
  bateauxPapier: n => (x, y) => { // un ruisseau entre deux berges fleuries, un petit pont et des roseaux
    const X = x + .5, h1 = 17 + Math.sin(x * .12) * 1.5, h2 = 42 + Math.sin(x * .16 + 1) * 1.5, H = hash2(x, y);
    const p = Math.abs(X - 72); if (p < 15) { const t = 13 + p * p * .035; if (y >= t && y < t + 3) return y < t + 1 ? (n ? '#FFB5C4' : '#FFFFFF') : n ? '#C93A6B' : '#F2607F'; if (y >= t - 5 && y < t && (x % 5 === 0 || y < t - 4)) return n ? '#E8508F' : '#FF8FA3'; if (y >= t + 3 && y < 22 && p > 11) return n ? '#7A5FB5' : '#C9BDEB'; }
    if (y > h2) { if (y < h2 + 1) return n ? '#3FA88A' : '#C4F0A6'; return H % 17 === 0 ? ['#FF8FC9', '#FFE27A', '#FFFFFF'][x % 3] : H % 5 === 0 ? (n ? '#2A8F7A' : '#A6E39A') : n ? '#1F6F68' : '#84D08A'; }
    if (y > h1 + 3) { const w = Math.sin(x * .2 + y * 1.3) + Math.sin(x * .07 - y * .8); return w > 1.55 ? (n ? '#8FC4F5' : '#FFFFFF') : y < h1 + 5 ? (n ? '#2F4FA0' : '#6FC9E8') : w < -1.2 ? (n ? '#2A4594' : '#74CFEB') : n ? '#335AB0' : '#8FDDF2'; }
    if (y > h1) return y > h1 + 2 ? (n ? '#5B3F6B' : '#C9A07A') : H % 6 === 0 ? (n ? '#3FA88A' : '#C4F0A6') : n ? '#22786C' : '#8FDB8C';
    for (const [c, r, k] of [[10, 6, 8], [22, 4.5, 11], [46, 6, 9], [90, 5, 10]]) { if (Math.hypot(X - c, y - k) < r) return X - c + y - k < -r * .4 ? (n ? '#C97FD0' : '#FFD9EE') : n ? '#8F4FA8' : '#FFB5DA'; if (Math.abs(X - c) < 1 && y > k) return n ? '#6B3F62' : '#A8694F'; }
    return n ? (H % 29 === 0 ? '#FFFFFF' : y < 6 ? '#110927' : y < 12 ? '#241050' : '#4B1A72') : y < 6 ? '#A6E6FF' : y < 12 ? '#C9F2FF' : '#EBFBFF';
  },
  cuisineSorciere: n => (x, y) => { // la cuisine d'une sorcière : une cheminée, des étagères de potions, un livre, des herbes
    const X = x + .5; if (y > 39) return y === 40 ? (n ? '#C98A7A' : '#E3B08A') : (x + (y > 43 ? 9 : 0)) % 18 === 0 || y === 44 ? (n ? '#4B2A4F' : '#A8694F') : n ? '#7A4A62' : '#C98F6B';
    const a = Math.abs(X - 34); if (a < 17 && y > 9) { if (y < 13) return y === 10 ? (n ? '#C98A7A' : '#F2D0B0') : n ? '#7A4A62' : '#C98F6B'; if (a < 13 && y > 17 + Math.max(0, a - 8) * .8) return y > 36 ? (x % 4 === 0 ? '#8A4B3F' : '#6B3428') : n ? '#160B31' : '#4B2F6B'; return (y % 5 === 0 || (x + (Math.floor(y / 5) % 2) * 4) % 8 === 0) ? (n ? '#3A2470' : '#B5A3D3') : n ? '#5B4596' : '#D3C4EA'; } if (a < 12 && y < 10) return (y % 5 === 0 || (x + (Math.floor(y / 5) % 2) * 4) % 8 === 0) ? (n ? '#3A2470' : '#B5A3D3') : n ? '#5B4596' : '#D3C4EA';
    if (x > 57 && x < 93) { for (const Y of [15, 27]) { if (y === Y || y === Y + 1) return y === Y ? (n ? '#C98A7A' : '#E3B08A') : n ? '#7A4A62' : '#A8694F'; const k = Math.floor((x - 59) / 6), m = (x - 59) % 6, j = Y - y; if (x > 58 && k < 6 && j > 0 && j < 9) { const c = [['#FF6FA8', '#7FE8A0', '#FFD04F', '#4FCBF0', '#B98CFF', '#FF934F'], ['#4FCBF0', '#FFD04F', '#FF6FA8', '#B98CFF', '#7FE8A0', '#FF8FC4']][Y > 20 ? 1 : 0][k], r = k % 2; if (j === 8 && m === 2) return '#C98F5F'; if (j > 5 && j < 8 && m === 2) return n ? '#C9D3FF' : '#FFFFFF'; if (j <= 5 && m < 5 && (r || j > 1 && j < 5 || m > 0 && m < 4)) return j === 5 ? (n ? '#C9D3FF' : '#FFFFFF') : m === 1 && j > 2 ? '#FFFFFF' : c; } } }
    if (x > 60 && x < 90 && y > 32 && y < 36) return y === 33 ? (n ? '#C98A7A' : '#E3B08A') : n ? '#7A4A62' : '#A8694F'; if ((x === 62 || x === 63 || x === 87 || x === 88) && y > 35) return n ? '#7A4A62' : '#A8694F'; if (x > 64 && x < 78 && y > 29 && y < 33) return y === 32 ? '#8F4FC0' : Math.abs(X - 71) < .8 ? '#C9BDEB' : (x + y) % 3 ? '#FFF8E6' : '#C9A6E8';
    if (y < 2) return n ? '#7A4A62' : '#A8694F'; if (x > 1 && x < 16) { const k = Math.floor((x - 2) / 5), m = (x - 2) % 5; if (y < 5 + k && m === 2) return '#D9B08A'; if (y >= 5 + k && y < 12 + k && Math.abs(m - 2) < 1 + (y - 5 - k) * .28) return ['#7FCB8A', '#C98CF0', '#FF9FB5'][k]; }
    return (x + y * 2) % 23 === 0 ? (n ? '#4B3596' : '#EBDDF9') : n ? '#2D1D66' : '#F6EDFC';
  },
  camionGlaces: n => (x, y) => { // un camion de glaces garé dans un parc
    const X = x + .5; if (x >= 42 && x < 82) { // le camion
      const a = X - 66; if (y >= 3 && y < 9 && Math.hypot(X - 62, y - 8) < 5) return Math.hypot(X - 60, y - 5) < 1.4 ? '#FFFFFF' : y < 6 ? '#FFB5DA' : '#FF7FBB'; if (y === 9 && X > 56 && X < 68) return '#E8A25F';
      if (y >= 10 && y < 36 && x < 76) { if (y < 12) return '#FFFFFF'; if (x > 47 && x < 70 && y > 14 && y < 18) return Math.floor((x - 48) / 3) % 2 ? '#FFFFFF' : '#FF6FA8'; if (x > 48 && x < 69 && y > 17 && y < 26) return n ? '#FFE3A6' : '#8F6FC4'; if (y === 26 && x > 46 && x < 71) return '#FFFFFF'; if (y > 28 && y < 31) return '#4FCBF0'; if (y > 32) return n ? '#C94F8F' : '#F28FBE'; return n ? '#E878B0' : '#FFC4DF'; }
      if (x >= 76 && y >= 18 && y < 36) return y < 26 && x > 77 && y > 19 ? (n ? '#FFE3A6' : '#C4F0FF') : y > 32 ? (n ? '#C94F8F' : '#F28FBE') : n ? '#E878B0' : '#FFC4DF'; }
    if (x === 82 && y > 27 && y < 32) return '#FFE27A'; for (const c of [51, 75]) { const d = Math.hypot(X - c, y - 36); if (d < 4) return d < 1.6 ? '#FFFFFF' : '#2D1A62'; }
    if (y > 38) return y === 39 ? (n ? '#B9AEE0' : '#FFFFFF') : n ? (hash2(x, y) % 17 ? '#4B3A85' : '#5E4C9A') : hash2(x, y) % 17 ? '#D9CDEB' : '#EBE3F7'; if (y > 32) return hash2(x, y) % 9 === 0 ? (n ? '#3FA88A' : '#C4F0A6') : n ? '#1F6F68' : '#8FDB8C';
    for (const [c, r, h] of [[8, 8, 18], [30, 6, 22], [90, 8, 17]]) { if (Math.hypot(X - c, y - h) < r) return X - c + y - h < -r * .4 ? (n ? '#3FA88A' : '#B5EFA0') : n ? '#22786C' : '#6FCB84'; if (Math.abs(X - c) < 1.4 && y > h) return n ? '#7A3F62' : '#A8694F'; }
    if (y > 28 + Math.sin(x * .15)) return n ? '#22786C' : '#A6E3A0'; return n ? (hash2(x, y) % 31 === 0 ? '#FFFFFF' : y < 10 ? '#110927' : y < 20 ? '#241050' : '#4B1A72') : y < 10 ? '#8FDFFF' : y < 20 ? '#B8EEFF' : '#E3F9FF';
  },
  salonToilettage: n => (x, y) => { // un salon de toilettage : une baignoire, un casque séchoir, une table et des miroirs ronds
    const X = x + .5; if (y > 40) return (Math.floor(x / 6) + Math.floor((y - 41) / 4)) % 2 ? (n ? '#4B3A95' : '#FFFFFF') : n ? '#8F3F95' : '#FFB5DA'; if (y === 40) return n ? '#B9AEE0' : '#FFFFFF';
    if (x > 5 && x < 34 && y > 27 && y < 39) { const k = Math.max(0, y - 34); if (x > 5 + k && x < 33 - k) return y === 28 ? '#FFFFFF' : x < 9 + k ? '#FFFFFF' : y > 35 ? (n ? '#8F82C8' : '#C9BDEB') : n ? '#C9BDEB' : '#F1EBFC'; } if (y === 39 && (x > 10 && x < 14 || x > 25 && x < 29)) return '#FFC46B'; if (x === 4 && y > 17 && y < 39 || y === 17 && x > 3 && x < 11) return '#FFC46B'; if (y === 18 && x > 8 && x < 13) return '#E8A23F';
    if (x > 64 && x < 92 && y > 30 && y < 33) return y === 31 ? '#FFFFFF' : n ? '#C94FA8' : '#FF8FC4'; if ((x === 67 || x === 89) && y > 32) return n ? '#8F82C8' : '#C9BDEB'; if (x > 41 && x < 55 && y > 32) return y < 35 ? '#4FCBF0' : Math.abs(X - 48) < 1.6 || y > 37 ? (n ? '#8F82C8' : '#C9BDEB') : n ? '#2A2066' : '#E3F5FC';
    for (const [c, r] of [[20, 7], [78, 7]]) { const d = Math.hypot(X - c, y - 11); if (d < r) return X - c + y - 11 > -3 && X - c + y - 11 < 0 ? '#FFFFFF' : n ? '#5F7FD6' : '#BFEFFF'; if (d < r + 1.4) return Math.floor(Math.atan2(y - 11, X - c) * 3) % 2 ? '#FFC46B' : '#FFF6D0'; }
    if (x > 35 && x < 61) { if (y === 12 || y === 13) return y === 12 ? '#FFFFFF' : n ? '#8F82C8' : '#C9BDEB'; const k = Math.floor((x - 37) / 4), m = (x - 37) % 4; if (x > 36 && k < 6 && y > 6 && y < 12 && m < 3) return y === 7 ? (m === 1 ? '#FFFFFF' : n ? '#3A2A80' : '#E3F5FC') : ['#FF8FC4', '#4FCBF0', '#FFD04F', '#B98CFF', '#7FD98A', '#FF934F'][k]; }
    return x % 8 === 0 || y % 8 === 0 ? (n ? '#4B3F9A' : '#FFFFFF') : y > 30 ? (n ? '#33287A' : '#C9EEF7') : n ? '#2A2066' : '#E3F5FC';
  },
  theatre: n => (x, y) => { // une scène de théâtre : cadre doré, décor de château peint, plancher, premiers rangs
    const X = x + .5; if (y < 2) return y ? '#FFC46B' : '#D98F35'; if (y < 6 + Math.abs(Math.sin(x * .262)) * 3) return y > 4.6 + Math.abs(Math.sin(x * .262)) * 3 ? '#FFC46B' : x % 6 < 2 ? (n ? '#A81F55' : '#E8506F') : n ? '#8A1548' : '#D13A5C';
    if (y > 41) return n ? '#1B0F45' : '#7A4A9A'; if (y > 38) return y === 39 ? '#FFC46B' : x % 8 === 4 ? '#FFF0B8' : n ? '#5B2A4F' : '#A8654A'; if (y > 31) return (x + (y - 32) * (x < 48 ? -1 : 1)) % 9 === 0 || y === 32 ? (n ? '#7A4566' : '#C98A5F') : n ? '#96587A' : '#E3AD7C';
    const T = (c, w, h, t) => { const a = Math.abs(X - c); return y >= h && a < w ? 1 : y < h && y > h - t && a < (y - h + t) * w / t + .6 ? 2 : 0; }; for (const q of [T(60, 3, 17, 5), T(74, 3, 17, 5), T(67, 4, 14, 5)]) if (q) return q > 1 ? (n ? '#C94FA8' : '#FF8FC4') : (y === 19 || y === 20) && Math.floor(X) % 7 === 4 ? '#FFD98A' : n ? '#6F5FC0' : '#C9BDF2'; if (y > 22 && X > 55 && X < 79) return Math.hypot(X - 67, y - 31) < 3.4 ? (n ? '#2D1A62' : '#8F7FD0') : y < 24 && x % 3 === 0 ? (n ? '#241A6B' : '#A6D9FF') : n ? '#6F5FC0' : '#C9BDF2';
    const col = 27 + Math.sin(x * .13) * 2.5; if (y > col) return n ? '#1F6F68' : '#8FDB8C'; if (Math.hypot(X - 26, y - 14) < 4.5 && Math.hypot(X - 28, y - 13) > 3.8) return '#FFE27A'; return (x * 7 + y * 13) % 67 === 0 ? '#FFFFFF' : y < 18 ? (n ? '#241A6B' : '#A6D9FF') : n ? '#3F2A8F' : '#C9E9FF';
  },
  courseEscargots: n => (x, y) => { // une piste d'herbe à quatre couloirs, une tribune et la ligne d'arrivée
    if (y < 5) return n ? (hash2(x, y) % 19 === 0 ? '#FFFFFF' : '#1B1048') : Math.abs(x - 20) < 6 && y > 1 && y < 4 ? '#FFFFFF' : '#A6E3FF'; if (y < 8) return y === 7 && Math.floor(x / 4) % 2 ? (n ? '#1B1048' : '#A6E3FF') : Math.floor(x / 4) % 2 ? '#FFFFFF' : n ? '#E8407F' : '#FF7FA8'; // le toit de la tribune
    if (y < 21) return y === 13 || y === 20 ? (n ? '#8F82C8' : '#FFFFFF') : x % 24 === 0 ? (n ? '#B9AEE0' : '#D9BDEE') : n ? '#3A2A80' : '#E3D3F7'; if (y < 25) return y === 21 ? (n ? '#3FA88A' : '#A6E89A') : hash2(x, y) % 13 === 0 ? '#FF8FC9' : n ? '#1F6F68' : '#5FBF7F';
    if (x > 83 && x < 88) return (x + y) % 2 ? '#FFFFFF' : '#2D1A62'; if (y > 45) return n ? '#1F6F68' : '#5FBF7F'; const v = (y - 25) % 5; if (!v) return n ? '#C9F2D0' : '#FFFFFF'; return hash2(x, y) % 11 === 0 ? (n ? '#3FA07F' : '#C4F0A6') : Math.floor((y - 25) / 5) % 2 ? (n ? '#27806F' : '#9FE08C') : n ? '#2D8C78' : '#AEE89A';
  },
  montagnesRusses: n => (x, y) => { // un grand huit au-dessus d'un parc : le rail, ses poteaux, une billetterie et des arbres
    const r = RAIL(x + .5); if (Math.abs(y - r) < .8) return n ? '#FF4FD8' : '#E8407F'; if (y > r && y < r + 3 && (y >= r + 1.8 || x % 4 === 0)) return n ? '#C9BDEB' : '#FF9CC4';
    const sol = 38 + Math.sin(x * .08) * 1.2; if (y > r + 2 && y < sol && x % 12 === 5) return n ? '#7A6FC9' : '#A99AD6';
    for (const [c, R, k] of [[8, 5, 0], [30, 4, 1], [88, 5, 0], [44, 3.4, 1]]) { if (Math.hypot(x + .5 - c, y - sol + R + 1) < R) return x + .5 - c + y - sol + R < -1 ? (n ? '#3FA88A' : '#A6E89A') : n ? '#1F6F68' : '#5FBF7F'; if (Math.abs(x + .5 - c) < 1 && y > sol - 3 && y < sol + 1) return n ? '#7A3F62' : '#A8694F'; }
    if (x > 63 && x < 77) { const a = Math.abs(x + .5 - 70); if (y > 28 && y < 33 && a < 7) return Math.floor(a / 2) % 2 ? '#FFFFFF' : '#FF5F7F'; if (y >= 33 && y < sol + 1 && a < 5.5) return y < 37 && a < 3 ? (n ? '#FFC46B' : '#5B3A8F') : n ? '#8F6FE0' : '#FFD98A'; }
    if (y > sol) { if (y > 43 && y < 46) return n ? '#8A82C4' : '#F1E3D3'; return hash2(x, y) % 9 === 0 ? (n ? '#2F9F7F' : '#C4F0A6') : n ? '#17605F' : '#8FDB8C'; }
    if (n) return Math.hypot(x - 80, y - 6) < 4 ? '#FFE9B8' : hash2(x, y) % 31 === 0 ? '#FFFFFF' : y < 10 ? '#110927' : y < 22 ? '#241050' : '#4B1A72'; return Math.hypot(x - 82, y - 6) < 4 ? '#FFE27A' : Math.abs(y - 8 - Math.sin(x * .4)) < 2 && (x > 38 && x < 52) ? '#FFFFFF' : y < 10 ? '#8FDFFF' : y < 22 ? '#B8EEFF' : '#E3F9FF';
  },
  mondeFourmis: n => (x, y) => { // une fourmilière en coupe : l'herbe, les galeries, cinq salles
    const X = x + .5, sol = 9 + Math.sin(x * .2) * .7; if (y < sol) { const h = hash2(x, 5) % 4; if (y > sol - 1 - h * .8 && x % 2) return n ? '#3FA88A' : '#6FCB7C'; for (const [c, k] of [[12, 0], [48, 1], [90, 2]]) { const d = Math.hypot(X - c, y - 4); if (d < 1) return '#FFD04F'; if (d < 2.6) return ['#FF8FC9', '#FFFFFF', '#B58FF5'][k]; if (Math.abs(X - c) < .6 && y > 4) return '#4FA56A'; } return n ? (hash2(x, y) % 17 === 0 ? '#FFFFFF' : '#1B1048') : y < 4 ? '#A6E9FF' : '#D3F5FF'; }
    if (y < sol + 2) return n ? '#22786C' : '#8FDB7F';
    let d = 9; for (const g of GALERIES) for (let i = 1; i < g.length; i++) { const [a, b] = g[i - 1], [c, e] = g[i], t = Math.max(0, Math.min(1, ((X - a) * (c - a) + (y - b) * (e - b)) / ((c - a) ** 2 + (e - b) ** 2))); d = Math.min(d, Math.hypot(X - a - t * (c - a), y - b - t * (e - b))); }
    for (const [a, b, rx, ry] of SALLES) { const e = Math.hypot((X - a) / rx, (y - b) / ry); d = Math.min(d, e < 1 ? 0 : 1.9 + (e - 1) * Math.min(rx, ry)); }
    if (d < 1.9) return n ? '#FFC98F' : '#FFE9C9'; if (d < 2.9) return n ? '#7A3F5E' : '#B0704F';
    const c = y < 20 + Math.sin(x * .15) * 1.5 ? 0 : y < 33 + Math.sin(x * .1 + 2) * 1.5 ? 1 : 2, h = hash2(x >> 1, y >> 1) % 23; return h === 0 ? (n ? '#8F7FB5' : '#D9CFC9') : h < 3 ? (n ? ['#5B2A55', '#4B224F', '#35184A'] : ['#C98A62', '#B0734F', '#925A45'])[c] : (n ? ['#6B3560', '#552A58', '#3F1F52'] : ['#D99E73', '#C0835C', '#A3694F'])[c];
  },
  pizzeria: n => (x, y) => { // un four en briques, des étagères, un comptoir en marbre
    if (y > 36) return y === 37 ? '#FFFFFF' : y === 38 ? (n ? '#A99AD6' : '#D9CFEA') : ((x >> 2) + ((y - 39) >> 2)) & 1 ? (n ? '#A8325F' : '#FF7F8F') : n ? '#D3BFE8' : '#FFFFFF';
    const a = x + .5 - 19, d = Math.hypot(a, (y - 27) * 1.05), P = n ? ['#A8506B', '#8F4060', '#6B2F52'] : ['#F0A080', '#E08A6B', '#C06F58'];
    if (y < 37 && d < 18.5 && y < 28 || Math.abs(a) < 18.5 && y >= 28) { const o = Math.hypot(a, (y - 29)); if (o < 9.5 && y < 34) return o > 8 ? (n ? '#D9A08A' : '#FFD3B0') : y > 31 ? '#7A3F3A' : '#3A1630'; if (y === 34 && Math.abs(a) < 11) return n ? '#D9BDEE' : '#F1E6F5'; const r = y >> 2; return y % 4 === 0 || (x + (r % 2) * 4) % 8 === 0 ? P[2] : hash2(x >> 3, r) % 3 ? P[0] : P[1]; } // le four
    if (Math.abs(a) < 4 && y < 10) return y % 3 === 0 ? P[2] : P[1];
    for (const q of [12, 23]) { if (x > 63 && x < 94 && (y === q || y === q + 1)) return y === q ? (n ? '#D99A7A' : '#D9A06B') : n ? '#7A4562' : '#A8704F'; if (x > 64 && x < 93 && y < q && y > q - 8) { const k = (x - 65) / 7 | 0, X = (x - 65) % 7, b = q - y, t = (k + (q > 15 ? 2 : 0)) % 4; if (X < 5) { if (t === 0 && b < 7 && (b < 5 || X > 0 && X < 4 && b < 6 || X === 2)) return b === 3 ? '#FFFFFF' : '#5FB56B'; if (t === 1 && b < 5) return b === 4 ? '#D9CFEA' : b === 2 ? '#FFFFFF' : '#FF5F6F'; if (t === 2 && b < 6 && Math.abs(X - 2) < 3.4 - Math.abs(b - 2.5)) return '#FFD98A'; if (t === 3 && b < 5) return b > 2 ? '#6FD98A' : '#E08A5F'; } } } // huiles, tomates, fromages, basilic
    if (y < 3) return (x >> 3) % 3 === 0 ? '#4FB56B' : (x >> 3) % 3 === 1 ? '#FFFFFF' : '#FF5F6F'; return (x + y * 2) % 14 === 0 && y % 3 === 0 ? (n ? '#6B3A72' : '#FFDDBF') : n ? '#4B2358' : '#FFF1DC';
  },
  carnaval: n => (x, y) => { // une rue en fête : façades colorées, fanions, pavés
    if (y > 34) { if (y < 37) return y === 35 ? (n ? '#C9BDEB' : '#FFFFFF') : n ? '#6F62A8' : '#D9CFEA'; return (y % 4 === 0 || (x + (y >> 2) % 2 * 4) % 8 === 0) ? (n ? '#2D2060' : '#B5A3D6') : n ? '#3F2F7A' : '#CBBCE6'; }
    const k = x / 16 | 0, X = x % 16, T = [9, 5, 11, 7, 4, 10][k], C = (n ? ['#A8427F', '#3F5FB0', '#B5704F', '#6B45B0', '#2F8F8A', '#B0405F'] : ['#FF9CC4', '#8FC9F5', '#FFD08A', '#C7A6F5', '#8FE0C4', '#FF9C94'])[k];
    if (y >= T + 5) { if (X === 0) return n ? '#1B0E3D' : '#FFFFFF'; if (y > 25 && X > 5 && X < 11) return y === 26 ? '#FFFFFF' : X === 9 && y === 31 ? '#FFD04F' : n ? '#4B1A72' : '#8F6FC9'; for (const c of [T + 8, T + 16]) if (y >= c && y < c + 5 && c < 22) for (const q of [3, 10]) if (X >= q && X < q + 4) return y === c + 4 ? '#FFFFFF' : n ? ((k + q + c) % 3 ? '#FFC46B' : '#35206F') : '#F1FBFF'; if (y === T + 5) return '#FFFFFF'; return C; }
    const m = Math.abs(X - 8); if (k % 2 ? y > T + 4 - (8 - m) * .75 : y > T + 2 || y === T + 1 && X % 4 < 2) return n ? '#4B2A72' : ['#E0709F', '#6F9FE0', '#E09A5F', '#9A78DB', '#5FBFA0', '#E0706B'][k];
    if (n) return hash2(x, y) % 27 === 0 ? '#FFFFFF' : y < 7 ? '#110927' : '#35206F'; return y < 6 ? '#A6E3FF' : '#D3F1FF';
  },
  feuArtifice: n => (x, y) => { // une ville au bord d'un fleuve et sa grande horloge, prête pour le feu d'artifice
    const ciel = Y => n ? (Y < 10 ? '#110927' : Y < 20 ? '#201246' : Y < 29 ? '#35206F' : '#5B2380') : Y < 10 ? '#8F7FE0' : Y < 20 ? '#C79AE8' : Y < 29 ? '#FFB0CF' : '#FFD3B0';
    const ville = (X, Y) => { const t = Math.abs(X + .5 - 28); if (Y < 9 && Y > 1 && t < (Y - 1) * .75) return n ? '#7A2F86' : '#5B3FA8'; if (Y >= 9 && t < 5.5) { const d = Math.hypot(t, Y + .5 - 15); return d < 4.4 ? (d > 3.4 ? '#FFC46B' : '#FFF7E0') : Y > 22 && t < 3 && Y % 4 < 2 ? '#FFD98A' : t > 4.5 ? (n ? '#5B3F9A' : '#A98BE0') : n ? '#4B2F86' : '#8F6FD0'; }
      const k = Math.floor(X / 7), h = [13, 21, 10, 8, 9, 17, 23, 12, 19, 10, 15, 24, 11, 18][k], T = 36 - h; if (Y < T) return ''; if (Y === T) return n ? '#7A5FD0' : '#C9A6EC'; const l = X % 7 > 0 && X % 7 < 6 && X % 2 && (Y - T) % 3 === 2 && hash2(X, Y) % 5 > 1; return l ? (n ? (hash2(Y, X) % 4 ? '#FFC46B' : '#4FE3FF') : '#FFF0B8') : k % 2 ? (n ? '#2D1A62' : '#8A6FD0') : n ? '#35206F' : '#9C7FDB'; };
    if (y < 36) return ville(x, y) || (n && hash2(x, y) % 37 === 0 ? '#FFFFFF' : ciel(y)); if (y < 38) return y === 36 ? (x % 8 === 0 ? '#FFC46B' : n ? '#8E7FD0' : '#FFFFFF') : n ? '#241050' : '#6F55B5'; // le quai
    const r = ville((x + Math.round(Math.sin(y * 1.7) * 1.4) + 96) % 96, Math.round(35 - (y - 38) * 2.4)), e = y % 2 === 0 && (x + hash2(y, 3) % 40) % 21 < 4; return e ? (n ? '#6F5FD0' : '#FFE3D3') : r ? (n ? '#2A2070' : '#8F78D9') : n ? '#241C62' : '#C2A0EA';
  },
  bowling: n => (x, y) => { // trois pistes cirées, un fronton au néon
    if (y < 11) { if (y === 10) return '#FF4FD8'; if (y === 0) return '#4FE3FF'; const e = (cx, r) => { const A = Math.atan2(y - 5, x + .5 - cx), d = Math.hypot(x + .5 - cx, y - 5); return d < r * (.62 + .38 * Math.cos(A * 5 + 1.57)); }; if (e(26.5, 4.6) || e(69.5, 4.6)) return '#FFD04F'; if (Math.hypot(x + .5 - 48, y - 5) < 3.8) return Math.hypot(x + .5 - 49.5, y - 4) < 1 ? '#FFFFFF' : '#4FCBF0'; return (x + y) % 8 < 1 ? (n ? '#4B2F92' : '#A98BE8') : n ? '#35206F' : '#8F6FE0'; }
    if (y < 21) { for (const c of [26.5, 48, 69.5]) if (Math.abs(x + .5 - c) < 10) return y < 12 ? '#110927' : n ? '#1B0E3D' : '#3A2868'; return x % 6 === 0 ? (n ? '#3F2F8A' : '#D3BFF2') : n ? '#2D2068' : '#E7DAFA'; }
    const s = .5 + (y - 20) / 56, X = (x + .5 - 48) / s, k = Math.round(X / 43), L = X - k * 43; if (Math.abs(k) > 1) return y < 23 ? (n ? '#4B3F9A' : '#FFFFFF') : ((x >> 2) + (y >> 2)) % 2 ? (n ? '#2D2068' : '#CDB5F0') : n ? '#35267A' : '#DCC9F7';
    if (Math.abs(L) > 19.5) return Math.abs(L) > 21 ? (n ? '#8E7FD0' : '#FFFFFF') : n ? '#1B0E3D' : '#7A62B5'; if (y === 35 && Math.abs(Math.round(L / 6) * 6 - L) < 1.4) return '#FF4F8F'; if (y === 44) return '#8A3F4A'; return Math.floor((L + 60) / 4) % 2 ? (n ? '#B5738A' : '#F5C99A') : n ? '#A3657F' : '#EDBB88';
  },
  laverie: n => (x, y) => { // une laverie : quatre machines, une étagère de lessives, un carrelage à damier
    if (y > 42) return (((x + (y - 43) * 2) >> 3) + ((y - 43) / 3 | 0)) & 1 ? (n ? '#7A2F72' : '#FFB8D4') : n ? '#35206F' : '#FFFFFF';
    for (let k = 0; k < 4; k++) { const X = x - 3 - k * 23, c = [['#FF8FBE', '#E8609C', '#FFC4DE'], ['#6FC9F0', '#3F9FD0', '#B8E8FC'], ['#FFC46B', '#E8983F', '#FFE3AE'], ['#A98BE8', '#7F5FC9', '#D6C4FA']][k]; if (X >= 0 && X < 20 && y > 16) { const d = Math.hypot(X - 9.5, y - 31.5); if (y === 17 || X === 0) return c[2]; if (X === 19 || y === 42) return c[1]; if (y === 22) return c[1]; if (y > 18 && y < 21) return X < 8 && X > 2 ? '#2D1A62' : X > 11 && X < 14 ? '#FFFFFF' : X > 15 && X < 18 ? '#FF4F8F' : c[0]; if (d < 7) return n ? '#2D3A8F' : '#BFEFFF'; if (d < 8.4) return X + y < 41 ? '#FFFFFF' : '#C9C3DD'; return c[0]; } }
    if (y === 12 || y === 13) return y === 12 ? (n ? '#C98A7A' : '#E8B58A') : n ? '#8A4B5E' : '#B5735B';
    if (y > 4 && y < 12) { for (const [c, w, h, k] of [[8, 3, 6, 0], [16, 2.4, 5, 1], [24, 3.2, 4, 2], [64, 3, 6, 3], [72, 3, 5, 0], [81, 2.4, 6, 2], [88, 2.6, 4, 1]]) { const a = Math.abs(x + .5 - c), b = 12 - y; if (a < w && b <= h) return b === h ? '#FFFFFF' : b === 2 || b === 3 ? '#FFFFFF' : ['#FF6FA8', '#4FCBF0', '#FFC93C', '#7FD98A'][k]; } }
    if (y > 1 && y < 11 && x > 32 && x < 58) return y === 2 || y === 10 || x === 33 || x === 57 ? '#FF4FD8' : ENSEIGNE[y - 4]?.[x - 36] === 'x' ? (n ? '#4FE3FF' : '#8F4FD0') : n ? '#1B0E3D' : '#FFF3FB'; // l'enseigne
    return x % 8 === 0 || y % 8 === 0 ? (n ? '#3F2F7F' : '#FFFFFF') : n ? '#2D2068' : '#E3F3FA';
  },
  musee: n => (x, y) => { // une salle de musée : trois tableaux, un socle, un parquet ciré
    if (y > 39) return y === 40 ? (n ? '#C98A7A' : '#F5CFA0') : (x + (y >> 1) * 11) % 22 === 0 ? (n ? '#4B2350' : '#B5734F') : n ? '#75405A' : '#D9996B';
    if (x > 63 && x < 92 && y > 34) return y === 35 ? '#FFFFFF' : x > 73 && x < 82 && y > 36 && y < 39 ? '#FFC93C' : n ? '#8E7FD0' : '#D9CFEA'; // le socle
    const cadre = (x0, y0, w, h, f) => { const X = x - x0, Y = y - y0; if (X < 0 || Y < 0 || X >= w || Y >= h) return ''; return X < 2 || Y < 2 || X >= w - 2 || Y >= h - 2 ? (X === 0 || Y === 0 ? '#FFF0B8' : X === w - 1 || Y === h - 1 ? '#D9883A' : '#FFC93C') : f(X - 2, Y - 2); };
    const p = cadre(5, 6, 16, 20, (X, Y) => { const a = Math.abs(X - 5.5), d = Math.hypot(a, Y - 7); if (a > 1.6 && a < 4.6 && Y > 1 && Y < 5 && a - 1.6 < Y) return '#8F6FC9'; return d < 4.4 ? '#A98BE0' : Y > 11 && a < 5.5 ? '#C9406F' : Y > 8 ? '#5FA882' : '#8FC9D9'; }) // un portrait de chat
      || cadre(26, 9, 18, 14, (X, Y) => { const d = Math.hypot(X - 10, Y - 3); if (d < 2) return '#FFE27A'; if (Y > 7) return X % 3 ? '#2F5F9A' : '#3F7FC0'; return Math.sin(X * .9 + Y * 1.1 + Math.sin(Y)) > .3 ? '#6F9FF0' : '#35409F'; }) // une nuit étoilée
      || cadre(51, 5, 13, 15, (X, Y) => X === 3 || Y === 4 || Y === 8 || X === 6 && Y > 4 ? '#2D1A62' : X < 3 && Y < 4 ? '#FF5F6F' : X > 6 && Y > 8 ? '#4F9FF0' : X > 3 && Y > 4 && Y < 8 ? '#FFD04F' : '#FFFFFF'); // un tableau à carrés
    if (p) return p; if (y > 32) return y === 33 ? (n ? '#FFC46B' : '#FFFFFF') : x % 12 === 0 ? (n ? '#2D1652' : '#C9B0E3') : n ? '#4B2A7A' : '#DCC9F2'; if (y < 2) return n ? '#FFC46B' : '#FFFFFF'; return (x + y * 3) % 16 === 0 && y % 4 === 0 ? (n ? '#6B3A8E' : '#FFD9EA') : n ? '#3F1F6B' : '#FFEDF5';
  },
  soucoupe: n => (x, y) => { // un pré vallonné, une grange, une clôture et un cercle dans les blés
    const c = 31 + Math.sin(x * .07 + 1) * 2.4, l = 27 + Math.sin(x * .1 + 3) * 2.6;
    if (x > 69 && x < 84 && y > 19 && y < 32) { const a = Math.abs(x + .5 - 76.5); if (y < 24) return a < (y - 18) * 1.3 + .6 ? (a > (y - 18) * 1.3 - .8 ? '#FFFFFF' : n ? '#5B2A5E' : '#8A4B5E') : n ? (y > l ? '#1F5F6F' : '#4B1A72') : y > l ? '#A6E09A' : '#FFE3F0'; if (a < 6.4) return a < 2.4 && y > 26 ? (Math.abs(a - (y - 27) * .5) < .6 ? '#FFFFFF' : n ? '#FFC46B' : '#7A2F4F') : n ? '#A8325F' : '#F0607F'; } // la grange
    if (y > c) { const r = Math.hypot((x - 30) / 2.6, y - 42); if (r < 5) return Math.floor(r) % 2 ? (n ? '#8E9F5F' : '#FFE79A') : n ? '#3F6F62' : '#C9C46A'; if (y < c + 1.4) return n ? '#3FA88A' : '#C4F0A6'; return hash2(x, y) % 11 === 0 ? (n ? '#2F9F7F' : '#B5EBA0') : y > 40 ? (n ? '#154A5A' : '#6FCB7F') : n ? '#1A5F62' : '#86D98C'; }
    if (y > l) return n ? '#1F5F6F' : '#A6E09A'; if (n) return Math.hypot(x - 12, y - 8) < 4 ? (Math.hypot(x - 14, y - 7) < 3.4 ? '#241050' : '#FFE9B8') : hash2(x, y) % 31 === 0 ? '#FFFFFF' : y < 9 ? '#110927' : y < 18 ? '#241050' : '#4B1A72';
    return Math.hypot(x - 12, y - 8) < 4 ? '#FFE27A' : y < 9 ? '#B8A6F5' : y < 18 ? '#D9BDF2' : '#FFE3F0';
  },
  echiquier: n => (x, y) => { // un jardin à la française : haies taillées, fontaine de ciel et grand damier
    if (y > 30) { if (y === 31) return n ? '#FFC46B' : '#FFFFFF'; const r = y < 35 ? 0 : y < 40 ? 1 : 2, k = Math.floor((x - 48) / (8 + (y - 32) * .35)); return (k + r) & 1 ? (n ? '#C9BDEB' : '#FFFFFF') : n ? '#5B3A9F' : '#B094E3'; }
    for (const [c, k] of [[10, 0], [26, 1], [70, 1], [86, 0]]) { const a = Math.abs(x + .5 - c); if (k ? Math.hypot(a, y - 20) < 4.6 || Math.hypot(a, y - 12.5) < 3 : y > 7 && a < (y - 7) * .36) return x + .5 < c ? (n ? '#2F9F7F' : '#7FD98A') : n ? '#17706A' : '#4FB575'; if (a < 1 && y < 26 && y > 14) return n ? '#7A3F62' : '#A8694F'; } // les topiaires
    if (y > 24) return y === 25 ? (n ? '#3FA88A' : '#A6EBA0') : (x + (y & 1) * 3) % 6 === 0 ? (n ? '#125060' : '#4FB575') : n ? '#17605F' : '#66C983'; // la haie
    if (x > 38 && x < 58) { const a = Math.abs(x + .5 - 48); if (y > 14 && y < 25) return a < 2.6 && y > 18 ? (n ? '#FFC46B' : '#7A5FC0') : a > 8.4 ? '' || (n ? '#6B4FA8' : '#D3BFF0') : (y === 14 + 1 && x % 3 === 0) ? (n ? '#4B1A72' : '#FFE3F0') : n ? '#5B3F9A' : '#EBDDFB'; if (y > 7 && y < 15 && a > 5.5 && a < 9.5) return y < 11 ? (a - 7.5 < y - 8 && 7.5 - a < y - 8 ? '#FF6FB5' : n ? '#4B1A72' : '#FFD3EC') : n ? '#6B4FA8' : '#D3BFF0'; } // un petit château au loin
    if (n) return hash2(x, y) % 29 === 0 ? '#FFFFFF' : y < 8 ? '#110927' : y < 16 ? '#2D1A62' : '#4B1A72'; return Math.hypot((x - 60) / 2.4, y - 5) < 2 || Math.hypot((x - 34) / 2.4, y - 8) < 1.6 ? '#FFFFFF' : y < 8 ? '#A6E3FF' : y < 16 ? '#CFEFFF' : '#FFE9F5';
  },
  bouleNeige: n => (x, y) => { // une boule à neige sur une étagère, une pile de livres, une tasse et une bougie
    const a = x + .5 - 33, d = Math.hypot(a, y + .5 - 20.5);
    if (d < 18) { if (d > 16.8) return a < 0 && y < 20 ? '#FFFFFF' : n ? '#A6D9FF' : '#8FC9F0'; if (a > -13 && a < -9 && y > 9 && y < 15 && d > 13.4) return '#FFFFFF';
      const sol = 29 + Math.sin(x * .35) * .8; if (y > sol) return y > sol + 4 ? (n ? '#A99AE0' : '#D3E3FA') : n ? '#D3CFF7' : '#FFFFFF';
      for (const [c, w, t, k] of [[26, 4, 23, 0], [40, 4.6, 21, 1]]) { const m = Math.abs(x + .5 - c); if (y >= t && m < w) return m < 1 && y > t + 3 ? '#7A2F62' : m > 1.6 && m < 3.4 && y > t + 1 && y < t + 4 ? '#FFD98A' : k ? '#8F6FE0' : '#FF7FA8'; if (y < t && y > t - 6 && m < w + 1.4 - (t - y - 1) * 1.05) return y < t - 1 && m > w + .4 - (t - y - 1) * 1.05 - .3 || y < t - 4 ? '#FFFFFF' : k ? '#5B3FA8' : '#C9406F'; }
      const s = 29 - y, m = Math.abs(x + .5 - 33); if (s > 0 && s < 13 && m < (13 - s) * .34 + (3 - s % 4) * .35) return s % 4 === 0 ? '#FFFFFF' : x < 33 ? '#3FBF8F' : '#22907F'; if (Math.abs(x - 33) + Math.abs(y - 15) < 2) return '#FFD04F';
      return n ? (y < 14 ? '#1B1550' : y < 22 ? '#35206F' : '#5B2E8E') : y < 13 ? '#7FC4F5' : y < 21 ? '#A6DCFF' : '#D3F0FF'; }
    if (y > 35 && y < 42 && Math.abs(a) < 11 + (y - 36) * .7) return y === 36 ? '#FFD98A' : y === 41 ? '#8A3F4A' : Math.abs(a) < 5 && y > 37 && y < 40 ? '#FFD04F' : a > 6 ? '#A84F5B' : '#C96F6F';
    if (y > 41) return y === 42 ? (n ? '#C98A7A' : '#F5C79A') : (x * 3 + (y >> 1) * 17) % 41 < 9 ? (n ? '#5B2E5E' : '#B5734F') : n ? '#75405F' : '#CF8E62';
    if (x > 61 && x < 91 && y > 32) { const k = (y - 33) / 3 | 0, g = [66, 63, 62][k], f = [87, 91, 89][k]; if (x >= g && x < f) return (y - 33) % 3 === 2 ? ['#C9406F', '#2D7FB5', '#5B3FA8'][k] : x > f - 3 ? '#FFF7E6' : x === g + 3 ? '#FFD04F' : ['#FF7FA8', '#4FB5E3', '#8F6FE0'][k]; }
    if (y > 25 && y < 33) { if (x > 66 && x < 75) return y === 26 ? '#8A4B4A' : Math.abs(x - 70.5) + Math.abs(y - 29.5) < 2 ? '#FF4FD8' : x > 72 ? '#D3CFF0' : '#FFFFFF'; if ((x === 76 || x === 75 && (y === 27 || y === 31)) && y > 26 && y < 32) return '#D3CFF0'; if (x > 79 && x < 84) return x > 82 ? '#E8C9A0' : '#FFF3D6'; } // la tasse et la bougie
    const g = 3 + 3 * Math.abs(Math.sin(x * .13)); if (Math.abs(y - g) < .6) return n ? '#22806F' : '#4FAF85';
    const h = n && Math.hypot(x - 81.5, (y - 23) * 1.1); if (n) return h < 9 ? '#6B3A7A' : h < 14 ? '#4B2A72' : (x >> 3) % 2 ? '#2D1A62' : '#35206F'; return (x >> 3) % 2 ? '#FFEFF6' : '#FBE3EF';
  },
  tapisSushi: n => (x, y) => { // un comptoir à sushis : rideaux noren, menus, tapis roulant
    if (y < 10) { const k = x / 16 | 0, m = x % 16; if (y === 0) return '#8A4B4A'; if (m === 15 && y > 2) return n ? '#2D1A62' : '#B06F5B'; if (y > 8 && (m < 1 || m > 13)) return n ? '#3F2458' : '#F0C9A0'; const v = Math.hypot(m - 7, y - 5); return v < 3.2 && (v > 1.8 || v < .8) ? '#FFFFFF' : k % 2 ? (n ? '#A8328F' : '#FF6FB5') : n ? '#4B3FA8' : '#5B8FE0'; }
    if (y > 37) return y === 38 ? (n ? '#E8A56B' : '#FFDDA8') : y === 39 ? (n ? '#8A4B5E' : '#D99A6B') : (x + (y >> 2) * 13) % 24 === 0 ? (n ? '#4B2350' : '#B5734F') : n ? '#6B3558' : '#E0A878';
    if (y > 27) return y === 28 ? (n ? '#D9BDEE' : '#FFFFFF') : y === 29 || y === 37 ? (n ? '#7A6FC9' : '#A99AD6') : (x + (y & 1)) % 6 === 0 ? (n ? '#2D2468' : '#5B4F8E') : n ? '#1F1850' : '#4B3F7A';
    for (const [c, k] of [[60, 1], [72, 2], [84, 0]]) if (Math.abs(x + .5 - c) < 4 && y > 12 && y < 24) return y === 13 || Math.abs(x + .5 - c) > 3 ? '#B5734F' : y < 18 ? (Math.abs(x + .5 - c) < 2.4 && y > 14 ? ['#FF8F5F', '#4FCB7C', '#FFD04F'][k] : '#FFF7E6') : (x + y * 3) % 5 < 2 && y % 2 ? '#7A3F62' : '#FFF7E6'; // les menus
    if (x > 13 && x < 22 && y > 14) { if (y === 27 || y === 21) return '#8A4B4A'; const h = [3, 5, 4, 5][(x - 14) >> 1], b = y < 21 ? 21 - y : 27 - y; return b <= h ? (b === h ? '#FFFFFF' : ['#FF6F8F', '#4FCBE8', '#6FD98A', '#B07AF0'][((x - 14) >> 1) + (y < 21) & 3]) : n ? '#3F2458' : '#E3B58A'; } // les bouteilles
    return x % 8 === 0 ? (n ? '#4B2A62' : '#E3B58A') : n ? '#3F2458' : '#F5D3A8';
  },
  rafting: n => (x, y) => { // un canyon, une rivière qui descend, des sapins et un pont de corde
    const riv = 30 + Math.sin(x * .1) * 1.6, R = n ? ['#D98AA0', '#A85F8A', '#7A3F7A', '#4F2A66'] : ['#FFD0A6', '#F2A878', '#D9835F', '#B0604F'];
    if (y > riv) { if (y < riv + 1.2) return '#FFFFFF'; const v = (x * 1.4 - y * 3 + Math.sin(y * 1.3) * 6 + 400) % 24; return v < 3 ? (n ? '#A6D9FF' : '#FFFFFF') : v < 7 ? (n ? '#4F8FE0' : '#A6F0FF') : y < 38 ? (n ? '#2D5FC0' : '#5FD0F0') : n ? '#2D3F9F' : '#3FB5E3'; }
    for (const [cx, w, t] of [[7, 17, 5], [90, 18, 3]]) { const bord = w + Math.sin(y * .7 + cx) * 1.2 + Math.floor(y / 7) % 2 * 1.6 + (y - t) * .12, d = Math.abs(x + .5 - cx); if (y > t && d < bord) { if (y < t + 2) return n ? '#22907F' : '#7FD98A'; const c = (y - t + (hash2(x >> 3, 1) % 2)) / 5 | 0; return d > bord - 1.6 ? R[x < 48 ? 3 : 0] : [1, 2, 0, 1, 2, 3][c % 6] === 0 ? R[0] : R[[1, 2, 0, 1, 2, 3][c % 6]]; } } // les falaises en strates
    const pont = 14 + 5 * (1 - ((x - 48) / 26) ** 2); if (x > 22 && x < 74) { if (Math.abs(y - pont) < .6) return n ? '#C98A7A' : '#8A5A4A'; if (Math.abs(y - pont + 4) < .5) return n ? '#E8C48F' : '#A8734F'; if (x % 4 === 0 && y < pont && y > pont - 4) return n ? '#C98A7A' : '#A8734F'; } // le pont
    for (const [c, b, h] of [[31, 30, 12], [38, 31, 9], [60, 30, 10], [67, 31, 13]]) { const v = b - y, a = Math.abs(x + .5 - c); if (v > 0 && v < h && a < (h - v) * .32 + (v % 3) * -.3 + .8) return x + .5 > c ? (n ? '#17605F' : '#2F8F6F') : n ? '#22806F' : '#4FB585'; }
    if (y > 25 + Math.sin(x * .3)) return n ? '#22605F' : '#A6E09A'; if (n) return Math.hypot(x - 50, y - 7) < 4 ? '#FFE9B8' : hash2(x, y) % 37 === 0 ? '#D9BDEE' : y < 8 ? '#110927' : y < 16 ? '#2D1A62' : '#6B2380';
    return Math.hypot(x - 50, y - 6) < 4 ? '#FFE27A' : y < 8 ? '#8FDFFF' : y < 16 ? '#B8EFFF' : '#FFF0DC';
  },
  festival: n => (x, y) => { // une grande scène, ses enceintes, des tentes et une foule
    if (x > 20 && x < 76 && y > 5 && y < 33) { const a = Math.abs(x + .5 - 48);
      if (y < 9) return a > 27 ? '' || (n ? '#35206F' : '#7A6FC9') : y === 8 ? '#FFC46B' : (x >> 2) % 2 ? '#FF4FD8' : '#B07AF0'; if (a > 25) return (x + y) % 4 === 0 || (x - y + 48) % 4 === 0 ? (n ? '#8E7FD0' : '#D9D3EA') : n ? '#201246' : '#8E7FD0'; // le pont de lumière
      if (y > 29) return y === 30 ? '#FFC46B' : n ? '#4B2A7A' : '#5B3A93'; if (a > 18) { const v = (y - 10) % 7, r = Math.hypot(a - 21.5, v - 3); return r < 1 ? '#FF8FE6' : r < 2.6 ? '#4B3F86' : '#1B0E3D'; } // les enceintes
      const r = Math.hypot(x - 47.5, (y - 30) * 1.1); return r % 6 < 1 ? (n ? '#A8329F' : '#C25FD0') : r < 12 ? (n ? '#7A2380' : '#8F4FC0') : n ? '#4B1A72' : '#6B3FA8'; }
    for (const [c, k] of [[9, 0], [86, 1]]) { const a = Math.abs(x + .5 - c), t = y - 15; if (t > 0 && t < 9 && a < t * 1.15 + .5) return Math.floor(a / 2.4) % 2 ? '#FFFFFF' : k ? '#4FCBE8' : '#FF6F9C'; if (t >= 9 && t < 17 && a < 8.6) return a < 2 ? (n ? '#FFC46B' : '#8E6BC0') : Math.floor(a / 2.4) % 2 ? (n ? '#D9BDEE' : '#F6F1FC') : k ? '#2D9FC5' : '#D94F7F'; } // les tentes
    if (y > 31) { const r = (y - 32) / 5 | 0, X = x + r * 3, h = hash2(X >> 2, r + 4), fx = X % 4, fy = (y - 32) % 5; if (fx < 3 && fy < 4) return fy < 2 ? (fy === 0 ? ['#4B2A5E', '#8A4B4A', '#FFC46B', '#A8329F', '#35206F'][h % 5] : n ? '#B98FA0' : '#F7C4A0') : ['#FF4FD8', '#4FCBE8', '#FFC93C', '#4FCB7C', '#B07AF0', '#FF7F5F'][h % 6]; return n ? '#17405F' : '#5FB57A'; } // la foule
    if (y > 27) return n ? '#17605F' : '#8FD98A'; const c = 25 - 3 * Math.abs(Math.sin(x * .17 + 1)); if (y > c) return n ? '#22506F' : '#B5EBA6';
    if (n) return hash2(x, y) % 33 === 0 ? '#FFFFFF' : y < 9 ? '#110927' : y < 18 ? '#241050' : '#6B2380'; return y < 9 ? '#FFB8D9' : y < 18 ? '#FFCFC4' : '#FFE9B8';
  },
  quaiMetro: n => (x, y) => { // un quai de métro : la voûte carrelée, un plan, des affiches, un banc
    if (y > 41) return y === 42 ? '#FFC93C' : y === 43 ? (x % 3 ? (n ? '#8E6BC0' : '#D9BDEE') : '#FFFFFF') : n ? '#4B3F86' : '#C4B2E0'; // le bord du quai où l'on attend
    if (y > 34) return y === 35 ? (n ? '#8E7FD0' : '#E7DDF5') : y === 39 ? (n ? '#D9BDEE' : '#8E97C9') : y === 40 && x % 6 < 3 ? '#8A5A6E' : n ? '#110927' : '#35296F'; // la voie
    if (x > 32 && x < 63 && y > 8 && y < 15) return y === 9 || y === 14 || x === 33 || x === 62 ? '#FFFFFF' : (y === 11 || y === 12) && x > 36 && x < 59 && (x * 5) % 7 < 5 ? '#FFFFFF' : n ? '#2D4FC9' : '#3F6FE0'; // le nom de la station
    for (const [px, k] of [[8, 0], [22, 1], [66, 2], [80, 3]]) { const dx = x - px, dy = y - 14; if (dx < 0 || dx > 10 || dy < 0 || dy > 13) continue; if (!dx || !dy || dx === 10 || dy === 13) return n ? '#FFC46B' : '#E8A94E';
      if (k === 0) return Math.hypot(dx - 5, dy - 6) < 3.4 ? '#FFE27A' : dy > 8 ? '#FF6F9C' : '#7A4FC0'; if (k === 1) return dy > 3 && dy < 11 && Math.abs(dx - 5) < 2.6 - (dy === 4 ? 1 : 0) ? (dy < 6 ? '#FFFFFF' : '#C97F4E') : dx === 8 && dy > 5 && dy < 9 ? '#C97F4E' : '#A6F0CE';
      if (k === 2) return [dy === 3 && '#FF4F6D', dy === 6 && '#4FCB7C', dx === 5 && '#4F6FE0', dx + dy === 12 && '#FFC93C'].find(Boolean) || '#FFFFFF'; return dy > 7 ? (dx + dy & 1 ? '#4FCBE8' : '#A6F0FF') : Math.abs(dx - 5) < (dy - 1) * .7 ? '#FFFFFF' : '#FF8FE6'; }
    if (y > 29 && y < 33 && x > 40 && x < 56) return y === 30 ? '#FF9A4C' : x === 42 || x === 54 ? '#8A5A6E' : y === 31 ? '#D9702E' : n ? '#4B3F86' : '#E7DDF5';
    const voute = 2 + 5 * ((x - 47.5) / 48) ** 2; if (y < voute) return n ? '#201246' : '#8E75B8'; if (y < voute + 1.4) return n ? '#4FE3FF' : '#FFC46B'; // la voûte et son filet
    if (y > 32) return n ? '#22907F' : '#4FC4A0'; const j = y >> 1, c = (x + (j & 1) * 2) % 4; return y % 3 === 0 || c === 0 ? (n ? '#5B4B96' : '#E0D6F0') : hash2((x + (j & 1) * 2) >> 2, y / 3 | 0) % 6 === 0 ? (n ? '#8E7FD0' : '#FFFFFF') : n ? '#4B3F86' : '#F6F1FC';
  },
  chateauSable: n => (x, y) => { // un château de sable avec ses tours, ses drapeaux et ses douves, au bord de l'eau
    const S = n ? ['#E8C4B0', '#B98FA8', '#8A6590'] : ['#FFF0C9', '#F5D08F', '#D9A562'], sable = 32 + Math.sin(x * .08 + 1) * 1.2;
    for (const [c, w, t, k] of [[46, 6, 9, 1], [28, 5, 17, 0], [64, 5, 17, 0], [18, 4, 25, 0], [75, 4, 25, 0]]) { const dx = x + .5 - c, a = Math.abs(dx); // les tours
      if (k && y < t && y >= t - 6 && a < (y - t + 7) * 1.1) return dx < 0 ? S[0] : S[2];
      if (y >= t && y < t + 3 && a < w + 1) return !k && y === t && Math.floor(dx + 20) % 3 === 0 ? (n ? '#4B1A72' : '#BFEFFF') : dx < -w * .3 ? S[0] : S[1];
      if (y >= t + 3 && y < 40 && a < w) { if (a < 1.3 && ((y - t) % 11 > 5 && (y - t) % 11 < 9)) return n ? '#FFC46B' : '#8A5A4A'; return y === t + 3 ? S[2] : dx < -w * .45 ? S[0] : dx > w * .4 ? S[2] : hash2(x, y) % 9 === 0 ? S[2] : S[1]; } }
    if (y > 25 && y < 40 && x > 18 && x < 75) { const a = Math.abs(x + .5 - 46); if (y === 26) return x % 4 < 2 ? S[0] : (n ? '#4B1A72' : '#FFF0C9'); if (a < 3.6 && y > 31 && (y > 33 || a < 2.4)) return a < 2.6 && y > 33 ? (n ? '#4B2A5E' : '#8A5A4A') : S[2]; const h = hash2(x >> 1, y >> 1) % 31; return h === 0 ? '#FF8FE6' : h === 1 ? '#FFFFFF' : y % 5 === 0 ? S[2] : S[1]; }
    if (y > 39 && y < 43 && x > 10 && x < 84) return y === 40 ? (n ? '#8FD0FF' : '#FFFFFF') : n ? '#3F6FD0' : '#6FD6F2'; // les douves
    { const dx = x - 86, dy = y - 34; if (dx >= 0 && dx < 7 && dy >= 0 && dy < 8 && dx > dy * .15 && dx < 7 - dy * .15) return dy < 1 ? '#FF9CB5' : dy === 3 ? '#FFFFFF' : '#FF4F6D'; if (Math.abs(Math.hypot(dx - 3, dy) - 3.4) < .6 && dy < 0) return '#4FCBE8'; } // le seau
    if (Math.abs(x - 6 - (y - 34) * .3) < .8 && y > 27 && y < 38) return '#8A5A6E'; if (Math.hypot((x - 8) / 2.6, (y - 41) / 3.6) < 1) return x < 8 ? '#8FF0FF' : '#4FCBE8'; // la pelle
    if (y > sable) return hash2(x, y) % 23 === 0 ? (n ? '#FF8FE6' : '#FFFFFF') : hash2(x, y) % 8 === 0 ? S[2] : y < sable + 1 ? S[0] : n ? '#A07A9C' : '#FBDDA6';
    if (y > 21) return y === 22 ? (n ? '#D9BDEE' : '#FFFFFF') : (x * 3 + y * 7) % 19 < 4 && y % 2 ? (n ? '#8FB8F0' : '#D9FBFF') : y > sable - 1.5 ? '#FFFFFF' : n ? '#2D3F9F' : y < 27 ? '#4FC4F0' : '#7FDDF5';
    if (n) return Math.hypot(x - 82, y - 9) < 4.5 ? '#FFF7FE' : hash2(x, y) % 39 === 0 ? '#D9BDEE' : y < 8 ? '#110927' : y < 15 ? '#2D1A62' : '#6B2380'; if (Math.hypot(x - 82, y - 9) < 5) return '#FFE27A'; if (((x - 10) / 8) ** 2 + ((y - 7) / 2) ** 2 < 1) return '#FFFFFF'; return y < 8 ? '#8FE3FF' : y < 15 ? '#B8F0FF' : '#E6FBFF';
  },
  karts: n => (x, y) => { // un circuit : des gradins, une arche à damier et des pneus empilés
    if (y > 27) { if (y < 30) return (x >> 2) % 2 ? '#FF4F6D' : n ? '#E7CFF5' : '#FFFFFF'; if (y > 45) return ((x + 2) >> 2) % 2 ? '#FF4F6D' : n ? '#E7CFF5' : '#FFFFFF'; if (Math.abs(x - 72) < 3 && y > 29) return (x + y) % 2 ? '#FFFFFF' : '#2D1A62'; return y === 37 && x % 9 < 5 ? (n ? '#FFC46B' : '#FFFFFF') : hash2(x, y) % 23 === 0 ? (n ? '#4B3F86' : '#A99AD0') : n ? '#35296F' : '#9486C4'; }
    if (x > 64 && x < 81 && y > 5) { if (y < 13) return y === 6 || y === 12 ? '#2D1A62' : ((x >> 1) + (y >> 1)) % 2 ? '#FFFFFF' : '#2D1A62'; if (x < 67 || x > 78) return x === 66 || x === 80 ? '#A8329F' : '#FF4FD8'; } // l'arche
    if (x < 44 && y > 11 + x * .06) { const r = (y - 12) % 4; if (y > 25) return n ? '#4FCBE8' : '#4FA8E8'; if (r === 3) return n ? '#5B3A93' : '#C9B2EA'; const h = hash2(x >> 1, y >> 2); return r < 2 && h % 4 && x % 2 === 0 ? (r ? ['#FF4FD8', '#4FE3FF', '#FFC46B', '#4FCB7C', '#B07AF0'][h % 5] : '#F7C4A0') : n ? '#2D1A62' : '#8E7FC0'; } // les gradins pleins
    if (y > 9 && y < 12 && x < 46) return (x >> 2) % 2 ? '#FF8FE6' : '#FFFFFF';
    for (const c of [50, 56, 88, 93]) if (y > 21 && Math.abs(x + .5 - c) < 2.8) return (y - 22) % 2 ? (n ? '#201246' : '#4B3F86') : c % 3 ? '#FF4F6D' : '#FFFFFF';
    if (y > 24) return n ? '#22806F' : '#7FD98A'; const c = 18 - 3 * Math.abs(Math.sin(x * .22)) - 1.5 * Math.sin(x * .09); if (y > c) return y < c + 1 ? (n ? '#22A783' : '#C4F5B5') : hash2(x, y) % 7 === 0 ? (n ? '#22806F' : '#6FCB7F') : n ? '#175F63' : '#8FE094';
    if (n) return hash2(x, y) % 37 === 0 ? '#D9BDEE' : y < 7 ? '#110927' : y < 13 ? '#241050' : '#4B1A72'; for (const [a, t, w] of [[54, 5, 6], [88, 8, 7], [20, 5, 8]]) if (((x - a) / w) ** 2 + ((y - t) / 2) ** 2 < 1) return '#FFFFFF'; return y < 7 ? '#8FDFFF' : y < 13 ? '#B8EFFF' : '#E3FAFF';
  },
  minuscule: n => (x, y) => { // le jardin vu par une fourmi : des herbes immenses, une pâquerette géante, une fraise
    const G = n ? ['#4FCB9C', '#22907F', '#17605F', '#0F3F52'] : ['#C9F59A', '#8FDF7F', '#5FBF6F', '#3F9F6A'];
    const fr = [30, 30]; { const dx = x + .5 - fr[0], dy = y - fr[1]; if (dy >= -9 && dy < 11) { const w = dy < -3 ? 8.4 * Math.sqrt(Math.max(0, 1 - ((dy + 3) / 6.5) ** 2)) : 8.4 * Math.sqrt(Math.max(0, 1 - ((dy + 3) / 14) ** 2)); if (Math.abs(dx) < 3 + (dy + 9) * 1.7 && dy < -7 + Math.abs((dx + 21) % 5 - 2.5) * 1.8) return dx > 0 ? G[2] : G[1]; if (Math.abs(dx) < w) return (x + (y >> 1) * 2) % 5 === 0 && y % 3 === 0 ? '#FFE9A8' : dx < -3 && dy < 0 ? '#FF9CB0' : dx > 3 ? (n ? '#B8245F' : '#D9365F') : '#FF4F6D'; } } // la fraise
    const dm = Math.hypot(x + .5 - 72, y + .5 - 14); if (dm < 4.6) return x + y < 84 ? '#FFE27A' : '#F0A83E'; if (dm < 13) { const t = Math.atan2(y + .5 - 14, x + .5 - 72) / Math.PI * 6, f = Math.abs(t - Math.round(t)); if (f < .42 - Math.max(0, dm - 10) * .1) return dm < 6 ? (n ? '#C9A6E4' : '#FFD9F0') : f > .3 ? (n ? '#A98BD0' : '#E7CFF5') : n ? '#F1E4FB' : '#FFFFFF'; } // la pâquerette
    if (Math.abs(x + .5 - 72 - Math.sin(y * .12) * 2) < 1.6 && y > 20) return x > 72 ? G[2] : G[1];
    for (const [b, t, l, k] of [[5, 3, 5, 0], [12, 15, -4, 1], [17, 7, 3, 2], [44, 10, 5, 1], [50, 20, -4, 0], [57, 5, -5, 2], [84, 9, 4, 1], [91, 16, -5, 0], [94, 4, -3, 2]]) if (y > t) { const p = (47 - y) / (47 - t), c = b + l * p * p, w = 2.6 * (1 - p * .85); if (Math.abs(x + .5 - c) < w) return x + .5 < c - w * .25 ? G[k ? 1 : 0] : G[k ? 2 : 1]; } // les brins d'herbe
    if (y > 41) return y < 42.4 + Math.sin(x) * .6 ? G[2] : hash2(x, y) % 7 === 0 ? (n ? '#8A5A6E' : '#D9A877') : n ? '#5B3A56' : '#A8734F';
    const v = Math.sin(x * .4) + Math.sin(x * .17 + 2); if (y > 27 + v * 2) return n ? '#134652' : '#A6E8A0'; if (n) return hash2(x, y) % 43 === 0 ? '#BFF6FF' : y < 10 ? '#110927' : y < 19 ? '#1F1B5A' : '#1F3F6E';
    const b = Math.hypot((x % 32) - 16, y - 9 - (x >> 5) * 4); return b < 4 ? '#EFFFF5' : y < 10 ? '#A6F0F5' : y < 19 ? '#CFF9EE' : '#E9FCDC';
  },
  aquaparc: n => (x, y) => { // de grands toboggans colorés, un palmier, un bassin
    const E = n ? ['#4FCBE8', '#2D7FD0', '#2D4FB0'] : ['#D9FBFF', '#7FE3FA', '#4FC4F0']; if (y > 33) { if (y < 35) return n ? '#D9BDEE' : '#FFFFFF'; return (x * 2 + (y >> 1) * 9 + 30 * Math.sin(y)) % 21 < 4 && y % 2 ? E[0] : y < 41 ? E[1] : E[2]; }
    const tubes = [[(q) => [16 + q * 30, 6 + q * 27 + Math.sin(q * 9) * 3], ['#FF8FE6', '#FF4FD8', '#A8329F'], 2.7], [(q) => [84 - q * 26 + Math.sin(q * 12) * 7, 5 + q * 28], ['#FFE9A8', '#FFC93C', '#E8943A'], 2.7], [(q) => [14 - Math.sin(q * 6.5) * 8, 8 + q * 26], ['#A6F0FF', '#4FCBE8', '#2D7FB5'], 2.4]];
    for (const [f, C, w] of tubes) { let m = 1e9, qm = 0; for (let k = 0; k <= 60; k++) { const [a, b] = f(k / 60), d = Math.hypot(x + .5 - a, y + .5 - b); if (d < m) { m = d; qm = k; } } if (m < w) { const [a, b] = f(qm / 60); return qm % 8 === 0 ? C[2] : y + .5 < b - .7 ? C[0] : y + .5 > b + 1 ? C[2] : C[1]; } } // les tubes
    for (const c of [12, 86]) { if (y > 3 && y < 7 && Math.abs(x - c) < 6) return y === 4 ? (n ? '#D9BDEE' : '#FFFFFF') : '#FF9A4C'; if (y < 4 && Math.abs(x - c) < y * 2) return (x >> 1) % 2 ? '#FF4F6D' : '#FFFFFF'; if (y > 6 && (Math.abs(x - c) === 5 || Math.abs(x - c) === 0 && y % 4 === 0 || (y % 9 === 0 && Math.abs(x - c) < 5))) return n ? '#7A5FB0' : '#B9A8DC'; }
    { const dx = x - 57 - (30 - y) * .1, r = Math.hypot((x - 60) / 1.6, y - 13); if (Math.abs(dx) < 1.4 && y > 13) return y % 3 ? (n ? '#8A5A6E' : '#C98F5C') : n ? '#5B3A56' : '#A8734F'; const t = Math.atan2(y - 13, (x - 60) / 1.6) + Math.PI; if (r < 7.4 && y < 13 + r * .75 && Math.abs(Math.sin(t * 3.5)) > .25 + r * .07) return y > 13 ? (n ? '#17705F' : '#2F9F6A') : n ? '#22A783' : '#5FCB7C'; } // le palmier
    if (y > 30) return n ? '#C9A6E4' : '#FFE9C4'; if (y > 27 - Math.abs(Math.sin(x * .3)) * 2) return n ? '#17605F' : '#7FD98A';
    if (n) return Math.hypot(x - 71, y - 7) < 3.5 ? '#FFF7FE' : hash2(x, y) % 39 === 0 ? '#D9BDEE' : y < 8 ? '#110927' : y < 16 ? '#2D1A62' : '#6B2380'; if (Math.hypot(x - 71, y - 7) < 4) return '#FFE27A';
    return y < 8 ? '#8FE3FF' : y < 16 ? '#B8F0FF' : '#E6FBFF';
  },
  regate: n => (x, y) => { // une baie, une ville blanche sur la colline, un phare et des bouées
    const h = 21 + Math.sin(x * .3) * .5; if (y < h) {
      for (const [c, t, w, k] of [[3, 14, 5, 0], [10, 11, 4, 1], [17, 15, 5, 0], [23, 17, 4, 1]]) { const dx = Math.abs(x + .5 - c); if (y >= t && dx < w) return y < t + 2 ? (k ? '#FF8FE6' : '#4FA8E8') : (y - t) % 4 === 0 && Math.abs(dx - 2) < .8 ? (n ? '#FFC46B' : '#7A8FD0') : x + .5 > c + w * .4 ? (n ? '#8E6BC0' : '#D9CFF0') : n ? '#C4ABE8' : '#FFFFFF'; if (k && y >= t - 3 && y < t && dx < w && dx * dx < (y - t + 4) * 5) return '#4FA8E8'; }
      if (Math.abs(x + .5 - 88) < 2.4 - (21 - y) * .04 && y > 7) return y < 10 ? (n ? '#FFE9A8' : '#BFF6FF') : (y / 3 | 0) % 2 ? '#FF5F7F' : n ? '#D9BDEE' : '#FFFFFF'; if (Math.abs(x + .5 - 88) < 8 - y && y < 8 && y > 4) return '#C2325E';
      if (y > 22 - 9 * Math.exp(-(((x - 10) / 17) ** 2)) || y > 21 - 4 * Math.exp(-(((x - 88) / 8) ** 2))) return n ? '#22605F' : '#8FD98A';
      if (n) return Math.hypot(x - 60, y - 8) < 4.5 ? '#FFF7FE' : hash2(x, y) % 37 === 0 ? '#D9BDEE' : y < 7 ? '#110927' : y < 14 ? '#2D1A62' : '#5B2380';
      if (Math.hypot(x - 60, y - 7) < 4.5) return '#FFE27A'; for (const [c, t, w] of [[40, 6, 8], [74, 10, 6], [34, 14, 5]]) if (((x - c) / w) ** 2 + ((y - t) / 1.8) ** 2 < 1) return '#FFFFFF'; return y < 7 ? '#7FDCFF' : y < 14 ? '#A6EBFF' : '#D9F7FF'; }
    if (y < h + 1) return n ? '#D9BDEE' : '#FFFFFF';
    if (n && Math.abs(x - 60) < 3 + (y - 21) * .25 && (x + y * 3) % 7 < 4) return '#D9BDEE';
    const v = (x * 2 + (y / 2 | 0) * 7) % 23 < 4 && y % 2; return v ? (n ? '#4F6FD0' : '#A6F0FF') : y < 29 ? (n ? '#2D3F9F' : '#4FC4F0') : y < 38 ? (n ? '#26307F' : '#38AEE8') : n ? '#1F2468' : '#2D98DC';
  },
  templeJungle: n => (x, y) => { // une pyramide à degrés dans la jungle, une cascade et des feuilles au premier plan
    const F = n ? ['#1F8F7A', '#17705F', '#0F4A52', '#0C3344'] : ['#8FE58F', '#4FC47C', '#2F9A6F', '#1F7560'];
    for (const [cx, cy, d] of [[0, 48, 1], [95, 48, -1], [30, 53, 1], [66, 53, -1]]) for (let k = 0; k < 4; k++) { const an = (-.25 - k * .36) * Math.PI / 1.6, dx = (x + .5 - cx) * d, dy = y + .5 - cy, L = dx * Math.cos(an) + dy * Math.sin(an), W = Math.abs(-dx * Math.sin(an) + dy * Math.cos(an)); if (L > 0 && L < 19 && W < 2.5 * Math.sin(L / 19 * Math.PI) + .3) return W < .6 ? F[0] : (L | 0) % 4 === 0 ? F[3] : F[k % 2 ? 1 : 2]; }
    const S = n ? ['#A98BD0', '#7A5FB0', '#4B2F86'] : ['#FFE9C4', '#E8C48F', '#B98F6B'], a = Math.abs(x + .5 - 46), g = Math.floor((y - 11) / 6); // la pyramide
    if (y >= 5 && y < 11 && a < 8) return y < 6.5 ? S[0] : a < 2.4 && y > 7 ? (n ? '#FFC46B' : '#5B3A5E') : a < 6.5 ? S[1] : ''  || S[2];
    if (y >= 11 && y < 41 && a < 11 + g * 5) { if (a < 4) return y % 2 ? S[0] : S[2]; if (a < 5) return S[2]; const v = (y - 11) % 6; if (v < 1) return S[0]; if (v > 4.5) return S[2]; return hash2(x >> 2, y >> 1) % 9 === 0 ? F[1] : x > 46 ? mixHex(S[1], S[2], .45) : S[1]; }
    if (x > 78 && x < 86 && y > 14 && y < 42) return (x + (y >> 2)) % 3 === 0 ? (n ? '#8FD0F0' : '#FFFFFF') : n ? '#4F8FD0' : '#8FE3FF'; // la cascade
    if (y > 40) return n ? '#17605F' : '#6FD08A';
    const c1 = 25 - 3 * Math.abs(Math.sin(x * .33)) - (x > 72 ? 9 : 0), c2 = 32 - 3 * Math.abs(Math.sin(x * .45 + 1)); if (y > c2) return y < c2 + 1.3 ? F[1] : hash2(x, y) % 6 === 0 ? F[1] : F[2]; if (y > c1) return y < c1 + 1.2 ? (n ? '#22806F' : '#B0F0B5') : n ? '#175F63' : '#7FD99A';
    if (n) return Math.hypot(x - 17, y - 9) < 4 ? '#FFE9B8' : hash2(x, y) % 39 === 0 ? '#BFF6FF' : y < 10 ? '#110927' : y < 18 ? '#241050' : '#4B1A72';
    return Math.hypot(x - 17, y - 9) < 4.5 ? '#FFE27A' : y < 9 ? '#A6EBFF' : y < 17 ? '#CFF7FF' : '#FFF3D9';
  },
  stationSki: n => (x, y) => { // des pistes, des sapins enneigés et un chalet
    const N = n ? ['#D9D0F8', '#A9A0E0', '#7A74C4'] : ['#FFFFFF', '#E8F3FF', '#C4DDF7'], piste = 26 + x * .1 + Math.sin(x * .09) * 2.5;
    for (const [c, b, h] of [[6, 30, 13], [16, 33, 15], [90, 38, 16], [80, 36, 12], [48, 30, 9]]) { const v = b - y, a = Math.abs(x + .5 - c); if (v >= 0 && v < h) { const w = (h - v) * .34 + (v % 4) * -.35 + 1; if (a < w) return v % 4 === 3 || v > h - 2 ? N[0] : x + .5 > c ? (n ? '#17605F' : '#2F8F78') : n ? '#22806F' : '#4FB592'; } if (v < 0 && v > -2 && a < 1) return '#8A4B4A'; } // les sapins
    if (x > 57 && x < 76 && y > 17 && y < 36) { const a = Math.abs(x + .5 - 66.5), t = y - 18; if (t < 8 && a < t * 1.25 + 1 && a > t * 1.25 - 2.6) return N[0]; if (t >= 0 && (t >= 8 || a < t * 1.25 - 2) && a < 8) return t > 9 && Math.abs(a - 4.5) < 1.6 && t < 14 || t > 3 && t < 6 && a < 1.5 ? (n ? '#FFC46B' : '#FFE9A8') : t > 10 && a < 1.8 ? (n ? '#7A2350' : '#C2405E') : y % 3 === 0 ? (n ? '#5B2E4E' : '#A8603F') : n ? '#8A4B5E' : '#D9935C'; }
    if (x === 72 && y > 14 && y < 20) return n ? '#7A5FB0' : '#B98F9F';
    if (y > piste) { const s = Math.sin((x + y * 2.2) * .16) + Math.sin(x * .05 - y * .2); return y < piste + 1 ? N[0] : Math.abs(s - .4) < .1 && y > piste + 4 ? N[2] : s > .9 ? N[1] : n ? '#C4BAF0' : '#F6FBFF'; }
    for (const [c, t, k, i] of [[30, 5, .95, 0], [56, 9, .8, 1], [2, 11, .8, 1], [84, 6, .9, 0]]) { const d = Math.abs(x - c), v = y - t - d * k; if (v > 0) return y - t < 5 + (hash2(x >> 1, i) % 4) ? N[0] : x > c ? (n ? '#4B3F96' : '#93A8E0') : n ? '#6B5FB8' : '#B5C6F2'; } // les sommets
    if (n) return hash2(x, y) % 31 === 0 ? '#FFFFFF' : y < 7 ? '#110927' : y < 14 ? '#241050' : '#3A1F7A'; return y < 7 ? '#8FDFFF' : y < 14 ? '#BFEFFF' : '#E3F8FF';
  },
  jouets: n => (x, y) => { // des châteaux de cubes, une pyramide d'anneaux et un gros ours en peluche
    const E = (cx, cy, rx, ry) => ((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2;
    if (y > 40) return y === 41 ? (n ? '#7A5FB0' : '#FFFFFF') : y === 46 ? (n ? '#D9BDEE' : '#B07AF0') : y === 45 && x % 5 < 2 ? (n ? '#8A4B4A' : '#C97F4E') : (x + (y >> 2) * 9) % 24 === 0 ? (n ? '#201246' : '#EFC08E') : n ? '#35206F' : '#FFD9A8'; // le tapis et les rails
    const T = n ? ['#D9935C', '#A8603F', '#7A3E4E'] : ['#F0B27A', '#D9935C', '#B5703A'];
    if (E(68, 21, 2.4, 1.7) < 1) return y < 21 ? '#2D1A62' : T[1]; // l'ours : la truffe, les yeux, le museau
    if (E(63.5, 17, 1.4, 1.6) < 1 || E(72.5, 17, 1.4, 1.6) < 1) return '#2D1A62';
    if (E(68, 22, 5, 4) < 1) return n ? '#FFD99A' : '#FFF0D9';
    if (E(68, 28.6, 7, 1.8) < 1) return Math.abs(x - 67.5) < 1.5 ? '#FFC46B' : '#FF4FD8'; // le nœud
    if (E(68, 18, 9.5, 9) < 1) return E(66, 16, 9, 8.6) < 1 ? T[0] : T[1];
    for (const c of [59.5, 76.5]) { if (E(c, 11, 2, 2) < 1) return '#FF8FE6'; if (E(c, 11, 4, 4) < 1) return T[1]; }
    for (const c of [59, 77]) { if (E(c, 39, 2.4, 2.4) < 1) return '#FF8FE6'; if (E(c, 38.6, 4.6, 4.4) < 1) return T[0]; }
    if (E(68, 36, 6, 6) < 1) return n ? '#FFD99A' : '#FFF0D9'; if (E(68, 35, 10.5, 9.5) < 1) return E(65, 33, 11, 10) < 1 ? T[0] : T[1];
    if (E(58, 32, 3.4, 5) < 1 || E(78, 32, 3.4, 5) < 1) return T[1];
    const C = [['#FF4FD8', '#FF9CEB', '#A8329F'], ['#4FCBE8', '#A6F0FF', '#2D7FB5'], ['#FFC46B', '#FFE9A8', '#D98A3A'], ['#4FCB9C', '#A6F0CE', '#17805F'], ['#B07AF0', '#DDB9FF', '#7A4FC0']];
    for (const [bx, by, c, m] of [[3, 32, 0, 0], [12, 32, 1, 1], [21, 32, 2, 2], [30, 32, 4, 0], [3, 23, 3, 2], [21, 23, 0, 1], [30, 23, 3, 3], [12, 23, 4, 3], [21, 14, 1, 0], [3, 14, 2, 1], [84, 32, 3, 1]]) { // les cubes et leur symbole
      const dx = x - bx, dy = y - by; if (dx < 0 || dy < 0 || dx > 8 || dy > 8) continue; const K = C[c];
      if (!dx || !dy) return K[1]; if (dx === 8 || dy === 8) return K[2]; const u = Math.abs(dx - 4), v = Math.abs(dy - 4);
      return (m === 0 ? u + v < 3 : m === 1 ? u < 1 && v < 3 || v < 1 && u < 3 : m === 2 ? Math.hypot(u, v) < 2.6 && Math.hypot(u, v) > 1.1 : v <= dy - 2 && u <= (dy - 2) / 2 && dy < 7) ? '#FFFFFF' : K[0]; }
    for (const [cx, by, h] of [[25.5, 14, 9], [7.5, 14, 8]]) if (y < by && y >= by - h && Math.abs(x + .5 - cx - .5) < (y - by + h + 1) * .55) return x < cx ? '#FF8FE6' : '#C2329F'; // les toits
    for (let k = 0; k < 5; k++) if (y >= 37 - k * 3 && y < 40 - k * 3 && Math.abs(x + .5 - 48.5) < 7 - k * 1.1) return C[[0, 2, 3, 1, 4][k]][y === 37 - k * 3 ? 1 : x > 50 ? 2 : 0]; if (E(48.5, 23, 2.2, 2.2) < 1) return '#FF4FD8';
    if (y > 37) return n ? '#4B1A72' : '#FFFFFF';
    const s = x % 12 < 6, st = (x % 24 === 9 || x % 24 === 21) && y % 12 === 6; return st ? '#FFC46B' : s ? (n ? '#241050' : '#CDEFFF') : n ? '#2D1A62' : '#DCF5FF';
  },
  manoir: n => (x, y) => { // un manoir de guingois sur sa colline, une lune énorme, des grilles et des citrouilles
    const M = n ? ['#4B2F86', '#35206F', '#201246'] : ['#9A6BC4', '#7A4FA8', '#5B3A86'], T = n ? ['#7A2380', '#4B1A72'] : ['#5B2E80', '#46226B'], col = 36 - 6 * Math.exp(-(((x - 28) / 26) ** 2));
    for (const [cx, cy, r] of [[8, 42, 3.4], [58, 43, 3], [88, 41, 4]]) { const d = Math.hypot((x + .5 - cx) / 1.2, y + .5 - cy); if (x === cx && y < cy - r + 1 && y > cy - r - 2) return '#22A783'; if (d < r) { const e = Math.abs(x + .5 - cx - .5); return y === cy - 1 && e > .6 && e < 2.2 || y === cy + 1 && e < 2.2 ? (n ? '#FFE9A8' : '#4B1A72') : (x - cx + 20) % 3 === 0 ? '#E8743A' : '#FF9A4C'; } } // les citrouilles
    if (y > 34 && y < 44 && x > 42 && (x % 5 === 0 && y > 35 || y === 37 || y === 42)) return n ? '#110927' : '#4B2A6E'; // la grille
    const seg = (x1, y1, x2, y2, w) => { const t = Math.max(0, Math.min(1, ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / ((x2 - x1) ** 2 + (y2 - y1) ** 2))); return Math.hypot(x - x1 - t * (x2 - x1), y - y1 - t * (y2 - y1)) < w; };
    if (seg(80, 40, 79, 24, 1.8) || seg(79, 28, 71, 19, 1) || seg(79, 26, 88, 17, 1.1) || seg(75, 23, 75, 16, .7) || seg(84, 21, 91, 21, .7) || seg(79, 24, 80, 14, .8)) return n ? '#150B31' : '#5B2E5E'; // l'arbre mort
    for (const [cx, w, top, h] of [[28, 8, 17, 10], [17, 4, 14, 11], [40, 5, 21, 7]]) { // les trois corps du manoir, toits pointus
      const dx = x + .5 - cx, a = Math.abs(dx), pen = Math.sin(y * .5) * .3;
      if (y < top && y >= top - h && Math.abs(dx - pen) < (y - top + h + .6) / h * (w + 1.6)) return dx < 0 ? T[0] : T[1]; if (x === cx && y >= top - h - 3 && y < top - h) return '#FFC46B';
      if (y >= top && y <= col && a < w) { if (y === top) return M[2];
        const f = w > 6 ? [-4.5, 4.5] : [0]; for (const o of f) for (const v of [top + 3, top + 10]) { const q = Math.abs(dx - o); if (y >= v && y < v + 5 && q < 1.6 && (y > v || q < 1)) return n ? '#FFC46B' : '#FFE9A8'; if (y >= v - 1 && y < v + 6 && q < 2.6) return M[2]; }
        if (w > 6 && y > col - 6 && a < 1.8) return '#A8329F'; return dx < -w * .5 ? M[0] : dx > w * .5 ? M[2] : (y % 4 === 0 && hash2(x >> 1, y) % 3 === 0) ? M[2] : M[1]; } }
    if (y > col) return y < col + 1 ? (n ? '#4B2F86' : '#B58AD0') : Math.abs(x + .5 - 28 - (y - 30) ** 1.4 * .5) < 1.5 + (y - 30) * .22 ? (n ? '#7A5FB0' : '#F0D0E8') : hash2(x, y) % 19 === 0 ? (n ? '#4B2F86' : '#B58AD0') : n ? '#241050' : '#9468B8';
    const d = Math.hypot(x + .5 - 63, y + .5 - 14); if (d < 11) return [[59, 11, 2.4], [67, 17, 3], [66, 8, 1.5], [59, 19, 1.6]].some(([a, b, r]) => Math.hypot(x + .5 - a, y + .5 - b) < r) ? (n ? '#E8C48A' : '#FFD08A') : n ? '#FFE9B8' : '#FFF3CC';
    if (d < 13.5 && n) return '#4B1A72'; if (n && hash2(x, y) % 53 === 0) return '#D9BDEE';
    if (Math.sin(x * .12 + y * .5) + Math.sin(x * .07 - y * .3) > 1.35) return n ? '#35206F' : '#FFD0C4';
    return y < 10 ? (n ? '#110927' : '#D79AE8') : y < 20 ? (n ? '#241050' : '#F0A8DC') : y < 30 ? (n ? '#4B1A72' : '#FFB8BE') : n ? '#7A2380' : '#FFCF9A';
  },
  tournesols: n => (x, y) => { // des rangs de tournesols jusqu'aux collines, une grange rouge
    const sol = 25 + Math.sin(x * .07) * 1.5;
    if (y >= sol) { const t = (y - sol) / 23, pas = 2 + (t * 5 | 0), r = Math.floor((y - sol) / (1.6 + t * 3)); if (y < sol + 1) return n ? '#22806F' : '#A6E08A'; // la perspective : des fleurs de plus en plus grosses
      const q = (x + r * (pas >> 1)) % pas, v = (y - sol) % (1.6 + t * 3); return q < 1 + t * 2 && v < 1 + t * 1.6 ? (t > .35 && q === 1 && v >= 1 ? (n ? '#5B2E5E' : '#8A4B3A') : n ? '#E8A94E' : '#FFD04F') : hash2(x, y) % 4 === 0 ? (n ? '#17605F' : '#6FCB6F') : n ? '#124A52' : '#4FB56A'; }
    if (x > 9 && x < 28 && y > 14) { const a = Math.abs(x + .5 - 19); if (y < 20 && a > (y - 14) * 1.7 + 1) { /* le ciel autour du toit */ } else if (y < 21 && a > (y - 15) * 1.7) return n ? '#D9BDEE' : '#FFFFFF'; else return a < 3 && y > 20 ? (a > 2 || Math.abs(a - (y - 21) * .7) < .6 ? '#FFFFFF' : n ? '#7A2350' : '#C2405E') : y < 19 && y > 16 && a < 1.5 ? (n ? '#FFC46B' : '#7A2E4E') : x % 3 === 0 ? (n ? '#7A2350' : '#C2405E') : n ? '#A8325E' : '#E85A6F'; }
    if (x > 29 && x < 35 && y > 11) { const a = Math.abs(x + .5 - 32); if (y > 14 || a < y - 10.5) return y < 15 ? (n ? '#8E97C9' : '#B9C6F0') : a > 1.4 && x > 32 ? (n ? '#5B4B96' : '#B9A8DC') : n ? '#A98BD0' : '#EFE6FC'; } // le silo
    for (const [c, h, w, a, b] of [[70, 12, 24, '#5FA88A', '#9BE0A6'], [44, 8, 22, '#3F7F86', '#BDEBB0'], [98, 9, 18, '#3F7F86', '#BDEBB0'], [2, 9, 18, '#3F7F86', '#BDEBB0']]) if (y > 26 - h * Math.max(0, 1 - ((x - c) / w) ** 2)) return n ? mixHex(a, '#2D1A62', .5) : b;
    if (n) { if (Math.hypot(x - 78, y - 7) < 4 && Math.hypot(x - 80, y - 6) > 3.4) return '#FFF7FE'; if (hash2(x, y) % 41 === 0) return '#D9BDEE'; return y < 9 ? '#110927' : y < 17 ? '#241050' : '#4B1A72'; }
    if (Math.hypot(x + .5 - 78, y + .5 - 7) < 5) return Math.hypot(x - 77, y - 6) < 3 ? '#FFF3CC' : '#FFD98A';
    return y < 8 ? '#8FE8FF' : y < 15 ? '#B8F2FF' : y < 20 ? '#DDF8FF' : '#FFF3E0';
  },
  biblioMagique: n => (x, y) => { // une galerie de livres à perte de vue, une grande verrière et une échelle
    const B = n ? ['#7A3E6E', '#4B2A5E', '#2D1A4E'] : ['#E8A86C', '#C97F4E', '#9A5A4A'], L = n ? ['#A8329F', '#2D7FB5', '#C97F4E', '#5B2E96', '#17705F', '#7A5FB0'] : ['#FF8FE6', '#4FCBE8', '#FFC46B', '#B07AF0', '#6FD9AE', '#F08BB8'];
    if (y > 41) return y === 42 ? B[1] : (x + (y > 44 ? 7 : 0)) % 16 === 0 || y === 44 ? B[2] : B[1];
    const a = Math.abs(x + .5 - 48), arc = y < 18 ? Math.sqrt(Math.max(0, 196 - (18 - y) ** 2 * .75)) : 14; // la verrière du fond
    if (a < arc && y > 1 && y < 34) {
      if (a > arc - 1.4) return B[0]; if (a > 6 && a < 7 || y === 11 || y === 26) return n ? '#8E5BB5' : '#FFFFFF';
      if (n) return Math.hypot(x - 52, y - 7) < 3 ? '#FFF7FE' : hash2(x, y) % 17 === 0 ? '#D9BDEE' : y < 14 ? '#110927' : '#4B1A72';
      return y < 12 ? '#8FF0FF' : y < 22 ? '#BFF6FF' : '#FBE9FF';
    }
    if (a < 14 && y >= 34) return y === 34 ? B[0] : (x % 6 < 1) ? B[0] : n ? '#201246' : '#7A3E4E'; // la balustrade
    const m = x < 48 ? x : 95 - x, k = m / 17 | 0, dx = m % 17; // les rayonnages, qui rapetissent vers le fond
    if (dx < 1.5) return dx < 1 ? B[0] : B[1]; if (y < 2) return B[0];
    const r = (y - 2) % 10, e = (y - 2) / 10 | 0; if (r === 9) return B[0]; if (r === 0) return B[2];
    const col = m >> 1, h = hash2(col, e + (x < 48 ? 0 : 9)); if (r < 2 + h % 3) return n ? '#1B0E3D' : '#7A4A4A';
    return r === 5 && h % 4 === 0 ? (n ? '#FFC46B' : '#FFF7FE') : m % 2 && h % 3 ? mixHex(L[h % 6], '#2D1A62', .22) : L[h % 6];
  },
  sirenes: n => (x, y) => { // un palais de coquillages au fond de l'eau
    const N = n ? ['#D9BDEE', '#8E6BC0', '#5B3A93'] : ['#FFFFFF', '#FFD9F4', '#F0A8DC'], sol = 40 + Math.sin(x * .13) * 1.5;
    if (y > sol) return y < sol + 1 ? (n ? '#7A5FB0' : '#FFF3DC') : hash2(x, y) % 21 === 0 ? (n ? '#4FE3FF' : '#FF8FE6') : hash2(x >> 2, y) % 5 === 0 ? (n ? '#3A2476' : '#F2CFA8') : n ? '#4B2F86' : '#FFE3C2';
    for (const [c, top, w, k] of [[24, 10, 5, 0], [13, 19, 4, 1], [35, 18, 4, 1]]) { // les tours et leur coquille en guise de toit
      const dx = x + .5 - c, a = Math.abs(dx);
      if (y >= top - w - 2 && y < top && a < Math.sqrt(Math.max(0, 1 - ((top - y) / (w + 2.5)) ** 2)) * (w + 2)) { const s = Math.round(Math.atan2(dx, top - y + 3) * 5); return s % 2 ? (k ? '#4FE3FF' : '#FF4FD8') : k ? (n ? '#8FF0FF' : '#BFF6FF') : '#FF8FE6'; }
      if (y === top && a < w + 1) return N[0];
      if (y > top && y <= sol && a < w) { if (a < 1.4 && ((y - top) % 9 > 3 && (y - top) % 9 < 8)) return n ? '#FFC46B' : '#7A4FC0'; return dx < -w * .5 ? N[0] : dx > w * .4 ? N[2] : N[1]; }
    }
    if (x > 13 && x < 36 && y > 27) { const r = Math.hypot(x + .5 - 24, y - 37); if (r < 5.5) return r > 4.3 ? '#FFC46B' : n ? '#7A2380' : '#5B2E96'; return y === 28 ? N[0] : y % 4 === 0 ? N[2] : N[1]; }
    for (const [c, h, col, o] of [[4, 13, '#FF4FD8', '#A8329F'], [48, 9, '#FFA347', '#C97F4E'], [70, 14, '#B07AF0', '#7A4FC0'], [90, 18, '#FF6FB8', '#C2329F']]) { const t = sol - y, d = x - c, b = h * .28; if (t < h && (Math.abs(d) < 1.3 || t > h * .3 && t < h * .8 && Math.abs(Math.abs(d) - Math.min(b, t - h * .3)) < 1.2)) return d > 0 ? o : col; } // les coraux
    if (y > 33 + Math.sin(x * .1 + 2) * 3) return n ? '#2D3F8F' : '#5FD0EE';
    const ray = (x + y * .7) % 26 < 5 && y < 32;
    return y < 10 ? (n ? (ray ? '#35408F' : '#241F6A') : ray ? '#D9FBFF' : '#A8F0FF') : y < 24 ? (n ? (ray ? '#2D3280' : '#1F1858') : ray ? '#A8F0FF' : '#7FE4FF') : n ? '#1B1248' : '#6FDCF7';
  },
  gateaux: n => (x, y) => { // des collines de crème, un gâteau à étages, des sucettes et une rivière de chocolat
    const C = n ? ['#D9BDEE', '#A98BD0', '#7A5FB0'] : ['#FFFFFF', '#FFF0F8', '#FFD9EA'], sol = 38 + Math.sin(x * .1) * 1.4;
    if (y > 42 + Math.sin(x * .16) * .8) return y < 43.5 + Math.sin(x * .16) * .8 ? (n ? '#A8603F' : '#D9935C') : (x + y * 3) % 19 < 4 ? (n ? '#8A4B4A' : '#B5703A') : n ? '#5B2E3E' : '#94502E'; // le chocolat
    for (const [w, t, b, c, g] of [[17, 27, 39, '#FF8FE6', '#FFFFFF'], [12, 17, 27, '#FFE3B0', '#FF4FD8'], [7, 9, 17, '#8FF0FF', '#FFFFFF']]) { // le gâteau
      const d = Math.abs(x + .5 - 27); if (d > w || y < t || y >= b) continue;
      const cou = 3 + [2, 1, 3, 1, 2, 0][Math.floor((x + 60) / 2) % 6], K = n ? mixHex(c, '#4B1A72', .35) : c;
      if (y < t + cou) return n ? mixHex(g, '#4B1A72', .25) : g; if (y === b - 1) return ['#FF4FD8', '#FFC46B', '#4FE3FF', '#FFFFFF'][(x >> 1) % 4];
      return x > 27 + w * .5 ? mixHex(K, '#7A2380', .25) : x < 27 - w * .7 ? mixHex(K, '#FFFFFF', .4) : K;
    }
    for (const [c, t, r, k] of [[53, 20, 5, 0], [87, 15, 6, 1], [64, 26, 4, 2]]) { // les sucettes
      const d = Math.hypot(x + .5 - c, y + .5 - t); if (d < r) { const q = (Math.atan2(y - t, x - c) / Math.PI * 3 + d * .55 + 12) % 2; return q < 1 ? ['#FF4FD8', '#4FE3FF', '#FFC46B'][k] : n ? '#E7CFF5' : '#FFFFFF'; }
      if (Math.abs(x + .5 - c) < 1 && y >= t && y < sol + 1) return n ? '#A98BD0' : '#FFFFFF'; }
    if (y > sol) return y < sol + 1 ? C[0] : hash2(x, y) % 9 === 0 ? ['#FF4FD8', '#4FE3FF', '#FFC46B', '#B07AF0'][x % 4] : C[1];
    for (const [c, t, w, k] of [[75, 24, 17, 0], [5, 27, 13, 1], [97, 28, 12, 1], [46, 30, 12, 1]]) { const d = (x - c) / w, h = t + d * d * 16; if (y > h) return y < h + 3 + Math.sin(x * 1.1) * 1.2 ? C[0] : k ? (n ? '#8A4B8A' : '#FFB3DC') : n ? '#4B7A8A' : '#A6F0CE'; } // les collines glacées
    if (n) return (x - 73) ** 2 + (y - 8) ** 2 < 18 ? ((x - 71) ** 2 + (y - 7) ** 2 < 2 || (x - 75) ** 2 + (y - 10) ** 2 < 2 ? '#E8C48A' : '#FFE9B8') : hash2(x, y) % 37 === 0 ? ['#FFF7FE', '#FF8FE6', '#8FF0FF'][x % 3] : y < 10 ? '#150B31' : y < 20 ? '#2D1A62' : '#4B1A72';
    return y < 8 ? '#C9F6FF' : y < 16 ? '#E2F0FF' : y < 24 ? '#F6E6FF' : '#FFE3F3';
  },
  cirque: n => (x, y) => { // un grand chapiteau rayé, un petit, une caravane-guichet
    const R = n ? [['#FF4FD8', '#A8329F'], ['#D9BDEE', '#A98BD0']] : [['#FF6FC4', '#E0489F'], ['#FFFFFF', '#EADBFA']], sol = 40;
    for (const [c, top, w, bas, k] of [[27, 7, 24, 20, 7], [77, 17, 13, 26, 5]]) {
      const dx = x + .5 - c, a = Math.abs(dx), t = (y - top) / (bas - top), lw = 1 + (w - 1) * Math.pow(Math.max(0, Math.min(1, t)), 1.35), i = Math.floor((dx / Math.max(2, lw)) * k + 50);
      if (y >= top && y < bas && a < lw) return R[i % 2][dx > lw * .4 ? 1 : 0];
      if (y >= bas && y < bas + 3 && a < w + 1) return y === bas ? '#FFC46B' : (x % 4 < 2 + (bas + 2 - y)) ? '#FFC46B' : R[1][1]; // le lambrequin
      if (y >= bas + (y < bas + 3 ? 0 : 0) && y < sol && a < w - 2) {
        const e = w * .24 * (1 - Math.max(0, bas + 8 - y) * .06); // l'entrée et ses rideaux
        if (y > bas + 4 && a < e) return a > e - 1.5 ? '#FFC46B' : a > e * .5 - (y - bas) * .1 ? (n ? '#7A2380' : '#8E3FB0') : n ? '#FFC46B' : '#4B1A72';
        return R[Math.floor(dx / w * k + 50) % 2][dx > w * .4 ? 1 : 0];
      }
    }
    if (x >= 53 && x < 63 && y > 27 && y < 41) { if (y < 30) return x % 4 < 2 ? '#4FE3FF' : '#FFFFFF'; if (y > 31 && y < 36 && x > 54 && x < 61) return n ? '#FFD99A' : '#4B1A72'; if (y === 36) return '#FFC46B'; if (y > 38) return Math.hypot(x - 58, y - 41) < 2.6 ? '#2D1A62' : n ? '#241050' : '#6FD9AE'; return n ? '#7A5FB0' : '#D9BDEE'; }
    if (y >= sol) { const r = Math.abs(x - 28) < 5 + (y - sol) * 1.6; return y === sol && !r ? (n ? '#22A783' : '#A6F0CE') : r ? (hash2(x, y) % 9 === 0 ? (n ? '#8E5BB5' : '#FFFFFF') : n ? '#5B3A93' : '#FFE3C2') : hash2(x, y) % 23 === 0 ? ['#FF4FD8', '#FFC46B', '#4FE3FF'][x % 3] : hash2(x >> 1, y) % 6 === 0 ? (n ? '#0F4D4C' : '#4FCB9C') : n ? '#17705F' : '#6FD9AE'; }
    if (y > 33 + Math.sin(x * .11) * 3) return n ? '#2D1A62' : '#B8E8DC';
    if (n) return (x - 88) ** 2 + (y - 7) ** 2 < 13 ? '#FFF7FE' : hash2(x, y) % 43 === 0 ? '#D9BDEE' : y < 11 ? '#110927' : y < 23 ? '#241050' : '#4B1A72';
    if ((x - 88) ** 2 + (y - 7) ** 2 < 13) return '#FFD99A';
    return y < 9 ? '#8FF0FF' : y < 18 ? '#BFF6FF' : y < 27 ? '#D9F7FF' : '#FFE3F8';
  },
  fabrique: n => (x, y) => { // une fabrique posée sur une mer de nuages, un tapis roulant qui en sort
    const M = n ? ['#7A5FB0', '#5B3A93', '#3A2476'] : ['#FFD9F4', '#FFB3DC', '#E089BE'], mer = 40 + Math.sin(x * .35) * 1.5 + Math.sin(x * .13 + 1) * 1.5;
    if (y > mer) return y < mer + 2 ? (n ? '#D9BDEE' : '#FFFFFF') : hash2(x >> 2, y >> 1) % 4 === 0 ? (n ? '#5B3A93' : '#E7DBF7') : n ? '#7A5FB0' : '#F8F1FF';
    if (x >= 35 && x < 74 && y >= 33 && y < 37) return y === 33 ? (n ? '#4FE3FF' : '#8E5BB5') : y === 36 ? (n ? '#150B31' : '#5B2E96') : n ? '#35206F' : '#A98BD0'; // le tapis
    if ((x === 46 || x === 58 || x === 70) && y > 36) return n ? '#35206F' : '#A277C8';
    for (const [c, w, t, k] of [[9, 3, 9, 0], [20, 4, 4, 1], [30, 3, 11, 2]]) { // les cheminées en trompette
      const f = y < t + 3 ? w + 2.2 - (y - t) * .7 : w, d = x + .5 - c, C = [['#4FE3FF', '#2D9FC5', '#BFF6FF'], ['#FFC46B', '#D98F3E', '#FFE3B0'], ['#B07AF0', '#7A4FC0', '#D9BDEE']][k];
      if (y >= t && y < 23 && Math.abs(d) < f) return y === t ? '#FFFFFF' : d < -f * .4 ? C[2] : d > f * .35 ? C[1] : C[0]; }
    if (x >= 3 && x < 37 && y >= 20) { // l'atelier
      if (y < 22) return y === 20 ? '#FFFFFF' : M[2];
      const r = Math.hypot(x - 12, y - 30); if (r < 5.5) return r > 4.3 ? (n ? '#FFC46B' : '#8E3FB0') : x === 12 || y === 30 ? (n ? '#E8943A' : '#FFFFFF') : n ? '#FFD99A' : '#8FF0FF'; // la grande vitre
      if (x > 24 && y > 26) return x === 25 || y === 27 ? (n ? '#FFC46B' : '#8E3FB0') : y > 32 ? (n ? '#201246' : '#5B2E96') : (x + y) % 4 === 0 ? '#FFC46B' : n ? '#201246' : '#7A2380'; // la bouche du tapis
      if ((x === 20 || x === 22) && (y === 25 || y === 35)) return M[2];
      return x === 3 ? '#FFFFFF' : x > 34 ? M[2] : y % 7 === 0 ? M[1] : M[0];
    }
    if (n) return (x - 84) ** 2 + (y - 9) ** 2 < 17 && (x - 86) ** 2 + (y - 8) ** 2 > 13 ? '#FFF7FE' : hash2(x, y) % 39 === 0 ? '#D9BDEE' : y < 12 ? '#110927' : y < 25 ? '#241050' : '#4B1A72';
    const l = Math.hypot(x - 84, y - 10); if (l < 5) return l < 3 ? '#FFFFFF' : '#FFD99A';
    return y < 10 ? '#7FE4FF' : y < 20 ? '#A8ECFF' : y < 30 ? '#CDF5FF' : '#FBE9FF';
  },
  marcheFlottant: n => (x, y) => { // des maisons sur pilotis, des palmiers et une large rivière
    const eau = 26;
    for (const [hx, w, t, c] of [[3, 15, 14, '#FF8FE6'], [22, 12, 16, '#FFC46B'], [57, 14, 13, '#4FE3FF'], [76, 16, 15, '#B07AF0']]) {
      const m = hx + (w - 1) / 2, a = Math.abs(x - m), mur = n ? mixHex(c, '#241050', .7) : mixHex(c, '#FFFFFF', .4), b = t - (w / 2 + 2 - a) * .55;
      if (a <= w / 2 + 2 && y >= b - 1 && y < b + 2 && y <= t + 1) return y < b ? (n ? '#C97F4E' : '#E8A25C') : n ? '#7A3E4E' : '#B5703A'; // le toit de palme
      if (x < hx || x >= hx + w || y < b) continue;
      if (y < 23) { for (const fx of [hx + 3, hx + w - 4]) if (Math.abs(x - fx) < 2 && y > t + 2 && y < t + 6) return n ? '#FFD99A' : '#4B1A72'; if (a < 1.5 && y > t + 3) return n ? '#FFC46B' : '#7A2380'; return y % 2 ? mur : mixHex(mur, n ? '#110927' : '#7A2380', .12); }
    }
    if (y === 23 && (x > 1 && x < 36 || x > 55 && x < 94)) return n ? '#A98BD0' : '#FFF3DC'; if (y > 23 && y < 29 && (x > 1 && x < 36 || x > 55 && x < 94) && x % 6 === 3) return n ? '#4B2F86' : '#8A4B6A'; // le ponton
    for (const [px, t] of [[40, 9], [52, 12], [95, 10]]) { const dx = x - px, a = Math.abs(dx); if (a <= 9 && a > 0 && Math.abs(y - t - a * a * .06 + (a % 4 < 2 ? 0 : 1)) < 1.2 || a < 7 && Math.abs(y - t + 2 - a * .1 + (a > 3 ? -a * .3 : 0)) < .9) return n ? '#17705F' : dx < 0 ? '#4FCB9C' : '#22A783'; if (Math.abs(dx - Math.sin(y * .2)) < 1 && y > t && y < eau) return n ? '#5B2E5E' : '#B5703A'; }
    if (y >= eau) { if (y === eau) return n ? '#7A5FB0' : '#FFFFFF'; return (n ? ['#4B1A72', '#35206F', '#241050'] : ['#8BEBDC', '#6FDCD8', '#55CBD6'])[Math.min(2, (y - eau) / 7 | 0)]; }
    if (y > 20 + Math.sin(x * .15) * 2) return n ? '#0F4D4C' : '#8BD9BE';
    if (n) return (x - 47) ** 2 + (y - 5) ** 2 < 10 ? '#FFF7FE' : hash2(x, y) % 41 === 0 ? '#D9BDEE' : y < 8 ? '#110927' : y < 15 ? '#241050' : '#4B1A72';
    return (x - 47) ** 2 + (y - 5) ** 2 < 10 ? '#FFFFFF' : y < 6 ? '#FFD99A' : y < 11 ? '#FFE3C2' : y < 16 ? '#FFD9E4' : '#FFD9F4';
  },
  champignons: n => (x, y) => { // des champignons géants, une maison dans le plus gros
    const G = n ? ['#17705F', '#0F4D4C', '#22A783'] : ['#6FD9AE', '#4FCB9C', '#A6F0CE'];
    const sol = 41 + Math.round(1.5 * Math.sin(x * .09 + 1));
    if (y >= sol) return hash2(x, y) % 31 === 0 ? ['#FF4FD8', '#FFC46B', '#4FE3FF'][x % 3] : y === sol ? G[2] : hash2(x >> 1, y) % 6 === 0 ? G[1] : G[0];
    const [cx, , , , , , ] = CHAMPIS[2];
    if ((x - cx) ** 2 / 16 + Math.max(0, 33 - y) ** 2 / 14 <= 1 && y > 29) return x === cx + 2 && y === 36 ? '#FFC46B' : Math.abs(x - cx) > 3 || y < 31 ? (n ? '#4B1A72' : '#7A2380') : n ? '#A8487F' : '#C97F4E'; // la porte ronde
    for (const wx of [cx - 3, cx + 3]) { const d = Math.max(Math.abs(x - wx), Math.abs(y - 23)); if (d <= 1 && wx > cx) return n ? '#FFD99A' : '#8FF0FF'; if (d === 2 && wx > cx) return n ? '#4B1A72' : '#7A2380'; }
    for (const [c, top, w, h, p, , k] of [...CHAMPIS].reverse()) {
      const dx = x + .5 - c, C = (n ? [['#FF4FD8', '#A8329F', '#FF8FE6'], ['#4FE3FF', '#2D7FB5', '#BFF6FF'], ['#B07AF0', '#5B2E96', '#D9BDEE']] : [['#FF6FB8', '#D9489A', '#FFB3DC'], ['#6FDCF2', '#3FAFD0', '#CFF8FF'], ['#B58AE0', '#8E5BB5', '#E0C8F5']])[k];
      const q = (dx / w) ** 2 + ((top + h - y) / h) ** 2;
      if (y >= top && y < top + h && q < 1) {
        for (const [a, b, r] of [[-.5, .62, .17], [.12, .3, .2], [.6, .7, .13], [-.12, .82, .1]]) if (Math.hypot(dx - a * w, (y - top - b * h) * 1.2) < r * w) return n ? '#FFF7FE' : '#FFFFFF';
        return q > .8 && dx < 0 && y < top + h * .7 ? C[2] : dx > w * .45 || y > top + h - 2 ? C[1] : C[0];
      }
      if (y >= top + h && y < top + h + 2 && Math.abs(dx) < w - 1 - (y - top - h) * 3) return (x & 1) ? (n ? '#D9BDEE' : '#FFE9F6') : n ? '#8E5BB5' : '#E7CFF5'; // les lamelles
      const f = p * (1 + Math.max(0, y - 30) * .02 + (y < top + h + 6 ? .12 : 0));
      if (y >= top + h && Math.abs(dx) < f) return dx < -f * .55 ? (n ? '#A98BD0' : '#FFFFFF') : dx > f * .4 ? (n ? '#5B3A93' : '#D9BDEE') : n ? '#7A5FB0' : '#F5E6FD';
    }
    for (const [c, top, w] of [[8, 22, 7], [33, 19, 9], [51, 24, 8], [70, 21, 8], [90, 17, 9]]) if ((((x - c) / w) ** 2 + ((top + 5 - y) / 5) ** 2 < 1 && y < top + 5) || Math.abs(x - c) < 1.5 && y > top) return n ? '#3A2476' : '#D2B2E9'; // au loin
    if (y > 33 + Math.sin(x * .2) * 2) return n ? '#2D1A62' : '#B8E8DC';
    return (n ? ['#110927', '#1B0E3D', '#241050', '#35206F'] : ['#BFF6FF', '#D9F7FF', '#FBE9FF', '#FFD9F4'])[Math.min(3, y / 10 | 0)];
  },
  dragon: n => (x, y) => { // un château sur sa colline, des montagnes et une route
    const col = 35 - 5 * Math.exp(-(((x - 26) / 20) ** 2)) + Math.max(0, x - 60) * .05, M = n ? ['#7A5FB0', '#4B2F86', '#35206F', '#201246'] : ['#FFF7FE', '#EADBFA', '#D2B2E9', '#A277C8'];
    const R = [['#FF4FD8', '#A8329F', '#FF8FE6'], ['#4FE3FF', '#2D7FB5', '#BFF6FF'], ['#FFC46B', '#C97F4E', '#FFE3B0']];
    for (const [tx, ty, w, k] of TOURS) {
      const m = tx + (w - 1) / 2, d = Math.abs(x - m), h = w + 1;
      if (y >= ty - h && y < ty && d <= (y - ty + h) * .55 + .5) return R[k][x < m - 1 ? 2 : x > m + 1 ? 1 : 0];
      if (x < tx || x >= tx + w || y < ty || y > col) continue;
      if (Math.abs(x - m) < 1 && [3, 4, 5, 11, 12, 13].includes(y - ty)) return n ? (y % 2 ? '#FFC46B' : '#FFD99A') : '#7A2380';
      if (y === ty + 1) return M[3];
      return y % 4 === 3 && (x + y) % 3 ? M[2] : x === tx ? M[0] : x >= tx + w - 2 ? M[2] : M[1];
    }
    if (x >= 9 && x < 42 && y >= 21 && y <= col) { // le rempart crénelé
      if (y < 23) return x % 4 < 2 ? M[0] : '';
      const p = Math.hypot(x - 25.5, Math.max(0, 28 - y)); if (p < 3.4 && y > 24) return p > 2.5 ? M[3] : (x + y) % 2 ? (n ? '#110927' : '#4B1A72') : n ? '#C97F4E' : '#A8603F'; // la herse
      return y === 23 ? M[0] : y % 3 === 0 ? M[2] : (x + (y / 3 | 0) * 2) % 5 === 0 ? M[2] : M[1];
    }
    if (y > col) { // la colline, la route, des buissons
      const r = 25.5 + (y - 31) * 1.4 + Math.sin(y * .5) * 2.5; if (Math.abs(x - r) < 1.4 + (y - 31) * .16) return n ? '#7A5FB0' : '#FFE3B0';
      return y < col + 1 ? (n ? '#22A783' : '#A6F0CE') : hash2(x, y) % 37 === 0 ? ['#FF4FD8', '#FFC46B', '#FFFFFF'][x % 3] : hash2(x >> 1, y >> 1) % 6 === 0 ? (n ? '#0F4D4C' : '#4FCB9C') : n ? '#17705F' : '#6FD9AE';
    }
    const p1 = 12 + Math.abs((x + 200 - 73) % 34 - 17) * -.9 + 14, p = 11 + Math.min(Math.abs(x - 72) * .85, Math.abs(x - 91) * .9 + 5, Math.abs(x - 55) * .9 + 8); // les pics
    if (y > p) return y < p + 3 + hash2(x, 4) % 3 ? (n ? '#A98BD0' : '#FFFFFF') : (x > 72 && x < 81 || x > 91 || x > 55 && x < 61) ? (n ? '#2D1A62' : '#B58AD6') : n ? '#35206F' : '#C9A6E4';
    if (n) { const m = (x - 56) ** 2 + (y - 8) ** 2; return m < 17 ? (m < 13 && hash2(x, y) % 6 === 0 ? '#E7CFF5' : '#FFF7FE') : m > 40 && hash2(x, y) % 37 === 0 ? '#D9BDEE' : y < 10 ? '#110927' : y < 20 ? '#241050' : '#4B1A72'; }
    if ((x - 56) ** 2 + (y - 8) ** 2 < 14) return '#FFD99A';
    return y < 8 ? '#8FF0FF' : y < 16 ? '#BFF6FF' : y < 24 ? '#D9F7FF' : '#FFD9F4';
  },
  orbite: n => (x, y) => { // le noir de l'espace, une lueur sur l'horizon (la Terre tourne : PXANIM.orbite)
    const h = terreHaut(x) - y; if (h < 1.2) return n ? '#BFF6FF' : '#FFFFFF'; if (h < 3) return n ? '#2D7FB5' : '#8FF0FF'; if (h < 5.5) return n ? '#35206F' : '#7FB0F0';
    const r = Math.hypot(x - 84, y - 8); // la lune
    if (r < 5) return Math.hypot(x - 82, y - 7) < 1.3 || Math.hypot(x - 86, y - 10) < 1 ? '#C9A6E4' : x > 85 ? '#D9BDEE' : '#FFF7FE';
    if (hash2(x, y) % 43 === 0 && r > 7) return ['#FFFFFF', '#BFF6FF', '#FFD99A', '#FF8FE6'][hash2(y, x) % 4];
    const v = Math.sin(x * .07 + y * .16) + Math.sin(x * .03 - y * .11 + 2); return n ? (v > 1 ? '#241050' : '#110927') : v > 1 ? '#4B1A72' : v > 0 ? '#35206F' : '#2D1A62';
  },
  noel: n => (x, y) => { // des maisons sous la neige, un grand sapin et un bonhomme de neige
    const sol = 39 + Math.round(Math.sin(x * .08) * 1.4), N = n ? ['#D9BDEE', '#A98BD0', '#7A5FB0'] : ['#FFFFFF', '#F1E2FA', '#DCC6F0'];
    const d = Math.abs(x - 32), k = sapinDemi(y); // le sapin
    if (y >= 5 && y < 9 && d + Math.abs(y - 7) < 3) return d + Math.abs(y - 7) < 1.5 ? '#FFFFFF' : '#FFC46B';
    if (d <= k) return (y - 9) % 9 === 8 || y > 37 ? N[d % 3 ? 0 : 1] : (y - 9) % 9 < 2 && y > 12 ? (n ? '#0F4D4C' : '#17705F') : x < 31 ? (n ? '#22A783' : '#4FCB9C') : n ? '#17705F' : '#22A783';
    if (d < 2 && y > 37 && y < sol + 1) return '#8A4B4A';
    for (const [cx, cy, r] of [[52, 38, 4.4], [52, 31.5, 3.2]]) { const q = Math.hypot(x - cx, y - cy); if (q < r) return y === 31 && (x === 51 || x === 53) || x === 52 && (y === 36 || y === 39) ? '#2D1A62' : y === 32 && x > 51 && x < 55 ? '#FFA347' : y === 34 ? '#FF4FD8' : x < cx - r * .3 ? N[0] : x > cx + r * .4 ? N[2] : N[1]; }
    if (y > 25 && y < 29 && Math.abs(x - 52) < (y === 28 ? 4 : 2.5)) return y === 27 ? '#FF4FD8' : n ? '#110927' : '#4B1A72'; // son chapeau
    for (const [hx, hy, w, c] of NOEL_MAISONS) {
      const m = hx + (w - 1) / 2, a = Math.abs(x - m), b = hy - (w / 2 + 1 - a) * .85, mur = n ? mixHex(c, '#241050', .62) : mixHex(c, '#FFFFFF', .35);
      if (x >= hx + w - 4 && x < hx + w - 1 && y > hy - 8 && y < b) return y < hy - 5 ? N[0] : n ? '#7A2380' : '#A8487F';
      if (a <= w / 2 + 1 && y >= b - 1 && y < b + 2) return N[y < b ? 0 : 1];
      if (x < hx || x >= hx + w || y < b || y > sol) continue;
      const F = n ? '#FFD99A' : '#8FF0FF';
      for (const fx of [hx + 3, hx + w - 4]) { const q = Math.max(Math.abs(x - fx), Math.abs(y - hy - 4)); if (q < 2) return x === fx || y === hy + 4 ? (n ? '#E8943A' : '#FFFFFF') : F; if (y === hy + 6 && Math.abs(x - fx) < 3) return N[0]; }
      if (a < 1.6 && y > sol - 6) return n ? '#4B1A72' : '#7A2380';
      if (a < 1.6 && y > hy - 3 && y < hy) return F;
      return y % 3 === 0 ? mixHex(mur, n ? '#110927' : '#7A2380', .2) : mur;
    }
    if (y >= sol) return y === sol ? N[0] : hash2(x, y) % 17 === 0 ? N[0] : hash2(x >> 2, y) % 5 === 0 ? N[2] : N[1];
    for (const [cx, t] of [[20, 25], [43, 27], [60, 23], [79, 20], [95, 21]]) if (y > t && Math.abs(x - cx) < (y - t) * .42) return (y - t) % 5 < 2 ? N[1] : n ? '#1D4A5E' : '#8BD9BE'; // sapins au loin
    if (y > 29 + 3 * Math.sin(x * .07 + 2)) return n ? '#4B2F86' : '#E7CFF5';
    if (n) { const m = Math.hypot(x - 66, y - 9); return m < 5 ? '#FFF7FE' : m < 6.5 ? '#4B2F86' : hash2(x, y) % 41 === 0 ? '#D9BDEE' : y < 9 ? '#110927' : y < 19 ? '#241050' : '#35206F'; }
    return y < 8 ? '#A8ECFF' : y < 16 ? '#C9F6FF' : y < 24 ? '#E6EFFF' : '#FBE9FF';
  },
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
  dinosaures: n => { // une vallée préhistorique : volcan, montagnes en brume, jungle, fougère arborescente, frondes au premier plan (diplodocus, petit, ptérosaure, lueurs : PXANIM.dinosaures)
    const verts = n ? ['#2F4A7A', '#1E2A55', '#2D1A62', '#4FE3B0'] : ['#3FD3A2', '#1D9675', '#8FF0D0', '#A8F7DD'], feuilles = {};
    const fronde = (x0, y0, L, r, c, tombe = .1) => { for (const d of [-1, 1]) for (let i = 1; i <= L; i++) { const x = x0 + d * i, y = Math.round(y0 - r * i + tombe * i * i); feuilles[x + ',' + y] = c; if (i > 1 && i < L) { feuilles[x + ',' + (y + 1)] = c === 0 ? 1 : c; if (i % 2 && i < L - 1) feuilles[x + ',' + (y + 2)] = 1; } } };
    for (const y of [4, 5, 6, 7, 8]) feuilles['4,' + y] = 0; fronde(4, 8, 12, .3, 0, .06); fronde(4, 7, 9, .9, 0, .12); fronde(4, 6, 5, 1.3, 0, .25); // la cime que broute le diplodocus
    for (const [x, y0, k] of [[1, 47, .8], [64, 45, .9], [76, 46, 1.1], [90, 45, 1]]) for (const [d, h] of [[3, 15], [-4, 14], [7, 12], [-8, 11], [11, 7], [-11, 7]]) for (let i = 0; i <= 24; i++) { // les fougères : des frondes en éventail qui retombent, pointe claire
      const t = i / 24, px = Math.round(x + d * k * t), py = Math.round(y0 - h * k * Math.sin(t * 2.1)); feuilles[px + ',' + py] = t > .86 ? 3 : t > .3 ? 0 : 1; feuilles[px + ',' + (py + 1)] ??= 1;
    }
    const jungle = Array.from({ length: 96 }, (_, x) => 29 - Math.round(Math.abs(Math.sin(x * .33)) * 2.4 + Math.abs(Math.sin(x * .12 + 1)) * 2));
    return (x, y) => {
      const c = feuilles[x + ',' + y]; if (c !== undefined) return verts[c];
      if (y > 8 && y < 41 && Math.abs(x - 4) <= (y > 36 ? 2 : 1)) return (y + (x === 4 ? 1 : 0)) % 4 === 0 ? (n ? '#110927' : '#7A2380') : n ? '#2D1A62' : x < 4 ? '#C08A6A' : '#A0607A'; // le tronc écailleux
      if (n) for (const [lx, ly, lc] of DINO_LUMIERES) { if (y === ly - 3 && Math.abs(x - lx) <= 1 || y === ly - 2 && Math.abs(x - lx) === 1) return lc; if (x === lx && y > ly - 3 && y <= ly) return '#22A783'; } // champignons et fleurs qui luisent
      if (y >= 38) { // la prairie
        if (y === 38 && hash2(x, 8) % 3 === 0) return n ? '#2D1A62' : '#22A783';
        const h = hash2(x, y); if (!n && h % 37 === 0) return ['#FF4FD8', '#FFF7FE', '#FFC46B'][h % 3];
        return h % 8 === 0 ? (n ? '#2D1A62' : '#4FE3B0') : n ? '#201246' : y > 41 ? '#6FE9BF' : '#8FF0D0';
      }
      if (y >= 35) return n ? '#1B0F3C' : y === 35 && hash2(x, 4) % 2 ? '#3FC79A' : '#5FDDB0';
      if (y >= jungle[x]) return y === jungle[x] ? (n ? '#35206F' : '#8FE8CC') : hash2(x, y) % 7 === 0 ? (n ? '#241050' : '#5FCFAE') : n ? '#150B31' : '#45B894'; // la jungle
      const v = dinoVolcan(y), dv = x - 58;
      if (y >= 11 && Math.abs(dv) <= v) { // le volcan et ses coulées
        if (y === 11) return n ? '#FFC46B' : '#FF8FE6';
        const l = Math.round(Math.sin(y * .7) * 1.2); if (dv === l || y > 14 && dv === l - Math.round((y - 14) * .6) || y === 12 && Math.abs(dv) < 2) return y % 4 ? '#FF4FD8' : '#FFC46B';
        return dv > (y - 11) * .3 ? (n ? '#2D1A62' : '#8FA6DB') : dv < -v + 1.6 ? (n ? '#7A2380' : '#F1F4FF') : n ? '#4B1A72' : '#B9CBF0';
      }
      const mt = 21 - Math.round(Math.abs((x + 6) % 34 - 17) * -.35 + 5.5 + Math.sin(x * .5) * .8);
      if (y >= mt + 3) return n ? '#35206F' : y < mt + 5 ? '#E7DDF8' : '#CFE9F3'; // les montagnes en brume
      const m = (x - 27) ** 2 + (y - 6) ** 2;
      if (n) return m <= 9 && (x - 29) ** 2 + (y - 5) ** 2 > 6 ? '#FFF7FE' : hash2(x, y) % 29 === 0 ? '#E7CFF5' : y < 7 ? '#110927' : y < 14 ? '#241050' : '#4B1A72';
      if (m <= 8) return m <= 2 ? '#FFF7FE' : '#FFD99A';
      return y < 5 ? '#4FE3FF' : y < 10 ? '#8FF0FF' : y < 15 ? '#BFF6FF' : '#FBE9FF';
    };
  },
  cinePleinAir: n => { // une grande toile devant une colline boisée, deux autos rétro et un plaid vus de dos, la cabine du projecteur (film, faisceau, public, vendeur, étoile filante, ballons : PXANIM.cinePleinAir)
    const [X, Y, L, H] = CINE_ECRAN, colline = x => 24 - Math.round(Math.sin(Math.max(0, Math.min(1, (x - 20) / 76)) * Math.PI) * 9 - Math.sin(x * .2) * .6);
    const auto = { v: n ? '#35206F' : '#BFF6FF', R: '#FF4FD8', P: '#FFF7FE', k: n ? '#C9A6E4' : '#E7CFF5', w: n ? '#110927' : '#4B1A72' };
    return (x, y) => {
      for (const [ax, ay, c, l, s] of CINE_AUTOS) { const k = AUTO_DOS[y - ay]?.[x - ax]; if (k && k !== '.') { if (k === 'R') return c === '#FF4FD8' ? '#FFC46B' : '#FF4FD8'; return auto[k] || (n ? mixHex({ c, l, s }[k], k === 's' ? '#241050' : '#7A2380', .4) : { c, l, s }[k]); } }
      if (y >= 38 && y <= 42 && x >= 18 - (y - 38) && x <= 39 + (y - 38)) return y === 42 ? (n ? '#4B1A72' : '#C04BB5') : (x + y >> 1) % 3 === 0 ? (n ? '#8E5BB5' : '#FFF7FE') : y % 3 === 0 ? (n ? '#4B1A72' : '#FF8FE6') : n ? '#7A2380' : '#FF4FD8'; // le plaid à carreaux
      if (y >= 25 && y <= 40 && x >= 63 && x <= 74) { // la cabine du projecteur, son auvent rayé
        if (y <= 26) return (x >> 1) % 2 ? '#FF4FD8' : n ? '#C9A6E4' : '#FFF7FE';
        if (x >= 65 && x <= 67 && y >= 27 && y <= 29) return n ? '#FFF7FE' : LINE;
        if (x >= 70 && x <= 72 && y >= 32) return n ? '#150B31' : '#8E5BB5';
        return x === 63 || x === 74 ? (n ? '#201246' : '#C9A6E4') : n ? '#35206F' : '#FBE9FF';
      }
      if (x >= X - 1 && x <= X + L && y >= Y - 1 && y <= Y + H) { // la toile et son cadre
        if (x < X || y < Y || x >= X + L || y >= Y + H) return n ? '#7A2380' : '#4B1A72';
        const a = x - X, b = y - Y; if (n) return '#E7CFF5'; // de jour : une image fixe, claire (soleil et collines)
        if ((a - 27) ** 2 + (b - 6) ** 2 <= 10) return '#FFE9C7';
        return b >= 13 + Math.round(Math.sin(a * .25) * 2) ? '#D9F7EC' : b >= 11 - Math.round(Math.sin(a * .16 + 1) * 3) ? '#EBDDF8' : a + b < 7 || a + b > 9 && a + b < 11 ? '#FFFFFF' : '#F4FBFF';
      }
      if (y > Y + H && y < 33 && (x === X + 3 || x === X + 4 || x === X + L - 5 || x === X + L - 4 || (y === 28 && x > X + 3 && x < X + L - 4))) return n ? '#150B31' : '#7A2380'; // ses pieds
      for (let i = 0; i < 8; i++) { const [x0, y0] = CINE_GUIRLANDE[i], [x1, y1] = CINE_GUIRLANDE[i + 1]; if (x >= x0 && x <= x1 && y === Math.round(y0 + (y1 - y0) * (x - x0) / (x1 - x0))) return n ? '#8E5BB5' : '#7A2380'; } // le fil de la guirlande
      if (x === 48 && y > 8 && y < 33) return n ? '#150B31' : '#7A2380';
      if (y >= 30) { const h = hash2(x, y); return y === 30 && h % 2 || h % 9 === 0 ? (n ? '#2D1A62' : '#4FE3B0') : n ? '#201246' : '#8FF0D0'; } // le pré
      for (const [px, py] of [[2, 19], [54, 13], [60, 11], [79, 9], [86, 11], [92, 15]]) if (y >= py && y < py + 10 && Math.abs(x - px) <= ((y - py) % 4 + (y - py >> 2)) * .8 || x === px && y >= py && y < py + 13) return n ? (x > px ? '#110927' : '#150B31') : x > px ? '#22A783' : '#3FC79A'; // les sapins
      const c = colline(x);
      if (y >= c) return y === c ? (n ? '#4B1A72' : '#BFF6DD') : hash2(x, y) % 11 === 0 ? (n ? '#35206F' : '#6FE9BF') : n ? '#2D1A62' : '#7FE6C4'; // la colline
      if (n) return hash2(x, y) % 31 === 0 ? '#FFF7FE' : y < 5 ? '#110927' : y < 11 ? '#241050' : y < 18 ? '#4B1A72' : '#7A2380';
      return y < 5 ? '#4FE3FF' : y < 10 ? '#8FF0FF' : y < 16 ? '#BFF6FF' : '#FBE9FF';
    };
  },
  fjord: n => { // un chenal entre deux falaises enneigées, quatre maisons de bois sur pilotis, leur ponton et leur reflet, une cascade fine (fumée, ferry, pêcheur, rides : PXANIM.fjord)
    const roche = n ? ['#35206F', '#2D1A62', '#201246'] : ['#C9A6E4', '#B58AD6', '#A277C8'], neige = n ? ['#A98BD0', '#7A5FB0'] : ['#FFFFFF', '#E7CFF5'], H = FJORD_CRETE;
    const maison = (x, y) => { for (const [hx, w, top, c] of FJORD_MAISONS) {
      const m = hx + (w - 1) / 2, toit = Math.abs(x - m), mur = n ? mixHex(c, '#241050', .72) : c, bas = Math.ceil(top - 1 - ((w + 1) / 2 - toit)); // ligne de toit sous la neige
      if (x >= hx + w - 2 && x < hx + w && y >= top - 6 && y < bas) return y === top - 6 ? neige[0] : n ? '#150B31' : '#7A2380'; // la cheminée
      if (toit <= (w + 1) / 2 && y >= bas - 1 && y <= bas + 1 && y <= top) return y < bas + 1 ? neige[y === bas && x > m ? 1 : 0] : n ? '#150B31' : '#7A2380';
      if (x < hx || x >= hx + w || y < bas || y > 28) continue;
      const v = (a, b, l, h) => x >= a && x < a + l && y >= b && y < b + h, F = n ? (y % 2 ? '#FFC46B' : '#FFD99A') : '#7A2380';
      if (v(hx + 2, top + 2, 2, 3) || v(hx + w - 4, top + 2, 2, 3)) return w % 2 || n || y > top + 2 ? F : '#4B1A72';
      if (y === top + 5 && x > hx && x < hx + w - 1) return n ? '#7A5FB0' : '#FFF7FE'; // l'appui des fenêtres
      if (v(Math.floor(m), top - 2, w % 2 || 2, 1)) return F;
      if (x === hx || x === hx + w - 1) return n ? '#7A5FB0' : '#FFF7FE';
      return y % 2 ? mixHex(mur, n ? '#110927' : '#7A2380', .14) : mur; // les planches
    } };
    const decor = (x, y) => {
      const c = maison(x, y); if (c) return c;
      const h = H[x];
      if (y >= h && y < 27) { // les falaises : arête, faces, neige en coulées
        const pente = H[Math.min(95, x + 2)] - H[Math.max(0, x - 2)], s = pente > 1 ? 1 : 0;
        if (y - h < 3 + hash2(x >> 1, 9) % 5 - (x > 34 && x < 60 ? 2 : 0)) return neige[s];
        if (x === 64 || x === 65 && y > 17) return n ? '#4FE3FF' : (x + y) % 3 ? '#4FE3FF' : '#FFFFFF'; // la cascade
        return hash2(x, y >> 2) % 9 === 0 ? neige[1] : roche[hash2(x >> 1, y >> 3) % 4 === 0 ? 2 : s];
      }
      const l = 21 - Math.round(4 * Math.max(0, 1 - Math.abs(x - 49) / 8)); // un sommet au bout du chenal
      if (y >= l && y < 27) return y < l + 2 ? (n ? '#7A5FB0' : '#FFFFFF') : n ? '#4B1A72' : '#E7CFF5';
      if (n) { const m = (x - 42) ** 2 + (y - 7) ** 2; return m <= 9 && (x - 44) ** 2 + (y - 6) ** 2 > 6 ? '#FFF7FE' : m > 30 && hash2(x, y) % 29 === 0 ? '#D9BDEE' : y < 6 ? '#110927' : y < 13 ? '#241050' : '#4B1A72'; }
      const m = (x - 42) ** 2 + (y - 10) ** 2; if (m <= 9) return m <= 3 ? '#FFFFFF' : '#FFD99A';
      return y < 5 ? '#8FF0FF' : y < 11 ? '#BFF6FF' : y < 17 ? '#D9F7FF' : '#FBE9FF';
    };
    return (x, y) => {
      if (y < 29 && y < 27) return decor(x, y);
      if (y < 29) { const c = maison(x, y); if (c) return c; }
      if (x <= 46 && y === 29) return n ? '#7A5FB0' : '#FFF7FE'; // le quai et le ponton
      if (x <= 46 && y === 30) return n ? '#201246' : '#8A3478';
      if (x <= 46 && y <= 33 && x % 5 === 1) return n ? '#150B31' : '#7A2380'; // les pilotis
      const eau = n ? (y < 31 ? '#35206F' : y < 38 ? '#201246' : '#150B31') : y < 31 ? '#BFF6FF' : y < 38 ? '#8FF0FF' : '#6FE9FF';
      if (y < 32) return x <= 46 && y > 30 ? (n ? '#110927' : '#4FCBE8') : eau;
      const rx = x + (y % 4 === 1 ? 1 : y % 4 === 3 ? -1 : 0), src = 29 - Math.round((y - 32) * 1.15), c = rx >= 0 && rx < 96 && maison(rx, src); // le reflet, brisé par les rides
      if (c) return y % 5 === 4 ? eau : mixHex(c, eau, y < 38 ? .4 : .58);
      if (Math.abs(x - 43 - hash2(y, 5) % 3 + 1) <= 1 + hash2(y, 6) % 2 && y % 2) return n ? '#D9BDEE' : '#FFFFFF';
      return hash2(x >> 1, y) % 17 === 0 ? (n ? '#35206F' : '#D9F7FF') : eau;
    };
  },
  pirates: n => { // un rocher en forme de crâne dont la bouche est une grotte, la plage, la crique et sa falaise au loin, un palmier (galion, coffre, perroquet, pirate, pieuvre : PXANIM.pirates)
    const roc = n ? ['#4B1A72', '#35206F', '#201246'] : ['#E7CFF5', '#C9A6E4', '#A277C8'], trou = n ? '#110927' : '#4B1A72';
    return (x, y) => {
      const sable = 35 + Math.round(((x - 8) / 13) ** 2 * (x > 8 ? 1 : 0) * .55 + Math.sin(x * .5) * .6), dc = ((x - 9) / 10) ** 2 + ((y - 16) / 9.5) ** 2; // le crâne
      if (y >= sable) return y === sable && x > 12 ? (n ? '#A98BD0' : '#FFFFFF') : hash2(x, y) % 11 === 0 ? (n ? '#5E3A98' : '#FFB04F') : n ? '#4A2C86' : y === sable + 1 && x > 12 ? '#FFC46B' : '#FFD99A';
      if (dc <= 1 || y > 20 && x <= 17 - (y > 24 && y < 31 ? 1 : 0)) {
        const oe = Math.min((x - 5) ** 2 + (y - 16) ** 2 * .9, (x - 13) ** 2 + (y - 16) ** 2 * .9);
        if (oe <= 6) return n && oe <= 2 ? '#FFC46B' : n && oe <= 4 ? '#A8487F' : trou; // les orbites, éclairées la nuit
        if (y >= 20 && y <= 22 && Math.abs(x - 9) <= (y - 20) / 2 + .2) return trou;
        if (y >= 25 && x >= 4 && x <= 14 && !(y === 25 && (x === 4 || x === 14))) return y <= 26 && x % 3 === 0 ? roc[0] : trou; // la grotte et ses dents
        if (y >= 23 && y <= 25 && x > 15 && dc > 1 && y < 24) return roc[2];
        if (dc > .72 && x < 9 && y < 14) return n ? '#7A5FB0' : '#FFFFFF';
        return x > 15 || dc > .8 && x > 11 ? roc[2] : hash2(x >> 1, y >> 1) % 6 === 0 || y > 30 ? roc[1] : roc[0];
      }
      const px = 76 - Math.round((y - 8) * .15); // le palmier d'en face
      if (y > 6 && y < 20 && (x === px || x === px + 1)) return n ? '#150B31' : y % 3 ? '#7A2380' : '#A8487F';
      const pd = Math.abs(x - 76), pal = (a, b) => { const e = y - Math.round(a + pd * pd / b); return e === 0 || e === 1 && pd % 2 === 1; };
      if (pd < 9 && pal(6, 11) || pd < 6 && pal(7, 4)) return n ? '#22554F' : y % 2 ? '#22A783' : '#4FE3B0'; // ses palmes
      const fal = 26 - Math.round(9 * Math.min(1, Math.max(0, (x - 58) / 12)) + (x > 58 ? hash2(x >> 2, 4) % 3 : 0)); // la falaise d'en face
      if (y >= fal && y < 26) return y < fal + 2 ? (n ? '#22554F' : '#4FE3B0') : roc[1 + (hash2(x >> 1, y >> 2) % 3 === 0)];
      if (y >= 23) { // la mer
        if (n && y % 2 && Math.abs(x - 55 + hash2(y, 5) % 3) <= 1 + hash2(y, 6) % 3) return '#D9BDEE';
        return hash2(x >> 1, y) % 19 === 0 ? (n ? '#4B1A72' : '#BFF6FF') : n ? (y < 28 ? '#241050' : '#110927') : y < 26 ? '#8FF0FF' : y < 32 ? '#4FE3FF' : '#35D0F2';
      }
      if (n) { const m = (x - 54) ** 2 + (y - 7) ** 2; return m <= 14 ? (hash2(x, y) % 6 ? '#FFF7FE' : '#E7CFF5') : m > 40 && hash2(x, y) % 31 === 0 ? '#D9BDEE' : y < 7 ? '#110927' : y < 15 ? '#241050' : '#4B1A72'; }
      const nu = [[24, 17, 7], [31, 16, 5], [56, 9, 6], [62, 8, 5]].some(([a, b, r]) => y <= b && ((x - a) / r) ** 2 + ((y - b) / (r * .55)) ** 2 <= 1); // les nuages
      return nu ? '#FFFFFF' : y < 6 ? '#8FF0FF' : y < 12 ? '#BFF6FF' : y < 18 ? '#D9F7FF' : '#FBE9FF';
    };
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
  foraine: { name: 'Fête foraine', icon: '🎡', price: 400, desc: "Une grande roue dont les nacelles s'allument une à une, au fil de ta séance si le minuteur tourne" },
  gare: { name: 'Quai de gare', icon: '🚆', price: 350, desc: 'Un train passe toutes les 50 s et à chaque fin de phase, fenêtres ambrées la nuit' },
  train: { name: 'Train de nuit', icon: '🚂', price: 400, desc: 'Le paysage défile : montagnes, villages éclairés, poteaux et passages à niveau' },
  abysses: { name: 'Abysses', icon: '🪼', price: 400, desc: 'Le grand fond, avec des méduses qui brillent la nuit' },
  toits: { name: 'Toits de Paris', icon: '🐈', price: 350, desc: 'Toits de zinc et un chat qui se promène par moments' },
  desert: { name: 'Désert', icon: '🏜️', price: 300, desc: 'Des dunes et des cactus, des étoiles filantes la nuit' },
  cafeFace: { name: "Café d'en face", icon: '☕', price: 350, desc: 'Une vitrine animée, et parfois plus de passants' },
  montagne: { name: 'Téléphérique', icon: '🚡', price: 400, desc: 'La cabine monte vers le sommet au fil de ta séance, et va et vient sans minuteur' },
  montgolfieres: { name: 'Montgolfières', icon: '🎈', price: 350, desc: 'Des ballons qui montent au-dessus des collines, brûleurs allumés la nuit' },
  lac: { name: 'Lac tranquille', icon: '🦆', price: 300, desc: 'Un ponton sur un lac entre les sapins, un canard le jour et des lucioles la nuit' },
  banquise: { name: 'Banquise', icon: '🐧', price: 350, desc: 'Des icebergs, un pingouin qui glisse le jour, et la nuit des pingouins qui se baladent sous la neige' },
  fusee: { name: 'Base de lancement', icon: '🚀', price: 400, desc: 'Une fusée décolle toutes les 30 secondes et à chaque fin de phase' },
  cascade: { name: 'Cascade', icon: '💧', price: 350, desc: "Une chute d'eau entre deux falaises, néon cyan la nuit" },
  volcan: { name: 'Volcan', icon: '🌋', price: 400, desc: 'Une île volcanique qui fume, et une éruption toutes les 30 s et à chaque fin de phase' },
  moulins: { name: 'Moulins à vent', icon: '🌷', price: 350, desc: 'Des champs de tulipes et des moulins qui tournent parfois plus vite' },
  lanternes: { name: 'Fête des lanternes', icon: '🏮', price: 400, desc: 'Des lanternes qui montent au-dessus du lac, parfois plus nombreuses' },
  phare: { name: 'Phare', icon: '🌊', price: 400, desc: 'Un phare sur son rocher, dont le faisceau balaie la mer la nuit' },
  koi: { name: 'Jardin japonais', icon: '🎏', price: 400, desc: 'Un bassin où tournent des carpes koï, parfois plus vite' },
  cerfsVolants: { name: 'Cerfs-volants', icon: '🪁', price: 350, desc: 'Des cerfs-volants dans le vent, parfois plus nombreux' },
  savane: { name: 'Savane', icon: '🦒', price: 400, desc: 'Une girafe traverse la savane dorée, et une autre la suit par moments' },
  ferme: { name: 'Ferme aux moutons', icon: '🐑', price: 350, desc: 'Les moutons broutent le jour, et sautent la barrière la nuit et, par moments, le jour' },
  potager: { name: 'Potager', icon: '🥕', price: 400, desc: 'Les légumes poussent avec tes minutes du jour, tout est mûr à 2 h' },
  baleine: { name: 'Baleine', icon: '🐋', price: 400, desc: 'La baleine fait surface et souffle toutes les 30 s et à chaque fin de phase ; plancton lumineux la nuit' },
  flamants: { name: 'Lagune aux flamants', icon: '🦩', price: 400, desc: 'Des flamants sur une patte plongent la tête ; l’un s’envole toutes les 30 s et à chaque fin de phase, ils dorment la nuit' },
  geysers: { name: 'Geysers', icon: '♨️', price: 450, desc: 'Des bassins turquoise qui fument ; le geyser jaillit toutes les 30 s et à chaque fin de phase, les bassins luisent la nuit' },
  plage: { name: 'Plage tropicale', icon: '🌴', price: 400, desc: "Les vagues roulent jusqu'au sable, le palmier ondule, un crabe court (parfois deux) et une noix de coco tombe toutes les 30 s et à chaque fin de phase ; vagues lumineuses la nuit" },
  radiotelescopes: { name: 'Radiotélescopes', icon: '📡', price: 450, desc: 'Les antennes pivotent lentement et émettent par moments ; un signal arrive toutes les 30 s et à chaque fin de phase, feux magenta sous la Voie lactée la nuit' },
  futur: { name: 'Ville du futur', icon: '🚝', price: 450, desc: 'Des voitures volantes filent sur leurs couloirs (parfois plus nombreuses) et un monorail traverse toutes les 30 s et à chaque fin de phase ; fenêtres et couloirs néon la nuit' },
  canopee: { name: 'Canopée tropicale', icon: '🦜', price: 400, desc: 'Un toucan sautille de branche en branche, un singe se balance par moments et un perroquet traverse toutes les 30 s le jour et à chaque fin de phase ; lucioles et grenouille aux yeux brillants la nuit' },
  mars: { name: 'Base martienne', icon: '🛰️', price: 450, desc: 'Un rover avance et recule en laissant des traces, un tourbillon de poussière passe par moments et une navette décolle puis revient se poser près du dôme toutes les 30 s et à chaque fin de phase ; dôme ambré et feux néon la nuit' },
  souk: { name: 'Marché aux épices', icon: '🌶️', price: 400, desc: 'Des passants flânent entre les étals (parfois plus nombreux), les lanternes se balancent et un chat traverse toutes les 30 s et à chaque fin de phase ; lanternes allumées la nuit' },
  moulinEau: { name: 'Moulin à eau', icon: '🏞️', price: 450, desc: 'La grande roue à aubes tourne (parfois plus vite), l\'eau tombe des aubes et éclabousse, un canard nage le jour ; une barque ou une feuille descend la rivière toutes les 30 s et à chaque fin de phase ; fenêtre allumée, reflets de lune et lucioles la nuit' },
  ecole: { name: 'Cour d\'école', icon: '🏫', price: 400, desc: 'Par moments, des enfants sautent à la corde et jouent à la marelle ; à d’autres moments, un seul enfant lit sur le banc ; la cloche sonne toutes les 30 s et à chaque fin de phase ; la nuit, cour vide, une fenêtre allumée et le lampadaire' },
  vignoble: { name: 'Vignoble', icon: '🍇', price: 400, desc: 'Des coteaux de vignes en rangs et un mas provençal ; par moments, les vendangeurs cueillent le raisin et portent leur hotte ; un petit tracteur et sa remorque de raisin passent toutes les 30 s et à chaque fin de phase ; oiseaux le jour ; la nuit, mas éclairé, lune et lucioles' },
  ruines: { name: 'Ruines antiques', icon: '🏛️', price: 450, desc: 'Colonnes brisées, un arc, un fronton tombé et du lierre face à la Méditerranée ; un lézard se dore sur une pierre et file toutes les 30 s ; papillons par moments ; des cailloux roulent d\'une colonne toutes les 30 s ; la nuit, une chouette aux yeux brillants veille' },
  oasis: { name: 'Oasis', icon: '🐪', price: 400, desc: 'Un bassin bordé de palmiers dattiers et une tente nomade rayée au milieu des dunes ; les palmes ondulent et l\'eau scintille ; une caravane de dromadaires traverse toutes les 30 s et à chaque fin de phase ; un oiseau vient boire par moments ; la nuit, lanterne dans la tente, étoiles et lune dans le bassin' },
  rucher: { name: 'Rucher', icon: '🐝', price: 400, desc: 'Des ruches en bois peintes dans un pré fleuri et des rangs de lavande ; les abeilles butinent en boucles, parfois nombreuses, et rentrent par moments quand passe un papillon ; un essaim tourbillonne toutes les 30 s et à chaque fin de phase ; la nuit, ruches endormies, lucioles, chouette et hérisson' },
  pont: { name: 'Pont suspendu', icon: '🌉', price: 400, desc: 'Des voitures traversent le pont ; câbles illuminés la nuit' },
  aeroport: { name: 'Aéroport', icon: '✈️', price: 400, desc: 'Un avion décolle toutes les 30 s et à chaque fin de phase ; balise de la tour et feux de piste la nuit' },
  dirigeables: { name: 'Dirigeables', icon: '🎈', price: 400, desc: 'Des dirigeables rayés dérivent au-dessus des nuages ; hublots allumés la nuit' },
  patinoire: { name: 'Patinoire', icon: '⛸️', price: 350, desc: 'Des patineurs tournent sur la glace, parfois plus nombreux ; une guirlande la nuit' },
  verger: { name: 'Verger', icon: '🍎', price: 350, desc: 'Une pomme tombe dans le panier toutes les 30 s et à chaque fin de phase ; une chouette veille la nuit' },
  camping: { name: 'Camping', icon: '🏕️', price: 350, desc: 'Une tente et un feu de camp qui crépite, la lanterne s’allume la nuit' },
  marais: { name: 'Mare aux grenouilles', icon: '🐸', price: 350, desc: 'Une grenouille saute de nénuphar en nénuphar toutes les 30 s, des libellules le jour' },
  chantier: { name: 'Chantier', icon: '🏗️', price: 400, desc: 'La tour gagne un étage par quart d’heure révisé aujourd’hui, la grue monte des blocs par moments' },
  grotte: { name: 'Grotte de cristaux', icon: '💎', price: 450, desc: 'Des cristaux qui scintillent, des gouttes qui tombent dans le bassin' },
  place: { name: 'Place du village', icon: '⛲', price: 350, desc: 'Une fontaine et des pigeons qui s’envolent toutes les 30 s et à chaque fin de phase' },
  canal: { name: 'Canal', icon: '🛶', price: 400, desc: 'Des façades colorées qui se reflètent dans l’eau, et une gondole qui passe' },
  rizieres: { name: 'Rizières en terrasses', icon: '🌾', price: 400, desc: 'Des terrasses inondées où une aigrette pêche, la lune s’y reflète la nuit' },
  iles: { name: 'Îles flottantes', icon: '🏝️', price: 450, desc: 'Des îles qui flottent au-dessus des nuages, avec leur cascade' },
  aurore: { name: 'Aurore boréale', icon: '🏔️', price: 400, desc: 'Des montagnes enneigées, et une aurore qui danse la nuit' },
  dinosaures: { name: 'Vallée des dinosaures', icon: '🦕', price: 450, desc: 'Un diplodocus au long cou broute la cime d\'une fougère géante devant un volcan qui fume ; par moments, il baisse la tête vers son petit qui trottine ; un ptérosaure traverse toutes les 30 s et à chaque fin de phase ; la nuit, ils dorment blottis, les plantes luisent et le volcan crache des étincelles' },
  cinePleinAir: { name: 'Ciné en plein air', icon: '🎬', price: 450, desc: 'Un grand écran devant une colline, des autos rétro et deux amis sur un plaid ; le film passe par moments, et à d’autres moments, c\'est l\'entracte avec le vendeur de pop-corn ; toutes les 30 s et à chaque fin de phase, des ballons s\'envolent le jour, une étoile filante passe la nuit' },
  fjord: { name: 'Village du fjord', icon: '🛥️', price: 450, desc: 'Des maisons de bois colorées sur pilotis et leur reflet, au pied de falaises enneigées ; les cheminées fument, parfois toutes ; un pêcheur s\'installe au bout du ponton par moments ; un ferry traverse toutes les 30 s et à chaque fin de phase ; la nuit, fenêtres ambrées sur l\'eau' },
  pirates: { name: 'Crique aux pirates', icon: '🏴‍☠️', price: 450, desc: 'Un galion aux voiles rayées tangue devant un rocher en forme de crâne ; une vigie guette par moments ; à d’autres moments, un pirate creuse et le coffre s\'ouvre ; une pieuvre fait coucou toutes les 30 s et à chaque fin de phase ; la nuit, lanternes et reflets sur la mer sombre' },
  champignons: { name: 'Champignons géants', icon: '🍄', price: 450, desc: 'Une maison dans un champignon et des spores qui flottent ; la cheminée fume par moments, un lutin danse à d’autres moments et un escargot traverse toutes les 30 s et à chaque fin de phase' },
  dragon: { name: 'Château au dragon', icon: '🐉', price: 450, desc: 'Un dragon ronfle au pied du château et ouvre un œil par moments ; il fait un tour en crachant du feu toutes les 30 s et à chaque fin de phase' },
  orbite: { name: 'En orbite', icon: '👨‍🚀', price: 450, desc: 'La Terre défile sous une station spatiale ; un astronaute sort par moments et une navette passe toutes les 30 s et à chaque fin de phase ; villes allumées la nuit' },
  noel: { name: 'Village de Noël', icon: '🎄', price: 450, desc: 'Un grand sapin qui clignote sous la neige ; les cheminées fument par moments, des enfants jouent à d’autres moments et le traîneau passe toutes les 30 s et à chaque fin de phase' },
  cirque: { name: 'Cirque', icon: '🎪', price: 450, desc: 'Un grand chapiteau rayé ; la musique s\'en échappe par moments, un jongleur et un éléphant font leur numéro à d’autres moments, et l\'homme-canon s\'envole toutes les 30 s et à chaque fin de phase' },
  fabrique: { name: 'Fabrique de nuages', icon: '☁️', price: 450, desc: 'Des cheminées en trompette soufflent des nuages, parfois plus vite ; un mouton gambade par moments et un arc-en-ciel sort toutes les 30 s et à chaque fin de phase' },
  marcheFlottant: { name: 'Marché flottant', icon: '🥭', price: 450, desc: 'Des barques pleines de fruits glissent devant les maisons sur pilotis, parfois plus nombreuses ; une barque-dragon passe toutes les 30 s et à chaque fin de phase ; reflets et lampions la nuit' },
  biblioMagique: { name: 'Bibliothèque magique', icon: '📚', price: 450, desc: 'Des livres volent entre les rayons, parfois plus nombreux ; le chat lit, puis dort par moments ; un hibou apporte une lettre toutes les 30 s et à chaque fin de phase' },
  sirenes: { name: 'Palais des sirènes', icon: '🧜', price: 450, desc: 'Un palais de coquillages au fond de l\'eau ; des perles brillent par moments, une sirène danse à d’autres moments et des hippocampes passent toutes les 30 s et à chaque fin de phase' },
  gateaux: { name: 'Pays des gâteaux', icon: '🍰', price: 450, desc: 'Un gâteau à étages au bord d\'une rivière de chocolat ; ses bougies s\'allument par moments, des oursons dansent à d’autres moments et un train en pain d\'épice passe toutes les 30 s et à chaque fin de phase' },
  jouets: { name: 'Royaume des jouets', icon: '🧸', price: 450, desc: 'Un petit train tourne au pied des châteaux de cubes ; une toupie danse par moments, un clown sort de sa boîte à d’autres moments et un avion mécanique passe toutes les 30 s et à chaque fin de phase' },
  manoir: { name: 'Manoir hanté', icon: '🎃', price: 450, desc: 'Les fenêtres s\'allument une à une par moments, des fantômes flottent à d’autres moments et une sorcière passe devant la lune toutes les 30 s et à chaque fin de phase' },
  tournesols: { name: 'Champ de tournesols', icon: '🌻', price: 450, desc: 'Des abeilles butinent par moments, des corbeaux tiennent compagnie à l\'épouvantail à d’autres moments et un tracteur passe toutes les 30 s et à chaque fin de phase' },
  regate: { name: 'Régate', icon: '⛵', price: 450, desc: 'Les voiliers accélèrent par moments, des dauphins sautent à d’autres moments et une grande voile arc-en-ciel passe toutes les 30 s et à chaque fin de phase' },
  templeJungle: { name: 'Temple de la jungle', icon: '🐒', price: 450, desc: 'Les torches s\'allument par moments, des singes dansent à d’autres moments et un toucan traverse toutes les 30 s et à chaque fin de phase' },
  stationSki: { name: 'Station de ski', icon: '⛷️', price: 450, desc: 'Des skieurs descendent la piste par moments, le bonhomme de neige te salue à d’autres moments et la dameuse passe toutes les 30 s et à chaque fin de phase' },
  karts: { name: 'Course de karts', icon: '🏎️', price: 450, desc: 'Tous les karts entrent en piste par moments, des confettis tombent à d’autres moments et un kart arc-en-ciel passe en trombe toutes les 30 s et à chaque fin de phase' },
  minuscule: { name: 'Monde minuscule', icon: '🐜', price: 450, desc: 'Le jardin vu par une fourmi : elles portent des miettes par moments, la coccinelle et l\'escargot sortent à d’autres moments et un papillon géant passe toutes les 30 s et à chaque fin de phase' },
  aquaparc: { name: 'Parc aquatique', icon: '🛟', price: 450, desc: 'Des baigneurs descendent les toboggans par moments, flottent sur leur bouée à d’autres moments et un grand seau se renverse toutes les 30 s et à chaque fin de phase' },
  quaiMetro: { name: 'Quai du métro', icon: '🚇', price: 450, desc: 'Les voyageurs lisent sur le quai par moments, un musicien joue à d’autres moments et une rame s\'arrête toutes les 30 s et à chaque fin de phase' },
  chateauSable: { name: 'Château de sable', icon: '🏖️', price: 450, desc: 'Des crabes bâtisseurs portent du sable par moments et dansent à d’autres moments ; une mouette passe avec sa bannière toutes les 30 s et à chaque fin de phase' },
  rafting: { name: 'Rafting', icon: '🛶', price: 450, desc: 'Les radeaux filent entre les falaises, parfois plus vite ; un ours pêche par moments et un saumon géant saute toutes les 30 s et à chaque fin de phase' },
  festival: { name: 'Festival', icon: '🎸', price: 450, desc: 'Le groupe joue sous les projecteurs, la foule lève les bras par moments et un feu d\'artifice éclate toutes les 30 s et à chaque fin de phase' },
  bouleNeige: { name: 'Boule à neige', icon: '🔮', price: 450, desc: 'La neige tombe sur un petit village sous verre, un chat sort du cadeau par moments et la boule est secouée toutes les 30 s et à chaque fin de phase' },
  tapisSushi: { name: 'Tapis à sushis', icon: '🍣', price: 450, desc: 'Les assiettes défilent, parfois plus vite ; des chats s\'attablent par moments et un bateau de sushis passe toutes les 30 s et à chaque fin de phase' },
  soucoupe: { name: 'Soucoupe', icon: '🛸', price: 450, desc: 'Une soucoupe patrouille au-dessus du pré et se pose par moments ; une vache fait un petit tour dans le rayon toutes les 30 s et à chaque fin de phase' },
  echiquier: { name: 'Échiquier', icon: '♟️', price: 450, desc: 'Les pièces sautent tour à tour par moments et dansent à d’autres moments ; la dame traverse le plateau toutes les 30 s et à chaque fin de phase' },
  laverie: { name: 'Laverie', icon: '🧺', price: 450, desc: 'Les tambours tournent, parfois plus vite ; un chat attend son linge par moments et les vêtements s\'envolent toutes les 30 s et à chaque fin de phase' },
  musee: { name: 'Musée', icon: '🦖', price: 450, desc: 'Les visiteurs circulent, un portrait fait des clins d\'œil par moments et le squelette de dinosaure descend de son socle toutes les 30 s et à chaque fin de phase' },
  feuArtifice: { name: 'Feu d\'artifice', icon: '🎆', price: 450, desc: 'Un bateau passe par moments, des fusées partent à d’autres moments et le grand bouquet éclate au-dessus de la ville toutes les 30 s et à chaque fin de phase' },
  bowling: { name: 'Bowling', icon: '🎳', price: 450, desc: 'Les boules roulent, parfois plus vite ; les quilles dansent par moments et un strike géant fait tout voler toutes les 30 s et à chaque fin de phase' },
  pizzeria: { name: 'Pizzeria', icon: '🍕', price: 450, desc: 'Le pizzaïolo lance sa pâte, parfois plus vite ; un chat goûte par moments et une pizza géante jaillit du four toutes les 30 s et à chaque fin de phase' },
  carnaval: { name: 'Carnaval', icon: '🎭', price: 450, desc: 'Les chars défilent, tout le monde danse par moments et un chat-ballon géant survole la rue toutes les 30 s et à chaque fin de phase' },
  montagnesRusses: { name: 'Montagnes russes', icon: '🎢', price: 450, desc: 'Le train file sur le rail, parfois plus vite ; des ballons s\'envolent par moments et un train-fusée doré passe toutes les 30 s et à chaque fin de phase' },
  mondeFourmis: { name: 'Fourmilière', icon: '🐜', price: 450, desc: 'Les fourmis portent leurs miettes, parfois plus vite ; c\'est le bal par moments et un cookie géant arrive toutes les 30 s et à chaque fin de phase' },
  theatre: { name: 'Théâtre', icon: '🎭', price: 450, desc: 'Le ballet danse par moments ; le rideau se ferme à d’autres moments (un chat s\'installe devant) et une pluie de roses salue les danseuses toutes les 30 s et à chaque fin de phase' },
  courseEscargots: { name: 'Course d\'escargots', icon: '🐌', price: 450, desc: 'Quatre escargots font la course, parfois un peu plus vite ; goûter de salade par moments et un escargot-fusée doré toutes les 30 s et à chaque fin de phase' },
  camionGlaces: { name: 'Camion de glaces', icon: '🍦', price: 450, desc: 'La file avance, parfois plus vite, et chacun repart avec son cornet ; dégustation par moments et un cornet géant descend en parachute toutes les 30 s et à chaque fin de phase' },
  salonToilettage: { name: 'Salon de toilettage', icon: '🛁', price: 450, desc: 'Un chien au bain, un chat sous le séchoir et un mouton qui gonfle sous la brosse ; des bulles partout par moments et un canard géant toutes les 30 s et à chaque fin de phase' },
  bateauxPapier: { name: 'Bateaux en papier', icon: '⛵', price: 450, desc: 'Des bateaux en papier descendent le ruisseau, parfois plus vite ; lanternes flottantes et grenouilles par moments et un cygne en papier géant toutes les 30 s et à chaque fin de phase' },
  cuisineSorciere: { name: 'Cuisine de sorcière', icon: '🧪', price: 450, desc: 'Le chaudron bout, parfois plus fort ; le balai danse et le chat dort par moments et la potion explose en étoiles toutes les 30 s et à chaque fin de phase' },
  jeuRetro: { name: 'Jeu de plateforme', icon: '🎮', price: 450, desc: 'Un pingouin court de bloc en bloc et ramasse des pièces, puis danse avec les gelées à d’autres moments ; une étoile géante traverse le niveau toutes les 30 s et à chaque fin de phase' },
  discotheque: { name: 'Piste de danse', icon: '🪩', price: 450, desc: 'Un loup DJ mixe sous la boule à facettes ; par moments tout le monde saute sous les projecteurs, et une pluie de confettis tombe toutes les 30 s et à chaque fin de phase' },
  skatepark: { name: 'Skatepark', icon: '🛹', price: 450, desc: 'Des skateurs filent sur la rampe et sautent aux bords, puis s\'arrêtent pour goûter à d’autres moments ; une tortue géante passe en skate volant toutes les 30 s et à chaque fin de phase' },
  boulangerie: { name: 'Boulangerie', icon: '🥐', price: 450, desc: 'Un ours enfourne ses pains, plus vite par moments ; les clients goûtent à d’autres moments et un croissant géant s\'envole toutes les 30 s et à chaque fin de phase' },
  basket: { name: 'Match de basket', icon: '🏀', price: 450, desc: 'Les joueurs se font des passes et marquent ; à d’autres moments les gradins font la vague, et un ballon géant traverse le terrain toutes les 30 s et à chaque fin de phase' },
  serrePapillons: { name: 'Serre aux papillons', icon: '🦋', price: 450, desc: 'Des papillons volent autour d\'une fontaine, puis se posent sur les fleurs à d’autres moments ; un papillon géant traverse la serre toutes les 30 s et à chaque fin de phase' },
  lune: { name: 'Sur la Lune', icon: '🌙', price: 10000, desc: 'La Terre en petits caractères lumineux et deux amis assis sur la Lune ; l’un s’envole en poussière dorée toutes les 30 s et à chaque fin de phase, puis revient' },
  neons: { name: 'Derniers néons', icon: '🌆', price: 10000, desc: 'Un petit film en caractères lumineux : la ville, le métro, les faisceaux, la rue à l’arbre rose, la fusée devant la Lune et la chambre. Six scènes de 10 s qui se défont l’une dans l’autre' },
  nuitNeon: { name: 'Nuit néon', icon: '🌇', price: 10000, devant: 'nuitNeonDevant', desc: 'Un film en pixel art de deux minutes : les toits, le marché de nuit, le tram aérien, le canal, la serre aux tulipes et l’aube. Six scènes de 20 s, le ciel est rose le jour' },
};
