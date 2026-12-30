# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

"Chambre d'Étude" (formerly "Jardin d'Étude"; the `localStorage` keys keep the old `jardin…` names so saves survive): a gamified study timer (pomodoro / free countdown / stopwatch) with missions, monthly events, eggs to hatch, flashcards, a companion pet with cosmetics, room decoration and a generated lofi ambience. Static site, vanilla HTML/CSS/JS, no build, no dependencies (only Google Fonts). All UI text is in French; keep it that way.

## Detailed docs (read only what the task needs)

Before changing one of these areas, search the matching file for the feature or function name and read that part, not the whole file:

- `docs/claude/regles-du-jeu.md`: the player's spec, feature by feature (timers, coins, friendship, eggs, collection, break games, expeditions, streak, quests, events, recaps). Keep these rules true.
- `docs/claude/architecture.md`: the scripts of `js/`, area by area (static data, state `S`, Supabase account and shared rooms, pets, audio, coins, timer `T`, rendering, decor, events).
- `docs/claude/css.md`: `style.css` (variables, night and themes, layout, rooms and views, animations).

When a feature changes, update the matching file there. Keep this one short.

## Where things are

Plain `<script>` tags sharing one global scope (no modules: they fail from `file://`). The order in `index.html` matters: code that runs at load may only use files loaded before it; code inside functions can use everything. A new file goes in `index.html` and in `SHELL` of `sw.js`.

| To change | Open |
|---|---|
| Balancing numbers, events, missions, quests, streak rewards | `js/donnees.js` |
| Storage, state `S`, `DEFAULT`, online account | `js/sauvegarde.js` |
| Eggs: `EGGS`, odds, rarity / opening / sprites | `js/dessins/animaux.js` / `js/ecrans.js` / `js/dessins/deco.js` |
| Companions (`SPECIES`), accessories (`COSMETICS`) | `js/dessins/animaux.js` |
| Friendship, journal, speech bubbles | `js/amitie.js` |
| Decor for sale (`DECOR`), themes | `js/boutique.js` |
| Sprites `SPR`, seasons | `js/dessins/deco.js` |
| Characters and scenes used by the animated views | `js/dessins/personnages.js` |
| Animated items and views (`PXANIM`) | `js/dessins/animations.js` |
| Rooms (`ROOMS`, `ROOM_PX`, `roomCSS`) | `js/dessins/chambres.js` |
| Window views (`VIEW_PX`, `VIEWS`) | `js/dessins/vues.js` |
| Assembled room (`roomHTML`), egg hunt, Mini ville | `js/dessins/scene.js` |
| Achievements, streak | `js/succes.js` |
| Sounds | `js/son.js` |
| Coins, `credit()`, timer `T`, break games, expeditions | `js/minuteur.js` |
| Header, study tab, statistics | `js/affichage.js` |
| To-do list, flashcards | `js/fiches.js` |
| Screens: settings, tutorial, missions, Boutique, Collection, achievements; `buy()`, `renderAll()`, `PALETTE` | `js/ecrans.js` |
| Click listener (`data-*`), subject / exam / favourite forms | `js/actions.js` |
| Friends' rooms, shared study room, other forms | `js/salles.js` |
| Notepad, keyboard, load-time cleaning of `S`, self-checks, startup | `js/demarrage.js` |

## Key rules

- The code is in `js/` (see « Where things are »): open only the file you need. The files of `js/dessins/` are huge (up to 310 KB): search them, never read them whole.
- Balancing numbers live in `CFG`, `LEVELS`, `STREAK_REWARDS` and `EGGS`, never inline.
- Storage goes only through `store.raw` / `store.set`. A new top-level key of `S` needs a default in `DEFAULT`; changing the shape of a nested key needs migration code.
- Every coin change goes through `addCoins(n, why)`. Study time becomes rewards only in `credit()`. Purchases go through `buy()`.
- Imported and online saves are untrusted input: escape user text with `esc()`.
- Clicks are handled by one delegated listener on `data-*` attributes, so clickable things must be `<button>`s.
- `renderTimer()` runs every tick: keep it cheap.
- MP3 sounds play through a plain `<audio>`, never WebAudio (silent from `file://`).
- A new decor item starts in an existing `spot`. Items may overlap there: the player moves them by hand. Only rugs replace each other.
- Nunito is the only font, served by the site.

## Design direction (applies to everything new)

The reference is the latest Boutique items: the rooms (`ROOMS`), the window views (`VIEWS`) and the "Mini ville". Every new or restyled element (shop items, decor, cosmetics, screens, effects) follows their look:

