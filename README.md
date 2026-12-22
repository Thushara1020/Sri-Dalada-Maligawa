# ශ්‍රී දළදා මාලිගාව · Kandy Walk 3D

React 19, React Three Fiber 9 සහ Three.js භාවිත කරන සිංහල / English 3D සංචාරයක්. Vite මඟින් development සහ production build සකස් වෙනවා. ස්ථාන 25, මුල් ආකෘති, පෘෂ්ඨ රටා සහ විස්තර ඇතුළත්. ගොඩනැගිලිවල පිහිටීම සංචාරය සඳහා සකස් කළ කලාත්මක සැලැස්මක්.

## Run කරන්න

Node.js **22.12 හෝ ඊට අලුත් සංස්කරණයක්** භාවිත කරන්න. මෙම folder එක තුළ Terminal එකෙන්:

```sh
npm install
npm run dev
```

**http://localhost:8000/** විවෘත කරන්න. API keys, accounts, backend හෝ වෙනම 3D model downloads අවශ්‍ය නැහැ. Dependencies මුල් වරට install කිරීමට අන්තර්ජාලය අවශ්‍යයි. ආකෘති සහ textures පරිගණකයේම නිර්මාණය වෙනවා.

## ඇවිදින්න

- **W A S D** — නිදහසේ ඇවිදින්න. **Shift** — වේගයෙන් යන්න.
- **ප්‍රධාන ලී දොර, පඩිපෙළේ ඉහළ දොර, 12 පුස්තකාල දොර හෝ 16 රන් වියනේ දොර click / tap කරන්න** — රන් පැහැති කැටයම් සහිත දෙපළු දොර සෙමින් ඇරෙනවා. නැවත click කිරීමෙන් හෝ ළඟදී **F** එබීමෙන් ළඟම දොර වසන්න / අරින්න පුළුවන්. වැසුණු දොර හරහා ඇවිදීම අවහිරයි; කෙනෙක් දොර මැද සිටින විට වසන්න ගියොත් නැවත ඇරෙනවා.
- **Mouse drag / touch drag** — වටපිට බලන්න. Arrow left / right හෝ Q / E මඟින් හැරෙන්නත් පුළුවන්.
- දුරකථනයේ **වම් පස joystick** එකෙන් ඇවිදින්න; අනෙක් ඇඟිල්ලෙන් වටපිට බලන්න.
- **M** — සිතියම. එහි නම් සහ අංකවලින් ස්ථාන ගැන විස්තර කියවන්න. ඒවා තේරීමෙන් කැමරාව ගමන් කරන්නේ නැහැ.
- **C** — කැමරාවේ උස. **R** — පිවිසුමට නැවත යන්න. **H** — පාලක සඟවන්න / පෙන්වන්න.
- EN / සිං බොත්තමෙන් භාෂාව මාරු කරන්න. හඬ බොත්තම ඔබන තුරු audio ආරම්භ වෙන්නේ නැහැ.

පාරවල් සහ තණබිම් හරහා ඇවිදින්න පුළුවන්. බිත්ති, ප්‍රදර්ශන භාණ්ඩ සහ ජලය ගමනට බාධා කරනවා. ප්‍රධාන පාලම හරහා ගොස් ලී දොර click කර විවෘත කර ඇතුළු වී **07 අඹරාව → 08 හේවිසි මණ්ඩපය → 09 පල්ලේ මාලය** වෙත යන්න. දකුණු පස පඩිපෙළ නැඟ ඉහළ කැටයම් කළ දොර click කර ඇරගෙන **හඳුන්කුඩම සහ වැඩහිඳින මාලිගාව** වෙත යන්න. එම මාර්ගයෙන්ම ආපසු පැමිණෙන්න පුළුවන්. මේ ගමන් අතර scene එක මාරු කරන්නේ නැහැ.

**08 හේවිසි මණ්ඩපයේ අත්වැට ඇති පැත්තේ නව පඩිපෙළෙන් 12 පත්තිරිප්පු පුස්තකාලයට යන්න.** පඩි 12ක් සහ ගොඩබෑම හරහා `12 · LIBRARY` දොර click / tap කර විවෘත කරගෙන ඇතුළේ පුස්කොළ පොත් මේසය වටා ඇවිදින්න. එම පඩිපෙළෙන්ම ආපසු හේවිසි මණ්ඩපයට එන්න පුළුවන්.

**08 හේවිසි මණ්ඩපයේ අනෙක් (බටහිර) අත්වැට ඇති පැත්තෙන් පඩි 14ක් නැඟ `16 · GOLDEN CANOPY` දොර click / tap කරන්න.** රන් වියන බලන උස් මළුවට ඇවිදගෙන ගොස්, එම දොර හා පඩිපෙළෙන්ම ආපසු එන්න පුළුවන්.

`/?lang=en` මඟින් English වලින් පටන් ගන්න. `/?place=9` හෝ `/#9` මඟින් පල්ලේ මාලයෙන් ආරම්භ කරන්න. ස්ථානයක් තෝරා ගමන් කරන UI එකක් සංචාරයේ නැහැ; URL එක භාවිත වන්නේ ආරම්භක දසුන සඳහා පමණයි.

