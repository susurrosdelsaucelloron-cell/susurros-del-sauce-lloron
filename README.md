# Susurros del Sauce Llorón

Página web estática y responsive, lista para GitHub y Netlify.

## Publicar en GitHub

1. Crea un repositorio nuevo en GitHub.
2. Sube **todo el contenido de esta carpeta**, incluyendo `assets/`.
3. Confirma que `index.html` quede en la raíz del repositorio.

## Publicar en Netlify

Puedes conectar el repositorio de GitHub o arrastrar esta carpeta directamente a Netlify Drop. No requiere comando de instalación ni de construcción.

Configuración si Netlify la solicita:

- Build command: dejar vacío
- Publish directory: `.`

## Contacto de WhatsApp

Los enlaces usan el prefijo internacional de Bolivia (`591`) y muestran los números locales:

- 67599789
- 71431153

El mensaje se actualiza automáticamente según el servicio elegido. Para editar números o mensajes, modifica `script.js`.

## Espacios de imágenes y futura conexión con Supabase

Cada servicio tiene un panel independiente con un contenedor identificado mediante `data-supabase-gallery`:

- `tarot`
- `henna`
- `bisuteria`
- `esotericos`

Cuando se conecte Supabase, las imágenes obtenidas de Storage pueden renderizarse dentro del contenedor correspondiente. Por ahora se muestran espacios visuales de “Próximamente”; la página no incluye claves ni credenciales.

## Activar Supabase y la administración

La carpeta ya contiene `admin.html`, una página protegida para iniciar sesión, subir imágenes, asignarlas a un servicio, ordenar, ocultar, mostrar y eliminar contenido.

Estado actual: la URL del proyecto y la clave publicable están conectadas y validadas. El esquema todavía debe instalarse ejecutando `supabase-setup.sql`; hasta entonces la página pública conservará los espacios de “Próximamente” y el panel no podrá guardar imágenes.

1. Crea un proyecto en Supabase.
2. Abre **SQL Editor** y ejecuta todo el archivo `supabase-setup.sql`.
3. En **Authentication > Users**, crea el usuario que administrará la página.
4. Copia su UUID o edita la consulta comentada al final de `supabase-setup.sql` con su correo y ejecútala para añadirlo a `admin_users`.
5. La URL y la clave publicable del proyecto ya están configuradas en `supabase-config.js`.
6. Publica nuevamente la carpeta en Netlify y entra directamente a `/admin.html`.

Seguridad:

- No coloques una `secret key` ni una clave `service_role` en estos archivos.
- El navegador utiliza solamente la clave publicable.
- Las políticas RLS incluidas permiten lectura pública únicamente de imágenes activas.
- Las escrituras en la tabla y en Storage requieren sesión y pertenencia a `admin_users`.
- El bucket `service-images` acepta JPG, PNG, WebP o GIF de hasta 6 MB.
- La página pública no muestra enlaces ni referencias al panel administrativo.

## Archivos principales

- `index.html`: contenido y estructura
- `styles.css`: diseño responsive
- `script.js`: selección de servicio y enlaces de WhatsApp
- `gallery.js`: carga las imágenes públicas desde Supabase
- `admin.html`, `admin.css`, `admin.js`: panel de administración
- `supabase-config.js`: URL y clave publicable del proyecto
- `supabase-setup.sql`: tablas, bucket y políticas de seguridad
- `assets/hero-sauce.jpg`: imagen principal original generada para la página
- `netlify.toml`: configuración básica de publicación y seguridad
