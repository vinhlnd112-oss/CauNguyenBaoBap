/**
 * Backend REST API client (/api/wishes) with localStorage fallback for offline file:// usage.
 */
window.BaobabApp = window.BaobabApp || {};

window.BaobabApp.Api = (function () {
  const { STORAGE_KEY, LIKED_KEY } = window.BaobabApp.Config;
  const IS_HTTP = window.location.protocol === 'http:' || window.location.protocol === 'https:';
  const API_BASE = '/api/wishes';

  function getLikedIds() {
    try {
      const raw = localStorage.getItem(LIKED_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(parsed) ? parsed : []);
    } catch {
      return new Set();
    }
  }

  function markLikedId(id) {
    try {
      const set = getLikedIds();
      set.add(id);
      localStorage.setItem(LIKED_KEY, JSON.stringify([...set]));
    } catch {
      // Ignore storage errors
    }
  }

  function loadLocalFallback() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveLocalFallback(wishes) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes));
    } catch {
      // Ignore storage errors
    }
  }

  async function fetchWishes() {
    if (!IS_HTTP) {
      return { wishes: loadLocalFallback(), source: 'local' };
    }
    try {
      const res = await fetch(API_BASE, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (Array.isArray(data)) {
        saveLocalFallback(data);
        return { wishes: data, source: 'server' };
      }
      return { wishes: loadLocalFallback(), source: 'local-error' };
    } catch (err) {
      console.error('Fetch wishes error:', err);
      return { wishes: loadLocalFallback(), source: 'local-error' };
    }
  }

  async function submitWish(newWish, currentWishes) {
    if (!IS_HTTP) {
      saveLocalFallback([newWish, ...currentWishes]);
      return { ok: true, wish: newWish, source: 'local' };
    }
    try {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newWish)
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const savedWish = await res.json();
      saveLocalFallback([savedWish, ...currentWishes]);
      return { ok: true, wish: savedWish, source: 'server' };
    } catch (err) {
      console.error('Submit wish error:', err);
      return { ok: false, source: 'server' };
    }
  }

  async function sendLike(id, currentWishes) {
    markLikedId(id);
    if (!IS_HTTP) {
      saveLocalFallback(currentWishes);
      return;
    }
    try {
      await fetch(`${API_BASE}/${encodeURIComponent(id)}/like`, {
        method: 'POST'
      });
      saveLocalFallback(currentWishes);
    } catch (err) {
      console.error('Like wish error:', err);
    }
  }

  return {
    fetchWishes,
    submitWish,
    sendLike,
    getLikedIds
  };
})();
