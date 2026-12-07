# Invitación de casamiento: cómo publicarla

Todo es gratis: Vercel (para publicar la página) y Supabase (para guardar las confirmaciones) tienen planes gratuitos que alcanzan de sobra.

## Archivos
- `index.html`: la página (no hace falta tocarla).
- `config.js`: **todos los datos del casamiento.** Es el único archivo que editás.
- `img/`: las 3 fotos de las polaroids. Para cambiarlas, reemplazá los archivos con el mismo nombre.
- `supabase.sql`: crea la base de datos de invitados.
- `panel/`: el panel de los novios (`tu-sitio.vercel.app/panel`).
- `api/spotify/`: el buscador de canciones que agrega temas a tu playlist (funciona solo en Vercel).

## 1. Completar los datos
Abrí `config.js` con cualquier editor de texto (Bloc de notas, TextEdit) y completá nombres, dirección, link exacto de Google Maps, vestimenta, cuentas para regalos y fecha límite para confirmar.

Si abrís `index.html` en el navegador vas a ver la página en **modo demo**. Agregá `?i=prueba` al final de la dirección para probar el formulario.

## 2. Crear la base de datos (Supabase)
1. Creá una cuenta en supabase.com y un proyecto nuevo (región: São Paulo).
2. Andá a **SQL Editor**, pegá todo el contenido de `supabase.sql` y tocá **Run**.
3. Andá a **Project Settings → API Keys**. Copiá la **Project URL** y la clave **publishable** (o *anon*) y pegalas en `config.js` (`supabaseUrl` y `supabaseKey`).
   - **Nunca** uses la clave *secret* / *service_role*, porque esa da acceso total.

## 3. Cargar los invitados
Se carga **una fila por persona** en **Table Editor → personas**:
- `grupo`: las personas con el mismo grupo comparten link, ej.: "Ale y Negro". La invitación y su código se crean solos.
- `nombre`: el nombre completo, ej.: "Alejandra Ripoll".
- `apodo`: cómo la llaman, ej.: "Ale". Se usa en "¿Ale viene?". Si lo dejás vacío, se usa el primer nombre.

Para cargar todos juntos, armá una planilla con las columnas `grupo`, `nombre` y `apodo`, guardala como CSV e importala con *Insert → Import data from CSV*.

Ejemplo:

| grupo | nombre | apodo |
|---|---|---|
| Ale y Negro | Alejandra Ripoll | Ale |
| Ale y Negro | Joaquín Domínguez | Negro |
| Tía Rosa | Rosa Pérez | |

El teléfono de cada grupo (opcional) se completa en la tabla `invitaciones`.

## 4. Publicar la página (Vercel)
1. Creá una cuenta en github.com, luego un repositorio nuevo (ej.: `casamiento`). Tocá *uploading an existing file* y arrastrá **el contenido** de la carpeta (index.html, config.js, la carpeta img, etc.). Después tocá *Commit changes*.
2. Entrá a vercel.com con tu cuenta de GitHub, tocá **Add New → Project**, importá ese repositorio y tocá **Deploy** sin cambiar nada.
3. En *Settings → Domains* podés cambiar el nombre, ej.: `anayjuan.vercel.app` (gratis).
4. Cada vez que edites `config.js` en GitHub, Vercel publica la nueva versión sola en menos de un minuto.

**Alternativa sin GitHub:** en app.netlify.com/drop arrastrás la carpeta y queda publicada al instante (también es gratis). En ese caso, el buscador de Spotify no funciona y se usa el plan B (link a la playlist colaborativa).

## 5. Mandar los links
En Supabase → SQL Editor, corré la consulta 1 de `supabase.sql` (cambiando `TU-SITIO` por tu dirección). Te devuelve el link personal de cada invitado para mandarlo por WhatsApp.

## 6. Panel de los novios
En `tu-sitio.vercel.app/panel`, con contraseña, los novios ven:
- Resumen: cuántos vienen, cuántos no y cuántos faltan responder.
- Lista para la cocina, agrupada por tipo de comida.
- Cada invitación con el estado de cada persona, y botones para copiar el link o mandarlo por WhatsApp con un mensaje armado.
- Mensajes que les dejaron.
- Botón **Descargar planilla**, que baja un archivo para abrir en Excel.

**Elegir la contraseña:** en Supabase → SQL Editor, corré la última línea de la sección "PANEL" de `supabase.sql` (sin los `--` del principio), con la contraseña cambiada. Elegí una que no sea fácil de adivinar y pasásela a los novios.

Si preferís, igual podés ver todo en Supabase (**Table Editor**) o usar las consultas útiles del final de `supabase.sql`.

## 7. Spotify: "Pedí una canción"
Los invitados buscan un tema y lo agregan directo a tu playlist, sin necesitar cuenta de Spotify. Abajo se ve la playlist con su reproductor. Se configura una sola vez, **después de publicar en Vercel**:

1. **Playlist:** creala en Spotify con la cuenta de uno de ustedes. Copiá su link (*Compartir → Copiar link*). El ID es lo que va después de `/playlist/` y antes del `?`. Pegalo en `spotifyPlaylistId` dentro de `config.js`.
2. **App de Spotify:** entrá a developer.spotify.com/dashboard con la misma cuenta y tocá **Create app**.
   - Nombre y descripción: lo que quieras.
   - **Redirect URI:** `https://TU-SITIO.vercel.app/api/spotify/callback` (con tu dirección real).
   - API: marcá **Web API**.
3. **Variables en Vercel:** en tu proyecto, entrá a *Settings → Environment Variables* y cargá:
   - `SPOTIFY_CLIENT_ID` y `SPOTIFY_CLIENT_SECRET`: están en la configuración de la app de Spotify.
   - `SPOTIFY_PLAYLIST_ID`: el mismo ID del paso 1.

   Después, en *Deployments*, tocá **⋯ → Redeploy**.
4. **Conectar tu cuenta:** entrá a `https://TU-SITIO.vercel.app/api/spotify/login` y aceptá con la cuenta dueña de la playlist. Te aparece un código largo. Cargalo en Vercel como `SPOTIFY_REFRESH_TOKEN` y hacé **Redeploy** otra vez. Listo: esa página de conexión se desactiva sola.

Ese código y el *Client Secret* dan acceso a tu Spotify: van solo en Vercel, nunca en `config.js` ni en GitHub.

Spotify cambia cada tanto las reglas para apps nuevas. Si al crear la app o al conectar te aparece algún aviso o error, copialo y lo resolvemos.

**Plan B sin buscador:** poné `buscadorSpotify: false` y pegá en `playlist` el link de *Invitar colaboradores* de la playlist. Los invitados agregan temas desde su propio Spotify.

## Privacidad
Las cuentas bancarias son visibles para cualquiera que tenga el link. La página está marcada para que Google no la indexe. Las respuestas solo se ven desde tu cuenta de Supabase.
