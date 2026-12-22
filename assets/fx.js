/* ===========================================================
   fx.js — 页面动效与交互反馈（ES module）
   滚动进度条 / 卡片鼠标聚光
   =========================================================== */

/**
 * 顶部阅读进度条，随页面滚动更新宽度。
 * @param {HTMLElement} bar
 */
export function initProgressBar(bar) {
  if (!bar) return;
  const onScroll = () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    bar.style.width = (max > 0 ? (doc.scrollTop / max) * 100 : 0) + '%';
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/**
 * 事件委托：鼠标在卡片内移动时，把光标坐标写入 CSS 变量，供聚光渐变使用。
 * @param {HTMLElement} root 卡片列表容器
 */
export function bindSpotlight(root) {
  if (!root) return;
  root.addEventListener('pointermove', e => {
    const card = e.target.closest('.card');
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    card.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });
}

/**
 * 入场展示：当前策略为直接全部显示，不做滚动到视口再淡入的交错动画。
 * 保留空函数以兼容 main.js 的调用；如需恢复入场动画，在此接回 IntersectionObserver 即可。
 * @param {HTMLElement} root
 */
export function observeEntrance(root) {
  if (!root) return;
  root.querySelectorAll('.card, .group-head').forEach(el => el.classList.add('in'));
}
