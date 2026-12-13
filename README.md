# Elantris · Atlas de lectura

Guía de lectura estática para Diego y Brisa.

## GitHub Pages

1. Crea un repositorio nuevo en GitHub (por ejemplo, `elantris-atlas`).
2. Extrae el ZIP y sube **el contenido** de la carpeta a la raíz del repositorio, incluida la carpeta `art`, el archivo `profiles.enc` y `.nojekyll`.
3. En Settings → Pages, selecciona **Deploy from a branch**, rama `main`, carpeta `/ (root)` y Save.
4. Cuando GitHub termine el despliegue, abre la dirección que muestra Pages.

No se necesita servidor ni dependencias. El avance y las notas se conservan por perfil y navegador; no se sincronizan entre dispositivos.

## Fotografías de perfil

Las fotos no se guardan como imágenes en el repositorio. Están en `profiles.enc`, cifradas con AES-256-GCM y una clave derivada mediante PBKDF2-SHA-256 (600 000 iteraciones, sal y nonce aleatorios). La contraseña se entrega por separado y no está en este ZIP. El navegador descifra localmente al pulsar «Desbloquear fotos de perfil». Sin contraseña, se muestran iniciales.

No publiques la contraseña ni las fotografías originales. Se requiere HTTPS (GitHub Pages) para el descifrado. El acceso al resto de la guía es público; los perfiles son independientes, pero no constituyen cuentas autenticadas.

## V2.0 — Atlas visual y club
- Mapa interactivo con tres mapas de la edición, puntos aproximados y ampliación.
- Red de vínculos y coincidencias en capítulos leídos; cronología en orden narrativo.
- Galería con interpretaciones ambientales generadas con IA, recursos originales y enlaces.
- Spotify integrado, instalación PWA y descarga offline opcional.

### Habilitar Supabase
1. Crea un proyecto gratuito en https://supabase.com/dashboard. En Authentication > Users, crea dos usuarios (Diego y Brisa) con correos y contraseñas propias. Deshabilita el registro público de usuarios en Auth.
2. Ejecuta `supabase-setup.sql` en SQL Editor. Al final, ejecuta las dos sentencias comentadas sustituyendo los UUID por los User UID de las dos cuentas.
3. Cambia `cloud-config.js`: `url` por el Project URL HTTPS, `publishableKey` por la clave pública `sb_publishable_...`. No uses una clave secret/service_role ni publiques datos privados.
4. Abre Club y nube, inicia sesión con el perfil correspondiente. Los datos se sincronizan automáticamente y el servidor evita actualizaciones concurrentes mediante la revisión.
5. Prueba que las cuentas solo leen su propio estado, y que los comentarios se filtran por menor avance. El usuario con perfil sin autenticación no puede leer datos en Supabase.

No se guardan contraseñas. La sesión puede restaurarse al recargar, y se cierra al cambiar de perfil o cerrar sesión. Las notas previas siguen almacenadas localmente por perfil en cada navegador como en la versión 1; no equivalen a una cuenta privada en un dispositivo compartido.

### V2.1 — Sincronización y fotos
Con Club y nube autenticado, el progreso y las notas se sincronizan al guardar, al iniciar sesión, cuando vuelve la conexión y periódicamente mientras la página está visible. Se combinan cambios de campos independientes; los conflictos del mismo campo requieren elegir versión. Se usa la revisión de la fila para evitar sobrescrituras concurrentes. La sesión puede recordarse en un dispositivo personal si el lector marca la opción; en otro caso se restaura solamente en la pestaña.
Las fotos se obtienen de `public.atlas_avatars` con políticas RLS limitadas a los dos miembros verificados. Se muestran como URLs de objeto en memoria, no se cachean en GitHub ni se guardan localmente. El archivo `profiles.enc` sigue disponible para desbloqueo manual. El esquema de avatares está en `supabase-avatars.sql`; cargar las imágenes en la base de datos privada, nunca en el repositorio.
