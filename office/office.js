// The office. One desk for every file in .claude/agents, so a new team file adds a new desk.
// Change the look in LOOK, the room in room(), and the people in person().
import * as T from './vendor/three.module.min.js';

const LOOK = {
  wall: '#f1ece1', floor: '#c9a27a', plank: '#b98f66', rug: '#5f8580', wood: '#a9774a', metal: '#3c4648',
  shirts: ['#0f6b62', '#b5533c', '#3f5f99', '#c08a2b', '#7a4f7f', '#50764a', '#a3485e', '#476a78'],
  skins: ['#e8b98f', '#8a5a3b', '#f0cba8', '#6d4530', '#c98f63'],
  hairs: ['#2a1d17', '#4b2e1e', '#15151a', '#7b4a24', '#8d8a86'],
};
const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const still = matchMedia('(prefers-reduced-motion: reduce)');

// ---------- company data ----------
let company;
async function load() {
  try {
    const r = await fetch('company.json');
    if (!r.ok) throw Error();
    company = await r.json();
  } catch {
    company = await (await fetch('demo.json')).json();
    $('note').textContent = 'This is an example company. Run "npm run office" in your own copy to see yours.';
    $('note').hidden = false;
  }
  $('name').textContent = company.name || 'Your company';
  document.title = `${company.name || 'Company'} office`;
}

// ---------- drawing helpers ----------
const canvas = $('scene');
const renderer = new T.WebGLRenderer({ canvas, antialias: true });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
const scene = new T.Scene();
scene.background = new T.Color('#dfe8e6');
const camera = new T.PerspectiveCamera(36, 1, .1, 200);

