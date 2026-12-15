/* ============================================================
   YOUR GAMES — add a new game by copying one block below and editing it.
   Everything else (search, "Top 3" pills, the Releases page and the
   game's own info page) is generated from this list.

   Required:   id (unique, lowercase, no spaces), name, status
   status:     'soon'  -> shows under "Releasing soon" on the Releases page
               'dev'   -> shows under "Currently in development"
               'hidden'-> searchable + has a page, but not listed on Releases
   Optional (sensible placeholders are used when left out):
     genre        small grey line on the Releases card ("Shooter")
     blurb        text on the Releases card (use \n for a line break)
     year, category, platforms   the little tag boxes on the game page
     description  paragraph on the game page (use \n to force a line break)
     icon         image path, e.g. 'assets/my-game.png' (put the file in /assets)
     updates      [{ version, date, title, text }]   (the first 2 are shown)
     fixed        ['...']                            (first 3 shown)
     issues       ['...']                            (first 3 shown)
     team         [{ name, role }]                   (first 3 shown)
   ============================================================ */
window.SSE_GAMES = [
  {
    id: 'unnamed-1',
    name: 'Unnamed game',
    status: 'soon',
    genre: 'Shooter',
    blurb: 'Help your team defeat the most feared worrior  in the world.\ncollect minerals, scaps, and diamonds to craft your favorite gun',
    year: '2026',
    category: 'Action/Mystery',
    platforms: 'XBOX • PLAYSTATION • PC',
    description:
      'Experience the mysterious adventure where nothing has a name yet-not the world, the\n' +
      'rules, or the reason you’re here. Explore shifting environments, uncover hidden clujes, and\n' +
      'piece together what happened before everything went blank. Every choice shapes the story\n' +
      'as you carve out your own path in a place still waiting to be defined',
    icon: 'assets/game-icon.png',
    updates: [
      { version: 'V1.0.0', date: 'AUG 27', title: 'THE MYSTERIOUS WORLD', text: 'Discover the mysterious world and uncover its darkest secrets' },
      { version: 'V1.1.0', date: 'DEC 9th', title: 'NEW AND IMPROVED', text: 'The world is looking different...' }
    ],
    fixed: ['Jump animation', 'Camera shake on impact', 'Player hitboxes'],
    issues: ['character swapping', 'impossible puzzles', 'TTS'],
    team: [
      { name: 'unknown', role: 'Lead Developer' },
      { name: 'unknown', role: 'Audio production' },
      { name: 'unknown', role: 'Lead animator' }
    ]
  },
  {
    id: 'unnamed-2',
    name: 'Game name two',
    status: 'soon',
    genre: 'platformer',
    blurb: 'You have been sent to this parkour world and your objective is to\nescape and get back home to your family. Can you do it?'
  },
  {
    id: 'unnamed-3',
    name: 'Game name three',
    status: 'dev',
    genre: 'Adventure',
    blurb: 'Discover a new world with uncanny physics and beautiful adventures\nDive into the forgotten world and discover new things'
  },
  {
    id: 'unnamed-4',
    name: 'Game name three',
    status: 'dev',
    genre: 'shooter',
    blurb: 'Action packed battle royale game'
  }

  /* ---- copy this block to add a game (remember the comma before it) ----
  ,{
    id: 'my-new-game',
    name: 'My New Game',
    status: 'dev',
    genre: 'Racing',
    blurb: 'One or two lines for the Releases card.',
    year: '2027',
    category: 'Racing/Arcade',
    platforms: 'PC • MOBILE',
    description: 'A paragraph for the game page.',
    icon: 'assets/my-new-game.png',
    updates: [{ version: 'V0.1.0', date: 'JAN 5', title: 'FIRST BUILD', text: 'What changed.' }],
    fixed: ['Something fixed'],
    issues: ['Something known'],
    team: [{ name: 'Your Name', role: 'Lead Developer' }]
  }
  ---------------------------------------------------------------------- */
];
