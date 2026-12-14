/* ===========================================================
   theme.js — 深浅色主题切换，localStorage 记忆
   =========================================================== */

const STORAGE_KEY = 'home-theme';

/**
 * 应用主题并更新按钮文案。
 * @param {'dark'|'light'} mode
 * @param {HTMLButtonElement} btn
 */
export function applyTheme(mode, btn) {
  document.documentElement.dataset.theme = mode;
  btn.textContent = mode === 'light' ? '☀' : '☾';
  try { localStorage.setItem(STORAGE_KEY, mode); } catch {}
}

/**
 * 初始化主题（优先读取本地记忆，默认深色），并绑定切换按钮。
 * @param {HTMLButtonElement} btn
 */
export function initTheme(btn) {
  let saved = null;
  try { saved = localStorage.getItem(STORAGE_KEY); } catch {}
  applyTheme(saved === 'light' ? 'light' : 'dark', btn);

  btn.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    applyTheme(next, btn);
  });
}
