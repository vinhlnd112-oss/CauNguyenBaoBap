/**
 * Global configuration, traditional desaturated lantern palettes, and Baobab branch anchors.
 */
window.BaobabApp = window.BaobabApp || {};

window.BaobabApp.Config = {
  SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbxHlgsXcSEAThlS8a39JqwjxqGrcKhSS6N-jC9zsuN5s4A71FQeuORRh5LAYIKQAW8i/exec',
  STORAGE_KEY: 'baobab_wishes_5201cnttb_sheets_fallback',
  LIKED_KEY: 'baobab_wishes_liked_ids_v1',
  THEME_KEY: 'baobab_theme_pref_v1',

  COLOR_MAP: {
    gold: {
      fill: '#d99b26',
      core: '#fef3c7',
      stroke: '#f5d78e',
      rib: '#925e10',
      glow: '#d99b26',
      accentBorder: '#d99b26',
      badge: 'bg-amber-500/15 text-amber-500 border-amber-500/30'
    },
    blue: {
      fill: '#3882a6',
      core: '#e0f2fe',
      stroke: '#a8d5ea',
      rib: '#1e4f68',
      glow: '#3882a6',
      accentBorder: '#3882a6',
      badge: 'bg-sky-500/15 text-sky-400 border-sky-500/30'
    },
    red: {
      fill: '#c83e4d',
      core: '#ffe4e6',
      stroke: '#f3b2b9',
      rib: '#7f1d28',
      glow: '#c83e4d',
      accentBorder: '#c83e4d',
      badge: 'bg-rose-500/15 text-rose-400 border-rose-500/30'
    },
    jade: {
      fill: '#2a8c6e',
      core: '#d1fae5',
      stroke: '#9adcc5',
      rib: '#165340',
      glow: '#2a8c6e',
      accentBorder: '#2a8c6e',
      badge: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
    }
  },

  // Coordinates aligned with the real HCMUE Baobab photo (viewBox 0 0 800 600)
  TREE_ANCHORS: [
    { x: 210, y: 275, type: 'lantern' },
    { x: 248, y: 210, type: 'ribbon' },
    { x: 298, y: 162, type: 'lantern' },
    { x: 355, y: 132, type: 'ribbon' },
    { x: 416, y: 146, type: 'lantern' },
    { x: 478, y: 144, type: 'lantern' },
    { x: 536, y: 186, type: 'ribbon' },
    { x: 584, y: 234, type: 'lantern' },
    { x: 542, y: 278, type: 'ribbon' },
    { x: 278, y: 292, type: 'lantern' },
    { x: 332, y: 238, type: 'lantern' },
    { x: 442, y: 232, type: 'ribbon' },
    { x: 494, y: 266, type: 'lantern' },
    { x: 186, y: 236, type: 'ribbon' },
    { x: 386, y: 214, type: 'lantern' }
  ]
};
