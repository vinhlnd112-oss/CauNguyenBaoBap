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

  async function loadExamMeta() {
    if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') return;
    try {
      const res = await fetch('/api/meta', { cache: 'no-store' });
      if (!res.ok) return;
      const meta = await res.json();
      updateExamMetaDisplay(meta);
    } catch {
      // Ignore offline errors
    }
  }

  function updateExamMetaDisplay(meta) {
    if (!meta) return;
    const map = {
      'exam-vibe-count': meta.examVibes,
      'ritual-incense': meta.incense,
      'ritual-semicolon': meta.semicolon,
      'ritual-longlong': meta.longlong,
      'ritual-bugsmash': meta.bugsmash,
      'ritual-ta_bow': meta.ta_bow,
      'ritual-ta_sacrifice': meta.ta_sacrifice,
      'ritual-bow_huyen': meta.bow_huyen,
      'ritual-bow_huy': meta.bow_huy,
      'ritual-bow_vle_tl': meta.bow_vle_tl,
      'ritual-bow_vle_pl': meta.bow_vle_pl
    };
    for (const [id, val] of Object.entries(map)) {
      const el = document.getElementById(id);
      if (el && val !== undefined) el.textContent = Number(val || 0);
    }
  }

  async function sendExamVibe() {
    Audio.playChime(659.25);
    spawnMemePop('+1 VÍA AC 10/10!');
    const el = document.getElementById('exam-vibe-count');
    if (el) el.textContent = Number(el.textContent || 0) + 1;
    showToast('Đã nhận vía LTCB — mai lên Upcoder xanh lét 10/10!', 'ph-code');

    if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') return;
    try {
      const res = await fetch('/api/meta/vibe', { method: 'POST' });
      if (res.ok) updateExamMetaDisplay(await res.json());
    } catch {
      // Ignore offline errors
    }
  }

  const RITUAL_MSGS = {
    incense: 'Đã thắp 1 nén nhang cho server Upcoder chạy mượt!',
    semicolon: 'Đã cúng 1 dấu ";" — tránh xa Compile Error!',
    longlong: 'Đã hiến tế int lên long long — tạm biệt tràn số!',
    bugsmash: 'BỐP! Đã đập tan 1 con bug WA/TLE!',
    ta_bow: 'Đã lạy Trợ giảng Nguyễn Khánh Duy 1 lạy — mong anh độ AC 10/10!',
    ta_sacrifice: 'Nghi thức hoàn tất! Chú Ba Duy đã lên trời gánh điểm 5.0+ cho cả lớp!'
  };

  let bowCombo = 0;
  let bowComboTimer = null;

  function triggerHilariousTaBow() {
    bowCombo += 1;
    clearTimeout(bowComboTimer);
    bowComboTimer = setTimeout(() => {
      bowCombo = 0;
    }, 3500);

    // 1. Holy golden flash overlay
    const flash = document.createElement('div');
    flash.className = 'holy-flash-overlay';
    document.body.appendChild(flash);
    setTimeout(() => flash.remove(), 900);

    // 2. Screen shake + Chú Ba avatar dramatic zoom-bounce
    document.body.classList.remove('shake-now');
    void document.body.offsetWidth;
    document.body.classList.add('shake-now');

    const taImg = document.querySelector('img[src*="ta-khanh-duy-3d"]');
    if (taImg) {
      taImg.classList.remove('ta-ascend');
      void taImg.offsetWidth;
      taImg.classList.add('ta-ascend');
    }

    // 3. Superhero Transformation Fanfare + Confetti Burst!
    Audio.playHeroFanfare();
    if (window.BaobabApp.FX) window.BaobabApp.FX.burst(55);

    // 4. Chaotic shower of 7 hilarious floating blessings
    const blessings = [
      bowCombo >= 3 ? `LẠY COMBO x${bowCombo} — THÀNH TÂM MAX PING!` : 'LẠY CHÚ BA DUY!',
      'AURA FARMING +9999!',
      'AC 10/10 XANH LÉT!',
      'long long n; CỨU MẠNG!',
      'CIN.IGNORE() ĐỘ!',
      '; ; ; KHÔNG LỖI BIÊN DỊCH!',
      'CHÚ BA SÁNG NGỜI GIỮA ĐỀN!'
    ];
    blessings.forEach((txt, idx) => {
      setTimeout(() => {
        const pop = document.createElement('div');
        pop.className = 'meme-float-pop';
        pop.textContent = txt;
        pop.style.left = `${14 + Math.random() * 72}%`;
        pop.style.top = `${22 + Math.random() * 48}%`;
        pop.style.fontSize = idx === 0 ? '1.25rem' : '0.95rem';
        document.body.appendChild(pop);
        setTimeout(() => pop.remove(), 1250);
      }, idx * 85);
    });
  }

  function triggerSacrificeRitual() {
    document.getElementById('sacrifice-overlay')?.remove();

    const offerings = ['long long', ';', 'cin.ignore()', 'Bò bía', 'Nước mía', 'AC 10/10', '≥ 5.0', 'GPA 4.0'];
    const orbitHtml = offerings
      .map((label, i) => {
        const deg = Math.round((360 / offerings.length) * i);
        return `<span class="ritual-orbit-item" style="--ang: ${deg}deg; animation-delay: ${i * 80}ms;">${label}</span>`;
      })
      .join('');

    const overlay = document.createElement('div');
    overlay.id = 'sacrifice-overlay';
    overlay.className = 'fixed inset-0 z-[70] flex flex-col items-center justify-center bg-black/92 backdrop-blur-md p-4 select-none overflow-hidden';
    overlay.innerHTML = `
      <div class="cinema-bar-top"></div>
      <div class="cinema-bar-bottom"></div>
      <div class="lightning-flash"></div>
      <div class="ritual-beam"></div>

      <!-- Dramatic Comic Speech Bubble -->
      <div id="ta-speech-bubble" class="relative z-30 mb-3 px-4 py-2 rounded-2xl bg-white text-navy-950 font-extrabold text-xs sm:text-sm shadow-2xl border-2 border-amber-400 max-w-xs sm:max-w-sm text-center">
        "Ủa mấy đứa... định làm gì anh vậy?!"
      </div>

      <div class="relative flex items-center justify-center w-72 h-72 sm:w-80 sm:h-80 mb-3">
        <div class="ritual-circle absolute inset-0 rounded-full border-4 border-dashed border-rose-500/90 shadow-[0_0_65px_rgba(244,63,94,0.8)]"></div>
        <div class="ritual-circle absolute inset-4 rounded-full border-2 border-amber-400 shadow-[0_0_45px_rgba(250,204,21,0.85)]" style="animation-direction: reverse;"></div>
        <div class="ritual-circle absolute inset-10 rounded-full border border-dotted border-pink-400/80"></div>
        ${orbitHtml}
        <img src="assets/ta-khanh-duy-3d.jpg" alt="Nghi thức hiến tế Chú Ba Duy" class="ritual-ascend-img w-36 h-36 sm:w-40 sm:h-40 rounded-2xl object-cover border-2 border-amber-300 shadow-2xl relative z-10" />
        <div id="sacrifice-stamp" class="hidden ritual-stamp absolute z-20 px-5 py-2.5 rounded-2xl bg-emerald-500 text-navy-950 font-black text-xl sm:text-2xl tracking-tight border-4 border-amber-300 shadow-[0_0_45px_rgba(16,185,129,0.95)]">
          AUTO TRÊN 5.0!
        </div>
      </div>

      <!-- Movie Subtitle Style -->
      <p id="sacrifice-caption" class="relative z-20 text-sm sm:text-lg font-extrabold text-amber-300 text-center tracking-wide drop-shadow px-3">
        [CẢNH 1] KÍCH HOẠT TRẬN PHÁP HIẾN TẾ 280 AN DƯƠNG VƯƠNG...
      </p>
      <p id="sacrifice-sub" class="relative z-20 text-xs sm:text-sm text-rose-300 mt-1 text-center">
        Xin lỗi Chú Ba Duy, vì tương lai 52.01.CNTT.B không rớt môn!
      </p>
    `;
    document.body.appendChild(overlay);

    // Full dramatic movie / superhero boss soundtrack
    Audio.playRitualEpicTheme();

    // Scene 2 (1.3s): Chú Ba panics mid-air
    setTimeout(() => {
      const bubble = document.getElementById('ta-speech-bubble');
      const cap = document.getElementById('sacrifice-caption');
      if (bubble) bubble.textContent = '"KHOAN ĐÃ! ANH CHƯA KỊP CHẤM BÀI MÀ!! CỨU ANH!!"';
      if (cap) cap.textContent = '[CẢNH 2] CHÚ BA DUY ĐANG BỊ HÚT THẲNG LÊN SERVER UPCODER...';
      spawnMemePop('TẠM BIỆT CHÚ BA!');
      spawnMemePop('GÁNH ĐIỂM DÙM EM!');
    }, 1300);

    // Scene 3 (2.6s): Chú Ba surrenders & grants 5.0+ to the whole class!
    setTimeout(() => {
      const bubble = document.getElementById('ta-speech-bubble');
      const cap = document.getElementById('sacrifice-caption');
      const sub = document.getElementById('sacrifice-sub');
      const stamp = document.getElementById('sacrifice-stamp');
      if (bubble) bubble.textContent = '"THÔI ĐƯỢC RỒI... CHO CẢ LỚP 52.01.CNTT.B TRÊN 5.0 HẾT ĐÓ!!"';
      if (cap) cap.textContent = '[HỒI KẾT] NGHI THỨC THÀNH CÔNG · CẢ LỚP CHẮC KÈO QUA MÔN!';
      if (sub) sub.textContent = 'Đã quy đổi 9999 Aura Farming thành điểm ≥ 5.0 trên Upcoder!';
      if (stamp) stamp.classList.remove('hidden');

      const flash = document.createElement('div');
      flash.className = 'lightning-flash';
      overlay.appendChild(flash);

      Audio.playBronzeBell(392);
      setTimeout(() => Audio.playChime(1046.5), 120);
      if (window.BaobabApp.FX) window.BaobabApp.FX.burst(90);
      document.body.classList.remove('shake-now');
      void document.body.offsetWidth;
      document.body.classList.add('shake-now');
    }, 2650);

    setTimeout(() => {
      overlay.remove();
      sendDanmaku('Vừa hiến tế Chú Ba Duy thành công — Cả lớp 52.01.CNTT.B auto trên 5.0!');
    }, 4600);
  }

  async function doRitual(type) {
    const idMap = {
      incense: 'ritual-incense',
      semicolon: 'ritual-semicolon',
      longlong: 'ritual-longlong',
      bugsmash: 'ritual-bugsmash',
      ta_bow: 'ritual-ta_bow',
      ta_sacrifice: 'ritual-ta_sacrifice'
    };
    const el = document.getElementById(idMap[type]);
    if (el) el.textContent = Number(el.textContent || 0) + 1;

    if (type === 'ta_bow') {
      triggerHilariousTaBow();
    } else if (type === 'ta_sacrifice') {
      triggerSacrificeRitual();
    } else {
      Audio.playChime(type === 'bugsmash' ? 440 : 740);
      const popTexts = {
        incense: 'NAM MÔ UPCODER!',
        semicolon: '; ; ; NO CE!',
        longlong: 'long long n;',
        bugsmash: 'BỐP! DIỆT BUG!'
      };
      spawnMemePop(popTexts[type] || '+1 VÍA!');
      if (type === 'bugsmash') {
        document.body.classList.remove('shake-now');
        void document.body.offsetWidth;
        document.body.classList.add('shake-now');
      }
    }

    showToast(
      type === 'ta_bow' && bowCombo >= 3
        ? `Lạy Chú Ba Duy Combo x${bowCombo}! Vía AC 10/10 đã nhập!`
        : RITUAL_MSGS[type] || 'Đã thực hiện nghi lễ cầu AC!',
      'ph-sparkle'
    );

    if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') return;
    try {
      const res = await fetch(`/api/meta/ritual/${type}`, { method: 'POST' });
      if (res.ok) updateExamMetaDisplay(await res.json());
    } catch {
      // Ignore offline errors
    }
  }

  function simulateUpcoder() {
    const box = document.getElementById('upcoder-verdict');
    const btn = document.getElementById('upcoder-sim-btn');
    if (!box || !btn) return;

    btn.disabled = true;
    box.className = 'mt-3 px-3.5 py-2 rounded-xl text-xs font-medium border border-amber-500/40 bg-amber-500/10 text-amber-400 flex items-center justify-between gap-2';
    box.innerHTML = '<span>Đang chấm trên Upcoder... Test 1/10 → 6/10 → 10/10...</span>';

    setTimeout(() => {
      const outcomes = [
        { ok: true, msg: 'ACCEPTED (10/10) · 0.012s — Xanh nguyên cây! Bao Báp độ thành công, chuẩn bị về sớm!' },
        { ok: true, msg: 'ACCEPTED (10/10) · 0.008s — Code sạch không tì vết, thầy cô chấm điểm mỉm cười!' },
        { ok: true, msg: 'ACCEPTED (10/10) · 0.015s — Qua luôn test ẩn cực đại nhờ hiến tế long long!' },
        { ok: false, msg: 'WRONG ANSWER (9/10) — Dính test ẩn số 10 vì quên cin.ignore()! Bấm "Đập bug" ngay!' },
        { ok: false, msg: 'COMPILE ERROR — Thiếu dấu ";" ở dòng 42! Bấm "Cúng dấu chấm phẩy ;" để giải hạn!' }
      ];
      const pick = outcomes[Math.floor(Math.random() * outcomes.length)];
      if (pick.ok) {
        box.className = 'mt-3 px-3.5 py-2 rounded-xl text-xs font-semibold border border-emerald-500/40 bg-emerald-500/15 text-emerald-400 flex items-center justify-between gap-2';
        Audio.playHeroFanfare();
        if (window.BaobabApp.FX) window.BaobabApp.FX.burst(48);
      } else {
        box.className = 'mt-3 px-3.5 py-2 rounded-xl text-xs font-semibold border border-rose-500/40 bg-rose-500/15 text-rose-400 flex items-center justify-between gap-2';
        Audio.playChime(311.13);
      }
      box.innerHTML = `<span>${pick.msg}</span>`;
      btn.disabled = false;
    }, 750);
  }

  const HCMUE_MEMES = [
    '"Chú Ba sáng ngời ngợi giữa đền · Aura Farming +9999." — Khánh Chi',
    '"Khi cây Bao Báp không còn là nhân vật chính... mà sang Anh Ba Duy." — Lê Nguyễn Đức Vinh',
    '"Vào CNTT tưởng làm hacker màn hình đen chữ xanh, ai ngờ chiều 31/12 ngồi vẽ đồ thị Euler ở B.110."',
    '"Tính định thức ma trận n×n rách cả giấy nháp, cuối cùng sai dấu trừ ở dòng cuối — Cơ sở toán B.111."',
    '"Não quen if-else 0 với 1, học thuộc Pháp luật đại cương dính Memory Leak toàn tập."',
    '"Segmentation Fault dòng 45 còn fix được, chứ tâm lý loài người thì VLE cũng bó tay."',
    '"Người ta bảo giỏi code phải giỏi toán. Học Toán rời rạc xong thấy mình vừa dốt code lại vừa lú toán."',
    '"Cây Bao Báp 1993 từ Angola còn sống khỏe ở 280 ADV, huống chi anh em 52.01.CNTT.B trước đề Upcoder."',
    '"Sáng đi thi chỉ sợ 2 thứ: 1 là kẹt xe An Dương Vương, 2 là Upcoder báo WA ở test 10/10."',
    '"Đi thang máy ở trường đau tim 1, bấm Nộp bài VLE chờ mạng xoay đau tim 10."'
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
    pop.style.left = `${30 + Math.random() * 40}%`;
    pop.style.top = `${35 + Math.random() * 25}%`;
    document.body.appendChild(pop);
    setTimeout(() => pop.remove(), 1200);
  }

  function toggleBuaMode() {
    const active = document.body.classList.toggle('bua-mode');
    const label = document.getElementById('bua-label');
    if (label) label.textContent = active ? 'Chế độ Bựa: BẬT' : 'Chế độ Bựa: Tắt';
    spawnMemePop(active ? 'BỰA MAX PING!' : 'VỀ BÌNH THƯỜNG');
    Audio.playChime(active ? 880 : 523.25);
  }

  function triggerLegend(name, buff) {
    spawnMemePop(buff);
    Audio.playChime(740);
    showToast(`${name}: ${buff}`, 'ph-sparkle');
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

  const HK1_EXAMS = [
    { name: 'Triết học Mác – Lênin', iso: '2026-12-22T15:30:00+07:00' },
    { name: 'Lập trình cơ bản', iso: '2026-12-26T07:30:00+07:00' },
    { name: 'Cơ sở toán CNTT (B.111)', iso: '2026-12-30T07:00:00+07:00' },
    { name: 'Toán rời rạc (B.110)', iso: '2026-12-31T15:30:00+07:00' },
    { name: 'Tâm lý học đại cương (C.201)', iso: '2027-01-12T15:30:00+07:00' },
    { name: 'Pháp luật đại cương (C.202)', iso: '2027-01-14T09:30:00+07:00' }
  ];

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

      if (nextExam) {
        const diffSec = Math.max(0, Math.floor((nextExam.dt - now) / 1000));
        if (nameEl) nameEl.textContent = nextExam.name;
        cdEl.textContent = formatCountdown(diffSec);
        if (msgEl) {
          if (diffSec > 24 * 3600) msgEl.textContent = 'Còn kịp ôn kỹ, bình tĩnh!';
          else if (diffSec > 2 * 3600) msgEl.textContent = 'Sắp tới giờ G rồi, niệm chú qua môn đi!';
          else msgEl.textContent = 'Chú Ba Duy & Cây Bao Báp toàn quyền gánh team!';
        }
      } else {
        if (nameEl) nameEl.textContent = 'Học kỳ 1';
        cdEl.textContent = '00:00:00';
        if (msgEl) msgEl.textContent = 'Đã vượt hết toàn bộ môn HK1 — Chúc mừng cả lớp!';
      }

      // Live per-second countdown for every subject card
      document.querySelectorAll('[data-exam-cd]').forEach((el) => {
        const dt = new Date(el.getAttribute('data-exam-cd'));
        const sec = Math.floor((dt - now) / 1000);
        if (sec <= 0) {
          el.textContent = 'Đã thi ✓';
          el.classList.remove('text-amber-400', 'text-rose-400', 'text-sky-400');
          el.classList.add('text-emerald-400');
          return;
        }
        el.textContent = formatCountdown(sec);
      });
    }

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

  function blessSubject(subject, msg) {
    Audio.playHeroFanfare();
    if (window.BaobabApp.FX) window.BaobabApp.FX.burst(40);
    spawnMemePop(`QUA MÔN ${subject.toUpperCase()}!`);
    showToast(`${subject}: ${msg}`, 'ph-sparkle');
    sendDanmaku(`Xin vía qua môn ${subject}!`);
  }

  const LECTURER_MEMES = {
    bow_huyen: 'Lạy cô Lê Thị Huyền: Xin đừng sai dấu trừ ở dòng cuối định thức ma trận!',
    bow_huy: 'Lạy thầy Trần Quang Huy: Cho em vẽ đồ thị Euler mượt mà chiều 31/12 đón Giao thừa!',
    bow_vle_tl: 'Lạy Server VLE: Segmentation Fault em fix được, xin đừng lag lúc em làm Tâm lý học!',
    bow_vle_pl: 'Lạy Server VLE: Não em dính Memory Leak với điều luật rồi, cho em khoanh đâu trúng đó!'
  };

  async function bowLecturer(type, person, subject) {
    const el = document.getElementById(`ritual-${type}`);
    if (el) el.textContent = Number(el.textContent || 0) + 1;

    Audio.playHeroFanfare();
    if (window.BaobabApp.FX) window.BaobabApp.FX.burst(46);
    spawnMemePop(`LẠY ${person.toUpperCase()}!`);
    showToast(LECTURER_MEMES[type] || `Đã lạy ${person} — mong qua môn ${subject}!`, 'ph-hands-praying');
    sendDanmaku(`Lạy ${person} độ qua môn ${subject}!`);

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
    sendExamVibe,
    doRitual,
    bowLecturer,
    simulateUpcoder,
    nextHcmueMeme,
    toggleBuaMode,
    triggerLegend,
    sendDanmaku,
    toggleDanmaku,
    copySnippet,
    blessSubject,
    ringBell,
    quickFill,
    focusWishForm
  };
})();

window.addEventListener('DOMContentLoaded', () => {
  window.BaobabApp.App.init();
});