const paints = {};
const paint = (c, rough = .8) => paints[c + rough] ||= new T.MeshStandardMaterial({ color: c, roughness: rough });
function add(parent, geo, mat, x = 0, y = 0, z = 0) {
  const m = new T.Mesh(geo, typeof mat === 'string' ? paint(mat) : mat);
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true;
  parent.add(m); return m;
}
const box = (p, w, h, d, c, x, y, z) => add(p, new T.BoxGeometry(w, h, d), c, x, y, z);
const tube = (p, r1, r2, h, c, x, y, z) => add(p, new T.CylinderGeometry(r1, r2, h, 24), c, x, y, z);
const ball = (p, r, c, x, y, z) => add(p, new T.SphereGeometry(r, 28, 20), c, x, y, z);
// A round bar between two points: used for arms and legs.
function limb(p, a, b, r, c) {
  const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A);
  const m = add(p, new T.CapsuleGeometry(r, d.length(), 6, 14), c, ...A.clone().add(B).multiplyScalar(.5));
  m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
  return m;
}
function picture(w, h, draw) {
  const c = el('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}

// ---------- the room ----------
function room(W, D) {
  scene.add(new T.HemisphereLight('#f4f8ff', '#d8c2a6', 2.1));
  const sun = new T.DirectionalLight('#fff0d6', 2.1);
  sun.position.set(-9, 15, 10); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  const s = Math.max(W, D) * .75; Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, far: 50 });
  sun.shadow.normalBias = .03; sun.shadow.radius = 5; scene.add(sun);

  const wood = picture(1024, 1024, (g, w, h) => {
    g.fillStyle = LOOK.floor; g.fillRect(0, 0, w, h);
    for (let y = 0, r = 0; y < h; y += 64, r++) for (let x = -(r % 3) * 110; x < w; x += 330) {
      g.fillStyle = LOOK.plank; g.globalAlpha = .12 + .3 * ((x * 7 + y * 13 + 999) % 17) / 17; g.fillRect(x, y, 328, 62);
      g.globalAlpha = .35; g.fillStyle = '#7d5a3a'; g.fillRect(x, y + 62, 330, 2); g.fillRect(x + 328, y, 2, 62);
    }
    g.globalAlpha = 1;
  });
  wood.wrapS = wood.wrapT = T.RepeatWrapping; wood.repeat.set(W / 6, D / 6);
  box(scene, W, .2, D, new T.MeshStandardMaterial({ map: wood, roughness: .65 }), 0, -.1, 0);

  // Back wall with windows, left wall with the project board.
  const H = 3.6, back = -D / 2;
  const sky = picture(64, 256, (g, w, h) => { const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, '#a9d3ea'); l.addColorStop(.7, '#eaf4f3'); l.addColorStop(.71, '#93b58d'); l.addColorStop(1, '#6f9a6c'); g.fillStyle = l; g.fillRect(0, 0, w, h); });
  box(scene, W + .2, .9, .2, LOOK.wall, 0, .45, back - .1);
  box(scene, W + .2, .6, .2, LOOK.wall, 0, H - .3, back - .1);
  const n = Math.floor(W / 3.4), step = W / n;
  for (let i = 0; i <= n; i++) box(scene, .5, H, .2, LOOK.wall, -W / 2 + i * step, H / 2, back - .1);
  for (let i = 0; i < n; i++) {
    const x = -W / 2 + (i + .5) * step, g = add(scene, new T.PlaneGeometry(step - .5, H - 1.5), new T.MeshBasicMaterial({ map: sky }), x, .9 + (H - 1.5) / 2, back - .12);
    g.castShadow = false;
    box(scene, .06, H - 1.5, .1, '#ffffff', x, .9 + (H - 1.5) / 2, back - .06);
    box(scene, step - .4, .07, .32, '#ffffff', x, .9, back + .02);
  }
  box(scene, .2, H, D, LOOK.wall, -W / 2 - .1, H / 2, 0);
  box(scene, .05, .14, D, '#ffffff', -W / 2 + .02, .07, 0);

  // Project board: made from the real plan files.
  const board = picture(1024, 512, (g, w) => {
    g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, w, 512); g.fillStyle = '#1c2b2d'; g.font = '600 66px system-ui, sans-serif'; g.fillText('Projects', 44, 88);
    const l = company.projects.slice(0, 3);
    if (!l.length) { g.font = '44px system-ui, sans-serif'; g.fillStyle = '#566668'; g.fillText('No projects yet. Start one with /idea', 44, 160); }
    const cut = (t, max) => { while (g.measureText(t).width > max) t = t.slice(0, -2) + '…'; return t; };
    l.forEach((p, i) => {
      const y = 135 + i * 122; g.fillStyle = LOOK.shirts[i]; g.fillRect(44, y, 10, 98);
      g.fillStyle = '#1c2b2d'; g.font = '600 50px system-ui, sans-serif'; g.fillText(cut(p.title, 900), 76, y + 42);
      g.fillStyle = '#566668'; g.font = '38px system-ui, sans-serif'; g.fillText(cut(p.status, 900), 76, y + 90);
    });
  });
  box(scene, .06, 1.9, 3.7, LOOK.metal, -W / 2 + .05, 1.95, 0);
  const face = add(scene, new T.PlaneGeometry(3.56, 1.78), new T.MeshBasicMaterial({ map: board, toneMapped: false }), -W / 2 + .09, 1.95, 0);
  face.rotation.y = Math.PI / 2; face.castShadow = false; face.userData.open = 'projects'; clickable.push(face);

  plant(-W / 2 + .8, back + .8, 1.25); plant(W / 2 - .8, back + .8, 1.4); plant(-W / 2 + .8, D / 2 - .9, 1);
  // A low shelf with books under the windows.
  const shelf = new T.Group(); shelf.position.set(W / 2 - 3.1, 0, back + .35); scene.add(shelf);
  box(shelf, 2.6, .05, .4, LOOK.wood, 0, .78, 0); box(shelf, 2.6, .05, .4, LOOK.wood, 0, .08, 0);
  for (const x of [-1.28, 0, 1.28]) box(shelf, .05, .75, .4, LOOK.wood, x, .42, 0);
  for (let i = 0; i < 20; i++) if (i % 7 !== 5) box(shelf, .07, .42 + (i * 5 % 4) * .05, .26, LOOK.shirts[i % 8], -1.18 + i * .12 + (i > 9 ? .08 : 0), .34, 0);
}
function plant(x, z, s) {
  const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
  tube(g, .23, .17, .42, '#e8e2d5', 0, .21, 0); tube(g, .2, .2, .02, '#4a3527', 0, .42, 0);
  const leaf = new T.SphereGeometry(1, 14, 10);
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4, up = .75 + (i % 5) * .17, r = .13 + (i % 4) * .06;
    const l = add(g, leaf, i % 3 ? '#4d7a4c' : '#6a9a5b', Math.cos(a) * r, up, Math.sin(a) * r);
    l.scale.set(.075, .3, .02); l.rotation.set(Math.sin(a) * .7, -a, -Math.cos(a) * .7);
  }
}

// ---------- people and desks ----------
const clickable = [], desks = [];
const hash = s => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);

