/* ============================================================
   JOIN PAGE ROLES — add / remove / reorder roles here.
   status: 'open' or 'closed'   (closed roles can't be selected)
   desc:   2 short lines (use \n for the line break, ~55 characters per line)
   ============================================================ */
window.SSE_ROLES = [
  { title: '3D Animation & modeling', status: 'open', desc: 'Create character models, rig skeletons, and animate smooth\nmovement and cutscenes for upcoming SSE games' },
  { title: '3D Environment & prop Artist', status: 'open', desc: 'Build environments, props and set pieces that bring\nthe worlds of upcoming SSE games to life' },
  { title: 'UI & Sound designer', status: 'open', desc: 'Design menus, HUDs and interfaces, and craft the sound\neffects that make every action feel good' },

  /* ---- Design ---- */
  { title: 'Game Designer', status: 'open', desc: 'Shape the core ideas, rules and fun of our games,\nfrom first pitch to final polish' },
  { title: 'Systems Designer', status: 'open', desc: 'Design and balance the economies, progression and\nrules that make our game systems tick' },
  { title: 'Level Designer', status: 'open', desc: 'Lay out playable spaces, pacing and challenges that\nguide players through every level' },
  { title: 'Narrative Designer / Writer', status: 'open', desc: 'Write stories, dialogue and lore, and weave them into\ngameplay so every moment has meaning' },
  { title: 'Technical Designer', status: 'open', desc: 'Bridge design and code: script gameplay, build tools\nand prototype features inside the engine' },

  /* ---- Programming ---- */
  { title: 'Gameplay Programmer', status: 'closed', desc: 'Code player mechanics, controls and game rules that\nfeel responsive and fun to play' },
  { title: 'AI Programmer', status: 'closed', desc: 'Build enemy, ally and NPC behavior with pathfinding,\ndecision-making and smart encounters' },
  { title: 'Engine & Graphics Programmer', status: 'closed', desc: 'Work on rendering, shaders and engine tech to keep\nour games fast and great looking' },
  { title: 'Network Programmer', status: 'open', desc: 'Build multiplayer, matchmaking and online services\nthat stay smooth and secure' },
  { title: 'Physics & Tools Programmer', status: 'open', desc: 'Create physics systems and the in-house tools that\nhelp the whole team build faster' },
  { title: 'Audio Programmer', status: 'open', desc: 'Implement sound systems, mixing and adaptive music\nso audio reacts to gameplay' },

  /* ---- Art ---- */
  { title: 'Concept Artist', status: 'open', desc: 'Explore characters, worlds and moods through sketches\nand paintings that set the visual direction' },
  { title: 'Texture & Material Artist', status: 'open', desc: 'Craft textures and materials that give surfaces\ndetail, realism and style' },
  { title: 'VFX / FX Artist', status: 'open', desc: 'Make explosions, magic, weather and impacts that\nsell every hit and spell' },
  { title: 'Technical Artist', status: 'open', desc: 'Connect art and engineering: shaders, rigs, pipelines\nand performance for our assets' },

  /* ---- Audio ---- */
  { title: 'Composer', status: 'open', desc: 'Write original music and themes that set the\nemotion and energy of our games' },

  /* ---- QA ---- */
  { title: 'QA Tester', status: 'open', desc: 'Play, break and report bugs so every release ships\npolished and ready for players' },
  { title: 'QA Build / Compatibility Engineer', status: 'open', desc: 'Verify builds across platforms and hardware, and\nautomate checks to catch issues early' },

  /* ---- Everything else ---- */
  { title: 'Other / Something else', status: 'open', desc: 'Don’t see your role? Tell us what you do best and how\nyou would help SSE make great games' }
];
