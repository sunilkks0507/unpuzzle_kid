# Little picture puzzles

A jigsaw game for ages 6 to 20. The youngest players are still learning to read, so pictures, sound and big targets matter more than text.

## Rules the owner has settled

Don't change these unless he asks.

- The board starts empty: no faint picture and no piece outlines behind the pieces.
- Help appears only when it is tapped, over a blurred page. It shows the finished picture and can place one piece.
- Choosing a puzzle shows the whole picture for 10 seconds, then it bursts into pieces that fly to the tray.
- A timer records how long the child takes. It starts when the pieces land and stops at the last piece.
- Shuffle mixes the pieces still in the tray. Pieces already placed stay where they are.
- There are three difficulties, Easy, Medium and Difficult, with 50 pictures in each. Inside each one, pictures are grouped by age: 6-8, 9-12, 13-16 and 17-20.

These are current behaviour, and open to change: the timer runs while Help is open, "Start now" skips the 10 seconds, pieces never need turning, and the sizes are 4 to 12 (Easy), 16 to 30 (Medium) and 35 to 80 (Difficult). The tray shows 24 pieces at a time. Two pieces that look the same can go in either place, so a plain sky is fair.

## Files

| File | What it holds |
|---|---|
| `index.html` | The page's structure |
| `css/style.css` | All styles; light and dark colours are at the top |
| `js/draw.js` | Drawing tools (`DRAW`), the list `PICTURES`, and `addPictures(level, age, list)` |
| `js/pictures-easy.js`, `-medium.js`, `-hard.js` | The pictures. Each is `[id, name, fact, draw]` |
| `js/cutter.js` | Piece shapes (`GRID`, `cut(n)`) |
| `js/game.js` | Saved settings, sound, the picture list, playing |
| `tests/smoke.py` | Plays the game in a browser and checks the rules above |

The scripts load in the order draw, pictures, cutter, game. They are plain scripts, not modules, so that the game works when `index.html` is opened straight from disk. Keep it that way: no build step, no libraries.

`game.js` keeps the current puzzle in `g`. `g.phase` goes `look` → `burst` → `play` → `end`, and pieces can be moved only in `play`.

## When changing things

- Run `python tests/smoke.py` before committing, and look at the page at phone and computer widths. Add a check for each new rule.
- Work on a branch for each feature, and tick it off in `ROADMAP.md`.
- Pictures are original drawings on a 600 x 450 canvas. Don't draw known characters, logos or brands. Put something in every corner, or some pieces will be blank. In patterns, let the colour change across the picture (see `hue` in `pictures-hard.js`), so that pieces can be told apart.
- Picture strings must be valid XML, because they are turned into image files. Use `rnd(seed)`, never `Math.random`, so that a picture is the same every time. Never change a picture's id: stars and best times are saved under it.
- Keep facts read aloud short, true and simple.
- Touch targets are at least 44px. Everything must work with a finger, a mouse and the keyboard, and with reduced motion turned on.
- Saved data lives in `localStorage` under `lpp:`. Keep old saved stars and best times working.
- Children play this: no ads, tracking, accounts, chat or outside links.

A copy of the game also exists as a Claude artifact, made from these same files. It does not update by itself.
