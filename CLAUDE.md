# Little picture puzzles

A jigsaw game for young children. Many players can't read yet, so pictures, sound and big targets matter more than text.

## Rules the owner has settled

Don't change these unless he asks.

- The board starts empty: no faint picture and no piece outlines behind the pieces.
- Help appears only when it is tapped, over a blurred page. It shows the finished picture and can place one piece.
- Choosing a puzzle shows the whole picture for 10 seconds, then it bursts into pieces that fly to the tray.
- A timer records how long the child takes. It starts when the pieces land and stops at the last piece.
- Shuffle mixes the pieces still in the tray. Pieces already placed stay where they are.

These are current behaviour, and open to change: the timer runs while Help is open, "Start now" skips the 10 seconds, pieces never need turning, and the sizes are 4, 6, 9 and 12.

## Files

| File | What it holds |
|---|---|
| `index.html` | The page's structure |
| `css/style.css` | All styles; light and dark colours are at the top |
| `js/pictures.js` | The pictures and their groups (`CATS`, `PICS`) |
| `js/cutter.js` | Piece shapes (`GRID`, `cut(n)`) |
| `js/game.js` | Saved settings, sound, the picture list, playing |
| `tests/smoke.py` | Plays the game in a browser and checks the rules above |

The scripts load in the order pictures, cutter, game. They are plain scripts, not modules, so that the game works when `index.html` is opened straight from disk. Keep it that way: no build step, no libraries.

`game.js` keeps the current puzzle in `g`. `g.phase` goes `look` → `burst` → `play` → `end`, and pieces can be moved only in `play`.

## When changing things

- Run `python tests/smoke.py` before committing, and look at the page at phone and computer widths. Add a check for each new rule.
- Work on a branch for each feature, and tick it off in `ROADMAP.md`.
- Pictures are original drawings on a 600 x 450 canvas. Don't draw known characters, logos or brands. Put something in every corner, or some pieces will be blank.
- Keep facts read aloud short, true and simple.
- Touch targets are at least 44px. Everything must work with a finger, a mouse and the keyboard, and with reduced motion turned on.
- Saved data lives in `localStorage` under `lpp:`. Keep old saved stars and best times working.
- This is for children: no ads, tracking, accounts, chat or outside links.

A copy of the game also exists as a Claude artifact, in one file. It is separate and does not update from this repo.
