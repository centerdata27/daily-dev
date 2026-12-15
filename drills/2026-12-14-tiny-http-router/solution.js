/**
 * A tiny HTTP router for Node's built-in `http` module.
 *
 * `router.get('/users/:id', handler)` registers a route; `:name` segments become `params.name`,
 * and a final `*` segment captures the rest of the path as `params.rest`.
 * `router.match(method, url)` is a pure function you can unit test; `router.handle` plugs
 * straight into `http.createServer(router.handle)`.
 *
 * Status rules: no route for the path → 404; the path exists but not for this method → 405
 * with an `Allow` header; a param that isn't valid percent-encoding → 400; a handler that
 * throws (or rejects) → 500, so one bad request never crashes the server.
 *
 * Approach: split each pattern into segments once at registration. To match, strip the query
 * string and trailing slash, split the path, and compare segment by segment.
 * Time: O(r · s) per request for r routes of s segments. Space: O(r · s) for the route table.
 */

const splitPath = (path) => path.split('/').filter(Boolean);

export function createRouter() {
  const routes = [];

  function add(method, pattern, handler) {
    if (typeof handler !== 'function') throw new TypeError('handler must be a function');
    routes.push({ method: method.toUpperCase(), segments: splitPath(pattern), handler });
    return router;
  }

  function matchSegments(segments, parts) {
    const params = {};
    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i];
      if (seg === '*' && i === segments.length - 1) {
        params.rest = parts.slice(i).map(decodeURIComponent).join('/');
        return params;
      }
      if (i >= parts.length) return null;
      if (seg.startsWith(':')) params[seg.slice(1)] = decodeURIComponent(parts[i]);
      else if (seg !== parts[i]) return null;
    }
    return segments.length === parts.length ? params : null;
  }

  function match(method, url) {
    const [path, query = ''] = url.split('?');
    const parts = splitPath(path);
    const allowed = new Set();
    try {
      for (const route of routes) {
        const params = matchSegments(route.segments, parts);
        if (!params) continue;
        if (route.method === method.toUpperCase()) {
          return { status: 200, handler: route.handler, params, query: new URLSearchParams(query) };
        }
        allowed.add(route.method);
      }
    } catch {
      return { status: 400 }; // decodeURIComponent threw on bad percent-encoding
    }
    return allowed.size ? { status: 405, allow: [...allowed].sort() } : { status: 404 };
  }

  async function handle(req, res) {
    const send = (status, body, headers = {}) => {
      res.writeHead(status, { 'content-type': 'application/json', ...headers });
      res.end(JSON.stringify(body));
    };
    const m = match(req.method, req.url);
    if (m.status === 405) return send(405, { error: 'Method Not Allowed' }, { allow: m.allow.join(', ') });
    if (m.status !== 200) return send(m.status, { error: m.status === 404 ? 'Not Found' : 'Bad Request' });
    try {
      const result = await m.handler({ req, params: m.params, query: m.query });
      send(result?.status ?? 200, result?.body ?? null);
    } catch {
      send(500, { error: 'Internal Server Error' });
    }
  }

  const router = { add, match, handle, get: (p, h) => add('GET', p, h), post: (p, h) => add('POST', p, h) };
  return router;
}