function person(team, i) {
  const n = hash(team.id), g = new T.Group(), shirt = LOOK.shirts[i % LOOK.shirts.length], skin = LOOK.skins[(n >>> 3) % 5], hair = LOOK.hairs[(n >>> 6) % 5];
  // Seated, looking along +z. Hips at 0.5 m, hands on the keyboard.
  for (const s of [-1, 1]) {
    limb(g, [s * .1, .54, -.02], [s * .12, .54, .4], .08, '#333d46'); limb(g, [s * .12, .5, .42], [s * .12, .14, .4], .062, '#333d46');
    box(g, .1, .08, .24, '#26201c', s * .12, .05, .46);
    limb(g, [s * .22, .99, 0], [s * .27, .78, .16], .052, shirt); limb(g, [s * .27, .78, .18], [s * .12, .8, .43], .042, shirt); ball(g, .045, skin, s * .1, .8, .48);
  }
  const body = add(g, new T.CapsuleGeometry(.165, .3, 8, 20), shirt, 0, .81, 0); body.scale.set(1.18, 1, .8);
  tube(g, .055, .065, .12, skin, 0, 1.13, .01);
  const head = new T.Group(); head.position.set(0, 1.28, .02); g.add(head);
  ball(head, .125, skin, 0, .02, 0).scale.set(.93, 1.13, 1);
  for (const s of [-1, 1]) { ball(head, .013, '#1d1a1a', s * .043, .03, .117); ball(head, .025, skin, s * .117, .015, 0); box(head, .038, .007, .01, hair, s * .044, .062, .119); }
  ball(head, .016, skin, 0, .003, .128);
  const smile = add(head, new T.TorusGeometry(.028, .0045, 6, 14, Math.PI), '#8c3f38', 0, -.034, .112); smile.rotation.z = Math.PI;
  const top = add(head, new T.SphereGeometry(.135, 26, 16, 0, Math.PI * 2, 0, Math.PI * .52), hair, 0, .045, -.014); top.rotation.x = -.3;
  if (n % 3 === 0) ball(head, .07, hair, 0, .13, -.12);
  if (n % 3 === 1) ball(head, .125, hair, 0, -.03, -.055).scale.set(1, 1.35, .7);
  if (n % 4 === 1) for (const s of [-1, 1]) add(head, new T.TorusGeometry(.03, .0045, 8, 22), '#2b2b2b', s * .044, .03, .124);
  return { g, head, body };
}

function desk(team, i, x, z) {
  const g = new T.Group(); g.position.set(x, 0, z); scene.add(g);
  const rug = add(g, new T.CylinderGeometry(1.35, 1.35, .015, 72), LOOK.rug, 0, .008, .1); rug.castShadow = false;
  box(g, 1.75, .05, .8, LOOK.wood, 0, .74, .62);
  for (const a of [-.8, .8]) for (const b of [.29, .95]) box(g, .05, .72, .05, LOOK.metal, a, .36, b);
  // Laptop: the back of the lid carries the team's colour.
  box(g, .42, .02, .29, '#aeb6b8', 0, .777, .52);
  const lid = new T.Group(); lid.position.set(0, .785, .665); lid.rotation.x = .3; g.add(lid);
  box(lid, .42, .27, .014, '#aeb6b8', 0, .135, 0); ball(lid, .028, LOOK.shirts[i % 8], 0, .14, .008).scale.z = .15;
  // Things on the desk.
  tube(g, .04, .035, .09, LOOK.shirts[(i + 3) % 8], .42, .81, .55);
  for (let k = 0; k < 3; k++) box(g, .23, .03, .17, LOOK.shirts[(i + k + 1) % 8], -.6, .78 + k * .031, .6).rotation.y = .12 * k;
  tube(g, .075, .075, .02, LOOK.metal, .68, .775, .6); limb(g, [.68, .78, .6], [.62, 1.12, .5], .009, LOOK.metal); tube(g, .035, .085, .1, LOOK.shirts[i % 8], .6, 1.12, .48);
  // Chair.
  tube(g, .27, .29, .02, LOOK.metal, 0, .03, -.02); tube(g, .03, .03, .4, LOOK.metal, 0, .22, -.02);
  box(g, .5, .07, .48, '#3f4d50', 0, .43, 0); box(g, .46, .5, .06, '#3f4d50', 0, .83, -.27);
  const who = person(team, i); g.add(who.g);
  const hit = add(g, new T.BoxGeometry(1.9, 1.55, 1.5), new T.MeshBasicMaterial({ visible: false }), 0, .78, .4);
  hit.castShadow = hit.receiveShadow = false; hit.userData.team = i; clickable.push(hit);
  const label = el('button', '', team.title); label.type = 'button'; label.setAttribute('aria-pressed', 'false'); label.onclick = () => visit(i); $('labels').append(label);
  desks.push({ x, z, label, ...who, seed: i * 1.7 });
}

