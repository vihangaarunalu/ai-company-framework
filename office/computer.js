// The computer on every desk. Each program is one function in APPS: add yours there.
// Everything on the screen comes from the company's files. It cannot change them.
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const key = (text, run, cls = 'key') => { const b = el('button', cls, text); b.type = 'button'; b.onclick = run; return b; };
const DRAW = {
  team: 'M12 4a4 4 0 1 0 .1 0M4 21c0-5 3-8 8-8s8 3 8 8z',
  projects: 'M3 6h7l2 3h9v11H3z',
  files: 'M5 3h10l4 4v14H5zM15 3v4h4M8 12h8M8 16h8',
  commands: 'M3 5h18v14H3zM7 9l3 3-3 3M12 15h5',
  colleagues: 'M8 5a3 3 0 1 0 .1 0M2 19c0-4 2-6 6-6s6 2 6 6zM17 7a2.5 2.5 0 1 0 .1 0M16 13c4 0 6 2 6 5h-6',
};
function icon(id) {
  const ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'), p = document.createElementNS(ns, 'path');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', DRAW[id]); s.append(p); return s;
}

let root, desktop, bar, clock, company, team, windows = {}, top = 1;

// name: [title, function that fills the window]
const APPS = {
  team: ['This team', box => {
    const ask = `Ask the ${team.id} team to `, b = key('Copy request', async () => {
      try { await navigator.clipboard.writeText(ask); b.textContent = 'Copied. Paste it in Claude Code'; } catch { b.textContent = 'Could not copy'; }
    });
    box.append(el('h3', '', team.title), el('p', '', team.job), el('p', '', `Model: ${team.model}`), el('pre', '', ask + '…'), b, el('h3', '', 'Its instructions'), el('pre', '', team.body), el('p', '', `File: ${team.file}`));
  }],
  projects: ['Projects', box => {
    if (!company.projects.length) box.append(el('p', '', 'No projects yet. In Claude Code, type /idea and one sentence about what you want to make.'));
    for (const p of company.projects) box.append(el('h3', '', p.title), el('p', '', p.status), ...(p.plan ? [key('Read the plan', () => read(`${p.title}: plan`, p.plan))] : []));
  }],
  files: ['Files', box => {
    const all = [...company.files, ...company.projects.filter(p => p.plan).map(p => ({ file: `projects/${p.id}/plan.md`, text: p.plan })), ...company.skills.map(s => ({ file: s.file, text: s.body }))];
    for (const f of all) { const b = key('', () => read(f.file, f.text), 'file'); b.append(icon('files'), el('span', '', f.file)); box.append(b); }
  }],
  commands: ['Commands', box => {
    box.append(el('p', '', 'Type these in Claude Code. This computer only shows what is in the files.'));
    for (const s of company.skills) box.append(el('h3', '', '/' + s.id), el('p', '', s.job), key('How it works', () => read('/' + s.id, s.body)));
  }],
  colleagues: ['Colleagues', box => {
    for (const t of company.teams) box.append(el('h3', '', t.title), el('p', '', t.job), key('Open its computer', () => openComputer(root, company, t)));
  }],
};

const read = (title, text) => show('reader', title, box => box.append(el('pre', '', text)));
const launch = id => show(id, ...APPS[id]);

function show(id, title, fill) {
  let w = windows[id];
  if (!w) {
    w = windows[id] = el('section', 'window');
    const n = Object.keys(windows).length, head = el('header'), x = key('×', () => { w.remove(); delete windows[id]; taskbar(); desktop.querySelector('button')?.focus(); }, '');
    w.name = el('h2'); w.inside = el('div', 'inside'); w.inside.tabIndex = 0; x.setAttribute('aria-label', 'Close window');
    head.append(w.name, x); w.append(head, w.inside); desktop.append(w);
    w.style.left = 108 + (n - 1) * 44 + 'px'; w.style.top = 12 + (n - 1) * 30 + 'px'; w.style.setProperty('--y', 24 + (n - 1) * 30 + 'px');
    drag(w, head); w.addEventListener('pointerdown', () => front(id));
  }
  w.name.textContent = title; w.setAttribute('aria-label', title);
  w.inside.replaceChildren(); fill(w.inside); w.inside.scrollTop = 0;
  front(id); w.inside.focus({ preventScroll: true });
}
function front(id) {
  for (const k in windows) windows[k].classList.toggle('front', k === id);
  windows[id].style.zIndex = ++top; taskbar();
}
function drag(w, head) {
  head.onpointerdown = e => {
    if (e.target.closest('button')) return;
    const dx = w.offsetLeft - e.clientX, dy = w.offsetTop - e.clientY; head.setPointerCapture(e.pointerId);
    head.onpointermove = m => {
      w.style.left = Math.max(90 - w.offsetWidth, Math.min(desktop.clientWidth - 90, dx + m.clientX)) + 'px';
      w.style.top = Math.max(0, Math.min(desktop.clientHeight - 40, dy + m.clientY)) + 'px';
    };
  };
  head.onpointerup = head.onpointercancel = () => { head.onpointermove = null; };
}
const now = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
function taskbar() {
  clock = el('time', '', now());
  bar.replaceChildren(key('Leave computer', () => root.close(), 'out'), ...Object.keys(windows).map(id => {
    const b = key(windows[id].name.textContent, () => front(id), ''); b.setAttribute('aria-pressed', windows[id].classList.contains('front')); return b;
  }), clock);
}
setInterval(() => { if (clock) clock.textContent = now(); }, 5000);

export function openComputer(dialog, data, who) {
  root = dialog; company = data; team = who; windows = {};
  desktop = el('div', 'desktop'); bar = el('nav', 'taskbar'); bar.setAttribute('aria-label', 'Taskbar');
  const icons = el('div', 'icons');
  for (const id in APPS) { const b = key('', () => launch(id), ''); b.append(icon(id), el('span', '', APPS[id][0])); icons.append(b); }
  desktop.append(icons); root.replaceChildren(desktop, bar); root.setAttribute('aria-label', `${who.title} computer`);
  if (!root.open) root.showModal();
  launch('team');
}
