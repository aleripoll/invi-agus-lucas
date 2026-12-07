// POST /api/spotify/add  { uri: "spotify:track:..." }  → agrega la canción a la playlist
const { playlistCall, playlistUris } = require('./_lib');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }
  const uri = String((body && body.uri) || '');
  if (!/^spotify:track:[A-Za-z0-9]{22}$/.test(uri)) return res.status(400).json({ error: 'uri' });
  try {
    const existentes = await playlistUris();
    if (existentes.has(uri)) return res.status(200).json({ ok: true, repetida: true });
    await playlistCall('', { method: 'POST', body: JSON.stringify({ uris: [uri] }) });
    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(e.status === 503 ? 503 : 502).json({ error: 'spotify' });
  }
};
