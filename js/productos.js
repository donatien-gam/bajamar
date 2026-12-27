/* =========================================================
   Bajamar · Los 12 productos de la tienda
   Datos tomados de Figma, página 06, "User flow hifi V.4": nombre,
   precio, colores y tallas de cada Tarjeta de producto del Listado,
   y la composición y las medidas de Trunk liso.
   Las descripciones, los cuidados y la composición de los demás
   productos son textos inventados para la marca ficticia (aprobados
   por Donatien el 25 de diciembre).
   Se carga antes que js/tienda.js.
   ========================================================= */

/* Los tres colores de la tienda. "corto" es como aparece en el
   carrito y el resumen ("Talla M · Azul"), igual que en Figma. */
const COLORES = {
  'azul-alberca': { nombre: 'Azul alberca', corto: 'Azul', foto: 'azul' },
  carbon: { nombre: 'Carbón', corto: 'Carbón', foto: 'carbon' },
  concreto: { nombre: 'Concreto', corto: 'Concreto', foto: 'concreto' },
};

/* Los cortes del menú, en el mismo orden y con el mismo número. */
const CORTES = {
  brief: { numero: '01', nombre: 'Brief' },
  trunk: { numero: '02', nombre: 'Trunk' },
  short: { numero: '03', nombre: 'Short' },
  accesorios: { numero: '04', nombre: 'Accesorios' },
};

/* Medidas por corte: la cintura es la misma en los tres y cambia el largo.
   Las de Trunk, de S a XL, son las de Figma (Trunk liso). Las demás son
   inventadas para la marca ficticia, a petición de Donatien
   (25 de diciembre). */
const CINTURAS = { XS: '71–76 cm', S: '76–81 cm', M: '81–86 cm', L: '86–91 cm', XL: '91–97 cm' };
const LARGOS = {
  brief: { XS: '24 cm', S: '25 cm', M: '26 cm', L: '27 cm', XL: '28 cm' },
  trunk: { XS: '40 cm', S: '41 cm', M: '42 cm', L: '43 cm', XL: '44 cm' },
  short: { XS: '45 cm', S: '46 cm', M: '47 cm', L: '48 cm', XL: '49 cm' },
};

/* Cuidados de todos los trajes de baño. */
const CUIDADOS_TRAJE = 'Enjuágalo con agua fría después de la alberca o el mar. Lávalo a mano con jabón suave y sécalo a la sombra. No uses blanqueador, secadora ni plancha.';

/* Cada producto:
   - id: el nombre de su foto en img/productos/ y de su página (producto.html?id=…).
   - colorFoto: el color que se ve en su foto. La página abre en ese color.
   - tallas: en orden; agotada: true va tachada y no se puede elegir.
   - unica: texto cuando no hay tallas (Talla única, Medida única).
   - galeria: solo Trunk liso tiene 4 vistas por color (img/galeria/).
   - tela: composición; tituloTela cambia el título "Tela" si no es tela.
   - Brief liso está agotado y no tiene página: va sin estos textos. */
