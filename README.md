# Sitio web — M&V Desarrollo y Productividad Empresarial

Sitio estático publicado con **GitHub Pages** (gratis, con HTTPS) en el dominio propio https://mv-desarrollo.com (DNS en Cloudflare; la liga antigua mv-desarrollo.github.io redirige sola)

| Archivo | Para qué sirve |
|---|---|
| `index.html` | Inicio: portada con video, servicios, sectores, normas, nosotros, equipo, nuestro camino, formación y contacto |
| `metodologia.html` | Metodología de trabajo en las implementaciones (8 pasos) |
| `normas.html` | Definición de cada norma (qué es, a quién aplica, beneficios), con filtros por categoría |
| `formacion.html` | Modalidades, catálogo de cursos con buscador y políticas de cursos abiertos |
| `verificar.html` | Verificación de constancias (consulta el registro en Google Sheets vía Apps Script) |
| `cursos.html` / `curso.html` | Cursos: lista y visor protegido de presentaciones (diapositivas como imágenes, sin copiar ni descargar) |
| `aviso-privacidad.html` | Aviso de privacidad |
| `js/config.js` | **Datos editables**: WhatsApp, correo, ubicación, Facebook, Instagram, LinkedIn y URL de la API |
| `js/sitio.js` | Punto de entrada común (módulo ES): monta encabezado, pie y comportamientos |
| `js/nucleo/` | Encabezado, pie, menú (`enlaces.js`), iconos y utilidades (JSONP, escape de HTML) |
| `js/modulos/` | Comportamientos: videos, aparición, filtros, contacto, catálogo, ampliar imagen |
| `js/paginas/` | Código propio de cada página (verificación, constancia, cursos) |
| `js/cursos/` | Cursos: API, visor de diapositivas y protección del contenido |
| `css/base.css` | Colores (azul marino `#04234A` + dorado `#C5923C`), tipografías, botones y utilidades |
| `css/layout.css` · `css/componentes.css` | Encabezado/pie y piezas compartidas (portadas, CTA, filtros) |
| `css/paginas/` | Estilos de cada página |
| `video/` | Videos de fondo (MP4 H.264, sin audio) y su imagen de portada `.webp` |
| `img/` | Logotipo, fotos del equipo, infografía y fondo de la constancia |
| `fonts/` | Tipografías alojadas en el sitio (Montserrat, Lato, Great Vibes, Tinos — licencia OFL) |
| `js/vendor/` | Librerías para la constancia: QRious 4.0.2 y jsPDF 4.2.1 (alojadas aquí, sin CDN) |
| `docs/` | Ficha de registro para cursos abiertos (Word) |

## Cambios frecuentes
- **Agregar Facebook / Instagram / LinkedIn:** edita `js/config.js` y pega la URL entre comillas. Se muestran solos en la barra superior y el pie.
- **Cambiar un video:** reemplaza el archivo en `video/` conservando el mismo nombre (MP4, H.264, sin audio, idealmente < 3 MB). Si cambias la escena, reemplaza también la imagen `.webp` con el mismo nombre.
- Después de cambiar CSS o JS, cambia el número de versión `?v=AAAAMMDD` en **todos** los archivos (HTML y los `import` de `js/`), por ejemplo:
  `grep -rl "v=20261211" . | xargs sed -i 's/v=20261211/v=20261215/g'`. Así ningún navegador se queda con código viejo.
- **Agregar una sección al menú:** edita `js/nucleo/enlaces.js`.
- Cada cambio que guardes en GitHub se publica en 1–2 minutos.

## Cursos (administración)
Se administran en la pestaña **Cursos** de la hoja de constancias: título, descripción, norma,
liga de la presentación en Google Drive (PowerPoint o Presentaciones de Google), Publicado (Sí/No)
y orden. Menú **Constancias M&V → Cursos → Publicar / actualizar cursos**
convierte las diapositivas en imágenes privadas. Se actualiza solo cuando se usa ese menú (cambiaste la liga
o subiste una nueva versión del archivo en Drive).
La liga de cada curso es `curso.html?id=<ID>`.

### Accesos (quién puede ver cada curso)
Todos los cursos están bloqueados. La pestaña **Accesos** tiene una fila por clave:
Curso · Clave · Correo · Accesos · Generada · Primer ingreso · Vence · Último ingreso · Estado.
- **Generar claves:** menú **Constancias M&V → Cursos → Generar claves de acceso**. Llena las filas que
  tienen curso y no tienen clave, o pregunta el curso y cuántas claves crear. Cada clave es de **un solo uso**.
- **Primera vez:** la persona escribe la clave → registra su correo → recibe un código de verificación
  (vence en 15 min) → entra. El correo queda ligado a la clave y el acceso dura **30 días** desde ese día.
- **Después:** "Introducir correo" → código de verificación → entra (el contador "Accesos" sube en cada ingreso).
- **Quitar acceso:** pon "Bloqueado" en Estado. **Dar acceso sin clave de un uso:** captura curso, una clave y el correo a mano.
- Los correos salen de **mvemsoporte@gmail.com** mediante el Apps Script «Remitente correos M&V (no borrar)»
  de esa cuenta; solo acepta peticiones firmadas por el Apps Script de la hoja.

## Formulario de contacto
No guarda datos: arma el mensaje y lo abre en WhatsApp (o en el correo) del usuario para que lo envíe.
Se puede preseleccionar la norma o el servicio con la URL: `index.html?norma=ISO%209001#contacto`.

## Seguridad
- Aquí solo vive el diseño. Los datos de los participantes están en la hoja privada de Google; la página solo recibe los datos de **una** constancia cuando alguien escribe su código exacto.
- No se cargan scripts ni fuentes de terceros (todo está en el repositorio).
