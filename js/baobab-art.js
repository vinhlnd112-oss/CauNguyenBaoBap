/**
 * Procedural botanical foliage, fine twigs, and hanging seed pods
 * modeled after the real HCMUE Baobab tree's tall, lacy, dome-shaped crown.
 */
window.BaobabApp = window.BaobabApp || {};

window.BaobabApp.BaobabArt = (function () {
  const SVG_NS = 'http://www.w3.org/2000/svg';

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function svgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, String(v));
    }
    return el;
  }

  // Towering, rounded-fan canopy zones matching the real HCMUE Baobab photo
  const CROWN_ZONES = [
    // Lower-left side bough (above the white/red building)
    { cx: 165, cy: 290, rx: 68, ry: 42, count: 24 },
    // Mid-left full crown
    { cx: 215, cy: 205, rx: 84, ry: 56, count: 36 },
    // Upper-left towering peak
    { cx: 315, cy: 112, rx: 86, ry: 54, count: 38 },
    // Center crown mass
    { cx: 405, cy: 135, rx: 92, ry: 58, count: 42 },
    // Upper-right dome
    { cx: 515, cy: 122, rx: 82, ry: 52, count: 36 },
    // Mid-right spreading bough
    { cx: 595, cy: 210, rx: 86, ry: 52, count: 34 },
    // Far-right lacy branch tip
    { cx: 660, cy: 245, rx: 56, ry: 34, count: 20 },
    // Inner lower foliage tuft around the main fork (visible in photo!)
    { cx: 418, cy: 330, rx: 46, ry: 24, count: 16 }
  ];

  function createPalmateLeafCluster(cx, cy, scale, angle, fill, opacity) {
    // Feathery, lacy palmate-style Baobab leaf cluster
    const g = svgEl('g', {
      transform: `translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) rotate(${angle.toFixed(1)}) scale(${scale.toFixed(2)})`,
      opacity: opacity.toFixed(2)
    });
    g.appendChild(
      svgEl('path', {
        d: 'M-13 1 C-11 -7, -5 -12, 0 -8 C4 -14, 11 -10, 10 -2 C16 -3, 15 6, 8 7 C9 13, 0 13, -2 7 C-9 12, -15 7, -13 1 Z',
        fill
      })
    );
    return g;
  }

  function render() {
    const deepLayer = document.getElementById('baobab-foliage-deep');
    const midLayer = document.getElementById('baobab-foliage-mid');
    const litLayer = document.getElementById('baobab-foliage-lit');
    const podsLayer = document.getElementById('baobab-pods');

    if (!deepLayer || !midLayer || !litLayer) return;

    deepLayer.innerHTML = '';
    midLayer.innerHTML = '';
    litLayer.innerHTML = '';
    if (podsLayer) podsLayer.innerHTML = '';

    const rand = mulberry32(52012026);

    // Authentic dark tropical green foliage tones matching the real photo
    const deepTones = ['#122419', '#172d1f', '#1c3525'];
    const midTones = ['#213e2a', '#294c32', '#31593b'];
    const litTones = ['#3e6e48', '#4d8256', '#619668'];

    CROWN_ZONES.forEach((zone) => {
      for (let i = 0; i < zone.count; i++) {
        const theta = rand() * Math.PI * 2;
        const r = Math.sqrt(rand());
        const x = zone.cx + Math.cos(theta) * zone.rx * r;
        const y = zone.cy + Math.sin(theta) * zone.ry * r;
        const angle = (rand() - 0.5) * 100;

        // Layer 1: Deep interior foliage
        const sDeep = 0.72 + rand() * 0.65;
        const fDeep = deepTones[Math.floor(rand() * deepTones.length)];
        deepLayer.appendChild(createPalmateLeafCluster(x, y + 5, sDeep, angle, fDeep, 0.85 + rand() * 0.14));

        // Layer 2: Mid lacy canopy
        if (rand() > 0.2) {
          const sMid = 0.58 + rand() * 0.52;
          const fMid = midTones[Math.floor(rand() * midTones.length)];
          midLayer.appendChild(
            createPalmateLeafCluster(x + (rand() - 0.5) * 10, y - 2, sMid, angle + 22, fMid, 0.78 + rand() * 0.2)
          );
        }

        // Layer 3: Sunlit / moonlit outer leaf tips
        if (y < zone.cy + 10 && rand() > 0.42) {
          const sLit = 0.42 + rand() * 0.38;
          const fLit = litTones[Math.floor(rand() * litTones.length)];
          litLayer.appendChild(
            createPalmateLeafCluster(x + 3, y - 6, sLit, angle - 18, fLit, 0.5 + rand() * 0.32)
          );
        }
      }
    });
  }

  return { render };
})();
