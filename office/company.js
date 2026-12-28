// Reads the company from its own text files. It never writes anything.
const fs = require('fs');
const path = require('path');

const read = file => { try { return fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n'); } catch { return ''; } };
const list = dir => { try { return fs.readdirSync(dir, { withFileTypes: true }); } catch { return []; } };

// The block between the two --- lines of an agent or skill file.
function frontMatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: text.trim() };
  const data = {};
  for (const line of m[1].split('\n')) {
    const p = line.match(/^([\w-]+):\s*(.*)$/);
    if (!p) continue;
    let v = p[2].trim();
    if (/^".*"$/.test(v)) { try { v = JSON.parse(v); } catch { v = v.slice(1, -1); } }
    else if (/^'.*'$/.test(v)) v = v.slice(1, -1).replace(/''/g, "'");
    data[p[1]] = v;
  }
  return { data, body: m[2].trim() };
}

const title = id => id.split('-').map((w, i) => (i && w === 'and' ? w : w[0].toUpperCase() + w.slice(1))).join(' ');

function readCompany(root) {
  const teams = list(path.join(root, '.claude/agents'))
    .filter(f => f.isFile() && f.name.endsWith('.md'))
    .map(f => {
      const { data, body } = frontMatter(read(path.join(root, '.claude/agents', f.name)));
      const id = data.name || f.name.slice(0, -3);
      // "Quality and Security team. Use to..." gives the nicer name.
      const named = (data.description || '').match(/^([A-Z][\w ,&-]{1,38}?) team\b/);
      return { id, title: named ? named[1] : title(id), job: data.description || '', model: data.model || 'same as the main chat', file: `.claude/agents/${f.name}`, body };
    })
    .sort((a, b) => a.id.localeCompare(b.id));

  const skills = list(path.join(root, '.claude/skills'))
    .filter(f => f.isDirectory())
    .map(f => {
      const file = `.claude/skills/${f.name}/SKILL.md`;
      const { data, body } = frontMatter(read(path.join(root, file)));
      return { id: data.name || f.name, job: data.description || '', file, body };
    })
    .filter(s => s.body)
    .sort((a, b) => a.id.localeCompare(b.id));

  const projects = list(path.join(root, 'projects'))
    .filter(f => f.isDirectory() && !f.name.startsWith('_') && !f.name.startsWith('.'))
    .map(f => {
      const plan = read(path.join(root, 'projects', f.name, 'plan.md'));
      const heading = (plan.match(/^# (?:Plan:\s*)?(.+)$/m) || [])[1];
      return {
        id: f.name,
        title: heading || title(f.name),
        status: ((plan.match(/\*\*Status:\*\*\s*(.+)/) || [])[1] || (plan ? 'No status written' : 'No plan yet')).trim(),
        plan,
      };
    });

  const decisions = read(path.join(root, 'company/decisions.md')).split('\n')
    .filter(l => /^\|\s*\d{4}-\d{2}-\d{2}/.test(l))
    .map(l => { const [date, what, why] = l.split('|').slice(1).map(s => s.trim()); return { date, what: what || '', why: why || '' }; });

  const name = (read(path.join(root, 'company/profile.md')).match(/\*\*Name:\*\*[ \t]*(\S.*)/) || [])[1];
  const files = ['CLAUDE.md', 'company/profile.md', 'company/decisions.md']
    .map(file => ({ file, text: read(path.join(root, file)) })).filter(f => f.text);
  return { name: (name || '').trim(), teams, skills, projects, decisions, files };
}

module.exports = { readCompany, frontMatter };
