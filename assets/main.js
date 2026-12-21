/* ===========================================================
   main.js — 主页入口（ES module）
   组合 data / render / search / theme 模块
   =========================================================== */

import { loadProjects } from './data.js';
import { renderList, renderChips, updateStats } from './render.js';
import { bindSearch } from './search.js';
import { initTheme } from './theme.js';
import { initProgressBar, bindSpotlight, observeEntrance, countUp } from './fx.js';

const el = {
  list: document.getElementById('list'),
  chips: document.getElementById('chips'),
  search: document.getElementById('search'),
  empty: document.getElementById('empty'),
  statProjects: document.getElementById('statProjects'),
  statGroups: document.getElementById('statGroups'),
  statGames: document.getElementById('statGames'),
  themeBtn: document.getElementById('themeBtn'),
  progress: document.getElementById('progress')
};

const filter = { keyword: '', group: 'all' };
let groups = [];

function render() {
  renderList(el.list, el.empty, groups, filter);
  observeEntrance(el.list);
}

function boot(data) {
  groups = data;
  renderChips(el.chips, groups, filter.group);
  const counts = updateStats(el.statProjects, el.statGroups, el.statGames, groups);
  countUp(el.statProjects, counts.projects);
  countUp(el.statGroups, counts.groups);
  countUp(el.statGames, counts.games);
  render();
}

initTheme(el.themeBtn);
initProgressBar(el.progress);
bindSpotlight(el.list);
bindSearch({ searchEl: el.search, chipsEl: el.chips, filter, onChange: render });

loadProjects()
  .then(boot)
  .catch(err => {
    console.error(err);
    el.list.innerHTML = `<section class="group"><div class="group-head"><h2>README 加载失败</h2></div>
      <p class="card-desc">请通过本地服务器或 GitHub Pages 访问（file:// 双击无法读取 README.md）。</p></section>`;
    el.empty.hidden = true;
  });
