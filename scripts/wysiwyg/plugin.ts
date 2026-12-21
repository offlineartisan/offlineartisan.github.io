import {rename, writeFile} from 'node:fs/promises';
import type {IncomingMessage, ServerResponse} from 'node:http';
import {join} from 'node:path';

import type {Plugin} from 'vite';

import type {AboutData} from '../../app/lib/wysiwyg/types';

import {serializeAboutFile, validateAboutData} from './serialize.ts';

const MAX_BODY_BYTES = 5 * 1024 * 1024;

function sendJson(res: ServerResponse, status: number, body: unknown) {
  const payload = JSON.stringify(body);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(payload);
}

async function readJsonBody<T>(req: IncomingMessage): Promise<T> {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > MAX_BODY_BYTES) {
      throw new Error('Request payload too large.');
    }
    chunks.push(buf);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return JSON.parse(raw) as T;
}

async function atomicWrite(targetPath: string, content: string) {
  const tmpPath = `${targetPath}.wysiwyg.${process.pid}.${Date.now()}.tmp`;
  await writeFile(tmpPath, content, 'utf8');
  await rename(tmpPath, targetPath);
}

/**
 * Dev-only Vite plugin backing the in-site WYSIWYG editor.
 *
 * Exposes `/__wysiwyg/*` endpoints exclusively on the local Vite dev server so
 * edits made in the browser write cleanly back to source files on disk.
 * Never runs in production builds.
 */
export function wysiwygPlugin(): Plugin {
  return {
    name: 'offlineartisan-wysiwyg',
    apply: 'serve',
    configureServer(server) {
      const root = server.config.root || process.cwd();

      server.middlewares.use(async (req, res, next) => {
        const urlString = req.url ?? '';
        if (!urlString.startsWith('/__wysiwyg/')) {
          next();
          return;
        }

        const url = new URL(urlString, 'http://localhost');
        const pathname = url.pathname;

        try {
          if (pathname === '/__wysiwyg/about' && req.method === 'POST') {
            const data = await readJsonBody<AboutData>(req);
            const error = validateAboutData(data);
            if (error) {
              sendJson(res, 400, {ok: false, error});
              return;
            }
            const source = serializeAboutFile(data);
            const target = join(root, 'app', 'lib', 'content', 'about.ts');
            await atomicWrite(target, source);
            sendJson(res, 200, {ok: true, file: 'app/lib/content/about.ts'});
            return;
          }

          sendJson(res, 404, {ok: false, error: `Unknown endpoint: ${pathname}`});
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Unexpected WYSIWYG error.';
          sendJson(res, 500, {ok: false, error: message});
        }
      });
    },
  };
}
