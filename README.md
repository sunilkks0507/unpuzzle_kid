# Little picture puzzles

A simple jigsaw game for young children, with 20 cartoon pictures: animals, birds, things at home, food and things that go.

## Play

Download the repository and open `index.html` in a browser. There is nothing to install or build.

1. Choose 4, 6, 9 or 12 pieces, then pick a picture.
2. Look at the whole picture for 10 seconds, or press **Start now**.
3. The picture bursts into pieces. Drag each one back to its place on the board.

- **Shuffle** mixes up the pieces still in the tray.
- **Help** shows the finished picture over a blurred page, and can place one piece.
- The timer starts when the pieces land and keeps running while Help is open.
- The speaker button turns the sounds and the spoken words on or off.

With a keyboard: Tab to a piece, move it with the arrow keys, and press Enter to put it down.

## How it is made

- `index.html` is the page.
- `css/style.css` holds the styles.
- `js/pictures.js` holds the pictures, which are SVG shapes drawn in code.
- `js/cutter.js` cuts a picture into jigsaw pieces.
- `js/game.js` runs the game.

The only thing loaded from outside is the Baloo 2 font from Google Fonts; without it, the page uses a standard font.

Best times, finished pictures and settings are saved in the browser on that device. Nothing is sent anywhere.

### Add a picture

Add an entry to a group in the `CATS` list in `js/pictures.js`:

```js
['id', 'Name', 'A short sentence to read aloud.', () => /* SVG shapes on a 600 x 450 canvas */]
```

The helpers above the list draw the shapes: `E` (ellipse), `P` (filled path), `R` (rectangle), `L` (line) and `eye`.

### Test

`tests/smoke.py` plays the game in a browser and checks that it works:

```
pip install playwright && playwright install chromium
python tests/smoke.py
```

What comes next is in [ROADMAP.md](ROADMAP.md).
