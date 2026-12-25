/**
 * Live Class Chat Box (Zalo-dark bubble style, name required to unlock, SSE real-time).
 */
window.BaobabApp = window.BaobabApp || {};

window.BaobabApp.Chat = (function () {
  const NAME_KEY = 'baobab_chat_username_v1';
  let messages = [];
  let username = '';
  let isOpen = false;
  let unread = 0;

  function toggle() {
    isOpen ? close() : open();
  }

  function open() {
    const drawer = document.getElementById('chat-drawer');
    if (!drawer) return;
    isOpen = true;
    unread = 0;
    updateUnreadBadge();
    drawer.classList.remove('hidden');
    render(true);
    setTimeout(() => {
      const target = username ? 'chat-msg-input' : 'chat-name-input';
      document.getElementById(target)?.focus();
    }, 80);
  }

  function close() {
    const drawer = document.getElementById('chat-drawer');
    if (!drawer) return;
    isOpen = false;
    drawer.classList.add('hidden');
  }

  function updateUnreadBadge() {
    const badge = document.getElementById('chat-unread-badge');
    if (!badge) return;
    if (unread > 0) {
      badge.textContent = unread > 99 ? '99+' : String(unread);
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }

  function init() {
    try {
      username = (localStorage.getItem(NAME_KEY) || '').trim();
    } catch {
      username = '';
    }
    bindEvents();
    syncNameGate();
    loadMessages();
  }

  function syncNameGate() {
    const gate = document.getElementById('chat-name-gate');
    const form = document.getElementById('chat-msg-form');
    const badge = document.getElementById('chat-user-badge');
    if (!gate || !form) return;

    if (username) {
      gate.classList.add('hidden');
      form.classList.remove('hidden');
      if (badge) {
        badge.innerHTML = `<span>Tên: <strong class="text-amber-400">${escapeHtml(username)}</strong></span> <button type="button" onclick="window.BaobabApp.Chat.changeName()" class="underline text-theme-sub hover:text-theme-main ml-1 cursor-pointer">Đổi</button>`;
      }
    } else {
      gate.classList.remove('hidden');
      form.classList.add('hidden');
      if (badge) badge.textContent = 'Nhập tên để mở khóa chat';
    }
  }

  function changeName() {
    username = '';
    try {
      localStorage.removeItem(NAME_KEY);
    } catch {}
    syncNameGate();
    const nameInput = document.getElementById('chat-name-input');
    if (nameInput) nameInput.focus();
  }

  async function loadMessages() {
    if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') return;
    try {
      const res = await fetch('/api/chat', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data)) {
        messages = data;
        render(true);
      }
    } catch {}
  }

  function receiveLiveMessage(msg) {
    if (!msg || !msg.id) return;
    if (messages.some((m) => m.id === msg.id)) return;
    messages.push(msg);
    if (messages.length > 100) messages.shift();
    if (!isOpen) {
      unread += 1;
      updateUnreadBadge();
    }
    render(true);
  }

  function render(scrollToBottom = false) {
    const box = document.getElementById('chat-messages');
    if (!box) return;

    if (messages.length === 0) {
      box.innerHTML = '<div class="h-full flex items-center justify-center text-xs text-theme-sub">Chưa có tin nhắn nào. Mở bát đi anh em!</div>';
      return;
    }

    box.innerHTML = messages
      .map((m) => {
        const isMine = username && m.name.toLowerCase() === username.toLowerCase();
        if (isMine) {
          return `
            <div class="flex flex-col items-end">
              <div class="max-w-[82%] rounded-2xl rounded-br-sm px-3 py-2 bg-[#1e3a5f] text-slate-100 text-xs sm:text-sm leading-relaxed border border-sky-400/20">
                <p class="break-words">${escapeHtml(m.text)}</p>
                <div class="text-[10px] text-slate-300/70 mt-0.5 text-right tabular-nums">${escapeHtml(m.time || '')}</div>
              </div>
            </div>`;
        }
        return `
          <div class="flex flex-col items-start">
            <div class="max-w-[82%] rounded-2xl rounded-bl-sm px-3 py-2 bg-[#1f2430] text-slate-100 text-xs sm:text-sm leading-relaxed border border-white/10">
              <div class="text-[11px] font-semibold text-amber-400 mb-0.5">${escapeHtml(m.name)}</div>
              <p class="break-words">${escapeHtml(m.text)}</p>
              <div class="text-[10px] text-slate-400 mt-0.5 tabular-nums">${escapeHtml(m.time || '')}</div>
            </div>
          </div>`;
      })
      .join('');

    if (scrollToBottom) {
      box.scrollTop = box.scrollHeight;
    }
  }

  function bindEvents() {
    const nameForm = document.getElementById('chat-name-gate');
    const nameInput = document.getElementById('chat-name-input');
    if (nameForm && nameInput) {
      nameForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = nameInput.value.trim().slice(0, 28);
        if (!val) {
          nameInput.focus();
          return;
        }
        username = val;
        try {
          localStorage.setItem(NAME_KEY, username);
        } catch {}
        nameInput.value = '';
        syncNameGate();
        render(true);
        document.getElementById('chat-msg-input')?.focus();
      });
    }

    const msgForm = document.getElementById('chat-msg-form');
    const msgInput = document.getElementById('chat-msg-input');
    if (msgForm && msgInput) {
      msgForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!username) {
          syncNameGate();
          return;
        }
        const text = msgInput.value.trim().slice(0, 240);
        if (!text) return;
        msgInput.value = '';

        try {
          const res = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: username, text })
          });
          if (res.ok) {
            const saved = await res.json();
            receiveLiveMessage(saved);
          }
        } catch {}
      });
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  return { init, toggle, open, close, changeName, receiveLiveMessage };
})();
