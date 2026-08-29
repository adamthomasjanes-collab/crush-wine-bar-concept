const http = require('http');
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..');
const host = '127.0.0.1';
const port = Number(process.env.PORT || 8767);
const types = { '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.html': 'text/html', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.pdf': 'application/pdf', '.woff2': 'font/woff2' };
http.createServer((request, response) => { let pathname = decodeURIComponent((request.url || '/').split('?')[0]); if (!pathname.startsWith('/crush/')) { response.writeHead(404); return response.end('Not found'); } pathname = pathname.slice('/crush'.length); if (pathname.endsWith('/')) pathname += 'index.html'; const file = path.resolve(root, `.${pathname}`); if (!file.startsWith(root)) { response.writeHead(403); return response.end('Forbidden'); } fs.readFile(file, (error, body) => { if (error) { response.writeHead(404); return response.end('Not found'); } response.writeHead(200, { 'Content-Type': types[path.extname(file).toLowerCase()] || 'application/octet-stream' }); response.end(body); }); }).listen(port, host, () => console.log(`Crush QA server: http://${host}:${port}/crush/`));
