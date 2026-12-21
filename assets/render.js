/* ===========================================================
   render.js — 项目卡片、分类 chips、统计数字的渲染
   =========================================================== */

const ICONS = {
  轮子: '🧩',
  辅助: '🛠️',
  小游戏: '🎮',
  小工具: '🔧',
  demo: '🧪',
  node: '🖥️'
};

export function escapeHtml(str = '') {
  return String(str).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

export function escapeAttr(str = '') {
  return escapeHtml(str).replace(/\n/g, ' ');
}

function hostOf(url) {
  try {
    if (url.startsWith('http')) return new URL(url).host.replace('listen80.github.io', '本站');
    return '本站';
  } catch {
    return '本站';
  }
}

export function iconFor(title) {
  const key = Object.keys(ICONS).find(k => title.toLowerCase().includes(k.toLowerCase()));
  return key ? ICONS[key] : '📁';
}

function cardHtml(item) {
  const tag = item.label || hostOf(item.url);
  const hover = item.desc || '';
  return `
    <a class="card" href="${item.url}" target="_blank" rel="noopener" title="${escapeAttr(hover)}">
      <div class="card-top">
        <span class="card-name">${escapeHtml(item.name)}</span>
        <span class="card-arrow">↗</span>
      </div>
      <p class="card-desc">${escapeHtml(item.desc || '暂无说明')}</p>
      <span class="card-tag">${escapeHtml(tag)}</span>
    </a>`;
}

/**
 * 按关键词与选中分类渲染项目列表。
 * @param {HTMLElement} listEl
 * @param {HTMLElement} emptyEl
 * @param {Array} groups
 * @param {{keyword:string, group:string}} filter
 * @returns {number} 实际渲染的项目数
 */
export function renderList(listEl, emptyEl, groups, filter) {
  const kw = filter.keyword.trim().toLowerCase();
  let shown = 0;
  const html = [];

  for (const group of groups) {
    if (filter.group !== 'all' && filter.group !== group.title) continue;

    const items = group.items.filter(it => {
      if (!kw) return true;
      return (it.name + ' ' + it.desc + ' ' + it.label).toLowerCase().includes(kw);
    });
    if (!items.length) continue;

    shown += items.length;
    html.push(`
      <section class="group" id="g-${encodeURIComponent(group.title)}">
        <div class="group-head">
          <span class="icon">${iconFor(group.title)}</span>
          <h2>${escapeHtml(group.title)}</h2>
          <span class="count">${items.length}</span>
        </div>
        <div class="grid">${items.map(cardHtml).join('')}</div>
      </section>`);
  }

  listEl.innerHTML = html.join('');
  emptyEl.hidden = shown > 0;
  return shown;
}

/**
 * 渲染分类筛选 chips。
 * @param {HTMLElement} chipsEl
 * @param {Array} groups
 * @param {string} active 当前选中的分类
 */
export function renderChips(chipsEl, groups, active) {
  const all = `<button class="chip" type="button" data-group="all" aria-pressed="${String(active === 'all')}">全部</button>`;
  const rest = groups.map(g =>
    `<button class="chip" type="button" data-group="${escapeAttr(g.title)}" aria-pressed="${String(active === g.title)}">${escapeHtml(g.title)}</button>`
  ).join('');
  chipsEl.innerHTML = all + rest;
}

/**
 * 更新 Hero 统计数字。
 * @param {HTMLElement} projectsEl
 * @param {HTMLElement} groupsEl
 * @param {HTMLElement} gamesEl
 * @param {Array} groups
 */
export function updateStats(projectsEl, groupsEl, gamesEl, groups) {
  const projects = groups.reduce((n, g) => n + g.items.length, 0);
  const games = groups.find(g => g.title.includes('游戏'));
  const gameCount = games ? games.items.length : 0;
  projectsEl.textContent = projects;
  groupsEl.textContent = groups.length;
  gamesEl.textContent = gameCount;
  return { projects, groups: groups.length, games: gameCount };
}