// ---------- camera ----------
const view = { x: 0, y: .8, z: 0, yaw: .42, pitch: .56, dist: 16 }, want = { ...view };
let size = { W: 14, D: 9 }, current = -1;
const narrow = () => innerWidth <= 760;
function home() {
  current = -1; mark();
  // Step back until every corner of the room is on the screen.
  const yaw = narrow() ? .2 : .36, pitch = narrow() ? .8 : .56, up = Math.tan(camera.fov * Math.PI / 360), side = up * camera.aspect;
  let dist = 6;
  for (const x of [-size.W / 2, size.W / 2]) for (const z of [-size.D / 2, size.D / 2]) for (const y of z < 0 ? [0, 3.6] : [0]) {
    const across = x * Math.cos(yaw) - z * Math.sin(yaw), out = x * Math.sin(yaw) + z * Math.cos(yaw), h = y - .9;
    const high = h * Math.cos(pitch) - out * Math.sin(pitch), near = out * Math.cos(pitch) + h * Math.sin(pitch);
    dist = Math.max(dist, near + Math.abs(across) / side * 1.04, near + Math.abs(high) / up * 1.06);
  }
  Object.assign(want, { x: 0, y: .9, z: 0, yaw, pitch, dist });
}
function visit(i) {
  current = i; mark();
  const d = desks[i];
  Object.assign(want, { x: d.x, y: 1, z: d.z + .3, yaw: .38, pitch: .2, dist: narrow() ? 5.4 : 4.6 });
  showTeam(company.teams[i]);
}
const mark = () => desks.forEach((d, i) => d.label.setAttribute('aria-pressed', String(i === current)));

function controls() {
  const pointers = new Map(); let moved = 0, gap = 0;
  canvas.onpointerdown = e => { canvas.setPointerCapture(e.pointerId); pointers.set(e.pointerId, [e.clientX, e.clientY]); if (pointers.size === 1) moved = 0; gap = 0; };
  canvas.onpointermove = e => {
    const p = pointers.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p[0], dy = e.clientY - p[1]; pointers.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy);
    if (pointers.size === 2) { const [a, b] = [...pointers.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) zoom(gap / g); gap = g; return; }
    want.yaw = T.MathUtils.clamp(want.yaw - dx * .005, -.35, 1.25); want.pitch = T.MathUtils.clamp(want.pitch + dy * .004, .08, 1.35);
  };
  canvas.onpointerup = canvas.onpointercancel = e => {
    const tap = pointers.size === 1 && moved < 8 && e.type === 'pointerup'; pointers.delete(e.pointerId); gap = 0;
    if (!tap) return;
    const r = canvas.getBoundingClientRect(), ray = new T.Raycaster();
    ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera);
    const u = ray.intersectObjects(clickable)[0]?.object.userData;
    if (u?.open) show(u.open); else if (u) visit(u.team);
  };
  const zoom = f => { want.dist = T.MathUtils.clamp(want.dist * f, 2.6, 60); };
  canvas.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(T.MathUtils.clamp(e.deltaY, -120, 120) * .0012)); }, { passive: false });
}

const v = new T.Vector3();
let last = 0;
function frame(ms) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, (ms - last) / 1000), t = ms / 1000, k = still.matches ? 1 : 1 - Math.exp(-dt * 5); last = ms;
  for (const q in view) view[q] += (want[q] - view[q]) * k;
  camera.position.set(view.x + Math.sin(view.yaw) * Math.cos(view.pitch) * view.dist, view.y + Math.sin(view.pitch) * view.dist, view.z + Math.cos(view.yaw) * Math.cos(view.pitch) * view.dist);
  camera.lookAt(view.x, view.y, view.z);
  desks.forEach((d, i) => {
    if (!still.matches) {
      d.body.scale.y = 1 + Math.sin(t * 1.5 + d.seed) * .008;
      const turn = i === current ? view.yaw : Math.sin(t * .35 + d.seed) * .22;
      d.head.rotation.y += (turn - d.head.rotation.y) * Math.min(1, dt * 4);
      d.head.rotation.x = i === current ? 0 : .13 + Math.sin(t * .6 + d.seed) * .03;
    }
    v.set(d.x, 1.72, d.z).project(camera);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    d.label.style.transform = `translate(${(v.x + 1) / 2 * w}px, ${(1 - v.y) / 2 * h}px) translate(-50%, -100%)`;
    d.label.style.visibility = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05 ? '' : 'hidden';
  });
  renderer.render(scene, camera);
}
function resize() {
  const m = canvas.parentElement, open = !$('panel').hidden, w = m.clientWidth, h = m.clientHeight;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h, false);
  camera.aspect = w / h;
  // Keep the visited desk in the part of the room that the panel does not cover.
  if (open && !narrow()) camera.setViewOffset(w, h, $('panel').offsetWidth / 2, 0, w, h);
  else if (open) camera.setViewOffset(w, h, 0, $('panel').offsetHeight / 2, w, h);
  else camera.clearViewOffset();
  camera.updateProjectionMatrix();
  document.documentElement.style.setProperty('--top', document.querySelector('header').offsetHeight + 'px');
}

