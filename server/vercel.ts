import type { IncomingMessage, ServerResponse } from 'node:http';
import { createApiApp } from './app.ts';

const app = createApiApp();

export default function handler(req: IncomingMessage, res: ServerResponse) {
  const rawUrl = req.url ?? '/';
  const parsed = new URL(rawUrl, 'http://localhost');
  const decodedPath = decodeURIComponent(parsed.pathname);

  if (
    decodedPath === '/api/index' ||
    decodedPath === '/api/index.js' ||
    decodedPath === '/api/[...all]' ||
    decodedPath === '/api/[...all].js' ||
    decodedPath === '/api'
  ) {
    const rawAll = parsed.searchParams.getAll('...all');
    const rawAllAlt = parsed.searchParams.getAll('all');
    const subParts = rawAll.length > 0 ? rawAll : rawAllAlt;
    const subPath =
      subParts.length > 0
        ? subParts.join('/')
        : (parsed.searchParams.get('path') ?? '');

    if (subPath) {
      parsed.searchParams.delete('...all');
      parsed.searchParams.delete('all');
      parsed.searchParams.delete('path');
      const qs = parsed.searchParams.toString();
      const cleanSub = subPath.replace(/^\/+/, '');
      req.url = `/api/${cleanSub}${qs ? `?${qs}` : ''}`;
    }
  } else if (!decodedPath.startsWith('/api/') && decodedPath !== '/api') {
    const qs = parsed.searchParams.toString();
    const cleanPath = decodedPath.replace(/^\/+/, '');
    req.url = `/api/${cleanPath}${qs ? `?${qs}` : ''}`;
  }

  return app(req, res);
}
