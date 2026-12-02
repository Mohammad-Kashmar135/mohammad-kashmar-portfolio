import { assets } from './admin-assets.mjs';

const supabase = 'https://ajqoqwtfjoryfyszyapq.supabase.co';
const publishableKey = 'sb_publishable_4wNSyyiwKzIVTm3iLqbEBQ_JmKdGV6q';
const ownerEmail = 'mohammad.b.kashmar@gmail.com';
const origin = 'https://mohammad-kashmar-portfolio.racingsloth24.chatgpt.site';
const portfolio = 'https://mohammad-kashmar135.github.io/mohammad-kashmar-portfolio/';
const cookieName = '__Host-portfolio-session';
const cookieFlags = 'Path=/; HttpOnly; Secure; SameSite=Strict';
const statuses = new Set(['new', 'reviewing', 'contacted', 'accepted', 'closed', 'spam']);

const securityHeaders = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'X-Robots-Tag': 'noindex, nofollow',
  'Content-Security-Policy': "default-src 'none'; script-src 'self' https://cdn.jsdelivr.net; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"
};

function json(value, status = 200, cookie) {
  const headers = { ...securityHeaders };
  if (cookie) headers['Set-Cookie'] = cookie;
  return Response.json(value, { status, headers });
}

function call(path, options = {}, token) {
  const headers = new Headers(options.headers);
  headers.set('apikey', publishableKey);
  if (token) headers.set('Authorization', 'Bearer ' + token);
  if (options.body) headers.set('Content-Type', 'application/json');
  return fetch(supabase + path, { ...options, headers, redirect: 'manual' });
}

function isOwner(user) {
  return user?.email?.toLowerCase() === ownerEmail && Boolean(user.email_confirmed_at);
}

function sessionToken(request) {
  const pair = request.headers.get('Cookie')?.split(';').map(value => value.trim())
    .find(value => value.startsWith(cookieName + '='));
  const token = pair?.slice(cookieName.length + 1);
  return token && token.length < 3800 && /^[\w.-]+$/.test(token) ? token : '';
}

async function body(request) {
  if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') return null;
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder();
  let bytes = 0;
  let content = '';
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > 4096) {
      await reader.cancel();
      return null;
    }
    content += decoder.decode(value, { stream: true });
  }
  try { return JSON.parse(content + decoder.decode()); }
  catch { return null; }
}

async function login(request) {
  const input = await body(request);
  if (typeof input?.password !== 'string' || input.password.length < 1 || input.password.length > 1024) {
    return json({ error: 'invalid' }, 400);
  }
  const response = await call('/auth/v1/token?grant_type=password', {
    method: 'POST',
    body: JSON.stringify({ email: ownerEmail, password: input.password })
  });
  if (response.status === 429) return json({ error: 'rate_limit' }, 429);
  if (response.status >= 500) {
    console.error('portfolio_auth_status', response.status);
    return json({ error: 'upstream' }, 503);
  }
  if (!response.ok) return json({ error: 'login' }, 401);
  const session = await response.json();
  const token = session.access_token;
  if (!isOwner(session.user) || typeof token !== 'string' || token.length >= 3800 || !/^[\w.-]+$/.test(token)) {
    return json({ error: 'login' }, 401);
  }
  const ttl = Math.min(900, Number(session.expires_in) || 0);
  if (ttl < 1) return json({ error: 'login' }, 401);
  return json({ ok: true }, 200, cookieName + '=' + token + '; Max-Age=' + ttl + '; ' + cookieFlags);
}

async function adminApi(request, url) {
  const path = url.pathname;
  const method = request.method;
  if (method !== 'GET' && request.headers.get('Origin') !== origin) {
    return json({ error: 'origin' }, 403);
  }
  if (path === '/api/admin/login' && method === 'POST') return login(request);
  const token = sessionToken(request);
  if (path === '/api/admin/logout' && method === 'POST') {
    if (token) await call('/auth/v1/logout?scope=local', { method: 'POST' }, token).catch(() => {});
    return json({ ok: true }, 200, cookieName + '=; Max-Age=0; ' + cookieFlags);
  }
  if (!token) return json({ error: 'login' }, 401);
  const auth = await call('/auth/v1/user', {}, token);
  if (auth.status >= 500) return json({ error: 'upstream' }, 503);
  if (!auth.ok || !isOwner(await auth.json())) return json({ error: 'login' }, 401);

  if (path === '/api/admin/session' && method === 'GET') return json({ ok: true });
  const cursor = url.searchParams.get('cursor') ?? '';
  let pathAndQuery;
  let options;
  if (path === '/api/admin/visits' && method === 'GET' && /^\d{0,16}$/.test(cursor)) {
    const since = new Date(Date.now() - 31 * 86400000).toISOString();
    const query = new URLSearchParams({
      select: 'id,created_at,session_id,referrer,country_code,device_type,language,page_path',
      created_at: 'gte.' + since, order: 'id.asc', limit: '500', id: 'gt.' + (cursor || '0')
    });
    pathAndQuery = '/rest/v1/visitor_events?' + query;
  } else if (path === '/api/admin/requests' && method === 'GET' && /^\d{0,6}$/.test(cursor)) {
    const query = new URLSearchParams({
      select: 'id,created_at,name,email,project_type,budget,timeline,message,status',
      order: 'created_at.desc,id.desc', limit: '25', offset: cursor || '0'
    });
    pathAndQuery = '/rest/v1/project_requests?' + query;
  } else if (path === '/api/admin/requests' && method === 'PATCH') {
    const input = await body(request);
    if (typeof input?.id !== 'string' || !/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(input.id) || !statuses.has(input.status)) {
      return json({ error: 'invalid' }, 400);
    }
    pathAndQuery = '/rest/v1/project_requests?' + new URLSearchParams({ id: 'eq.' + input.id, select: 'id' });
    options = {
      method: 'PATCH', headers: { Prefer: 'return=representation' },
      body: JSON.stringify({ status: input.status, updated_at: new Date().toISOString() })
    };
  } else {
    return json({ error: 'not_found' }, 404);
  }
  const response = await call(pathAndQuery, options, token);
  if (response.status === 401 || response.status === 403) return json({ error: 'login' }, 401);
  if (!response.ok) return json({ error: 'upstream' }, 503);
  const result = await response.json();
  if (method === 'PATCH' && result.length !== 1) return json({ error: 'not_found' }, 404);
  return json(result);
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    try {
      if (url.pathname.startsWith('/api/admin/')) return await adminApi(request, url);
      if (request.method !== 'GET' && request.method !== 'HEAD') return json({ error: 'method' }, 405);
      if (url.pathname === '/') return Response.redirect(portfolio, 302);
      const asset = Object.hasOwn(assets, url.pathname) ? assets[url.pathname] : null;
      if (!asset) return json({ error: 'not_found' }, 404);
      return new Response(request.method === 'HEAD' ? null : asset.body, {
        headers: { ...securityHeaders, 'Content-Type': asset.type }
      });
    } catch (error) {
      console.error('portfolio_admin_upstream', error instanceof Error ? error.message : 'Unknown runtime error');
      return json({ error: 'upstream' }, 503);
    }
  }
};
