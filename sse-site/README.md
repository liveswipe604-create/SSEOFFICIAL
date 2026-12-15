# SSE — Sighswipe Entertainment

Static site, no build step. Open the folder in VS Code and either:

- right-click `index.html` → **Open with Live Server** (extension "Live Server"), or
- run `npm start` (uses `npx serve .`), or `python3 -m http.server`.

(Serve it over http — don't double-click the file — so the fonts/images load.)

## Adding a game
Open `js/games.js`, copy the commented template at the bottom, paste it after the last game (with a comma before it) and fill it in. That's all —
search, the Top 3 pills, the Releases page and the game's own info page (`#/game/<id>`) are built from that list.
Put the game's icon image in `assets/` and point `icon` at it.

## Pages (hash routes)
| Route | Page |
|---|---|
| `#/` | Search / home |
| `#/game/<id>` | Game detail (from search, a "Top 3" pill or a Releases card) |
| `#/releases` | Releases (top-right **RELEASES**) |
| `#/join` | Join SSE (top-left **JOIN OUR TEAM**) |

## Files
- `css/style.css` – all layout on a fixed 1920×1080 stage (scaled to fit the window)
- `js/games.js` – **your list of games (edit this one)**
- `js/app.js` – routing + exit/enter page transitions (tune the `T` object for timing)
- `js/particles.js` – interactive particle background (drag anywhere to pan it; it glides on release; hover pushes particles away)
- `assets/` – local fonts + game icon

Forms log to the console; the `fetch` hook points are marked in `app.js`.
