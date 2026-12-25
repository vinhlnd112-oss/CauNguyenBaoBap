/**
 * Renders hanging paper lanterns & silk prayer ribbons onto the Baobab SVG tree,
 * and manages the interactive wish inspection popover.
 */
window.BaobabApp = window.BaobabApp || {};

window.BaobabApp.TreeRenderer = (function () {
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const { COLOR_MAP, TREE_ANCHORS } = window.BaobabApp.Config;

  function createSvgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, String(v));
    }
    return el;
  }

  function buildLanternGroup(palette, index) {
    const group = createSvgEl('g');

    // Soft ambient halo around lantern
    const halo = createSvgEl('circle', {
      cx: 0,
      cy: 39,
      r: 20,
      fill: palette.fill,
      opacity: 0.28,
      class: 'lantern-glow-pulse'
    });
    halo.style.setProperty('--glow-dur', `${2.6 + (index % 3) * 0.6}s`);
    group.appendChild(halo);

    // Paper lantern body
    const body = createSvgEl('rect', {
      x: -9.5,
      y: 26,
      width: 19,
      height: 23,
      rx: 7.5,
      fill: palette.fill,
      stroke: palette.stroke,
      'stroke-width': '1.1'
    });
    group.appendChild(body);

    // Inner candle core glow
    const core = createSvgEl('ellipse', {
      cx: 0,
      cy: 37.5,
      rx: 4.5,
      ry: 7,
      fill: palette.core,
      opacity: 0.65
    });
    group.appendChild(core);

    // Bamboo ribs for authentic lantern texture
    const ribLeft = createSvgEl('path', {
      d: 'M-4.5 26.5 C-7.2 33, -7.2 42, -4.5 48.5',
      fill: 'none',
      stroke: palette.rib,
      'stroke-width': '0.8',
      opacity: '0.55'
    });
    const ribRight = createSvgEl('path', {
      d: 'M4.5 26.5 C7.2 33, 7.2 42, 4.5 48.5',
      fill: 'none',
      stroke: palette.rib,
      'stroke-width': '0.8',
      opacity: '0.55'
    });
    group.appendChild(ribLeft);
    group.appendChild(ribRight);

    // Top and bottom wooden rims
    group.appendChild(createSvgEl('rect', {
      x: -5.5, y: 24, width: 11, height: 3, rx: 1.2, fill: '#1e293b', stroke: palette.stroke, 'stroke-width': '0.5'
    }));
    group.appendChild(createSvgEl('rect', {
      x: -5, y: 48, width: 10, height: 2.5, rx: 1, fill: '#1e293b', stroke: palette.stroke, 'stroke-width': '0.5'
    }));

    // Silk tassel
    group.appendChild(createSvgEl('line', {
      x1: 0, y1: 50.5, x2: 0, y2: 58.5,
      stroke: palette.stroke, 'stroke-width': '1.6', 'stroke-linecap': 'round'
    }));
    group.appendChild(createSvgEl('circle', {
      cx: 0, cy: 52, r: 1.5, fill: '#fde68a'
    }));

    return group;
  }

  function buildRibbonGroup(palette) {
    const group = createSvgEl('g');

    // Hanging knot
    group.appendChild(createSvgEl('circle', {
      cx: 0, cy: 25, r: 2.2, fill: palette.stroke
    }));

    // Main silk prayer ribbon with notched tail
    group.appendChild(createSvgEl('path', {
      d: 'M-5.5 26 L5.5 26 L6.8 59 L0 53 L-6.8 59 Z',
      fill: palette.fill,
      stroke: palette.stroke,
      'stroke-width': '0.85'
    }));

    // Subtle fabric fold highlight
    group.appendChild(createSvgEl('line', {
      x1: -1.8, y1: 27, x2: -1.8, y2: 52,
      stroke: palette.core,
      'stroke-width': '1.1',
      opacity: '0.45'
    }));

    // Gold calligraphy emblem dot
    group.appendChild(createSvgEl('circle', {
      cx: 0, cy: 36, r: 1.4, fill: '#fef08a', opacity: '0.85'
    }));

    return group;
  }

  function renderTreeWishes(wishes, onOpenPopover, newestId = null) {
    const layer = document.getElementById('tree-wishes-layer');
    if (!layer) return;
    layer.innerHTML = '';

    const visibleWishes = wishes.slice(0, TREE_ANCHORS.length);
    visibleWishes.forEach((wish, i) => {
      const anchorIdx =
        typeof wish.anchorIndex === 'number'
          ? Math.abs(wish.anchorIndex) % TREE_ANCHORS.length
          : i % TREE_ANCHORS.length;
      const pos = TREE_ANCHORS[anchorIdx];
      const palette = COLOR_MAP[wish.color] || COLOR_MAP.gold;

      const node = createSvgEl('g', {
        transform: `translate(${pos.x}, ${pos.y})`,
        tabindex: '0',
        role: 'button',
        'aria-label': `Tâm nguyện của ${wish.author || 'Ẩn danh'}`
      });
      node.classList.add('lantern-node');
      if (wish.id === newestId) node.classList.add('wish-appear');

      const swingGroup = createSvgEl('g');
      swingGroup.classList.add('lantern-swing');
      swingGroup.style.setProperty('--dur', `${3.8 + (i % 4) * 0.7}s`);
      swingGroup.style.setProperty('--delay', `${(i % 5) * -0.6}s`);

      // Hanging cord
      swingGroup.appendChild(createSvgEl('line', {
        x1: 0, y1: 0, x2: 0, y2: 26,
        stroke: palette.stroke,
        'stroke-width': '1.3',
        opacity: '0.82'
      }));

      const ornament =
        pos.type === 'lantern' || i % 2 === 0
          ? buildLanternGroup(palette, i)
          : buildRibbonGroup(palette);

      swingGroup.appendChild(ornament);

      // Generous invisible touch target for effortless tapping on mobile screens
      swingGroup.appendChild(createSvgEl('circle', {
        cx: 0,
        cy: 40,
        r: 24,
        fill: 'transparent'
      }));

      node.appendChild(swingGroup);

      const handleOpen = (e) => {
        e.stopPropagation();
        onOpenPopover(wish);
      };
      node.addEventListener('click', handleOpen);
      node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleOpen(e);
        }
      });

      layer.appendChild(node);
    });
  }

  function openPopover(wish, onLike) {
    const pop = document.getElementById('wish-popover');
    if (!pop) return;

    const palette = COLOR_MAP[wish.color] || COLOR_MAP.gold;
    const tagEl = document.getElementById('pop-tag');
    tagEl.textContent = wish.category || 'Khác';
    tagEl.className = `px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${palette.badge}`;

    document.getElementById('pop-text').textContent = `"${wish.text}"`;
    document.getElementById('pop-author').textContent = wish.author || 'Ẩn danh';
    document.getElementById('pop-time').textContent = wish.timestamp || 'Vừa xong';
    document.getElementById('pop-likes').textContent = wish.likes || 0;

    const likeBtn = document.getElementById('pop-like-btn');
    likeBtn.onclick = () => onLike(wish.id, true);

    pop.classList.remove('hidden');
    window.BaobabApp.Audio.playChime(659.25);
  }

  function closePopover() {
    const pop = document.getElementById('wish-popover');
    if (pop) pop.classList.add('hidden');
  }

  return { renderTreeWishes, openPopover, closePopover };
})();