- **Palette** (from the portfolio's pixel city, `VILLE`):
  - night sky violets: `#110927` `#241050` `#4B1A72` `#7A2380`;
  - buildings: `#2D1A62` `#35206F` `#201246` `#150B31`;
  - neon: magenta `#FF4FD8`, cyan `#4FE3FF`;
  - amber lit windows: `#FFC46B` `#FFD99A`;
  - light tints for daytime: `#FBE9FF` `#E7CFF5` `#D9BDEE` `#F4B5E8` `#FF8FE6` `#D9F7FF` `#BFF6FF` `#8FF0FF`.
- **Day and night**: day uses the light tints. Night uses the violets with neon accents (glow through `box-shadow` / `drop-shadow`, e.g. the grenier baseboard, the lightning bolt's cyan halo). Never darken with a brightness filter; use the violet multiply overlay or explicit night colours.
- **Pixel art**: the city is drawn as pixel art on a canvas with `image-rendering: pixelated`. Room decor and seasonal cosmetics are pixel art too (see Pixel art below). Emojis stay only as UI icons (buttons, tabs, toasts).
- **Where it lives**: the whole site uses this palette. The CSS variables in `:root` / `body.night` hold it, so prefer `var(--…)` over new hex values. Hard-coded colours in the JS data use it too: `RARITY`, `EGGS`, `THEMES` swatches, rugs in `DECOR`, `PALETTE` (subject colours), decor flowers.
- **Night**: a magenta glow rises from the bottom of the page, and active tabs/modes get a neon halo.
- **Pets**: pixel art in the "doux" style the player chose: no dark outline, the edge is a darker shade of its own colour, a violet shadow bottom-right, a light reflection top-left, 2×2 eyes with a glint (see Pets below). `LINE` (ink of the faces) is the building violet `#2D1A62`, the same value as `--btn-ink`.
- **Themes** (`body.theme-*`) are variants of the palette: amber (pêche), mint-neon (menthe), cyan (ciel). They are not new pastels.
- **Old subject colours**: saves with the old pastel subject colours are mapped to the new `PALETTE` on load (`OLD_PAL`).

## Publishing (GitHub Pages, https://leomurca2006.github.io/Study-company/)

- The site calls no third party except Supabase. `index.html` has a Content-Security-Policy `<meta>`: scripts only from the site (`js/`, no inline scripts or `on…=` handlers), `connect-src` only the Supabase URL (change it with `CLOUD.url`), media/fonts/images from the site (`data:`/`blob:` for the pixel art). Keep new code inside it.
- `legal.html` holds the mentions légales (anonymous individual publisher, LCEN) and the privacy policy (what is stored, where, how to export or delete). Update it when the data collected or a third party changes. It is linked from the signup form and the bottom of Réglages.
- The SEO tags, the share image and the sitemap were removed on purpose (last version in commit `d055c46`).
- **Appli installable** (PWA): `manifest.webmanifest` (relative URLs, because of the `/Study-company/` sub-path), icons in `icons/` (192, 512 and a maskable 512, the favicon tulip scaled up pixel for pixel on `#FBE9FF`) and `sw.js` at the root. The worker precaches the app shell (index, `js/`, `style.css`, favicon, font, `legal.html`, manifest, icons) in the cache `chambre-vN`: **bump `CACHE` in `sw.js` on each release** (activate deletes the old caches). Same-origin GETs are network-first (updates arrive as soon as the player is online, each response refreshes the cache) with the cache as offline fallback. `sons/` (≈ 32 MB, Range requests) and other origins (Supabase) are not touched: network only. `js/demarrage.js` registers it only over http(s) (not `file://`), errors ignored; Réglages shows « 📲 Installer l'appli » only when the browser fires `beforeinstallprompt`. No CSP change was needed (`default-src 'self'` covers the worker and the manifest). The cache holds only the site's own files, not personal data, so `legal.html` is unchanged.

## Running / checking

- Run: open `index.html` directly in a browser (works from `file://`). The favicon is `favicon.svg`, the pixel tulip (`SPR.tulipe` without its pot).
- Syntax check: `for f in js/*.js js/dessins/*.js; do node --check "$f"; done`
- There is no test suite. `js/demarrage.js` ends with `console.assert` self-checks on pure helpers and data integrity (`missionsOf`, `fmt`, `fmtMin`, `levelOf`, `eventOf`, `decayAfter`, collection size and companions per rarity, unique achievement ids, egg odds summing to 1, streak rewards). They only show up in the browser console (see the console-errors command below). Add one when you add a pure helper or change data that has an invariant.
- Visual check (Windows, headless Edge):
  `"/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" --headless=new --disable-gpu --window-size=1200,1000 --virtual-time-budget=3000 --screenshot=<out.png> "file:///C:/Users/leomu/Desktop/projets%20code/Site-Pomodoro/index.html"`
  - Console errors: replace `--screenshot=…` with `--enable-logging=stderr --v=0 --dump-dom` and grep for `CONSOLE`.
  - To test with specific save data or a specific tab: write a scratch HTML page that sets `localStorage.jardin`, then loads `index.html` in an iframe. In `onload`, click elements through `f.contentDocument`. Run Edge with `--allow-file-access-from-files`.

## Règles de travail

### Périmètre
- Fais ce qui est demandé, rien de plus. Si tu repères autre chose d'utile, liste-le à la fin sans y toucher.
- Va au bout de la tâche. Signale les effets secondaires mineurs dans ton compte rendu au lieu de t'arrêter.
- Demande avant toute action risquée ou difficile à annuler.

### Tests
- Lance une seule fois les tests liés à ce que tu as modifié, puis la suite complète une fois à la fin.
- Pas de benchmark, de comparaison ancien/nouveau ni de relance de tests déjà réussis, sauf si je le demande.
- Exception : pour un bug difficile à reproduire ou un changement risqué (migration, par exemple), vérifie autant que nécessaire.

### Performance
- Mesure d'abord, puis corrige la cause principale.
- Garde une modification seulement si le gain est net et que les tests passent. Donne les temps avant/après.

### Commandes lentes
- Découpe les commandes lentes en parties indépendantes et lance-les en parallèle, sans supprimer de vérification.

### Communication
- Avant de commencer, annonce ton plan en une ou deux phrases.
- Fais un point court quand tu changes de plan, attaques une nouvelle grande partie ou lances quelque chose de long.
- À la fin, dis ce qui reste fragile ou ce que tu n'as pas pu vérifier.
- Réponds en français, de façon concise et directe.

### Calculs
- Pose le calcul étape par étape, ou utilise un outil, avant de donner un chiffre.

### Sous-agents
- Garde un jugement indépendant : les avis des autres agents sont à vérifier, pas des ordres.
- Deux tours de relecture maximum.

### Visuel
- Soigne le rendu, regarde le résultat et corrige ce qui est le moins réussi avant de livrer.