## Production build

```sh
npm run build
npm run preview
```

Preview: **http://localhost:4173/**. Publish කිරීමට **`dist/`** folder එක භාවිත කරන්න. JavaScript, textures සඳහා generator code, අකුරු සහ icon build එකට ඇතුළත් වෙනවා; runtime එකේ CDN එකක් අවශ්‍ය නැහැ. Build එක HTTP server එකකින් විවෘත කරන්න. `dist/licenses/` තුළ font licenses ඇතුළත්.

## Project structure

| ගොනුව / folder එක | කාර්යය |
| --- | --- |
| `src/App.jsx` | React interface, භාෂා, විස්තර, keyboard පාලන සහ dialogs |
| `src/components/TempleScene.jsx` | React Three Fiber Canvas, Three.js meshes, කැමරාව, ආලෝකය සහ shadows |
| `src/components/MapCanvas.jsx` | ඔයා ඉන්න තැන පෙන්වන පොදු සිතියම |
| `src/components/Joystick.jsx` | දුරකථන පාලකය සහ pointer capture |
| `src/components/TempleDoor.jsx`, `src/world/doorGeometry.js` | කැටයම් සහිත චලනය වන දොර සහ 3D click / tap පාලනය |
| `src/player/SwingDoor.js` | දොර ඇරීම / වැසීම, ගැටීම් සහ මැද සිටින අයට බාධා නොවන චලනය |
| `src/player/PlayerController.js` | Renderer එකෙන් ස්වාධීන ඇවිදීම, උස, පඩි සහ ගැටීම් |
| `src/world/threeResources.js` | BufferGeometry, material textures, instanced trees සහ GPU resources |
| `src/world/loadTemple.js` | එක් වරක් model එක සකස් කිරීම සහ loading progress |
| `tools/model-module.mjs` | පැරණි procedural authorship functions වෙන් වූ ES module එකකට compile කිරීම |
| `world.js`, `precincts.js`, `heritage.js` | ගොඩනැගිලි සහ ඇතුළත ආකෘති සකස් කරන මූලාශ්‍ර |
| `paint.js` | Textures සහ අහස නිර්මාණය කරන functions |
| `continuous.js` | එකම පරිසරයේ පිහිටීම්, සම්බන්ධ මාර්ග, බිත්ති සහ බිමේ උස |
| `guide.js` | ස්ථාන නම්, සිංහල / English විස්තර සහ interface පෙළ |
| `walk.css`, `src/styles.css` | අකුරු, interface සහ responsive layouts |

React app එක පැරණි CPU/WebGL renderer එක, classic script UI එක හෝ animation loop එක load කරන්නේ නැහැ. Procedural model functions පමණක් Vite plugin එකකින් isolated module එකකට compile වෙනවා. `eval`, iframe හෝ runtime script injection භාවිත කරන්නේ නැහැ. පරිවර්තනය වූ Three.js meshes පමණක් R3F Canvas එක තුළ render වෙනවා. Model sources edit කළ විට development server එක scene එක reload කරනවා.

ප්‍රධාන geometry එක ප්‍රදේශය සහ material එක අනුව batch වෙනවා; trees සඳහා instanced billboards භාවිත වෙනවා. Player position frame එකක් පාසා React state එකට ලියන්නේ නැහැ. Collision සහ උස දැනට model එකෙන් ලබාගන්නවා; physics engine එකකට පසුව මාරු වීමට player controller එක වෙන් කර තියෙනවා.

## පරීක්ෂණ

```sh
npm test
npm run test:e2e
```

`npm test` මඟින් ස්ථාන 25, geometry, පරිවර්තන, දොරවල් / පඩිපෙළ හරහා යාම සහ නව player controller එක පරීක්ෂා වෙනවා. `npm run test:e2e` production build එක desktop සහ mobile ප්‍රමාණවල **Google Chrome** තුළ පරීක්ෂා කරනවා. ඒ සඳහා Chrome install කර තිබිය යුතුයි. Results සහ screenshots `test-results/` තුළ ලියවෙනවා.

Development mode එකේ හෝ `?debug=1` යෙදූ විට `window.__TEMPLE__` මඟින් model, player, Three.js renderer සහ geometry counts පරීක්ෂා කරන්න පුළුවන්. සාමාන්‍ය production URL එකක ඒ debug object එක නිකුත් කරන්නේ නැහැ.

## මුල් offline සංස්කරණය

මුල් classic-script interface එක **`legacy.html`** තුළ රැකගෙන තියෙනවා. පැරණි තනි HTML export එක අවශ්‍ය නම්:

```sh
npm run build:legacy
```

එය `build/Dalada-Maligawa-3D.html` වෙත ලියවෙනවා. මේ optional export එක පැරණි renderer එක භාවිත කරනවා; නව React Three Fiber සංස්කරණය `npm run build` මඟින් ලබාගන්න.
# Sri-Dalada-Maligawa
