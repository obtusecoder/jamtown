# Jam Town

A top-down traffic puzzle game for phones: 100 levels, a daily puzzle, and vehicles and paint to unlock. It works offline, and progress stays on the player's device.

## Put it online

In this repository, go to **Settings > Pages**, choose **Deploy from a branch**, then `main` and `/docs`.
GitHub Pages needs a public repository on the free plan. On a paid plan it works from a private one, but the site itself can still be public.

Open the link once while online, then add it to the Home Screen:

- iPhone: Share > Add to Home Screen
- Android: browser menu > Install app

## Keyboard

Arrows choose a vehicle or slide it, Enter picks it up or puts it down, L stops traffic, G drives out, U undoes, H gives a hint, T calls a tow truck, R restarts and P pauses.

## Change it

| File | What it holds |
| --- | --- |
| `src/game.js` | Rules, art, sound and text. `CHAPTERS`, `TIPS`, `RANKS`, `VEHICLES`, `PAINTS`, `PAY` and `rules()` near the top are the easy ones |
| `src/levels.json` | The 100 levels, one per line |
| `src/daily.json` | The 64 daily puzzles, each also used mirrored, so they repeat after 128 days |
| `src/style.css` | Menus and buttons |
| `docs/` | The built game. Don't edit this by hand |

Then run `node build.js` (it only needs Node.js) and commit the result, including `docs`.

### Level format

- `v`: vehicles as `[column, row, length, "h" or "v"]`. The first is the one to rescue, or the first two when `h` is 2
- `z`: crossings as `[column, row, 0 or 1]`
- `c`: roadworks as `[column, row]`
- `r`: railway as `[row, 0 to 2]`
- `par`: fewest possible moves

## Licences

The art, music, sounds and code were made for this game, with no outside assets.
The fonts, Pixelify Sans and Atkinson Hyperlegible, are under the SIL Open Font License 1.1 (see `fonts`).
