/* ============================================================
   JOIN PAGE ROLES — add / remove / reorder roles here.
   status: 'open' or 'closed'   (closed roles can't be selected)
   group:  which tab the role belongs to (must match a name in SSE_ROLE_GROUPS)
   desc:   2 short lines (use \n for the line break, ~55 characters per line)
   ============================================================ */
/* Tab names, in order. The cards are shown group by group in this order.
   Rename a group here AND on its roles. A group with no roles gets no tab. */
window.SSE_ROLE_GROUPS = ['Featured', 'Design', 'Programming', 'Art', 'Audio', 'QA', 'Other'];

window.SSE_ROLES = [
  { group: 'Featured', title: '3D Animation & modeling', status: 'open', desc: 'Create character models, rig skeletons, and animate smooth\nmovement and cutscenes for upcoming SSE games' },
  { group: 'Featured', title: '3D Environment & prop Artist', status: 'open', desc: 'Build environments, props and set pieces that bring\nthe worlds of upcoming SSE games to life' },
  { group: 'Featured', title: 'UI & Sound designer', status: 'open', desc: 'Design menus, HUDs and interfaces, and craft the sound\neffects that make every action feel good' },

  /* ---- Design ---- */
  { group: 'Design', title: 'Game Designer', status: 'open', desc: 'Shape the core ideas, rules and fun of our games,\nfrom first pitch to final polish' },
  { group: 'Design', title: 'Systems Designer', status: 'open', desc: 'Design and balance the economies, progression and\nrules that make our game systems tick' },
  { group: 'Design', title: 'Level Designer', status: 'open', desc: 'Lay out playable spaces, pacing and challenges that\nguide players through every level' },
  { group: 'Design', title: 'Narrative Designer / Writer', status: 'open', desc: 'Write stories, dialogue and lore, and weave them into\ngameplay so every moment has meaning' },
  { group: 'Design', title: 'Technical Designer', status: 'open', desc: 'Bridge design and code: script gameplay, build tools\nand prototype features inside the engine' },

  /* ---- Programming ---- */
  { group: 'Programming', title: 'Gameplay Programmer', status: 'open', desc: 'Code player mechanics, controls and game rules that\nfeel responsive and fun to play' },
  { group: 'Programming', title: 'AI Programmer', status: 'open', desc: 'Build enemy, ally and NPC behavior with pathfinding,\ndecision-making and smart encounters' },
  { group: 'Programming', title: 'Engine & Graphics Programmer', status: 'open', desc: 'Work on rendering, shaders and engine tech to keep\nour games fast and great looking' },
  { group: 'Programming', title: 'Network Programmer', status: 'open', desc: 'Build multiplayer, matchmaking and online services\nthat stay smooth and secure' },
  { group: 'Programming', title: 'Physics & Tools Programmer', status: 'open', desc: 'Create physics systems and the in-house tools that\nhelp the whole team build faster' },
  { group: 'Programming', title: 'Audio Programmer', status: 'open', desc: 'Implement sound systems, mixing and adaptive music\nso audio reacts to gameplay' },

  /* ---- Art ---- */
  { group: 'Art', title: 'Concept Artist', status: 'open', desc: 'Explore characters, worlds and moods through sketches\nand paintings that set the visual direction' },
  { group: 'Art', title: 'Texture & Material Artist', status: 'open', desc: 'Craft textures and materials that give surfaces\ndetail, realism and style' },
  { group: 'Art', title: 'VFX / FX Artist', status: 'open', desc: 'Make explosions, magic, weather and impacts that\nsell every hit and spell' },
  { group: 'Art', title: 'Technical Artist', status: 'open', desc: 'Connect art and engineering: shaders, rigs, pipelines\nand performance for our assets' },
  { group: 'Art', title: 'Lighting Artist', status: 'open', desc: 'Set the mood and tone of every scene with lighting\nthat guides players and sells the world' },
  { group: 'Art', title: 'UI / Icon Artist', status: 'open', desc: 'Design menus, HUDs, icons and logos that look\ngreat and are easy to read at a glance'},

  /* ---- Audio ---- */
  { group: 'Audio', title: 'Composer', status: 'open', desc: 'Write original music and themes that set the\nemotion and energy of our games' },
  { group: 'Audio', title: 'Sound Designer', status: 'open', desc: 'Create impacts, footsteps, ambience and effects\nthat make every action feel satisfying' },
  { group: 'Audio', title: 'Voice Actor', status: 'open', desc: 'Bring our characters to life with recorded\nlines, grunts, shouts and narration' },
  { group: 'Audio', title: 'Audio Implementer', status: 'open', desc: 'Set up and mix sounds in-game so music and\neffects react to what the player does' },
  { group: 'Audio', title: 'Foley Artist', status: 'open', desc: 'Record real-world sounds like cloth, steps and\nprops to give our games a natural feel' },

  /* ---- QA ---- */
  { group: 'QA', title: 'QA Tester', status: 'open', desc: 'Play, break and report bugs so every release ships\npolished and ready for players' },
  { group: 'QA', title: 'QA Build / Compatibility Engineer', status: 'open', desc: 'Verify builds across platforms and hardware, and\nautomate checks to catch issues early' },

  /* ---- Everything else ---- */
  { group: 'Other', title: 'Other / Something else', status: 'open', desc: 'Don’t see your role? Tell us what you do best and how\nyou would help SSE make great games' }
];
