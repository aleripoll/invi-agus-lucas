// Paso de configuración (una sola vez): conecta la cuenta de Spotify dueña de la playlist.
// Se desactiva solo cuando SPOTIFY_REFRESH_TOKEN ya está cargado.
const { env } = require('./_lib');

module.exports = (req, res) => {
  if (env('SPOTIFY_REFRESH_TOKEN')) return res.status(404).send('Ya está configurado.');
  if (!env('SPOTIFY_CLIENT_ID')) return res.status(500).send('Falta SPOTIFY_CLIENT_ID en Vercel.');
  const redirect = `https://${req.headers.host}/api/spotify/callback`;
  const q = new URLSearchParams({
    client_id: env('SPOTIFY_CLIENT_ID'),
    response_type: 'code',
    redirect_uri: redirect,
    scope: 'playlist-modify-public playlist-modify-private playlist-read-private playlist-read-collaborative',
    show_dialog: 'true'
  });
  res.writeHead(302, { Location: 'https://accounts.spotify.com/authorize?' + q });
  res.end();
};
