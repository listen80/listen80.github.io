/**
 * 从 README.md 生成 assets/projects-data.js
 * 用途：双击 index.html（file:// 环境）时 fetch 不可用，用这份内置快照渲染。
 * 用法：node tools/build-data.js
 */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const readmePath = path.join(root, 'README.md');
const outPath = path.join(root, 'assets', 'projects-data.js');

const md = fs.readFileSync(readmePath, 'utf8');
const groups = [];
let group = null;
let item = null;

for (const raw of md.split(/\r?\n/)) {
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

const data = groups.filter(g => g.items.length);
const banner = '/* 自动生成，请勿手工编辑：改完 README.md 后执行 node tools/build-data.js */\n';
fs.writeFileSync(outPath, banner + 'window.PROJECTS = ' + JSON.stringify(data, null, 2) + ';\n', 'utf8');

const total = data.reduce((n, g) => n + g.items.length, 0);
console.log(`已写入 ${path.relative(root, outPath)}：${data.length} 个分类，${total} 个项目`);
