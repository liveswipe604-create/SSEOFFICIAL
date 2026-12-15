/* ============================================================
   GAMES — add a new game by copying one block below and editing it.
   Everything else (search, "Top 3" pills, the Releases page and the
   game's own info page) is generated from this list.

   Required:   id (unique, lowercase, no spaces), name, status
   status:     'soon'  -> shows under "Releasing soon" on the Releases page
               'dev'   -> shows under "Currently in development"
               'hidden'-> searchable + has a page, but not listed on Releases
   Optional (sensible placeholders are used when left out):
     genre        small grey line on the Releases card ("Shooter")
     blurb        brief description of the game(use \n for a line break)
     year, category, platforms   the little tag boxes on the game page
     description  full description of the game (use \n to force a line break)
     icon         image path, e.g. 'assets/my-game.png' (put the file in /assets)
     updates      [{ version, date, title, text }]   (the first 2 are shown)
     fixed        ['...']                            (first 3 shown)
     issues       ['...']                            (first 3 shown)
     team         [{ name, role }]                   (first 3 shown)
   ============================================================ */
window.SSE_GAMES = [
  {
    id: 'unnamed-1',
    name: 'Apex Legends',
    status: 'hidden',
    genre: 'FPS',
    blurb: 
      'free-to-play battle royale hero shooter developed by Respawn Entertainment and published by Electronic Arts.\n' + 
      'where squads of unique characters combine ("Legends) combine\n' +
      'fluid movement, gunplay, and tactical abilities to fight to be the last team standing.',
    year: '2026',
    category: 'FPS/Battle Royale',
    platforms: 'XBOX • PLAYSTATION • PC • MOBILE • NINTENDO SWITCH',
    description:
      'Free-to-play first-person battle royale hero shooter developed by Respawn Entertainment and published by Electronic Arts.\n' + 
      'Set in the science fiction "Titanfall universe, the\n' +
      'game takes place in the Outlands, where competitors enter a televised bloodsport called the\n' +
      'Apex Games to fight for glory, fame, and survival.',
    icon: 'assets/apex legends.jpg',
    updates: [
      { version: 'V1.0.0', date: 'AUG 27', title: 'New Legends', text: 'New characters added!' },
      { version: 'V1.1.0', date: 'DEC 9th', title: 'NEW AND IMPROVED', text: 'smoother animations, graphics, and gameplay' }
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
    name: 'Rocket League',
    status: 'soon',
    genre: 'sports',
    blurb: 
      'fast-paced vehicular soccer game where rocket-powered cars boost, jump, and flip to knock a giant ball into the opponents goal blending arcade sports, physics-driven driving, car customization \n',
    year: '2026',
    category: 'Sports/Arcade',
    platforms: 'XBOX • PLAYSTATION • PC • MOBILE • NINTENDO SWITCH',
    description:
      'Fast-paced vehicular soccer video game developed by Psyonix where rocket-powered cars\n' +
      'compete in five-minute matches to hit a giant ball into the opponent\'s goal.\n' +
      'everything you do with the car is controlled manually which makes this game challenging\n' +
      'it blends easy-to-grasp arcade rules with high-skill physics mechanics.\n',
    icon: 'assets/rocket league.jpg',
    updates: [
      { version: 'V1.0.0', date: 'SEP 15', title: 'Kickoff', text: 'Initial release with basic features and modes.' },
      { version: 'V1.2.0', date: 'NOV 20', title: 'New Arenas', text: 'Added new arenas and improved matchmaking.' }
    ],
    fixed: ['Ball physics', 'Matchmaking issues', 'Car customization bugs'],
    issues: ['Server stability', 'Leaderboard glitches', 'Audio sync problems'],
    team: [
      { name: 'unknown', role: 'Lead Developer' },
      { name: 'unknown', role: 'Audio production' },
      { name: 'unknown', role: 'Lead animator' },
      { name: 'unknown', role: 'Game Designer' },
      { name: 'unknown', role: 'UI/UX Designer' },
      { name: 'unknown', role: 'QA Tester' }
    ] 
  },
  {
    id: 'unnamed-3',
    name: 'Rainbow Six Siege',
    status: 'soon',
    genre: 'Tactical shooter and first-person shooter',
    blurb: 
      'A tactical military shooter series centered on Team Rainbow, an elite multinational counter-terrorist unit tackling high-stakes hostage rescues, bomb defusals, and global threats. through strategy, teamwork, and close-quarters combat.\n',
    year: '2026',
    category: 'Tactical Shooter/FPS',
    platforms: 'XBOX • PLAYSTATION • PC • MOBILE • NINTENDO SWITCH',
    description:
      'Based on Tom Clancy\'s novel of the same name, the franchise began in 1998 by\n' +
      'pioneering realistic tactical shooter mechanics such as pre-mission planning, limited\n' +
      'ammunition, and one-shot lethality. While early entries focused on single-player campaign\n' +
      'planning and squad management, the series shifted into competitive esports\n',
    icon: 'assets/rainbow six.avif',
    updates: [
      { version: 'V1.0.0', date: 'OCT 10', title: 'Initial Release', text: 'Launch of the game with core features and operators.' },
      { version: 'V1.3.0', date: 'DEC 5', title: 'New Operators', text: 'Added new operators and maps for enhanced gameplay.' }
    ],
    fixed: ['Weapon recoil', 'Map glitches', 'Operator abilities'],
    issues: ['Matchmaking delays', 'Server lag', 'Audio inconsistencies'],
    team: [
      { name: 'unknown', role: 'Lead Developer' },
      { name: 'unknown', role: 'Audio production' },
      { name: 'unknown', role: 'Lead animator' },
      { name: 'unknown', role: 'Game Designer' },
      { name: 'unknown', role: 'UI/UX Designer' },
    ]
  },
  {
    id: 'unnamed-4',
    name: 'Peak',
    status: 'dev',
    genre: 'Co-op climbing, survival, and action-adventure.',
    blurb: 
      'PEAK is a co-op climbing game where the slightest mistake can spell your doom as you and up to three friends play lost nature scouts trying to scale a massive central mountain on a mysterious island for rescue.\n',
    year: '2026',
    category: 'First-person multiplayer/indie game',
    platforms: 'XBOX • PLAYSTATION • PC • MOBILE • NINTENDO SWITCH',
    description: 
      'Play solo or with up to three friends as lost nature scouts stranded on a mysterious island.\n' +
      'Climb a massive mountain whose layout changes every 24 hours across perilous biomes.\n' +
      'Manage stamina, hunger, and shifting weather while scavenging tools and questionable food.\n',
    icon: 'assets/peak.webp',
    updates: [
      { version: 'V0.1.0', date: 'JAN 5', title: 'FIRST BUILD', text: 'What changed.' },
      { version: 'V0.2.0', date: 'FEB 10', title: 'NEW FEATURES', text: 'Added new climbing mechanics and weather effects.' }
    ],
    fixed: ['Climbing physics', 'Weather system bugs', 'Multiplayer sync issues'],
    issues: ['Server stability', 'Audio glitches', 'UI inconsistencies'],
    team: [
      { name: 'unknown', role: 'Lead Developer' },
      { name: 'unknown', role: 'Audio production' },
      { name: 'unknown', role: 'Lead animator' }
    ]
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
