/* ===========================================================
   data.js — 项目数据获取与 README 解析
   数据来源：仓库根目录 README.md（改 README 就等于改主页）
   结构约定：
     ## 分类名
     - [项目名](链接) <!-- 任意备注，会被忽略 -->
       **标签**：一句话说明
   =========================================================== */

/**
 * 解析 README Markdown 文本为分组项目列表。
 * @param {string} md
 * @returns {Array<{title:string, items:Array<{name:string,url:string,label:string,desc:string}>}>}
 */
export function parseReadme(md) {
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

/**
 * 拉取并解析根目录 README.md。
 * @returns {Promise<Array>}
 */
export async function loadProjects() {
  const res = await fetch('./README.md', { cache: 'no-store' });
  if (!res.ok) throw new Error('README 读取失败: ' + res.status);
  const md = await res.text();
  return parseReadme(md);
}
