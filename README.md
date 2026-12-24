# Little picture puzzles

A jigsaw game for ages 6 to 20, with 150 original pictures: 50 easy, 50 medium and 50 difficult. Each difficulty is grouped by age.

## Play

Download the repository and open `index.html` in a browser. There is nothing to install or build.

1. Choose Easy (4 to 12 pieces), Medium (16 to 30) or Difficult (35 to 80), and an age group if you like. Then pick a picture.
2. Look at the whole picture for 10 seconds, or press **Start now**.
3. The picture bursts into pieces. Drag each one back to its place on the board.

- **Shuffle** mixes up the pieces still in the tray. The tray shows 24 pieces at a time, and more arrive as you place them.
- **Help** shows the finished picture over a blurred page, and can place one piece.
- The timer starts when the pieces land and keeps running while Help is open.
- The speaker button turns the sounds and the spoken words on or off.

With a keyboard: Tab to a piece, move it with the arrow keys, and press Enter to put it down.

## How it is made

- `index.html` is the page.
- `css/style.css` holds the styles.
- `js/draw.js` holds the drawing tools.
- `js/pictures-easy.js`, `js/pictures-medium.js` and `js/pictures-hard.js` hold the pictures, which are SVG shapes drawn in code.
- `js/cutter.js` cuts a picture into jigsaw pieces.
- `js/game.js` runs the game.

The only thing loaded from outside is the Baloo 2 font from Google Fonts; without it, the page uses a standard font.

Best times, finished pictures and settings are saved in the browser on that device. Nothing is sent anywhere.

### Add a picture

Add an entry to one of the `addPictures('easy', '6-8', [...])` lists in the picture files:

```js
['id', 'Name', 'A short sentence to read aloud.', () => /* SVG shapes on a 600 x 450 canvas */]
```

The tools in `js/draw.js` draw the shapes: `E` (ellipse), `P` (filled path), `R` (rectangle), `L` (line), and whole things such as `tree`, `house`, `boat` and `person`.

### Test

`tests/smoke.py` plays the game in a browser and checks that it works:

```
pip install playwright && playwright install chromium
python tests/smoke.py
```

What comes next is in [ROADMAP.md](ROADMAP.md).
