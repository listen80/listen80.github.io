/* ===========================================================
   fx.js — 页面动效与交互反馈（ES module）
   滚动进度条 / 卡片鼠标聚光 / 入场交错动画 / 数字滚动
   =========================================================== */

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
 * 入场交错：元素进入视口后加 .in 淡入上移；同屏卡片按索引错峰。
 * 无障碍：系统开启减弱动效时直接全部显示。
 * @param {HTMLElement} root
 */
export function observeEntrance(root) {
  if (!root) return;
  const items = root.querySelectorAll('.card, .group-head');

  if (reduceMotion) {
    items.forEach(el => el.classList.add('in'));
    return;
  }

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      io.unobserve(entry.target);
      // 入场结束后清掉错峰延迟，避免影响 hover 过渡
      window.setTimeout(() => { entry.target.style.transitionDelay = '0ms'; }, 700);
    });
  }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });

  items.forEach((el, i) => {
    el.style.transitionDelay = Math.min(i % 12, 6) * 40 + 'ms';
    io.observe(el);
  });
}

/**
 * 数字从 0 滚动到目标值（缓出）。
 * @param {HTMLElement} el
 * @param {number} target
 */
export function countUp(el, target) {
  const end = Number(target) || 0;
  if (!el) return;
  if (reduceMotion) { el.textContent = end; return; }

  const duration = 720;
  const start = performance.now();
  const tick = now => {
    const p = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(end * eased);
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
