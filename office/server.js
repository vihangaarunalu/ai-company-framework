// Shows the office on this computer only: http://localhost:4321
// It reads the company's files and has no way to change them.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { readCompany } = require('./company.js');

const ROOT = path.join(__dirname, '..');
const FILES = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/office.js': ['office.js', 'text/javascript; charset=utf-8'],
  '/computer.js': ['computer.js', 'text/javascript; charset=utf-8'],
  '/style.css': ['style.css', 'text/css; charset=utf-8'],
  '/demo.json': ['demo.json', 'application/json; charset=utf-8'],
  '/vendor/three.module.min.js': ['vendor/three.module.min.js', 'text/javascript; charset=utf-8'],
};

const server = http.createServer((req, res) => {
  const send = (code, type, body) => {
    res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    res.end(body);
  };
  // Only this computer's own address, so another website cannot read the company through the browser.
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host || '')) return send(403, 'text/plain', 'Open this office at localhost.');
  if (req.method !== 'GET') return send(405, 'text/plain', 'This office only shows things.');
  const url = req.url.split('?')[0];
  try {
    if (url === '/company.json') return send(200, 'application/json; charset=utf-8', JSON.stringify(readCompany(ROOT)));
    const file = Object.hasOwn(FILES, url) && FILES[url];
    if (!file) return send(404, 'text/plain', 'Not here.');
    send(200, file[1], fs.readFileSync(path.join(__dirname, file[0])));
  } catch (e) {
    console.error(e);
    send(500, 'text/plain', 'The office could not read a file. The reason is in the terminal.');
  }
});

if (require.main === module) {
  const port = Number(process.env.PORT) || 4321;
  server.on('error', e => {
    console.error(e.code === 'EADDRINUSE' ? `Port ${port} is busy. Try another one, for example ${port + 1}, with the PORT variable.` : e.message);
    process.exit(1);
  });
  server.listen(port, '127.0.0.1', () => console.log(`Your office is open: http://localhost:${port}   (Ctrl+C closes it)`));
}
module.exports = server;
