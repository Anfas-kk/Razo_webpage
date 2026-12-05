import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createCatalogApiMiddleware } from './server/catalogApi.js';

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = process.cwd();
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const BASE_PREFIX = '/Razo_webpage';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.mp4': 'video/mp4',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
};

const apiMiddleware = createCatalogApiMiddleware(ROOT_DIR, { base: `${BASE_PREFIX}/` });

function serveStatic(req, res) {
  let reqPath = (req.url || '/').split('?')[0];
  if (reqPath === '/') {
    res.writeHead(302, { Location: `${BASE_PREFIX}/` });
    res.end();
    return;
  }

  if (reqPath.startsWith(BASE_PREFIX)) {
    reqPath = reqPath.slice(BASE_PREFIX.length) || '/';
  }

  const safeRel = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, '');
  let filePath = path.join(DIST_DIR, safeRel === '/' ? 'index.html' : safeRel);

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, 'index.html');
  }

  if (!fs.existsSync(filePath)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Build not found. Run "npm run build" first or use "npm run dev".');
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer((req, res) => {
  apiMiddleware(req, res, () => serveStatic(req, res));
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`RAZO DIAMONDS server running at http://localhost:${PORT}${BASE_PREFIX}/`);
});
