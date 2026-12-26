/**
 * Main application controller: state, form handling, wishing slips wall, bell & toast.
 */
window.BaobabApp = window.BaobabApp || {};

window.BaobabApp.App = (function () {
  const { COLOR_MAP, TREE_ANCHORS } = window.BaobabApp.Config;
  const { Audio, Environment, TreeRenderer, Api } = window.BaobabApp;

  let wishes = [];
  let selectedCategory = 'Qua môn';
  let selectedColor = 'gold';
  let currentFilter = 'Tất cả';
  let searchQuery = '';
  let sortMode = 'newest'; // 'newest' | 'popular'
  let leaderboardTab = 'wishes'; // 'wishes' | 'authors'
  let isLoading = true;
  let toastTimer = null;

  function init() {
    Environment.buildAtmosphere();
    Environment.setTheme(Environment.getSavedTheme());
    if (window.BaobabApp.BaobabArt) {
      window.BaobabApp.BaobabArt.render();
    }
    bindEvents();
    loadWishes(false);
    loadExamMeta();
    if (window.BaobabApp.Chat) window.BaobabApp.Chat.init();
    connectLiveStream();
    startExamCountdown();

    // Fallback sync every 45s while tab is visible
    setInterval(() => {
      if (document.visibilityState === 'visible' && !isLoading) {
        silentRefresh();
      }
    }, 45000);
  }

  function connectLiveStream() {
    if (
      (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') ||
      typeof EventSource === 'undefined'
    ) {
      return;
    }

    try {
      const es = new EventSource('/api/stream');

      es.addEventListener('wish_added', (e) => {
        try {
          const incoming = JSON.parse(e.data);
          if (!incoming || !incoming.id) return;
          if (wishes.some((w) => w.id === incoming.id)) return;
          wishes.unshift(incoming);
          TreeRenderer.renderTreeWishes(wishes, handleOpenPopover, incoming.id);
          renderLeaderboard();
          renderWishWall();
          updateStats();
          showToast(`${incoming.author || 'Ai đó'} vừa treo một chiếc đèn mới.`, 'ph-lamp');
        } catch {
          // Ignore malformed event
        }
      });

      es.addEventListener('wish_liked', (e) => {
        try {
          const payload = JSON.parse(e.data);
          const target = wishes.find((w) => w.id === payload.id);
          if (!target) return;
          if (Number(target.likes) === Number(payload.likes)) return;
          target.likes = Number(payload.likes);
          updateStats();
          renderLeaderboard();
          renderWishWall();
        } catch {
          // Ignore malformed event
        }
      });

      es.addEventListener('exam_vibe', (e) => {
        try {
          const meta = JSON.parse(e.data);
          updateExamMetaDisplay(meta);
        } catch {
          // Ignore malformed event
        }
      });

      es.addEventListener('online_count', (e) => {
        try {
          const data = JSON.parse(e.data);
          const el = document.getElementById('online-count');
          if (el) el.textContent = Math.max(1, Number(data.online || 1));
        } catch {
          // Ignore
        }
      });

      es.addEventListener('danmaku', (e) => {
        try {
          const data = JSON.parse(e.data);
          if (data && data.text) spawnDanmaku(data.text);
        } catch {
          // Ignore
        }
      });

      es.addEventListener('chat_message', (e) => {
        try {
          const msg = JSON.parse(e.data);
          if (window.BaobabApp.Chat) window.BaobabApp.Chat.receiveLiveMessage(msg);
        } catch {
          // Ignore
        }
      });
    } catch {
      // Fallback polling will still keep data fresh
    }
  }

  async function silentRefresh() {
    const { wishes: fetched, source } = await Api.fetchWishes();
    if (source === 'server' && Array.isArray(fetched)) {
      wishes = fetched;
      TreeRenderer.renderTreeWishes(wishes, handleOpenPopover);
      renderLeaderboard();
      renderWishWall();
      updateStats();
    }
  }

  async function loadWishes(showFeedback = false) {
    isLoading = true;
    renderWishWall();

    const { wishes: fetched, source } = await Api.fetchWishes();
    wishes = fetched;
    isLoading = false;

    TreeRenderer.renderTreeWishes(wishes, handleOpenPopover);
    renderLeaderboard();
    renderWishWall();
    updateStats();

    if (showFeedback) {
      if (source === 'server') {
        showToast('Đã cập nhật lời ước mới nhất.', 'ph-check-circle');
      } else if (source === 'local') {
        showToast('Đang chạy ngoại tuyến, dùng dữ liệu trên máy.', 'ph-warning-circle');
      } else {
        showToast('Không kết nối được máy chủ, tạm hiện dữ liệu gần nhất.', 'ph-warning-circle');
      }
    }
  }

  function handleOpenPopover(wish) {
    TreeRenderer.openPopover(wish, sendVibe);
  }

  function renderWishWall() {
    const grid = document.getElementById('wish-wall-grid');
    if (!grid) return;

    if (isLoading) {
      grid.innerHTML = Array.from({ length: 3 })
        .map(
          () => `
          <div class="rounded-xl p-4 surface-sub animate-pulse space-y-3">
            <div class="flex justify-between items-center">
              <div class="h-4 w-16 rounded bg-slate-500/20"></div>
            </div>
            <div class="space-y-2">
              <div class="h-3.5 w-full rounded bg-slate-500/20"></div>
              <div class="h-3.5 w-4/5 rounded bg-slate-500/20"></div>
            </div>
            <div class="flex justify-between items-center pt-2 border-t border-slate-500/15">
              <div class="h-3 w-24 rounded bg-slate-500/20"></div>
              <div class="h-6 w-12 rounded-lg bg-slate-500/20"></div>
            </div>
          </div>`
        )
        .join('');
      return;
    }

    if (wishes.length === 0) {
      grid.innerHTML = `
        <div class="col-span-full flex flex-col items-center justify-center text-center py-12 px-4 rounded-2xl border border-dashed border-amber-500/30 surface-sub">
          <div class="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-500 mb-3">
            <i class="ph ph-lamp text-2xl"></i>
          </div>
          <h3 class="text-base font-semibold text-theme-main mb-1">Cây chưa có chiếc đèn nào</h3>
          <p class="text-xs sm:text-sm text-theme-sub max-w-md mb-5 leading-relaxed">
            Mở bát lời ước đầu tiên cho lớp 52.01.CNTT.B đi nào.
          </p>
          <button type="button" onclick="window.BaobabApp.App.focusWishForm()" class="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-navy-950 font-semibold text-xs sm:text-sm active:scale-[0.98] transition cursor-pointer inline-flex items-center gap-2">
            <i class="ph ph-paper-plane-tilt text-sm"></i>
            <span>Viết lời ước đầu tiên</span>
          </button>
        </div>`;
      return;
    }

    let filtered =
      currentFilter === 'Tất cả'
        ? [...wishes]
        : wishes.filter((w) => w.category === currentFilter);

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (w) =>
          String(w.text || '').toLowerCase().includes(q) ||
          String(w.author || '').toLowerCase().includes(q)
      );
    }

    if (sortMode === 'popular') {
      filtered.sort((a, b) => Number(b.likes || 0) - Number(a.likes || 0));
    }

    if (filtered.length === 0) {
      grid.innerHTML = `<div class="col-span-full text-center py-10 text-sm text-theme-sub">Không tìm thấy lời ước nào phù hợp.</div>`;
      return;
    }

    const likedIds = Api.getLikedIds();

    grid.innerHTML = filtered
      .map((wish) => {
        const palette = COLOR_MAP[wish.color] || COLOR_MAP.gold;
        const isLiked = likedIds.has(wish.id);
        const likeBtnClass = isLiked
          ? 'bg-amber-500/20 text-amber-500 border border-amber-500/40'
          : 'theme-pill text-theme-sub hover:text-amber-500 border border-transparent';

        return `
          <article class="rounded-xl p-4 min-h-[144px] h-full surface-sub hover:border-amber-500/40 transition-colors flex flex-col justify-between gap-3" style="border-left: 3px solid ${palette.accentBorder}">
            <div>
              <div class="flex items-center justify-between gap-2 mb-2.5">
                <span class="px-2 py-0.5 rounded-md text-[11px] font-medium border ${palette.badge}">${escapeHtml(wish.category || 'Khác')}</span>
              </div>
              <p class="text-sm text-theme-main leading-relaxed">"${escapeHtml(wish.text)}"</p>
            </div>
            <div class="flex items-center justify-between text-xs text-theme-sub pt-2.5 border-t border-slate-500/15">
              <div class="truncate pr-2">
                <span class="font-medium text-theme-main">${escapeHtml(wish.author || 'Ẩn danh')}</span>
                <span class="mx-1 opacity-50">·</span>
                <span>${escapeHtml(wish.timestamp || 'Vừa xong')}</span>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button type="button" onclick="window.BaobabApp.App.exportWishCard('${escapeHtml(wish.id)}')" class="p-1.5 rounded-lg theme-pill text-theme-sub hover:text-theme-main transition cursor-pointer" title="Lưu ảnh thẻ gửi nhóm lớp" aria-label="Lưu ảnh thẻ">
                  <i class="ph ph-download-simple text-xs"></i>
                </button>
                <button type="button" onclick="window.BaobabApp.App.sendVibe('${escapeHtml(wish.id)}')" class="px-2.5 py-1 rounded-lg ${likeBtnClass} font-medium inline-flex items-center gap-1 transition active:scale-95 cursor-pointer tabular-nums" title="Tiếp thêm vía">
                  <i class="ph ph-sparkle text-xs"></i>
                  <span>${Number(wish.likes || 0)}</span>
                </button>
              </div>
            </div>
          </article>`;
      })
      .join('');
  }

  function setFilter(cat) {
    currentFilter = cat;
    document.querySelectorAll('.filter-btn').forEach((btn) => {
      const isMatch = btn.getAttribute('data-filter') === cat;
      if (isMatch) {
        btn.className = 'filter-btn active px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500 text-navy-950 transition cursor-pointer';
      } else {
        btn.className = 'filter-btn px-3 py-1.5 rounded-lg text-xs font-medium theme-pill transition cursor-pointer';
      }
    });
    renderWishWall();
  }

  async function sendVibe(id, fromPopover = false) {
    const wish = wishes.find((w) => w.id === id);
    if (!wish) return;

    wish.likes = Number(wish.likes || 0) + 1;
    updateStats();
    renderLeaderboard();
    renderWishWall();

    if (fromPopover) {
      const popLikes = document.getElementById('pop-likes');
      if (popLikes) popLikes.textContent = wish.likes;
    }

    Audio.playChime(783.99);
    await Api.sendLike(id, wishes);
  }

  function updateStats() {
    const statWishes = document.getElementById('stat-wishes');
    const statVibes = document.getElementById('stat-vibes');
    if (statWishes) statWishes.textContent = wishes.length;
    if (statVibes) {
      statVibes.textContent = wishes.reduce((sum, w) => sum + Number(w.likes || 0), 0);
    }
  }

  function ringBell() {
    Audio.playBronzeBell(392);
    setTimeout(() => Audio.playBronzeBell(523.25), 220);

    const bellSvg = document.getElementById('temple-bell-group');
    if (bellSvg) {
      bellSvg.classList.remove('bell-ringing');
      void bellSvg.offsetWidth;
      bellSvg.classList.add('bell-ringing');
    }

    const layer = document.getElementById('ripple-layer');
    if (layer) {
      for (let i = 0; i < 2; i++) {
        setTimeout(() => {
          const ring = document.createElement('div');
          ring.className = 'ripple-ring w-28 h-28';
          layer.appendChild(ring);
          setTimeout(() => ring.remove(), 2200);
        }, i * 340);
      }
    }

    showToast('Đã gõ chuông — chúc bạn thi tốt, gặp nhiều may mắn.', 'ph-bell-ringing');
  }

  function bindEvents() {
    const input = document.getElementById('wish-input');
    const count = document.getElementById('char-count');
    const errorEl = document.getElementById('wish-error');

    if (input && count) {
      input.addEventListener('input', () => {
        count.textContent = `${input.value.length}/180`;
        if (errorEl && input.value.trim().length > 0) {
          errorEl.classList.add('hidden');
        }
      });
    }

    document.querySelectorAll('.cat-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedCategory = btn.getAttribute('data-cat');
        document.querySelectorAll('.cat-btn').forEach((b) => {
          b.className = 'cat-btn px-2 py-1.5 rounded-lg text-xs font-medium border border-slate-500/25 text-theme-sub hover:border-amber-500/50 transition cursor-pointer';
        });
        btn.className = 'cat-btn active px-2 py-1.5 rounded-lg text-xs font-medium border border-amber-500 bg-amber-500/15 text-amber-500 transition cursor-pointer';
      });
    });

    document.querySelectorAll('.color-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedColor = btn.getAttribute('data-color');
        document.querySelectorAll('.color-btn').forEach((b) => {
          b.classList.remove('border-2', 'border-amber-500', 'bg-amber-500/12');
          b.classList.add('border', 'border-slate-500/25');
        });
        btn.classList.remove('border', 'border-slate-500/25');
        btn.classList.add('border-2', 'border-amber-500', 'bg-amber-500/12');
      });
    });

    const form = document.getElementById('wish-form');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const text = input.value.trim();
        if (!text) {
          if (errorEl) errorEl.classList.remove('hidden');
          input.focus();
          return;
        }

        const submitBtn = document.getElementById('submit-btn');
        const submitText = document.getElementById('submit-btn-text');
        const author = document.getElementById('wish-author').value.trim() || 'Ẩn danh';
        const timestamp = new Date().toLocaleString('vi-VN', {
          hour: '2-digit',
          minute: '2-digit',
          day: '2-digit',
          month: '2-digit'
        });

        const newWish = {
          id: 'w_' + Date.now(),
          text,
          category: selectedCategory,
          author,
          color: selectedColor,
          likes: 1,
          timestamp,
          anchorIndex: Math.floor(Math.random() * TREE_ANCHORS.length)
        };

        submitBtn.disabled = true;
        submitText.textContent = 'Đang treo lên cây...';

        const result = await Api.submitWish(newWish, wishes);
        if (result.ok) {
          const savedWish = result.wish || newWish;
          wishes.unshift(savedWish);
          TreeRenderer.renderTreeWishes(wishes, handleOpenPopover, savedWish.id);
          renderLeaderboard();
          renderWishWall();
          updateStats();
          Audio.playChime(587.33);
          if (window.BaobabApp.FX) window.BaobabApp.FX.burst(36);
          showToast(
            result.source === 'server'
              ? 'Đã treo đèn lên cây.'
              : 'Đã treo đèn lên cây (lưu tạm trên máy).',
            'ph-check-circle'
          );
          input.value = '';
          count.textContent = '0/180';
          document.getElementById('wish-author').value = '';
        } else {
          showToast('Gửi không thành công, bạn thử lại nhé.', 'ph-warning-circle');
        }

        submitBtn.disabled = false;
        submitText.textContent = 'Treo lên cây';
      });
    }

    const scene = document.getElementById('baobab-scene');
    if (scene) {
      scene.addEventListener('click', () => TreeRenderer.closePopover());
    }

    const searchInput = document.getElementById('wish-search');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        searchQuery = searchInput.value.trim();
        renderWishWall();
      });
    }

    const dmForm = document.getElementById('danmaku-form');
    const dmInput = document.getElementById('danmaku-input');
    if (dmForm && dmInput) {
      dmForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = dmInput.value.trim();
        if (!val) return;
        sendDanmaku(val);
        dmInput.value = '';
      });
    }

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        TreeRenderer.closePopover();
        if (window.BaobabApp.Fortune) window.BaobabApp.Fortune.close();
        if (window.BaobabApp.Minigame) window.BaobabApp.Minigame.close();
        if (window.BaobabApp.Study) window.BaobabApp.Study.close();
        if (window.BaobabApp.Chat) window.BaobabApp.Chat.close();
      }
    });
  }

  function toggleSort() {
    sortMode = sortMode === 'newest' ? 'popular' : 'newest';
    const label = document.getElementById('sort-label');
    if (label) label.textContent = sortMode === 'newest' ? 'Mới nhất' : 'Nhiều vía nhất';
    renderWishWall();
  }

  function exportWishCard(id) {
    const wish = wishes.find((w) => w.id === id);
    if (!wish) return;
    const palette = COLOR_MAP[wish.color] || COLOR_MAP.gold;

    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 520;
    const ctx = canvas.getContext('2d');

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, 900, 520);
    bg.addColorStop(0, '#0b1324');
    bg.addColorStop(1, '#182b49');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 900, 520);

    // Accent left bar
    ctx.fillStyle = palette.accentBorder;
    ctx.fillRect(48, 56, 8, 408);

    // Header eyebrow
    ctx.fillStyle = '#f5d78e';
    ctx.font = '600 18px "Be Vietnam Pro", sans-serif';
    ctx.fillText('CẦU NGUYỆN DƯỚI CÂY BAO BÁP · 52.01.CNTT.B (HCMUE)', 80, 92);

    // Category pill text
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 18px "Be Vietnam Pro", sans-serif';
    ctx.fillText(`Chủ đề: ${wish.category || 'Khác'}`, 80, 128);

    // Wrapped wish text
    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 30px "Be Vietnam Pro", sans-serif';
    const words = `"${wish.text}"`.split(' ');
    let line = '';
    let y = 210;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > 740) {
        ctx.fillText(line, 80, y);
        line = word;
        y += 46;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, 80, y);

    // Footer metadata
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 20px "Be Vietnam Pro", sans-serif';
    ctx.fillText(`— ${wish.author || 'Ẩn danh'}  ·  ${wish.timestamp || ''}`, 80, 444);

    const link = document.createElement('a');
    link.download = `baobap-${wish.id}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    showToast('Đã tải ảnh thẻ lời ước.', 'ph-check-circle');
  }

  function quickFill(text) {
    const input = document.getElementById('wish-input');
    const count = document.getElementById('char-count');
    const errorEl = document.getElementById('wish-error');
    if (!input) return;
    input.value = text;
    if (count) count.textContent = `${text.length}/180`;
    if (errorEl) errorEl.classList.add('hidden');
    input.focus();
  }

  function focusWishForm() {
    const input = document.getElementById('wish-input');
    if (!input) return;
    input.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => input.focus(), 420);
  }

  function showToast(msg, iconClass = 'ph-sparkle') {
    const toast = document.getElementById('toast');
    const toastIcon = document.getElementById('toast-icon');
    if (!toast) return;
    document.getElementById('toast-msg').textContent = msg;
    if (toastIcon) {
      toastIcon.className = `ph ${iconClass} text-base shrink-0`;
    }
    toast.classList.remove('opacity-0', 'pointer-events-none', '-translate-y-2');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.add('opacity-0', 'pointer-events-none', '-translate-y-2');
    }, 3400);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function setLeaderboardTab(tab) {
    leaderboardTab = tab === 'authors' ? 'authors' : 'wishes';
    document.querySelectorAll('[data-lb-tab]').forEach((btn) => {
      const isMatch = btn.getAttribute('data-lb-tab') === leaderboardTab;
      if (isMatch) {
        btn.className = 'lb-tab active min-h-[34px] px-3 py-1 rounded-lg text-xs font-semibold bg-amber-500 text-navy-950 transition cursor-pointer';
      } else {
        btn.className = 'lb-tab min-h-[34px] px-3 py-1 rounded-lg text-xs font-medium text-theme-sub hover:text-theme-main transition cursor-pointer';
      }
    });
    renderLeaderboard();
  }

  function renderLeaderboard() {
    const list = document.getElementById('leaderboard-list');
    if (!list) return;

    if (wishes.length === 0) {
      list.innerHTML = `<p class="text-xs text-theme-sub py-4 text-center">Chưa có dữ liệu xếp hạng. Hãy gửi lời ước đầu tiên để mở bảng nhé.</p>`;
      return;
    }

    const rankBadge = (idx) => {
      if (idx === 0) return 'bg-amber-500/20 text-amber-400 border-amber-500/40';
      if (idx === 1) return 'bg-slate-300/15 text-slate-300 border-slate-400/35';
      if (idx === 2) return 'bg-orange-500/15 text-orange-400 border-orange-500/35';
      return 'bg-white/5 text-theme-sub border-slate-500/20';
    };

    if (leaderboardTab === 'wishes') {
      const topWishes = [...wishes]
        .sort((a, b) => Number(b.likes || 0) - Number(a.likes || 0))
        .slice(0, 5);

      list.innerHTML = topWishes
        .map(
          (w, i) => `
          <div class="surface-sub rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3">
            <div class="flex items-center gap-3 min-w-0">
              <span class="w-7 h-7 rounded-lg border text-xs font-bold flex items-center justify-center shrink-0 tabular-nums ${rankBadge(i)}">#${i + 1}</span>
              <div class="min-w-0">
                <p class="text-xs sm:text-sm font-medium text-theme-main truncate">"${escapeHtml(w.text)}"</p>
                <p class="text-[11px] text-theme-sub truncate">${escapeHtml(w.author || 'Ẩn danh')} · ${escapeHtml(w.category || 'Khác')}</p>
              </div>
            </div>
            <button type="button" onclick="window.BaobabApp.App.sendVibe('${escapeHtml(w.id)}')" class="shrink-0 px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-500 text-xs font-semibold inline-flex items-center gap-1 transition active:scale-95 cursor-pointer tabular-nums" title="Tiếp thêm vía">
              <i class="ph ph-sparkle text-xs"></i>
              <span>${Number(w.likes || 0)}</span>
            </button>
          </div>`
        )
        .join('');
      return;
    }

    // Tab: Top authors (excluding Ẩn danh)
    const authorMap = new Map();
    wishes.forEach((w) => {
      const name = String(w.author || '').trim();
      if (!name || name.toLowerCase() === 'ẩn danh') return;
      const entry = authorMap.get(name) || { name, count: 0, likes: 0 };
      entry.count += 1;
      entry.likes += Number(w.likes || 0);
      authorMap.set(name, entry);
    });

    const topAuthors = [...authorMap.values()]
      .sort((a, b) => b.count - a.count || b.likes - a.likes)
      .slice(0, 5);

    if (topAuthors.length === 0) {
      list.innerHTML = `<p class="text-xs text-theme-sub py-4 text-center">Hiện tại các lời ước đều đang để ẩn danh. Nhập tên khi gửi để lên bảng xếp hạng nhé.</p>`;
      return;
    }

    list.innerHTML = topAuthors
      .map(
        (a, i) => `
        <div class="surface-sub rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            <span class="w-7 h-7 rounded-lg border text-xs font-bold flex items-center justify-center shrink-0 tabular-nums ${rankBadge(i)}">#${i + 1}</span>
            <div class="min-w-0">
              <p class="text-xs sm:text-sm font-semibold text-theme-main truncate">${escapeHtml(a.name)}</p>
              <p class="text-[11px] text-theme-sub">${a.count} lời ước đã treo</p>
            </div>
          </div>
          <span class="shrink-0 px-2.5 py-1 rounded-lg bg-amber-500/12 text-amber-500 text-xs font-medium inline-flex items-center gap-1 tabular-nums">
            <i class="ph ph-sparkle text-xs"></i>
            <span>${a.likes} vía</span>
          </span>
        </div>`
      )
      .join('');
  }

  let lastMeta = {
    examVibes: 0, incense: 0, semicolon: 0, longlong: 0, bugsmash: 0,
    bow_cst: 0, bow_trr: 0, bow_vle_tl: 0, bow_vle_pl: 0,
    off_1: 0, off_2: 0, off_3: 0, off_4: 0
  };

  // Complete subject-specific hilarious ritual profiles linked to the live HK1 countdown
  const EXAM_PROFILES = {
    cst: {
      id: 'cst',
      shortName: 'Cơ sở toán CNTT',
      fullTitle: 'Đàn lễ Cơ sở toán CNTT · COMP1800 (B.111)',
      metaKey: 'bow_cst',
      marquee: 'ĐANG ĐẾM NGƯỢC CƠ SỞ TOÁN TRONG CNTT (30/12 · 07:00 · B.111) · CẤM SAI DẤU TRỪ DÒNG CUỐI MA TRẬN · NHỚ MANG CASIO FX-580 ĐẦY PIN · ĂN BÒ BÍA NƯỚC MÍA 280 ADV LẤY SỨC VƯỢT B.111 ·',
      wishPlaceholder: 'VD: Qua môn Cơ sở toán B.111 trên 5.0, tính định thức không sai dấu trừ, Casio bấm phát ra luôn...',
      danmakuPresets: [
        { label: 'det(A) = 1!', text: 'DET(A) = 1 ĐẸP NHƯ MƠ!' },
        { label: 'Casio độ!', text: 'CASIO FX-580 ĐỘ PHÒNG B.111!' },
        { label: 'Cấm sai dấu -', text: 'CẤM SAI DẤU TRỪ DÒNG CUỐI!' },
        { label: 'Bao Báp cứu!', text: 'CÂY BAO BÁP 1993 GÁNH CƠ SỞ TOÁN!' }
      ],
      quickWishes: [
        { label: 'Qua Cơ sở toán B.111', text: 'Thi Cơ sở toán trong CNTT phòng B.111 qua mượt trên 5.0, không học lại' },
        { label: 'Không sai dấu trừ', text: 'Tính định thức ma trận 1 phát ra đúng, không sai dấu trừ ở dòng cuối' },
        { label: 'Cả lớp cùng qua', text: 'Cả lớp 52.01.CNTT.B qua gọn Cơ sở toán CNTT không ai rớt nhịp' }
      ],
      simLabel: 'Bấm thử Casio định thức',
      simLoading: 'Đang bấm Casio fx-580 tính det(A) cấp 4... Khử Gauss dòng 1 → dòng 4...',
      simOutcomes: [
        { ok: true, msg: 'det(A) = 1 ĐẸP NHƯ MƠ! Ma trận khả nghịch ra toàn số nguyên, rời phòng B.111 sớm 15 phút!' },
        { ok: true, msg: 'Giải hệ phương trình ra nghiệm đẹp x = 1, y = 2, z = 3! Bao Báp độ thành công!' },
        { ok: false, msg: 'TOANG! Sai đúng 1 dấu trừ ở dòng 3 biến đổi sơ cấp — bấm "Cúng ma trận" giải hạn ngay!' },
        { ok: false, msg: 'Casio báo Math ERROR vì ma trận suy biến det(A) = 0! Thắp nhang Casio liền!' }
      ],
      blessings: [
        'DET(A) = 1 ĐẸP NHƯ MƠ!',
        'KHÔNG SAI DẤU TRỪ DÒNG CUỐI!',
        'CASIO FX-580 ĐỘ!',
        'MA TRẬN KHẢ NGHỊCH 100%!',
        'B.111 XANH MƯỢT TRÊN 5.0!',
        'CẤM RÁCH GIẤY NHÁP!'
      ],
      grandRitual: {
        badge: 'ĐẠI LỄ TRIỆU HỒI BUFF · PHÒNG B.111',
        title: 'KHAI ĐÀN GIẢI HẠN MA TRẬN',
        orbitItems: ['CASIO fx-580', 'det(A) = 1', 'Xấp giấy nháp', 'Cấm nhầm dấu -', 'Bò bía 280 ADV', 'B.111 PASS'],
        stamp: 'CHỨNG NHẬN: 52.01.CNTT.B QUA CƠ SỞ TOÁN ≥ 5.0!',
        verdict: 'Cây Bao Báp 1993 đã niêm phong toàn bộ lỗi sai dấu trừ tại phòng B.111. Nhớ sạc pin não và mang Casio nhé!'
      },
      offerings: [
        { key: 'off_1', title: 'Cúng ma trận khả nghịch', sub: 'Cấm sai dấu trừ dòng cuối', pop: 'DET(A) != 0!', toast: 'Đã cúng ma trận — biến đổi sơ cấp phát nào chuẩn phát đó!' },
        { key: 'off_2', title: 'Thắp nhang Casio fx-580', sub: 'Bấm phát ra đúng nghiệm', pop: 'CASIO ĐỘ!', toast: 'Đã thắp nhang cho máy tính Casio hết lú, pin đầy 100%!' },
        { key: 'off_3', title: 'Hiến tế 1 xấp giấy nháp', sub: 'Tích phân không đi ngõ cụt', pop: 'NGUYÊN HÀM MƯỢT!', toast: 'Đã hiến tế xấp giấy nháp — tính định thức sạch sẽ!' },
        { key: 'off_4', title: 'Đập tan lỗi nhầm dấu trừ', sub: 'Né kiếp học lại mùa hè', pop: 'BỐP! HẾT NHẦM DẤU!', toast: 'BỐP! Đã diệt sạch lỗi sai dấu trừ dòng cuối!', shake: true }
      ]
    },
    trr: {
      id: 'trr',
      shortName: 'Toán rời rạc',
      fullTitle: 'Đàn lễ Toán rời rạc · COMP1801 (B.110 · Chiều 31/12)',
      metaKey: 'bow_trr',
      marquee: 'ĐANG ĐẾM NGƯỢC TOÁN RỜI RẠC & ỨNG DỤNG (31/12 · 15:30 · B.110) · THI CHIỀU GIAO THỪA · QUA GỌN EULER & HAMILTON RỒI TỐI ĐI COI PHÁO HOA · CẤM LÚ BẢNG CHÂN TRỊ ·',
      wishPlaceholder: 'VD: Qua môn Toán rời rạc chiều 31/12, vẽ chu trình Euler 1 phát ăn luôn rồi tối đi coi pháo hoa...',
      danmakuPresets: [
        { label: 'Euler độ!', text: 'EULER & HAMILTON ĐỘ B.110!' },
        { label: 'Đón Giao thừa!', text: 'QUA MÔN CHIỀU 31/12 TỐI COI PHÁO HOA!' },
        { label: 'Chân trị TRUE!', text: 'BẢNG CHÂN TRỊ TRUE 100%!' },
        { label: 'Hết lú tổ hợp!', text: 'TỔ HỢP KHÔNG ĐẾM THIẾU CA NÀO!' }
      ],
      quickWishes: [
        { label: 'Qua Toán rời rạc 31/12', text: 'Thi Toán rời rạc chiều 31/12 phòng B.110 qua mượt để tối đón năm mới cực vui' },
        { label: 'Euler & Hamilton độ', text: 'Nhìn phát ra ngay chu trình Euler, bảng chân trị không sai một bit nào' },
        { label: 'Cả lớp ăn Giao thừa', text: 'Cả lớp 52.01.CNTT.B xử đẹp COMP1801, nộp bài sớm về coi pháo hoa' }
      ],
      simLabel: 'Vẽ thử đồ thị 31/12',
      simLoading: 'Đang đếm bậc đỉnh đồ thị... Kiểm tra chu trình Euler & đường đi ngắn nhất...',
      simOutcomes: [
        { ok: true, msg: 'TÌM RA CHU TRÌNH EULER TRONG 30 GIÂY! Nộp bài sớm về tắm rửa đi đón Giao thừa cực cháy!' },
        { ok: true, msg: 'Bảng chân trị 16 dòng đúng sạch không lệch 1 bit! B.110 chốt kèo trên 8.0!' },
        { ok: false, msg: 'LÚ RỒI! Đếm thiếu 1 đỉnh bậc lẻ ở câu đồ thị — bấm "Cúng đồ thị Euler" ngay kẻo đón năm mới trong B.110!' },
        { ok: false, msg: 'Nhầm phép kéo theo (p → q) với tương đương! Thắp nhang bảng chân trị gấp!' }
      ],
      blessings: [
        'EULER & HAMILTON ĐỘ!',
        'QUA MÔN ĐÓN GIAO THỪA!',
        'BẢNG CHÂN TRỊ TRUE 100%!',
        'TỔ HỢP KHÔNG SÓT CA NÀO!',
        'B.110 VỀ SỚM COI PHÁO HOA!',
        'CÂY KHUNG NHỎ NHẤT MƯỢT!'
      ],
      grandRitual: {
        badge: 'ĐẠI LỄ CHIỀU 31/12 · PHÒNG B.110',
        title: 'TRIỆU HỒI TỔ SƯ EULER & HAMILTON',
        orbitItems: ['Chu trình Euler', 'p → q = TRUE', 'Đồ thị phẳng', 'Pháo hoa 2027', 'Cây khung MST', 'B.110 PASS'],
        stamp: 'CHỨNG NHẬN: 52.01.CNTT.B XỬ GỌN TOÁN RỜI RẠC!',
        verdict: 'Đồ thị đã mở đường thẳng ra phố đi bộ đón năm mới. Tuyệt đối không ai phải ở lại B.110 đếm bậc đỉnh!'
      },
      offerings: [
        { key: 'off_1', title: 'Cúng đồ thị Euler', sub: 'Mọi đỉnh bậc chẵn đẹp', pop: 'EULER ĐỘ!', toast: 'Đã cúng đồ thị Euler — nhìn phát ra ngay chu trình!' },
        { key: 'off_2', title: 'Thắp nhang bảng chân trị', sub: 'Không nhầm p → q', pop: 'TRUE 100%!', toast: 'Đã thắp nhang logic mệnh đề — chân trị sáng trưng!' },
        { key: 'off_3', title: 'Hiến tế kèo đi chơi 31/12', sub: 'Qua môn rồi mới quẩy', pop: 'QUA MÔN ĐÓN TẾT TÂY!', toast: 'Đã tạm gác kèo 31/12 — quyết tâm xử gọn B.110!' },
        { key: 'off_4', title: 'Đập tan tổ hợp lú não', sub: 'Không đếm trùng/thiếu', pop: 'BỐP! HẾT LÚ TỔ HỢP!', toast: 'BỐP! Đã diệt sạch nỗi sợ đếm tổ hợp!', shake: true }
      ]
    },
    vle_tl: {
      id: 'vle_tl',
      shortName: 'Tâm lý học đại cương',
      fullTitle: 'Đàn lễ Tâm lý học đại cương · VLE (C.201)',
      metaKey: 'bow_vle_tl',
      marquee: 'ĐANG ĐẾM NGƯỢC TÂM LÝ HỌC ĐẠI CƯƠNG (12/01 · 15:30 · C.201 · VLE) · CẦU SERVER VLE KHÔNG QUAY VÒNG VÒNG · CODER THẤU HIỂU TÂM LÝ LOÀI NGƯỜI · KHOANH ĐÂU TRÚNG ĐÓ ·',
      wishPlaceholder: 'VD: Thi VLE Tâm lý học C.201 mạng mượt không lag, khoanh câu nào trúng câu đó...',
      danmakuPresets: [
        { label: 'Wifi VLE mượt!', text: 'WIFI VLE FULL VẠCH KHÔNG QUAY!' },
        { label: 'Chọn C chân ái!', text: 'PHÂN VÂN CHỌN C TRÚNG 100%!' },
        { label: 'Chữa lành coder!', text: 'CODER THẤU HIỂU TÂM LÝ LOÀI NGƯỜI!' },
        { label: 'C.201 xanh lét!', text: 'C.201 NỘP BÀI VLE MƯỢT NHƯ LỤA!' }
      ],
      quickWishes: [
        { label: 'Server VLE không lag', text: 'Thi Tâm lý học phòng C.201 mạng VLE mượt như lụa, bấm nộp phát ăn ngay' },
        { label: 'Khoanh đâu trúng đó', text: 'Trực giác bật tối đa, phân vân hai đáp án chọn đúng đáp án ăn điểm' },
        { label: 'Chữa lành cuối kỳ', text: 'Cả lớp 52.01.CNTT.B qua nhẹ Tâm lý học đại cương với điểm cao chót vót' }
      ],
      simLabel: 'Khoanh thử 1 câu VLE',
      simLoading: 'Đang gửi câu trả lời lên vle.hcmue.edu.vn... Chờ mạng không rớt...',
      simOutcomes: [
        { ok: true, msg: 'KHOANH ĐẠI ĐÁP ÁN C MÀ TRÚNG LUÔN! Tâm linh tương thông 100% với ngân hàng câu hỏi VLE!' },
        { ok: true, msg: 'Nộp bài VLE mượt như lụa, điểm xanh lè! C.201 qua nhẹ tênh!' },
        { ok: false, msg: 'Mạng VLE quay vòng tròn lúc còn 10 giây cuối! Bấm "Thắp nhang mạng VLE" ngay!' },
        { ok: false, msg: 'Phân vân giữa A và D xong chọn nhầm! Bấm "Xin vía khoanh lụi" giải vận gấp!' }
      ],
      blessings: [
        'WIFI VLE FULL VẠCH!',
        'KHOANH ĐÂU TRÚNG ĐÓ!',
        'CHỌN C LÀ CHÂN ÁI!',
        'C.201 QUA MƯỢT!',
        'CHỮA LÀNH TÂM LÝ CODER!',
        'NỘP BÀI VLE KHÔNG LAG!'
      ],
      grandRitual: {
        badge: 'ĐẠI LỄ PHÒNG MÁY VLE · C.201',
        title: 'KHAI ĐÀN CHỮA LÀNH TÂM LÝ CODER',
        orbitItems: ['Wifi VLE 5G', 'Đáp án C', 'Nút Nộp bài', 'Trực giác +999', 'Chữa lành', 'C.201 PASS'],
        stamp: 'CHỨNG NHẬN: 52.01.CNTT.B QUA TÂM LÝ HỌC ĐIỂM CAO!',
        verdict: 'Server vle.hcmue.edu.vn đã được Cây Bao Báp cấp 100% băng thông ưu tiên. Chúc anh em khoanh phát nào ăn phát đó!'
      },
      offerings: [
        { key: 'off_1', title: 'Thắp nhang mạng VLE', sub: 'Không quay vòng vòng', pop: 'WIFI FULL VẠCH!', toast: 'Đã thắp nhang server vle.hcmue.edu.vn chạy mượt như lụa!' },
        { key: 'off_2', title: 'Cúng nút Nộp bài', sub: 'Bấm phát ăn điểm luôn', pop: 'SUBMIT XANH!', toast: 'Đã cúng nút Nộp bài — nộp kịp trước khi hết giờ!' },
        { key: 'off_3', title: 'Xin vía khoanh lụi', sub: 'Phân vân 2 câu chọn đúng', pop: 'CHỌN C LÀ CHÂN ÁI!', toast: 'Đã nhận vía trực giác — khoanh đâu trúng đó!' },
        { key: 'off_4', title: 'Chữa lành tâm lý coder', sub: 'Hiểu tâm lý loài người', pop: 'CHỮA LÀNH +100!', toast: 'BỐP! Đã giải nén thành công tâm lý loài người!', shake: true }
      ]
    },
    vle_pl: {
      id: 'vle_pl',
      shortName: 'Pháp luật đại cương',
      fullTitle: 'Đàn lễ chốt sổ HK1 · Pháp luật đại cương · VLE (C.202)',
      metaKey: 'bow_vle_pl',
      marquee: 'ĐANG ĐẾM NGƯỢC PHÁP LUẬT ĐẠI CƯƠNG (14/01 · 09:30 · C.202 · VLE) · MÔN CUỐI CÙNG HK1 · CHỐNG MEMORY LEAK ĐIỀU LUẬT · QUA MÔN XÁCH BALO VỀ ĂN TẾT ·',
      wishPlaceholder: 'VD: Chốt sổ môn cuối Pháp luật đại cương C.202 thật mượt, 6/6 môn HK1 qua sạch về ăn Tết...',
      danmakuPresets: [
        { label: 'Chốt sổ 6/6!', text: 'CHỐT SỔ 6/6 MÔN HK1 TOÀN THẮNG!' },
        { label: 'No Memory Leak!', text: 'NÃO CODER KHÔNG MEMORY LEAK ĐIỀU LUẬT!' },
        { label: 'Về ăn Tết!', text: 'QUA C.202 XÁCH BALO VỀ ĂN TẾT!' },
        { label: 'VLE xanh lét!', text: 'SERVER VLE CHỐT SỔ ÊM RU!' }
      ],
      quickWishes: [
        { label: 'Chốt sổ 6/6 môn HK1', text: 'Thi Pháp luật đại cương C.202 điểm cao, chốt sổ 6/6 môn HK1 không rớt môn nào' },
        { label: 'Không Memory Leak', text: 'Thuộc làu các điều luật và tình huống, bấm nộp VLE 1 phát xanh lét' },
        { label: 'Xách balo về ăn Tết', text: 'Chúc cả lớp 52.01.CNTT.B qua sạch HK1 về nhà ăn Tết thật rực rỡ' }
      ],
      simLabel: 'Chốt thử điểm HK1',
      simLoading: 'Đang bấm "Nộp bài và kết thúc" môn cuối HK1 trên VLE...',
      simOutcomes: [
        { ok: true, msg: 'CHỐT SỔ 6/6 MÔN HK1 TOÀN THẮNG! Ra cổng 280 ADV làm ly nước mía rồi về ăn Tết thôi!' },
        { ok: true, msg: 'Phân tích tình huống pháp lý sắc bén như luật sư! C.202 điểm cao chót vót!' },
        { ok: false, msg: 'Não coder dính Memory Leak giữa lỗi cố ý trực tiếp và gián tiếp! Cúng điều luật ngay!' },
        { ok: false, msg: 'VLE hỏi đăng nhập lại ngay lúc bấm nộp! Thắp nhang server VLE liền!' }
      ],
      blessings: [
        'CHỐT SỔ 6/6 MÔN HK1!',
        'RAM ĐẦY ĐIỀU LUẬT!',
        'KHÔNG MEMORY LEAK!',
        'C.202 XANH MƯỢT!',
        'XÁCH BALO VỀ ĂN TẾT!',
        'VLE MƯỢT NHƯ LỤA!'
      ],
      grandRitual: {
        badge: 'ĐẠI LỄ CHỐT SỔ HK1 · PHÒNG C.202',
        title: 'KHAI ĐÀN TOÀN THẮNG 6/6 MÔN HK1',
        orbitItems: ['Hiến pháp', 'No Memory Leak', 'Server VLE', '6/6 Môn PASS', 'Nước mía ADV', 'VỀ ĂN TẾT!'],
        stamp: 'CHỨNG NHẬN: 52.01.CNTT.B TOÀN THẮNG HK1 — VỀ ĂN TẾT!',
        verdict: 'Học kỳ 1 chính thức đóng sổ xanh mướt! Hẹn anh em tại sân Cây Bao Báp vào HK2 với GPA chói lọi!'
      },
      offerings: [
        { key: 'off_1', title: 'Chống Memory Leak luật', sub: 'Nhớ sạch điều khoản', pop: 'RAM ĐẦY ĐIỀU LUẬT!', toast: 'Đã chống tràn bộ nhớ — thuộc làu cấu thành vi phạm!' },
        { key: 'off_2', title: 'Thắp nhang server VLE', sub: 'Chốt sổ C.202 êm ru', pop: 'VLE KHÔNG LAG!', toast: 'Đã thắp nhang server VLE — nộp bài 1 phát ăn ngay!' },
        { key: 'off_3', title: 'Cúng câu tình huống', sub: 'Khoanh phát đúng luật', pop: 'ĐÚNG LUẬT 100%!', toast: 'Đã cúng câu tình huống — không nhầm lỗi cố ý/vô ý!' },
        { key: 'off_4', title: 'Đập tan bóng ma học lại', sub: '6/6 môn về ăn Tết ngon', pop: 'AUTO VỀ ĂN TẾT!', toast: 'BỐP! Quét sạch môn cuối, hẹn gặp lại HK2!', shake: true }
      ]
    },
    comp1010: {
      id: 'comp1010',
      shortName: 'Lập trình cơ bản',
      fullTitle: 'Đàn lễ Lập trình cơ bản · COMP1010 (Upcoder C++)',
      metaKey: 'examVibes',
      marquee: 'LẬP TRÌNH CƠ BẢN (COMP1010) · CẤM QUÊN DẤU CHẤM PHẨY ; · ĐỔI INT SANG LONG LONG · NHỚ CIN.IGNORE() TRƯỚC GETLINE() ·',
      wishPlaceholder: 'VD: Code C++ Upcoder xanh nguyên cây 10/10, không dính CE, không quên cin.ignore()...',
      danmakuPresets: [
        { label: 'AC 10/10!', text: 'AC 10/10 XANH LÉT UPCODER!' },
        { label: 'Nhớ ; & long long', text: 'NHỚ DẤU ; VÀ LONG LONG!' },
        { label: 'cin.ignore() độ!', text: 'NHỚ CIN.IGNORE() TRƯỚC GETLINE!' },
        { label: 'Bao Báp độ!', text: 'CÂY BAO BÁP ĐỘ COMP1010!' }
      ],
      quickWishes: [
        { label: 'AC 100% test case', text: 'Thi Lập trình cơ bản Upcoder AC 100% test case, xanh nguyên cây' },
        { label: 'Không bug, không TLE', text: 'Không thiếu dấu chấm phẩy, không tràn mảng, không TLE' },
        { label: 'Cả lớp qua COMP1010', text: 'Cả lớp 52.01.CNTT.B qua môn Lập trình cơ bản điểm cao' }
      ],
      simLabel: 'Nộp thử Upcoder',
      simLoading: 'Đang chấm trên Upcoder... Test 1/10 → 6/10 → 10/10...',
      simOutcomes: [
        { ok: true, msg: 'ACCEPTED (10/10) · 0.012s — Xanh nguyên cây! Bao Báp độ thành công!' },
        { ok: false, msg: 'WRONG ANSWER (9/10) — Dính test ẩn số 10 vì quên cin.ignore()!' },
        { ok: false, msg: 'COMPILE ERROR — Thiếu dấu ";" ở dòng 42!' }
      ],
      blessings: [
        'AC 10/10 XANH LÉT!',
        'long long n; CỨU MẠNG!',
        'CIN.IGNORE() ĐỘ!',
        '; ; ; KHÔNG LỖI CE!'
      ],
      grandRitual: {
        badge: 'ĐẠI LỄ PHÒNG MÁY UPCODER · COMP1010',
        title: 'KHAI ĐÀN DIỆT SẠCH BUG C++',
        orbitItems: ['long long n;', 'cin.ignore()', 'Dấu ; thần thánh', 'AC 10/10', 'No TLE', 'COMP1010 PASS'],
        stamp: 'CHỨNG NHẬN: 52.01.CNTT.B XANH NGUYÊN CÂY UPCODER!',
        verdict: 'Toàn bộ lỗi Compile Error, WA và tràn số int đã bị phong ấn dưới gốc Cây Bao Báp!'
      },
      offerings: [
        { key: 'incense', title: 'Thắp nhang server', sub: 'Upcoder đừng sập', pop: 'NAM MÔ UPCODER!', toast: 'Đã thắp nhang server Upcoder!' },
        { key: 'semicolon', title: 'Cúng dấu chấm phẩy ;', sub: 'Né Compile Error', pop: '; ; ; NO CE!', toast: 'Đã cúng 1 dấu ";"!' },
        { key: 'longlong', title: 'Hiến tế long long', sub: 'Chống tràn số test ẩn', pop: 'long long n;', toast: 'Đã đổi int lên long long!' },
        { key: 'bugsmash', title: 'Đập bug WA / TLE', sub: 'Diệt sạch test đỏ', pop: 'BỐP! DIỆT BUG!', toast: 'BỐP! Đã đập tan 1 con bug!', shake: true }
      ]
    }
  };

  const HK1_EXAMS = [
    { id: 'triet', name: 'Triết học Mác – Lênin', iso: '2026-12-22T15:30:00+07:00' },
    { id: 'comp1010', name: 'Lập trình cơ bản', iso: '2026-12-26T07:30:00+07:00' },
    { id: 'cst', name: 'Cơ sở toán CNTT (B.111)', iso: '2026-12-30T07:00:00+07:00' },
    { id: 'trr', name: 'Toán rời rạc (B.110)', iso: '2026-12-31T15:30:00+07:00' },
    { id: 'vle_tl', name: 'Tâm lý học đại cương (C.201)', iso: '2027-01-12T15:30:00+07:00' },
    { id: 'vle_pl', name: 'Pháp luật đại cương (C.202)', iso: '2027-01-14T09:30:00+07:00' }
  ];

  let autoActiveExamId = 'cst';
  let manualExamId = null;
  let activeBowCombo = 0;
  let activeBowTimer = null;

  function getActiveProfile() {
    const id = manualExamId || autoActiveExamId;
    return EXAM_PROFILES[id] || EXAM_PROFILES.cst;
  }

  function renderActiveShrine() {
    const p = getActiveProfile();
    const titleEl = document.getElementById('shrine-title');
    const bowLabelEl = document.getElementById('active-bow-label');
    const bowCountEl = document.getElementById('active-bow-count');
    const simLabelEl = document.getElementById('sim-btn-label');
    const autoResetBtn = document.getElementById('shrine-auto-btn');
    const marquee1 = document.getElementById('marquee-text-1');
    const marquee2 = document.getElementById('marquee-text-2');

    if (titleEl) titleEl.textContent = p.fullTitle;
    if (bowLabelEl) bowLabelEl.textContent = `Lạy qua ${p.shortName}`;
    if (bowCountEl) bowCountEl.textContent = Number(lastMeta[p.metaKey] || 0);
    if (simLabelEl) simLabelEl.textContent = p.simLabel;
    if (autoResetBtn) autoResetBtn.classList.toggle('hidden', !manualExamId || manualExamId === autoActiveExamId);
    if (marquee1) marquee1.textContent = p.marquee;
    if (marquee2) marquee2.textContent = p.marquee;

    // Update Danmaku preset pills under Baobab tree to match active exam
    const dmPresetsEl = document.getElementById('danmaku-presets');
    if (dmPresetsEl && Array.isArray(p.danmakuPresets)) {
      dmPresetsEl.innerHTML = p.danmakuPresets
        .map(
          (item) =>
            `<button type="button" onclick="window.BaobabApp.App.sendDanmaku('${escapeHtml(item.text)}')" class="text-[11px] px-2 py-1 rounded-md bg-white/10 hover:bg-amber-500/25 text-slate-200 transition cursor-pointer">${escapeHtml(item.label)}</button>`
        )
        .join('');
    }

    // Update Wish form quick-fill buttons & placeholder to match active exam
    const wishQuickEl = document.getElementById('wish-quickfills');
    if (wishQuickEl && Array.isArray(p.quickWishes)) {
      wishQuickEl.innerHTML = p.quickWishes
        .map(
          (item) =>
            `<button type="button" onclick="window.BaobabApp.App.quickFill('${escapeHtml(item.text)}')" class="text-[11px] px-2.5 py-1 rounded-lg theme-pill transition cursor-pointer">${escapeHtml(item.label)}</button>`
        )
        .join('');
    }
    const wishInputEl = document.getElementById('wish-input');
    if (wishInputEl && p.wishPlaceholder) {
      wishInputEl.placeholder = p.wishPlaceholder;
    }

    // Render the 4 subject-specific live offerings
    const grid = document.getElementById('shrine-offerings-grid');
    if (grid) {
      grid.innerHTML = p.offerings
        .map(
          (off, idx) => `
          <button type="button" onclick="window.BaobabApp.App.doDynamicOffering(${idx})" class="surface-sub hover:border-amber-500/50 rounded-xl px-3.5 py-2.5 min-h-[58px] h-full text-left flex items-center justify-between gap-2 active:scale-[0.98] transition cursor-pointer">
            <div class="min-w-0">
              <div class="text-xs font-semibold text-theme-main truncate">${off.title}</div>
              <div class="text-[11px] text-theme-sub truncate">${off.sub}</div>
            </div>
            <span id="dyn-off-${idx}" class="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-400 text-xs font-bold tabular-nums shrink-0">${Number(lastMeta[off.key] || 0)}</span>
          </button>`
        )
        .join('');
    }

    // Highlight active card in HK1 gauntlet
    document.querySelectorAll('[data-subject-card]').forEach((card) => {
      const cid = card.getAttribute('data-subject-card');
      const isCurrent = cid === p.id;
      card.classList.toggle('border-amber-500/70', isCurrent);
      card.classList.toggle('ring-1', isCurrent);
      card.classList.toggle('ring-amber-500/40', isCurrent);
    });
  }

  function selectShrineSubject(id) {
    if (!EXAM_PROFILES[id]) return;
    manualExamId = id === autoActiveExamId ? null : id;
    const verdictBox = document.getElementById('upcoder-verdict');
    if (verdictBox) verdictBox.classList.add('hidden');
    renderActiveShrine();
    const shrine = document.getElementById('dynamic-shrine');
    if (shrine) shrine.scrollIntoView({ behavior: 'smooth', block: 'center' });
    showToast(`Đã chuyển đàn lễ sang môn ${EXAM_PROFILES[id].shortName}!`, 'ph-hands-praying');
  }

  function resetToAutoSubject() {
    manualExamId = null;
    renderActiveShrine();
  }

  async function loadExamMeta() {
    if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') return;
    try {
      const res = await fetch('/api/meta', { cache: 'no-store' });
      if (!res.ok) return;
      const meta = await res.json();
      updateExamMetaDisplay(meta);
    } catch {}
  }

  function updateExamMetaDisplay(meta) {
    if (!meta) return;
    lastMeta = { ...lastMeta, ...meta };
    const p = getActiveProfile();
    const activeBowEl = document.getElementById('active-bow-count');
    if (activeBowEl) activeBowEl.textContent = Number(lastMeta[p.metaKey] || 0);

    p.offerings.forEach((off, idx) => {
      const el = document.getElementById(`dyn-off-${idx}`);
      if (el) el.textContent = Number(lastMeta[off.key] || 0);
    });

    ['bow_cst', 'bow_trr', 'bow_vle_tl', 'bow_vle_pl'].forEach((k) => {
      const el = document.getElementById(`ritual-${k}`);
      if (el && lastMeta[k] !== undefined) el.textContent = Number(lastMeta[k] || 0);
    });
  }

  async function bowActiveSubject() {
    const p = getActiveProfile();
    activeBowCombo += 1;
    clearTimeout(activeBowTimer);
    activeBowTimer = setTimeout(() => {
      activeBowCombo = 0;
    }, 3500);

    // Optimistic update
    lastMeta[p.metaKey] = Number(lastMeta[p.metaKey] || 0) + 1;
    updateExamMetaDisplay(lastMeta);

    // Hilarious over-the-top subject-specific blessing effect!
    const flash = document.createElement('div');
    flash.className = 'holy-flash-overlay';
    document.body.appendChild(flash);
    setTimeout(() => flash.remove(), 800);

    document.body.classList.remove('shake-now');
    void document.body.offsetWidth;
    document.body.classList.add('shake-now');

    Audio.playHeroFanfare();
    if (window.BaobabApp.FX) window.BaobabApp.FX.burst(55);

    const shower = [
      activeBowCombo >= 3
        ? `LẠY ${p.shortName.toUpperCase()} COMBO x${activeBowCombo}!`
        : `LẠY QUA ${p.shortName.toUpperCase()}!`,
      ...p.blessings.slice(0, 4)
    ];
    shower.forEach((txt, idx) => {
      setTimeout(() => {
        const pop = document.createElement('div');
        pop.className = 'meme-float-pop';
        pop.textContent = txt;
        pop.style.left = `${14 + Math.random() * 72}%`;
        pop.style.top = `${22 + Math.random() * 48}%`;
        pop.style.fontSize = idx === 0 ? '1.15rem' : '0.92rem';
        document.body.appendChild(pop);
        setTimeout(() => pop.remove(), 1200);
      }, idx * 80);
    });

    const comboTitle =
      activeBowCombo >= 10
        ? 'Đệ tử chân truyền Cây Bao Báp 1993'
        : activeBowCombo >= 5
          ? 'Trùm tâm linh 280 ADV'
          : activeBowCombo >= 3
            ? 'Chiến thần nhang khói'
            : '';

    showToast(
      comboTitle
        ? `${comboTitle} (Combo x${activeBowCombo})! Đã gom siêu vía qua môn ${p.shortName}!`
        : `Đã lạy qua môn ${p.shortName} — chúc phòng thi xanh mượt!`,
      'ph-hands-praying'
    );
    sendDanmaku(`Lạy qua môn ${p.shortName}!`);

    if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') return;
    try {
      const res = await fetch(`/api/meta/ritual/${p.metaKey}`, { method: 'POST' });
      if (res.ok) updateExamMetaDisplay(await res.json());
    } catch {}
  }

  let ritualRunning = false;

  async function triggerGrandRitual() {
    if (ritualRunning) return;
    ritualRunning = true;

    const p = getActiveProfile();
    const r = p.grandRitual;
    const overlay = document.getElementById('grand-ritual-overlay');
    const stage = document.getElementById('grand-ritual-stage');
    if (!overlay || !stage || !r) {
      ritualRunning = false;
      return;
    }

    // Increment live counter for active subject
    lastMeta[p.metaKey] = Number(lastMeta[p.metaKey] || 0) + 1;
    updateExamMetaDisplay(lastMeta);
    sendDanmaku(`Vừa khai đàn đại lễ qua môn ${p.shortName}!`);
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
      fetch(`/api/meta/ritual/${p.metaKey}`, { method: 'POST' })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => data && updateExamMetaDisplay(data))
        .catch(() => {});
    }

    const orbitHtml = r.orbitItems
      .map(
        (label, idx) =>
          `<div class="ritual-orbit-item" style="--ang: ${idx * 60}deg;">${escapeHtml(label)}</div>`
      )
      .join('');

    stage.innerHTML = `
      <div class="cinema-bar-top"></div>
      <div class="cinema-bar-bottom"></div>
      <div class="lightning-flash"></div>
      <div class="ritual-beam"></div>

      <div class="relative z-10 flex flex-col items-center text-center px-5 max-w-lg w-full">
        <p class="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-400 mb-2">${escapeHtml(r.badge)}</p>
        <h3 class="text-xl sm:text-2xl font-bold text-white tracking-tight mb-6">${escapeHtml(r.title)}</h3>

        <div class="relative w-56 h-56 flex items-center justify-center mb-6">
          <div class="ritual-circle absolute inset-0 rounded-full border-2 border-dashed border-amber-400/80 flex items-center justify-center">
            <div class="w-40 h-40 rounded-full border border-amber-300/60"></div>
          </div>
          ${orbitHtml}
          <div class="relative z-10 w-24 h-24 rounded-full bg-amber-500/20 border-2 border-amber-400 flex flex-col items-center justify-center shadow-2xl">
            <i class="ph ph-hands-praying text-4xl text-amber-300"></i>
            <span class="text-[10px] font-bold text-amber-200 mt-0.5 uppercase">${escapeHtml(p.shortName.split(' ')[0])}</span>
          </div>
        </div>

        <div id="ritual-final-stamp" class="hidden space-y-2.5">
          <div class="ritual-stamp px-4 py-2.5 rounded-xl bg-amber-500 text-navy-950 font-extrabold text-xs sm:text-sm tracking-wide shadow-2xl border-2 border-amber-200">
            ${escapeHtml(r.stamp)}
          </div>
          <p class="text-xs sm:text-sm text-slate-200 leading-relaxed">${escapeHtml(r.verdict)}</p>
        </div>
      </div>`;

    overlay.classList.remove('hidden');
    overlay.classList.add('flex');

    Audio.playRitualEpicTheme();
    document.body.classList.remove('shake-now');
    void document.body.offsetWidth;
    document.body.classList.add('shake-now');

    setTimeout(() => {
      const stampEl = document.getElementById('ritual-final-stamp');
      if (stampEl) stampEl.classList.remove('hidden');
      const bolt = document.createElement('div');
      bolt.className = 'lightning-flash';
      stage.appendChild(bolt);
      if (window.BaobabApp.FX) window.BaobabApp.FX.burst(90);
      document.body.classList.remove('shake-now');
      void document.body.offsetWidth;
      document.body.classList.add('shake-now');
    }, 2400);

    setTimeout(() => {
      overlay.classList.add('hidden');
      overlay.classList.remove('flex');
      stage.innerHTML = '';
      ritualRunning = false;
      showToast(`Đã hoàn tất đại lễ qua môn ${p.shortName}!`, 'ph-sparkle');
    }, 5200);
  }

  async function doDynamicOffering(idx) {
    const p = getActiveProfile();
    const off = p.offerings[idx];
    if (!off) return;

    lastMeta[off.key] = Number(lastMeta[off.key] || 0) + 1;
    updateExamMetaDisplay(lastMeta);

    Audio.playChime(off.shake ? 440 : 740);
    spawnMemePop(off.pop);
    if (off.shake) {
      document.body.classList.remove('shake-now');
      void document.body.offsetWidth;
      document.body.classList.add('shake-now');
    }
    showToast(off.toast, 'ph-sparkle');

    if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') return;
    try {
      const res = await fetch(`/api/meta/ritual/${off.key}`, { method: 'POST' });
      if (res.ok) updateExamMetaDisplay(await res.json());
    } catch {}
  }

  function simulateActiveSubject() {
    const p = getActiveProfile();
    const box = document.getElementById('upcoder-verdict');
    const btn = document.getElementById('upcoder-sim-btn');
    if (!box || !btn) return;

    btn.disabled = true;
    box.className = 'mt-3 px-3.5 py-2 rounded-xl text-xs font-medium border border-amber-500/35 bg-amber-500/10 text-amber-400 flex items-center justify-between gap-2';
    box.innerHTML = `<span>${p.simLoading}</span>`;

    setTimeout(() => {
      const pick = p.simOutcomes[Math.floor(Math.random() * p.simOutcomes.length)];
      if (pick.ok) {
        box.className = 'mt-3 px-3.5 py-2 rounded-xl text-xs font-semibold border border-emerald-500/35 bg-emerald-500/12 text-emerald-400 flex items-center justify-between gap-2';
        Audio.playHeroFanfare();
        if (window.BaobabApp.FX) window.BaobabApp.FX.burst(48);
      } else {
        box.className = 'mt-3 px-3.5 py-2 rounded-xl text-xs font-semibold border border-rose-500/35 bg-rose-500/12 text-rose-400 flex items-center justify-between gap-2';
        Audio.playChime(311.13);
        document.body.classList.remove('shake-now');
        void document.body.offsetWidth;
        document.body.classList.add('shake-now');
      }
      box.innerHTML = `<span>${pick.msg}</span>`;
      btn.disabled = false;
    }, 700);
  }

  const HCMUE_MEMES = [
    '"Tính định thức ma trận n×n rách cả giấy nháp, cuối cùng sai dấu trừ ở dòng cuối — Cơ sở toán B.111."',
    '"Vào CNTT tưởng làm hacker màn hình đen chữ xanh, ai ngờ chiều 31/12 ngồi vẽ đồ thị Euler ở B.110."',
    '"Não quen if-else 0 với 1, học thuộc Pháp luật đại cương dính Memory Leak toàn tập."',
    '"Segmentation Fault dòng 45 còn fix được, chứ tâm lý loài người thì VLE cũng bó tay."',
    '"Người ta bảo giỏi code phải giỏi toán. Học Toán rời rạc xong thấy mình vừa dốt code lại vừa lú toán."',
    '"Cây Bao Báp 1993 từ Angola còn sống khỏe ở 280 ADV, huống chi anh em 52.01.CNTT.B trước đề thi HK1."',
    '"Đi thang máy ở trường đau tim 1, bấm Nộp bài VLE chờ mạng xoay đau tim 10."',
    '"Sáng đi thi chỉ sợ kẹt xe An Dương Vương + quên mang máy tính Casio đầy pin."'
  ];
  let memeIdx = 0;

  function nextHcmueMeme() {
    memeIdx = (memeIdx + 1) % HCMUE_MEMES.length;
    const el = document.getElementById('hcmue-meme-line');
    if (el) el.textContent = HCMUE_MEMES[memeIdx];
    Audio.playChime(620);
  }

  function spawnMemePop(text) {
    const pop = document.createElement('div');
    pop.className = 'meme-float-pop';
    pop.textContent = text;
    pop.style.left = `${24 + Math.random() * 52}%`;
    pop.style.top = `${30 + Math.random() * 30}%`;
    document.body.appendChild(pop);
    setTimeout(() => pop.remove(), 1200);
  }

  let danmakuEnabled = true;

  function spawnDanmaku(text) {
    if (!danmakuEnabled) return;
    const layer = document.getElementById('danmaku-layer');
    if (!layer) return;
    const el = document.createElement('div');
    el.className = 'danmaku-item';
    el.textContent = text;
    el.style.top = `${14 + Math.random() * 68}%`;
    el.style.setProperty('--dm-dur', `${6.5 + Math.random() * 3}s`);
    layer.appendChild(el);
    setTimeout(() => el.remove(), 10000);
  }

  async function sendDanmaku(text) {
    if (!text) return;
    if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') {
      spawnDanmaku(text);
      return;
    }
    try {
      await fetch('/api/danmaku', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });
    } catch {
      spawnDanmaku(text);
    }
  }

  function toggleDanmaku() {
    danmakuEnabled = !danmakuEnabled;
    const btn = document.getElementById('danmaku-toggle');
    if (btn) btn.textContent = danmakuEnabled ? 'Ẩn chữ bay' : 'Hiện chữ bay';
    if (!danmakuEnabled) {
      const layer = document.getElementById('danmaku-layer');
      if (layer) layer.innerHTML = '';
    }
  }

  function formatCountdown(diffSec) {
    const days = Math.floor(diffSec / 86400);
    const h = String(Math.floor((diffSec % 86400) / 3600)).padStart(2, '0');
    const m = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
    const s = String(diffSec % 60).padStart(2, '0');
    return days > 0 ? `${days}d ${h}:${m}:${s}` : `${h}:${m}:${s}`;
  }

  function startExamCountdown() {
    const cdEl = document.getElementById('exam-countdown');
    const nameEl = document.getElementById('exam-next-name');
    const msgEl = document.getElementById('exam-panic-msg');
    const progText = document.getElementById('hk1-progress-text');
    const progBar = document.getElementById('hk1-progress-bar');
    if (!cdEl) return;

    function tick() {
      const now = new Date();
      let passedCount = 0;
      let nextExam = null;

      for (const exam of HK1_EXAMS) {
        const dt = new Date(exam.iso);
        if (dt <= now) {
          passedCount += 1;
        } else if (!nextExam) {
          nextExam = { ...exam, dt };
        }
      }

      if (progText) progText.textContent = `Tiến độ: ${passedCount} / ${HK1_EXAMS.length} môn ✓`;
      if (progBar) progBar.style.width = `${Math.round((passedCount / HK1_EXAMS.length) * 100)}%`;

      const detectedId = nextExam && EXAM_PROFILES[nextExam.id] ? nextExam.id : 'vle_pl';
      if (detectedId !== autoActiveExamId) {
        autoActiveExamId = detectedId;
        if (!manualExamId) renderActiveShrine();
      }

      // Show countdown for the currently selected (or auto-upcoming) subject
      const activeProfile = getActiveProfile();
      const targetExam = HK1_EXAMS.find((e) => e.id === activeProfile.id) || nextExam;

      if (targetExam) {
        const dt = new Date(targetExam.iso);
        const diffSec = Math.floor((dt - now) / 1000);
        if (nameEl) nameEl.textContent = targetExam.name;
        if (diffSec <= 0) {
          cdEl.textContent = 'Đã thi ✓';
          if (msgEl) msgEl.textContent = 'Môn này đã qua ải — bấm "Về môn sắp thi" để lạy môn tiếp theo!';
        } else {
          cdEl.textContent = formatCountdown(diffSec);
          if (msgEl) {
            if (diffSec > 24 * 3600) msgEl.textContent = 'Còn kịp ôn kỹ, bình tĩnh!';
            else if (diffSec > 2 * 3600) msgEl.textContent = 'Sắp tới giờ G rồi, lạy qua môn mạnh tay lên!';
            else msgEl.textContent = 'Cây Bao Báp 1993 toàn quyền gánh team!';
          }
        }
      }

      // Live per-second countdown for every subject card
      document.querySelectorAll('[data-exam-cd]').forEach((el) => {
        const dt = new Date(el.getAttribute('data-exam-cd'));
        const sec = Math.floor((dt - now) / 1000);
        if (sec <= 0) {
          el.textContent = 'Đã thi ✓';
          el.classList.remove('text-amber-400');
          el.classList.add('text-emerald-400');
          return;
        }
        el.textContent = formatCountdown(sec);
      });
    }

    renderActiveShrine();
    tick();
    setInterval(tick, 1000);
  }

  function copySnippet(btn) {
    const code = btn.closest('.surface-sub')?.querySelector('code')?.textContent || '';
    if (!code) return;
    navigator.clipboard?.writeText(code).then(() => {
      showToast('Đã copy đoạn code C++ cứu mạng!', 'ph-check-circle');
    });
  }

  async function bowSubject(type, subject) {
    lastMeta[type] = Number(lastMeta[type] || 0) + 1;
    updateExamMetaDisplay(lastMeta);

    Audio.playHeroFanfare();
    if (window.BaobabApp.FX) window.BaobabApp.FX.burst(46);
    spawnMemePop(`QUA MÔN ${subject.toUpperCase()}!`);
    showToast(`Đã lạy qua môn ${subject} — chúc làm bài thật mượt!`, 'ph-hands-praying');
    sendDanmaku(`Lạy qua môn ${subject}!`);

    if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') return;
    try {
      const res = await fetch(`/api/meta/ritual/${type}`, { method: 'POST' });
      if (res.ok) updateExamMetaDisplay(await res.json());
    } catch {}
  }

  return {
    init,
    loadWishes,
    setFilter,
    toggleSort,
    setLeaderboardTab,
    exportWishCard,
    sendVibe,
    bowActiveSubject,
    triggerGrandRitual,
    doDynamicOffering,
    simulateActiveSubject,
    selectShrineSubject,
    resetToAutoSubject,
    bowSubject,
    nextHcmueMeme,
    sendDanmaku,
    toggleDanmaku,
    copySnippet,
    ringBell,
    quickFill,
    focusWishForm
  };
})();

window.addEventListener('DOMContentLoaded', () => {
  window.BaobabApp.App.init();
});
