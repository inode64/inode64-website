# Página web de INODE64

[Web de INODE64](https://inode64.com) · [Proyectos en GitHub](https://github.com/inode64)

El catálogo de código abierto publica una ficha por proyecto en español e inglés.
Para añadir una herramienta, edita [open-source.json](src/data/open-source.json), guarda su imagen
de 1280 × 640 en `public/open-source/images/<slug>.png` y revisa `/open-source/` y `/open-source/en/`
con `npm run dev`. El campo `guide` apunta a una sección del README en GitHub e `icon` es el trazado (`d`) de un
icono SVG de 24 × 24. `command`, la primera orden que se muestra, es opcional.

## 1. Introducción

### 1.1. Objetivos de la web

Esta web representa la presencia digital de INODE64, ofreciendo información sobre sus servicios, proyectos, colaboradores, blog y recursos. Ha sido diseñada con un enfoque moderno, accesible y responsive.

### 1.2. Tecnologías utilizadas

- **Astro 7**: Framework principal para generación de sitios estáticos.
- **Tailwind CSS 4.3**: Sistema de utilidades CSS para el diseño.
- **TypeScript**: Para tipado estático y mayor mantenibilidad.
- **VS Code**: Editor recomendado para el desarrollo.

### 1.3. Estado del despliegue

La web de producción está disponible en [https://inode64.com](https://inode64.com), en los servidores de INODE64.

---

## 2. Entorno de desarrollo

### 2.1. Software necesario

- Node.js v22.23.4 o superior; `.nvmrc` indica la versión recomendada
- npm v9.6.5 o superior
- PHP 8.4.1 o posterior y Composer, solo para el backend del formulario y sus pruebas (apartado 5.3)

Instalación de las versiones fijadas en `package-lock.json`:

```bash
npm ci
```

Para mostrar los datos de contacto, copiar `.env.template` a `.env` y rellenar las variables de Astro. Sin `.env`, la web
también compila, pero muestra «[dato no disponible]» en lugar del correo y el teléfono y no enlaza WhatsApp:

| Variable                               | Uso                                                                                                                |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `SENDER_CONTACT_EMAIL`, `PHONE_NUMBER` | Correo y teléfono del pie, los textos legales y la página de contacto                                              |
| `PUBLIC_ADDRESS`                       | Dirección postal del pie y los textos legales                                                                      |
| `WHATSAPP_NUMBER`                      | Número del enlace `https://wa.me/`, con prefijo internacional, sin `+` ni espacios                                 |
| `GTAG_NUMBER`                          | Contenedor de Google Tag Manager (`GTM-…`). Vacío o con otro formato, no se carga ni se cita en los textos legales |
| `PUBLIC_HCAPTCHA_SITEKEY`              | Clave pública de hCaptcha (apartado 5.3)                                                                           |
| `PUBLIC_CONTACT_ENDPOINT`              | Destino del formulario; por defecto, `/contact/send.php`                                                           |
| `WEBSITE_URL`                          | Dirección del canal RSS; por defecto, `site` de `astro.config.mjs`                                                 |

El contenedor de Google Tag Manager no tiene etiquetas y la web no pide consentimiento. Antes de añadir una etiqueta de
análisis o de publicidad, hay que pedirlo en el aviso de cookies y actualizar `/cookies/` y `/privacy/`.

### 2.2. Extensiones útiles para VS Code

- Tailwind CSS IntelliSense
- Astro
- Prettier

### 2.3. Como levantar el proyecto localmente

```bash
npm run dev
```

Esto iniciará el servidor de desarrollo en `http://localhost:4321`

### 2.4. Conocimientos recomendados

- HTML, CSS y JavaScript moderno
- Fundamentos de TypeScript
- Uso básico de Tailwind CSS
- Familiaridad con el enfoque de componentes

### 2.5. Estructura del proyecto

```text
├── public/                   # Se copia a la web: favicon, .htaccess, formulario PHP, descargas del blog e imágenes con dirección fija
├── src/                      # Código fuente principal
│   ├── assets/               # Imágenes e iconos que Astro optimiza
│   ├── components/           # Componentes Astro reutilizables
│   ├── config/               # Datos del sitio y metadatos SEO
│   ├── content/              # Entradas del blog (Markdown)
│   ├── data/                 # Archivos JSON con contenido estructurado
│   ├── layouts/              # Layouts base para secciones
│   ├── pages/                # Páginas del sitio (rutas)
│   ├── styles/               # Estilos base y configuración de Tailwind CSS
│   └── utils/                # Funciones compartidas
├── scripts/                  # Optimización de imágenes y comprobación del blog y de la web generada
├── tests/                    # Pruebas
├── astro.config.mjs          # Configuración de Astro
├── composer.json             # Dependencias PHP del formulario
├── tsconfig.json             # Configuración de TypeScript
└── package.json              # Dependencias y scripts
```

### 2.6. Comprobaciones

```bash
npm test              # Imágenes del blog y pruebas
npm run check         # Comprueba los tipos con astro check
npm run format:check  # Comprueba el formato con Prettier
npm run format        # Corrige el formato
```

`npm run build` comprueba además la web generada con `scripts/check-site.js`. Se detiene si un enlace interno lleva a una
página, un archivo o un apartado que no existe, o si el sitemap y la etiqueta `robots` de una página no coinciden.

Las pruebas del formulario necesitan PHP 8.4.1 o posterior y las dependencias de Composer (apartado 5.3). Si el PHP
predeterminado es anterior, indicar otro con `PHP_BINARY=/usr/bin/php8.4 npm test`.

En `.prettierrc`, `astroCompressHTML` debe corresponder a `compressHTML` de `astro.config.mjs` (`"html"` equivale a
`true`). Si no coinciden, dar formato a un archivo puede añadir o quitar espacios en el texto de la web.

---

## 3. Gestión del contenido

### 3.1. Archivos JSON (/src/data/)

Contienen información de servicios, proyectos, preguntas frecuentes, recursos, etc. Son editables y permiten actualizar el contenido fácilmente sin tocar los componentes.

Los campos `image`, `imageName`, `logo` y `screenshot` contienen el nombre, sin extensión, de una imagen de `src/assets/images/`: `partners/`, `services/`, `clients/` y `porfolio/`, respectivamente. Si la imagen no existe, el build se detiene e indica su nombre.

### 3.2. Entradas del blog (/src/content/blog/)

Cada entrada es un archivo `.md` cuyo nombre forma la dirección: `por-que-gentoo.md` se publica en `/blog/por-que-gentoo/`. Para añadir una:

1. Copiar `aa-plantilla.md` con el nombre definitivo.
2. Guardar la portada en `src/assets/images/blog/post/`. Al compilar se crea una copia en JPEG para las redes sociales. Si es un SVG con texto, esa copia usa las fuentes del equipo que compila.
3. Rellenar los metadatos. Son obligatorios `title`, `date` (`AAAA-MM-DD`), `description`, `author`, `image` (nombre de la portada, sin extensión) y `tags`.
4. Escribir los apartados desde el segundo nivel (`##`): el título ya es el encabezado principal de la página. Con cuatro o más, el artículo empieza con un índice que enlaza a cada uno.
5. Guardar en `public/downloads/` los archivos que se puedan descargar y enlazarlos con `<a href="/downloads/archivo.zip" download>`. Los `.php` y `.sh` se guardan como `.txt`, porque el servidor no los sirve; `download="archivo.sh"` les devuelve su nombre.
6. Quitar `isDraft: true` para publicarla. Los borradores no aparecen en la web.
7. Ejecutar `npm test`, que avisa si falta la portada o si una etiqueta no se escribe igual que en las demás entradas (`KVM`, no `kvm`).

`/blog/buscar/` lista todas las entradas publicadas y las filtra en el navegador por título, resumen, fecha y etiquetas; no busca en el texto del artículo. Cada palabra encuentra las que empiezan igual (`src/utils/search.ts`). Al pie de un artículo, una etiqueta enlaza a esa búsqueda si la usa alguna otra entrada.

### 3.3. Configuración del sitio y SEO

`src/config/seo-config.ts` reúne el título y la descripción de cada sección. Una página que no indica `image` ni `robots` usa el logotipo y `index, follow`.

Una página con `noindex` en `robots` debe figurar también en `noindexPages`, en `astro.config.mjs`, para que el sitemap no la incluya. Si falta, el build se detiene.

### 3.4. Enlaces internos

Terminan en barra (`/about/`), también en el blog y en los archivos JSON. Sin ella, Apache responde con una redirección y `npm run dev`, con un error 404. El build rechaza los que no la llevan.

---

## 4. Componentes y estilos

### 4.1. Layouts y componentes

Los `layouts` definen la estructura base de las páginas. Los componentes (`/components/`) encapsulan partes reutilizables como tarjetas, encabezados, formularios, etc.

### 4.2. Uso de Tailwind CSS

Se emplea Tailwind CSS como sistema principal de estilos. Todas las páginas usan clases utilitarias para definir colores, márgenes, tipografía, espaciado y breakpoints. Gracias a su integración con Astro, los estilos son extremadamente rápidos y personalizables.

`src/styles/global.css` define en `@layer base` los estilos de encabezados, párrafos y tablas, y en `@layer components` la clase `running-text` de los artículos y los textos legales (ver `src/components/README.md`).

### 4.3. Principios de diseño responsive

El sitio ha sido diseñado con un enfoque `mobile-first`, adaptándose a cualquier tipo de pantalla mediante los breakpoints de Tailwind (`sm`, `md`, `lg`, `xl`). Todos los layouts y componentes son 100% responsivos.

---

## 5. Formularios y funcionalidades

### 5.1. Formulario de contacto

El formulario está en `src/pages/contact/index.astro` y envía a `/contact/send.php`. El backend utiliza Symfony Mailer y requiere PHP 8.4.1 o posterior con cURL, iconv y OpenSSL. Astro genera la interfaz; el servidor web debe ejecutar el endpoint mediante PHP-FPM.

### 5.2. Validaciones y endpoints

El servidor valida campos, longitudes, aceptación de privacidad, honeypot, origen exacto y hCaptcha. Limita a cinco intentos por IP cada quince minutos mediante un directorio temporal privado y escribible por PHP. La interfaz conserva los datos ante errores y renueva el captcha para reintentar.

### 5.3. Configuración y comprobaciones

Configurar `PUBLIC_HCAPTCHA_SITEKEY` en `.env` antes de compilar. Registrar en hCaptcha los dominios que muestran el formulario. Sin sitekey, la interfaz muestra los medios alternativos de contacto y desactiva el envío. Sin JavaScript también queda desactivado y un aviso pide activarlo.

Las variables de ejecución deben llegar al proceso PHP-FPM; PHP no carga `.env` automáticamente. Si falta alguna de las cuatro primeras o está en blanco, el formulario responde 503:

- `CONTACT_HCAPTCHA_SITEKEY`: la misma sitekey pública usada al compilar.
- `CONTACT_HCAPTCHA_SECRET`: secreto privado de hCaptcha, nunca una variable `PUBLIC_*`.
- `CONTACT_ALLOWED_ORIGINS`: orígenes HTTPS separados por comas, sin barra final, por ejemplo `https://inode64.com,https://www.inode64.com`.
- `MAILER_DSN`: transporte de Symfony. Para un MTA local que acepte correo desde loopback, puede usarse `smtp://127.0.0.1:25?auto_tls=false`; las conexiones a servidores remotos deben usar TLS. Con `sendmail://default`, comprobar que el MTA respeta el remitente de retorno y no lo sustituye por el usuario del proceso PHP.
- `CONTACT_FORM_TO_EMAIL`: destinatario. Si no está definido, se usa `SENDER_CONTACT_EMAIL`; sin ninguno de los dos, el formulario también responde 503.
- `CONTACT_FORM_FROM_EMAIL` y `CONTACT_FORM_FROM_NAME`: remitente. Por defecto, el destinatario e `INODE64`. El correo del visitante se usa como `Reply-To`.

El motivo de cada respuesta 503, los rechazos de hCaptcha y los errores de entrega quedan en el registro de errores de PHP con el prefijo `inode64 contact form:`.

Instalar las dependencias PHP desde la raíz con `composer install --no-dev --prefer-dist --optimize-autoloader`. El DocumentRoot debe ser `dist/`, con `vendor/` y `.env` fuera del acceso público. Configurar un handler PHP para `/contact/send.php`, impedir servir otros archivos PHP como texto y limitar el cuerpo de la petición a 64 KiB. No usar claves de prueba de hCaptcha en producción.

`npm run preview` sirve archivos estáticos y no ejecuta PHP. Para comprobar el backend localmente, después de instalar Composer:

```bash
npm test
```

Las pruebas de `tests/contact.test.mjs` sustituyen hCaptcha y el servidor de correo por otros locales, así que no salen del equipo. Cubren validación, orígenes, configuración ausente, límite de intentos concurrentes, rechazos de hCaptcha y contenido del mensaje. La entrega real requiere una prueba adicional con el MTA y hCaptcha configurados.

---

## 6. Despliegue y mantenimiento

### 6.1. Generación y despliegue de producción

Los cambios de código y documentación, los commits y el `git push` se realizan en el checkout de desarrollo. El checkout del servidor de producción solo recibe cambios mediante `git pull --ff-only`: no editar allí archivos versionados ni crear commits. Antes de actualizar, comprobar que `git status --short` esté limpio. La configuración `.env` y los archivos generados permanecen fuera del control de versiones.

Para compilar la web:

```bash
npm run build
```

Esto genera la carpeta `/dist` con los archivos estáticos. Al terminar, el build comprime los PNG de `public/` y escribe el resultado solo en la carpeta generada, con las mismas rutas: los originales de `public/` no se modifican y `npm run dev` los muestra sin comprimir. Lo hace la integración `scripts/optimize-images.js`.

Puedes hacer una vista previa de producción con:

```bash
npm run preview
```

En producción:

1. Actualizar el checkout con `git pull --ff-only`.
2. Si ha cambiado `package-lock.json`, ejecutar `npm ci`. Si ha cambiado `composer.lock`, repetir el `composer install` del apartado 5.3.
3. Ejecutar `npm test`.
4. Generar la web en una carpeta temporal del mismo sistema de archivos y comprobarla: `npm run build -- --outDir <carpeta>`.
5. Copiar los archivos de la versión anterior que falten en la nueva: `cp -r --update=none dist/_astro <carpeta>/`. Las páginas abiertas o guardadas en caché pueden seguir solicitándolos durante al menos 24 horas.
6. Sustituir `dist/`. Con coreutils 9.5 o posterior, `mv --exchange -T <carpeta> dist` intercambia las dos carpetas sin interrumpir el servicio y conserva la anterior para volver atrás.

`public/.htaccess` se publica con la web. Contiene las redirecciones, también la de `www.inode64.com` a `inode64.com`, y la revalidación del HTML (`Cache-Control: no-cache`); los archivos con hash conservan su caché independiente. Necesita los módulos `alias`, `rewrite`, `headers` y `expires` de Apache y `AllowOverride FileInfo Indexes`: con el valor predeterminado, `None`, Apache ignora el archivo.

### 6.2. Recomendaciones para hosting propio

Desplegado en los propios servidores de INODE64, con las siguientes características:

- Uso de Apache 2.4.x para servir `/dist`
- HTTPS con Let's Encrypt
- Permitido el uso de redirecciones y compresión Gzip/Brotli
- Automatizar el despliegue con Git o CI/CD
- Copias de seguridad diarias y remotas del site

---

## Licencia

El código se distribuye bajo la GNU General Public License, versión 3 o cualquier versión posterior (`GPL-3.0-or-later`). El texto completo está en [LICENSE](LICENSE).

---

## Conclusión

Esta guía proporciona los conocimientos necesarios para gestionar y mantener su sitio web de forma autónoma. Gracias a la estructura clara, el uso de Astro y Tailwind CSS, y una arquitectura centrada en la modularidad y el contenido externo, el proyecto es fácilmente escalable y adaptable a futuras necesidades.

Para cualquier ampliación futura se recomienda seguir las prácticas establecidas aquí y consultar la documentación oficial de Astro y Tailwind.

---

© 2025 - INODE64 | Desarrollado por Roberto Galán
