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