const PRODUCTOS = [
  {
    id: 'trunk-liso', nombre: 'Trunk liso', corte: 'trunk', precio: 549,
    colores: ['azul-alberca', 'carbon', 'concreto'], colorFoto: 'azul-alberca',
    tallas: [{ talla: 'XS' }, { talla: 'S' }, { talla: 'M' }, { talla: 'L' }, { talla: 'XL', agotada: true }],
    galeria: true,
    tela: 'Composición: 82 % poliamida, 18 % elastano. Grosor medio, secado rápido.',
    descripcion: 'Trunk de color liso, con cintura elástica y cordón para ajustarlo. Un corte cómodo para nadar y para el resto del día.',
    cuidados: CUIDADOS_TRAJE,
  },
  {
    id: 'brief-rayado', nombre: 'Brief rayado', corte: 'brief', precio: 449,
    colores: ['azul-alberca', 'carbon'], colorFoto: 'carbon',
    tallas: [{ talla: 'XS' }, { talla: 'S', agotada: true }, { talla: 'M' }, { talla: 'L' }, { talla: 'XL' }],
    tela: 'Composición: 80 % poliamida, 20 % elastano. Grosor medio, secado rápido.',
    descripcion: 'Brief de rayas horizontales, pegado al cuerpo para nadar con libertad.',
    cuidados: CUIDADOS_TRAJE,
  },
  {
    id: 'short-estampado', nombre: 'Short estampado', corte: 'short', precio: 649,
    colores: ['azul-alberca', 'carbon', 'concreto'], colorFoto: 'concreto',
    tallas: [{ talla: 'S' }, { talla: 'M' }, { talla: 'L' }, { talla: 'XL' }],
    tela: 'Composición: 100 % poliéster. Tela ligera, secado rápido.',
    descripcion: 'Short con estampado pequeño, cintura elástica y cordón para ajustarlo. Suelto, para ir de la alberca a la comida.',
    cuidados: CUIDADOS_TRAJE,
  },
  {
    id: 'trunk-estampado', nombre: 'Trunk estampado', corte: 'trunk', precio: 599,
    colores: ['azul-alberca', 'carbon'], colorFoto: 'carbon',
    tallas: [{ talla: 'XS', agotada: true }, { talla: 'S' }, { talla: 'M', agotada: true }, { talla: 'L' }, { talla: 'XL' }],
    tela: 'Composición: 82 % poliamida, 18 % elastano. Grosor medio, secado rápido.',
    descripcion: 'Trunk con estampado de cuadros, cintura elástica y cordón para ajustarlo.',
    cuidados: CUIDADOS_TRAJE,
  },
  {
    id: 'brief-liso', nombre: 'Brief liso', corte: 'brief', precio: 399, agotado: true,
    colores: ['azul-alberca', 'carbon', 'concreto'], colorFoto: 'carbon',
    tallas: [{ talla: 'XS', agotada: true }, { talla: 'S', agotada: true }, { talla: 'M', agotada: true }, { talla: 'L', agotada: true }, { talla: 'XL', agotada: true }],
  },
  {
    id: 'short-liso', nombre: 'Short liso', corte: 'short', precio: 599,
    colores: ['azul-alberca', 'carbon', 'concreto'], colorFoto: 'concreto',
    tallas: [{ talla: 'S' }, { talla: 'M' }, { talla: 'L' }, { talla: 'XL' }],
    tela: 'Composición: 100 % poliéster. Tela ligera, secado rápido.',
    descripcion: 'Short de color liso, con cintura elástica y cordón naranja para ajustarlo. Suelto y fácil de combinar.',
    cuidados: CUIDADOS_TRAJE,
  },
  {
    id: 'toalla-de-playa', nombre: 'Toalla de playa', corte: 'accesorios', precio: 399,
    colores: ['azul-alberca', 'carbon', 'concreto'], colorFoto: 'azul-alberca',
    tallas: [], unica: 'Talla única',
    tela: 'Composición: 100 % algodón. Tejido de rizo, suave y absorbente.',
    descripcion: 'Toalla de franjas anchas para la playa o la alberca.',
    cuidados: 'Lávala antes del primer uso, con agua fría y colores parecidos. No uses suavizante: le quita absorción.',
  },
  {
    id: 'sandalias', nombre: 'Sandalias', corte: 'accesorios', precio: 349,
    colores: ['azul-alberca', 'carbon'], colorFoto: 'carbon',
    tallas: [{ talla: '23' }, { talla: '24' }, { talla: '25' }, { talla: '26', agotada: true }, { talla: '27' }],
    tituloTela: 'Material',
    tela: 'Composición: banda y suela de EVA.',
    descripcion: 'Sandalias de una sola banda, fáciles de poner y quitar al salir del agua.',
    cuidados: 'Enjuágalas con agua y jabón suave. Sécalas a la sombra y no las dejes dentro del coche al sol.',
  },
  {
    id: 'trunk-rayado', nombre: 'Trunk rayado', corte: 'trunk', precio: 599,
    colores: ['azul-alberca', 'carbon', 'concreto'], colorFoto: 'azul-alberca',
    tallas: [{ talla: 'XS' }, { talla: 'S' }, { talla: 'M' }, { talla: 'L' }, { talla: 'XL', agotada: true }],
    tela: 'Composición: 82 % poliamida, 18 % elastano. Grosor medio, secado rápido.',
    descripcion: 'Trunk de rayas verticales, con cintura elástica y cordón para ajustarlo.',
    cuidados: CUIDADOS_TRAJE,
  },
  {
    id: 'brief-estampado', nombre: 'Brief estampado', corte: 'brief', precio: 449,
    colores: ['azul-alberca', 'carbon'], colorFoto: 'carbon',
    tallas: [{ talla: 'XS' }, { talla: 'S', agotada: true }, { talla: 'M' }, { talla: 'L' }, { talla: 'XL' }],
    tela: 'Composición: 80 % poliamida, 20 % elastano. Grosor medio, secado rápido.',
    descripcion: 'Brief con estampado pequeño, pegado al cuerpo para nadar con libertad.',
    cuidados: CUIDADOS_TRAJE,
  },
  {
    id: 'gorra', nombre: 'Gorra', corte: 'accesorios', precio: 299,
    colores: ['azul-alberca', 'carbon', 'concreto'], colorFoto: 'azul-alberca',
    tallas: [], unica: 'Talla única',
    tela: 'Composición: 100 % algodón. Tela firme.',
    descripcion: 'Gorra de color liso con visera curva, para los días de sol.',
    cuidados: 'Lávala a mano con agua fría y jabón suave. Déjala secar a la sombra para que no pierda su forma.',
  },
  {
    id: 'lentes-de-sol', nombre: 'Lentes de sol', corte: 'accesorios', precio: 499,
    colores: ['azul-alberca', 'carbon', 'concreto'], colorFoto: 'carbon',
    tallas: [], unica: 'Medida única',
    tituloTela: 'Material',
    tela: 'Composición: armazón y micas de policarbonato.',
    descripcion: 'Lentes de sol de armazón mate, ligeros para llevarlos todo el día.',
    cuidados: 'Límpialos con agua y un paño suave. Guárdalos en un estuche para no rayar las micas.',
  },
];

/* Los tres puntos de entrega del checkout (Figma, Selector de punto de entrega). */
const PUNTOS = {
  norte: { nombre: 'Metro Indios Verdes', detalle: 'Norte · Línea 3 · Gustavo A. Madero' },
  centro: { nombre: 'Metro Bellas Artes', detalle: 'Centro · Líneas 2 y 8 · Centro Histórico' },
  sur: { nombre: 'Metro Taxqueña', detalle: 'Sur · Línea 2 · Coyoacán' },
};