// ---------- the panel ----------
let from = null;
function open(...nodes) {
  if ($('panel').hidden) from = document.activeElement;
  $('content').replaceChildren(...nodes); $('panel').hidden = false; $('panel').scrollTop = 0; $('hint').hidden = true; resize(); $('panel').focus();
}
function close() { if ($('panel').hidden) return; $('panel').hidden = true; resize(); home(); from?.focus?.(); }
const more = (label, text) => { const d = el('details'); d.append(el('summary', '', label), el('pre', '', text)); return d; };
const inFile = file => { const p = el('p', 'soft', 'From '); p.append(el('code', '', file)); return p; };

function showTeam(t) {
  const ask = `Ask the ${t.id} team to `, b = el('button', 'copy', 'Copy request');
  b.onclick = async () => { try { await navigator.clipboard.writeText(ask); b.textContent = 'Copied. Paste it in Claude Code'; } catch { b.textContent = 'Could not copy. Select the text above'; } };
  open(el('h2', '', t.title), el('p', '', t.job), el('p', 'soft', `Model: ${t.model}`), el('h3', '', 'Give it work in Claude Code'), el('pre', '', ask + '…'), b, more('Its full instructions', t.body), inFile(t.file));
}
const item = (title, ...rest) => { const d = el('div', 'item'); d.append(el('h3', '', title), ...rest); return d; };
const pages = {
  projects: () => [el('h2', '', 'Projects'), ...(company.projects.length
    ? company.projects.map(p => item(p.title, el('p', '', p.status), ...(p.plan ? [more('Read the plan', p.plan)] : [])))
    : [el('p', '', 'No projects yet. In Claude Code, type /idea and one sentence about what you want to make. The plan will appear here.')])],
  decisions: () => [el('h2', '', 'Decisions'), ...(company.decisions.length
    ? company.decisions.map(d => item(d.what, el('p', '', d.why), el('p', 'soft', d.date)))
    : [el('p', '', 'Nothing decided yet. When you approve or refuse something, the Chief of Staff writes it in company/decisions.md.')])],
  commands: () => [el('h2', '', 'Commands'), el('p', '', 'Type these in Claude Code, not here. This office only shows what is in the files.'), ...company.skills.map(s => item('/' + s.id, el('p', '', s.job), more('How it works', s.body), inFile(s.file)))],
};
const show = id => { if (current > -1) home(); open(...pages[id]()); };

// ---------- start ----------
try {
  await load();
  const n = company.teams.length, cols = n <= 4 ? Math.max(n, 1) : Math.min(6, Math.ceil(n / Math.ceil(n / 4))), rows = Math.max(1, Math.ceil(n / cols));
  size = { W: Math.max(12, cols * 3.3 + 3), D: Math.max(8.5, rows * 3.2 + 2.6) };
  room(size.W, size.D);
  company.teams.forEach((t, i) => {
    const r = Math.floor(i / cols), inRow = Math.min(cols, n - r * cols);
    desk(t, i, (i % cols - (inRow - 1) / 2) * 3.3 + .5, (r - (rows - 1) / 2) * 3.2 - .1);
  });
  document.querySelectorAll('[data-open]').forEach(b => { b.onclick = () => show(b.dataset.open); });
  $('overview').onclick = () => { close(); home(); };
  $('close').onclick = close;
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  addEventListener('resize', () => { resize(); if (current < 0) home(); });
  controls(); resize(); home(); Object.assign(view, want);
  requestAnimationFrame(frame);
} catch (e) {
  console.error(e);
  $('note').textContent = 'The office could not start. Open it with "npm run office", in a browser with 3D (WebGL) turned on.';
  $('note').hidden = false;
}
