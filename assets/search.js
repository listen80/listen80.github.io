/* ===========================================================
   search.js — 搜索框与分类 chips 的交互绑定
   =========================================================== */

/**
 * 绑定搜索框输入与分类 chips 点击，状态变化时回调 render。
 * @param {object} refs
 * @param {HTMLElement} refs.searchEl
 * @param {HTMLElement} refs.chipsEl
 * @param {{keyword:string, group:string}} filter 共享状态
 * @param {() => void} onChange 重新渲染回调
 */
export function bindSearch({ searchEl, chipsEl, filter, onChange }) {
  searchEl.addEventListener('input', () => {
    filter.keyword = searchEl.value;
    onChange();
  });

  chipsEl.addEventListener('click', e => {
    const btn = e.target.closest('.chip');
    if (!btn) return;
    filter.group = btn.dataset.group;
    [...chipsEl.children].forEach(c =>
      c.setAttribute('aria-pressed', String(c === btn))
    );
    onChange();
  });

  document.addEventListener('keydown', e => {
    if (e.key === '/' && document.activeElement !== searchEl) {
      e.preventDefault();
      searchEl.focus();
    }
    if (e.key === 'Escape' && document.activeElement === searchEl) {
      searchEl.value = '';
      filter.keyword = '';
      onChange();
      searchEl.blur();
    }
  });
}
