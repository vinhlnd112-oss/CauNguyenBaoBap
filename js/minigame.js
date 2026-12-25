/**
 * 15-Second Upcoder Bug Hunter Minigame (Diệt bug cứu bài thi COMP1010).
 */
window.BaobabApp = window.BaobabApp || {};

window.BaobabApp.Minigame = (function () {
  const BUGS = [
    { label: 'Thiếu ;', isBug: true, cls: 'bg-rose-500 text-white' },
    { label: 'WA #10', isBug: true, cls: 'bg-rose-600 text-white' },
    { label: 'TLE', isBug: true, cls: 'bg-amber-500 text-navy-950' },
    { label: 'Tràn int', isBug: true, cls: 'bg-orange-500 text-white' },
    { label: 'CE', isBug: true, cls: 'bg-red-500 text-white' },
    { label: 'AC 10/10', isBug: false, cls: 'bg-emerald-500 text-navy-950' }
  ];

  let score = 0;
  let timeLeft = 15;
  let running = false;
  let timerId = null;
  let spawnId = null;

  function open() {
    const modal = document.getElementById('minigame-modal');
    if (!modal) return;
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    resetUI();
  }

  function close() {
    stopTimers();
    running = false;
    const modal = document.getElementById('minigame-modal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }

  function stopTimers() {
    clearInterval(timerId);
    clearInterval(spawnId);
  }

  function resetUI() {
    stopTimers();
    running = false;
    score = 0;
    timeLeft = 15;
    document.getElementById('mg-score').textContent = '0';
    document.getElementById('mg-time').textContent = '15s';
    document.getElementById('mg-result').classList.add('hidden');
    document.getElementById('mg-start-btn').classList.remove('hidden');
    document.getElementById('mg-arena').innerHTML =
      '<div class="h-full flex items-center justify-center text-xs text-theme-sub text-center px-4">Bấm diệt các bug đỏ/vàng (+10đ). Né màu xanh AC (-10đ)!</div>';
  }

  function start() {
    resetUI();
    running = true;
    document.getElementById('mg-start-btn').classList.add('hidden');
    document.getElementById('mg-arena').innerHTML = '';

    spawnBug();
    spawnId = setInterval(spawnBug, 620);
    timerId = setInterval(() => {
      timeLeft -= 1;
      document.getElementById('mg-time').textContent = `${timeLeft}s`;
      if (timeLeft <= 0) {
        finish();
      }
    }, 1000);
  }

  function spawnBug() {
    if (!running) return;
    const arena = document.getElementById('mg-arena');
    if (!arena) return;

    const item = BUGS[Math.floor(Math.random() * BUGS.length)];
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `absolute px-2.5 py-1.5 rounded-lg text-xs font-bold shadow-lg cursor-pointer transition-transform active:scale-90 ${item.cls}`;
    btn.textContent = item.label;
    btn.style.left = `${8 + Math.random() * 68}%`;
    btn.style.top = `${10 + Math.random() * 72}%`;

    btn.onclick = () => {
      if (!running) return;
      score = Math.max(0, score + (item.isBug ? 10 : -10));
      document.getElementById('mg-score').textContent = String(score);
      if (window.BaobabApp.Audio) {
        window.BaobabApp.Audio.playChime(item.isBug ? 783.99 : 260);
      }
      btn.remove();
    };

    arena.appendChild(btn);
    setTimeout(() => {
      if (btn.parentNode) btn.remove();
    }, 1550);
  }

  function getRankTitle(pts) {
    if (pts >= 120) return 'Đệ Tử Chân Truyền Chú Ba Duy';
    if (pts >= 80) return 'Thánh Fix Bug Upcoder';
    if (pts >= 40) return 'Chiến Thần long long';
    return 'Nạn Nhân Compile Error (Cần lạy thêm!)';
  }

  function finish() {
    stopTimers();
    running = false;
    document.getElementById('mg-arena').innerHTML = '';
    const title = getRankTitle(score);
    document.getElementById('mg-rank-title').textContent = `${score} điểm · ${title}`;
    document.getElementById('mg-result').classList.remove('hidden');
    document.getElementById('mg-start-btn').classList.remove('hidden');
    document.getElementById('mg-start-btn').textContent = 'Chơi lại';
  }

  function bragScore() {
    const title = getRankTitle(score);
    if (window.BaobabApp.App && window.BaobabApp.App.sendDanmaku) {
      window.BaobabApp.App.sendDanmaku(`Diệt bug được ${score}đ (${title})!`);
    }
    close();
  }

  return { open, close, start, bragScore };
})();
