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
    decodedPath === '/api'
  ) {
    const subPath = parsed.searchParams.get('path') ?? '';
    if (subPath) {
      parsed.searchParams.delete('path');
      const qs = parsed.searchParams.toString();
      const cleanSub = subPath.replace(/^\/+/, '');
      req.url = `/api/${cleanSub}${qs ? `?${qs}` : ''}`;
    }
  } else if (parsed.searchParams.has('path')) {
    parsed.searchParams.delete('path');
    const qs = parsed.searchParams.toString();
    req.url = `${parsed.pathname}${qs ? `?${qs}` : ''}`;
  }

  return app(req, res);
}
