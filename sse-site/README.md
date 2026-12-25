# SSEOFFICIAL

Static site, no build step. Open the folder in VS Code and either:

- right-click `index.html` → **Open with Live Server** (extension "Live Server"), or
- run `npm start` (uses `npx serve .`), or `python3 -m http.server`.

(Serve it over http — don't double-click the file — so the fonts/images load.)

## Pages (hash routes)
| Route | Page |
|---|---|
| `#/` | Search / home |
| `#/game/<id>` | Game detail (from search, a "Top 3" pill or a Releases card) |
| `#/releases` | Releases (top-right **RELEASES**) |
| `#/join` | Join SSE (top-left **JOIN OUR TEAM**) |

## Adding a game
Open `js/data/games.js`, copy the commented template at the bottom, paste it after the last game (with a comma before it) and fill it in.
Search, the Top 3 pills, the Releases page, the game's own info page (`#/game/<id>`) and the floating game icons in the
background are all built from that list. Put the game's icon image in `assets/` and point `icon` at it.

## Adding or changing roles
Open `js/data/roles.js`. Each role has a `group:` (Featured, Design, Programming, Art, Audio, QA or Other). The group names live in
`SSE_ROLE_GROUPS` at the top — they become the tabs above the role cards, and the vertical divider text between groups.
The role cards scroll sideways (mouse wheel, drag, or click a tab).

## Folder layout
```
sse-site/
├── index.html
├── README.md
├── package.json
├── assets/            fonts + game icons
├── css/               style.css, mobile.css
└── js/
    ├── core/          app.js, particles.js, sounds.js, auth.js
    ├── data/          games.js, roles.js   (the files I edit the most)
    └── admin/         admin.js
```
`index.html` loads the scripts in this order: data → sounds → particles → auth → app → admin.

## Files
- `index.html` – the four pages, the Admin button and the admin panel
- `css/style.css` – desktop layout on a fixed 1920×1080 stage (scaled to fit the window)
- `css/mobile.css` – phone layout. Only loads at 820px wide or less (or 480px tall or less); pages become normal scrolling columns
- `js/data/games.js` – **your list of games (edit this one)**
- `js/data/roles.js` – **your list of roles and role groups (edit this one)**
- `js/core/app.js` – routing, exit/enter page transitions (tune the `T` object for timing), search, Top 3 pills, role tabs and cards, report/apply forms
- `js/core/particles.js` – interactive particle background and floating game icons (drag anywhere to pan; it glides on release; hover pushes things away)
- `js/admin/admin.js` – admin dashboard (bottom-right **Admin** button). Only shows for emails in the Supabase `admins` table
- `js/core/auth.js` – sign up / sign in and saving applications to Supabase *(your copy)*
- `js/core/sounds.js` – Web Audio sound effects *(your copy)*
- `assets/` – local fonts + the default game icon

## Backend (Supabase)
- **Auth:** email + password. Site URL and Redirect URLs are set under Authentication → URL Configuration (use your hosted address, not `127.0.0.1`, once the site is live).
- **`applications` table:** created when someone submits the Join form while signed in (`status` starts as `pending`).
- **`admins` table:** emails allowed to see all applications and change their status in the admin dashboard.
- **Accepting an application:** a Database Webhook fires the Edge Function `send-offer` when `status` changes to `accepted`. It emails the applicant the "Congratulations" message with your payment-form link.
- **Secrets** (email keys, Apps Script URL/token) live in Supabase → Edge Functions → Secrets. **Never put them in site files.** Only the publishable key and project URL go in `core/auth.js`.

## Notes
- The report form on game pages still just logs to the console; the `fetch` hook point is marked in `core/app.js`.
- Don't collect bank details on the site. The payment form (Google Form) asks for a payment handle instead.