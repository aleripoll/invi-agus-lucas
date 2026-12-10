// =====================================================
//  DATOS DE LA INVITACIÓN — editá solo este archivo
// =====================================================
window.CONFIG = {
  // Tipografía: "propia" (la letra a mano de las fotos) o "patrick" (Patrick Hand)
  tipografia: "propia",
  // Flores de verano y fondo cálido (prueba estética): true o false
  flores: true,

  // Nombres (como aparecen en la portada)
  novia: "Agus",
  novio: "Lucas",

  // Fecha y hora de inicio (formato AAAA-MM-DDTHH:MM, hora de Uruguay)
  fecha: "2027-03-06T17:00:00-03:00",
  fechaTexto: "Sábado 6 de marzo · 2027",

  // Lugar del evento. Si la ceremonia es en otro lugar, completá "ceremonia";
  // si no, dejala en null y se muestra un solo bloque.
  ceremonia: null,
  // ceremonia: { titulo: "Ceremonia", lugar: "Parroquia ...", direccion: "Calle 123", hora: "16:00 h", mapa: "https://maps.app.goo.gl/..." },

  fiesta: {
    titulo: "Celebración",
    lugar: "Quinta de Arteaga",
    direccion: "",          // ej.: "Camino ... 1234, Montevideo"
    hora: "17:00 h",
    mapa: "https://maps.app.goo.gl/2dgQp3dQxYNwxY249"
  },

  vestimenta: "Formal",
  // Aclaración debajo de la vestimenta ("" para ocultar)
  vestimentaNota: "Te pedimos no usar blanco, amarillo pastel, champagne ni nude: los tonos claros los reservamos para los novios. ♡",

  // Regalos (dejá la lista vacía [] para ocultar la sección)
  regalos: [
    "Banco UYU 0000000 / Nombre Apellido",
    "Banco USD 0000000 / Nombre Apellido"
  ],

  // Fecha límite para confirmar (texto libre, "" para ocultar)
  confirmarHasta: "Confirmá antes del 20 de febrero",

  // Cronograma: solo los momentos que quieras mostrar (ideal hasta 4).
  // icono: copas, anillos, disco, torta, botella o ramo (dibujos del save the date). También: cena, baile, luna.
  cronograma: [
    { hora: "17:00", titulo: "Bienvenida", icono: "copas",   texto: "Te esperamos para empezar a celebrar." },
    { hora: "17:30", titulo: "Ceremonia",  icono: "anillos", texto: "Empieza puntual: no te pierdas el sí." },
    { hora: "03:00", titulo: "Cierre",     icono: "disco",    texto: "Nos despedimos con el corazón lleno." }   // ← poné la hora real de cierre
  ],

  // ---- Spotify (ver LEEME.md)
  // ID de la playlist: lo que va después de /playlist/ en el link, ej.: open.spotify.com/playlist/37i9dQZF1DX...
  spotifyPlaylistId: "0bi8R6YkS9Aj38BFCPfk5i",
  // Buscador para que los invitados agreguen temas directo (necesita configurar Spotify en Vercel).
  buscadorSpotify: true,
  // Texto del botón de la portada que lleva a "Pedí una canción"
  botonPlaylist: "Playlist Lucas & Agus",
  // Plan B si no configurás el buscador: link de "Invitar colaboradores" de la playlist ("" para ocultar).
  playlist: "",

  frase: "",            // frase opcional al pie, ej. una cita
  fraseAutor: "",

  // ---- Supabase (ver LEEME.md). Si queda vacío, el sitio funciona en modo demo.
  supabaseUrl: "https://qyoqulgrjwulfrweplpx.supabase.co",
  supabaseKey: "sb_publishable_SDOvxobCaHcIDBi0aiJTwA_xVuGhIvg"   // clave "publishable" (pública, NO la secreta)
};
