#!/usr/bin/env node
/**
 * 零依赖静态服务器，用于本地预览。
 * 运行：npm run dev  （默认 http://127.0.0.1:4173）
 * 自定义端口：PORT=8080 npm run dev / node scripts/serve.mjs 8080
 */
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cliPort = process.argv[2] && /^\d+$/.test(process.argv[2]) ? process.argv[2] : null;
const port = Number(cliPort || process.env.PORT || 4173);
const host = process.env.HOST || '127.0.0.1';

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.ogg': 'audio/ogg',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store',
    ...headers,
  });
  res.end(body);
}

const server = createServer(async (req, res) => {
  if (!['GET', 'HEAD'].includes(req.method)) {
    send(res, 405, 'Method Not Allowed', { Allow: 'GET, HEAD' });
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch {
    send(res, 400, 'Bad Request');
    return;
  }

  let relativePath = pathname;
  if (relativePath.endsWith('/')) relativePath += 'index.html';
  const filePath = path.resolve(root, `.${relativePath}`);

  if (filePath !== root && !filePath.startsWith(root + path.sep)) {
    send(res, 403, 'Forbidden');
    return;
  }

  let stats;
  try {
    stats = await stat(filePath);
  } catch {
    send(res, 404, 'Not Found');
    return;
  }

  let finalPath = filePath;
  if (stats.isDirectory()) {
    finalPath = path.join(filePath, 'index.html');
    try {
      stats = await stat(finalPath);
    } catch {
      send(res, 404, 'Not Found');
      return;
    }
  }
  if (!stats.isFile()) {
    send(res, 404, 'Not Found');
    return;
  }

  const ext = path.extname(finalPath).toLowerCase();
  let status = 200;
  let start = 0;
  let end = stats.size - 1;
  const rangeHeader = req.headers.range;
  if (rangeHeader) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(String(rangeHeader).trim());
    if (!match) {
      res.writeHead(416, { 'Content-Range': `bytes */${stats.size}`, 'Accept-Ranges': 'bytes' });
      res.end();
      return;
    }
    if (match[1] === '' && match[2] !== '') {
      start = Math.max(0, stats.size - Number(match[2]));
    } else {
      start = Number(match[1]);
      if (match[2] !== '') end = Math.min(Number(match[2]), stats.size - 1);
    }
    if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= stats.size) {
      res.writeHead(416, { 'Content-Range': `bytes */${stats.size}`, 'Accept-Ranges': 'bytes' });
      res.end();
      return;
    }
    status = 206;
  }

  const headers = {
    'Content-Type': mimeTypes[ext] || 'application/octet-stream',
    'Content-Length': end - start + 1,
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'no-store, max-age=0',
    'X-Content-Type-Options': 'nosniff',
  };
  if (status === 206) headers['Content-Range'] = `bytes ${start}-${end}/${stats.size}`;

  res.writeHead(status, headers);
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  createReadStream(finalPath, status === 206 ? { start, end } : undefined)
    .on('error', () => {
      if (!res.headersSent) send(res, 500, 'Internal Server Error');
      else res.destroy();
    })
    .pipe(res);
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`端口 ${port} 已被占用。请使用其他端口，例如：PORT=4180 npm run dev`);
    process.exit(1);
  }
  throw error;
});

server.listen(port, host, () => {
  console.log(`\nAULA 学习空间已启动：\n  http://${host}:${port}/\n\n按 Ctrl+C 停止。\n`);
});
