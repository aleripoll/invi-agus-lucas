// Funciones compartidas para hablar con Spotify (Vercel no publica archivos que empiezan con "_").
const API = 'https://api.spotify.com/v1';
let cache = { token: null, exp: 0 };

const env = k => (process.env[k] || '').trim();
const configured = () =>
  env('SPOTIFY_CLIENT_ID') && env('SPOTIFY_CLIENT_SECRET') && env('SPOTIFY_REFRESH_TOKEN') && env('SPOTIFY_PLAYLIST_ID');
const fail = (status, msg) => Object.assign(new Error(msg || 'spotify ' + status), { status });

function basicAuth() {
  return 'Basic ' + Buffer.from(env('SPOTIFY_CLIENT_ID') + ':' + env('SPOTIFY_CLIENT_SECRET')).toString('base64');
}

async function accessToken() {
  if (cache.token && Date.now() < cache.exp) return cache.token;
  const r = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Authorization: basicAuth() },
    body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: env('SPOTIFY_REFRESH_TOKEN') })
  });
  if (!r.ok) throw fail(502, 'token ' + r.status);
  const j = await r.json();
  cache = { token: j.access_token, exp: Date.now() + (j.expires_in - 60) * 1000 };
  return cache.token;
}

async function spotify(path, opts = {}) {
  if (!configured()) throw fail(503, 'sin configurar');
  const url = path.startsWith('http') ? path : API + path;
  const r = await fetch(url, {
    ...opts,
    headers: { Authorization: 'Bearer ' + (await accessToken()), 'Content-Type': 'application/json', ...(opts.headers || {}) }
  });
  if (!r.ok) throw fail(r.status);
  return r.status === 204 ? {} : r.json();
}

// Spotify renombró /tracks a /items en las playlists; se prueba el nuevo y si no existe, el anterior.
async function playlistCall(suffix, opts) {
  const id = encodeURIComponent(env('SPOTIFY_PLAYLIST_ID'));
  try { return await spotify(`/playlists/${id}/items${suffix}`, opts); }
  catch (e) { if (e.status === 404 || e.status === 405) return spotify(`/playlists/${id}/tracks${suffix}`, opts); throw e; }
}

async function playlistUris() {
  const uris = new Set();
  let page = await playlistCall('?limit=100');
  for (let n = 0; page && n < 10; n++) {
    (page.items || []).forEach(it => { const t = it.item || it.track; if (t && t.uri) uris.add(t.uri); });
    page = page.next ? await spotify(page.next) : null;
  }
  return uris;
}

module.exports = { env, configured, basicAuth, spotify, playlistCall, playlistUris };
