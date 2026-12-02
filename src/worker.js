// Nightview Worker: serves the static app, plus an optional, stateless relay for
// Nightscout sites that don't allow cross-site reads (cors not in ENABLE).
// The relay forwards one GET and streams the answer back. Nothing is stored or logged.

const ALLOWED_PATH = /^\/api\/v1\/(entries\/sgv|treatments)\.json$/;

function fail(status, message) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });
}

async function relay(request) {
  if (request.method !== 'GET') return fail(405, 'Only GET is supported');
  // Same-origin only: the relay is for the Nightview page, not a public proxy.
  const site = request.headers.get('sec-fetch-site');
  if (site && site !== 'same-origin') return fail(403, 'Relay is only available to Nightview');

  let target;
  try {
    target = new URL(new URL(request.url).searchParams.get('target') || '');
  } catch {
    return fail(400, 'Missing or invalid Nightscout address');
  }
  if (target.protocol !== 'https:') return fail(400, 'Nightscout address must use https');
  if (!ALLOWED_PATH.test(target.pathname)) return fail(400, 'Only glucose entries and treatments can be read');

  let upstream;
  try {
    upstream = await fetch(target.toString(), {
      method: 'GET',
      headers: { accept: 'application/json' },
      redirect: 'follow',
    });
  } catch {
    return fail(502, 'Could not reach the Nightscout site');
  }
  return new Response(upstream.body, {
    status: upstream.status,
    headers: {
      'content-type': upstream.headers.get('content-type') || 'application/json',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
    },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/ns') return relay(request);
    return env.ASSETS.fetch(request);
  },
};
