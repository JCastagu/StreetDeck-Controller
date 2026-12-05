/* =====================================================================
   StreetDeck · js/data.js
   Datos semilla (mock) + utilidades.
   ---------------------------------------------------------------------
   IMPORTANTE: todo lo de este archivo es temporal para que el frontend
   funcione sin backend. Cuando conectes Spring Boot, reemplaza el uso de
   STREETDATA.* por los fetch marcados como "CONECTAR BACKEND" en app.js,
   catalogo.js, cart.js y admin.js.

   La forma de cada producto respeta la entidad com.example.demo.entity.Producto:
   { id, nombre, precio, categoria, marca, talla, stock, urlImagen }
   ===================================================================== */

/* Imagen generada por el servicio de imagenes de Trae.
   Si no hay red, <img onerror> cae al SVG/gradiente de respaldo. */
function streetImg(prompt, size = 'landscape_4_3') {
  return 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=' +
    encodeURIComponent(prompt) + '&image_size=' + size;
}

/* ---------- Helpers de formato ---------- */
const COP = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0
});

function formatCOP(valor) {
  return COP.format(Number(valor) || 0);
}

/* Slug para IDs/clases semánticas */
function slug(str) {
  return String(str)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/* ---------- Catalogos de referencia (filtros del Shop) ---------- */
const STREETDATA_CATALOGOS = {
  categorias: ['Ropa', 'Calzado', 'Decks', 'Trucks', 'Ruedas', 'Accesorios'],
  marcas: ['Monk', 'Santa Cruz', 'Baker', 'Independent', 'Thunder', 'Spitfire'],
  /* Medidas en pulgadas (decks) y tallas (ropa/calzado) */
  tallas: ['7.75"', '8.0"', '8.25"', '8.5"', 'S', 'M', 'L', 'XL', '38', '39', '40', '41', '42'],
  roles: ['cliente', 'admin']
};

/* ---------- Productos (Shop) ----------
   urlImagen: se genera con streetImg para verse bien; en producción vendrá
   de la columna urlImagen de la tabla `productos`. */
const STREETDATA_PRODUCTOS = [
  // ---- Decks ----
  { id: 1, nombre: 'Deck Pro 8.25" Blackout', precio: 289000, categoria: 'Decks', marca: 'Monk', talla: '8.25"', stock: 12,
    urlImagen: streetImg('black skateboard deck with neon green graphic, product photo, dark studio') },
  { id: 2, nombre: 'Deck Classic Cruz 8.0"', precio: 265000, categoria: 'Decks', marca: 'Santa Cruz', talla: '8.0"', stock: 8,
    urlImagen: streetImg('colorful vintage skateboard deck graphic product photo dark background') },
  { id: 3, nombre: 'Deck Baker OG 8.5"', precio: 312000, categoria: 'Decks', marca: 'Baker', talla: '8.5"', stock: 4,
    urlImagen: streetImg('skateboard deck with bold logo product photo studio lighting') },
  { id: 4, nombre: 'Deck Street 7.75" Street', precio: 249000, categoria: 'Decks', marca: 'Monk', talla: '7.75"', stock: 0,
    urlImagen: streetImg('narrow street skateboard deck product photo dark') },

  // ---- Trucks ----
  { id: 5, nombre: 'Trucks Independent Stage 11 139mm', precio: 359000, categoria: 'Trucks', marca: 'Independent', talla: '8.0"', stock: 9,
    urlImagen: streetImg('skateboard trucks metal hardware product photo dark studio') },
  { id: 6, nombre: 'Trucks Thunder Polished 147mm', precio: 335000, categoria: 'Trucks', marca: 'Thunder', talla: '8.25"', stock: 6,
    urlImagen: streetImg('silver skateboard trucks product photo close up dark') },
  { id: 7, nombre: 'Trucks Monk Forged 149mm', precio: 298000, categoria: 'Trucks', marca: 'Monk', talla: '8.5"', stock: 3,
    urlImagen: streetImg('forged skateboard trucks product photo dark background') },

  // ---- Ruedas ----
  { id: 8, nombre: 'Ruedas Spitfire Formula 54mm', precio: 189000, categoria: 'Ruedas', marca: 'Spitfire', talla: '8.0"', stock: 15,
    urlImagen: streetImg('skateboard wheels set of four product photo dark studio') },
  { id: 9, nombre: 'Ruedas Monk Conical 53mm', precio: 165000, categoria: 'Ruedas', marca: 'Monk', talla: '8.0"', stock: 11,
    urlImagen: streetImg('conical skateboard wheels product photo close up') },

  // ---- Ropa ----
  { id: 10, nombre: 'Hoodie Monk Logo Oversize', precio: 219000, categoria: 'Ropa', marca: 'Monk', talla: 'L', stock: 20,
    urlImagen: streetImg('black oversized streetwear hoodie product photo dark studio') },
  { id: 11, nombre: 'Camiseta Santa Cruz Screaming', precio: 129000, categoria: 'Ropa', marca: 'Santa Cruz', talla: 'M', stock: 26,
    urlImagen: streetImg('graphic skate t-shirt product photo dark background') },
  { id: 12, nombre: 'Pantalon Baker Work Denim', precio: 259000, categoria: 'Ropa', marca: 'Baker', talla: 'XL', stock: 7,
    urlImagen: streetImg('baggy work denim pants streetwear product photo dark') },

  // ---- Calzado ----
  { id: 13, nombre: 'Sneakers Monk Suede Pro', precio: 389000, categoria: 'Calzado', marca: 'Monk', talla: '41', stock: 5,
    urlImagen: streetImg('suede skate shoes product photo dark studio') },
  { id: 14, nombre: 'Sneakers Skater Vulc Black', precio: 299000, categoria: 'Calzado', marca: 'Santa Cruz', talla: '42', stock: 9,
    urlImagen: streetImg('black vulcanized skate shoes product photo') },

  // ---- Accesorios ----
  { id: 15, nombre: 'Gorra Monk Snapback', precio: 89000, categoria: 'Accesorios', marca: 'Monk', talla: 'M', stock: 30,
    urlImagen: streetImg('black snapback cap with logo product photo dark') },
  { id: 16, nombre: 'Rodamientos Bronson G3 (Set)', precio: 145000, categoria: 'Accesorios', marca: 'Spitfire', talla: '8.0"', stock: 18,
    urlImagen: streetImg('skateboard bearings set product photo macro dark') },
  { id: 17, nombre: 'Lija Grip Black Griptape', precio: 39000, categoria: 'Accesorios', marca: 'Monk', talla: '8.0"', stock: 40,
    urlImagen: streetImg('black grip tape sheet product photo dark') },
  { id: 18, nombre: 'Cascos Protector Pro', precio: 175000, categoria: 'Accesorios', marca: 'Monk', talla: 'S', stock: 0,
    urlImagen: streetImg('skateboard helmet protection product photo dark studio') }
];

/* ---------- Customizador (piezas por capa) ----------
   Cada capa alimenta el builder "estilo videojuego". */
const STREETDATA_SETUP = {
  tabla: [
    { id: 'tbl-m8', nombre: 'Deck Monk 8.0"', sub: 'Maple 7 capas', precio: 265000, stock: 8, color: '#181d24', graphic: 'monk' },
    { id: 'tbl-m825', nombre: 'Deck Monk 8.25"', sub: 'Maple 7 capas', precio: 289000, stock: 12, color: '#101317', graphic: 'neon' },
    { id: 'tbl-sc', nombre: 'Deck Santa Cruz 8.25"', sub: 'Edición clásica', precio: 305000, stock: 5, color: '#1a1206', graphic: 'cruz' },
    { id: 'tbl-bk', nombre: 'Deck Baker 8.5"', sub: 'Shape ancho street', precio: 312000, stock: 0, color: '#20120f', graphic: 'baker' }
  ],
  lija: [
    { id: 'lija-blk', nombre: 'Lija Negra Grip', sub: 'Grano estándar', precio: 39000, stock: 40, color: '#0c0e10' },
    { id: 'lija-clr', nombre: 'Lija Transparente', sub: 'Deja ver el diseño', precio: 52000, stock: 14, color: '#2a2f36' },
    { id: 'lija-neon', nombre: 'Lija Verde Neón', sub: 'Edición StreetDeck', precio: 58000, stock: 6, color: '#22c55e' }
  ],
  ejes: [
    { id: 'ej-ind', nombre: 'Ejes Independent 139mm', sub: 'Acero forjado', precio: 359000, stock: 9, color: '#c8ced6' },
    { id: 'ej-thu', nombre: 'Ejes Thunder 147mm', sub: 'Ligeros pulidos', precio: 335000, stock: 6, color: '#dfe4ea' },
    { id: 'ej-monk', nombre: 'Ejes Monk Forged', sub: 'Resistencia pro', precio: 298000, stock: 3, color: '#9aa3ad' }
  ],
  ruedas: [
    { id: 'rue-spf', nombre: 'Ruedas Spitfire 54mm', sub: 'Fórmula dura', precio: 189000, stock: 15, color: '#f3d9a4' },
    { id: 'rue-monk', nombre: 'Ruedas Monk 53mm', sub: 'Street all-terrain', precio: 165000, stock: 11, color: '#e7e9ee' },
    { id: 'rue-whi', nombre: 'Ruedas White Cruiser', sub: 'Rodada suave', precio: 172000, stock: 0, color: '#ffffff' }
  ],
  rodamientos: [
    { id: 'rd-brn', nombre: 'Rodamientos Bronson G3', sub: 'Alta velocidad', precio: 145000, stock: 18, color: '#d9b26a' },
    { id: 'rd-abec', nombre: 'Rodamientos ABEC 7', sub: 'Uso diario', precio: 98000, stock: 25, color: '#b7c0c9' },
    { id: 'rd-crm', nombre: 'Rodamientos Cerámicos Pro', sub: 'Máximo rendimiento', precio: 235000, stock: 4, color: '#7dd3fc' }
  ]
};

/* Orden de las capas del customizador */
const STREETDATA_SETUP_ORDER = ['tabla', 'lija', 'ejes', 'ruedas', 'rodamientos'];

/* ---------- Noticias / Drops / Videoparts ---------- */
const STREETDATA_NOTICIAS = [
  { id: 1, tipo: 'Drop', titulo: 'Drop Monk Winter 26 ya disponible', resumen: 'Nueva colección de decks y ropa con gráficos neón. Edición limitada por referencia.', fecha: '2026-12-04', autor: 'StreetDeck', tags: ['monk', 'drop', 'edición limitada'],
    urlImagen: streetImg('streetwear skateboarding drop editorial dark neon', 'landscape_16_9') },
  { id: 2, tipo: 'Evento', titulo: 'Batalla de Spots · Medellín', resumen: 'Encuentro de la comunidad skater en el centro. Inscripciones abiertas en tienda.', fecha: '2026-11-29', autor: 'Comunidad', tags: ['evento', 'medellín', 'street'],
    urlImagen: streetImg('skateboarders street session city colombia dark', 'landscape_16_9') },
  { id: 3, tipo: 'VideoPart', titulo: 'Videopart: Calles de Bogotá', resumen: 'Rodamos con el team Monk por el centro de Bogotá. Fíjate en los spots del video.', fecha: '2026-11-20', autor: 'Team Monk', tags: ['videopart', 'bogotá'],
    urlImagen: streetImg('skateboard video part filming urban stairs dark', 'landscape_16_9') },
  { id: 4, tipo: 'Drop', titulo: 'Restock Independiente Stage 11', resumen: 'Llegaron de nuevo los ejes más pedidos de la tienda. Stock limitado.', fecha: '2026-11-14', autor: 'StreetDeck', tags: ['hardware', 'restock'],
    urlImagen: streetImg('skateboard trucks hardware restock dark product', 'landscape_16_9') },
  { id: 5, tipo: 'Evento', titulo: 'Taller de armado para principiantes', resumen: 'Aprende a armar tu setup desde cero. Cupos limitados, inscripción gratis.', fecha: '2026-11-08', autor: 'StreetDeck', tags: ['taller', 'evento'],
    urlImagen: streetImg('skateboard workshop assembly hands dark workshop', 'landscape_16_9') }
];

/* ---------- Spots / Skateparks (Colombia) ---------- */
const STREETDATA_SPOTS = [
  { id: 1, nombre: 'Parque Skate El Tunal', ciudad: 'Bogotá', descripcion: 'Bowl, rampas y cajón central. Ideal para nivel intermedio.', tipo: 'Skatepark', aprobado: true, tags: ['bowl', 'street', 'iluminado'],
    urlImagen: streetImg('concrete skatepark urban bogota daylight', 'landscape_4_3') },
  { id: 2, nombre: 'Skatepark Belén', ciudad: 'Medellín', descripcion: 'Street plaza con barandas largas y stairset de 5 escalones.', tipo: 'Street', aprobado: true, tags: ['street', 'barandas'],
    urlImagen: streetImg('street skate spot with handrail city medellin', 'landscape_4_3') },
  { id: 3, nombre: 'Manga Skate Zone', ciudad: 'Cartagena', descripcion: 'Rampa costera, mejor horario al atardecer.', tipo: 'Rampa', aprobado: true, tags: ['rampa', 'vista'],
    urlImagen: streetImg('skateboard ramp near coast cartagena sunset', 'landscape_4_3') },
  { id: 4, nombre: 'Plaza Santo Domingo', ciudad: 'Cali', descripcion: 'Losa lisa, buenas líneas para flatground y manual.', tipo: 'Street', aprobado: true, tags: ['flatground', 'manual'],
    urlImagen: streetImg('urban plaza smooth pavement city cali colombia', 'landscape_4_3') },
  { id: 5, nombre: 'Parque La Florida', ciudad: 'Barranquilla', descripcion: 'Combinación de bowl y street, muy concurrido los fines de semana.', tipo: 'Skatepark', aprobado: false, tags: ['bowl', 'comunidad'],
    urlImagen: streetImg('skatepark bowl combination concrete park city', 'landscape_4_3') },
  { id: 6, nombre: 'Skatepark La Loma', ciudad: 'Pereira', descripcion: 'Pendiente suave con bancos y escaleras. Propuesta de la comunidad.', tipo: 'Street', aprobado: false, tags: ['bancos', 'propuesto'],
    urlImagen: streetImg('urban stairs and ledges skate spot hillside city', 'landscape_4_3') }
];

/* ---------- Galeria de la comunidad ---------- */
const STREETDATA_GALERIA = [
  { autor: '@juan_sk8', pie: 'Kickflip en El Tunal', urlImagen: streetImg('skateboarder kickflip urban park dark neon', 'square') },
  { autor: '@maria_grind', pie: '50-50 en la baranda', urlImagen: streetImg('skateboarder grinding handrail night city', 'square') },
  { autor: '@team_monk', pie: 'Sesión de team', urlImagen: streetImg('skate team session group urban dark', 'square') },
  { autor: '@sebas', pie: 'Ollie sobre el set', urlImagen: streetImg('skateboarder ollie over stairs urban dark', 'square') },
  { autor: '@laura_ride', pie: 'Cruising costero', urlImagen: streetImg('skateboarder cruising coastal road sunset', 'square') }
];

/* ---------- Pedidos / Taller (vista admin) ---------- */
const STREETDATA_PEDIDOS = [
  { id: 'SD-1041', cliente: 'Juan Pérez', ciudad: 'Bogotá', total: 654000, estado: 'Recibido', taller: true, items: 2, fecha: '2026-12-05' },
  { id: 'SD-1040', cliente: 'María Gómez', ciudad: 'Medellín', total: 289000, estado: 'En armado', taller: true, items: 5, fecha: '2026-12-05' },
  { id: 'SD-1039', cliente: 'Sebastián Díaz', ciudad: 'Cali', total: 448000, estado: 'Enviado', taller: false, items: 3, fecha: '2026-12-04' },
  { id: 'SD-1038', cliente: 'Laura Ríos', ciudad: 'Cartagena', total: 129000, estado: 'Enviado', taller: false, items: 1, fecha: '2026-12-03' }
];

/* Estados de pedido definidos por el documento */
const STREETDATA_ESTADOS_PEDIDO = ['Recibido', 'En armado', 'Enviado'];

/* ---------- Usuarios (vista admin) ---------- */
const STREETDATA_USUARIOS = [
  { id: 1, nombres: 'Juan', apellidos: 'Pérez', email: 'juan@skater.co', rol: 'cliente' },
  { id: 2, nombres: 'María', apellidos: 'Gómez', email: 'maria@skater.co', rol: 'cliente' },
  { id: 3, nombres: 'Admin', apellidos: 'StreetDeck', email: 'admin@streetdeck.co', rol: 'admin' },
  { id: 4, nombres: 'Sebastián', apellidos: 'Díaz', email: 'sebas@skater.co', rol: 'cliente' }
];

/* ---------- Anuncios del marquee ---------- */
const STREETDATA_MARQUEE = [
  'Nuevo Drop Monk Winter 26',
  'Envíos a toda Colombia',
  'Servicio de armado en taller',
  'Skatepark Spots · Bogotá / Medellín / Cali',
  'Asesoría de medidas con el Chatbot Skate'
];

/* Exponer globalmente (vanilla, sin build step) */
window.STREETDATA = {
  catalogos: STREETDATA_CATALOGOS,
  productos: STREETDATA_PRODUCTOS,
  setup: STREETDATA_SETUP,
  setupOrder: STREETDATA_SETUP_ORDER,
  noticias: STREETDATA_NOTICIAS,
  spots: STREETDATA_SPOTS,
  galeria: STREETDATA_GALERIA,
  pedidos: STREETDATA_PEDIDOS,
  estadosPedido: STREETDATA_ESTADOS_PEDIDO,
  usuarios: STREETDATA_USUARIOS,
  marquee: STREETDATA_MARQUEE,
  formatCOP,
  slug,
  streetImg
};
