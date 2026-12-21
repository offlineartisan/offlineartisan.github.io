// A static server that behaves like GitHub Pages: /about redirects to /about/,
// which serves about/index.html, and any path with no file gets 404.html with
// a 404 status.
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import {createServer} from 'node:http';
import {extname, join, normalize} from 'node:path';

const ROOT = 'build/client';
const PORT = Number(process.env.PORT ?? 4173);
// Every interface unless HOST names one, as in HOST=127.0.0.1.
const HOST = process.env.HOST || undefined;
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml',
  '.txt': 'text/plain',
  '.svg': 'image/svg+xml',
  // What a client-side navigation fetches for a page with a loader. Pages has
  // no type for the extension and sends it as bytes; so does this.
  '.data': 'application/octet-stream',
};

async function isFile(path) {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
}

createServer(async (req, res) => {
  // An address that cannot be parsed (`//`, a bad escape) is answered, not
  // thrown: thrown here, it stops the server.
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  } catch {
    res.writeHead(400, {'Content-Type': TYPES['.txt']});
    res.end('Bad request');
    return;
  }
  const base = join(ROOT, normalize(pathname));
  if (!pathname.endsWith('/') && (await isFile(join(base, 'index.html')))) {
    res.writeHead(301, {Location: `${pathname}/`});
    res.end();
    return;
  }
  const candidates = [base, join(base, 'index.html'), `${base}.html`];
  for (const file of candidates) {
    if (await isFile(file)) {
      res.writeHead(200, {'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream'});
      createReadStream(file).pipe(res);
      return;
    }
  }
  res.writeHead(404, {'Content-Type': TYPES['.html']});
  createReadStream(join(ROOT, '404.html')).pipe(res);
}).listen(PORT, HOST, () => console.log(`http://${HOST ?? 'localhost'}:${PORT}`));
