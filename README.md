# Jam Town

A top-down traffic puzzle game for phones: 100 levels, a daily puzzle, and vehicles and paint to unlock. It works offline. Progress stays on the player's device unless they turn on sync.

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
| `src/save.js`, `src/sync.js` | Saving, and syncing between devices |
| `src/tour.js` | The tutorial on level 1, and the Stop traffic card |
| `src/privacy.html` | The privacy page, shown in Settings and at `privacy.html` |
| `src/config.json` | The name of the game, its web address and the sync address. `preview.png` is the link picture and has the name drawn in it |
| `src/style.css` | Menus and buttons |
| `docs/` | The built game. Don't edit this by hand |

Then run `node build.js` (it only needs Node.js) and commit the result, including `docs`.

### Level format

- `v`: vehicles as `[column, row, length, "h" or "v"]`. The first is the one to rescue, or the first two when `h` is 2
- `z`: crossings as `[column, row, 0 or 1]`
- `c`: roadworks as `[column, row]`
- `r`: railway as `[row, 0 to 2]`
- `par`: fewest possible moves

## Sync between devices (optional)

`server/index.js` is a small Cloudflare Worker that keeps one scrambled save per sync code. The code never leaves the player's devices, so the server cannot read the saves. Nothing else is stored: no names, emails or passwords. A save is forgotten when the player deletes it, or after 400 days without a sync.

To set it up, connect this repository to Cloudflare (**Workers & Pages > Create application > GitHub**), leave the build settings as they are, and deploy. Then put the address it gives you in `src/config.json` as `syncUrl` and run `node build.js`. While `syncUrl` is empty, the game has no sync button.

`ORIGINS` in `wrangler.toml` lists the websites allowed to use the server. Change it if the game moves to another address.

`src/save.js` holds the save format and how two saves are combined. `src/sync.js` does the syncing.

## Licences

The art, music, sounds and code were made for this game, with no outside assets.
The fonts, Pixelify Sans and Atkinson Hyperlegible, are under the SIL Open Font License 1.1 (see `fonts`).
