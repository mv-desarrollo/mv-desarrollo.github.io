/* =========================================================
   Punto de entrada común (todas las páginas):
   <script type="module" src="js/sitio.js?v=…"></script>
   Cada módulo revisa si su elemento existe antes de actuar.
   ========================================================= */
import { MV } from './config.js?v=20261213';
import { montarEncabezado } from './nucleo/encabezado.js?v=20261213';
import { montarPie } from './nucleo/pie.js?v=20261213';
import { iniciarLigasWhatsApp } from './modulos/whatsapp.js?v=20261213';
import { iniciarRevelar } from './modulos/revelar.js?v=20261213';
import { iniciarVideos } from './modulos/videos.js?v=20261213';
import { iniciarFiltros } from './modulos/filtros.js?v=20261213';
import { iniciarContacto } from './modulos/contacto.js?v=20261213';
import { iniciarAmpliarImagen } from './modulos/ampliar-imagen.js?v=20261213';
import { iniciarCatalogo } from './modulos/catalogo.js?v=20261213';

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
