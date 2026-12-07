// GET /api/spotify/search?q=texto  → lista de canciones
const { spotify } = require('./_lib');

module.exports = async (req, res) => {
  const q = String((req.query && req.query.q) || '').trim().slice(0, 100);
  if (q.length < 2) return res.status(200).json([]);
  try {
    const r = await spotify(`/search?type=track&limit=8&market=UY&q=${encodeURIComponent(q)}`);
    const items = ((r.tracks && r.tracks.items) || []).map(t => ({
      uri: t.uri,
      nombre: t.name,
      artistas: (t.artists || []).map(a => a.name).join(', '),
      imagen: ((t.album && t.album.images) || []).slice(-1)[0]?.url || null
    }));
    res.setHeader('Cache-Control', 's-maxage=300');
    res.status(200).json(items);
  } catch (e) {
    res.status(e.status === 503 ? 503 : 502).json({ error: 'spotify' });
  }
};
