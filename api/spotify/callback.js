// Spotify vuelve acá después de autorizar; muestra el refresh token para pegarlo en Vercel.
const { env, basicAuth } = require('./_lib');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

module.exports = async (req, res) => {
  if (env('SPOTIFY_REFRESH_TOKEN')) return res.status(404).send('Ya está configurado.');
  const code = req.query && req.query.code;
  if (!code) return res.status(400).send('Falta el código de Spotify. Volvé a /api/spotify/login.');
  const r = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Authorization: basicAuth() },
    body: new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: `https://${req.headers.host}/api/spotify/callback` })
  });
  const j = await r.json().catch(() => ({}));
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  if (!r.ok || !j.refresh_token) {
    return res.status(400).send(`<p>No se pudo conectar Spotify (${esc(j.error_description || j.error || r.status)}). Revisá el Redirect URI de la app y probá de nuevo.</p>`);
  }
  res.status(200).send(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
<body style="font:17px system-ui;max-width:640px;margin:40px auto;padding:0 20px">
<h2>¡Spotify conectado!</h2>
<p>Copiá este valor y cargalo en Vercel → Settings → Environment Variables con el nombre <b>SPOTIFY_REFRESH_TOKEN</b>. Después hacé <b>Redeploy</b>.</p>
<textarea readonly style="width:100%;height:120px;font:14px monospace" onclick="this.select()">${esc(j.refresh_token)}</textarea>
<p style="color:#a33">No lo compartas con nadie: permite editar tus playlists.</p></body>`);
};
