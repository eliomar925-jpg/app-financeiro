import { readPublishedSgs } from './published-sgs.mjs';
import bcb from '../api/bcb.js';
import health from '../api/health.js';
import ibge from '../api/ibge.js';
import siconfi from '../api/siconfi.js';
import territorio from '../api/territorio.js';

const routes = new Map([
  ['/api/bcb', bcb],
  ['/api/health', health],
  ['/api/ibge', ibge],
  ['/api/siconfi', siconfi],
  ['/api/territorio', territorio],
]);

function apiHeaders() {
  return new Headers({
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'geolocation=(), camera=(), microphone=()',
    'X-Frame-Options': 'SAMEORIGIN',
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);

    const headers = apiHeaders();
    const handler = routes.get(url.pathname);
    if (!handler) return Response.json({ error: 'API não encontrada.' }, { status: 404, headers });
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      headers.set('Allow', 'GET, HEAD');
      return Response.json({ error: 'Método não permitido.' }, { status: 405, headers });
    }

    let status = 200;
    let body;
    const reply = {
      setHeader(name, value) {
        headers.set(name, value);
      },
      status(code) {
        status = code;
        return this;
      },
      json(payload) {
        body = JSON.stringify(payload);
        return this;
      },
    };

    try {
      await handler({ query: Object.fromEntries(url.searchParams), latestSgsValue: readPublishedSgs }, reply);
      if (body === undefined) throw new Error('API sem resposta');
      return new Response(request.method === 'HEAD' ? null : body, { status, headers });
    } catch {
      return Response.json({ error: 'Fonte temporariamente indisponível.' }, { status: 502, headers });
    }
  },
};
