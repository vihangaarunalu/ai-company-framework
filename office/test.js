// npm test: checks the text files and the office server. No extra software needed.
const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const { readCompany, frontMatter } = require('./company.js');
const server = require('./server.js');
const root = path.join(__dirname, '..');

const get = (port, url, headers = {}, method = 'GET') => new Promise((ok, no) => {
  http.request({ port, host: '127.0.0.1', path: url, headers, method }, r => { let b = ''; r.on('data', d => { b += d; }); r.on('end', () => ok({ code: r.statusCode, body: b })); }).on('error', no).end();
});

(async () => {
  const c = readCompany(root);
  assert(c.teams.length, 'there is at least one team');
  for (const t of c.teams) assert(t.job && t.body, `${t.file} needs a description and instructions`);
  for (const s of c.skills) assert(s.job, `${s.file} needs a description`);
  console.log(`ok  ${c.teams.length} teams and ${c.skills.length} commands can be read`);

  assert.deepStrictEqual(frontMatter('---\nname: a\ndescription: "B: c"\n---\nDo it.'), { data: { name: 'a', description: 'B: c' }, body: 'Do it.' });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'office-'));
  try {
    assert.deepStrictEqual(readCompany(dir), { name: '', teams: [], skills: [], projects: [], decisions: [], files: [] });
    for (const d of ['.claude/agents', 'projects/_template', 'projects/shop', 'projects/empty', 'company']) fs.mkdirSync(path.join(dir, d), { recursive: true });
    fs.writeFileSync(path.join(dir, '.claude/agents/new-team.md'), '---\r\nname: new-team\r\ndescription: Does new things.\r\n---\r\nWork.');
    fs.writeFileSync(path.join(dir, 'projects/shop/plan.md'), '# Plan: Shop\n\n**Status:** Approved\n');
    fs.writeFileSync(path.join(dir, 'company/profile.md'), '- **Name:**\n- **What we do:** x\n');
    fs.writeFileSync(path.join(dir, 'company/decisions.md'), '| Date | Decision | Reason |\n|---|---|---|\n| 2026-01-02 | Go | Cheap |\n');
    const d = readCompany(dir);
    assert.strictEqual(d.name, '');
    assert.strictEqual(d.teams[0].title, 'New Team');
    assert.deepStrictEqual(d.projects.map(p => [p.title, p.status]).sort(), [['Empty', 'No plan yet'], ['Shop', 'Approved']]);
    assert.deepStrictEqual(d.decisions, [{ date: '2026-01-02', what: 'Go', why: 'Cheap' }]);
  } finally { fs.rmSync(dir, { recursive: true }); }
  console.log('ok  a new team, a project and a decision are found');

  const { setup } = require('../setup.js');
  const own = fs.mkdtempSync(path.join(os.tmpdir(), 'setup-'));
  try {
    fs.mkdirSync(path.join(own, '.claude/agents'), { recursive: true }); fs.mkdirSync(path.join(own, 'company'));
    fs.writeFileSync(path.join(own, 'CLAUDE.md'), '# Mine\n');
    fs.writeFileSync(path.join(own, '.claude/agents/design.md'), 'my own design team');
    fs.writeFileSync(path.join(own, '.claude/settings.json'), '{"model":"x","permissions":{"ask":["Bash(rm:*)"],"allow":["Read"]}}');
    const r = setup(own), text = f => fs.readFileSync(path.join(own, f), 'utf8');
    assert.deepStrictEqual(r.skipped, ['.claude/agents/design.md']);
    assert.strictEqual(text('.claude/agents/design.md'), 'my own design team');
    assert(text('CLAUDE.md').startsWith('# Mine\n') && text('CLAUDE.md').includes('The maker never approves'));
    const s = JSON.parse(text('.claude/settings.json'));
    assert(s.model === 'x' && s.permissions.allow[0] === 'Read' && s.permissions.ask.includes('Bash(rm:*)') && s.permissions.ask.includes('Bash(git push:*)'));
    assert(readCompany(own).teams.length === c.teams.length && fs.existsSync(path.join(own, 'office/vendor/three.module.min.js')));
    const once = text('CLAUDE.md'); assert.deepStrictEqual(setup(own).added, []); assert.strictEqual(text('CLAUDE.md'), once);
    fs.writeFileSync(path.join(own, '.claude/settings.json'), 'not json'); setup(own); assert.strictEqual(text('.claude/settings.json'), 'not json');
  } finally { fs.rmSync(own, { recursive: true }); }
  console.log('ok  setup adds the company to a project and replaces nothing');

  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const { port } = server.address();
  try {
    assert.strictEqual((await get(port, '/')).code, 200);
    for (const u of ['/office.js', '/computer.js', '/style.css', '/demo.json', '/vendor/three.module.min.js']) assert.strictEqual((await get(port, u)).code, 200, u);
    assert.strictEqual(JSON.parse((await get(port, '/company.json')).body).teams.length, c.teams.length);
    for (const u of ['/../package.json', '/%2e%2e/package.json', '/server.js', '/constructor', '/.env']) assert.strictEqual((await get(port, u)).code, 404, u);
    assert.strictEqual((await get(port, '/company.json', { host: 'evil.example' })).code, 403);
    assert.strictEqual((await get(port, '/', {}, 'POST')).code, 405);
  } finally { server.close(); }
  console.log('ok  the office opens, and shows only its own files to this computer');
  console.log('All tests passed');
})().catch(e => { console.error('FAILED ', e.message); process.exit(1); });
