/* =========================================================
   Punto de entrada común (todas las páginas):
   <script type="module" src="js/sitio.js?v=…"></script>
   Cada módulo revisa si su elemento existe antes de actuar.
   ========================================================= */
import { MV } from './config.js';
import { montarEncabezado } from './nucleo/encabezado.js';
import { montarPie } from './nucleo/pie.js';
import { iniciarLigasWhatsApp } from './modulos/whatsapp.js';
import { iniciarRevelar } from './modulos/revelar.js';
import { iniciarVideos } from './modulos/videos.js';
import { iniciarFiltros } from './modulos/filtros.js';
import { iniciarContacto } from './modulos/contacto.js';
import { iniciarAmpliarImagen } from './modulos/ampliar-imagen.js';
import { iniciarCatalogo } from './modulos/catalogo.js';

const pagina = document.body.getAttribute('data-pagina') || 'inicio';

montarEncabezado(MV, pagina);
montarPie(MV);
iniciarLigasWhatsApp(MV);
iniciarRevelar();
iniciarVideos();
iniciarFiltros();
iniciarContacto(MV);
iniciarAmpliarImagen();
iniciarCatalogo();
