#!/usr/bin/env node
// Adds the AI company to a project:  node setup.js path/to/project
// It never replaces a file. It only adds lines to CLAUDE.md and .claude/settings.json.
const fs = require('fs');
const os = require('os');
const path = require('path');

const KIT = __dirname;
const COPY = ['.claude/agents', '.claude/skills', '.claude/launch.json', 'company', 'projects/_template', 'office'];
const LEAVE = new Set(['office/test.js']);
const MARK = '<!-- ai-company-framework -->';

function walk(rel) {
  const full = path.join(KIT, rel);
  if (!fs.statSync(full).isDirectory()) return [rel];
  return fs.readdirSync(full).sort().flatMap(n => walk(`${rel}/${n}`));
}

function setup(target) {
  const added = [], skipped = [];
  const isFile = f => { try { return fs.statSync(path.join(target, f)).isFile(); } catch { return false; } };
  for (const f of COPY.flatMap(walk).filter(f => !LEAVE.has(f))) {
    const to = path.join(target, f);
    try {
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.copyFileSync(path.join(KIT, f), to, fs.constants.COPYFILE_EXCL);
      added.push(f);
    } catch (e) {
      if (!['EEXIST', 'ENOTDIR'].includes(e.code)) throw e;
      if (!isFile(f) || !fs.readFileSync(to).equals(fs.readFileSync(path.join(KIT, f)))) skipped.push(f);
    }
  }

  const rules = `${MARK}\n${fs.readFileSync(path.join(KIT, 'CLAUDE.md'), 'utf8').trim()}\n`;
  const claude = path.join(target, 'CLAUDE.md');
  const old = fs.existsSync(claude) ? fs.readFileSync(claude, 'utf8') : '';
  if (!old.includes(MARK)) {
    fs.writeFileSync(claude, old.trim() ? `${old.trimEnd()}\n\n${rules}` : rules);
    added.push(old.trim() ? 'CLAUDE.md (rules added at the end)' : 'CLAUDE.md');
  }

  // Commands that Claude Code must ask about first. Existing settings stay.
  const file = path.join(target, '.claude/settings.json');
  const ours = JSON.parse(fs.readFileSync(path.join(KIT, '.claude/settings.json'), 'utf8')).permissions;
  try {
    const s = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
    const before = JSON.stringify(s);
    s.permissions ??= {};
    for (const k of ['ask', 'deny']) s.permissions[k] = [...new Set([...(s.permissions[k] || []), ...ours[k]])];
    if (JSON.stringify(s) !== before) { fs.writeFileSync(file, JSON.stringify(s, null, 2) + '\n'); added.push('.claude/settings.json (asks before push, publish and deploy)'); }
  } catch { skipped.push('.claude/settings.json (could not be read, so it was left alone)'); }
  return { added, skipped };
}

if (require.main === module) {
  const target = path.resolve(process.argv[2] || '.');
  const stop = m => { console.error(m); process.exit(1); };
  if (!fs.existsSync(target) || !fs.statSync(target).isDirectory()) stop(`There is no folder ${target}. Make it first.`);
  const real = fs.realpathSync(target);
  if (real === fs.realpathSync(KIT)) stop('This is the kit itself. Give the folder of your own project.');
  if (real === fs.realpathSync(os.homedir()) || real === path.parse(real).root) stop('Choose a project folder, not your home folder or the whole disk.');
  const { added, skipped } = setup(target);
  console.log(added.length ? `Added to ${target}:\n  ${added.join('\n  ')}` : 'Everything was already there.');
  if (skipped.length) console.log(`\nNot replaced, because you have your own:\n  ${skipped.join('\n  ')}`);
  console.log('\nNext: open Claude Code in that folder and type /idea with one sentence.\nSee the 3D office with: node office/server.js');
}
module.exports = { setup, COPY };
