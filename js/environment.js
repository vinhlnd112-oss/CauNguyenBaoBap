/**
 * Sky atmosphere, stars, fireflies, falling leaves, and theme switcher.
 */
window.BaobabApp = window.BaobabApp || {};

window.BaobabApp.Environment = (function () {
  const { THEME_KEY } = window.BaobabApp.Config;

  function buildAtmosphere() {
    const starsLayer = document.getElementById('stars-layer');
    if (starsLayer && starsLayer.children.length === 0) {
      for (let i = 0; i < 52; i++) {
        const star = document.createElement('div');
        star.className = 'star absolute rounded-full bg-white';
        const size = Math.random() * 2.2 + 0.9;
        star.style.width = `${size}px`;
        star.style.height = `${size}px`;
        star.style.top = `${Math.random() * 58}%`;
        star.style.left = `${Math.random() * 100}%`;
        star.style.setProperty('--tw-dur', `${2.2 + Math.random() * 3.8}s`);
        star.style.setProperty('--tw-delay', `${Math.random() * 3.5}s`);
        starsLayer.appendChild(star);
      }
    }

    const firefliesLayer = document.getElementById('fireflies-layer');
    if (firefliesLayer && firefliesLayer.children.length === 0) {
      for (let i = 0; i < 18; i++) {
        const f = document.createElement('div');
        f.className = 'firefly';
        f.style.left = `${8 + Math.random() * 84}%`;
        f.style.top = `${22 + Math.random() * 58}%`;
        f.style.setProperty('--dx', `${(Math.random() - 0.5) * 150}px`);
        f.style.setProperty('--dy', `${-45 - Math.random() * 105}px`);
        f.style.setProperty('--f-dur', `${7.5 + Math.random() * 7.5}s`);
        f.style.animationDelay = `${Math.random() * 6}s`;
        firefliesLayer.appendChild(f);
      }
    }
  }

  function setTheme(theme) {
    const validThemes = ['morning', 'sunset', 'night'];
    const targetTheme = validThemes.includes(theme) ? theme : 'night';
    document.body.setAttribute('data-theme', targetTheme);

    try {
      localStorage.setItem(THEME_KEY, targetTheme);
    } catch {
      // Ignore storage restrictions
    }

    const starsLayer = document.getElementById('stars-layer');
    const firefliesLayer = document.getElementById('fireflies-layer');

    if (starsLayer) {
      starsLayer.style.opacity = targetTheme === 'morning' ? '0' : targetTheme === 'sunset' ? '0.35' : '1';
    }
    if (firefliesLayer) {
      firefliesLayer.style.opacity = targetTheme === 'morning' ? '0.15' : targetTheme === 'sunset' ? '0.85' : '1';
    }

    document.querySelectorAll('[data-theme-btn]').forEach((btn) => {
      const isMatch = btn.getAttribute('data-theme-btn') === targetTheme;
      btn.setAttribute('aria-pressed', String(isMatch));
      if (isMatch) {
        btn.classList.add('bg-amber-400', 'text-navy-950', 'shadow-sm');
        btn.classList.remove('text-theme-main', 'hover:bg-white/20');
      } else {
        btn.classList.remove('bg-amber-400', 'text-navy-950', 'shadow-sm');
        btn.classList.add('text-theme-main', 'hover:bg-white/20');
      }
    });
  }

  function getSavedTheme() {
    try {
      return localStorage.getItem(THEME_KEY) || 'night';
    } catch {
      return 'night';
    }
  }

  return { buildAtmosphere, setTheme, getSavedTheme };
})();
