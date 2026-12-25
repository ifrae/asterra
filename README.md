# Avelune: Where the Sky Sleeps

The browser version of Avelune (formerly Asterra), built from the DS game's own C code compiled to WebAssembly.

Play: https://ifrae.github.io/asterra/

- Generation 2: 300 Terra. The 150 new ones live across all ten habitats, spread like the first 150, with the four new rift legends after the story.
- Battles: your Terra and the rival stand large in the habitat, with a blue YOU card and a red WILD/KEEPER card, and compact option buttons. Beat a species once and its type shows by its name, and each move shows its multiplier (x2, x1.5, x1, x0.5).
- Landscape: the game fills the whole screen, with touch controls over the scenery at the sides. Your team, coins and current objective float as small widgets.
- Every Terra is drawn from its original artwork at the phone's full resolution. Portrait: a handheld-style control deck under the screen.
- Keyboard: arrows or WASD move, X/K is A, Z/J is B, Enter is Start, Shift is Select, Q/E are L/R. Controllers work too.
- Saves stay in this browser. The menu (top button) copies or downloads a backup, and restores a .sav/.dsv from the DS version.
- Install: in Safari tap Share, then Add to Home Screen. On Android use Install app. It works offline after the first load.

Files: `index.html` and `app.js` (display, touch controls, audio, saves), `game.wasm` (the game with its art and music), `art/` and `icons/` (full-resolution Terra), `sw.js` (offline cache), `manifest.webmanifest` and icons.
