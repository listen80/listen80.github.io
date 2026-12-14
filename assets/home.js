/* ===========================================================
   listen80.github.io — 主页逻辑
   数据来源：仓库根目录的 README.md（改 README 就等于改主页）
   结构约定：
     ## 分类名
     - [项目名](链接) <!-- 任意备注，会被忽略 -->
       **标签**：一句话说明
   =========================================================== */

const ICONS = {
  轮子: '🧩',
  辅助: '🛠️',
  小游戏: '🎮',
  小工具: '🔧',
  demo: '🧪',
  node: '🖥️'
};

/* README 读取失败时的兜底快照（例如用 file:// 直接打开） */
const FALLBACK = [
  {
    title: '小游戏',
    items: [
      { name: '我的世界', url: './minecraft/', label: '体素沙盒', desc: 'Three.js 手写的网页版方块世界，可挖方块、放方块、自由探索。' },
      { name: '中国象棋', url: 'https://listen80.github.io/small-games/examples/chinese_chess/', label: '棋类对战', desc: '采用 Worker 技术的中国象棋，还原传统玩法。' },
      { name: '五子棋', url: 'https://listen80.github.io/small-games/examples/gomoku/', label: '策略对弈', desc: '简单有趣的五子棋，考验布局能力。' },
      { name: '扫雷', url: 'https://listen80.github.io/small-games/examples/mine_sweeping/', label: '解谜', desc: '经典扫雷，依据提示排除地雷。' }
    ]
  }
];

/* ---------------- 解析 README ---------------- */
function parseReadme(md) {
  const groups = [];
  let group = null;
  let item = null;

  const lines = md.split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.replace(/<!--[\s\S]*?-->/g, '').trim();
    if (!line) continue;

    const heading = line.match(/^##\s+(.+?)\s*$/);
    if (heading) {
      group = { title: heading[1].replace(/^#+\s*/, ''), items: [] };
      groups.push(group);
      item = null;
      continue;
    }

    const link = line.match(/^[-*]\s*\[([^\]]+)\]\(([^)\s]+)\)/);
    if (link && group) {
      item = { name: link[1].trim(), url: link[2].trim(), label: '', desc: '' };
      group.items.push(item);
      continue;
    }

    if (item && !item.desc) {
      const bold = line.match(/^\*\*(.+?)\*\*[：:]\s*(.*)$/);
      if (bold) {
        item.label = bold[1].trim();
        item.desc = bold[2].trim();
      } else if (!line.startsWith('#')) {
        item.desc = line.replace(/^\*\*|\*\*$/g, '').trim();
      }
    }
  }

  return groups.filter(g => g.items.length > 0);
}

/* ---------------- 渲染 ---------------- */
const state = { groups: [], keyword: '', group: 'all' };

const el = {
  list: document.getElementById('list'),
  chips: document.getElementById('chips'),
  search: document.getElementById('search'),
  empty: document.getElementById('empty'),
  statProjects: document.getElementById('statProjects'),
  statGroups: document.getElementById('statGroups'),
  statGames: document.getElementById('statGames'),
  themeBtn: document.getElementById('themeBtn')
};

function iconFor(title) {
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

function hostOf(url) {
  try {
    if (url.startsWith('http')) return new URL(url).host.replace('listen80.github.io', '本站');
    return '本站';
  } catch {
    return '本站';
  }
}

function render() {
  const kw = state.keyword.trim().toLowerCase();
  let shown = 0;
  const html = [];

  for (const group of state.groups) {
    if (state.group !== 'all' && state.group !== group.title) continue;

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

  el.list.innerHTML = html.join('');
  el.empty.hidden = shown > 0;
}

function renderChips() {
  const all = `<button class="chip" type="button" data-group="all" aria-pressed="true">全部</button>`;
  const rest = state.groups.map(g =>
    `<button class="chip" type="button" data-group="${escapeAttr(g.title)}" aria-pressed="false">${escapeHtml(g.title)}</button>`
  ).join('');
  el.chips.innerHTML = all + rest;
}

function updateStats() {
  const projects = state.groups.reduce((n, g) => n + g.items.length, 0);
  const games = state.groups.find(g => g.title.includes('游戏'));
  el.statProjects.textContent = projects;
  el.statGroups.textContent = state.groups.length;
  el.statGames.textContent = games ? games.items.length : '0';
}

/* ---------------- 交互 ---------------- */
el.search.addEventListener('input', () => {
  state.keyword = el.search.value;
  render();
});

el.chips.addEventListener('click', e => {
  const btn = e.target.closest('.chip');
  if (!btn) return;
  state.group = btn.dataset.group;
  [...el.chips.children].forEach(c => c.setAttribute('aria-pressed', String(c === btn)));
  render();
});

document.addEventListener('keydown', e => {
  if (e.key === '/' && document.activeElement !== el.search) {
    e.preventDefault();
    el.search.focus();
  }
  if (e.key === 'Escape' && document.activeElement === el.search) {
    el.search.value = '';
    state.keyword = '';
    render();
    el.search.blur();
  }
});

/* 主题 */
function applyTheme(mode) {
  document.documentElement.dataset.theme = mode;
  el.themeBtn.textContent = mode === 'light' ? '☀' : '☾';
  try { localStorage.setItem('home-theme', mode); } catch {}
}

el.themeBtn.addEventListener('click', () => {
  applyTheme(document.documentElement.dataset.theme === 'light' ? 'dark' : 'light');
});

(function initTheme() {
  let saved = null;
  try { saved = localStorage.getItem('home-theme'); } catch {}
  applyTheme(saved || 'dark');
})();

/* ---------------- 工具 ---------------- */
function escapeHtml(str = '') {
  return String(str).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function escapeAttr(str = '') {
  return escapeHtml(str).replace(/\n/g, ' ');
}

/* ---------------- 启动 ---------------- */
function boot(groups) {
  state.groups = groups;
  renderChips();
  updateStats();
  render();
}

fetch('./README.md', { cache: 'no-store' })
  .then(res => {
    if (!res.ok) throw new Error('README 读取失败: ' + res.status);
    return res.text();
  })
  .then(md => {
    const groups = parseReadme(md);
    boot(groups.length ? groups : FALLBACK);
  })
  .catch(() => boot(FALLBACK));
