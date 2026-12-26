'use strict';
/* === app.js === */
// ======================================================================
// MIS FINANZAS TRACKER — app.js (versión unificada)
// ----------------------------------------------------------------------
// Proyecto: index.html (estructura) · styles.css (estilos) · app.js (lógica)
//
//  1. Datos y utilidades
//  2. Ilustraciones
//  3. Persistencia y migración de módulos anteriores
//  4. Cálculos
//  5. Actualización de pantalla (inicio)
//  6. Formularios
//  7. Ingresos y gastos
//  8. Sobres de ahorro
//  9. Metas de ahorro
// 10. Presupuestos mensuales
// 11. Deudas, cuotas y pagos
// 12. Categorías y estadísticas
// 13. Calendario
// 14. Asistente financiero
// 15. Inicio
// ======================================================================


// ----------------------------------------------------------------------
// 1. DATOS Y UTILIDADES
// ----------------------------------------------------------------------

const STORAGE_KEY = 'misFinanzasTracker';
const CATEGORIAS = ['Alimentación','Transporte','Gustos','Comunicación','Servicios','Vivienda','Salud','Compras','Entretenimiento','Educación','Deudas y cuotas','Lulu','Otros'];
const SUBCATEGORIAS = {
  'Alimentación': ['Vital','Carnicería','Pollería','Verdulería','Kiosco','Supermercado','Almacén','Hamburguesitas','Mostaza',"McDonald's",'Doña Teo','Sonrry','Otros'],
  'Transporte': ['Uber','Remis','SAETA','Taxi','Combustible','Otros'],
  'Gustos': ['Grido','Gaseosas','Jugos','Otros'],
  'Comunicación': ['Abono Claro','Otros'],
  'Servicios': ['Luz','Agua','Gas','Internet','Teléfono','Otros'],
  'Vivienda': ['Alquiler','Expensas','Mantenimiento','Otros'],
  'Salud': ['Nobis obra social','Farmacia','Consulta médica','Estudios','Otros'],
  'Compras': ['Ropa','Tecnología','Hogar','Otros'],
  'Entretenimiento': ['Cine','Juegos','Salidas','Otros'],
  'Educación': ['Cursos','Materiales','Otros'],
  'Deudas y cuotas': ['Tarjeta','Préstamo','GOcuotas','Cuota','Otros'],
  'Lulu': ['Gastos con Lulu','Regalos','Salidas juntos','Comidas juntos','Otros'],
  'Otros': ['Naranja X','Varios']
};
const EMOJIS_CATEGORIA = {
  'Alimentación':'🍔','Transporte':'🚌','Servicios':'💡','Vivienda':'🏠','Salud':'🏥',
  'Compras':'🛍️','Entretenimiento':'🎮','Educación':'📚','Deudas y cuotas':'💳','Lulu':'💑','Otros':'📦',
  'Gustos':'🍦','Comunicación':'📱'
};
// Emoji de cada comercio o subcategoría (se usa cuando no hay logo disponible).
const EMOJIS_SUBCATEGORIA = {
  'vital':'🛒','carniceria':'🥩','polleria':'🍗','verduleria':'🥬','kiosco':'🍬','supermercado':'🛒','almacen':'🏪',
  'grido':'🍦','gaseosas':'🥤','jugos':'🧃','remis':'🚖','taxi':'🚖','uber':'🚕','saeta':'🚌','combustible':'⛽',
  'abono claro':'📱','nobis obra social':'🏥','farmacia':'💊','consulta medica':'🩺','estudios':'🔬',
  'ali':'🏪','soraya':'🏪','hamburguesitas':'🍔','mostaza':'🍔',"mcdonald's":'🍟','dona teo':'🍽️','sonrry':'🍽️',
  'luz':'💡','agua':'💧','gas':'🔥','internet':'🌐','telefono':'📞',
  'alquiler':'🔑','expensas':'🏢','mantenimiento':'🔧',
  'ropa':'👕','tecnologia':'💻','hogar':'🛋️',
  'cine':'🎬','juegos':'🎮','salidas':'🎉',
  'cursos':'🎓','materiales':'✏️',
  'tarjeta':'💳','prestamo':'🏦','gocuotas':'🧾','cuota':'🧾',
  'gastos con lulu':'💑','regalos':'🎁','salidas juntos':'🌹','comidas juntos':'🍝',
  'naranja x':'🟠','claro':'📱'
};
function quitarAcentos(t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(); }
const EMOJIS_PESTANA = {inicio:'🏠',deudas:'💳',objetivos:'🎯',asistente:'🤖',estadisticas:'📊'};
function emojiCategoria(categoria) { return EMOJIS_CATEGORIA[categoria] || '📦'; }
// Ícono de un movimiento: sale de lo que dice la descripción; si no se reconoce, de la subcategoría y por último de la categoría.
const REGLAS_ICONO = [
  // ingresos y ajustes
  [/ajuste de saldo|ajuste/, '⚖️'], [/aguinaldo/, '🎉'], [/rendimiento|interes|intereses/, '📈'],
  [/sueldo|salario|haberes|honorarios/, '💼'], [/reintegro|reembolso|devolucion/, '↩️'],
  [/ingreso recibido|transferencia recibida|te transfirio|cobro|deposito/, '📥'], [/venta/, '🏷️'],
  // lo que se compra (antes que "pago de cuota" y "transferencia", para que mande el producto)
  [/spotify|musica/, '🎵'], [/netflix|youtube|disney|hbo|prime video|star\+/, '📺'],
  [/claro|personal|movistar|abono|recarga|celular|iphone/, '📱'], [/\bluz\b|edesur|edenor|epec|electricidad/, '💡'],
  [/\bagua\b|aysa|cooperativa/, '💧'], [/\bgas\b|metrogas|camuzzi/, '🔥'], [/internet|fibertel|telecentro|wifi/, '🌐'],
  [/alquiler/, '🔑'], [/expensas/, '🏢'],
  [/uber|cabify|remis|taxi/, '🚕'], [/saeta|colectivo|bondi|\bsube\b|tren|subte|pasaje/, '🚌'],
  [/nafta|combustible|\bypf\b|shell|axion|gnc/, '⛽'], [/peaje/, '🛣️'], [/estacionamiento|cochera/, '🅿️'],
  [/asado|carniceria|\bcarne\b/, '🥩'], [/pollo|polleria/, '🍗'], [/verdura|verduleria|fruta/, '🥬'],
  [/panaderia|factura|medialuna|\bpan\b/, '🥐'], [/kiosco|golosina|alfajor|chicle/, '🍬'],
  [/cafeteria|cafe\b|cortado|submarino/, '☕'], [/helado|grido|heladeria/, '🍦'], [/pizza|pizzeria/, '🍕'],
  [/hamburguesa|mostaza|mcdonald|burger|lomito/, '🍔'], [/sanwi|sandwich|sanguche|tostado|\bpancho/, '🥪'],
  [/empanada/, '🥟'], [/sushi/, '🍣'], [/gaseosa|coca|jugo/, '🥤'], [/cerveza|birra|vino|fernet|trago|bar\b/, '🍻'],
  [/comida|cena|almuerzo|restaurante|resto\b|delivery|pedidos ya|rappi|cancha de comida/, '🍽️'],
  [/supermercado|super\b|vital|chino|almacen|coto|carrefour|\bdia\b|mercado/, '🛒'],
  [/cancha|futbol|padel|tenis|partido/, '⚽'], [/gimnasio|\bgym\b|crossfit/, '🏋️'], [/cine|pelicula|teatro/, '🎬'],
  [/boliche|salida|previa|fiesta/, '🎉'], [/steam|playstation|\bpsn\b|xbox|juego|nintendo/, '🎮'],
  [/peluqueria|barberia|corte de pelo/, '💈'], [/secador|plancha de pelo/, '💇'],
  [/farmacia|remedio|medicamento|ibuprofeno/, '💊'], [/medico|consulta|dentista|odontologo|turno medico|estudios/, '🩺'],
  [/obra social|prepaga|nobis|osde|swiss/, '🏥'], [/ropa|remera|zapatilla|campera|jean|buzo|calzado/, '👕'],
  [/bici|bicicleta/, '🚲'], [/notebook|compu|auricular|tecnologia|cargador|mouse|teclado/, '💻'],
  [/regalo|cumple/, '🎁'], [/mascota|veterinaria|perro|gato|alimento balanceado/, '🐾'],
  [/curso|clase|facultad|universidad|libro|colegio|cuota escolar/, '🎓'], [/mama|madre/, '👩'], [/papa|padre/, '👨'],
  [/prestamo/, '🏦'], [/tarjeta|naranja|visa|mastercard/, '💳'],
  // lo genérico, al final
  [/pago de cuota|cuota|pago:|pago a|pago de/, '🧾'], [/transferencia|transfer/, '💸'], [/retiro|extraccion|cajero/, '🏧']
];
function emojiMovimiento(m) {
  if (!m) return '📦';
  const texto = quitarAcentos(`${m.nombre || ''} ${m.descripcion || ''}`).toLowerCase();
  const reglas = m.tipo === 'ingreso' ? REGLAS_ICONO.slice(0, 7) : REGLAS_ICONO.slice(0, 1).concat(REGLAS_ICONO.slice(7));
  const regla = texto.trim() && reglas.find(r => r[0].test(texto));
  if (regla) return regla[1];
  if (m.tipo === 'ingreso') return '💰';
  return EMOJIS_SUBCATEGORIA[quitarAcentos(m.subcategoria)] || emojiCategoria(m.categoria);
}

// Logos de marcas para identificar visualmente comercios y medios de pago.
// Se cargan desde sus recursos web; si alguno no responde, se muestra un emoji alternativo.
// Solo se usa el nombre: el ícono lo pone mejoras.js (MARCA_A_ICONO).
const LOGOS_MARCA = {
  uber: { alt: 'Uber' }, mostaza: { alt: 'Mostaza' }, gocuotas: { alt: 'GOcuotas' }, naranjax: { alt: 'Naranja X' },
  saeta: { alt: 'SAETA' }, vital: { alt: 'Vital' }, grido: { alt: 'Grido' }, claro: { alt: 'Claro' }
};
function claveMarcaMovimiento(m) {
  const texto = `${m?.subcategoria || ''} ${m?.nombre || ''}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (texto.includes('uber')) return 'uber';
  if (texto.includes('mostaza')) return 'mostaza';
  if (texto.includes('gocuotas') || texto.includes('go cuotas')) return 'gocuotas';
  if (texto.includes('naranja x') || texto.includes('naranjax')) return 'naranjax';
  if (texto.includes('saeta')) return 'saeta';
  if (/\bvital\b/.test(texto)) return 'vital';
  if (/\bgrido\b/.test(texto)) return 'grido';
  if (/\bclaro\b/.test(texto)) return 'claro';
  return '';
}
function iconoMovimientoHTML(m, iconoAlternativo) {
  const marca = claveMarcaMovimiento(m);
  const dc = escapar(m?.tipo === 'ingreso' ? '__ingreso' : m?.tipo === 'gasto' ? (m.categoria || '__otro') : '__otro');
  if (!marca) return `<span class="movement-art emoji-art" data-cat="${dc}">${emojiMovimiento(m)}</span>`;
  const logo = LOGOS_MARCA[marca];
  return `<span class="movement-art brand-logo-art" title="${logo.alt}" data-cat="${dc}"></span>`;
}
// Reconoce comercios conocidos para ponerles categoría y subcategoría solos.
// 'marca' = también se busca en todo el texto del comprobante (nombres propios); el resto, solo en el concepto.
const REGLAS_CLASIFICACION = [
  { re: /\buber\b/, categoria: 'Transporte', sub: 'Uber', marca: true },
  { re: /\bsaeta\b/, categoria: 'Transporte', sub: 'SAETA', marca: true },
  { re: /\bremis\b/, categoria: 'Transporte', sub: 'Remis' },
  { re: /\bvital\b/, categoria: 'Alimentación', sub: 'Vital', marca: true },
  { re: /carniceria/, categoria: 'Alimentación', sub: 'Carnicería' },
  { re: /polleria/, categoria: 'Alimentación', sub: 'Pollería' },
  { re: /verduleria/, categoria: 'Alimentación', sub: 'Verdulería' },
  { re: /\bkiosc?[ok]o?\b|\bkiosko\b/, categoria: 'Alimentación', sub: 'Kiosco' },
  { re: /\bmostaza\b/, categoria: 'Gustos', sub: 'Mostaza', marca: true },
  { re: /\bmc\s?donald'?s?\b/, categoria: 'Gustos', sub: "McDonald's", marca: true },
  { re: /\bgrido\b/, categoria: 'Gustos', sub: 'Grido', marca: true },
  { re: /\bgaseosas?\b/, categoria: 'Gustos', sub: 'Gaseosas' },
  { re: /\bjugos?\b/, categoria: 'Gustos', sub: 'Jugos' },
  { re: /\bclaro\b/, categoria: 'Comunicación', sub: 'Abono Claro' },
  { re: /\b(abono|recarga|factura)\s+claro\b|\bclaro\s+(argentina|abono|recarga|pay|movil)\b/, categoria: 'Comunicación', sub: 'Abono Claro', marca: true },
  { re: /\bnobis\b/, categoria: 'Salud', sub: 'Nobis obra social', marca: true },
  { re: /farmacia/, categoria: 'Salud', sub: 'Farmacia', marca: true }
];
function clasificarGasto(concepto, textoComprobante = '') {
  const c = quitarAcentos(concepto);
  const t = quitarAcentos(textoComprobante);
  const regla = REGLAS_CLASIFICACION.find(r => r.re.test(c)) || REGLAS_CLASIFICACION.find(r => r.marca && r.re.test(t));
  return regla ? { categoria: regla.categoria, subcategoria: regla.sub } : { categoria: '', subcategoria: '' };
}
function movimientoVinculadoDeuda(m) { return !!m.movimientoDeudaId || datos.deudas.some(d => (d.cuotas || []).some(c => String(c.movimientoId) === String(m.id))); }
function actualizarSubcategoriasGasto(categoria, seleccionada = '') {
  const select = document.getElementById('f-subcategoria');
  if (!select) return;
  const opciones = SUBCATEGORIAS[categoria] || ['Otros'];
  select.innerHTML = opciones.map(x => `<option value="${escapar(x)}" ${x===seleccionada?'selected':''}>${escapar(x)}</option>`).join('');
}

let datos;
try {
  datos = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
} catch (_) {
  datos = {};
}

datos = {
  disponible: 0,
  sobres: [],
  movimientos: [],
  deudas: [],
  metas: [],
  presupuestos: {},
  migrado: {},
  ...datos
};

let calendarioMes = new Date().getMonth();
let calendarioAnio = new Date().getFullYear();
let fechaSeleccionada = fechaLocal();
let indiceEventosCalendario = new Map();
let filtroDeudas = 'todos';
let alEnviarFormulario = null;
let contadorId = 0;

function idUnico() {
  contadorId = (contadorId + 1) % 1000;
  return Date.now() * 1000 + contadorId;
}

function fechaLocal(fecha = new Date()) {
  return [
    fecha.getFullYear(),
    String(fecha.getMonth() + 1).padStart(2, '0'),
    String(fecha.getDate()).padStart(2, '0')
  ].join('-');
}

function formato(valor) {
  return '$' + Number(valor || 0).toLocaleString('es-AR', { minimumFractionDigits: Number.isInteger(Math.round(Number(valor || 0) * 100) / 100) ? 0 : 2, maximumFractionDigits: 2 });
}

function escapar(texto) {
  return String(texto).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function redondear(n) {
  return Math.round(n * 100) / 100;
}

function parseImporte(texto) {
  let s = String(texto == null ? '' : texto).trim().replace(/[$\s]/g, '');
  if (!s) return NaN;
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  return Number(s);
}

function ponerTexto(id, v) {
  const e = document.getElementById(id);
  if (e) e.textContent = v;
}

function fechaValida(fecha) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;
  const d = new Date(fecha + 'T12:00:00');
  return !isNaN(d.getTime()) && fechaLocal(d) === fecha;
}

function diasEntre(inicio, fin) {
  return Math.round((new Date(fin + 'T12:00:00') - new Date(inicio + 'T12:00:00')) / 86400000);
}

function sumarMes(fecha, diaBase) {
  const [a, m, d] = fecha.split('-').map(Number);
  const dia = diaBase || d;
  const ultimo = new Date(a, m + 1, 0).getDate();
  return fechaLocal(new Date(a, m, Math.min(dia, ultimo), 12));
}

function avanzarMeses(fecha, n) {
  const [a, m, d] = fecha.split('-').map(Number);
  const ultimo = new Date(a, m + n, 0).getDate();
  return fechaLocal(new Date(a, m - 1 + n, Math.min(d, ultimo), 12));
}

function obtenerMes(fecha = fechaLocal()) {
  return fecha.slice(0, 7);
}

function nombreMes(mes) {
  const [a, m] = mes.split('-').map(Number);
  return new Date(a, m - 1, 1).toLocaleDateString('es-AR', { month: 'long', year: 'numeric' });
}


// ----------------------------------------------------------------------
// 2. ILUSTRACIONES
// ----------------------------------------------------------------------

const ILUSTRACIONES = {
  alimentacion: `<ellipse cx="32" cy="53" rx="22" ry="5" fill="#dce9e2"/><path d="M13 28h38l-4 22H17Z" fill="#e7a64b"/><path d="M18 28c1-10 8-15 14-15s13 5 14 15" fill="none" stroke="#258566" stroke-width="4" stroke-linecap="round"/><path d="M25 29c-4-9 1-14 6-15m7 15c5-8 3-13-2-16" fill="none" stroke="#6dbb91" stroke-width="5" stroke-linecap="round"/><path d="M18 35h28" stroke="#fff0d5" stroke-width="3" stroke-linecap="round"/>`,
  transporte: `<path d="M12 35 17 21q2-5 8-5h15q6 0 8 6l4 13" fill="#f2c45f" stroke="#bd8730" stroke-width="2"/><path d="M10 34h44q4 0 4 5v8H8v-8q0-5 2-5Z" fill="#e5ad3f" stroke="#bd8730" stroke-width="2"/><path d="m20 22-3 10h29l-4-10Z" fill="#eeeef9" stroke="#8ba9c8" stroke-width="2"/><path d="M27 18h10" stroke="#fff2c8" stroke-width="3" stroke-linecap="round"/><circle cx="18" cy="47" r="6" fill="#263d59"/><circle cx="18" cy="47" r="2.5" fill="#dce6ef"/><circle cx="44" cy="47" r="6" fill="#263d59"/><circle cx="44" cy="47" r="2.5" fill="#dce6ef"/><path d="M25 37h12" stroke="#fff4d7" stroke-width="3" stroke-linecap="round"/>`,
  servicios: `<path d="M32 8c-11 0-18 8-18 18 0 7 4 11 8 15 2 2 3 5 3 8h14c0-3 1-6 3-8 4-4 8-8 8-15C50 16 43 8 32 8Z" fill="#f4cf72" stroke="#c49b43" stroke-width="2"/><path d="M25 51h14m-12 5h10m-8 4h6" stroke="#8a713d" stroke-width="3" stroke-linecap="round"/><path d="M25 28q7-12 14 0" fill="none" stroke="#fff5d8" stroke-width="3" stroke-linecap="round"/>`,
  vivienda: `<path d="m8 29 24-19 24 19" fill="none" stroke="#bd7654" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 27v27h36V27L32 13Z" fill="#e8b78d" stroke="#c98b64" stroke-width="2"/><rect x="27" y="37" width="11" height="17" rx="2" fill="#fff0d8"/><rect x="17" y="33" width="7" height="8" rx="1" fill="#eeeef9"/><rect x="42" y="33" width="5" height="8" rx="1" fill="#eeeef9"/>`,
  salud: `<rect x="10" y="17" width="44" height="34" rx="8" fill="#fff" stroke="#d96b72" stroke-width="3"/><path d="M24 17v-5h16v5" fill="none" stroke="#d96b72" stroke-width="3" stroke-linecap="round"/><rect x="28" y="23" width="8" height="22" rx="2" fill="#df5757"/><rect x="21" y="30" width="22" height="8" rx="2" fill="#df5757"/>`,
  compras: `<path d="M12 22h40l-4 31H16Z" fill="#8ab9a5" stroke="#438a70" stroke-width="2"/><path d="M22 24c0-17 20-17 20 0" fill="none" stroke="#438a70" stroke-width="4"/><path d="M21 34h22" stroke="#e8f7ee" stroke-width="3" stroke-linecap="round"/><path d="M25 43h14" stroke="#e8f7ee" stroke-width="3" stroke-linecap="round"/>`,
  entretenimiento: `<rect x="9" y="14" width="46" height="34" rx="8" fill="#8d9ed2" stroke="#6b6b8f" stroke-width="2"/><rect x="14" y="19" width="36" height="24" rx="4" fill="#253b67"/><path d="M22 31h9m-4-4v8" stroke="#eeeef9" stroke-width="3" stroke-linecap="round"/><circle cx="41" cy="28" r="2.5" fill="#f2c45f"/><circle cx="44" cy="35" r="2.5" fill="#6dc5a1"/><path d="M23 53h18" stroke="#6b6b8f" stroke-width="4" stroke-linecap="round"/>`,
  educacion: `<path d="m8 22 24-11 24 11-24 11Z" fill="#e9b95c" stroke="#bc9142" stroke-width="2"/><path d="M17 27v15q15 13 30 0V27L32 34Z" fill="#6d91c4"/><path d="M55 23v18" stroke="#bc9142" stroke-width="3" stroke-linecap="round"/><circle cx="55" cy="44" r="4" fill="#e9b95c"/>`,
  deudas: `<rect x="8" y="16" width="48" height="34" rx="7" fill="#6b6b8f" stroke="#6b6b8f" stroke-width="2"/><path d="M8 25h48v8H8Z" fill="#eeeef9"/><rect x="15" y="39" width="14" height="4" rx="2" fill="#eeeef9"/><circle cx="46" cy="41" r="4" fill="#f2c45f"/>`,
  otros: `<circle cx="32" cy="32" r="23" fill="#eeeef9"/><path d="M32 17v17l12 7" fill="none" stroke="#4778b5" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="32" cy="32" r="23" fill="none" stroke="#8eabc9" stroke-width="2"/>`,
  ingreso: `<rect x="9" y="20" width="46" height="31" rx="7" fill="#8bc8a9" stroke="#4d9b78" stroke-width="2"/><path d="M9 28h46" stroke="#eafff2" stroke-width="3"/><circle cx="32" cy="39" r="8" fill="#fff1c9" stroke="#d3a64d" stroke-width="2"/><path d="M32 34v10m-3-7c0-3 6-3 6 0s-6 2-6 5 6 3 6 0" fill="none" stroke="#9a742e" stroke-width="1.5"/>`,
  gasto: `<path d="M12 19h40l-4 34H16Z" fill="#efb2a9" stroke="#cb7b72" stroke-width="2"/><path d="M22 19c0-12 20-12 20 0" fill="none" stroke="#cb7b72" stroke-width="3"/><path d="M24 34h16" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
  sobre: `<path d="M8 21q0-5 5-5h38q5 0 5 5v27q0 5-5 5H13q-5 0-5-5Z" fill="#9acbb3" stroke="#559879" stroke-width="2"/><path d="m10 21 22 18 22-18" fill="none" stroke="#eafff2" stroke-width="3" stroke-linejoin="round"/><path d="M10 49 25 36m29 13L39 36" stroke="#559879" stroke-width="2"/>`,
  asistente: `<circle cx="32" cy="32" r="22" fill="#f3d27c"/><path d="M32 15v34M15 32h34" stroke="#fff9e8" stroke-width="5" stroke-linecap="round"/><path d="m19 19 26 26m0-26L19 45" stroke="#d6a944" stroke-width="2" opacity=".7"/>`,
  calendario: `<rect x="10" y="14" width="44" height="40" rx="7" fill="#fff" stroke="#6f9bd0" stroke-width="2"/><path d="M10 25h44" stroke="#6f9bd0" stroke-width="5"/><path d="M21 10v9m22-9v9" stroke="#4778b5" stroke-width="4" stroke-linecap="round"/><g fill="#82b99b"><rect x="18" y="31" width="6" height="6" rx="1"/><rect x="29" y="31" width="6" height="6" rx="1"/><rect x="40" y="31" width="6" height="6" rx="1"/></g><rect x="18" y="42" width="6" height="6" rx="1" fill="#f0c56b"/>`,
  estadisticas: `<path d="M12 51V13" stroke="#6b6b8f" stroke-width="3" stroke-linecap="round"/><path d="M12 51h43" stroke="#6b6b8f" stroke-width="3" stroke-linecap="round"/><rect x="19" y="34" width="7" height="17" rx="2" fill="#75b999"/><rect x="31" y="25" width="7" height="26" rx="2" fill="#4d8ac2"/><rect x="43" y="15" width="7" height="36" rx="2" fill="#e8bb60"/>`,
  hogar: `<path d="m8 29 24-19 24 19" fill="none" stroke="#bd7654" stroke-width="6" stroke-linecap="round"/><path d="M14 27v27h36V27L32 13Z" fill="#e8b78d"/><rect x="27" y="37" width="11" height="17" rx="2" fill="#fff0d8"/>`
};

function svg(nombre) {
  return `<svg class="icon-art" viewBox="0 0 64 64" role="img" aria-hidden="true">${ILUSTRACIONES[nombre] || ILUSTRACIONES.otros}</svg>`;
}

function claveCategoria(texto) {
  const t = String(texto || '').toLowerCase();
  if (t.includes('aliment')) return 'alimentacion';
  if (t.includes('transport')) return 'transporte';
  if (t.includes('servicio')) return 'servicios';
  if (t.includes('vivienda') || t.includes('alquiler') || t.includes('hogar')) return 'vivienda';
  if (t.includes('salud') || t.includes('farm')) return 'salud';
  if (t.includes('compra')) return 'compras';
  if (t.includes('entreten')) return 'entretenimiento';
  if (t.includes('educ')) return 'educacion';
  if (t.includes('deuda') || t.includes('cuota')) return 'deudas';
  if (t.includes('sobre') || t.includes('reserva')) return 'sobre';
  if (t.includes('ingreso') || t.includes('sueldo')) return 'ingreso';
  if (t.includes('gasto')) return 'gasto';
  return 'otros';
}

// Las ilustraciones fijas del HTML se colocan una sola vez al iniciar.
function decorarEstructura() {
  const poner = (selector, nombre) => {
    const el = document.querySelector(selector);
    if (el) el.innerHTML = svg(nombre);
  };

  poner('.daily-icon', 'estadisticas');
  poner('.mini-illustration', 'calendario');
  poner('.assistant-art', 'asistente');
  poner('.top-action', 'asistente');

  const emojisPantalla = { inicio: '🏠', deudas: '💳', objetivos: '🎯', asistente: '🤖', estadisticas: '📊', calendario: '🗓️' };
  document.querySelectorAll('.heading-art').forEach(el => {
    const pantalla = el.closest('.app-screen')?.dataset.screen;
    el.textContent = emojisPantalla[pantalla] || '✨';
    el.classList.add('emoji-art');
    el.setAttribute('aria-hidden', 'true');
  });

  document.querySelectorAll('.nav-item').forEach(b => {
    const destino = b.dataset.target;
    const icono = b.querySelector('span');
    if (icono) {
      icono.textContent = EMOJIS_PESTANA[destino] || '✨';
      icono.classList.add('nav-emoji');
      icono.setAttribute('aria-hidden', 'true');
    }
  });
}


// ----------------------------------------------------------------------
// 3. PERSISTENCIA Y MIGRACIÓN
// ----------------------------------------------------------------------

function prepararDatos() {
  datos.disponible = Number(datos.disponible) || 0;

  if (!Array.isArray(datos.sobres)) datos.sobres = [];
  if (!Array.isArray(datos.movimientos)) datos.movimientos = [];
  if (!Array.isArray(datos.deudas)) datos.deudas = [];
  if (!Array.isArray(datos.metas)) datos.metas = [];
  if (!datos.presupuestos || typeof datos.presupuestos !== 'object' || Array.isArray(datos.presupuestos)) datos.presupuestos = {};
  if (!datos.migrado || typeof datos.migrado !== 'object') datos.migrado = {};

  normalizarFechaCobro();

  if (!datos.fechaControl) {
    datos.fechaControl = fechaLocal();
    datos.gastosHoy = 0;
  }

  datos.gastosHoy = Number(datos.gastosHoy) || 0;

  datos.deudas.forEach(d => {
    if (!Array.isArray(d.cuotas)) {
      const n = Math.max(1, Number(d.totalCuotas) || 1);
      const pag = Math.max(0, Number(d.cuotasPagadas) || 0);
      const imp = Number(d.montoCuota) || 0;

      d.cuotas = [];

      for (let i = 0; i < n; i++) {
        d.cuotas.push({
          numero: i + 1,
          importe: i === n - 1
            ? Math.max(0, Number(d.montoTotal || 0) - imp * (n - 1))
            : imp,
          vencimiento: avanzarMeses(d.proximoVencimiento || fechaLocal(), i),
          pagada: i < pag,
          fechaPago: null
        });
      }
    }

    if (!d.categoria) d.categoria = 'Deudas y cuotas';
    d.recurrente = !!d.recurrente;
  });

  migrarModulosAnteriores();
  actualizarDias();
}

function leerClave(clave) {
  try {
    return JSON.parse(localStorage.getItem(clave));
  } catch (_) {
    return null;
  }
}

// Trae a "datos" lo que antes guardaban presupuestos.js, metas.js y pagos.js
// en claves propias. Se hace una sola vez; las claves viejas no se borran.
function migrarModulosAnteriores() {
  const m = datos.migrado;

  if (!m.presupuestos) {
    const p = leerClave('misFinanzasTracker_presupuestos_v1');

    if (p && typeof p === 'object' && !Array.isArray(p) && !Object.keys(datos.presupuestos).length) {
      datos.presupuestos = p;
    }

    m.presupuestos = true;
  }

  if (!m.metas) {
    const x = leerClave('misFinanzasTracker_metas_v1');

    if (Array.isArray(x) && !datos.metas.length) {
      datos.metas = x;
    }

    m.metas = true;
  }

  if (!m.pagos) {
    const x = leerClave('misFinanzasTracker_pagos_v1');

    if (Array.isArray(x)) {
      const grupos = new Map();

      x.forEach((p, i) => {
        if (!p || !p.nombre || !fechaValida(p.fecha || '')) return;

        // Los recurrentes con el mismo nombre forman una sola deuda.
        const clave = p.recurrente ? 'r|' + p.nombre : 'u|' + i;

        if (!grupos.has(clave)) grupos.set(clave, []);
        grupos.get(clave).push(p);
      });

      grupos.forEach(lista => {
        lista.sort((a, b) => a.fecha.localeCompare(b.fecha));

        const primero = lista[0];

        const cuotas = lista.map((p, i) => ({
          numero: i + 1,
          importe: Number(p.importe) || 0,
          vencimiento: p.fecha,
          pagada: p.estado === 'pagado',
          fechaPago: p.estado === 'pagado'
            ? (fechaValida(p.fechaPago || '') ? p.fechaPago : p.fecha)
            : null
        }));

        const recurrente = !!primero.recurrente;

        if (recurrente && cuotas.every(c => c.pagada)) {
          const ultima = cuotas[cuotas.length - 1];
          cuotas.push(nuevaCuota(ultima.numero + 1, ultima.importe, sumarMes(ultima.vencimiento)));
        }

        datos.deudas.push({
          id: idUnico(),
          nombre: primero.nombre,
          categoria: CATEGORIAS.includes(primero.categoria) ? primero.categoria : 'Deudas y cuotas',
          recurrente,
          montoTotal: redondear(cuotas.reduce((s, c) => s + c.importe, 0)),
          cuotas
        });
      });
    }

    m.pagos = true;
  }
}

function abrirEditorSaldo() {
  const modal = document.getElementById('modalEditarSaldo');
  const campo = document.getElementById('nuevoSaldoDisponible');
  const error = document.getElementById('errorEditorSaldo');
  if (!modal || !campo) return;
  document.getElementById('saldoActualEditor').textContent = formato(datos.disponible);
  campo.value = Number(datos.disponible || 0);
  if (error) { error.textContent = ''; error.hidden = true; }
  modal.classList.add('abierto');
  modal.setAttribute('aria-hidden', 'false');
  setTimeout(() => campo.focus(), 50);
}

function cerrarEditorSaldo() {
  const modal = document.getElementById('modalEditarSaldo');
  if (!modal) return;
  modal.classList.remove('abierto');
  modal.setAttribute('aria-hidden', 'true');
}

function guardarSaldoManual() {
  const campo = document.getElementById('nuevoSaldoDisponible');
  const error = document.getElementById('errorEditorSaldo');
  if (!campo) return;
  const texto = String(campo.value ?? '').trim();
  const nuevoSaldo = Number(texto);
  if (texto === '' || !Number.isFinite(nuevoSaldo) || nuevoSaldo < 0) {
    if (error) { error.textContent = 'Ingresá un saldo válido, igual o mayor a cero.'; error.hidden = false; }
    return;
  }
  const anterior = Number(datos.disponible) || 0;
  const dif = redondear(nuevoSaldo - anterior);
  datos.disponible = redondear(nuevoSaldo);
  if (dif !== 0) {
    const id = registrarMovimiento('Ajuste de saldo', Math.abs(dif), dif > 0 ? 'ingreso' : 'gasto');
    const mv = datos.movimientos.find(x => x.id === id);
    if (mv) { mv.soloRegistro = true; mv.ajuste = true; }
  }
  guardar();
  cerrarEditorSaldo();
  alert(dif === 0 ? 'El saldo ya estaba en ese valor.' : 'Saldo actualizado. Quedó anotado como «Ajuste de saldo» (' + (dif > 0 ? '+' : '−') + formato(Math.abs(dif)) + ').');
}

function guardar() {
  actualizarDias();

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(datos));
  } catch (e) {
    if (!window.__avisoGuardado) {
      window.__avisoGuardado = true;
      alert('No se pudo guardar: el almacenamiento está lleno o bloqueado. Exportá un backup desde Menú → Configuraciones.');
    }
  }

  construirIndiceEventosCalendario();
  actualizar();
}

function actualizarDias() {
  datos.diasRestantes = Math.max(0, diasEntre(fechaLocal(), datos.fechaProximoIngreso));
}

function normalizarFechaCobro() {
  // plan.js todavía no cargó: no se toca nada (plan.js vuelve a llamar a esta función).
  if (!window.mftPlan) return;

  const hoy = fechaLocal();
  let f = datos.fechaProximoIngreso;
  if (!fechaValida(f || '')) f = window.mftPlan.proximoCobro();
  let vueltas = 0;
  while (f < hoy && vueltas++ < 24) {
    const [a, m] = f.split('-').map(Number); // m va de 1 a 12: como índice es el mes siguiente
    const sig = new Date(a, m, 1, 12);
    f = (window.mftCiclo && window.mftCiclo.siguiente(f)) || window.mftPlan.cuartoDiaHabil(sig.getFullYear(), sig.getMonth()) || sumarMes(f, Number(datos.diaCobro) || 0);
  }
  datos.fechaProximoIngreso = f;
}

function comprobarNuevoDia() {
  const hoy = fechaLocal();

  if (datos.fechaControl !== hoy) {
    datos.fechaControl = hoy;
    datos.gastosHoy = 0;
  }

  normalizarFechaCobro();
  actualizarDias();
}


// ----------------------------------------------------------------------
// 4. CÁLCULOS
// ----------------------------------------------------------------------

function cuotasPendientes() {
  return datos.deudas.flatMap(d =>
    (d.cuotas || [])
      .filter(c => !c.pagada)
      .map(c => ({ ...c, deudaId: d.id, deudaNombre: d.nombre }))
  );
}

// Todo lo que vence hasta el próximo ingreso, incluidas las cuotas ya vencidas.
function compromisosAntesDelIngreso() {
  return cuotasPendientes()
    .filter(c => c.vencimiento <= datos.fechaProximoIngreso)
    .reduce((s, c) => s + Number(c.importe || 0), 0);
}

function calcularLimite() {
  actualizarDias();
  if (datos.diasRestantes <= 0) return 0;
  const base = datos.disponible + datos.gastosHoy - compromisosAntesDelIngreso();
  return Math.floor(Math.max(0, base) / datos.diasRestantes);
}

function totalSobres() {
  return datos.sobres.reduce((s, x) => s + Number(x.saldo || 0), 0);
}

function totalMetas() {
  return datos.metas.reduce((s, m) => s + (Number(m.ahorrado) || 0), 0);
}

// El dinero reservado incluye sobres y metas de ahorro.
function totalReservado() {
  return totalSobres() + totalMetas();
}

function totalDeudaPendiente() {
  return datos.deudas.reduce((s, d) => s + saldoDeuda(d), 0);
}

function movimientosDelMes(mes) {
  return datos.movimientos.filter(m => (m.fechaISO || '').startsWith(mes));
}

function calcularResumenMes(mes) {
  const m = movimientosDelMes(mes);

  // Correcciones manuales del mes (se tocan desde las tarjetas de Inicio)
  const aj = (datos.ajustesMes && datos.ajustesMes[mes]) || {};
  const ing = m.filter(x => x.tipo === 'ingreso').reduce((s, x) => s + Number(x.importe || 0), 0) + Number(aj.ingresos || 0);
  const gas = m.filter(x => x.tipo === 'gasto').reduce((s, x) => s + Number(x.importe || 0), 0) + Number(aj.gastos || 0);

  return { ingresos: ing, gastos: gas, balance: ing - gas };
}

function gastosPorCategoria(mes) {
  const a = {};

  movimientosDelMes(mes)
    .filter(m => m.tipo === 'gasto')
    .forEach(m => {
      const k = m.categoria || 'Sin categoría';
      a[k] = (a[k] || 0) + Number(m.importe || 0);
    });

  return a;
}


// ----------------------------------------------------------------------
// 5. ACTUALIZACIÓN DE PANTALLA
// ----------------------------------------------------------------------

function abrirAsistenteNav() {
  document.querySelectorAll('.nav-item').forEach(b => {
    b.classList.toggle('active', b.dataset.target === 'asistente');
    if (b.dataset.target === 'asistente') b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
  consultarAsistente();
}

function restaurarNavegacionDesdePantalla() {
  const activa = document.querySelector('.app-screen.active')?.dataset.screen || 'inicio';
  document.querySelectorAll('.nav-item').forEach(b => {
    const esActiva = b.dataset.target === activa;
    b.classList.toggle('active', esActiva);
    if (esActiva) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
}

function mostrarPantalla(nombre) {
  document.querySelectorAll('.app-screen').forEach(p => {
    p.classList.toggle('active', p.dataset.screen === nombre);
  });

  document.querySelectorAll('.nav-item').forEach(b => {
    const activo = b.dataset.target === nombre;
    b.classList.toggle('active', activo);

    if (activo) {
      b.setAttribute('aria-current', 'page');
    } else {
      b.removeAttribute('aria-current');
    }
  });

  window.scrollTo(0, 0);
}

function actualizar() {
  comprobarNuevoDia();

  const limite = calcularLimite();
  const compromisos = compromisosAntesDelIngreso();

  ponerTexto('disponible', formato(datos.disponible));
  ponerTexto('reservado', 'Dinero reservado: ' + formato(totalReservado()));
  ponerTexto('limiteDiario', formato(limite));

  ponerTexto('fecha', new Date().toLocaleDateString('es-AR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  }));

  let estado, color;

  if (datos.disponible <= 0) {
    estado = 'No tenés dinero libre';
    color = '#d95353';
  } else if (datos.diasRestantes === 0) {
    estado = 'Tu próximo ingreso es hoy';
    color = '#39866c';
  } else if (compromisos >= datos.disponible && compromisos > 0) {
    estado = 'Tu dinero está comprometido con pagos';
    color = '#d95353';
  } else if (datos.gastosHoy > limite) {
    estado = 'Superaste tu presupuesto diario';
    color = '#d95353';
  } else if (limite >= 10000) {
    estado = 'Vas por buen camino';
    color = '#39866c';
  } else if (limite >= 5000) {
    estado = 'Cuidado con los gastos';
    color = '#e6a23c';
  } else {
    estado = 'Estás muy ajustado';
    color = '#d95353';
  }

  ponerTexto('estado', estado);

  const sem = document.getElementById('semaforo');

  if (sem) {
    sem.style.background = color;
    sem.style.boxShadow = `0 0 0 6px ${color}25`;
  }

  actualizarPantallaIngreso();
  mostrarSobres();
  mostrarMovimientos();
  mostrarCategorias();
  mostrarDeudas();
  mostrarEstadisticas();
  mostrarCalendario();
  mostrarTarjetaPresupuestos();
  mostrarTarjetaMetas();
  mensajeInicial();
}

function actualizarPantallaIngreso() {
  const c = document.getElementById('fechaProximoIngreso');

  if (c) {
    c.value = datos.fechaProximoIngreso;
    c.min = fechaLocal();
  }

  ponerTexto('diasRestantes', datos.diasRestantes === 0 ? 'Hoy' : datos.diasRestantes);

  // En el primer arranque la fecha todavía no existe: plan.js la calcula y vuelve a dibujar.
  const partesCobro = String(datos.fechaProximoIngreso || '').split('-');
  const [a, m, d] = partesCobro.length === 3 ? partesCobro : ['', '', ''];

  ponerTexto('fechaCobroTexto', a ? `${d}/${m}/${a}` : '—');

  ponerTexto(
    'mensajeFecha',
    datos.diasRestantes === 0
      ? 'Hoy está previsto tu próximo ingreso.'
      : `Faltan ${datos.diasRestantes} días para tu próximo ingreso.`
  );
}

function guardarFechaIngreso() {
  const c = document.getElementById('fechaProximoIngreso');

  if (!c) return;

  if (!fechaValida(c.value) || c.value < fechaLocal()) {
    alert('Seleccioná una fecha válida desde hoy en adelante.');
    c.value = datos.fechaProximoIngreso;
    return;
  }

  datos.fechaProximoIngreso = c.value;
  datos.diaCobro = Number(c.value.slice(8, 10));
  guardar();

  alert('Fecha de próximo ingreso actualizada.');
}

function mensajeInicial() {
  const l = calcularLimite();
  const com = compromisosAntesDelIngreso();

  let m;

  if (datos.disponible <= 0) {
    m = '¡Atención! No tenés dinero libre. Evitá nuevos gastos.';
  } else if (datos.diasRestantes === 0) {
    m = 'Tu próximo ingreso está previsto para hoy.';
  } else if (com >= datos.disponible && com > 0) {
    m = 'Tu dinero está comprometido con pagos próximos.';
  } else if (datos.gastosHoy > l) {
    m = '¡Superaste tu presupuesto diario! Cuidá los próximos gastos.';
  } else if (l < 5000) {
    m = '¡Te estás quedando sin margen! Hay que cuidar cada peso.';
  } else if (l < 10000) {
    m = 'Cuidado con las compras pequeñas. Tu presupuesto está ajustado.';
  } else {
    m = 'Vas bien. Mantené tus gastos dentro del límite diario.';
  }

  ponerTexto('mensajeAsistente', m);
}


// ----------------------------------------------------------------------
// 6. FORMULARIOS
// ----------------------------------------------------------------------
// Una sola ventana reutilizable para ingreso, gasto y deuda.

const campoTexto = (nombre, etiqueta, ayuda) => `
  <div class="campo">
    <label for="f-${nombre}">${etiqueta}</label>
    <input class="input" id="f-${nombre}" name="${nombre}" type="text" maxlength="70" placeholder="${ayuda}">
  </div>`;

const campoImporte = (nombre, etiqueta) => `
  <div class="campo" id="g-${nombre}">
    <label for="f-${nombre}" id="l-${nombre}">${etiqueta}</label>
    <input class="input monto" id="f-${nombre}" name="${nombre}" type="number" inputmode="decimal" min="0.01" step="0.01" placeholder="$ 0,00" data-foco>
  </div>`;

const campoSelect = (nombre, etiqueta, opciones, extra = '') => `
  <div class="campo">
    <label for="f-${nombre}">${etiqueta}</label>
    <select class="input" id="f-${nombre}" name="${nombre}" ${extra}>
      ${opciones.map(([valor, texto]) => `<option value="${escapar(valor)}">${escapar(texto)}</option>`).join('')}
    </select>
  </div>`;

function mostrarErrorFormulario(mensaje) {
  const e = document.getElementById('formError');

  if (!e) return;

  e.textContent = mensaje;
  e.classList.toggle('visible', !!mensaje);
}

function abrirFormulario(cfg) {
  alEnviarFormulario = cfg.alEnviar;

  ponerTexto('formTitulo', cfg.titulo);
  ponerTexto('formSubtitulo', cfg.subtitulo || '');

  document.getElementById('formCampos').innerHTML = cfg.campos;

  const boton = document.getElementById('formBoton');
  boton.textContent = cfg.boton;
  boton.className = 'btn-form ' + (cfg.clase || 'btn-gasto');

  mostrarErrorFormulario('');
  document.getElementById('modalFormulario').classList.add('abierto');

  setTimeout(() => {
    document.querySelector('#formCampos [data-foco]')?.focus();
  }, 100);
}

function cerrarFormulario() {
  document.getElementById('modalFormulario').classList.remove('abierto');
  document.getElementById('formulario').reset();
  document.getElementById('formCampos').innerHTML = '';

  alEnviarFormulario = null;
  mostrarErrorFormulario('');
}

function enviarFormulario(evento) {
  evento.preventDefault();

  if (!alEnviarFormulario) return;

  // Si el manejador devuelve un texto, es un error y la ventana queda abierta.
  const error = alEnviarFormulario(new FormData(evento.target));

  if (error) {
    mostrarErrorFormulario(error);
    return;
  }

  cerrarFormulario();
}


// ----------------------------------------------------------------------
// 7. INGRESOS Y GASTOS
// ----------------------------------------------------------------------

function registrarMovimiento(nombre, importe, tipo, categoria = '', subcategoria = '') {
  const id = Date.now() + Math.random();

  datos.movimientos.unshift({
    id,
    nombre,
    importe: Number(importe),
    tipo,
    categoria,
    subcategoria,
    fecha: new Date().toLocaleDateString('es-AR'),
    fechaISO: fechaLocal()
  });

  datos.movimientos = datos.movimientos.slice(0, 5000);

  return id;
}

function mostrarIngreso() {
  abrirFormulario({
    titulo: 'Registrar ingreso',
    subtitulo: 'Sumá el dinero que recibiste a tu disponible.',
    boton: 'Guardar ingreso',
    clase: 'btn-ingreso',
    campos:
      campoTexto('concepto', 'Concepto (opcional)', 'Ej: Sueldo, devolución...') +
      campoImporte('importe', 'Importe') +
      campoSelect('modo', '¿Cómo lo registramos?', [['suma', 'Sumarlo a mi saldo disponible'], ['registro', 'Ya está en mi saldo: solo registrarlo']]),
    alEnviar(fd) {
      const importe = Number(fd.get('importe'));

      if (!Number.isFinite(importe) || importe <= 0) {
        return 'Ingresá un importe válido.';
      }

      const soloRegistro = fd.get('modo') === 'registro';
      if (!soloRegistro) datos.disponible += importe;

      const id = registrarMovimiento(
        (fd.get('concepto') || '').trim() || 'Ingreso recibido',
        importe,
        'ingreso'
      );
      if (soloRegistro) {
        const mv = datos.movimientos.find(x => x.id === id);
        if (mv) mv.soloRegistro = true;
      }

      guardar();
    }
  });
}

function registrarGasto() {
  abrirFormulario({
    titulo: 'Registrar gasto',
    subtitulo: 'Registrá una compra o pago para controlar tus gastos.',
    boton: 'Registrar gasto',
    clase: 'btn-gasto',
    campos:
      campoTexto('concepto', '¿En qué gastaste?', 'Ej: Compras del supermercado') +
      campoImporte('importe', 'Importe') +
      campoSelect('categoria', 'Categoría', CATEGORIAS.map(c => [c, `${emojiCategoria(c)} ${c}`]), 'onchange="actualizarSubcategoriasGasto(this.value)"') +
      campoSelect('subcategoria', 'Subcategoría', (SUBCATEGORIAS['Alimentación'] || []).map(c => [c, c])),
    alEnviar(fd) {
      const concepto = (fd.get('concepto') || '').trim();
      const importe = Number(fd.get('importe'));

      if (!concepto) return 'Escribí el concepto del gasto.';

      if (!Number.isFinite(importe) || importe <= 0) {
        return 'Ingresá un importe válido.';
      }

      if (importe > datos.disponible) {
        return 'No tenés suficiente dinero disponible para realizar este gasto.';
      }

      datos.disponible -= importe;
      datos.gastosHoy += importe;

      registrarMovimiento(concepto, importe, 'gasto', fd.get('categoria'), fd.get('subcategoria'));

      guardar();
    }
  });
}

// Cuántos movimientos se ven en Inicio (empieza en 8 y crece de a 10 con "Ver más").
let movimientosVisibles = 8;
// Filtro de la lista: 'todos', 'gasto' o 'ingreso'.
window.mftFiltroMov = 'todos';
function movimientosFiltrados() {
  const f = window.mftFiltroMov;
  let l = datos.movimientos;
  if (f === 'gasto') l = l.filter(m => m.tipo === 'gasto');
  else if (f === 'ingreso') l = l.filter(m => m.tipo === 'ingreso');
  if (window.mftBuscar) l = window.mftBuscar(l);
  return l;
}

function botonVerMasMovimientos() {
  const total = movimientosFiltrados().length;
  const restantes = total - movimientosVisibles;
  if (restantes > 0) return `<button type="button" class="ver-mas" onclick="verMasMovimientos()">Ver más (${restantes} más)</button>`;
  if (total > 8) return '<button type="button" class="ver-mas" onclick="verMenosMovimientos()">Ver menos</button>';
  return '';
}

function verMasMovimientos() { movimientosVisibles += 10; mostrarMovimientos(); }
function verMenosMovimientos() { movimientosVisibles = 8; mostrarMovimientos(); }

function mostrarMovimientos() {
  const c = document.getElementById('movimientos');

  if (!c) return;

  if (!movimientosFiltrados().length) {
    c.innerHTML = '<p class="empty">' + (datos.movimientos.length ? (window.mftBusqActiva && window.mftBusqActiva() ? 'No encontré movimientos con esa búsqueda.' : 'No hay movimientos de este tipo.') : 'Todavía no hay movimientos registrados.') + '</p>';
    return;
  }

  c.innerHTML = movimientosFiltrados().slice(0, movimientosVisibles).map(m => {
    const ing = m.tipo === 'ingreso';
    const res = m.tipo === 'reserva';
    const ret = m.tipo === 'retiro';

    const icono = ing ? emojiMovimiento(m) : ret ? '↙️' : res ? '🐷' : emojiMovimiento(m);

    return `
      <div class="movimiento">
        <div>
          ${iconoMovimientoHTML(m, icono)}
          <div class="movement-copy">
            <strong>${escapar(m.nombre)}</strong>
            <p class="empty">${escapar(m.fecha || '')}${m.categoria ? ' · ' + emojiCategoria(m.categoria) + ' ' + escapar(m.categoria) : ''}${m.subcategoria ? ' · ' + escapar(m.subcategoria) : ''}</p>
          </div>
        </div>
        <div class="movement-right">
          <strong class="${ing || res || ret ? 'positive' : 'negative'}">
            ${ing ? '+' : res ? '↗ ' : ret ? '↙ ' : '-'}${formato(m.importe)}
          </strong>
          ${(!res && !ret && !movimientoVinculadoDeuda(m) && !m.sobreId) ? `<div class="movement-actions"><details class="mov-mas"><summary aria-label="Más acciones">⋯</summary><div class="mov-mas-lista"><button type="button" onclick="editarMovimiento('${String(m.id)}')" aria-label="Editar movimiento">Editar</button><button type="button" class="danger-link" onclick="eliminarMovimiento('${String(m.id)}')" aria-label="Eliminar movimiento">Eliminar</button></div></details></div>` : `<small class="movement-protected">Gestionar desde su sección</small>`}
        </div>
      </div>
    `;
  }).join('') + botonVerMasMovimientos();
}


function editarMovimiento(id) {
  const m = datos.movimientos.find(x => String(x.id) === String(id));
  if (!m || m.tipo === 'reserva' || m.tipo === 'retiro' || movimientoVinculadoDeuda(m) || m.sobreId) return;
  const ingreso = m.tipo === 'ingreso';
  const opciones = CATEGORIAS.map(c => [c, `${emojiCategoria(c)} ${c}`]);
  abrirFormulario({
    titulo: 'Editar movimiento', subtitulo: 'El saldo se ajustará automáticamente.',
    boton: 'Guardar cambios', clase: ingreso ? 'btn-ingreso' : 'btn-gasto',
    campos: campoTexto('concepto', 'Concepto', 'Nombre del movimiento') +
      campoImporte('importe', 'Importe') +
      (ingreso ? '' : campoSelect('categoria', 'Categoría', opciones, 'onchange="actualizarSubcategoriasGasto(this.value)"') +
        campoSelect('subcategoria', 'Subcategoría', (SUBCATEGORIAS[m.categoria] || ['Otros']).map(x => [x,x]))),
    alEnviar(fd) {
      const concepto = String(fd.get('concepto') || '').trim();
      const importe = Number(fd.get('importe'));
      if (!concepto) return 'Escribí un concepto.';
      if (!Number.isFinite(importe) || importe <= 0) return 'Ingresá un importe válido.';
      const anterior = Number(m.importe) || 0;
      const variacionSaldo = m.soloRegistro ? 0 : (ingreso ? importe - anterior : anterior - importe);
      if (datos.disponible + variacionSaldo < 0) return 'Ese cambio dejaría tu dinero disponible en negativo.';
      datos.disponible = redondear(datos.disponible + variacionSaldo);
      if (!ingreso && m.fechaISO === fechaLocal()) datos.gastosHoy = Math.max(0, datos.gastosHoy + importe - anterior);
      m.nombre = concepto; m.importe = redondear(importe);
      if (!ingreso) { m.categoria = fd.get('categoria'); m.subcategoria = fd.get('subcategoria') || ''; }
      guardar();
    }
  });
  const nombre = document.getElementById('f-concepto'); if (nombre) nombre.value = m.nombre || '';
  const importe = document.getElementById('f-importe'); if (importe) importe.value = m.importe;
  if (!ingreso) {
    const cat = document.getElementById('f-categoria'); if (cat) { cat.value = m.categoria || CATEGORIAS[0]; actualizarSubcategoriasGasto(cat.value, m.subcategoria || ''); }
  }
}

function eliminarMovimiento(id) {
  const i = datos.movimientos.findIndex(x => String(x.id) === String(id));
  if (i < 0) return;
  const m = datos.movimientos[i];
  if (m.tipo === 'reserva' || m.tipo === 'retiro' || movimientoVinculadoDeuda(m) || m.sobreId) {
    alert('Este movimiento está vinculado a un sobre o compromiso. Gestionálo desde esa sección para no desajustar los saldos.'); return;
  }
  if (!confirm(`¿Eliminar el movimiento “${m.nombre}”? El saldo disponible se corregirá automáticamente.`)) return;
  const importe = Number(m.importe) || 0;
  if (!m.soloRegistro) datos.disponible = redondear(datos.disponible + (m.tipo === 'ingreso' ? -importe : importe));
  if (m.tipo === 'gasto' && m.fechaISO === fechaLocal()) datos.gastosHoy = Math.max(0, datos.gastosHoy - importe);
  datos.movimientos.splice(i, 1);
  guardar();
}


// ----------------------------------------------------------------------
// 8. SOBRES DE AHORRO
// ----------------------------------------------------------------------

function nuevoSobre() {
  abrirFormulario({
    titulo: 'Nuevo sobre',
    subtitulo: 'Un sobre separa plata para algo puntual.',
    boton: 'Crear sobre',
    clase: 'btn-ingreso',
    campos:
      campoTexto('nombre', 'Nombre del sobre', 'Ej: SAETA') +
      campoImporte('objetivo', '¿Cuánto necesitás reservar?'),
    alEnviar(fd) {
      const nombre = (fd.get('nombre') || '').trim();
      const objetivo = parseImporte(fd.get('objetivo'));

      if (!nombre) return 'Escribí el nombre del sobre.';
      if (!Number.isFinite(objetivo) || objetivo <= 0) return 'Ingresá un importe válido.';

      datos.sobres.push({
        id: idUnico(),
        nombre,
        icono: '✉️',
        objetivo,
        saldo: 0
      });

      guardar();
    }
  });
}

function reservar(id) {
  const s = datos.sobres.find(x => x.id === id);

  if (!s) return;

  abrirFormulario({
    titulo: 'Guardar en ' + s.nombre,
    subtitulo: 'Disponible: ' + formato(datos.disponible),
    boton: 'Guardar',
    clase: 'btn-ingreso',
    campos: campoImporte('importe', '¿Cuánto querés guardar?'),
    alEnviar(fd) {
      const n = parseImporte(fd.get('importe'));

      if (!Number.isFinite(n) || n <= 0) return 'Ingresá un importe válido.';
      if (n > datos.disponible) return 'No tenés suficiente dinero disponible.';

      datos.disponible -= n;
      s.saldo += n;

      const movimientoId = registrarMovimiento('Reserva: ' + s.nombre, n, 'reserva');
      const movimientoReserva = datos.movimientos.find(m => m.id === movimientoId);
      if (movimientoReserva) { movimientoReserva.sobreId = s.id; movimientoReserva.accionSobre = 'reservar'; }

      guardar();
    }
  });
}

function gastarSobre(id) {
  const s = datos.sobres.find(x => x.id === id);

  if (!s) return;

  abrirFormulario({
    titulo: 'Gastar del sobre ' + s.nombre,
    subtitulo: 'En el sobre hay ' + formato(s.saldo),
    boton: 'Registrar gasto',
    clase: 'btn-gasto',
    campos: campoImporte('importe', '¿Cuánto gastaste?'),
    alEnviar(fd) {
      const n = parseImporte(fd.get('importe'));

      if (!Number.isFinite(n) || n <= 0) return 'Ingresá un importe válido.';
      if (n > s.saldo) return 'El sobre no tiene suficiente dinero.';

      s.saldo -= n;

      const movimientoId = registrarMovimiento('Gasto: ' + s.nombre, n, 'gasto', 'Sobres');
      const movimientoSobre = datos.movimientos.find(m => m.id === movimientoId);
      if (movimientoSobre) { movimientoSobre.sobreId = s.id; movimientoSobre.accionSobre = 'gastar'; }

      guardar();
    }
  });
}

function mostrarSobres() {
  const c = document.getElementById('listaSobres');

  if (!c) return;

  if (!datos.sobres.length) {
    c.innerHTML = '<p class="empty">Todavía no tenés sobres. Creá uno para empezar.</p>';
    return;
  }

  c.innerHTML = datos.sobres.map(s => {
    const p = Math.min(100, s.objetivo > 0 ? s.saldo / s.objetivo * 100 : 0);
    const clave = claveCategoria(s.nombre);

    return `
      <article class="envelope">
        <div class="icon emoji-art">${emojiCategoria(s.nombre)}</div>
        <h3>${escapar(s.nombre)}</h3>
        <p>Guardado: ${formato(s.saldo)}</p>
        <p>Objetivo: ${formato(s.objetivo)}</p>
        <div class="progress"><div style="width:${p}%"></div></div>
        <p>${Math.round(p)}% completado</p>
        <div class="envelope-actions">
          <button onclick="reservar(${Number(s.id)})">Guardar</button>
          <button onclick="gastarSobre(${Number(s.id)})">Gastar</button>
          <button class="claro" onclick="editarSobre(${Number(s.id)})">Editar</button>
          <button class="peligro" onclick="eliminarSobre(${Number(s.id)})">Eliminar</button>
        </div>
      </article>
    `;
  }).join('');
}


function editarSobre(id) {
  const s = datos.sobres.find(x => x.id === id);
  if (!s) return;
  abrirFormulario({
    titulo: 'Editar sobre', subtitulo: 'Cambiar el nombre o el objetivo sin tocar el dinero reservado.',
    boton: 'Guardar cambios', clase: 'btn-gasto',
    campos: campoTexto('nombre', 'Nombre del sobre', 'Ej: Transporte') + campoImporte('objetivo', 'Objetivo'),
    alEnviar(fd) {
      const nombre = String(fd.get('nombre') || '').trim(); const objetivo = Number(fd.get('objetivo'));
      if (!nombre) return 'Escribí un nombre.';
      if (!Number.isFinite(objetivo) || objetivo <= 0) return 'Ingresá un objetivo válido.';
      s.nombre = nombre; s.objetivo = redondear(objetivo); guardar();
    }
  });
  const n = document.getElementById('f-nombre'); if (n) n.value = s.nombre;
  const o = document.getElementById('f-objetivo'); if (o) o.value = s.objetivo;
}

function eliminarSobre(id) {
  const i = datos.sobres.findIndex(x => x.id === id);
  if (i < 0) return;
  const s = datos.sobres[i];
  if (!confirm(`¿Eliminar el sobre “${s.nombre}”? Los ${formato(s.saldo)} reservados volverán a tu dinero disponible.`)) return;
  datos.disponible = redondear(datos.disponible + Number(s.saldo || 0));
  datos.movimientos = datos.movimientos.filter(m => !(m.sobreId === s.id));
  datos.sobres.splice(i, 1);
  guardar();
}


// ----------------------------------------------------------------------
// 9. METAS DE AHORRO
// ----------------------------------------------------------------------

function abrirMetas() {
  renderizarMetas();
  document.getElementById('modalMetas')?.classList.add('abierto');
}

function cerrarMetas() {
  document.getElementById('modalMetas')?.classList.remove('abierto');
}

function porcentajeMeta(meta) {
  if (!meta.objetivo) return 0;
  return Math.min(100, Math.round(meta.ahorrado / meta.objetivo * 100));
}

function mostrarTarjetaMetas() {
  ponerTexto('metasTotalAhorrado', formato(totalMetas()));
  ponerTexto('metasCantidad', String(datos.metas.length));

  if (document.getElementById('modalMetas')?.classList.contains('abierto')) {
    renderizarMetas();
  }
}

function renderizarMetas() {
  const lista = document.getElementById('listaMetas');
  const resumen = document.getElementById('metasResumenTotal');

  if (!lista || !resumen) return;

  const objetivoTotal = datos.metas.reduce((s, m) => s + (Number(m.objetivo) || 0), 0);

  resumen.innerHTML = `
    <small>Dinero destinado a tus objetivos</small>
    <strong>${formato(totalMetas())}</strong>
    <small>Objetivo total: ${formato(objetivoTotal)}</small>
  `;

  if (!datos.metas.length) {
    lista.innerHTML = `
      <div class="vacio">
        Todavía no creaste ninguna meta.<br>
        ¡Empezá por ese objetivo que tanto querés alcanzar!
      </div>
    `;
    return;
  }

  lista.innerHTML = datos.metas.map(meta => {
    const avance = porcentajeMeta(meta);
    const falta = Math.max(0, meta.objetivo - meta.ahorrado);
    const id = escapar(meta.id);

    return `
      <article class="item">
        <div class="item-cab">
          <div>
            <h3>${escapar(meta.nombre)}</h3>
            <small>${meta.fecha
              ? 'Fecha deseada: ' + escapar(meta.fecha.split('-').reverse().join('/'))
              : 'Sin fecha definida'}</small>
          </div>
          <span class="meta-pct">${avance}%</span>
        </div>

        <div class="barra"><span style="width:${avance}%"></span></div>

        <div class="item-datos">
          <span>${formato(meta.ahorrado)} ahorrados</span>
          <span>Meta: ${formato(meta.objetivo)}</span>
        </div>
        <div class="item-datos" style="margin-top:6px">
          <span>${meta.ahorrado >= meta.objetivo ? '¡Objetivo alcanzado!' : 'Te faltan ' + formato(falta)}</span>
        </div>

        <div class="acciones">
          <button type="button" onclick="aportarMeta('${id}')">＋ Agregar dinero</button>
          <button type="button" onclick="retirarMeta('${id}')">Retirar</button>
          <button type="button" class="peligro" onclick="eliminarMeta('${id}')">Eliminar</button>
        </div>
      </article>
    `;
  }).join('');
}

function crearMeta() {
  const nombre = document.getElementById('metaNombre')?.value.trim();
  const objetivo = Number(document.getElementById('metaObjetivo')?.value);
  const fecha = document.getElementById('metaFecha')?.value || '';

  if (!nombre) {
    alert('Escribí el nombre de tu objetivo.');
    return;
  }

  if (!Number.isFinite(objetivo) || objetivo <= 0) {
    alert('Ingresá un importe objetivo válido.');
    return;
  }

  datos.metas.push({
    id: 'm' + idUnico(),
    nombre,
    objetivo,
    ahorrado: 0,
    fecha,
    creada: new Date().toISOString()
  });

  document.getElementById('metaNombre').value = '';
  document.getElementById('metaObjetivo').value = '';
  document.getElementById('metaFecha').value = '';

  guardar();
}

function buscarMeta(id) {
  return datos.metas.find(m => m.id === id);
}

function aportarMeta(id) {
  const meta = buscarMeta(id);

  if (!meta) return;

  abrirFormulario({
    titulo: 'Agregar a ' + meta.nombre,
    subtitulo: 'Disponible: ' + formato(datos.disponible),
    boton: 'Agregar',
    clase: 'btn-ingreso',
    campos: campoImporte('importe', '¿Cuánto querés agregar?'),
    alEnviar(fd) {
      const importe = parseImporte(fd.get('importe'));

      if (!Number.isFinite(importe) || importe <= 0) return 'Ingresá un importe válido.';
      if (importe > datos.disponible) return `No tenés suficiente saldo disponible. Tu saldo actual es ${formato(datos.disponible)}.`;

      datos.disponible -= importe;
      meta.ahorrado = (Number(meta.ahorrado) || 0) + importe;

      registrarMovimiento('Meta: ' + meta.nombre, importe, 'reserva');

      guardar();
    }
  });
}

function retirarMeta(id) {
  const meta = buscarMeta(id);

  if (!meta) return;

  if (!(meta.ahorrado > 0)) {
    alert('Esta meta todavía no tiene dinero ahorrado.');
    return;
  }

  abrirFormulario({
    titulo: 'Retirar de ' + meta.nombre,
    subtitulo: 'Tenés ' + formato(meta.ahorrado) + ' ahorrados.',
    boton: 'Retirar',
    clase: 'btn-gasto',
    campos: campoImporte('importe', '¿Cuánto querés retirar?'),
    alEnviar(fd) {
      const importe = parseImporte(fd.get('importe'));

      if (!Number.isFinite(importe) || importe <= 0) return 'Ingresá un importe válido.';
      if (importe > meta.ahorrado) return 'No podés retirar más dinero del que tiene esta meta.';

      datos.disponible += importe;
      meta.ahorrado -= importe;

      registrarMovimiento('Retiro de meta: ' + meta.nombre, importe, 'retiro');

      guardar();
    }
  });
}

function eliminarMeta(id) {
  const meta = buscarMeta(id);

  if (!meta) return;

  if (meta.ahorrado > 0) {
    alert('Esta meta todavía tiene dinero. Retiralo antes de eliminarla para no perder el registro de ese ahorro.');
    return;
  }

  if (!confirm(`¿Querés eliminar la meta "${meta.nombre}"?`)) return;

  datos.metas = datos.metas.filter(m => m.id !== id);

  guardar();
}


// ----------------------------------------------------------------------
// 10. PRESUPUESTOS MENSUALES
// ----------------------------------------------------------------------

function presupuestoDe(categoria) {
  return Number(datos.presupuestos[obtenerMes()]?.[categoria]) || 0;
}

function gastoDeCategoria(categoria) {
  return gastosPorCategoria(obtenerMes())[categoria] || 0;
}

function estadoPresupuesto(gastado, limite) {
  if (!limite) return { texto: 'Sin límite definido', clase: 'neutro' };

  const p = gastado / limite * 100;

  if (p >= 100) return { texto: 'Presupuesto superado', clase: 'rojo' };
  if (p >= 80) return { texto: 'Estás cerca del límite', clase: 'amarillo' };

  return { texto: 'Dentro del presupuesto', clase: 'verde' };
}

function resumenPresupuestos() {
  let limiteTotal = 0;
  let gastadoTotal = 0;

  CATEGORIAS.forEach(c => {
    limiteTotal += presupuestoDe(c);
    gastadoTotal += gastoDeCategoria(c);
  });

  return { limiteTotal, gastadoTotal, restante: limiteTotal - gastadoTotal };
}

function abrirPresupuestos() {
  renderizarPresupuestos();
  document.getElementById('modalPresupuestos')?.classList.add('abierto');
}

function cerrarPresupuestos() {
  document.getElementById('modalPresupuestos')?.classList.remove('abierto');
}

function mostrarTarjetaPresupuestos() {
  const r = resumenPresupuestos();

  ponerTexto('presupuestoAccesoLimite', formato(r.limiteTotal));
  ponerTexto('presupuestoAccesoGastado', formato(r.gastadoTotal));

  if (document.getElementById('modalPresupuestos')?.classList.contains('abierto')) {
    renderizarPresupuestos();
  }
}

function renderizarPresupuestos() {
  const lista = document.getElementById('listaPresupuestos');
  const total = document.getElementById('presupuestoTotal');

  if (!lista || !total) return;

  const r = resumenPresupuestos();

  ponerTexto('presupuestoMes', 'Configuración de ' + nombreMes(obtenerMes()));

  total.innerHTML = `
    <small>Presupuesto total del mes</small>
    <strong>${formato(r.limiteTotal)}</strong>
    <small>Gastado: ${formato(r.gastadoTotal)} · Restante: ${formato(r.restante)}</small>
  `;

  lista.innerHTML = CATEGORIAS.map((cat, i) => {
    const limite = presupuestoDe(cat);
    const gastado = gastoDeCategoria(cat);
    const est = estadoPresupuesto(gastado, limite);
    const pct = limite > 0 ? Math.min(100, gastado / limite * 100) : 0;
    const resto = limite - gastado;

    return `
      <div class="item">
        <div class="item-cab">
          <strong>${emojiCategoria(cat)} ${escapar(cat)}</strong>
          <span class="estado ${est.clase}">${est.texto}</span>
        </div>

        <div class="barra"><span class="${est.clase}" style="width:${pct}%"></span></div>

        <div class="item-datos">
          <span>Gastado: ${formato(gastado)}</span>
          <span>${limite
            ? (resto >= 0 ? 'Te quedan ' + formato(resto) : 'Excedido ' + formato(Math.abs(resto)))
            : 'Definí un límite'}</span>
        </div>

        <div class="edicion">
          <label for="lim-${i}">Límite mensual</label>
          <input class="input campoPresupuesto" id="lim-${i}" data-categoria="${escapar(cat)}"
            type="number" min="0" step="1000" inputmode="numeric" placeholder="Ej. 50000" value="${limite || ''}">
        </div>
      </div>
    `;
  }).join('');
}

function guardarPresupuestosMes() {
  const mes = obtenerMes();

  if (!datos.presupuestos[mes]) datos.presupuestos[mes] = {};

  document.querySelectorAll('.campoPresupuesto').forEach(campo => {
    const categoria = campo.dataset.categoria;
    const valor = Math.max(0, Number(campo.value) || 0);

    if (valor > 0) {
      datos.presupuestos[mes][categoria] = valor;
    } else {
      delete datos.presupuestos[mes][categoria];
    }
  });

  guardar();

  alert('¡Presupuestos guardados correctamente!');
}

function limpiarPresupuestosMes() {
  if (!confirm('¿Querés borrar los límites de este mes?')) return;

  delete datos.presupuestos[obtenerMes()];

  guardar();
}


// ----------------------------------------------------------------------
// 11. DEUDAS, CUOTAS Y PAGOS
// ----------------------------------------------------------------------
// Un solo sistema para todo lo que hay que pagar:
//  · pago único (una cuota)
//  · pago recurrente (al pagarlo se genera el vencimiento del mes siguiente)
//  · compra en cuotas (mismo importe o importes distintos)

const nuevaCuota = (numero, importe, vencimiento) => ({
  numero,
  importe,
  vencimiento,
  pagada: false,
  fechaPago: null
});

function nuevaDeuda() {
  abrirFormulario({
    titulo: 'Registrar un pago',
    subtitulo: 'Cuentas, servicios, tarjetas o compras en cuotas.',
    boton: 'Guardar',
    clase: 'btn-gasto',
    campos:
      campoTexto('nombre', 'Nombre del pago', 'Ej: Internet, alquiler, tarjeta') +
      campoSelect('categoria', 'Categoría', CATEGORIAS.map(c => [c, `${emojiCategoria(c)} ${c}`])) +
      campoSelect('tipo', 'Tipo de pago', [
        ['unico', 'Pago único'],
        ['recurrente', 'Gasto fijo mensual (alquiler, servicios, suscripciones)'],
        ['cuotas', 'En cuotas del mismo importe'],
        ['variables', 'En cuotas de distinto importe']
      ], 'onchange="ajustarFormDeuda()"') +
      campoImporte('importe', 'Importe') +
      `<div class="campo" id="g-cuotas">
         <label for="f-cuotas">¿Cuántas cuotas tiene?</label>
         <input class="input" id="f-cuotas" name="cuotas" type="number" inputmode="numeric" min="1" max="120" step="1" placeholder="Ej. 6">
       </div>
       <div class="campo" id="g-lista" hidden>
         <label for="f-lista">Importe de cada cuota (una por línea)</label>
         <textarea class="input" id="f-lista" name="lista" rows="5" placeholder="15000&#10;18000&#10;20000 2026-09-15"></textarea>
         <small>Cada línea es una cuota. Si querés otro vencimiento, escribilo después del importe (AAAA-MM-DD). Si no, se usa un mes después de la anterior.</small>
       </div>
       <div class="campo">
         <label for="f-fecha" id="l-fecha">Fecha de vencimiento</label>
         <input class="input" id="f-fecha" name="fecha" type="date" value="${fechaLocal()}">
       </div>`,
    alEnviar(fd) {
      const nombre = (fd.get('nombre') || '').trim();
      const tipo = fd.get('tipo');
      const fecha = fd.get('fecha') || '';

      if (!nombre) return 'Escribí el nombre del pago.';
      if (!fechaValida(fecha)) return 'Seleccioná una fecha de vencimiento válida.';

      const n = tipo === 'cuotas' ? Number(fd.get('cuotas')) : 1;

      if (tipo === 'cuotas' && (!Number.isInteger(n) || n < 1 || n > 120)) {
        return 'Ingresá una cantidad de cuotas válida (1 a 120).';
      }

      const cuotas = [];

      if (tipo === 'variables') {
        const lineas = String(fd.get('lista') || '').split('\n').map(l => l.trim()).filter(Boolean);

        if (lineas.length < 1 || lineas.length > 120) {
          return 'Escribí el importe de cada cuota, una por línea (hasta 120).';
        }

        for (let i = 0; i < lineas.length; i++) {
          const [textoImporte, textoFecha] = lineas[i].split(/\s+/);
          const imp = parseImporte(textoImporte);

          if (!Number.isFinite(imp) || imp <= 0) {
            return `Revisá el importe de la cuota ${i + 1}.`;
          }

          let venc = avanzarMeses(fecha, i);

          if (textoFecha) {
            if (!fechaValida(textoFecha)) {
              return `La fecha de la cuota ${i + 1} no es válida. Usá AAAA-MM-DD.`;
            }

            venc = textoFecha;
          }

          cuotas.push(nuevaCuota(i + 1, imp, venc));
        }
      } else {
        const importe = Number(fd.get('importe'));

        if (!Number.isFinite(importe) || importe <= 0) {
          return 'Ingresá un importe válido.';
        }

        const porCuota = tipo === 'cuotas' ? redondear(importe / n) : importe;

        for (let i = 0; i < n; i++) {
          const ultima = tipo === 'cuotas' && i === n - 1;

          cuotas.push(nuevaCuota(
            i + 1,
            ultima ? redondear(importe - porCuota * (n - 1)) : porCuota,
            avanzarMeses(fecha, i)
          ));
        }
      }

      datos.deudas.push({
        id: idUnico(),
        nombre,
        categoria: fd.get('categoria') || 'Deudas y cuotas',
        recurrente: tipo === 'recurrente',
        diaBase: Number(fecha.slice(8, 10)),
        montoTotal: redondear(cuotas.reduce((s, c) => s + c.importe, 0)),
        cuotas
      });

      guardar();
    }
  });

  ajustarFormDeuda();
}

// Muestra u oculta campos según el tipo de pago elegido.
function ajustarFormDeuda() {
  const tipo = document.getElementById('f-tipo')?.value;

  if (!tipo) return;

  const enCuotas = tipo === 'cuotas' || tipo === 'variables';

  document.getElementById('g-importe').hidden = tipo === 'variables';
  document.getElementById('g-cuotas').hidden = tipo !== 'cuotas';
  document.getElementById('g-lista').hidden = tipo !== 'variables';

  ponerTexto('l-importe', tipo === 'cuotas' ? 'Importe total' : 'Importe');
  ponerTexto('l-fecha', enCuotas ? 'Vencimiento de la primera cuota' : 'Fecha de vencimiento');
}

function saldoDeuda(d) {
  return (d.cuotas || [])
    .filter(c => !c.pagada)
    .reduce((s, c) => s + Number(c.importe || 0), 0);
}

function siguienteCuota(d) {
  return (d.cuotas || [])
    .filter(c => !c.pagada)
    .sort((a, b) => a.vencimiento.localeCompare(b.vencimiento))[0];
}

function estadoVencimiento(c) {
  const dif = diasEntre(fechaLocal(), c.vencimiento);

  if (dif < 0) return { texto: 'Vencida', clase: 'debt-alert' };
  if (dif === 0) return { texto: 'Vence hoy', clase: 'debt-alert' };
  if (dif <= 5) return { texto: `Vence en ${dif} días`, clase: 'debt-warning' };

  {
    const [ya, ym, yd] = String(c.vencimiento).split('-');
    return { texto: `Vence el ${yd}/${ym}/${ya}`, clase: '' };
  }
}

// Estado de una deuda para los filtros: pagado, vencido, proximo o pendiente.
function estadoDeuda(d) {
  const n = siguienteCuota(d);

  if (!n) return 'pagado';

  const dif = diasEntre(fechaLocal(), n.vencimiento);

  if (dif < 0) return 'vencido';
  if (dif <= 5) return 'proximo';

  return 'pendiente';
}

function nombreMovimientoPago(d, c) {
  return d.recurrente || d.cuotas.length === 1
    ? `Pago: ${d.nombre}`
    : `Pago de cuota: ${d.nombre} (${c.numero})`;
}

function filtrarDeudas(filtro) {
  filtroDeudas = filtro;
  mostrarDeudas();
}

function pagarCuota(id) {
  const d = datos.deudas.find(x => x.id === id);

  if (!d) return;

  const c = siguienteCuota(d);

  if (!c) return;

  const imp = Number(c.importe);

  if (datos.disponible < imp) {
    alert('No tenés suficiente dinero disponible para pagar esta cuota.');
    return;
  }

  const detalle = d.recurrente || d.cuotas.length === 1
    ? ''
    : `\nCuota ${c.numero} de ${d.cuotas.length}`;

  if (!confirm(`¿Confirmás el pago de ${d.nombre}?${detalle}\nImporte: ${formato(imp)}`)) return;

  datos.disponible -= imp;

  c.pagada = true;
  c.fechaPago = fechaLocal();

  c.movimientoId = registrarMovimiento(
    nombreMovimientoPago(d, c),
    imp,
    'gasto',
    d.categoria || 'Deudas y cuotas'
  );
  const movimientoPago = datos.movimientos.find(m => String(m.id) === String(c.movimientoId));
  if (movimientoPago) movimientoPago.movimientoDeudaId = d.id;

  // Un pago recurrente genera enseguida el vencimiento del mes siguiente.
  if (d.recurrente) {
    const mayor = Math.max(...d.cuotas.map(x => x.numero));

    d.cuotas.push({
      ...nuevaCuota(mayor + 1, imp, sumarMes(c.vencimiento, d.diaBase)),
      origen: c.numero
    });
  }

  guardar();

  if (!d.recurrente && d.cuotas.every(x => x.pagada)) {
    alert('¡Felicitaciones! Terminaste de pagar ' + d.nombre + '.');
  }
}

function deshacerPago(id) {
  const d = datos.deudas.find(x => x.id === id);

  if (!d) return;

  const c = d.cuotas
    .filter(x => x.pagada)
    .sort((a, b) => b.numero - a.numero)[0];

  if (!c) return;

  if (!confirm(`¿Deshacer el último pago de "${d.nombre}" y devolver ${formato(c.importe)} a tu disponible?`)) {
    return;
  }

  datos.disponible += Number(c.importe);

  if (c.movimientoId) {
    datos.movimientos = datos.movimientos.filter(m => m.id !== c.movimientoId);
  }

  if (d.recurrente) {
    d.cuotas = d.cuotas.filter(x => !(x.origen === c.numero && !x.pagada));
  }

  c.pagada = false;
  c.fechaPago = null;
  delete c.movimientoId;

  guardar();
}

function editarDeuda(id) {
  const d = datos.deudas.find(x => x.id === id);
  if (!d) return;
  const proxima = siguienteCuota(d);
  abrirFormulario({
    titulo: 'Editar compromiso',
    subtitulo: 'Los pagos ya realizados y su historial se mantienen intactos.',
    boton: 'Guardar cambios', clase: 'btn-gasto',
    campos: campoTexto('nombre', 'Nombre del compromiso', 'Ej: Internet, tarjeta...') +
      campoSelect('categoria', 'Categoría', CATEGORIAS.map(c => [c, `${emojiCategoria(c)} ${c}`])) +
      (proxima ? campoImporte('importe', 'Importe del próximo pago') + `<div class="campo"><label for="f-fecha">Vencimiento del próximo pago</label><input class="input" id="f-fecha" name="fecha" type="date" value="${proxima.vencimiento}"></div>` : '<p class="form-note">No quedan cuotas pendientes. Solo podrás cambiar el nombre y la categoría.</p>'),
    alEnviar(fd) {
      const nombre = String(fd.get('nombre') || '').trim();
      if (!nombre) return 'Escribí un nombre.';
      d.nombre = nombre; d.categoria = fd.get('categoria') || d.categoria;
      if (proxima) {
        const importe = Number(fd.get('importe')); const fecha = fd.get('fecha');
        if (!Number.isFinite(importe) || importe <= 0) return 'Ingresá un importe válido.';
        if (!fechaValida(fecha)) return 'Seleccioná una fecha válida.';
        proxima.importe = redondear(importe); proxima.vencimiento = fecha;
        d.montoTotal = redondear((d.cuotas || []).reduce((a,c) => a + Number(c.importe || 0), 0));
      }
      guardar();
    }
  });
  const n = document.getElementById('f-nombre'); if (n) n.value = d.nombre;
  const cat = document.getElementById('f-categoria'); if (cat) cat.value = d.categoria || 'Deudas y cuotas';
  const imp = document.getElementById('f-importe'); if (imp && proxima) imp.value = proxima.importe;
}

function eliminarDeuda(id) {
  const d = datos.deudas.find(x => x.id === id);

  if (!d) return;

  if (!confirm(`¿Eliminar "${d.nombre}"? Los pagos ya registrados en tus movimientos no se modifican.`)) {
    return;
  }

  datos.deudas = datos.deudas.filter(x => x.id !== id);

  guardar();
}

function mostrarDeudas() {
  const pend = cuotasPendientes().sort((a, b) => a.vencimiento.localeCompare(b.vencimiento));
  const prox = pend[0];

  ponerTexto('totalDeudaPendiente', formato(totalDeudaPendiente()));
  ponerTexto('proximoPagoDeuda', prox ? formato(prox.importe) : '$0');

  const f = document.getElementById('fechaProximoPago');

  if (f) {
    if (prox) {
      const e = estadoVencimiento(prox);
      f.textContent = `${prox.deudaNombre} · ${e.texto}`;
      f.className = e.clase;
    } else {
      f.textContent = 'Sin pagos pendientes';
      f.className = '';
    }
  }

  ponerTexto('compromisosProximoIngreso', formato(compromisosAntesDelIngreso()));

  document.getElementById('filtrosDeudas')?.classList.toggle('sin-datos', !datos.deudas.length);
  document.querySelectorAll('#filtrosDeudas button').forEach(b => {
    b.classList.toggle('activo', b.dataset.filtro === filtroDeudas);
  });

  const l = document.getElementById('listaDeudas');

  if (!l) return;

  if (!datos.deudas.length) {
    l.innerHTML = '<p class="debt-empty">Todavía no cargaste deudas ni pagos.</p>';
    return;
  }

  const lista = datos.deudas
    .filter(d => filtroDeudas === 'todos' || estadoDeuda(d) === filtroDeudas)
    .sort((a, b) => {
      const x = siguienteCuota(a);
      const y = siguienteCuota(b);

      if (!x && !y) return 0;
      if (!x) return 1;
      if (!y) return -1;

      return x.vencimiento.localeCompare(y.vencimiento);
    });

  if (!lista.length) {
    l.innerHTML = '<p class="debt-empty">No hay compromisos en esta sección.</p>';
    return;
  }

  l.innerHTML = lista.map(d => {
    const cs = d.cuotas || [];
    const pag = cs.filter(c => c.pagada).length;
    const fin = !siguienteCuota(d);
    const pc = cs.length ? pag / cs.length * 100 : 0;
    const n = siguienteCuota(d);
    const e = n ? estadoVencimiento(n) : null;
    const enCuotas = !d.recurrente && cs.length > 1;

    return `
      <div class="debt-item">
        <div class="debt-cab">
          <span class="debt-art emoji-art">${emojiCategoria(d.categoria || 'Deudas y cuotas')}</span>
          <div class="debt-nombre"><b>${escapar(d.nombre)}</b><small>${escapar(d.categoria || 'Deudas y cuotas')} · ${
            d.recurrente ? '↻ Gasto fijo mensual' : enCuotas ? 'En cuotas' : 'Pago único'
          }</small></div>
          ${fin
            ? '<span class="debt-badge debt-ok">¡Pagado!</span>'
            : `<span class="debt-badge ${e.clase}">${escapar(e.texto).replace(/\d{4}-(\d{2})-(\d{2})/, '$2/$1')}</span>`}
        </div>

        ${enCuotas ? `
          <div class="debt-progress"><div style="width:${pc}%"></div></div>
          <div class="debt-fila"><span>${pag} de ${cs.length} cuotas pagadas</span><span>Total ${formato(d.montoTotal)}</span></div>
        ` : d.recurrente ? `
          <div class="debt-fila"><span>${pag} pagos registrados</span></div>
        ` : ''}

        <div class="debt-datos">
          <div><small>Saldo pendiente</small><strong>${formato(saldoDeuda(d))}</strong></div>
          ${fin ? '' : `<div><small>${enCuotas ? 'Próxima cuota' : 'Próximo pago'}</small><strong>${formato(n.importe)}</strong></div>`}
        </div>

        <div class="debt-actions">
          ${fin ? '' : `<button class="debt-button" onclick="pagarCuota(${Number(d.id)})">Registrar pago</button>`}
          <details class="debt-mas">
            <summary aria-label="Más acciones">⋯</summary>
            <div class="debt-mas-lista">
              ${pag ? `<button class="debt-button claro" onclick="deshacerPago(${Number(d.id)})">Deshacer último pago</button>` : ''}
              <button class="debt-button claro" onclick="editarDeuda(${Number(d.id)})">Editar</button>
              <button class="debt-button peligro" onclick="eliminarDeuda(${Number(d.id)})">Eliminar</button>
            </div>
          </details>
        </div>
      </div>
    `;
  }).join('');
}


// ----------------------------------------------------------------------
// 12. CATEGORÍAS Y ESTADÍSTICAS
// ----------------------------------------------------------------------

function filasCategorias(agregado, total) {
  return Object.entries(agregado)
    .sort((x, y) => y[1] - x[1])
    .map(([k, v]) => `
      <div class="category-row">
        <div class="category-row-header">
          <div class="category-label">
            <span class="category-illustration emoji-art">${emojiCategoria(k)}</span>
            <strong>${escapar(k)}</strong>
          </div>
          <span>${formato(v)} · ${Math.round(v / total * 100)}%</span>
        </div>
        <div class="category-track"><div style="width:${v / total * 100}%"></div></div>
      </div>
    `).join('');
}

function mostrarCategorias() {
  const c = document.getElementById('resumenCategorias');

  if (!c) return;

  const a = gastosPorCategoria(obtenerMes());
  const total = Object.values(a).reduce((s, v) => s + v, 0);

  ponerTexto('totalGastosMes', formato(total));

  c.innerHTML = total
    ? filasCategorias(a, total)
    : '<p class="category-empty">Todavía no hay gastos este mes.</p>';
}

function obtenerUltimosSeisMeses() {
  const r = [];
  const h = new Date();

  for (let i = 5; i >= 0; i--) {
    r.push(fechaLocal(new Date(h.getFullYear(), h.getMonth() - i, 1)).slice(0, 7));
  }

  return r;
}

function mostrarEstadisticas() {
  const b = document.getElementById('statsBalance');

  if (!b) return;

  const r = calcularResumenMes(obtenerMes());
  const res = totalReservado();
  const deu = totalDeudaPendiente();

  b.textContent = formato(r.balance);
  b.className = r.balance >= 0 ? 'stats-positive' : 'stats-negative';

  ponerTexto('statsIngresos', formato(r.ingresos));
  ponerTexto('statsGastos', formato(r.gastos));
  ponerTexto('statsReservado', formato(res));
  ponerTexto('statsDeudas', formato(deu));

  ponerTexto('statsMesNombre', nombreMes(obtenerMes()));

  mostrarGraficoSeisMeses();
  mostrarCategoriasEstadisticas();
  mostrarResumenAhorro(r, res);
  mostrarConsejoEstadistico(r, deu);
}

function mostrarGraficoSeisMeses() {
  const c = document.getElementById('statsGrafico');

  if (!c) return;

  const vals = obtenerUltimosSeisMeses().map(m => ({ mes: m, ...calcularResumenMes(m) }));
  const max = Math.max(1, ...vals.flatMap(v => [v.ingresos, v.gastos]));

  c.innerHTML = `
    <div class="stats-chart">
      ${vals.map(v => {
        const et = new Date(
          Number(v.mes.slice(0, 4)),
          Number(v.mes.slice(5, 7)) - 1,
          1
        ).toLocaleDateString('es-AR', { month: 'short' });

        return `
          <div class="stats-month">
            <div class="stats-bars">
              <div class="stats-bar stats-income" style="height:${v.ingresos / max * 100}%" title="Ingresos: ${formato(v.ingresos)}"></div>
              <div class="stats-bar stats-expense" style="height:${v.gastos / max * 100}%" title="Gastos: ${formato(v.gastos)}"></div>
            </div>
            <small>${escapar(et)}</small>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function mostrarCategoriasEstadisticas() {
  const c = document.getElementById('statsCategorias');

  if (!c) return;

  const a = gastosPorCategoria(obtenerMes());
  const t = Object.values(a).reduce((s, v) => s + v, 0);

  c.innerHTML = t
    ? filasCategorias(a, t)
    : '<p class="stats-empty">Todavía no hay gastos registrados este mes.</p>';
}

function mostrarResumenAhorro(r, res) {
  const c = document.getElementById('statsAhorro');

  if (!c) return;

  const p = r.ingresos > 0 ? r.balance / r.ingresos * 100 : 0;

  c.innerHTML = `
    <div class="stats-grid">
      <div class="stats-card">
        <span>Balance del mes</span>
        <strong class="${r.balance >= 0 ? 'stats-positive' : 'stats-negative'}">${formato(r.balance)}</strong>
      </div>
      <div class="stats-card">
        <span>Dinero reservado</span>
        <strong>${formato(res)}</strong>
      </div>
    </div>
    ${r.ingresos > 0 ? `<p class="stats-empty">Tu balance representa el ${p.toFixed(1)}% de tus ingresos.</p>` : ''}
  `;
}

function mostrarConsejoEstadistico(r, d) {
  ponerTexto(
    'statsConsejo',
    r.ingresos === 0 && r.gastos === 0
      ? 'Todavía no hay movimientos suficientes para analizar este mes.'
      : r.balance < 0
        ? 'Tus gastos superan tus ingresos registrados. Revisá las categorías con mayor consumo.'
        : d > 0
          ? `Tu balance es positivo. Recordá que todavía tenés ${formato(d)} de deuda pendiente.`
          : '¡Buen trabajo! Tus ingresos superan tus gastos registrados. Seguí fortaleciendo tus ahorros.'
  );
}


// ----------------------------------------------------------------------
// 13. CALENDARIO
// ----------------------------------------------------------------------

// Cada fecha guarda sus eventos para no recorrer todo cada vez que se dibuja.
function construirIndiceEventosCalendario() {
  const indice = new Map();

  function agregar(fecha, evento) {
    if (!fecha) return;
    if (!indice.has(fecha)) indice.set(fecha, []);
    indice.get(fecha).push(evento);
  }

  if (datos.fechaProximoIngreso) {
    agregar(datos.fechaProximoIngreso, {
      tipo: 'ingreso',
      titulo: 'Próximo ingreso',
      importe: null,
      detalle: 'Fecha de cobro programada'
    });
  }

  datos.movimientos.forEach(m => {
    if (!m.fechaISO) return;

    agregar(m.fechaISO, {
      tipo: m.tipo === 'ingreso' || m.tipo === 'retiro' ? 'ingreso' : 'gasto',
      titulo: m.nombre,
      importe: Number(m.importe || 0),
      detalle: m.categoria || (m.tipo === 'ingreso' ? 'Ingreso' : 'Gasto')
    });
  });

  datos.deudas.forEach(d => {
    (d.cuotas || []).forEach(c => {
      if (c.vencimiento && !c.pagada) {
        agregar(c.vencimiento, {
          tipo: 'deuda',
          titulo: d.nombre,
          importe: Number(c.importe || 0),
          detalle: `Vencimiento de cuota ${c.numero}`
        });
      }

      // Los pagos nuevos ya figuran como movimiento; solo se agregan
      // los que no tienen un movimiento asociado.
      if (c.fechaPago && c.pagada && !c.movimientoId) {
        const nombre = nombreMovimientoPago(d, c);
        const yaEsta = datos.movimientos.some(m => m.fechaISO === c.fechaPago && m.nombre === nombre);

        if (!yaEsta) {
          agregar(c.fechaPago, {
            tipo: 'gasto',
            titulo: `Pago: ${d.nombre}`,
            importe: Number(c.importe || 0),
            detalle: `Cuota ${c.numero} pagada`
          });
        }
      }
    });
  });

  indiceEventosCalendario = indice;
}

function eventosDeFecha(fecha) {
  return indiceEventosCalendario.get(fecha) || [];
}

function cambiarMesCalendario(n) {
  calendarioMes += n;

  if (calendarioMes > 11) {
    calendarioMes = 0;
    calendarioAnio++;
  }

  if (calendarioMes < 0) {
    calendarioMes = 11;
    calendarioAnio--;
  }

  const ultimo = new Date(calendarioAnio, calendarioMes + 1, 0).getDate();
  const dia = Number(fechaSeleccionada.slice(8, 10));

  fechaSeleccionada = fechaLocal(new Date(calendarioAnio, calendarioMes, Math.min(dia, ultimo)));

  mostrarCalendario();
}

function seleccionarFechaCalendario(f) {
  fechaSeleccionada = f;
  mostrarCalendario();
}

function mostrarCalendario() {
  const t = document.getElementById('calendarTitulo');
  const g = document.getElementById('calendarGrid');

  if (!t || !g) return;

  const p = new Date(calendarioAnio, calendarioMes, 1);
  const n = new Date(calendarioAnio, calendarioMes + 1, 0).getDate();
  const off = (p.getDay() + 6) % 7;

  t.textContent = p.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' });

  let h = ['L', 'M', 'M', 'J', 'V', 'S', 'D']
    .map(x => `<div class="calendar-weekday">${x}</div>`)
    .join('');

  for (let i = 0; i < off; i++) {
    h += '<div class="calendar-day empty"></div>';
  }

  for (let d = 1; d <= n; d++) {
    const f = fechaLocal(new Date(calendarioAnio, calendarioMes, d));
    const tipos = [...new Set(eventosDeFecha(f).map(x => x.tipo))];

    const cl = [
      'calendar-day',
      f === fechaLocal() ? 'today' : '',
      f === fechaSeleccionada ? 'selected' : ''
    ].filter(Boolean).join(' ');

    h += `
      <button class="${cl}" onclick="seleccionarFechaCalendario('${f}')">
        <span class="calendar-day-number">${d}</span>
        <span class="calendar-dots">${tipos.map(x => `<i class="calendar-dot ${x}"></i>`).join('')}</span>
      </button>
    `;
  }

  g.innerHTML = h;

  mostrarDetalleCalendario(fechaSeleccionada);
  mostrarProximosCompromisos();
}

function mostrarDetalleCalendario(f) {
  const c = document.getElementById('calendarDetalle');

  if (!c) return;

  const ev = eventosDeFecha(f);
  const [a, m, d] = f.split('-');

  const tit = new Date(Number(a), Number(m) - 1, Number(d)).toLocaleDateString('es-AR', {
    weekday: 'long', day: 'numeric', month: 'long'
  });

  if (!ev.length) {
    c.innerHTML = `
      <h3>${escapar(tit)}</h3>
      <p class="stats-empty">No hay movimientos ni vencimientos registrados para este día.</p>
    `;
    return;
  }

  c.innerHTML = `
    <h3>${escapar(tit)}</h3>
    ${ev.map(x => {
      const cl = x.tipo === 'ingreso'
        ? 'calendar-income-text'
        : x.tipo === 'deuda'
          ? 'calendar-debt-text'
          : 'calendar-expense-text';

      return `
        <div class="calendar-event">
          <div>
            <strong>${escapar(x.titulo)}</strong>
            <small>${escapar(x.detalle)}</small>
          </div>
          <strong class="${cl}">${x.importe === null ? 'Por registrar' : formato(x.importe)}</strong>
        </div>
      `;
    }).join('')}
  `;
}

function mostrarProximosCompromisos() {
  const c = document.getElementById('calendarProximos');

  if (!c) return;

  const hoy = fechaLocal();

  const items = cuotasPendientes()
    .filter(x => x.vencimiento >= hoy)
    .sort((a, b) => a.vencimiento.localeCompare(b.vencimiento))
    .slice(0, 5)
    .map(x => ({
      tipo: 'deuda',
      nombre: x.deudaNombre,
      importe: x.importe,
      fecha: x.vencimiento,
      numero: x.numero
    }));

  if (datos.fechaProximoIngreso >= hoy) {
    items.push({ tipo: 'ingreso', nombre: 'Próximo ingreso', fecha: datos.fechaProximoIngreso });
  }

  items.sort((a, b) => a.fecha.localeCompare(b.fecha));

  if (!items.length) {
    c.innerHTML = '<p class="stats-empty">No tenés compromisos próximos registrados.</p>';
    return;
  }

  c.innerHTML = items.slice(0, 6).map(x => {
    const [a, m, d] = x.fecha.split('-');

    return `
      <div class="calendar-event">
        <div>
          <strong>${escapar(x.nombre)}</strong>
          <small>${x.tipo === 'ingreso' ? 'Fecha de cobro' : `Cuota ${x.numero} · ${d}/${m}/${a}`}</small>
        </div>
        <strong class="${x.tipo === 'ingreso' ? 'calendar-income-text' : 'calendar-debt-text'}">
          ${x.tipo === 'ingreso' ? 'Ingreso' : formato(x.importe)}
        </strong>
      </div>
    `;
  }).join('');
}


// ----------------------------------------------------------------------
// 14. ASISTENTE FINANCIERO
// ----------------------------------------------------------------------

function obtenerAnalisis() {
  const mes = obtenerMes();
  const categorias = Object.entries(gastosPorCategoria(mes)).sort((a, b) => b[1] - a[1]);

  return {
    disponible: Number(datos.disponible || 0),
    reservado: totalReservado(),
    deuda: totalDeudaPendiente(),
    compromisos: compromisosAntesDelIngreso(),
    limite: calcularLimite(),
    resumen: calcularResumenMes(mes),
    categorias,
    categoriaMayor: categorias[0],
    pendientes: cuotasPendientes()
      .filter(c => c.vencimiento >= fechaLocal())
      .sort((a, b) => a.vencimiento.localeCompare(b.vencimiento)),
    dias: datos.diasRestantes,
    gastosHoy: Number(datos.gastosHoy || 0)
  };
}

function generarDiagnostico(a) {
  if (a.disponible <= 0) {
    return {
      texto: 'Tu dinero disponible está en cero o en negativo. Priorizá los gastos esenciales y evitá asumir nuevos compromisos.',
      clase: 'danger'
    };
  }

  if (a.compromisos >= a.disponible && a.compromisos > 0) {
    return {
      texto: 'Cuidado: los pagos previstos antes de tu próximo ingreso consumen todo tu dinero disponible. Revisá los vencimientos.',
      clase: 'danger'
    };
  }

  if (a.dias > 0 && a.limite < 5000) {
    return {
      texto: 'Tu margen diario es reducido. Conviene priorizar alimentos, transporte y servicios, y postergar compras no esenciales.',
      clase: 'warning'
    };
  }

  if (a.gastosHoy > a.limite && a.dias > 0) {
    return {
      texto: 'Hoy superaste el límite diario calculado. Si podés, compensá reduciendo gastos en los próximos días.',
      clase: 'warning'
    };
  }

  if (a.resumen.balance < 0) {
    return {
      texto: 'Este mes registraste más gastos que ingresos. Revisá qué categorías están consumiendo más dinero.',
      clase: 'warning'
    };
  }

  return {
    texto: 'Tu situación actual tiene margen para organizarte. Mantené controlados los gastos y reservá dinero para los próximos compromisos.',
    clase: ''
  };
}

const tarjetaAI = (titulo, valor, clase = '') => `
  <div class="mft-ai-metric ${clase}">
    <span>${titulo}</span>
    <strong>${formato(valor)}</strong>
  </div>`;

function consultarAsistente() {
  document.getElementById('mft-ai-overlay')?.remove();

  const a = obtenerAnalisis();
  const diagnostico = generarDiagnostico(a);

  const overlay = document.createElement('div');
  overlay.id = 'mft-ai-overlay';
  overlay.className = 'mft-ai-overlay';

  overlay.innerHTML = `
    <section class="mft-ai-window" role="dialog" aria-modal="true" aria-label="Asistente financiero">
      <header class="mft-ai-header">
        <div class="mft-ai-header-top">
          <div class="mft-ai-symbol">✦</div>
          <div>
            <h2>Asistente financiero</h2>
            <p>Tu dinero, analizado en un solo lugar</p>
          </div>
          <button class="mft-ai-close" id="mftAiCerrar" aria-label="Cerrar">×</button>
        </div>
      </header>

      <div class="mft-ai-content">
        <div class="mft-ai-greeting">
          <strong>¡Hola! Este es tu diagnóstico financiero.</strong>
          Analicé tus movimientos, sobres, deudas y fecha de cobro registrados.
        </div>

        <div class="mft-ai-section-title">TU SITUACIÓN ACTUAL</div>

        <div class="mft-ai-metrics">
          ${tarjetaAI('Dinero disponible', a.disponible, 'green')}
          ${tarjetaAI('Dinero reservado', a.reservado)}
          ${tarjetaAI('Deudas pendientes', a.deuda, 'red')}
          ${tarjetaAI('Pagos antes del cobro', a.compromisos)}
          ${tarjetaAI('Podés gastar por día', a.limite, 'green')}
          ${tarjetaAI('Gastos de hoy', a.gastosHoy)}
        </div>

        <div class="mft-ai-advice ${diagnostico.clase}">
          <strong>✦ Mi diagnóstico</strong><br>
          ${escapar(diagnostico.texto)}
        </div>

        <div class="mft-ai-section-title">ANÁLISIS DEL MES</div>

        <div class="mft-ai-metrics">
          ${tarjetaAI('Ingresos', a.resumen.ingresos, 'green')}
          ${tarjetaAI('Gastos', a.resumen.gastos, 'red')}
          ${tarjetaAI('Balance', a.resumen.balance, a.resumen.balance >= 0 ? 'green' : 'red')}
        </div>

        <div class="mft-ai-advice">
          <strong>Mayor gasto por categoría</strong><br>
          ${a.categoriaMayor
            ? `${escapar(a.categoriaMayor[0])}: ${formato(a.categoriaMayor[1])}`
            : 'Todavía no hay gastos categorizados este mes.'}
        </div>

        <div class="mft-ai-advice">
          <strong>Próximo compromiso</strong><br>
          ${a.pendientes.length
            ? `${escapar(a.pendientes[0].deudaNombre)} · ${formato(a.pendientes[0].importe)} · ${escapar(a.pendientes[0].vencimiento)}`
            : 'No tenés cuotas futuras pendientes registradas.'}
          <br><br>
          <strong>Próximo ingreso:</strong>
          ${escapar(datos.fechaProximoIngreso)} (${a.dias} días restantes).
        </div>

        <div class="mft-ai-section-title">¿QUÉ QUERÉS CONSULTAR?</div>

        <div class="mft-ai-quick">
          <button data-question="¿Cuánto puedo gastar hoy?">💳 ¿Cuánto puedo gastar hoy?</button>
          <button data-question="¿Puedo comprar algo de $30000?">🛍️ ¿Puedo hacer una compra?</button>
          <button data-question="¿Cómo puedo ahorrar?">🐷 ¿Cómo puedo ahorrar?</button>
          <button data-question="¿Cómo están mis deudas?">📅 ¿Cómo están mis deudas?</button>
          <button data-question="¿En qué estoy gastando más?">📊 ¿En qué gasto más?</button>
          <button data-question="¿Cómo llego al próximo cobro?">🎯 ¿Cómo llego al cobro?</button>
        </div>

        <div class="mft-ai-chat" id="mftAiChat">
          <div class="mft-ai-message bot">
            También podés escribirme tu pregunta. Voy a responder usando los datos que tenés registrados.
          </div>
        </div>

        <form class="mft-ai-input-row" id="mftAiForm">
          <input id="mftAiPregunta" type="text" placeholder="Escribí tu consulta..." autocomplete="off" maxlength="250">
          <button type="submit">Enviar</button>
        </form>

        <div class="mft-ai-footnote">
          Análisis automático basado en tus registros. Si faltan datos,
          las recomendaciones pueden ser limitadas.
        </div>
      </div>
    </section>
  `;

  document.body.appendChild(overlay);

  document.getElementById('mftAiCerrar').onclick = cerrarAsistente;

  overlay.addEventListener('click', e => {
    if (e.target === overlay) cerrarAsistente();
  });

  overlay.querySelectorAll('[data-question]').forEach(b => {
    b.addEventListener('click', () => responderPregunta(b.dataset.question));
  });

  document.getElementById('mftAiForm').addEventListener('submit', e => {
    e.preventDefault();

    const input = document.getElementById('mftAiPregunta');
    const pregunta = input.value.trim();

    if (!pregunta) return;

    input.value = '';
    responderPregunta(pregunta);
  });
}

function cerrarAsistente() {
  document.getElementById('mft-ai-overlay')?.remove();
  restaurarNavegacionDesdePantalla();
}

function agregarMensajeAI(texto, tipo) {
  const chat = document.getElementById('mftAiChat');

  if (!chat) return;

  const mensaje = document.createElement('div');
  mensaje.className = `mft-ai-message ${tipo}`;
  mensaje.textContent = texto;

  chat.appendChild(mensaje);
  mensaje.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function extraerImporte(texto) {
  const normal = texto.toLowerCase();

  const mil = normal.match(/(\d+(?:[.,]\d+)?)\s*mil\b/);
  if (mil) return Number(mil[1].replace(',', '.')) * 1000;

  const numero = normal.match(/\$?\s*(\d{1,3}(?:[.,]\d{3})+|\d+)/);

  return numero ? Number(numero[1].replace(/[.,]/g, '')) : null;
}

function responderPregunta(pregunta) {
  agregarMensajeAI(pregunta, 'user');

  const t = pregunta.toLowerCase();
  const a = obtenerAnalisis();
  const margen = Math.max(0, a.disponible - a.compromisos);

  let r;

  if ((t.includes('hoy') || t.includes('diario') || t.includes('por día')) && !t.includes('compr')) {
    r =
      `Tu límite diario calculado es ${formato(a.limite)}.\n` +
      `Hoy ya registraste ${formato(a.gastosHoy)} en gastos.\n\n` +
      (a.gastosHoy > a.limite
        ? 'Ya superaste el límite diario. Si podés, evitá gastos no esenciales.'
        : 'Intentá mantener tus gastos dentro de ese límite para llegar mejor al próximo cobro.');

  } else if (t.includes('compr') || t.includes('puedo gastar') || t.includes('puedo comprar')) {
    const monto = extraerImporte(t);

    if (monto && monto > 0) {
      if (monto > margen) {
        r =
          `No te recomiendo hacer esa compra por ${formato(monto)}.\n\n` +
          `Tu dinero disponible es ${formato(a.disponible)} y tenés ${formato(a.compromisos)} comprometidos antes del próximo cobro.\n` +
          `Después de esos pagos quedarían ${formato(margen)}.`;
      } else if (monto > a.limite && a.dias > 0) {
        r =
          `La compra de ${formato(monto)} podría entrar en tu saldo, pero supera tu presupuesto diario de ${formato(a.limite)}.\n\n` +
          'Te conviene evaluar si es necesaria y si no afecta los próximos días.';
      } else {
        r =
          `Según tus registros, tenés margen para esa compra de ${formato(monto)}.\n\n` +
          `Después de pagar los compromisos previstos quedarían ${formato(margen - monto)}.\n\n` +
          'Antes de decidir, asegurate de reservar lo necesario para alimentos, transporte y otros gastos esenciales.';
      }
    } else {
      r =
        `Tu dinero disponible es ${formato(a.disponible)}.\n` +
        `Tus pagos previstos antes del cobro suman ${formato(a.compromisos)}.\n` +
        `Tu margen después de esos compromisos es ${formato(margen)}.\n\n` +
        'Decime cuánto cuesta lo que querés comprar y puedo comparar ese importe con tu margen.';
    }

  } else if (t.includes('ahorr') || t.includes('guardar') || t.includes('sobre') || t.includes('meta')) {
    const objetivo = datos.sobres.find(s => Number(s.objetivo || 0) > Number(s.saldo || 0));

    r = objetivo
      ? `Tu sobre "${objetivo.nombre}" tiene ${formato(objetivo.saldo)} de ${formato(objetivo.objetivo)}.\n` +
        `Te faltan ${formato(objetivo.objetivo - objetivo.saldo)} para alcanzar ese objetivo.\n\n` +
        `Tu límite diario actual es ${formato(a.limite)}. Podés empezar reservando una cantidad pequeña que no comprometa tus gastos esenciales.`
      : `Tenés ${formato(a.reservado)} reservado entre sobres y metas.\n` +
        `Tu margen disponible después de los pagos previstos es ${formato(margen)}.\n\n` +
        'Podés crear un objetivo de ahorro y separar dinero de forma gradual, sin comprometer el dinero de tus necesidades.';

  } else if (t.includes('deuda') || t.includes('cuota') || t.includes('venc') || t.includes('pago')) {
    r =
      `Tu deuda pendiente total es ${formato(a.deuda)}.\n` +
      `Los compromisos antes del próximo ingreso suman ${formato(a.compromisos)}.\n\n`;

    r += a.pendientes.length
      ? 'Tus próximos vencimientos:\n' +
        a.pendientes.slice(0, 4).map(c => `• ${c.deudaNombre}: ${formato(c.importe)} — ${c.vencimiento}`).join('\n')
      : 'No hay cuotas futuras pendientes registradas.';

  } else if (t.includes('gast') || t.includes('categor') || t.includes('dónde') || t.includes('donde')) {
    r = a.categorias.length
      ? 'Tus gastos de este mes por categoría:\n' +
        a.categorias.slice(0, 5).map(([k, v]) => `• ${k}: ${formato(v)}`).join('\n')
      : 'Todavía no tenés gastos registrados este mes. Cuando registres movimientos, voy a poder analizar tus categorías.';

  } else if (
    t.includes('cobro') || t.includes('lleg') || t.includes('próximo ingreso') ||
    t.includes('proximo ingreso') || t.includes('fin de mes')
  ) {
    r =
      `Faltan ${a.dias} días para tu próximo ingreso (${datos.fechaProximoIngreso}).\n` +
      `Tenés ${formato(a.disponible)} disponibles y ${formato(a.compromisos)} comprometidos en pagos.\n` +
      `Tu límite diario es ${formato(a.limite)}.\n\n` +
      (a.limite > 0
        ? 'Si respetás ese límite, tendrás una referencia para distribuir el dinero hasta cobrar.'
        : 'Tu margen diario es cero. Revisá los gastos y compromisos que podés reorganizar.');

  } else if (
    t.includes('resumen') || t.includes('situación') || t.includes('situacion') ||
    t.includes('cómo estoy') || t.includes('como estoy')
  ) {
    r =
      'Tu resumen actual:\n' +
      `• Disponible: ${formato(a.disponible)}\n` +
      `• Reservado: ${formato(a.reservado)}\n` +
      `• Deudas: ${formato(a.deuda)}\n` +
      `• Ingresos del mes: ${formato(a.resumen.ingresos)}\n` +
      `• Gastos del mes: ${formato(a.resumen.gastos)}\n` +
      `• Balance: ${formato(a.resumen.balance)}\n` +
      `• Límite diario: ${formato(a.limite)}`;

  } else {
    r =
      'Puedo ayudarte a revisar tu límite diario, analizar tus gastos, evaluar una compra, organizar tus deudas o planificar tus ahorros.\n\n' +
      'Probá preguntarme, por ejemplo: «¿Puedo comprar algo de $30.000?»';
  }

  agregarMensajeAI(r, 'bot');
}


// ----------------------------------------------------------------------
// 15. INICIO
// ----------------------------------------------------------------------

function cerrarVentana(overlay) {
  if (overlay.id === 'modalFormulario') {
    cerrarFormulario();
  } else {
    overlay.classList.remove('abierto');
  }
}


// ----------------------------------------------------------------------
// 16. LECTOR DE COMPROBANTES — ETAPA 3
// OCR de imágenes con Tesseract.js. Ningún dato se registra sin revisión.
// ----------------------------------------------------------------------
let archivosComprobantesSeleccionados = [];
let resultadosLecturaComprobantes = [];

function mostrarSeleccionComprobantes() {
  const panel = document.getElementById('seleccionComprobantes');
  if (!panel) return;
  if (!archivosComprobantesSeleccionados.length) {
    panel.hidden = true; panel.innerHTML = ''; return;
  }
  panel.hidden = false;
  const total = archivosComprobantesSeleccionados.length;
  panel.innerHTML = `<strong>${total} ${total === 1 ? 'archivo seleccionado' : 'archivos seleccionados'}</strong>
    <ul class="receipt-file-list">${archivosComprobantesSeleccionados.map(f => `<li><span>${escapar(f.name)}</span><span>${(f.size / 1024 / 1024).toFixed(2)} MB</span></li>`).join('')}</ul>
    <button type="button" id="analizarComprobantes" class="receipt-primary">Leer comprobante(s)</button>
    <button type="button" id="limpiarSeleccionComprobantes">Cancelar selección</button>
    <p>La lectura es una sugerencia: revisá los datos antes de confirmar. Los archivos no se guardan.</p>`;
  document.getElementById('limpiarSeleccionComprobantes')?.addEventListener('click', limpiarSeleccionComprobantes);
  document.getElementById('analizarComprobantes')?.addEventListener('click', analizarComprobantes);
}

// Lectura automática: al elegir una foto se lee sola, sin apretar otro botón.
// La revisión y el botón de guardar se mantienen: nada se registra sin confirmar.
let leyendoComprobantes = false;
function lecturaAutomaticaComprobantes() {
  if (leyendoComprobantes || !archivosComprobantesSeleccionados.length) return;
  leyendoComprobantes = true;
  const panel = document.getElementById('lectorComprobantes');
  const seleccion = document.getElementById('seleccionComprobantes');
  if (seleccion) seleccion.hidden = true;
  if (panel) { panel.hidden = false; panel.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  Promise.resolve(analizarComprobantes()).catch(() => {}).finally(() => { leyendoComprobantes = false; });
}

function agregarArchivosComprobantes(lista) {
  const cantidadAntes = archivosComprobantesSeleccionados.length;
  const permitidos = Array.from(lista || []).filter(f => f.type === 'application/pdf' || f.type.startsWith('image/') || /\.pdf$/i.test(f.name));
  if ((lista?.length || 0) > permitidos.length) alert('Algunos archivos no son imágenes ni PDF y no se agregaron.');
  const claves = new Set(archivosComprobantesSeleccionados.map(f => `${f.name}|${f.size}|${f.lastModified}`));
  permitidos.forEach(f => { const k = `${f.name}|${f.size}|${f.lastModified}`; if (!claves.has(k)) { archivosComprobantesSeleccionados.push(f); claves.add(k); } });
  mostrarSeleccionComprobantes();
  if (archivosComprobantesSeleccionados.length > cantidadAntes) lecturaAutomaticaComprobantes();
}

function limpiarSeleccionComprobantes() {
  archivosComprobantesSeleccionados = []; resultadosLecturaComprobantes = [];
  ['entradaCamara','entradaArchivos'].forEach(id => { const e=document.getElementById(id); if(e)e.value=''; });
  mostrarSeleccionComprobantes();
  const panel=document.getElementById('lectorComprobantes'); if(panel){panel.hidden=true;panel.innerHTML='';}
}

// PDF -> imagen: se dibuja la primera página y se lee como si fuera una foto.
// Usa pdf.js (archivos pdf.min.mjs y pdf.worker.min.mjs, junto a index.html).
async function pdfAImagen(archivo) {
  const pdfjs = await import('./pdf.min.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = new URL('./pdf.worker.min.mjs', document.baseURI).href;
  const buffer = await archivo.arrayBuffer();
  const pdf = await pdfjs.getDocument({ data: buffer }).promise;
  const pagina = await pdf.getPage(1);
  const base = pagina.getViewport({ scale: 1 });
  const escala = Math.min(3, Math.max(1.5, 1800 / base.width));
  const vista = pagina.getViewport({ scale: escala });
  const lienzo = document.createElement('canvas');
  lienzo.width = Math.floor(vista.width);
  lienzo.height = Math.floor(vista.height);
  const ctx = lienzo.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, lienzo.width, lienzo.height);
  await pagina.render({ canvasContext: ctx, viewport: vista }).promise;
  const blob = await new Promise(ok => lienzo.toBlob(ok, 'image/jpeg', 0.92));
  if (!blob) throw new Error('No se pudo convertir el PDF.');
  return new File([blob], String(archivo.name || 'comprobante').replace(/\.pdf$/i, '') + '.jpg', { type: 'image/jpeg' });
}
window.mftPdfAImagen = pdfAImagen;

async function cargarMotorOCR() {
  if (window.Tesseract) return window.Tesseract;
  if (window.__cargandoTesseract) return window.__cargandoTesseract;
  window.__cargandoTesseract = new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
    script.onload=()=>resolve(window.Tesseract);
    script.onerror=()=>reject(new Error('No se pudo cargar el lector OCR. Revisá tu conexión a internet e intentá nuevamente.'));
    document.head.appendChild(script);
  });
  return window.__cargandoTesseract;
}

function extraerImporteOCR(texto) {
  // Mercado Pago puede mostrar los centavos como superíndices: $36.972⁸⁷.
  // Capturamos TODO el importe entero (no solamente el último dígito) antes
  // de convertir los dos superíndices en decimales.
  const mapaSuperindice = { '⁰':'0', '¹':'1', '²':'2', '³':'3', '⁴':'4', '⁵':'5', '⁶':'6', '⁷':'7', '⁸':'8', '⁹':'9' };
  const superindices = '[⁰¹²³⁴⁵⁶⁷⁸⁹]';
  let textoBase = String(texto || '').replace(/\u00a0/g, ' ');

  // Ejemplos: 36.972⁸⁷ -> 36.972,87 | 36972⁸⁷ -> 36972,87
  // También admite un espacio accidental entre los dos superíndices.
  const reSuper = new RegExp('([0-9](?:[0-9. ]*[0-9])?)\\s*(' + superindices + '{2})(?!' + superindices + ')', 'g');
  textoBase = textoBase.replace(reSuper, (_, entero, centavos) =>
    entero.replace(/[ .]+$/g, '') + ',' + Array.from(centavos).map(d => mapaSuperindice[d]).join('')
  );

  const lineas = textoBase.split(/\n/).map(x => x.trim()).filter(Boolean);
  const candidatos = [];
  const patrones = [
    /(?:\$\s*)?([0-9]{1,3}(?:\.[0-9]{3})+(?:,[0-9]{2})?)/g,
    /(?:\$\s*)([0-9]+(?:,[0-9]{2})?)/g
  ];

  lineas.forEach((linea, i) => {
    for (const re of patrones) {
      for (const m of linea.matchAll(re)) {
        // Conservamos el importe entero si los centavos fueron confundidos con comillas.
        // La revisión mostrará una advertencia para que se completen manualmente.
        let raw = (m[1] || m[0]).replace(/\$/g, '').replace(/\s/g, '');
        if (/^[0-9]{1,3}(?:\.[0-9]{3})+(?:,[0-9]{2})?$/.test(raw)) {
          raw = raw.replace(/\./g, '').replace(',', '.');
        } else {
          raw = raw.replace(',', '.');
        }
        const n = Number(raw);
        if (Number.isFinite(n) && n > 0) {
          candidatos.push({ valor: n, peso: /\$|total|importe|monto/i.test(linea) ? 10 : 1, linea: i });
        }
      }
    }
  });

  // Respaldo para OCR que separa miles o confunde O con 0.
  if (!candidatos.length) {
    for (const [i, linea] of lineas.entries()) {
      if (!/\$|importe|monto|total/i.test(linea)) continue;
      const normalizada = linea.replace(/[Oo]/g, '0');
      const m = normalizada.match(/(?:\$\s*)?([0-9]{1,3})[ .]([0-9]{3})(?:,([0-9]{2}))?(?![0-9])/);
      if (m) candidatos.push({ valor: Number(m[1] + m[2] + (m[3] ? '.' + m[3] : '')), peso: 10, linea: i });
    }
  }
  candidatos.sort((a, b) => b.peso - a.peso || a.linea - b.linea);
  return candidatos[0]?.valor || '';
}
function interpretarTextoComprobante(texto, archivo) {
  const contenido = String(texto || '').replace(/\u00a0/g, ' ');
  const lower = contenido.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const importe = extraerImporteOCR(contenido);
  let tipo = '';
  if (/recibiste|te transfirieron|dinero recibido|ingreso recibido|transferencia recibida/.test(lower)) tipo = 'ingreso';
  else if (/enviaste|transferiste|pagaste|pago en tienda|compra aprobada|dinero enviado|transferencia enviada|medio de pago/.test(lower)) tipo = 'gasto';

  let fecha = fechaLocal();
  const fechaNumerica = contenido.match(/\b(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})\b/);
  const fechaMes = contenido.match(/\b(\d{1,2})\s*[/.-]?\s*(ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)[a-z]*\b/i);
  const meses = { ene:'01', feb:'02', mar:'03', abr:'04', may:'05', jun:'06', jul:'07', ago:'08', sep:'09', oct:'10', nov:'11', dic:'12' };
  if (fechaNumerica) {
    let [, d, m, y] = fechaNumerica; if (y.length === 2) y = '20' + y;
    fecha = `${y}-${m.padStart(2,'0')}-${d.padStart(2,'0')}`;
  } else if (fechaMes) {
    const d = fechaMes[1].padStart(2,'0'), m = meses[fechaMes[2].slice(0,3).toLowerCase()];
    const anio = new Date().getFullYear(); fecha = `${anio}-${m}-${d}`;
  }
  const horaMatch = contenido.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
  const operacionMatch = contenido.match(/(?:n[.°ºo]?\s*de\s*operaci[oó]n|operaci[oó]n)\s*[:#-]?\s*(\d{8,})/i) || contenido.match(/\b(\d{10,})\b/);
  const destinatario = contenido.match(/\$\s*[\d.,]+\s*\n\s*([A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚÑáéíóúñ]+(?:\s+[A-ZÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚÑáéíóúñ]+){0,3})/);
  let concepto = 'Comprobante importado';
  if (/pago en tienda fisica/.test(lower)) concepto = `Pago en tienda física${destinatario ? ' — ' + destinatario[1].trim() : ''}`;
  else if (/sueldo|haberes/.test(lower)) concepto = 'Sueldo';
  else if (/\buber\b/.test(lower)) concepto = 'Uber';
  else if (/\bgrido\b/.test(lower)) concepto = 'Grido';
  else if (/\bvital\b/.test(lower)) concepto = 'Vital';
  else if (/\b(abono|recarga|factura)\s+claro\b|\bclaro\s+(argentina|abono|recarga|pay|movil)\b/.test(lower)) concepto = 'Abono Claro';
  else if (/\bnobis\b/.test(lower)) concepto = 'Nobis obra social';
  else if (/supermercado|mercado|almacen|kiosco/.test(lower)) concepto = 'Alimentación';
  else if (/transporte|saeta|colectivo/.test(lower)) concepto = 'Transporte';
  else if (/servicio|factura|luz|agua|internet/.test(lower)) concepto = 'Servicios';
  else if (tipo === 'ingreso') concepto = 'Ingreso recibido';
  else if (tipo === 'gasto') concepto = 'Pago / compra';
  return { archivo: archivo.name, texto: contenido, importe, tipo, fecha, hora: horaMatch ? `${horaMatch[1].padStart(2,'0')}:${horaMatch[2]}` : '', operacion: operacionMatch ? operacionMatch[1] : '', concepto };
}

async function reconocerImporteEnZonaSuperior(Tesseract, archivo, panel) {
  // En los comprobantes de Mercado Pago el importe suele estar en la zona superior,
  // pero el OCR de la imagen completa puede omitirlo. Hacemos una segunda pasada
  // ampliando y mejorando el contraste de esa región.
  const url = URL.createObjectURL(archivo);
  try {
    const imagen = new Image();
    imagen.src = url;
    await new Promise((resolve, reject) => { imagen.onload = resolve; imagen.onerror = () => reject(new Error('No se pudo preparar la imagen para la segunda lectura.')); });
    const ancho = imagen.naturalWidth || imagen.width;
    const alto = imagen.naturalHeight || imagen.height;
    const recorteAlto = Math.max(1, Math.floor(alto * 0.32));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(ancho * 2));
    canvas.height = Math.max(1, Math.floor(recorteAlto * 2));
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(imagen, 0, 0, ancho, recorteAlto, 0, 0, canvas.width, canvas.height);
    const pixeles = ctx.getImageData(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < pixeles.data.length; i += 4) {
      const gris = Math.round(pixeles.data[i] * 0.299 + pixeles.data[i + 1] * 0.587 + pixeles.data[i + 2] * 0.114);
      const contraste = Math.max(0, Math.min(255, (gris - 128) * 1.7 + 128));
      pixeles.data[i] = pixeles.data[i + 1] = pixeles.data[i + 2] = contraste;
    }
    ctx.putImageData(pixeles, 0, 0);
    const segunda = await Tesseract.recognize(canvas, 'spa+eng', { logger: m => {
      if (m.status === 'recognizing text') panel.innerHTML = `<strong>Revisando el importe de ${escapar(archivo.name)}…</strong><p>Segunda lectura: ${Math.round((m.progress || 0) * 100)}%</p>`;
    }});
    return String(segunda.data?.text || '');
  } finally {
    URL.revokeObjectURL(url);
  }
}

// ---------------------------------------------------------------------------
// Centavos del importe (Mercado Pago los muestra chicos y elevados: $36.972⁸⁷).
// Tesseract los suele leer como una comilla ("), así que se evalúan y se
// recuperan aparte. Nunca se inventan: si no hay certeza, se pide revisión.
// ---------------------------------------------------------------------------

// Dice si el texto OCR trae centavos confiables junto al importe ya extraído.
// Devuelve { estado, sugerencia }:
//   'confirmados' → hay ",87" o superíndices ⁸⁷ junto al importe.
//   'faltan'      → hay una comilla u otro símbolo donde deberían estar.
//   'dudosos'     → hay dos dígitos sueltos (ej. "36.972 87") sin certeza.
//   'sin-marca'   → no hay rastro de centavos perdidos (importe entero normal).
function evaluarCentavosOCR(texto, valor) {
  const n = Number(valor);
  if (!Number.isFinite(n) || n <= 0) return { estado: 'sin-importe' };
  const t = String(texto || '').replace(/\u00a0/g, ' ');
  if (Math.abs(n - Math.round(n)) > 0.0001) return { estado: 'confirmados' };
  if (/\$\s*[0-9][0-9. ]*,\s?[0-9]{2}(?![0-9])/.test(t)) return { estado: 'confirmados' };
  if (/\$\s*[0-9][0-9. ]*\s*[⁰¹²³⁴⁵⁶⁷⁸⁹]{2}/.test(t)) return { estado: 'confirmados' };
  const suelto = t.match(/\$\s*[0-9]{1,3}(?:\.[0-9]{3})+\s?[.' ]\s?([0-9]{2})(?![0-9:\/.,-])/);
  if (suelto) return { estado: 'dudosos', sugerencia: suelto[1] };
  if (/\$\s*[0-9][0-9. ]*\s*[\"'“”„‟`´°*¨]/.test(t)) return { estado: 'faltan' };
  if (/\$\s*[0-9][0-9. ]*,\s?[0-9](?![0-9])/.test(t)) return { estado: 'faltan' };
  return { estado: 'sin-marca' };
}

function aplanarPalabrasOCR(data) {
  if (!data) return [];
  if (Array.isArray(data.words) && data.words.length) return data.words;
  const salida = [];
  (data.blocks || []).forEach(b => (b.paragraphs || []).forEach(p => (p.lines || []).forEach(l => (l.words || []).forEach(w => salida.push(w)))));
  return salida;
}

// Ubica dónde están los centavos: la comilla que el OCR leyó al final del importe.
// Devuelve { derecha, arriba, alto } en píxeles de la imagen original, o null.
function ubicarCentavosOCR(palabras) {
  const comillas = '[\\"\'“”„‟`´°*¨]';
  const reJunto = new RegExp('^\\$?\\s*[0-9][0-9.,]*\\s*' + comillas + '+$');
  const reNumero = /^\$?\s*[0-9][0-9.,]*$/;
  const reSoloComilla = new RegExp('^' + comillas + '+$');
  const validas = (palabras || []).filter(w => w && w.bbox && Number.isFinite(w.bbox.x1) && Number.isFinite(w.bbox.y0) && Number.isFinite(w.bbox.y1));
  const altoDe = w => w.bbox.y1 - w.bbox.y0;

  const juntas = validas.filter(w => reJunto.test(String(w.text || '').trim())).sort((a, b) => altoDe(b) - altoDe(a));
  if (juntas.length) {
    const w = juntas[0];
    return { derecha: w.bbox.x1, arriba: w.bbox.y0, alto: altoDe(w) };
  }

  // Si el OCR separó el número y la comilla en dos palabras.
  for (const q of validas.filter(w => reSoloComilla.test(String(w.text || '').trim()))) {
    const numeros = validas
      .filter(w => reNumero.test(String(w.text || '').trim()) && w.bbox.x1 <= q.bbox.x0 + 6 && q.bbox.x0 - w.bbox.x1 < altoDe(w) && w.bbox.y0 <= q.bbox.y1 && w.bbox.y1 >= q.bbox.y0)
      .sort((a, b) => altoDe(b) - altoDe(a));
    if (numeros.length) return { derecha: q.bbox.x1, arriba: numeros[0].bbox.y0, alto: altoDe(numeros[0]) };
  }
  return null;
}

// Recorta la zona de los centavos, la agranda, la pasa a blanco y negro y le suma un margen.
function prepararRecorteCentavos(imagen, caja, variante) {
  const { derecha, arriba, alto } = caja;
  const x0 = Math.max(0, Math.floor(derecha - variante.izq * alto));
  const x1 = Math.min(imagen.naturalWidth, Math.ceil(derecha + variante.der * alto));
  const y0 = Math.max(0, Math.floor(arriba - variante.sup * alto));
  const y1 = Math.min(imagen.naturalHeight, Math.ceil(arriba + variante.inf * alto));
  const ancho = x1 - x0, altura = y1 - y0;
  if (ancho < 4 || altura < 4) return null;

  const escala = 6, margen = 30;
  const canvas = document.createElement('canvas');
  canvas.width = ancho * escala + margen * 2;
  canvas.height = altura * escala + margen * 2;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(imagen, x0, y0, ancho, altura, margen, margen, ancho * escala, altura * escala);

  // Blanco y negro con el umbral de Otsu.
  const px = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const histograma = new Array(256).fill(0);
  const grises = new Uint8Array(canvas.width * canvas.height);
  for (let i = 0, j = 0; i < px.data.length; i += 4, j++) {
    const g = Math.round(px.data[i] * 0.299 + px.data[i + 1] * 0.587 + px.data[i + 2] * 0.114);
    grises[j] = g; histograma[g]++;
  }
  const total = grises.length;
  let suma = 0; for (let k = 0; k < 256; k++) suma += k * histograma[k];
  let sumaFondo = 0, pesoFondo = 0, mejor = 0, umbral = 128;
  for (let k = 0; k < 256; k++) {
    pesoFondo += histograma[k]; if (!pesoFondo) continue;
    const pesoFrente = total - pesoFondo; if (!pesoFrente) break;
    sumaFondo += k * histograma[k];
    const mF = sumaFondo / pesoFondo, mR = (suma - sumaFondo) / pesoFrente;
    const varianza = pesoFondo * pesoFrente * (mF - mR) * (mF - mR);
    if (varianza > mejor) { mejor = varianza; umbral = k; }
  }
  for (let i = 0, j = 0; i < px.data.length; i += 4, j++) {
    const v = grises[j] > umbral ? 255 : 0;
    px.data[i] = px.data[i + 1] = px.data[i + 2] = v; px.data[i + 3] = 255;
  }
  ctx.putImageData(px, 0, 0);
  return canvas;
}

// Lee solo los centavos: recortes ampliados + solo dígitos + línea y palabra sueltas.
// Se acepta únicamente si todas las lecturas válidas (dos dígitos) coinciden.
async function recuperarCentavosOCR(Tesseract, archivo, datosPrimeraLectura, panel) {
  const resultado = { estado: 'faltan', centavos: '', sugerencia: '', detalle: '' };
  const lineas = [];
  let worker = null;
  const url = URL.createObjectURL(archivo);
  try {
    const caja = ubicarCentavosOCR(aplanarPalabrasOCR(datosPrimeraLectura));
    if (!caja) {
      resultado.detalle = 'No se encontró dónde están los centavos en la primera lectura.';
      return resultado;
    }
    lineas.push(`ubicación: derecha=${caja.derecha} arriba=${caja.arriba} alto=${caja.alto}`);

    const imagen = new Image();
    imagen.src = url;
    await new Promise((ok, mal) => { imagen.onload = ok; imagen.onerror = () => mal(new Error('No se pudo preparar la imagen para leer los centavos.')); });
    if (caja.derecha > imagen.naturalWidth + 2 || caja.arriba > imagen.naturalHeight + 2) {
      resultado.detalle = 'La ubicación detectada no coincide con la imagen (posible foto rotada).';
      return resultado;
    }

    if (panel) panel.innerHTML = `<strong>Leyendo los centavos de ${escapar(archivo.name)}…</strong><p>Lectura ampliada del importe.</p>`;
    worker = await Tesseract.createWorker('eng');

    const variantes = [
      { nombre: 'A', izq: 0.62, der: 0.10, sup: 0.12, inf: 0.55 },
      { nombre: 'B', izq: 0.80, der: 0.20, sup: 0.20, inf: 0.65 }
    ];
    const modos = [
      { nombre: 'línea', psm: String(Tesseract.PSM?.SINGLE_LINE ?? '7') },
      { nombre: 'palabra', psm: String(Tesseract.PSM?.SINGLE_WORD ?? '8') }
    ];

    const validas = [];
    for (const v of variantes) {
      const canvas = prepararRecorteCentavos(imagen, caja, v);
      if (!canvas) { lineas.push(`${v.nombre}: recorte inválido`); continue; }
      for (const m of modos) {
        await worker.setParameters({ tessedit_char_whitelist: '0123456789', tessedit_pageseg_mode: m.psm });
        const lectura = await worker.recognize(canvas);
        const texto = String(lectura.data?.text || '').replace(/\s+/g, '');
        lineas.push(`${v.nombre}/${m.nombre}: "${texto}"`);
        if (/^[0-9]{2}$/.test(texto)) validas.push(texto);
      }
    }

    const distintas = Array.from(new Set(validas));
    if (validas.length >= 2 && distintas.length === 1) {
      resultado.estado = 'confirmados';
      resultado.centavos = distintas[0];
    } else if (validas.length) {
      resultado.estado = 'dudosos';
      const cuenta = {}; validas.forEach(x => cuenta[x] = (cuenta[x] || 0) + 1);
      const orden = Object.keys(cuenta).sort((a, b) => cuenta[b] - cuenta[a]);
      // Solo se sugiere si una lectura gana claramente; en un empate no hay información.
      if (orden.length === 1 || cuenta[orden[0]] > cuenta[orden[1]]) resultado.sugerencia = orden[0];
    }
    lineas.push(`resultado: ${resultado.estado}${resultado.centavos ? ' ,' + resultado.centavos : resultado.sugerencia ? ' (posible ,' + resultado.sugerencia + ')' : ''}`);
    resultado.detalle = lineas.join('\n');
    return resultado;
  } catch (error) {
    resultado.detalle = (lineas.concat('error: ' + (error && error.message ? error.message : error))).join('\n');
    return resultado;
  } finally {
    URL.revokeObjectURL(url);
    if (worker) { try { await worker.terminate(); } catch (e) { /* sin acción */ } }
  }
}


async function analizarComprobantes() {
  const panel=document.getElementById('lectorComprobantes');
  if(!panel || !archivosComprobantesSeleccionados.length)return;
  panel.hidden=false; panel.innerHTML='<strong>Leyendo comprobantes…</strong><p>Puede tardar unos segundos. No cierres la aplicación.</p>';
  resultadosLecturaComprobantes=[];
  try {
    const Tesseract=await cargarMotorOCR();
    for(let archivo of archivosComprobantesSeleccionados){
      if(archivo.type==='application/pdf'||/\.pdf$/i.test(archivo.name)){
        try { archivo = await pdfAImagen(archivo); }
        catch (e) {
          resultadosLecturaComprobantes.push({archivo:archivo.name,error:'No se pudo abrir este PDF ('+(e&&e.message?e.message:'error')+'). Probá con una captura de pantalla del comprobante.'});
          continue;
        }
      }
      const resultado=await Tesseract.recognize(archivo,'spa+eng',{logger:m=>{if(m.status==='recognizing text')panel.innerHTML=`<strong>Leyendo ${escapar(archivo.name)}…</strong><p>${Math.round((m.progress||0)*100)}%</p>`;}});
      let lectura = interpretarTextoComprobante(resultado.data.text,archivo);
      // Diagnóstico: se conserva el texto original y cada resultado intermedio.
      const estadoCentavos = evaluarCentavosOCR(lectura.texto, lectura.importe);
      let centavosConfirmados = estadoCentavos.estado === 'confirmados';
      let marcaPerdida = estadoCentavos.estado === 'faltan' || estadoCentavos.estado === 'dudosos';
      let sugerenciaCentavos = estadoCentavos.sugerencia || '';

      if (lectura.importe && marcaPerdida) {
        // Los centavos son chicos y elevados: se leen aparte, ampliados y solo con dígitos.
        const centavosLeidos = await recuperarCentavosOCR(Tesseract, archivo, resultado.data, panel);
        lectura.texto = `${lectura.texto || ''}\n\n--- LECTURA DE CENTAVOS ---\n${centavosLeidos.detalle}`;
        if (centavosLeidos.estado === 'confirmados') {
          lectura.importe = Math.round(Math.floor(lectura.importe) * 100 + Number(centavosLeidos.centavos)) / 100;
          centavosConfirmados = true;
        } else if (centavosLeidos.sugerencia) {
          sugerenciaCentavos = centavosLeidos.sugerencia;
        }
      }

      const importeIncompleto = !!lectura.importe && marcaPerdida && !centavosConfirmados;
      if (!lectura.importe || importeIncompleto) {
        // Segunda lectura de la zona superior. Nunca se borra un importe entero ya leído.
        const importeEnteroDetectado = lectura.importe;
        const textoZonaSuperior = await reconocerImporteEnZonaSuperior(Tesseract, archivo, panel);
        const importeZonaSuperior = extraerImporteOCR(textoZonaSuperior);
        lectura.texto = `${lectura.texto || ''}\n\n--- SEGUNDA LECTURA: ZONA SUPERIOR ---\n${textoZonaSuperior}`;
        if (importeZonaSuperior) {
          const estadoZona = evaluarCentavosOCR(textoZonaSuperior, importeZonaSuperior);
          if (!importeEnteroDetectado) {
            lectura.importe = importeZonaSuperior;
            centavosConfirmados = estadoZona.estado === 'confirmados';
            marcaPerdida = estadoZona.estado === 'faltan' || estadoZona.estado === 'dudosos';
            if (estadoZona.sugerencia) sugerenciaCentavos = estadoZona.sugerencia;
          } else if (estadoZona.estado === 'confirmados' && Math.floor(importeZonaSuperior) === Math.floor(importeEnteroDetectado)) {
            lectura.importe = importeZonaSuperior;
            centavosConfirmados = true;
          }
        }
      }

      if (lectura.importe && marcaPerdida && !centavosConfirmados) {
        // Importe incompleto: no se acepta como exacto ni se inventan centavos.
        lectura.revisarCentavos = true;
        lectura.importeProvisional = lectura.importe;
        lectura.advertenciaImporte = `Faltan los centavos: el lector pudo leer los pesos (${Math.floor(lectura.importe)}) pero no los centavos con seguridad.` + (sugerenciaCentavos ? ` Posibles centavos: ${sugerenciaCentavos} (sin confirmar).` : '') + ' Completalos mirando el comprobante (por ejemplo 36972.87) o marcá la casilla si el importe es exacto.';
      }
      resultadosLecturaComprobantes.push(lectura);
    }
    mostrarRevisionComprobantes();
  } catch(error) {
    panel.innerHTML=`<strong>No se pudo leer el archivo</strong><p>${escapar(error.message||'Error de lectura.')}</p><button type="button" id="reintentarOCR">Reintentar</button>`;
    document.getElementById('reintentarOCR')?.addEventListener('click',analizarComprobantes);
  }
}

function mostrarRevisionComprobantes(){
  const panel=document.getElementById('lectorComprobantes'); if(!panel)return;
  panel.hidden=false;
  panel.innerHTML='<strong>Revisá lo que Salvador pudo detectar</strong>'+resultadosLecturaComprobantes.map((r,i)=>{
    if(r.error)return `<div class="receipt-review"><b>${escapar(r.archivo)}</b><p>${escapar(r.error)}</p></div>`;
    const varios = resultadosLecturaComprobantes.length > 1;
    return `<form class="receipt-review" data-receipt-index="${i}">
      ${varios ? `<b>${escapar(r.archivo)}</b>` : ''}
      <label>Importe</label><input name="importe" type="number" min="0.01" step="0.01" inputmode="decimal" value="${r.importe||''}" placeholder="No se pudo detectar: ingresalo manualmente" required>
      ${r.advertenciaImporte ? `<p class="receipt-note" role="alert">⚠️ ${escapar(r.advertenciaImporte)}</p>` : ''}
      ${r.revisarCentavos ? `<label class="receipt-check" style="display:flex;gap:8px;align-items:flex-start;font-size:13px"><input type="checkbox" name="confirmaImporte"> El importe es exacto tal como está (o ya completé los centavos)</label>` : ''}
      <div class="receipt-fila">
        <div><label>Tipo</label><select name="tipo"><option value="">No estoy seguro</option><option value="ingreso" ${r.tipo==='ingreso'?'selected':''}>Ingreso</option><option value="gasto" ${r.tipo==='gasto'?'selected':''}>Gasto</option></select></div>
        <div><label>Fecha</label><input name="fecha" type="date" value="${r.fecha}"></div>
      </div>
      <label>Concepto</label><input name="concepto" maxlength="70" value="${escapar(r.concepto)}" required>
      <details class="receipt-ocr-debug receipt-mas"><summary>Más datos y texto leído</summary>
        ${r.hora ? `<label>Hora detectada</label><input value="${r.hora}" readonly>` : ''}
        ${r.operacion ? `<label>Número de operación</label><input value="${r.operacion}" readonly>` : ''}
        <pre>${escapar(r.texto || 'El motor OCR no devolvió texto. Revisá la calidad de la imagen o la carga del motor.')}</pre>
      </details>
      <button type="submit" class="receipt-primary">Guardar</button>
      <button type="button" class="receipt-descartar" data-descartar>Descartar</button></form>`;
  }).join('');
  panel.querySelectorAll('form[data-receipt-index]').forEach(form=>form.addEventListener('submit',e=>{
    e.preventDefault(); const fd=new FormData(form); const importe=Number(fd.get('importe')); const tipo=fd.get('tipo'); const concepto=String(fd.get('concepto')||'').trim();
    if(!Number.isFinite(importe)||importe<=0||!['ingreso','gasto'].includes(tipo)||!concepto){alert('Completá un importe, tipo y concepto válidos.');return;}
    const lecturaActual=resultadosLecturaComprobantes[Number(form.dataset.receiptIndex)];
    if(lecturaActual?.revisarCentavos&&!fd.get('confirmaImporte')&&Math.abs(importe-Number(lecturaActual.importeProvisional))<0.005){alert('Faltan los centavos. Completalos en el importe o marcá la casilla si el importe es exacto.');return;}
    if(tipo==='gasto'&&importe>datos.disponible){alert('El gasto supera tu dinero disponible. No se registró.');return;}
    const operacion = resultadosLecturaComprobantes[Number(form.dataset.receiptIndex)]?.operacion || '';
    if (operacion && datos.movimientos.some(m => String(m.numeroOperacion || '') === operacion)) { alert('Este comprobante ya fue registrado (mismo número de operación). No se modificó tu saldo.'); return; }
    const fechaPedida=String(fd.get('fecha')||'');
    if(tipo==='ingreso')datos.disponible+=importe;
    else {datos.disponible-=importe; if(fechaPedida===fechaLocal())datos.gastosHoy+=importe;}
    const clasificacion=tipo==='gasto'?clasificarGasto(concepto,lecturaActual?.texto||''):{categoria:'',subcategoria:''};
    const movimientoId=registrarMovimiento(concepto,importe,tipo,clasificacion.categoria,clasificacion.subcategoria);
    const movimientoCreado=datos.movimientos.find(m=>m.id===movimientoId);
    if (movimientoCreado && operacion) movimientoCreado.numeroOperacion=operacion;
    if (movimientoCreado && resultadosLecturaComprobantes[Number(form.dataset.receiptIndex)]?.hora) movimientoCreado.hora=resultadosLecturaComprobantes[Number(form.dataset.receiptIndex)].hora;
    const fechaElegida=String(fd.get('fecha')||'');
    const movimiento=datos.movimientos.find(m=>m.id===movimientoId);
    if(movimiento && /^\d{4}-\d{2}-\d{2}$/.test(fechaElegida)){
      movimiento.fechaISO=fechaElegida;
      const [yy,mm,dd]=fechaElegida.split('-'); movimiento.fecha=`${dd}/${mm}/${yy}`;
    }
    guardar(); form.dataset.listo='1'; form.innerHTML='<strong>✓ Movimiento registrado</strong>';
    if(!panel.querySelector('form[data-receipt-index]:not([data-listo])')) setTimeout(limpiarSeleccionComprobantes,2200);
  }));
  panel.querySelectorAll('[data-descartar]').forEach(b=>b.addEventListener('click',()=>{
    const form=b.closest('form'); if(form){form.dataset.listo='1'; form.remove();}
    if(!panel.querySelector('form[data-receipt-index]:not([data-listo])')) limpiarSeleccionComprobantes();
  }));
}

function configurarImportacionComprobantes() {
  const camara=document.getElementById('entradaCamara'), archivos=document.getElementById('entradaArchivos');
  document.getElementById('abrirCamara')?.addEventListener('click',()=>camara?.click());
  document.getElementById('abrirArchivos')?.addEventListener('click',()=>archivos?.click());
  camara?.addEventListener('change',e=>{agregarArchivosComprobantes(e.target.files);e.target.value='';});
  archivos?.addEventListener('change',e=>{agregarArchivosComprobantes(e.target.files);e.target.value='';});
}

function iniciar() {
  prepararDatos();
  construirIndiceEventosCalendario();
  decorarEstructura();

  document.getElementById('formulario').addEventListener('submit', enviarFormulario);
  configurarImportacionComprobantes();

  // Tocar fuera de una ventana la cierra.
  document.querySelectorAll('.overlay').forEach(o => {
    o.addEventListener('click', e => {
      if (e.target === o) cerrarVentana(o);
    });
  });

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;

    document.querySelectorAll('.overlay.abierto').forEach(cerrarVentana);
    cerrarAsistente();
  });

  actualizar();
  mostrarPantalla('inicio');

  // Guardado inicial (incluye lo migrado) sin alterar saldos.
  localStorage.setItem(STORAGE_KEY, JSON.stringify(datos));
}

iniciar();


;
/* === plan.js === */
// ======================================================================
// MIS FINANZAS TRACKER — plan.js
// Plan hasta el cobro: te dice si llegás, cuánto podés gastar por día,
// semana por semana, y dónde recortar si hace falta.
// Se carga DESPUÉS de app.js y se engancha solo en el asistente.
// ======================================================================

(function () {

  // Feriados nacionales de Argentina 2026 (sirven para calcular el 4.º día hábil).
  // Si cambia alguno, editá esta lista (formato AAAA-MM-DD).
  const FERIADOS = [
    '2026-01-01', '2026-02-16', '2026-02-17', '2026-03-24', '2026-04-02',
    '2026-04-03', '2026-05-01', '2026-05-25', '2026-06-15', '2026-07-09',
    '2026-08-17', '2026-10-12', '2026-11-23', '2026-12-08', '2026-12-25'
  ];

  const DIA_DE_COBRO = 4; // se cobra el 4.º día hábil del mes

  // Las compras muy grandes (que no se repiten todos los días) no se cuentan en el ritmo diario,
  // salvo que las pidas con el botón "Contarlas igual".
  let incluirGrandes = false;

  // ------------------------------------------------------------------
  // Fechas
  // ------------------------------------------------------------------

  // Feriados fijos (mes-día) y Viernes Santo. Para 2026 manda la lista de arriba (trae los trasladados).
  const FERIADOS_FIJOS = ['01-01', '03-24', '04-02', '05-01', '05-25', '06-20', '07-09', '12-08', '12-25'];

  function pascua(anio) {
    const a = anio % 19, b = Math.floor(anio / 100), c = anio % 100;
    const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const mes = Math.floor((h + l - 7 * m + 114) / 31);
    const dia = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(anio, mes - 1, dia, 12);
  }

  function esFeriado(d) {
    const iso = fechaLocal(d);
    if (d.getFullYear() === 2026) return FERIADOS.includes(iso);
    if (FERIADOS_FIJOS.includes(iso.slice(5))) return true;
    const viernesSanto = pascua(d.getFullYear());
    viernesSanto.setDate(viernesSanto.getDate() - 2);
    return iso === fechaLocal(viernesSanto);
  }

  function esHabil(d) {
    const w = d.getDay();
    return w !== 0 && w !== 6 && !esFeriado(d);
  }

  function cuartoDiaHabil(anio, mes) {
    let cuenta = 0;
    for (let dia = 1; dia <= 31; dia++) {
      const d = new Date(anio, mes, dia, 12);
      if (d.getMonth() !== mes) break;
      if (esHabil(d) && ++cuenta === DIA_DE_COBRO) return fechaLocal(d);
    }
    return null;
  }

  function proximoCobro() {
    const hoy = fechaLocal();
    const ahora = new Date();
    let anio = ahora.getFullYear();
    let mes = ahora.getMonth();

    for (let i = 0; i < 3; i++) {
      const f = cuartoDiaHabil(anio, mes);
      if (f && f >= hoy) return f;
      mes++;
      if (mes > 11) { mes = 0; anio++; }
    }
    return avanzarMeses(hoy, 1);
  }

  function sumarDias(fecha, n) {
    const d = new Date(fecha + 'T12:00:00');
    d.setDate(d.getDate() + n);
    return fechaLocal(d);
  }

  function corta(fecha) {
    const [, m, d] = fecha.split('-');
    return `${d}/${m}`;
  }

  function larga(fecha) {
    const [a, m, d] = fecha.split('-');
    return `${d}/${m}/${a}`;
  }

  // ------------------------------------------------------------------
  // Cálculo del plan
  // ------------------------------------------------------------------

  function etiquetaRecortable(m) {
    const cat = m.categoria || '';
    const sub = m.subcategoria || '';

    if (['Entretenimiento', 'Compras', 'Lulu', 'Gustos'].includes(cat)) return cat;
    if (cat === 'Alimentación' && !['Supermercado', 'Almacén', 'Vital', 'Carnicería', 'Pollería', 'Verdulería'].includes(sub)) return 'Comidas afuera y kiosco';
    if (cat === 'Transporte' && ['Uber', 'Remis', 'Taxi'].includes(sub)) return 'Uber, remis y taxi';
    return null;
  }

  function calcular() {
    const hoy = fechaLocal();
    const guardada = datos.fechaProximoIngreso;
    const automatica = proximoCobro();
    const cobro = fechaValida(guardada || '') && guardada >= hoy ? guardada : automatica;
    const dias = Math.max(0, diasEntre(hoy, cobro));

    const pendientes = cuotasPendientes()
      .filter(c => c.vencimiento <= cobro)
      .sort((a, b) => a.vencimiento.localeCompare(b.vencimiento));

    const compromisos = pendientes.reduce((s, c) => s + Number(c.importe || 0), 0);
    const disponible = Number(datos.disponible) || 0;
    const margen = Math.max(0, disponible - compromisos);

    // Gasto real de los últimos 30 días, sin contar pagos de cuotas ni sobres.
    const d30 = new Date();
    d30.setDate(d30.getDate() - 29);
    const desde = fechaLocal(d30);

    const gastos = datos.movimientos.filter(m =>
      m.tipo === 'gasto' &&
      (m.fechaISO || '') >= desde &&
      m.categoria !== 'Deudas y cuotas' &&
      !movimientoVinculadoDeuda(m) &&
      !m.sobreId
    );

    let ventana = 30;
    if (gastos.length) {
      const primera = gastos.map(m => m.fechaISO).sort()[0];
      ventana = Math.min(30, Math.max(7, diasEntre(primera, hoy) + 1));
    }

    // Compras grandes: un gasto que supera por mucho a los de todos los días (6 veces la mediana).
    // Hace falta una muestra mínima para poder decirlo.
    let grandes = [];
    if (gastos.length >= 8) {
      const montos = gastos.map(m => Number(m.importe) || 0).sort((x, y) => x - y);
      const mediana = montos[Math.floor(montos.length / 2)];
      const umbral = Math.max(6 * mediana, 20000);
      grandes = gastos.filter(m => (Number(m.importe) || 0) >= umbral);
    }
    const excluidasLista = incluirGrandes ? [] : grandes;
    const gastosHabituales = gastos.filter(m => !excluidasLista.includes(m));

    const total = gastosHabituales.reduce((s, m) => s + Number(m.importe || 0), 0);
    const promedio = total / ventana;
    const datosSuficientes = gastosHabituales.length >= 5;
    const totalGrandes = grandes.reduce((s, m) => s + Number(m.importe || 0), 0);

    const proyectado = promedio * dias;
    const diferencia = margen - proyectado;
    const limite = dias > 0
      ? Math.floor(Math.max(0, disponible + Number(datos.gastosHoy || 0) - compromisos) / dias)
      : 0;
    const restanteHoy = Math.max(0, limite - Number(datos.gastosHoy || 0));

    let estado;
    if (dias === 0) estado = 'cobro';
    else if (margen <= 0) estado = datosSuficientes ? 'riesgo' : 'sin-datos';
    else if (!datosSuficientes) estado = 'sin-datos';
    else if (diferencia >= 0) estado = 'ok';
    else if (diferencia >= -margen * 0.15) estado = 'ajustado';
    else estado = 'riesgo';

    // Dónde recortar si el ritmo actual no alcanza.
    const porGrupo = {};
    gastosHabituales.forEach(m => {
      const g = etiquetaRecortable(m);
      if (g) porGrupo[g] = (porGrupo[g] || 0) + Number(m.importe || 0);
    });

    const recortables = Object.entries(porGrupo)
      .map(([nombre, t]) => ({ nombre, diario: t / ventana }))
      .sort((a, b) => b.diario - a.diario)
      .slice(0, 4);

    const diarioRecortable = recortables.reduce((s, r) => s + r.diario, 0);
    const recorteDiario = dias > 0 && diferencia < 0 ? Math.ceil(-diferencia / dias) : 0;
    const factor = diarioRecortable > 0 ? Math.min(1, recorteDiario / diarioRecortable) : 0;

    const sugerencias = recortables.map(r => ({
      nombre: r.nombre,
      actual: Math.round(r.diario),
      objetivo: Math.max(0, Math.round(r.diario * (1 - factor)))
    }));

    // Presupuesto semana a semana.
    const semanas = [];
    for (let desdeDia = 0; desdeDia < dias; desdeDia += 7) {
      const n = Math.min(7, dias - desdeDia);
      const ini = sumarDias(hoy, desdeDia);
      const fin = sumarDias(hoy, desdeDia + n - 1);
      semanas.push({
        ini, fin, n,
        presupuesto: limite * n,
        pagos: pendientes.filter(c =>
          (desdeDia === 0 ? true : c.vencimiento >= ini) && c.vencimiento <= fin
        )
      });
    }

    return {
      hoy, cobro, automatica, dias, disponible, compromisos, margen, pendientes,
      promedio, proyectado, diferencia, limite, restanteHoy, estado, datosSuficientes,
      recorteDiario, diarioRecortable, sugerencias, semanas,
      grandes: { cantidad: grandes.length, total: totalGrandes },
      incluirGrandes,
      excluidas: { cantidad: excluidasLista.length, total: excluidasLista.reduce((s, m) => s + Number(m.importe || 0), 0) },
      reservado: totalReservado()
    };
  }

  // ------------------------------------------------------------------
  // Textos
  // ------------------------------------------------------------------

  function diagnosticoPlan(p) {
    switch (p.estado) {
      case 'cobro':
        return { clase: '', texto: 'Hoy es tu día de cobro. Cuando acredite el sueldo, actualizá tu dinero disponible y armamos el plan del mes.' };
      case 'ok':
        return { clase: '', texto: `Con tu ritmo actual llegás al cobro y te sobran unos ${formato(Math.floor(p.diferencia))}. Mantenelo y, si querés, mandá algo a un sobre de ahorro.` };
      case 'ajustado':
        return { clase: 'warning', texto: `Vas justo: al ritmo actual te faltarían unos ${formato(Math.ceil(-p.diferencia))}. Con un pequeño ajuste diario llegás sin problemas.` };
      case 'riesgo':
        return p.margen <= 0
          ? { clase: 'danger', texto: 'Tus pagos antes del cobro ya consumen todo lo que tenés. Priorizá comida, transporte y servicios, y revisá qué vencimiento podés reorganizar.' }
          : { clase: 'danger', texto: `Al ritmo actual no llegás: te faltarían unos ${formato(Math.ceil(-p.diferencia))}. Necesitás ajustar ${formato(p.recorteDiario)} por día.` };
      default:
        return { clase: 'warning', texto: 'Todavía tengo pocos gastos registrados para medir tu ritmo real. Mientras tanto, usá el límite diario como guía y seguí cargando tus gastos.' };
    }
  }

  function textoRecortes(p) {
    if (p.estado !== 'ajustado' && p.estado !== 'riesgo') return '';
    if (p.margen <= 0) return '';

    if (!p.sugerencias.length) {
      return `Necesitás gastar ${formato(p.recorteDiario)} menos por día, pero no tengo gastos recortables registrados para sugerirte dónde.`;
    }

    if (p.recorteDiario > p.diarioRecortable) {
      return 'Aun sin esos gastos no alcanzaría. Pensá en postergar una cuota, generar un ingreso extra o usar algo de lo reservado.';
    }

    return '';
  }

  function planTexto() {
    const p = calcular();
    const d = diagnosticoPlan(p);

    let r = `${d.texto}\n\n`;

    if (p.dias > 0) {
      r +=
        `• Cobrás el ${larga(p.cobro)} (faltan ${p.dias} días)\n` +
        `• Disponible: ${formato(p.disponible)}\n` +
        `• Pagos antes del cobro: ${formato(p.compromisos)}\n` +
        `• Margen libre: ${formato(p.margen)}\n` +
        `• Podés gastar por día: ${formato(p.limite)}\n` +
        `• Hoy te quedan: ${formato(p.restanteHoy)}`;

      if (p.datosSuficientes) {
        r += `\n• Tu gasto diario real: ${formato(Math.round(p.promedio))}`;
      }

      if (p.sugerencias.length && (p.estado === 'ajustado' || p.estado === 'riesgo') && p.recorteDiario <= p.diarioRecortable) {
        r += '\n\nDónde ajustar:\n' +
          p.sugerencias.map(s => `• ${s.nombre}: de ${formato(s.actual)} a ${formato(s.objetivo)} por día`).join('\n');
      }

      if (p.excluidas.cantidad) {
        r += `\n\n(No cuento ${p.excluidas.cantidad} ${p.excluidas.cantidad === 1 ? 'compra grande' : 'compras grandes'} por ${formato(p.excluidas.total)}, porque no se repiten todos los días.)`;
      }

      const extra = textoRecortes(p);
      if (extra) r += `\n\n${extra}`;
    }

    return r;
  }

  // ------------------------------------------------------------------
  // Pantalla
  // ------------------------------------------------------------------

  // Respuesta rápida a «¿cuándo llego a fin de mes?» y similares.
  const responderOriginal = window.responderPregunta;

  window.responderPregunta = function (pregunta) {
    const t = String(pregunta).toLowerCase();
    const esCobro =
      !t.includes('compr') &&
      (t.includes('cobro') || t.includes('llego') || t.includes('llegar') ||
       t.includes('próximo ingreso') || t.includes('proximo ingreso') ||
       t.includes('fin de mes') || t.includes('plan'));

    if (esCobro) {
      agregarMensajeAI(pregunta, 'user');
      agregarMensajeAI(planTexto(), 'bot');
      return;
    }

    responderOriginal.apply(this, arguments);
  };

  // Para pruebas desde la consola.
  window.mftPlan = {
    calcular, proximoCobro, planTexto, cuartoDiaHabil,
    alternarGrandes: () => { incluirGrandes = !incluirGrandes; return incluirGrandes; }
  };

  // app.js arranca antes que este archivo: ahora que mftPlan existe, se corrige la fecha de cobro.
  if (typeof normalizarFechaCobro === 'function') {
    normalizarFechaCobro();
    guardar();
  }

})();


;
/* === ia.js === */
// ======================================================================
// MIS FINANZAS TRACKER — ia.js
// Conecta el asistente con una IA real (a través de tu Worker).
// Se carga DESPUÉS de app.js y plan.js. Si no hay conexión o no está
// configurada, el asistente sigue respondiendo con sus reglas de siempre.
// ======================================================================

(function () {

  const CLAVE_URL = 'mftIaUrl';
  const CLAVE_TOKEN = 'mftIaToken';
  const TIEMPO_MAXIMO = 25000;

  let historial = [];
  let avisoMostrado = false;

  // ------------------------------------------------------------------
  // Configuración (se guarda solo en este dispositivo)
  // ------------------------------------------------------------------

  function leerConfig() {
    try {
      return {
        url: localStorage.getItem(CLAVE_URL) || '',
        token: localStorage.getItem(CLAVE_TOKEN) || ''
      };
    } catch (e) {
      return { url: '', token: '' };
    }
  }

  function configurada() {
    const c = leerConfig();
    return !!(c.url && c.token);
  }

  function configurar() {
    const actual = leerConfig();
    const esc = t => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

    abrirFormulario({
      titulo: 'Asistente con IA',
      subtitulo: 'Datos de tu Worker. Se guardan solo en este dispositivo. Dejá los dos campos vacíos para desconectar.',
      boton: 'Guardar',
      clase: 'btn-ingreso',
      campos: `
        <div class="campo">
          <label for="f-iaurl">Dirección de tu Worker</label>
          <input class="input" id="f-iaurl" name="url" type="url" inputmode="url" autocapitalize="off" autocomplete="off"
            placeholder="https://..." value="${esc(actual.url)}" data-foco>
        </div>
        <div class="campo">
          <label for="f-iatoken">Contraseña de la app (APP_TOKEN)</label>
          <input class="input" id="f-iatoken" name="token" type="password" autocapitalize="off" autocomplete="off"
            value="${esc(actual.token)}">
        </div>`,
      alEnviar(fd) {
        const u = String(fd.get('url') || '').trim();
        const t = String(fd.get('token') || '').trim();

        if (!u && !t) {
          try {
            localStorage.removeItem(CLAVE_URL);
            localStorage.removeItem(CLAVE_TOKEN);
          } catch (e) { /* sin almacenamiento */ }
          return;
        }

        if (!/^https:\/\/\S+$/.test(u)) return 'La dirección debe empezar con https:// y no tener espacios.';
        if (!t) return 'La contraseña no puede estar vacía.';

        try {
          localStorage.setItem(CLAVE_URL, u);
          localStorage.setItem(CLAVE_TOKEN, t);
        } catch (e) {
          return 'No se pudo guardar en este dispositivo.';
        }
      }
    });

    return true;
  }

  // ------------------------------------------------------------------
  // Datos que se le mandan a la IA (resumen, no la base completa)
  // ------------------------------------------------------------------

  function construirContexto() {
    const a = obtenerAnalisis();
    const p = window.mftPlan ? window.mftPlan.calcular() : null;

    const ctx = {
      hoy: fechaLocal(),
      disponible: a.disponible,
      reservadoEnSobresYMetas: a.reservado,
      deudaTotalPendiente: a.deuda,
      pagosAntesDelCobro: a.compromisos,
      limiteDiario: a.limite,
      gastadoHoy: a.gastosHoy,
      proximoCobro: datos.fechaProximoIngreso,
      diasParaElCobro: a.dias,
      mesActual: {
        ingresos: a.resumen.ingresos,
        gastos: a.resumen.gastos,
        balance: a.resumen.balance
      },
      gastosDelMesPorCategoria: a.categorias.slice(0, 8).map(([categoria, importe]) => ({ categoria, importe })),
      proximasCuotas: a.pendientes.slice(0, 8).map(c => ({
        deuda: c.deudaNombre, importe: c.importe, vence: c.vencimiento
      })),
      sobres: datos.sobres.map(s => ({ nombre: s.nombre, saldo: s.saldo, objetivo: s.objetivo })),
      metas: datos.metas.map(m => ({ nombre: m.nombre, ahorrado: m.ahorrado, objetivo: m.objetivo })),
      presupuestosPorCategoria: datos.presupuestos,
      ultimosMovimientos: datos.movimientos.slice(0, 20).map(m => ({
        fecha: m.fechaISO, tipo: m.tipo, nombre: m.nombre, importe: m.importe, categoria: m.categoria
      }))
    };

    if (window.mftDeudasPlan) {
      try { Object.assign(ctx, window.mftDeudasPlan.contexto()); } catch (e) { /* sin acción */ }
    }

    if (window.mftSalvador) {
      try { ctx.proximoIngresoEstimado = window.mftSalvador.ingresoEstimado(); } catch (e) { /* sin acción */ }
    }

    if (window.mftAprender) {
      try { ctx.educacion = window.mftAprender.contextoIA(); } catch (e) { /* sin acción */ }
    }

    if (p) {
      ctx.planHastaElCobro = {
        estado: p.estado,
        margenLibre: p.margen,
        limiteDiarioSugerido: p.limite,
        gastoDiarioRealPromedio: Math.round(p.promedio),
        proyeccionHastaElCobro: Math.round(p.diferencia),
        comprasGrandesAparte: p.excluidas ? p.excluidas : { cantidad: 0, total: 0 },
        nota: 'proyeccion positiva = sobra plata; negativa = falta'
      };
    }

    ctx.nota = 'Todos los importes ya vienen escritos en pesos argentinos con su formato ($ y puntos de miles). Copialos tal cual, sin cambiarlos.';

    return JSON.stringify(conPesos(ctx));
  }

  // Los importes viajan ya formateados ($19.999), así la IA los copia tal cual en vez de escribir números pelados.
  const SIN_DINERO = /^(educacion|diasParaElCobro|cantidad)$/;

  function conPesos(valor) {
    if (typeof valor === 'number') return Number.isFinite(valor) ? formato(valor) : valor;
    if (Array.isArray(valor)) return valor.map(conPesos);
    if (valor && typeof valor === 'object') {
      const salida = {};
      Object.keys(valor).forEach(k => { salida[k] = SIN_DINERO.test(k) ? valor[k] : conPesos(valor[k]); });
      return salida;
    }
    return valor;
  }

  // Red de seguridad: si igual escribe "2222 ARS", lo muestra como "$2.222".
  function arreglarImportes(texto) {
    return String(texto).replace(/(\d[\d.,]*)\s*ARS\b/g, (todo, n) => {
      const num = Number(n.replace(/\./g, '').replace(',', '.'));
      return Number.isFinite(num) ? formato(num) : todo;
    });
  }

  // ------------------------------------------------------------------
  // Llamada a la IA
  // ------------------------------------------------------------------

  async function preguntarIA(pregunta) {
    const c = leerConfig();
    const controlador = new AbortController();
    const reloj = setTimeout(() => controlador.abort(), TIEMPO_MAXIMO);

    try {
      const r = await fetch(c.url, {
        method: 'POST',
        signal: controlador.signal,
        headers: { 'Content-Type': 'application/json', 'X-App-Token': c.token },
        body: JSON.stringify({
          mensajes: [...historial, { role: 'user', content: pregunta }],
          contexto: construirContexto()
        })
      });

      const datosRespuesta = await r.json().catch(() => ({}));

      if (!r.ok || !datosRespuesta.respuesta) {
        throw new Error(datosRespuesta.error || 'Error ' + r.status);
      }

      return arreglarImportes(datosRespuesta.respuesta);
    } finally {
      clearTimeout(reloj);
    }
  }

  // ------------------------------------------------------------------
  // Enganche con el asistente
  // ------------------------------------------------------------------

  const consultarPrevio = window.consultarAsistente;

  window.consultarAsistente = function () {
    historial = [];
    avisoMostrado = false;

    consultarPrevio.apply(this, arguments);

    const saludo = document.querySelector('#mftAiChat .mft-ai-message.bot');
    if (saludo && configurada()) {
      saludo.textContent =
        'Preguntame lo que quieras sobre tu plata: tus gastos, cuánto podés gastar, cómo ahorrar, cómo salir de deudas o cómo funciona algo de economía. Uso tus datos registrados para responderte.';
    }
  };

  const responderPrevio = window.responderPregunta;

  window.responderPregunta = async function (pregunta) {
    if (!configurada()) {
      responderPrevio.apply(this, arguments);

      if (!avisoMostrado) {
        avisoMostrado = true;
        agregarMensajeAI(
          'Estoy usando mis reglas básicas. Para que Salvador responda cualquier consulta, conectá la IA desde el menú ☰ › Configuraciones.',
          'bot'
        );
      }
      return;
    }

    agregarMensajeAI(pregunta, 'user');
    agregarMensajeAI('Pensando…', 'bot');

    const chat = document.getElementById('mftAiChat');
    const burbujaPensando = chat ? chat.lastElementChild : null;
    const burbujaUsuario = burbujaPensando ? burbujaPensando.previousElementSibling : null;

    try {
      const respuesta = await preguntarIA(pregunta);

      historial.push({ role: 'user', content: pregunta });
      historial.push({ role: 'assistant', content: respuesta });
      historial = historial.slice(-10);

      if (burbujaPensando) {
        burbujaPensando.textContent = respuesta;
        burbujaPensando.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    } catch (e) {
      // Sin conexión o error: vuelve a las reglas básicas.
      if (burbujaPensando) burbujaPensando.remove();
      if (burbujaUsuario) burbujaUsuario.remove();

      responderPrevio.call(this, pregunta);

      agregarMensajeAI(
        'No pude conectarme con la IA (' + (e && e.name === 'AbortError' ? 'tardó demasiado' : (e && e.message) || 'error') + '). Te respondí con mis reglas básicas.',
        'bot'
      );
    }
  };

  // Para el menú lateral (Configuraciones).
  window.mftIa = { configurar, configurada, leerConfig };

})();


;
/* === registro.js === */
// ======================================================================
// MIS FINANZAS TRACKER — registro.js
// Registrar gastos e ingresos escribiendo (o hablando) en el asistente:
//   «gasté 3500 en Grido»  ·  «cobré 940000 sueldo»  ·  «ayer pagué 12 mil en Vital»
// Siempre muestra lo que entendió y pide confirmar antes de guardar.
// Funciona sin internet y sin gastar IA. Se carga DESPUÉS de educacion.js.
// ======================================================================

(function () {

  // ------------------------------------------------------------------
  // Utilidades de texto (el texto "plano" mantiene el largo del original)
  // ------------------------------------------------------------------

  function plano(s) {
    return String(s)
      .toLowerCase()
      .replace(/[áàäâ]/g, 'a').replace(/[éèëê]/g, 'e').replace(/[íìïî]/g, 'i')
      .replace(/[óòöô]/g, 'o').replace(/[úùüû]/g, 'u');
  }

  // Quita del original todo lo que coincide con una expresión aplicada al texto plano.
  function quitar(original, expresion) {
    const p = plano(original);
    let salida = '';
    let ultimo = 0;
    const re = new RegExp(expresion.source, expresion.flags.includes('g') ? expresion.flags : expresion.flags + 'g');
    let m;
    while ((m = re.exec(p)) !== null) {
      salida += original.slice(ultimo, m.index) + ' ';
      ultimo = m.index + m[0].length;
      if (m[0].length === 0) re.lastIndex++;
    }
    return salida + original.slice(ultimo);
  }

  const VERBOS_GASTO = /\b(gaste|gasto|pague|pago|compre|compra|abone|abono|me cobraron|me salio|se me fueron|se me fue)\b/;
  const VERBOS_INGRESO = /\b(cobre|cobro|me pagaron|me depositaron|me transfirieron|recibi|me entro|me ingreso|ingrese|vendi|me devolvieron)\b/;
  const VERBOS_TODOS = /\b(gaste|gasto|pague|pago|compre|compra|abone|abono|me cobraron|me salio|se me fueron|se me fue|cobre|cobro|me pagaron|me depositaron|me transfirieron|recibi|me entro|me ingreso|ingrese|vendi|me devolvieron)\b/g;
  const PREGUNTA = /^\s*(cuanto|cuantos|como|puedo|que|cuando|donde|por que|me conviene|deberia|en que|cual|quien)\b/;

  // ------------------------------------------------------------------
  // Importes: 3500 · 3.500 · $3500 · 3,5 mil · 20 lucas · 2k
  // ------------------------------------------------------------------

  const MONTO = /(\$\s*)?(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?)\s*(mil|k|lucas?|palos?)?(?![\w])/g;

  function valorMonto(numero, unidad) {
    let n = numero;
    if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(n)) n = n.replace(/\./g, '').replace(',', '.');
    else n = n.replace(',', '.');
    let v = Number(n);
    if (!Number.isFinite(v)) return NaN;
    if (unidad && /^(mil|k|luca)/.test(unidad)) v *= 1000;
    if (unidad && /^palo/.test(unidad)) v *= 1000000;
    return Math.round(v * 100) / 100;
  }

  function montosDe(texto) {
    // Se ignoran horas (15:30) y fechas (12/11) para no confundirlas con importes.
    const limpio = plano(texto).replace(/\b\d{1,2}:\d{2}\b/g, ' ').replace(/\b\d{1,2}\/\d{1,2}(?:\/\d{2,4})?\b/g, ' ');
    const lista = [];
    let m;
    const re = new RegExp(MONTO.source, 'g');
    while ((m = re.exec(limpio)) !== null) {
      const valor = valorMonto(m[2], m[3]);
      if (Number.isFinite(valor) && valor > 0) lista.push({ valor, conUnidad: !!m[3], conSigno: !!m[1], texto: m[0] });
    }
    return lista;
  }

  // ------------------------------------------------------------------
  // Fecha: hoy / ayer / anteayer
  // ------------------------------------------------------------------

  function fechaDe(texto) {
    const t = plano(texto);
    let atras = 0;
    if (/\b(anteayer|antes de ayer)\b/.test(t)) atras = 2;
    else if (/\bayer\b/.test(t)) atras = 1;
    const d = new Date();
    d.setDate(d.getDate() - atras);
    return fechaLocal(d);
  }

  // ------------------------------------------------------------------
  // Interpretación de una parte del mensaje
  // ------------------------------------------------------------------

  function limpiarConcepto(parte) {
    let c = parte;
    c = quitar(c, new RegExp(MONTO.source, 'g'));
    c = quitar(c, VERBOS_TODOS);
    c = quitar(c, /\b(hoy|ayer|anteayer|antes de ayer)\b/g);
    c = c.replace(/\$/g, ' ').replace(/[¡!¿?.,;:]/g, ' ').replace(/\s+/g, ' ').trim();

    // Saca conectores sueltos al principio ("en Grido", "de luz", "para el super").
    const conectores = /^(en|de|del|para|a|por|con|el|la|los|las|un|una|unos|unas)\b\s*/;
    for (let i = 0; i < 4; i++) {
      const sinConector = c.replace(new RegExp(conectores.source, 'i'), '');
      if (sinConector === c) break;
      c = sinConector;
    }

    c = c.replace(/\s+(en|de|a|por)$/i, '').trim();
    if (c.length > 60) c = c.slice(0, 60).trim();
    return c ? c.charAt(0).toUpperCase() + c.slice(1) : '';
  }

  function interpretarParte(parte, tipoHeredado) {
    const t = plano(parte);
    const montos = montosDe(parte);
    if (!montos.length) return null;

    // Si hay varios números, se toma el más grande (los chicos suelen ser cantidades: "2 gaseosas").
    const monto = montos.slice().sort((a, b) => b.valor - a.valor)[0];

    let tipo = '';
    if (VERBOS_INGRESO.test(t)) tipo = 'ingreso';
    else if (VERBOS_GASTO.test(t)) tipo = 'gasto';
    else if (tipoHeredado) tipo = tipoHeredado;

    const concepto = limpiarConcepto(parte);
    const clasificacion = tipo !== 'ingreso' ? clasificarGasto(concepto, parte) : { categoria: '', subcategoria: '' };

    // Sin verbo: solo se acepta si es un comercio conocido ("Grido 12000").
    if (!tipo) {
      if (clasificacion.categoria && t.split(/\s+/).length <= 6) tipo = 'gasto';
      else return null;
    }

    // Si el comercio se reconoce, el concepto usa su nombre prolijo.
    const nombreReconocido = tipo === 'gasto' && clasificacion.subcategoria && clasificacion.subcategoria !== 'Otros' &&
      /^(Grido|Vital|Uber|SAETA|Remis|Carnicería|Pollería|Verdulería|Kiosco|Gaseosas|Jugos|Farmacia|Mostaza|Abono Claro|Nobis obra social)$/.test(clasificacion.subcategoria);

    return {
      tipo,
      importe: monto.valor,
      concepto: concepto && !(nombreReconocido && concepto.length < 3) ? concepto : (nombreReconocido ? clasificacion.subcategoria : (tipo === 'ingreso' ? 'Ingreso recibido' : 'Gasto')),
      categoria: clasificacion.categoria || (tipo === 'gasto' ? 'Otros' : ''),
      subcategoria: clasificacion.subcategoria || (tipo === 'gasto' ? 'Varios' : ''),
      fechaISO: fechaDe(parte)
    };
  }

  // Interpreta el mensaje completo. Devuelve una lista de movimientos o null si no es un registro.
  function interpretar(mensaje) {
    const original = String(mensaje || '').trim();
    if (!original || original.length > 250) return null;
    if (/[?¿]/.test(original)) return null;
    if (PREGUNTA.test(plano(original))) return null;
    if (!montosDe(original).length) return null;

    // "gasté 3500 en Grido y 12000 en Vital" → dos movimientos.
    const partes = original.split(/\s*;\s*|\s+y\s+(?=.*\d)/i).filter(p => p.trim());
    const items = [];
    let tipoPrevio = '';

    partes.forEach(p => {
      const item = interpretarParte(p, tipoPrevio);
      if (item) { items.push(item); tipoPrevio = item.tipo; }
    });

    // Si el mensaje se partió mal ("2 mil y 500"), se vuelve a intentar como uno solo.
    if (!items.length && partes.length > 1) {
      const unico = interpretarParte(original, '');
      return unico ? [unico] : null;
    }
    return items.length ? items.slice(0, 5) : null;
  }

  // ------------------------------------------------------------------
  // Confirmación dentro del chat
  // ------------------------------------------------------------------

  function opcionesCategoria(seleccionada) {
    return CATEGORIAS.map(c => `<option value="${escapar(c)}" ${c === seleccionada ? 'selected' : ''}>${emojiCategoria(c)} ${escapar(c)}</option>`).join('');
  }

  function opcionesSub(categoria, seleccionada) {
    const lista = (SUBCATEGORIAS[categoria] || ['Otros']);
    const todas = lista.includes(seleccionada) || !seleccionada ? lista : [seleccionada].concat(lista);
    return todas.map(s => `<option value="${escapar(s)}" ${s === seleccionada ? 'selected' : ''}>${escapar(s)}</option>`).join('');
  }

  function textoFecha(iso) {
    if (iso === fechaLocal()) return 'hoy';
    const [a, m, d] = iso.split('-');
    return `${d}/${m}/${a}`;
  }

  function mostrarConfirmacion(items) {
    const chat = document.getElementById('mftAiChat');
    if (!chat) return;

    chat.querySelectorAll('.mft-reg').forEach(n => n.remove());

    const form = document.createElement('form');
    form.className = 'mft-reg';
    form.innerHTML =
      '<strong class="mft-reg-titulo">Entendí esto. Revisalo y confirmá:</strong>' +
      items.map((it, i) => `
        <div class="mft-reg-item" data-i="${i}">
          <div class="mft-reg-fila">
            <b class="${it.tipo}">${it.tipo === 'gasto' ? '➖ Gasto' : '➕ Ingreso'} · ${textoFecha(it.fechaISO)}</b>
            <input name="importe" type="number" min="0.01" step="0.01" inputmode="decimal" value="${it.importe}" aria-label="Importe">
          </div>
          <input name="concepto" maxlength="70" value="${escapar(it.concepto)}" aria-label="Concepto">
          ${it.tipo === 'gasto' ? `
            <div class="mft-reg-cat">
              <select name="categoria" aria-label="Categoría">${opcionesCategoria(it.categoria)}</select>
              <select name="subcategoria" aria-label="Subcategoría">${opcionesSub(it.categoria, it.subcategoria)}</select>
            </div>` : ''}
        </div>`).join('') +
      '<div class="mft-reg-botones"><button type="submit" class="mft-reg-ok">Registrar</button>' +
      '<button type="button" class="mft-reg-no">Cancelar</button></div>';

    // Al cambiar la categoría se actualizan sus subcategorías.
    form.addEventListener('change', e => {
      if (e.target.name !== 'categoria') return;
      const sub = e.target.closest('.mft-reg-cat').querySelector('[name=subcategoria]');
      sub.innerHTML = opcionesSub(e.target.value, '');
    });

    form.querySelector('.mft-reg-no').addEventListener('click', () => {
      form.remove();
      agregarMensajeAI('Listo, no registré nada.', 'bot');
    });

    form.addEventListener('submit', e => {
      e.preventDefault();
      registrar(form, items);
    });

    chat.appendChild(form);
    form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function registrar(form, items) {
    const filas = Array.from(form.querySelectorAll('.mft-reg-item'));
    const finales = filas.map((fila, i) => ({
      tipo: items[i].tipo,
      importe: Number(fila.querySelector('[name=importe]').value),
      concepto: fila.querySelector('[name=concepto]').value.trim(),
      categoria: fila.querySelector('[name=categoria]')?.value || '',
      subcategoria: fila.querySelector('[name=subcategoria]')?.value || '',
      fechaISO: items[i].fechaISO
    }));

    if (finales.some(f => !Number.isFinite(f.importe) || f.importe <= 0)) {
      agregarMensajeAI('Revisá los importes: tienen que ser mayores a cero.', 'bot');
      return;
    }

    const gastos = finales.filter(f => f.tipo === 'gasto').reduce((s, f) => s + f.importe, 0);
    const ingresos = finales.filter(f => f.tipo === 'ingreso').reduce((s, f) => s + f.importe, 0);

    if (gastos > datos.disponible + ingresos) {
      agregarMensajeAI('No tenés suficiente dinero disponible para registrar ese gasto. No se registró nada.', 'bot');
      return;
    }

    const hoy = fechaLocal();

    finales.forEach(f => {
      const concepto = f.concepto || (f.tipo === 'gasto' ? 'Gasto' : 'Ingreso recibido');

      if (f.tipo === 'ingreso') {
        datos.disponible += f.importe;
      } else {
        datos.disponible -= f.importe;
        if (f.fechaISO === hoy) datos.gastosHoy += f.importe;
      }

      const id = registrarMovimiento(concepto, f.importe, f.tipo, f.categoria, f.subcategoria);
      const creado = datos.movimientos.find(m => m.id === id);
      if (creado && f.fechaISO !== hoy) {
        creado.fechaISO = f.fechaISO;
        const [a, m, d] = f.fechaISO.split('-');
        creado.fecha = `${d}/${m}/${a}`;
      }
    });

    guardar();
    form.remove();

    const resumen = finales.map(f =>
      `${f.tipo === 'gasto' ? '➖' : '➕'} ${formato(f.importe)} · ${f.concepto || (f.tipo === 'gasto' ? 'Gasto' : 'Ingreso')}` +
      (f.categoria ? ` (${f.categoria}${f.subcategoria && f.subcategoria !== 'Varios' ? ' › ' + f.subcategoria : ''})` : '')
    ).join('\n');

    agregarMensajeAI(`✅ Registrado:\n${resumen}\n\nTu dinero disponible ahora es ${formato(datos.disponible)}.`, 'bot');
  }

  // ------------------------------------------------------------------
  // Voz (si el dispositivo la ofrece) y textos del asistente
  // ------------------------------------------------------------------

  const Reconocimiento = window.SpeechRecognition || window.webkitSpeechRecognition;

  function armarVoz(formulario) {
    if (formulario.querySelector('.mft-mic')) return;

    const entrada = formulario.querySelector('#mftAiPregunta');
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'mft-mic';
    boton.setAttribute('aria-label', 'Dictar por voz');
    boton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
    entrada.insertAdjacentElement('afterend', boton);

    boton.addEventListener('click', async () => {
      // App Android (APK): se usa el dictado nativo del teléfono
      const cap = window.Capacitor;
      if (cap && cap.isNativePlatform && cap.isNativePlatform()) {
        try {
          const SR = window.__mftPlugin ? window.__mftPlugin('SpeechRecognition') : null;
          if (!SR) throw new Error('sin-dictado');
          const disp = await SR.available();
          if (!disp || !disp.available) throw new Error('sin-dictado');
          let permiso = await SR.checkPermissions();
          if (!permiso || permiso.speechRecognition !== 'granted') permiso = await SR.requestPermissions();
          if (!permiso || permiso.speechRecognition !== 'granted') {
            agregarMensajeAI('No tengo permiso para usar el micrófono. Activalo en Ajustes del teléfono → Aplicaciones → WalletRoutine → Permisos, o escribilo.', 'bot');
            return;
          }
          boton.classList.add('escuchando');
          const r = await SR.start({ language: 'es-AR', maxResults: 1, prompt: 'Contame el gasto o la pregunta', popup: true, partialResults: false });
          const texto = r && r.matches && r.matches[0];
          if (texto) { entrada.value = texto; formulario.requestSubmit(); }
        } catch (err) {
          agregarMensajeAI('No pude usar el dictado. Probá de nuevo o usá el micrófono del teclado.', 'bot');
        } finally {
          boton.classList.remove('escuchando');
        }
        return;
      }
      if (!Reconocimiento) {
        agregarMensajeAI('Este dispositivo no permite dictar por voz dentro de la app. Podés usar el micrófono del teclado: tocá el campo de texto y elegí el micrófono del teclado.', 'bot');
        return;
      }
      const r = new Reconocimiento();
      r.lang = 'es-AR';
      r.interimResults = false;
      r.maxAlternatives = 1;
      boton.classList.add('escuchando');

      r.onresult = e => {
        entrada.value = e.results[0][0].transcript;
        formulario.requestSubmit();
      };
      r.onerror = ev => {
        boton.classList.remove('escuchando');
        agregarMensajeAI(ev && (ev.error === 'not-allowed' || ev.error === 'service-not-allowed')
          ? 'No tengo permiso para usar el micrófono. Podés escribirlo o activar el permiso en el dispositivo.'
          : 'No pude escucharte. Probá de nuevo o escribilo.', 'bot');
      };
      r.onend = () => boton.classList.remove('escuchando');

      try { r.start(); } catch (err) { boton.classList.remove('escuchando'); }
    });
  }


  // ------------------------------------------------------------------
  // Comprobantes: sacás/elegís una foto y la IA arma el movimiento
  // ------------------------------------------------------------------

  function reducirImagen(archivo) {
    return new Promise((ok, mal) => {
      const url = URL.createObjectURL(archivo);
      const img = new Image();
      img.onload = () => {
        const MAX = 1280;
        const esc = Math.min(1, MAX / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * esc);
        c.height = Math.round(img.height * esc);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        ok(c.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        if (window.createImageBitmap) {
          createImageBitmap(archivo).then(bm => {
            const MAX = 1280;
            const esc = Math.min(1, MAX / Math.max(bm.width, bm.height));
            const c = document.createElement('canvas');
            c.width = Math.round(bm.width * esc);
            c.height = Math.round(bm.height * esc);
            c.getContext('2d').drawImage(bm, 0, 0, c.width, c.height);
            ok(c.toDataURL('image/jpeg', 0.82));
          }).catch(() => mal(new Error('No pude abrir la imagen.')));
        } else {
          mal(new Error('No pude abrir la imagen.'));
        }
      };
      img.src = url;
    });
  }

  async function leerComprobante(archivo) {
    if (!window.mftIa || !window.mftIa.configurada()) {
      agregarMensajeAI('Para leer comprobantes necesito la IA conectada. Tocá el menú ☰ → Configurar IA.', 'bot');
      return;
    }
    const c = window.mftIa.leerConfig();
    agregarMensajeAI('Leyendo el comprobante…', 'bot');
    const aviso = document.querySelector('#mftAiChat .mft-ai-message.bot:last-of-type');

    try {
      if (archivo.type === 'application/pdf' || /\.pdf$/i.test(archivo.name || '')) archivo = await window.mftPdfAImagen(archivo);
      const imagen = await reducirImagen(archivo);
      const ctrl = new AbortController();
      const reloj = setTimeout(() => ctrl.abort(), 45000);
      let resp;
      try {
        resp = await fetch(c.url, {
          method: 'POST', signal: ctrl.signal,
          headers: { 'Content-Type': 'application/json', 'X-App-Token': c.token },
          body: JSON.stringify({ tarea: 'comprobante', imagen })
        });
      } finally { clearTimeout(reloj); }

      const d = await resp.json().catch(() => ({}));
      if (!resp.ok || !d.comprobante) throw new Error(d.error || 'Error ' + resp.status);

      const k = d.comprobante;
      const importe = Number(k.importe);
      if (!Number.isFinite(importe) || importe <= 0) throw new Error('No encontré el importe en la foto.');

      const tipo = k.tipo === 'ingreso' ? 'ingreso' : 'gasto';
      const concepto = String(k.concepto || k.comercio || (tipo === 'ingreso' ? 'Ingreso recibido' : 'Gasto')).slice(0, 70);
      const cl = tipo === 'gasto' && typeof clasificarGasto === 'function'
        ? clasificarGasto(concepto, String(k.comercio || ''))
        : { categoria: '', subcategoria: '' };
      const fechaOk = /^\d{4}-\d{2}-\d{2}$/.test(String(k.fecha || '')) && k.fecha <= fechaLocal();

      if (aviso) aviso.remove();
      mostrarConfirmacion([{
        tipo, importe, concepto,
        categoria: cl.categoria || (tipo === 'gasto' ? 'Otros' : ''),
        subcategoria: cl.subcategoria || (tipo === 'gasto' ? 'Varios' : ''),
        fechaISO: fechaOk ? k.fecha : fechaLocal()
      }]);
    } catch (e) {
      if (aviso) aviso.remove();
      agregarMensajeAI('No pude leer ese comprobante (' + (e.name === 'AbortError' ? 'tardó demasiado' : e.message) + '). Probá con una foto más nítida o anotalo escribiendo.', 'bot');
    }
  }

  function armarCamara(formulario) {
    if (formulario.querySelector('.mft-cam')) return;
    const mic = formulario.querySelector('.mft-mic') || formulario.querySelector('#mftAiPregunta');
    const archivo = document.createElement('input');
    archivo.type = 'file';
    archivo.accept = 'image/*,application/pdf,.pdf';
    archivo.hidden = true;
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'mft-mic mft-cam';
    boton.setAttribute('aria-label', 'Subir comprobante');
    boton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l1.6-2.2h6.8L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.4"/></svg>';
    mic.insertAdjacentElement('afterend', boton);
    boton.after(archivo);
    boton.addEventListener('click', () => archivo.click());
    archivo.addEventListener('change', () => {
      const f = archivo.files && archivo.files[0];
      archivo.value = '';
      if (f) leerComprobante(f);
    });
  }

  const consultarPrevio = window.consultarAsistente;

  window.consultarAsistente = function () {
    consultarPrevio.apply(this, arguments);

    const entrada = document.getElementById('mftAiPregunta');
    if (entrada) entrada.placeholder = 'Preguntá o escribí un gasto…';

    const saludo = document.querySelector('#mftAiChat .mft-ai-message.bot');
    if (saludo) {
      saludo.textContent = 'Preguntame lo que quieras sobre tu plata, o registrá un gasto escribiendo, por ejemplo: «gasté 3500 en Grido» o «cobré 940000 sueldo».';
    }

    // Atajo para registrar sin tener que acordarse de la frase.
    const chips = document.querySelector('#mft-ai-overlay .mft-ai-quick');
    if (chips && !chips.querySelector('.mft-chip-registrar')) {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'mft-chip-registrar';
      chip.textContent = '✍️ Registrar un gasto';
      chip.addEventListener('click', () => {
        agregarMensajeAI('Escribime el gasto como lo dirías vos, por ejemplo: «gasté 3500 en Grido», «ayer pagué 12 mil en Vital» o «cobré 940000 sueldo». También podés dictarlo con el micrófono del teclado.', 'bot');
        const campo = document.getElementById('mftAiPregunta');
        if (campo) campo.focus();
      });
      chips.insertBefore(chip, chips.firstChild);
    }

    const formulario = document.getElementById('mftAiForm');
    if (formulario) { armarVoz(formulario); armarCamara(formulario); }
  };

  // Si el mensaje parece un gasto o ingreso, se interpreta acá antes de consultar a la IA.
  const responderPrevio = window.responderPregunta;

  window.responderPregunta = function (pregunta) {
    const items = interpretar(pregunta);
    if (items && items.length) {
      agregarMensajeAI(pregunta, 'user');
      mostrarConfirmacion(items);
      return;
    }
    return responderPrevio.apply(this, arguments);
  };

  // Comprobante compartido desde otra app (Mercado Pago, galería…): lo guardó sw.js.
  async function recibirCompartido() {
    if (!/[?&]compartido=1/.test(location.search) || !window.caches) return;
    try { history.replaceState(null, '', location.pathname); } catch (e) {}
    try {
      const cache = await caches.open('mft-compartido');
      const resp = await cache.match('imagen');
      if (!resp) return;
      const blob = await resp.blob();
      await cache.delete('imagen');
      const esPdf = /pdf/i.test(blob.type || '');
      const archivo = new File([blob], esPdf ? 'comprobante.pdf' : 'comprobante.jpg', { type: blob.type || 'image/jpeg' });
      window.consultarAsistente();
      setTimeout(() => leerComprobante(archivo), 400);
    } catch (e) { /* sin acción */ }
  }
  window.addEventListener('load', () => setTimeout(recibirCompartido, 800));

  // App Android (APK): la app nativa entrega el comprobante compartido en base64.
  window.mftRecibirCompartido = function (b64, mime) {
    try {
      const clave = b64.length + ':' + b64.slice(0, 40) + b64.slice(-40);
      let previo = null;
      try { previo = JSON.parse(localStorage.getItem('mftUltimoCompartido') || 'null'); } catch (e) {}
      if (window.__mftUltimoCompartido === clave || (previo && previo.k === clave && Date.now() - previo.t < 120000)) return;
      window.__mftUltimoCompartido = clave;
      try { localStorage.setItem('mftUltimoCompartido', JSON.stringify({ k: clave, t: Date.now() })); } catch (e) {}
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const tipo = mime || 'image/jpeg';
      const esPdf = /pdf/i.test(tipo);
      const archivo = new File([bytes], esPdf ? 'comprobante.pdf' : 'comprobante.jpg', { type: tipo });
      window.consultarAsistente();
      setTimeout(() => leerComprobante(archivo), 400);
    } catch (e) { /* sin acción */ }
  };

  window.mftRegistro = { interpretar };

})();


;
/* === orden.js === */
// ======================================================================
// MIS FINANZAS TRACKER — orden.js
// Ordena el asistente en 4 pestañas para que no sea una pantalla eterna:
//   💬 Preguntar · 🎯 Plan · 🎓 Aprender · 📊 Resumen
// Se carga el ÚLTIMO, después de app.js, plan.js, ia.js y educacion.js.
// ======================================================================

(function () {

  const PESTANAS = [
    { id: 'preguntar', icono: '💬', texto: 'Preguntar' },
    { id: 'plan', icono: '🎯', texto: 'Plan' },
    { id: 'aprender', icono: '🎓', texto: 'Aprender' },
    { id: 'resumen', icono: '📊', texto: 'Resumen' }
  ];

  let pestanaActual = 'preguntar';

  function inyectarEstilos() {
    if (document.getElementById('mft-orden-estilos')) return;

    const st = document.createElement('style');
    st.id = 'mft-orden-estilos';
    st.textContent = `
      .mft-tabs{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:0 0 14px}
      .mft-tab-btn{padding:9px 2px;border:1px solid #ececf1;border-radius:14px;background:#fff;color:#6b6b8f;font-size:11px;font-weight:800;line-height:1.3;white-space:pre-line}
      .mft-tab-btn.activa{background:#1b1942;border-color:#1b1942;color:#fff}
    `;
    document.head.appendChild(st);
  }

  function activar(id) {
    const contenido = document.querySelector('#mft-ai-overlay .mft-ai-content');
    if (!contenido) return;

    pestanaActual = id;

    contenido.querySelectorAll('[data-mft-tab]').forEach(n => {
      n.style.display = (!n.dataset.mftOculto && n.dataset.mftTab === id) ? '' : 'none';
    });

    contenido.querySelectorAll('.mft-tab-btn').forEach(b => {
      b.classList.toggle('activa', b.dataset.tab === id);
    });

    if (id === 'preguntar') {
      const chat = document.getElementById('mftAiChat');
      const ultimo = chat && chat.lastElementChild;
      if (ultimo) ultimo.scrollIntoView({ block: 'nearest' });
    } else {
      const ventana = document.querySelector('#mft-ai-overlay .mft-ai-window');
      if (ventana) ventana.scrollTop = 0;
    }
  }

  // El Resumen deja solo lo que no se repite en otras pantallas.
  const REPETIDAS = ['dinero reservado', 'pagos antes del cobro', 'gastos de hoy', 'ingresos', 'gastos', 'balance'];

  function normalizar(t) {
    return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }

  function limpiarAsistente(contenido) {
    contenido.querySelectorAll('[data-mft-tab="resumen"]').forEach(n => {
      if (n.classList.contains('mft-ai-section-title') && /analisis del mes/.test(normalizar(n.textContent))) {
        n.dataset.mftOculto = '1';
      }

      n.querySelectorAll('.mft-ai-metric').forEach(m => {
        const etiqueta = normalizar(m.querySelector('span, small')?.textContent);
        if (REPETIDAS.includes(etiqueta)) m.style.display = 'none';
      });

      if (n.classList.contains('mft-ai-metrics') && Array.from(n.children).every(c => c.style.display === 'none')) {
        n.dataset.mftOculto = '1';
      }

      // Fechas legibles: 2026-12-06 → 06/12/2026
      const recorrido = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
      let nodo;
      while ((nodo = recorrido.nextNode())) {
        nodo.nodeValue = nodo.nodeValue.replace(/(\d{4})-(\d{2})-(\d{2})/g, '$3/$2/$1');
      }
    });

    // La conexión de la IA ya está en el menú (Configuraciones): solo se ofrece acá si falta.
    const boton = document.getElementById('mftIaConfig');
    if (boton && window.mftIa && window.mftIa.configurada()) boton.style.display = 'none';
  }

  const consultarPrevio = window.consultarAsistente;

  window.consultarAsistente = function () {
    // Si ya estaba abierto (por ejemplo, tras aplicar la fecha de cobro), conserva la pestaña.
    const yaAbierto = !!document.getElementById('mft-ai-overlay');
    if (!yaAbierto) pestanaActual = 'preguntar';

    consultarPrevio.apply(this, arguments);

    const contenido = document.querySelector('#mft-ai-overlay .mft-ai-content');
    if (!contenido) return;

    inyectarEstilos();

    // Reparte cada bloque en su pestaña.
    let enConsulta = false;

    Array.from(contenido.children).forEach(n => {
      let grupo;

      if (n.id === 'mftPlanBloque') {
        grupo = 'plan';
      } else if (n.id === 'mftEduSeccion') {
        grupo = 'aprender';
      } else if (n.classList.contains('mft-ai-section-title') && /QUÉ QUERÉS CONSULTAR/i.test(n.textContent)) {
        enConsulta = true;
        grupo = 'preguntar';
      } else {
        grupo = enConsulta ? 'preguntar' : 'resumen';
      }

      n.dataset.mftTab = grupo;
    });

    // Barra de pestañas.
    const barra = document.createElement('div');
    barra.className = 'mft-tabs';

    PESTANAS.forEach(p => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'mft-tab-btn';
      b.dataset.tab = p.id;
      b.textContent = `${p.icono}\n${p.texto}`;
      b.addEventListener('click', () => activar(p.id));
      barra.appendChild(b);
    });

    contenido.insertBefore(barra, contenido.firstChild);

    // Al tocar una lección, se pasa a "Preguntar" para ver la respuesta en el chat.
    const grilla = document.getElementById('mftEduGrid');
    if (grilla) {
      grilla.addEventListener('click', e => {
        if (e.target.closest('button')) activar('preguntar');
      }, true);
    }

    limpiarAsistente(contenido);
    activar(pestanaActual);
  };

})();


;
/* === curriculo.js === */
// ======================================================================
// MIS FINANZAS TRACKER — curriculo.js
// Contenido del curso de educación financiera de Salvador.
//
// CÓMO AGREGAR UN TEMA NUEVO (o más lecciones a un tema):
//   1) Sumá un objeto al arreglo TEMAS (abajo) con esta forma:
//        { id, icono, titulo, descripcion, lecciones: [ ...lecciones ] }
//   2) Cada lección lleva:
//        id (único), titulo, minutos, explicacion (lista de párrafos), ejemplo,
//        tuCaso(c) (opcional: usa tus datos reales, devuelve texto o ''), practica,
//        repasa (ids de lecciones previas en las que se apoya) y preguntas
//        [{ q, opciones: [..], correcta: número de la opción, porque }]
//   3) Listo: el progreso, las barras, el desbloqueo y las recomendaciones
//      se calculan solos. También se puede hacer desde otro archivo con
//      window.mftCurriculo.agregarTema({...}).
//
// "c" (los datos reales) trae: disponible, deudaTotal, nDeudas, deudas[{nombre,saldo}],
// vencidas, pagosProximos, ingresosMes, gastosMes, balance, limiteDiario, diasHastaCobro,
// cuotasMes, categoriaMayor{nombre,importe}, metas, ahorradoMetas, cuotasPagadas, proximoVence.
// ======================================================================

(function () {

  const $ = n => formato(Math.round(Number(n) || 0));

  const TEMAS = [

    // ------------------------------------------------------------------
    {
      id: 'salir-deudas',
      icono: '💳',
      titulo: 'Aprender a salir de deudas',
      descripcion: 'Un camino ordenado para dejar de deber.',
      lecciones: [
        {
          id: 'deudas-1',
          titulo: 'Poné todas tus deudas sobre la mesa',
          minutos: 4,
          explicacion: [
            'Salir de deudas empieza por mirar todo junto. Muchas veces pagamos "lo que llega" sin saber cuánto debemos en total ni qué vence primero.',
            'Armá una lista con cuatro datos de cada deuda: cuánto falta pagar, cuánto es la cuota, cuándo vence y si cobra interés.',
            'Esa lista te saca la ansiedad: pasás de "debo mucho" a "debo esto y vence en esta fecha".'
          ],
          ejemplo: 'Lucía tenía tres cuotas en distintos comercios. Cuando las anotó en una hoja vio que una vencía en tres días y se le había pasado. La pagó a tiempo y se ahorró el recargo.',
          tuCaso: c => c.nDeudas > 0
            ? `Hoy en tu app figuran ${c.nDeudas} ${c.nDeudas === 1 ? 'deuda' : 'deudas'} con un saldo total de ${$(c.deudaTotal)}. ${c.vencidas ? `Tenés ${c.vencidas} con pago vencido: empezá por ahí.` : 'Ninguna tiene un pago vencido: muy bien.'}`
            : 'Todavía no tenés deudas cargadas en la app. Si debés algo, cargalo para que Salvador pueda ayudarte a organizarlo.',
          practica: 'Abrí la pantalla Deudas y revisá que estén todas cargadas. Si falta alguna, agregala con «+ Agregar».',
          repasa: [],
          preguntas: [
            { q: '¿Cuál es el primer paso para salir de deudas?', opciones: ['Pagar la primera que aparezca', 'Hacer una lista con todo lo que debés y cuándo vence', 'Esperar a cobrar más'], correcta: 1, porque: 'Primero hay que ver el panorama completo; sin eso es fácil olvidar un vencimiento.' },
            { q: '¿Qué dato no conviene perder de vista en cada deuda?', opciones: ['El color del recibo', 'La fecha de vencimiento', 'El nombre de quien te atendió'], correcta: 1, porque: 'Pagar fuera de fecha suele traer recargos y complica todo el plan.' }
          ]
        },
        {
          id: 'deudas-2',
          titulo: 'Bola de nieve o avalancha',
          minutos: 5,
          explicacion: [
            'Hay dos métodos clásicos para ordenar el pago. Bola de nieve: pagás primero la deuda más chica. Es rápido, te da victorias y eso motiva.',
            'Avalancha: pagás primero la que cobra más interés. Es la que menos plata te hace perder en total.',
            'Los dos funcionan. Lo importante es elegir uno y sostenerlo. En ambos casos, el resto de las deudas se paga igual, en fecha.'
          ],
          ejemplo: 'Sofi debe $20.000 en una tienda (poco interés) y $80.000 en una tarjeta (interés alto). Con bola de nieve cancela primero los $20.000. Con avalancha manda el extra a la tarjeta.',
          tuCaso: c => {
            if (c.deudas.length < 2) return '';
            const o = c.deudas.slice().sort((a, b) => a.saldo - b.saldo);
            return `En tu caso, la más chica es ${o[0].nombre} (${$(o[0].saldo)}) y la más grande es ${o[o.length - 1].nombre} (${$(o[o.length - 1].saldo)}). Con bola de nieve empezarías por ${o[0].nombre}.`;
          },
          practica: 'Elegí tu método (bola de nieve o avalancha) y anotá cuál sería la primera deuda que vas a atacar.',
          repasa: ['deudas-1'],
          preguntas: [
            { q: 'Querés ver resultados rápido para motivarte. ¿Qué método te conviene?', opciones: ['Avalancha', 'Bola de nieve', 'Pagar al azar'], correcta: 1, porque: 'Cancelar la deuda más chica primero te da un logro enseguida.' },
            { q: 'Querés pagar la menor cantidad de interés posible. ¿Qué método te conviene?', opciones: ['Bola de nieve', 'Dejar de pagar una', 'Avalancha'], correcta: 2, porque: 'La avalancha ataca primero la deuda más cara, que es la que más interés genera.' }
          ]
        },
        {
          id: 'deudas-3',
          titulo: 'Tu plan de pago, paso a paso',
          minutos: 5,
          explicacion: [
            'Un plan simple tiene tres pasos: pagar todas las cuotas en fecha, mandar la plata extra a la deuda que elegiste y no sumar deuda nueva mientras tanto.',
            'El extra no tiene que ser grande. Poco y sostenido todos los meses funciona mejor que mucho una sola vez.',
            'Una vez por mes, mirá cómo bajó el total. Ver el progreso ayuda a seguir.'
          ],
          ejemplo: 'Rocío tiene $30.000 libres este mes. Paga todas sus cuotas y destina $10.000 extra a la deuda elegida. El resto lo deja para vivir tranquila.',
          tuCaso: c => c.pagosProximos > 0
            ? `Tus pagos próximos suman ${$(c.pagosProximos)}. Después de pagarlos, el margen para el extra sale de lo que te quede de ${$(c.disponible)} disponibles.`
            : '',
          practica: 'Definí cuánto extra podés destinar este mes (aunque sea poco) y anotalo junto al nombre de la deuda elegida.',
          repasa: ['deudas-1', 'deudas-2'],
          preguntas: [
            { q: '¿A dónde va la plata extra?', opciones: ['A gastos nuevos', 'A la deuda que elegiste con tu método', 'Se guarda sin destino'], correcta: 1, porque: 'Concentrar el extra en una sola deuda hace que se cancele antes.' },
            { q: 'Mientras salís de deudas, ¿qué conviene evitar?', opciones: ['Pagar en fecha', 'Revisar el total cada mes', 'Tomar cuotas nuevas sin necesidad'], correcta: 2, porque: 'Cada deuda nueva te aleja del objetivo.' }
          ]
        }
      ]
    },

    // ------------------------------------------------------------------
    {
      id: 'administrar',
      icono: '📊',
      titulo: 'Cómo administrar mi dinero',
      descripcion: 'Saber adónde va tu plata y repartirla mejor.',
      lecciones: [
        {
          id: 'admin-1',
          titulo: 'Saber adónde se va tu plata',
          minutos: 4,
          explicacion: [
            'Administrar la plata empieza por mirarla. La mayoría subestima los gastos chicos que se repiten: el kiosco, el delivery, un viaje corto. Se llaman gastos hormiga.',
            'Cada uno parece poco, pero sumados pueden pesar más que un gasto grande.',
            'Anotar todo durante unas semanas te muestra tu patrón real, sin juzgarte: primero se mira, después se decide.'
          ],
          ejemplo: 'Pablo gastaba $2.000 por día en cosas sueltas. En un mes eran $60.000. Cuando lo vio escrito, decidió reducir la mitad sin sentir que se privaba de todo.',
          tuCaso: c => c.categoriaMayor
            ? `Este mes tu categoría más grande es ${c.categoriaMayor.nombre} con ${$(c.categoriaMayor.importe)}. Preguntate si fue una decisión o una costumbre.`
            : 'Cuando registres más gastos este mes, acá vas a ver cuál es tu categoría más grande.',
          practica: 'Hoy anotá en la app absolutamente todos tus gastos, por chicos que sean. Mañana mirá el total.',
          repasa: [],
          preguntas: [
            { q: '¿Qué son los gastos hormiga?', opciones: ['Gastos grandes que pasan una vez al año', 'Gastos chicos y repetidos que sumados pesan', 'Gastos de supermercado'], correcta: 1, porque: 'Son pequeños, frecuentes y casi invisibles; por eso conviene registrarlos.' },
            { q: '¿Para qué conviene registrar cada gasto?', opciones: ['Para ver tu patrón real y decidir mejor', 'Para castigarte', 'No sirve de mucho'], correcta: 0, porque: 'Lo que no se mide no se puede mejorar.' }
          ]
        },
        {
          id: 'admin-2',
          titulo: 'Un presupuesto simple',
          minutos: 5,
          explicacion: [
            'Un presupuesto es repartir lo que cobrás antes de gastarlo. Una guía sencilla es la regla 50/30/20: 50% para necesidades (comida, vivienda, transporte, servicios), 30% para gustos y 20% para ahorro o pagar deudas.',
            'No es una ley. Si estás muy justo, empezá con un ahorro chico (por ejemplo 5%) y subilo de a poco.',
            'Lo que importa es que cada peso tenga un destino antes de que llegue el fin de mes.'
          ],
          ejemplo: 'Ana cobra $600.000. Con la guía: hasta $300.000 para necesidades, $180.000 para gustos y $120.000 para ahorrar o adelantar deudas.',
          tuCaso: c => c.ingresosMes > 0
            ? `Con tus ingresos de este mes (${$(c.ingresosMes)}): necesidades hasta ${$(c.ingresosMes * 0.5)}, gustos hasta ${$(c.ingresosMes * 0.3)} y ahorro al menos ${$(c.ingresosMes * 0.2)}. Es una guía: ajustala a tu realidad.`
            : '',
          practica: 'Pensá en tus tres grupos y escribí un número para cada uno. Después compará con lo que realmente gastaste.',
          repasa: ['admin-1'],
          preguntas: [
            { q: 'En la regla 50/30/20, ¿qué porcentaje va a necesidades?', opciones: ['30%', '50%', '20%'], correcta: 1, porque: 'El 50% cubre lo esencial; el 30% son gustos y el 20% ahorro o deudas.' },
            { q: 'Si estás muy justo, ¿qué es razonable?', opciones: ['No ahorrar nunca', 'Dejar de pagar las cuotas', 'Empezar con un ahorro chico y subirlo de a poco'], correcta: 2, porque: 'Un hábito pequeño y sostenido vale más que una meta imposible.' }
          ]
        },
        {
          id: 'admin-3',
          titulo: 'Cuánto podés gastar por día',
          minutos: 4,
          explicacion: [
            'El límite diario responde una pregunta simple: ¿cuánto puedo gastar hoy sin quedarme corto antes de cobrar?',
            'Se calcula así: tomás tu dinero disponible, restás los pagos que vencen antes de tu próximo ingreso y dividís lo que queda por los días que faltan.',
            'Si un día gastás de más, los días siguientes te queda un poco menos. Si gastás menos, te queda más.'
          ],
          ejemplo: 'Si tenés $150.000, debés pagar $30.000 de cuotas antes de cobrar y faltan 20 días, te quedan $120.000: o sea $6.000 por día.',
          tuCaso: c => c.diasHastaCobro > 0
            ? `Hoy tu límite es ${$(c.limiteDiario)} por día durante los ${c.diasHastaCobro} días que faltan para cobrar.`
            : '',
          practica: 'Abrí la pestaña Plan y compará tu «Podés gastar por día» con lo que gastás en un día normal.',
          repasa: ['admin-2'],
          preguntas: [
            { q: '¿Qué se resta del dinero disponible antes de dividir por los días?', opciones: ['Los gustos del mes pasado', 'Los pagos que vencen antes de cobrar', 'Nada'], correcta: 1, porque: 'Esos pagos ya están comprometidos: no son plata libre.' },
            { q: 'Si un día gastás de más, ¿qué pasa con los días siguientes?', opciones: ['Te queda un poco menos por día', 'Te queda más por día', 'No cambia nada'], correcta: 0, porque: 'La plata es una sola: lo que se gasta hoy no está mañana.' }
          ]
        }
      ]
    },

    // ------------------------------------------------------------------
    {
      id: 'ahorrar',
      icono: '🐷',
      titulo: 'Cómo aprender a ahorrar',
      descripcion: 'Ahorrar sin sufrir: pasos simples y sostenibles.',
      lecciones: [
        {
          id: 'ahorro-1',
          titulo: 'Para qué ahorrar: el fondo de emergencia',
          minutos: 4,
          explicacion: [
            'Ahorrar no es solo juntar para comprar algo: es tener un colchón para los imprevistos (una reparación, un problema de salud, un mes sin ingresos).',
            'Una pauta muy usada: primero un colchón de un mes de gastos; después, si tenés deudas, ponerlas al día; y recién ahí llegar a tres meses o más.',
            'Sin ese colchón, cualquier imprevisto termina en cuotas o deuda.'
          ],
          ejemplo: 'A Mateo se le rompió el termotanque. Como tenía un fondo de emergencia, lo pagó en el momento. Un vecino sin fondo tuvo que financiarlo en cuotas.',
          tuCaso: c => (c.gastosMes > 0 || c.cuotasMes > 0)
            ? `Un colchón de un mes para vos rondaría los ${$(c.gastosMes + c.cuotasMes)} (tus gastos del mes más las cuotas de los próximos 30 días).`
            : '',
          practica: 'Creá en Objetivos un sobre o una meta llamada «Fondo de emergencia» y mandale aunque sea una pequeña cantidad.',
          repasa: [],
          preguntas: [
            { q: '¿Para qué sirve principalmente un fondo de emergencia?', opciones: ['Para comprar un gusto', 'Para afrontar imprevistos sin endeudarte', 'Para invertir en cualquier cosa'], correcta: 1, porque: 'Es un colchón: está para cuando algo sale mal.' },
            { q: '¿Con cuánto conviene empezar?', opciones: ['Con un mes de gastos', 'Con nada hasta tener mucho', 'Con tres años de gastos'], correcta: 0, porque: 'Un primer mes de colchón ya te protege de muchos imprevistos.' }
          ]
        },
        {
          id: 'ahorro-2',
          titulo: 'Pagarte primero',
          minutos: 4,
          explicacion: [
            'El ahorro que depende de "lo que sobre" casi nunca llega. Por eso se invierte el orden: apenas cobrás, apartás tu ahorro y recién después gastás.',
            'Un porcentaje fijo (por ejemplo, el 10%) es más fácil de sostener que un monto que cambia.',
            'Si lo apartás en un sobre o meta aparte, queda fuera de tu vista y es menos tentador usarlo.'
          ],
          ejemplo: 'Camila cobra y aparta el 10% el mismo día. Al principio sintió que le faltaba, pero a los dos meses ya había juntado el equivalente a medio sueldo.',
          tuCaso: c => c.ingresosMes > 0 ? `El 10% de tus ingresos de este mes serían ${$(c.ingresosMes * 0.1)}.` : '',
          practica: 'Elegí un porcentaje que puedas sostener (aunque sea 5%) y decidí en qué sobre o meta lo vas a apartar el día de cobro.',
          repasa: ['admin-2'],
          preguntas: [
            { q: '¿Qué significa «pagarte primero»?', opciones: ['Gastar y ahorrar lo que sobre', 'Apartar tu ahorro apenas cobrás', 'Pagar solo lo que querés'], correcta: 1, porque: 'Primero va tu ahorro; después se reparte el resto.' },
            { q: '¿Qué ayuda a no gastar lo ahorrado?', opciones: ['Dejarlo mezclado con el resto', 'Guardarlo en un sobre o meta aparte', 'Mirarlo todos los días'], correcta: 1, porque: 'Separarlo lo hace menos tentador.' }
          ]
        },
        {
          id: 'ahorro-3',
          titulo: 'Metas con nombre y fecha',
          minutos: 4,
          explicacion: [
            'Una meta funciona cuando es concreta: qué querés, cuánto cuesta, para cuándo y cuánto vas a apartar por mes. "Quiero ahorrar" no alcanza; "$300.000 para marzo, $50.000 por mes" sí.',
            'Dividir el monto por los meses que faltan te dice cuánto apartar. Si no te alcanza, podés estirar la fecha o achicar la meta.',
            'Metas chicas y cercanas ayudan a agarrar ritmo.'
          ],
          ejemplo: 'Nico quiere una bici de $240.000 en 8 meses. Divide: $30.000 por mes. Ya sabe qué hacer el día de cobro.',
          tuCaso: c => c.metas > 0
            ? `Ya tenés ${c.metas} ${c.metas === 1 ? 'meta' : 'metas'} con ${$(c.ahorradoMetas)} ahorrados en total.`
            : 'Todavía no creaste ninguna meta. Podés empezar con una chica y cercana.',
          practica: 'Creá una meta en Objetivos con nombre, monto y fecha. Después calculá cuánto tenés que apartar por mes.',
          repasa: ['ahorro-2'],
          preguntas: [
            { q: '¿Qué hace que una meta sea concreta?', opciones: ['Tener un nombre, un monto y una fecha', 'Que suene linda', 'Que no tenga fecha'], correcta: 0, porque: 'Con monto y fecha podés calcular cuánto apartar por mes.' },
            { q: 'Si no te alcanza para llegar a la fecha, ¿qué podés hacer?', opciones: ['Abandonar la meta', 'Estirar la fecha o achicar el monto', 'Pedir un préstamo'], correcta: 1, porque: 'Ajustar la meta es mejor que abandonarla.' }
          ]
        }
      ]
    },

    // ------------------------------------------------------------------
    {
      id: 'evitar-deudas',
      icono: '🛡️',
      titulo: 'Cómo evitar deudas',
      descripcion: 'Decidir mejor antes de endeudarte.',
      lecciones: [
        {
          id: 'evitar-1',
          titulo: 'Cuotas: cuándo sí y cuándo no',
          minutos: 4,
          explicacion: [
            'Las cuotas no son plata gratis: comprometen ingresos que todavía no cobraste. Una pauta común es que las cuotas del mes no pasen del 30% de lo que cobrás.',
            '"Sin interés" no siempre significa sin costo: a veces el precio ya viene más alto que el de contado.',
            'Antes de comprar en cuotas, preguntate si lo comprarías si tuvieras que pagarlo hoy completo.'
          ],
          ejemplo: 'Valeria vio un celular "en 12 cuotas sin interés". El precio de contado era bastante menor. Prefirió esperar y juntar para pagarlo de una vez.',
          tuCaso: c => c.ingresosMes > 0
            ? `En los próximos 30 días vencen ${$(c.cuotasMes)} en cuotas: es el ${Math.round(c.cuotasMes * 100 / c.ingresosMes)}% de lo que ingresó este mes.`
            : '',
          practica: 'Sumá todas tus cuotas del mes y fijate qué porcentaje de tus ingresos representan.',
          repasa: [],
          preguntas: [
            { q: 'Una pauta común para las cuotas del mes es que no pasen de:', opciones: ['El 30% de tus ingresos', 'El 100% de tus ingresos', 'El 80% de tus ingresos'], correcta: 0, porque: 'Con más de eso, queda poco margen para vivir y ahorrar.' },
            { q: '"Sin interés" significa siempre que no hay sobrecosto.', opciones: ['Verdadero', 'Falso: el precio a veces ya viene más alto', 'Depende del color'], correcta: 1, porque: 'Conviene comparar con el precio de contado.' }
          ]
        },
        {
          id: 'evitar-2',
          titulo: 'El costo real de financiar',
          minutos: 5,
          explicacion: [
            'Financiar es pagar más tarde, y casi siempre eso tiene un costo. El número que importa es el costo financiero total: incluye interés, comisiones y cargos.',
            'Para comparar dos opciones mirá el total que vas a terminar pagando, no solo la cuota.',
            'Un pago mínimo de tarjeta alivia hoy, pero la deuda que queda sigue generando costo.'
          ],
          ejemplo: 'Dos opciones para un mismo producto: $100.000 de contado, o 6 cuotas de $20.000. En cuotas terminás pagando $120.000. Esos $20.000 de diferencia son el costo de financiar.',
          tuCaso: c => c.deudaTotal > 0 ? `Hoy tu deuda total es ${$(c.deudaTotal)}. Cada peso que cobra interés es plata que no va a tus metas.` : '',
          practica: 'La próxima vez que veas una compra en cuotas, calculá: cantidad de cuotas × valor de la cuota, y compará con el precio de contado.',
          repasa: ['evitar-1'],
          preguntas: [
            { q: 'Para comparar dos formas de pago, ¿qué conviene mirar?', opciones: ['Solo el valor de la cuota', 'El total que vas a terminar pagando', 'El nombre del comercio'], correcta: 1, porque: 'La cuota sola engaña: lo que cuenta es el total.' },
            { q: 'Pagar solo el mínimo de la tarjeta...', opciones: ['Cancela la deuda', 'Alivia hoy pero la deuda restante sigue costando', 'Baja el interés a cero'], correcta: 1, porque: 'El saldo que queda sigue generando costo.' }
          ]
        },
        {
          id: 'evitar-3',
          titulo: 'Imprevistos sin endeudarte',
          minutos: 4,
          explicacion: [
            'Gran parte de las deudas nacen de imprevistos. Para no depender de una cuota cuando algo sale mal, preparate: un fondo de emergencia y, si te sirve, sobres para gastos que sabés que llegan (patente, regalos, cumpleaños).',
            'Mirar el calendario del año ayuda: hay gastos que no son sorpresa, solo no están en el mes de hoy.',
            'Aunque el fondo sea chico, ya cambia la situación.'
          ],
          ejemplo: 'Gaby anotó que en diciembre vienen regalos y la patente. Desde agosto aparta una parte chica por mes y llegó sin sacar ninguna cuota.',
          tuCaso: c => c.reservado > 0 ? `Ya tenés ${$(c.reservado)} reservados entre sobres y metas: es un buen comienzo.` : 'Hoy no tenés dinero reservado. Un primer sobre, aunque sea chico, ya ayuda.',
          practica: 'Pensá en dos gastos que sabés que van a llegar en los próximos meses y creá un sobre para cada uno.',
          repasa: ['ahorro-1', 'evitar-2'],
          preguntas: [
            { q: '¿Cómo evitás financiar un imprevisto?', opciones: ['Con un fondo de emergencia', 'Pidiendo siempre cuotas', 'Ignorándolo'], correcta: 0, porque: 'El fondo te permite pagar en el momento.' },
            { q: 'Los gastos que sabés que van a llegar (patente, regalos)...', opciones: ['Son una sorpresa', 'Se pueden preparar con tiempo en un sobre', 'No se pueden prever'], correcta: 1, porque: 'Anticiparlos evita que se conviertan en deuda.' }
          ]
        }
      ]
    },

    // ------------------------------------------------------------------
    {
      id: 'rinde',
      icono: '📈',
      titulo: 'Entender cómo rinde mi plata',
      descripcion: 'Inflación, plata quieta y cómo comparar opciones.',
      lecciones: [
        {
          id: 'rinde-1',
          titulo: 'Inflación: por qué la plata rinde menos',
          minutos: 4,
          explicacion: [
            'La inflación es la suba general de precios. Con el mismo dinero, con el tiempo, comprás menos cosas.',
            'Por eso la plata guardada sin hacer nada pierde poder de compra si los precios suben.',
            'Esto no significa gastar todo ya: significa entender que guardar tiene que ir acompañado de pensar dónde y para qué.'
          ],
          ejemplo: 'Con $10.000 hoy comprás una cierta cantidad de comida. Si pasan meses y los precios subieron, esos mismos $10.000 alcanzan para menos.',
          tuCaso: c => c.disponible > 0 ? `Hoy tenés ${$(c.disponible)} disponibles. Pensá cuánto vas a necesitar en los próximos 30 días y cuánto quedaría quieto.` : '',
          practica: 'Anotá tres cosas que compraste hace seis meses y fijate cuánto cuestan hoy.',
          repasa: [],
          preguntas: [
            { q: '¿Qué es la inflación?', opciones: ['La suba general de precios', 'Una tasa de interés fija', 'Un tipo de impuesto'], correcta: 0, porque: 'Mide cuánto suben los precios en general.' },
            { q: 'Con inflación, el dinero guardado sin rendimiento...', opciones: ['Compra cada vez más', 'Compra cada vez menos', 'Mantiene siempre el mismo poder'], correcta: 1, porque: 'Si los precios suben y el dinero no, alcanza para menos.' }
          ]
        },
        {
          id: 'rinde-2',
          titulo: 'Plata quieta y plata que trabaja',
          minutos: 5,
          explicacion: [
            'Conviene separar tu dinero en tres grupos: la que vas a usar pronto (gastos del mes), el fondo de emergencia, y la que no vas a necesitar por meses.',
            'La primera y la segunda tienen que estar disponibles y seguras. Es la tercera la que más conviene proteger del paso del tiempo.',
            'Hay distintas formas de cuidar el poder de compra. Sus condiciones cambian seguido, así que mirá las vigentes en tu banco o en fuentes oficiales y, ante decisiones grandes, consultá con un asesor matriculado.'
          ],
          ejemplo: 'Dani separó su plata en tres grupos. Descubrió que casi todo estaba en el grupo "para usar pronto" y recién ahí empezó a pensar qué parte podía quedar para el largo plazo.',
          tuCaso: c => `Si miramos tus ${$(c.disponible)} disponibles, preguntate qué parte es para este mes, cuál es colchón y cuál no vas a tocar.`,
          practica: 'Separá mentalmente tu dinero en esos tres grupos y escribí un monto aproximado para cada uno.',
          repasa: ['rinde-1', 'ahorro-1'],
          preguntas: [
            { q: '¿Cuál es el orden sano antes de pensar en inversiones?', opciones: ['Primero inversiones, después el colchón', 'Colchón, deudas caras y recién después inversiones', 'No importa el orden'], correcta: 1, porque: 'Primero la seguridad; las inversiones vienen después.' },
            { q: 'Ante una decisión grande de inversión, conviene...', opciones: ['Confiar en promesas de ganancias fáciles', 'Informarte en fuentes oficiales y consultar a un asesor matriculado', 'Decidir rápido'], correcta: 1, porque: 'Desconfiá de lo que promete ganar mucho sin riesgo.' }
          ]
        },
        {
          id: 'rinde-3',
          titulo: 'Cómo comparar opciones',
          minutos: 5,
          explicacion: [
            'Para comparar dónde dejar tu plata, mirá cuatro cosas: cuánto rinde, cuánto riesgo tiene, en cuánto tiempo podés sacarla y qué costos tiene.',
            'Si algo promete mucha ganancia y casi nada de riesgo, desconfiá: casi siempre alguna de esas dos cosas no es verdad.',
            'No hace falta entender todo de golpe. Empezá por preguntar y compará siempre con la misma vara.'
          ],
          ejemplo: 'Dos opciones: una rinde un poco más pero la plata queda bloqueada seis meses; la otra rinde menos pero podés sacarla cuando quieras. Para un fondo de emergencia, la segunda suele ser más sensata.',
          tuCaso: () => '',
          practica: 'Pensá para qué sería esa plata y escribí: ¿cuánto tiempo no la voy a necesitar? Eso orienta qué opciones tienen sentido.',
          repasa: ['rinde-2'],
          preguntas: [
            { q: '¿Qué conviene mirar al comparar opciones?', opciones: ['Solo el rendimiento', 'Rendimiento, riesgo, plazo y costos', 'Solo si es conocida'], correcta: 1, porque: 'Sin mirar el conjunto es fácil elegir mal.' },
            { q: 'Si algo promete mucha ganancia sin riesgo...', opciones: ['Conviene entrar rápido', 'Conviene desconfiar', 'Es siempre seguro'], correcta: 1, porque: 'Rendimiento alto casi siempre va acompañado de riesgo.' }
          ]
        }
      ]
    },

    // ------------------------------------------------------------------
    {
      id: 'habitos-ahorro',
      icono: '🌱',
      titulo: 'Crear hábitos para ahorrar',
      descripcion: 'Pequeñas rutinas que hacen la diferencia.',
      lecciones: [
        {
          id: 'hab-a-1',
          titulo: 'Registrá todos los días',
          minutos: 3,
          explicacion: [
            'Cargar un gasto toma diez segundos. Juntar una semana de recuerdos, mucho más y con errores.',
            'Elegí un momento fijo: al terminar de cenar, o apenas pagás. Atá el hábito a algo que ya hacés.',
            'No tiene que ser perfecto: si un día te olvidás, retomá al siguiente.'
          ],
          ejemplo: 'Marcos carga sus gastos mientras espera el colectivo. Le lleva un minuto y a fin de mes sabe exactamente adónde fue su plata.',
          tuCaso: c => c.gastosMes > 0 ? `Este mes ya registraste gastos por ${$(c.gastosMes)}. Si cargás todos los días, ese número es cada vez más fiel.` : '',
          practica: 'Elegí el momento del día en que vas a registrar tus gastos y probalo durante una semana.',
          repasa: ['admin-1'],
          preguntas: [
            { q: '¿Cuándo conviene registrar un gasto?', opciones: ['Una vez por mes', 'Apenas lo hacés o al terminar el día', 'Nunca'], correcta: 1, porque: 'Cuanto más fresco, más fácil y más preciso.' },
            { q: 'Si un día te olvidás de registrar...', opciones: ['Abandonás el hábito', 'Retomás al día siguiente', 'Esperás a fin de mes'], correcta: 1, porque: 'Los hábitos se construyen con constancia, no con perfección.' }
          ]
        },
        {
          id: 'hab-a-2',
          titulo: 'La pausa de 24 horas',
          minutos: 3,
          explicacion: [
            'Para compras que no son esenciales, esperá un día antes de decidir. Muchas ganas que parecían urgentes se van solas.',
            'Si al día siguiente lo seguís queriendo y entra en tu presupuesto, comprá tranquilo.',
            'Anotá lo que querés comprar en una lista: te ayuda a decidir con la cabeza fría.'
          ],
          ejemplo: 'Lara quería unas zapatillas. Esperó un día, lo pensó mejor y se dio cuenta de que ya tenía algo parecido. Se ahorró el gasto.',
          tuCaso: c => c.limiteDiario > 0 ? `Un gasto no esencial de más de ${$(c.limiteDiario)} se pasaría de tu límite diario. Buen momento para la pausa.` : '',
          practica: 'Esta semana, ante la próxima compra no esencial, aplicá la pausa de 24 horas y observá qué pasa.',
          repasa: ['evitar-1'],
          preguntas: [
            { q: '¿Para qué compras sirve la pausa de 24 horas?', opciones: ['Para las esenciales', 'Para las que no son esenciales', 'Para todas, siempre'], correcta: 1, porque: 'Lo esencial no se posterga; lo demás puede esperar un día.' },
            { q: 'Si al día siguiente lo seguís queriendo...', opciones: ['Lo comprás si entra en tu presupuesto', 'Lo comprás sin mirar nada', 'Nunca lo comprás'], correcta: 0, porque: 'La pausa ayuda a decidir, no a prohibirte todo.' }
          ]
        },
        {
          id: 'hab-a-3',
          titulo: 'Ahorro automático el día de cobro',
          minutos: 4,
          explicacion: [
            'El mejor momento para ahorrar es el día que cobrás: hay plata y todavía no se gastó.',
            'Decidí antes de cobrar cuánto apartás y en qué sobre o meta. Que sea lo primero que hacés, no lo último.',
            'Con el tiempo, la decisión ya está tomada y no depende de la fuerza de voluntad.'
          ],
          ejemplo: 'Juli cobra y lo primero que hace es mandar el 10% a su meta. El resto lo reparte. En seis meses juntó lo que antes nunca lograba.',
          tuCaso: c => c.diasHastaCobro > 0 ? `Faltan ${c.diasHastaCobro} días para tu próximo cobro. Decidí desde ya cuánto vas a apartar ese mismo día.` : '',
          practica: 'Anotá cuánto vas a apartar el próximo día de cobro y a qué meta o sobre lo vas a mandar.',
          repasa: ['ahorro-2', 'hab-a-1'],
          preguntas: [
            { q: '¿Cuándo es el mejor momento para ahorrar?', opciones: ['A fin de mes con lo que sobre', 'El día que cobrás', 'Cuando te sobra tiempo'], correcta: 1, porque: 'Hay plata y todavía no se gastó.' },
            { q: 'Decidir de antemano cuánto apartar ayuda porque...', opciones: ['No depende de la fuerza de voluntad del momento', 'Te obliga a gastar más', 'No sirve'], correcta: 0, porque: 'Una decisión tomada antes es más fácil de cumplir.' }
          ]
        }
      ]
    },

    // ------------------------------------------------------------------
    {
      id: 'habitos-deudas',
      icono: '🔓',
      titulo: 'Crear hábitos para salir de deudas',
      descripcion: 'Rutinas que sostienen tu plan de pago.',
      lecciones: [
        {
          id: 'hab-d-1',
          titulo: 'Revisión semanal de 10 minutos',
          minutos: 3,
          explicacion: [
            'Una vez por semana, por ejemplo el domingo, dedicá diez minutos a mirar tus deudas: qué vence esta semana, qué pagaste y cuánto queda.',
            'Ese rato evita olvidos y te mantiene en control.',
            'Es más fácil sostener un hábito corto y regular que una revisión larga que nunca llega.'
          ],
          ejemplo: 'Sergio revisa sus cuotas los domingos con un mate. Nunca más se le pasó un vencimiento.',
          tuCaso: c => c.pagosProximos > 0 ? `Hoy tenés ${$(c.pagosProximos)} en pagos próximos. Mirarlos una vez por semana evita sorpresas.` : '',
          practica: 'Elegí un día y hora fijos para tu revisión semanal y poné un recordatorio en tu celular.',
          repasa: ['deudas-1'],
          preguntas: [
            { q: '¿Cada cuánto conviene revisar tus deudas?', opciones: ['Una vez por semana, unos minutos', 'Una vez por año', 'Nunca'], correcta: 0, porque: 'Una revisión corta y regular evita olvidos.' },
            { q: '¿Qué mirás en la revisión?', opciones: ['Qué vence, qué pagaste y cuánto queda', 'Solo el total de la deuda', 'Nada en particular'], correcta: 0, porque: 'Esos tres datos te dan el panorama.' }
          ]
        },
        {
          id: 'hab-d-2',
          titulo: 'Pagá siempre en fecha',
          minutos: 3,
          explicacion: [
            'Pagar en fecha evita recargos y mantiene sano tu historial. Es el hábito que más protege tu plan.',
            'Anotá los vencimientos y poné recordatorios uno o dos días antes, no el mismo día.',
            'Si sabés que un mes no vas a llegar, avisá o buscá reorganizar con tiempo: es mejor que dejarlo vencer.'
          ],
          ejemplo: 'Ceci puso alarmas dos días antes de cada vencimiento. En un año no pagó ni un recargo.',
          tuCaso: c => c.proximoVence ? `Tu próximo vencimiento es el ${c.proximoVence}. Una alarma dos días antes te cubre.` : '',
          practica: 'Poné un recordatorio en tu celular para tu próximo vencimiento, con dos días de anticipación.',
          repasa: ['hab-d-1'],
          preguntas: [
            { q: '¿Cuándo conviene poner el recordatorio de un vencimiento?', opciones: ['Uno o dos días antes', 'El mismo día a la noche', 'Una semana después'], correcta: 0, porque: 'Con margen tenés tiempo de resolver cualquier problema.' },
            { q: 'Si sabés que un mes no vas a llegar a pagar...', opciones: ['Lo ignorás', 'Buscás reorganizar con tiempo', 'Esperás que se pase'], correcta: 1, porque: 'Anticiparte es mejor que dejarlo vencer.' }
          ]
        },
        {
          id: 'hab-d-3',
          titulo: 'Celebrá cada cuota cumplida',
          minutos: 3,
          explicacion: [
            'Salir de deudas es una carrera larga. Reconocer cada cuota pagada te ayuda a no abandonar.',
            'Marcá el progreso: cuántas cuotas pagaste y cuánto bajó el total.',
            'Celebrar no es gastar: puede ser tachar la cuota, mirar cuánto bajó la deuda o contárselo a alguien de confianza.'
          ],
          ejemplo: 'Tomás pega un papelito con las cuotas en la heladera y tacha una por una. Ver el papel lleno de tachones lo motiva a seguir.',
          tuCaso: c => c.cuotasPagadas > 0 ? `Ya pagaste ${c.cuotasPagadas} ${c.cuotasPagadas === 1 ? 'cuota' : 'cuotas'} registradas en la app. ¡Eso es avance real!` : '',
          practica: 'Elegí una forma de celebrar sin gastar para tu próxima cuota pagada.',
          repasa: ['deudas-3', 'hab-d-2'],
          preguntas: [
            { q: '¿Para qué sirve reconocer cada cuota pagada?', opciones: ['Para mantener la motivación', 'Para gastar más', 'No sirve'], correcta: 0, porque: 'Ver el avance ayuda a sostener el esfuerzo.' },
            { q: 'Celebrar un logro financiero puede ser...', opciones: ['Hacer una compra grande en cuotas', 'Tachar la cuota y mirar cuánto bajó la deuda', 'Ignorarlo'], correcta: 1, porque: 'Se puede celebrar sin gastar.' }
          ]
        }
      ]
    },

    // ------------------------------------------------------------------
    // NUEVOS TEMAS
    // ------------------------------------------------------------------
    {
      id: 'veraz-mora',
      icono: '🧾',
      titulo: 'Veraz y deudas en mora',
      descripcion: 'Entendé tu historial, cuánto dura y cómo negociar sin caer en trampas.',
      lecciones: [
        {
          id: 'mora-1',
          titulo: 'Veraz y Central de Deudores: qué son',
          minutos: 5,
          explicacion: [
            'Veraz es una empresa privada que junta información de tu comportamiento de pago. La Central de Deudores del BCRA es un registro público de lo que debés a bancos y financieras. No son lo mismo, pero se complementan.',
            'En la Central de Deudores, cada deuda tiene una situación del 1 al 5. La 1 es "normal" (pagás al día). Las situaciones 2 a 5 indican atrasos cada vez más graves. Cuanto más alta, más te cierra puertas para pedir crédito.',
            'Consultar tu propio historial es gratis. Hacelo en el sitio oficial del BCRA y en el de Veraz, para saber qué figura realmente a tu nombre.'
          ],
          ejemplo: 'Martín quería sacar un préstamo y se lo rechazaron. Consultó el BCRA y vio una deuda vieja en situación 3 que ya había olvidado. Recién entonces pudo ocuparse de ella.',
          tuCaso: c => c.vencidas > 0
            ? `Tenés ${c.vencidas} ${c.vencidas === 1 ? 'pago vencido' : 'pagos vencidos'} en la app. Consultá tu historial para ver si alguna de esas deudas ya aparece registrada.`
            : 'No tenés pagos vencidos en la app. Igual conviene revisar tu historial una vez al año.',
          practica: 'Consultá tu situación en el sitio oficial del BCRA (Central de Deudores) y anotá qué figura.',
          repasa: [],
          preguntas: [
            { q: '¿Cuánto cuesta consultar tu propia situación en la Central de Deudores?', opciones: ['Es gratis', 'Un monto fijo mensual', 'Hay que pagar un gestor'], correcta: 0, porque: 'Consultar tus propios datos no tiene costo. Desconfiá de quien te lo cobre.' },
            { q: 'En la Central de Deudores, la situación 1 significa...', opciones: ['Deuda en juicio', 'Cumplimiento normal', 'Atraso grave'], correcta: 1, porque: 'La situación 1 es la de quien paga al día.' }
          ]
        },
        {
          id: 'mora-2',
          titulo: 'Cuánto tiempo figurás y cómo se actualiza',
          minutos: 5,
          explicacion: [
            'Una deuda no figura para siempre. La ley de protección de datos personales (25.326) fija que los datos de deudas se pueden conservar por un máximo de cinco años, y si cancelás la deuda, solo dos años más desde que la pagás, siempre dentro de ese tope.',
            'Pagar una deuda no te borra al instante: los sistemas tardan en actualizarse, a veces entre 30 y 60 días. Guardá siempre el comprobante de pago.',
            'Si pasado ese tiempo seguís figurando, o figura algo que ya pagaste, podés pedir la rectificación por escrito a quien informó la deuda. Para casos puntuales conviene consultar a un abogado o a la Defensoría del Consumidor.'
          ],
          ejemplo: 'Ana pagó una deuda en marzo. En mayo seguía figurando. Mandó el comprobante al acreedor pidiendo la actualización y en pocas semanas se corrigió.',
          tuCaso: c => '',
          practica: 'Armá una carpeta (digital o en papel) para guardar comprobantes de pago y acuerdos.',
          repasa: ['mora-1'],
          preguntas: [
            { q: 'Pagaste una deuda vieja. ¿Qué conviene guardar sí o sí?', opciones: ['Nada, ya está', 'El comprobante de pago', 'Solo el recibo del banco del mes siguiente'], correcta: 1, porque: 'Es tu prueba si el registro tarda en actualizarse o queda mal.' },
            { q: 'Si ya pagaste y seguís figurando pasado un tiempo, podés...', opciones: ['Esperar sin hacer nada', 'Pedir la rectificación por escrito', 'Pagar de nuevo'], correcta: 1, porque: 'Tenés derecho a pedir que se corrijan datos desactualizados.' }
          ]
        },
        {
          id: 'mora-3',
          titulo: 'Cómo negociar una deuda atrasada',
          minutos: 6,
          explicacion: [
            'Antes de negociar, prioridad uno: seguí pagando en fecha tus cuotas vigentes. No abras un problema nuevo para tapar uno viejo.',
            'Pedí por escrito el estado de la deuda y proponé una quita o un plan de pagos que puedas sostener de verdad. Es mejor ofrecer menos pero cumplir.',
            'Cerrá todo por escrito: monto acordado, fechas y el compromiso de entregarte el libre deuda al terminar. Guardá cada comprobante y, pasado un tiempo, verificá que tu historial se haya actualizado.',
            'Desconfiá de gestores que piden un pago adelantado por "limpiar el Veraz": nadie puede borrar una deuda real a cambio de plata antes de tiempo.'
          ],
          ejemplo: 'Pablo debía una tarjeta vieja. Ofreció pagar en tres cuotas que podía afrontar. Lo aceptaron por escrito, pagó cada una con comprobante y al final recibió el libre deuda.',
          tuCaso: c => c.disponible > 0
            ? `Hoy tenés disponible ${$(c.disponible)}. Antes de comprometerte a un plan, fijate que la cuota que ofrezcas entre cómoda en lo que te queda cada mes.`
            : '',
          practica: 'Escribí cuánto podés ofrecer por mes sin descuidar tus cuotas vigentes.',
          repasa: ['mora-2', 'deudas-1'],
          preguntas: [
            { q: '¿Qué conviene hacer primero al encarar una deuda en mora?', opciones: ['Dejar de pagar las vigentes', 'Mantener al día las cuotas vigentes', 'Pagar a un gestor por adelantado'], correcta: 1, porque: 'Hay que proteger lo que ya estás pagando bien.' },
            { q: 'Al cerrar un acuerdo, ¿qué es clave?', opciones: ['Que sea verbal', 'Que quede por escrito, con comprobantes y libre deuda', 'No contárselo a nadie'], correcta: 1, porque: 'El papel te respalda si después hay reclamos.' },
            { q: 'Alguien te pide plata adelantada para "limpiarte el Veraz". Es...', opciones: ['Una señal de alerta', 'El camino normal', 'Obligatorio'], correcta: 0, porque: 'Es una estafa frecuente.' }
          ]
        }
      ]
    },

    {
      id: 'tarjetas-cuotas',
      icono: '💳',
      titulo: 'Tarjetas y cuotas',
      descripcion: 'Usá la tarjeta a tu favor: cierre, vencimiento y la trampa del pago mínimo.',
      lecciones: [
        {
          id: 'tarj-1',
          titulo: 'Cierre y vencimiento del resumen',
          minutos: 4,
          explicacion: [
            'El cierre es el día en que se corta el resumen: lo que compraste hasta ahí entra en ese resumen. El vencimiento es el día límite para pagarlo, unos días después.',
            'Comprar justo después del cierre te da más tiempo para pagar, porque el gasto entra en el resumen siguiente.',
            'Pagar tarde, aunque sea un día, suele generar intereses y punitorios. Anotá ambas fechas en un lugar visible.'
          ],
          ejemplo: 'Si tu tarjeta cierra el 20 y vence el 3, una compra del 21 se paga recién el 3 del mes siguiente. Una del 19 se paga el 3 de este mes.',
          tuCaso: c => c.cuotasMes > 0 ? `Este mes tenés ${$(c.cuotasMes)} en cuotas. Tenelas presentes antes de sumar nuevas compras.` : '',
          practica: 'Buscá en tu resumen la fecha de cierre y la de vencimiento y agendalas.',
          repasa: [],
          preguntas: [
            { q: '¿Qué es el cierre del resumen?', opciones: ['El día que se vence el pago', 'El día que se corta el período de compras del resumen', 'El día que cancelás la tarjeta'], correcta: 1, porque: 'Lo comprado hasta ese día entra en ese resumen.' },
            { q: 'Una compra hecha justo después del cierre se paga...', opciones: ['En el resumen siguiente', 'Inmediatamente', 'Nunca'], correcta: 0, porque: 'Entra en el período siguiente y te da más margen.' }
          ]
        },
        {
          id: 'tarj-2',
          titulo: 'La trampa del pago mínimo',
          minutos: 5,
          explicacion: [
            'Pagar solo el mínimo evita la mora, pero el resto de la deuda queda financiada con intereses que suelen ser altos.',
            'Así la deuda baja muy despacio: gran parte de lo que pagás se va en intereses. Y mientras tanto seguís sumando compras nuevas.',
            'Siempre que puedas, pagá el total. Si no podés, pagá lo más que puedas por encima del mínimo y frená las compras con tarjeta hasta normalizar.'
          ],
          ejemplo: 'Rocío paga siempre el mínimo y ve que el saldo casi no baja. Cuando empezó a pagar el doble del mínimo, el saldo por fin empezó a caer.',
          tuCaso: c => '',
          practica: 'En tu próximo resumen, anotá cuánto es el mínimo y cuánto podrías pagar de más.',
          repasa: ['tarj-1'],
          preguntas: [
            { q: 'Pagar solo el mínimo de la tarjeta...', opciones: ['Cancela la deuda', 'Deja el resto financiado con intereses', 'No tiene ningún costo'], correcta: 1, porque: 'El saldo restante genera intereses.' },
            { q: 'Si no podés pagar el total, lo mejor es...', opciones: ['Pagar lo más posible sobre el mínimo y frenar compras', 'Seguir comprando igual', 'Ignorar el resumen'], correcta: 0, porque: 'Reducís intereses y evitás que la deuda crezca.' }
          ]
        },
        {
          id: 'tarj-3',
          titulo: 'Cuotas sin interés: ¿conviene?',
          minutos: 5,
          explicacion: [
            '"Sin interés" no siempre significa "más barato". A veces el precio en cuotas es mayor que el de contado, y el interés viene escondido ahí.',
            'Comparalo: si el contado es menor, la diferencia es lo que realmente pagás por financiar.',
            'Cada cuota nueva es un compromiso fijo que se suma a tu mes. Antes de comprar, mirá cuánto de tus ingresos ya está comprometido en cuotas.'
          ],
          ejemplo: 'Un producto sale $100.000 de contado o 6 cuotas de $20.000. Son $120.000 en total: $20.000 de más por financiar.',
          tuCaso: c => c.ingresosMes > 0 && c.cuotasMes > 0
            ? `Tus cuotas del mes (${$(c.cuotasMes)}) son aproximadamente el ${Math.round(c.cuotasMes / c.ingresosMes * 100)}% de tus ingresos del mes.`
            : '',
          practica: 'Antes de tu próxima compra en cuotas, preguntá el precio de contado y compará.',
          repasa: ['tarj-2'],
          preguntas: [
            { q: 'Una compra cuesta más en cuotas que de contado. Entonces...', opciones: ['El interés está escondido en la diferencia', 'Es lo mismo', 'Es más barata'], correcta: 0, porque: 'La diferencia es el costo de financiar.' },
            { q: 'Antes de sumar una cuota nueva conviene mirar...', opciones: ['Cuánto de tu ingreso ya está comprometido', 'El color del producto', 'Nada'], correcta: 0, porque: 'Las cuotas son compromisos fijos.' }
          ]
        }
      ]
    },

    {
      id: 'ahorro-inflacion',
      icono: '📈',
      titulo: 'Ahorrar con inflación',
      descripcion: 'Pesos o dólares, billeteras y plazo fijo: cómo pensar tu ahorro sin caer en estafas.',
      lecciones: [
        {
          id: 'inf-1',
          titulo: 'Qué le hace la inflación a tu plata',
          minutos: 4,
          explicacion: [
            'Con inflación, los mismos pesos compran cada vez menos. Plata quieta en el colchón pierde poder de compra con el tiempo.',
            'Por eso, cuando ahorrás, la pregunta útil es: ¿mi plata rinde al menos lo que suben los precios?',
            'Eso no significa arriesgar: significa elegir con información y según para qué es el dinero.'
          ],
          ejemplo: 'Si guardás $100.000 sin rendimiento y los precios suben, dentro de un año con esa plata comprás menos que hoy.',
          tuCaso: c => c.ahorradoMetas > 0 ? `Tenés ${$(c.ahorradoMetas)} ahorrados en tus objetivos. Pensá en qué plazo los vas a usar.` : '',
          practica: 'Anotá para qué es cada ahorro tuyo y cuándo lo vas a necesitar.',
          repasa: [],
          preguntas: [
            { q: 'Con inflación, la plata sin rendimiento...', opciones: ['Gana valor', 'Pierde poder de compra', 'Queda igual'], correcta: 1, porque: 'Los precios suben y alcanza para menos.' },
            { q: 'La pregunta clave al ahorrar es...', opciones: ['¿Rinde al menos lo que sube la inflación?', '¿Qué hace mi vecino?', '¿Es lo más famoso?'], correcta: 0, porque: 'Conviene comparar el rendimiento con la inflación.' }
          ]
        },
        {
          id: 'inf-2',
          titulo: 'Pesos o dólares según tu objetivo',
          minutos: 5,
          explicacion: [
            'No hay una única respuesta. Depende del objetivo y del plazo. Si el gasto futuro es en pesos y cercano, ahorrar en pesos con rendimiento puede alcanzar.',
            'Si es a largo plazo o está atado al dólar (por ejemplo un viaje afuera), puede tener sentido dolarizar una parte.',
            'Repartir en lugar de apostar todo a una sola moneda reduce el riesgo. Antes de elegir un instrumento (billetera virtual, plazo fijo, fondo común de inversión), verificá que esté regulado por el BCRA o la CNV.'
          ],
          ejemplo: 'Valeria separa el ahorro de la vacuna del auto (pesos, corto plazo) del ahorro de un viaje afuera dentro de dos años (parte en dólares).',
          tuCaso: c => '',
          practica: 'Para cada objetivo, escribí el plazo y en qué moneda lo vas a gastar.',
          repasa: ['inf-1'],
          preguntas: [
            { q: '¿De qué depende elegir pesos o dólares?', opciones: ['Del objetivo y el plazo', 'De la moda', 'De un amigo'], correcta: 0, porque: 'Cada meta tiene su moneda y su plazo.' },
            { q: 'Antes de usar un instrumento de ahorro conviene...', opciones: ['Verificar que esté regulado (BCRA o CNV)', 'Mandar plata sin preguntar', 'Elegir el que promete más'], correcta: 0, porque: 'La regulación reduce el riesgo de estafas.' }
          ]
        },
        {
          id: 'inf-3',
          titulo: 'Cómo detectar promesas de estafa',
          minutos: 4,
          explicacion: [
            'Desconfiá de las ganancias "garantizadas" y muy altas, de quienes te apuran a decidir y de los que piden plata por transferencia a personas sin registro.',
            'Una inversión seria te explica el riesgo, no solo la ganancia. Si no entendés cómo gana, no pongas plata.',
            'Ante la duda, buscá la entidad en los registros oficiales (BCRA, CNV) antes de transferir.'
          ],
          ejemplo: 'Les prometieron a Julián el 30% mensual "sin riesgo". Averiguó que la empresa no estaba registrada y no puso un peso.',
          tuCaso: c => '',
          practica: 'Armá tu regla: no invertir en nada que no puedas explicar con tus palabras.',
          repasa: ['inf-2'],
          preguntas: [
            { q: 'Te prometen ganancias altas y garantizadas. Es...', opciones: ['Una señal de alerta', 'Una oportunidad única', 'Algo seguro'], correcta: 0, porque: 'Ninguna inversión seria garantiza grandes ganancias sin riesgo.' },
            { q: 'Antes de transferir plata a una entidad conviene...', opciones: ['Verificar que esté registrada oficialmente', 'Confiar en el logo', 'Apurarse'], correcta: 0, porque: 'Los registros oficiales permiten comprobarlo.' }
          ]
        }
      ]
    },

    {
      id: 'necesidades-deseos',
      icono: '🏷',
      titulo: 'Necesidades, deseos y gastos hormiga',
      descripcion: 'Ordená tus gastos con una regla simple adaptada a quien tiene deudas.',
      lecciones: [
        {
          id: 'nec-1',
          titulo: 'Necesidades vs. deseos',
          minutos: 4,
          explicacion: [
            'Una necesidad es lo que no podés dejar de pagar sin consecuencias serias: vivienda, comida, servicios, transporte, tus cuotas y deudas.',
            'Un deseo es lo que mejora tu vida pero podés postergar: salidas, ropa extra, suscripciones.',
            'No se trata de eliminar los deseos, sino de ponerles un tope para que no se coman lo que necesitás.'
          ],
          ejemplo: 'Camila decidió que sus salidas tienen un tope mensual. Cuando lo llega, espera al mes siguiente, y sus cuotas siempre quedan cubiertas.',
          tuCaso: c => c.categoriaMayor && c.categoriaMayor.nombre
            ? `Tu categoría con más gasto este mes es ${c.categoriaMayor.nombre} (${$(c.categoriaMayor.importe)}). Preguntate si es una necesidad o un deseo.`
            : '',
          practica: 'Mirá tus últimos gastos y marcá cuáles fueron necesidad y cuáles deseo.',
          repasa: [],
          preguntas: [
            { q: 'Las cuotas de tus deudas son...', opciones: ['Un deseo', 'Una necesidad que hay que cubrir', 'Opcionales'], correcta: 1, porque: 'No pagarlas trae consecuencias serias.' },
            { q: 'Poner un tope a los deseos sirve para...', opciones: ['Proteger lo que necesitás pagar', 'Dejar de vivir', 'Nada'], correcta: 0, porque: 'Evita que los gustos desplacen lo esencial.' }
          ]
        },
        {
          id: 'nec-2',
          titulo: 'La regla 50/30/20, adaptada a deudas',
          minutos: 5,
          explicacion: [
            'La regla clásica reparte tus ingresos así: 50% necesidades, 30% deseos y 20% ahorro o deudas. Es una guía, no una ley.',
            'Si estás saliendo de deudas, conviene ajustarla: achicá los deseos y llevá más a pagar deudas, aunque el ahorro quede mínimo por un tiempo.',
            'Lo importante es que haya un porcentaje definido para cada cosa antes de que arranque el mes.'
          ],
          ejemplo: 'Con deudas, Lucas probó 55% necesidades, 15% deseos y 30% a deudas y un poco de ahorro. En unos meses la presión bajó.',
          tuCaso: c => c.ingresosMes > 0
            ? `Con tus ingresos del mes (${$(c.ingresosMes)}), el 50% serían ${$(c.ingresosMes * 0.5)} para necesidades y el 20% ${$(c.ingresosMes * 0.2)} para ahorro o deudas.`
            : '',
          practica: 'Armá tu propia versión de los porcentajes y probala un mes.',
          repasa: ['nec-1'],
          preguntas: [
            { q: 'La regla 50/30/20 es...', opciones: ['Una guía flexible', 'Una ley obligatoria', 'Solo para ricos'], correcta: 0, porque: 'Se adapta a cada situación.' },
            { q: 'Si tenés deudas, conviene...', opciones: ['Subir los deseos', 'Achicar deseos y destinar más a deudas', 'No tocar nada'], correcta: 1, porque: 'Cada peso extra a deudas acelera la salida.' }
          ]
        },
        {
          id: 'nec-3',
          titulo: 'Los gastos hormiga',
          minutos: 4,
          explicacion: [
            'Son gastos chicos y repetidos (un café, un delivery, una suscripción olvidada) que parecen nada pero suman bastante en el mes.',
            'Para encontrarlos, revisá tus movimientos de las últimas semanas y sumá los gastos pequeños por categoría.',
            'No hace falta eliminarlos todos: elegí uno o dos para recortar y destiná ese dinero a tu objetivo.'
          ],
          ejemplo: 'Nico sumó sus cafés y deliveries del mes y le dio más que una cuota. Recortó la mitad y lo mandó a su deuda.',
          tuCaso: c => '',
          practica: 'Buscá en Movimientos tres gastos chicos que se repitan y sumalos.',
          repasa: ['nec-2'],
          preguntas: [
            { q: '¿Qué es un gasto hormiga?', opciones: ['Un gasto chico y repetido que suma', 'Un gasto enorme', 'Un ingreso'], correcta: 0, porque: 'Por separado parecen poco, pero juntos pesan.' },
            { q: 'Para encontrarlos conviene...', opciones: ['Revisar tus movimientos y sumarlos', 'Adivinar', 'Ignorarlos'], correcta: 0, porque: 'Ver los números los hace visibles.' }
          ]
        }
      ]
    },

    {
      id: 'ingresos-extra',
      icono: '💰',
      titulo: 'Ingresos extra y aguinaldo',
      descripcion: 'Qué hacer con plata inesperada y cómo aumentar tus ingresos de a poco.',
      lecciones: [
        {
          id: 'extra-1',
          titulo: 'Qué hacer con plata inesperada',
          minutos: 4,
          explicacion: [
            'Un ingreso inesperado (bono, regalo, venta) es una oportunidad, pero también una tentación de gastarlo todo.',
            'Una regla simple: decidí el reparto antes de gastar. Por ejemplo, una parte a deudas, una parte a ahorro y una parte chica para disfrutar.',
            'Si tenés deudas, destinar la mayor parte a ellas suele ser lo que más alivio da.'
          ],
          ejemplo: 'Marta recibió un extra. Puso el 60% a su deuda, el 30% a su fondo de emergencia y el 10% a un gusto.',
          tuCaso: c => c.nDeudas > 0 ? `Tenés ${c.nDeudas} ${c.nDeudas === 1 ? 'deuda' : 'deudas'} por ${$(c.deudaTotal)}. Un extra aplicado ahí reduce el total.` : '',
          practica: 'Definí ahora tu reparto de porcentajes para cualquier plata inesperada.',
          repasa: [],
          preguntas: [
            { q: '¿Cuándo conviene decidir qué hacer con un ingreso inesperado?', opciones: ['Antes de gastarlo', 'Después de gastarlo', 'Nunca'], correcta: 0, porque: 'Así no se diluye en gastos impulsivos.' },
            { q: 'Si tenés deudas, un extra suele rendir más...', opciones: ['Aplicado a la deuda', 'Escondido', 'En compras en cuotas'], correcta: 0, porque: 'Baja el total y los intereses.' }
          ]
        },
        {
          id: 'extra-2',
          titulo: 'El aguinaldo: fechas y cómo usarlo',
          minutos: 5,
          explicacion: [
            'El aguinaldo (SAC) se paga en dos cuotas: la primera vence el 30 de junio y la segunda el 18 de diciembre. Existe una tolerancia de hasta cuatro días hábiles.',
            'Corresponde al 50% de la mayor remuneración mensual del semestre, proporcional al tiempo trabajado.',
            'Como llega de golpe, planificalo: una parte para deudas o cuotas, otra para gastos de fin de año y otra para ahorro. Si no lo planificás, desaparece.'
          ],
          ejemplo: 'Federico, antes de cobrar, anotó: 50% deudas, 30% fiestas, 20% ahorro. Cuando llegó, ya sabía qué hacer.',
          tuCaso: c => c.nDeudas > 0 ? `Si destinaras el aguinaldo a tus deudas (${$(c.deudaTotal)} en total), podrías bajar el saldo de una sola vez.` : '',
          practica: 'Anotá la fecha en que esperás cobrar el aguinaldo y cómo lo vas a repartir.',
          repasa: ['extra-1'],
          preguntas: [
            { q: '¿Cuándo vencen las cuotas del aguinaldo?', opciones: ['30 de junio y 18 de diciembre', '1 de enero y 1 de julio', '15 de mayo y 15 de noviembre'], correcta: 0, porque: 'Esas son las fechas legales, con hasta cuatro días hábiles de tolerancia.' },
            { q: 'Para no gastar el aguinaldo sin darte cuenta conviene...', opciones: ['Planificar el reparto antes de cobrarlo', 'Esperar a ver', 'Gastarlo primero'], correcta: 0, porque: 'Con plan, cada parte tiene destino.' }
          ]
        },
        {
          id: 'extra-3',
          titulo: 'Aumentar ingresos de a poco',
          minutos: 4,
          explicacion: [
            'Cuando el presupuesto aprieta, además de recortar gastos se puede sumar ingresos: horas extra, un servicio que sepas hacer, vender cosas que no usás.',
            'Empezá con algo chico y sostenible, sin descuidar tu trabajo principal ni tu descanso.',
            'Ese ingreso extra puede tener un destino puntual y temporal: por ejemplo, cancelar una deuda concreta.'
          ],
          ejemplo: 'Gaby vendió ropa que no usaba y destinó lo obtenido a cancelar la cuota más chica.',
          tuCaso: c => c.balance < 0 ? `Este mes tu balance es de ${$(c.balance)}. Un ingreso extra chico podría ayudarte a equilibrarlo.` : '',
          practica: 'Pensá una cosa que puedas vender o un servicio que puedas ofrecer esta semana.',
          repasa: ['extra-2'],
          preguntas: [
            { q: 'Un ingreso extra conviene que tenga...', opciones: ['Un destino claro', 'Ningún plan', 'Solo gustos'], correcta: 0, porque: 'Con destino, no se diluye.' },
            { q: 'Para empezar a sumar ingresos conviene...', opciones: ['Algo chico y sostenible', 'Dejar tu trabajo', 'Endeudarte para invertir'], correcta: 0, porque: 'Lo pequeño y constante es más seguro.' }
          ]
        }
      ]
    }

  ];

  function validar(tema) {
    return tema && tema.id && tema.titulo && Array.isArray(tema.lecciones) && tema.lecciones.length &&
      tema.lecciones.every(l => l.id && l.titulo && Array.isArray(l.preguntas) && l.preguntas.length);
  }

  window.mftCurriculo = {
    temas: () => TEMAS,
    agregarTema(tema) {
      if (!validar(tema) || TEMAS.some(t => t.id === tema.id)) return false;
      TEMAS.push(tema);
      return true;
    },
    agregarLeccion(idTema, leccion) {
      const t = TEMAS.find(x => x.id === idTema);
      if (!t || !leccion || !leccion.id || !Array.isArray(leccion.preguntas)) return false;
      if (t.lecciones.some(l => l.id === leccion.id)) return false;
      t.lecciones.push(leccion);
      return true;
    }
  };

})();


;
/* === aprender.js === */
// ======================================================================
// MIS FINANZAS TRACKER — aprender.js
// Educación financiera con Salvador: temas, lecciones, preguntas, progreso
// guardado en el dispositivo, desbloqueo de la lección siguiente y
// recomendaciones según tus datos y tus dificultades reales.
// Se carga DESPUÉS de curriculo.js y orden.js.
// ======================================================================

(function () {

  const CLAVE = 'mftAprender_v1';

  // ------------------------------------------------------------------
  // Progreso (se guarda aparte del resto de los datos de la app)
  // ------------------------------------------------------------------

  function leer() {
    try {
      const x = JSON.parse(localStorage.getItem(CLAVE) || '{}');
      return { completadas: x.completadas || {}, intentos: x.intentos || {}, practicas: x.practicas || {} };
    } catch (e) {
      return { completadas: {}, intentos: {}, practicas: {} };
    }
  }

  let estado = leer();

  function guardarEstado() {
    try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch (e) { /* sin almacenamiento */ }
  }

  const temas = () => window.mftCurriculo.temas();
  const completada = id => !!estado.completadas[id];
  const desbloqueada = (tema, i) => i === 0 || completada(tema.lecciones[i - 1].id);

  function progresoTema(tema) {
    const total = tema.lecciones.length;
    const hechas = tema.lecciones.filter(l => completada(l.id)).length;
    return { hechas, total, pct: total ? Math.round(hechas * 100 / total) : 0 };
  }

  function progresoGeneral() {
    const todas = temas().flatMap(t => t.lecciones);
    const hechas = todas.filter(l => completada(l.id)).length;
    return { hechas, total: todas.length, pct: todas.length ? Math.round(hechas * 100 / todas.length) : 0 };
  }

  function buscarLeccion(id) {
    for (const t of temas()) {
      const i = t.lecciones.findIndex(l => l.id === id);
      if (i >= 0) return { tema: t, leccion: t.lecciones[i], indice: i };
    }
    return null;
  }

  // ------------------------------------------------------------------
  // Tus datos reales (para los ejemplos "Tu caso" y las recomendaciones)
  // ------------------------------------------------------------------

  function dmy(iso) {
    const [a, m, d] = String(iso).split('-');
    return `${d}/${m}/${a}`;
  }

  function contextoReal() {
    const a = obtenerAnalisis();
    const hoy = fechaLocal();
    const en30 = (() => { const d = new Date(); d.setDate(d.getDate() + 30); return fechaLocal(d); })();
    const pend = cuotasPendientes();
    const proximos = pend.filter(c => c.vencimiento <= en30);
    const deudas = datos.deudas.map(d => ({ nombre: d.nombre, saldo: saldoDeuda(d) })).filter(d => d.saldo > 0);
    const orden = pend.slice().sort((x, y) => x.vencimiento.localeCompare(y.vencimiento));

    return {
      disponible: Number(datos.disponible) || 0,
      deudaTotal: totalDeudaPendiente(),
      nDeudas: deudas.length,
      deudas,
      vencidas: new Set(pend.filter(c => c.vencimiento < hoy).map(c => c.deudaId)).size,
      pagosProximos: proximos.reduce((s, c) => s + Number(c.importe || 0), 0),
      cuotasMes: proximos.reduce((s, c) => s + Number(c.importe || 0), 0),
      ingresosMes: a.resumen.ingresos,
      gastosMes: a.resumen.gastos,
      balance: a.resumen.balance,
      limiteDiario: a.limite,
      diasHastaCobro: a.dias,
      categoriaMayor: a.categorias[0] ? { nombre: a.categorias[0][0], importe: a.categorias[0][1] } : null,
      metas: datos.metas.length,
      ahorradoMetas: datos.metas.reduce((s, m) => s + (Number(m.ahorrado) || 0), 0),
      reservado: totalReservado(),
      cuotasPagadas: datos.deudas.reduce((s, d) => s + (d.cuotas || []).filter(c => c.pagada).length, 0),
      proximoVence: orden[0] ? dmy(orden[0].vencimiento) : ''
    };
  }

  // ------------------------------------------------------------------
  // Dificultades y recomendación
  // ------------------------------------------------------------------

  function dificultades() {
    return Object.entries(estado.intentos)
      .map(([id, v]) => ({ id, errores: Number(v.errores) || 0, ref: buscarLeccion(id) }))
      .filter(x => x.ref && x.errores >= 2)
      .sort((a, b) => b.errores - a.errores);
  }

  function recomendar() {
    const c = contextoReal();

    // 1) Algo que te costó
    const costo = dificultades().find(d => !completada(d.id));
    if (costo) {
      return {
        tipo: 'repaso', tema: costo.ref.tema, leccion: costo.ref.leccion,
        texto: `Te costó «${costo.ref.leccion.titulo}» (${costo.errores} respuestas incorrectas). Conviene repasarla antes de seguir.`
      };
    }

    // 2) Lo que mejor encaja con tu situación real
    const conDeuda = c.deudaTotal > 0;
    const prioridad = conDeuda
      ? ['salir-deudas', 'habitos-deudas', 'evitar-deudas', 'administrar', 'ahorrar', 'habitos-ahorro', 'rinde']
      : ['administrar', 'ahorrar', 'habitos-ahorro', 'evitar-deudas', 'rinde', 'salir-deudas', 'habitos-deudas'];
    const resto = temas().map(t => t.id).filter(id => !prioridad.includes(id));
    const orden = prioridad.concat(resto);

    for (const id of orden) {
      const tema = temas().find(t => t.id === id);
      if (!tema) continue;
      const i = tema.lecciones.findIndex(l => !completada(l.id));
      if (i < 0 || !desbloqueada(tema, i)) continue;

      let motivo = 'Es el siguiente paso de tu aprendizaje.';
      if (conDeuda && (id === 'salir-deudas' || id === 'habitos-deudas')) {
        motivo = `Tenés ${c.nDeudas} ${c.nDeudas === 1 ? 'deuda' : 'deudas'} por ${formato(Math.round(c.deudaTotal))}${c.vencidas ? ' y alguna vencida' : ''}: esto te ayuda de inmediato.`;
      } else if (!conDeuda && (id === 'administrar' || id === 'ahorrar')) {
        motivo = 'No tenés deudas pendientes: es un buen momento para ordenar y ahorrar.';
      }
      return { tipo: 'siguiente', tema, leccion: tema.lecciones[i], texto: motivo };
    }

    return { tipo: 'completo', texto: '¡Completaste todas las lecciones disponibles! Cuando sumemos nuevos temas, los vas a ver acá.' };
  }

  // Lo que Salvador sabe de tu aprendizaje (se envía a la IA como contexto)
  let abierta = null;

  function contextoIA() {
    return {
      progresoPorTema: temas().map(t => { const p = progresoTema(t); return { tema: t.titulo, completadas: p.hechas, total: p.total }; }),
      leccionesDificiles: dificultades().slice(0, 3).map(d => ({ leccion: d.ref.leccion.titulo, errores: d.errores })),
      leccionAbierta: abierta
        ? { titulo: abierta.leccion.titulo, tema: abierta.tema.titulo, resumen: abierta.leccion.explicacion.join(' ') }
        : null
    };
  }

  // ------------------------------------------------------------------
  // Pantalla
  // ------------------------------------------------------------------

  const e = s => escapar(String(s == null ? '' : s));
  let raiz = null;
  let vista = { nombre: 'inicio' };
  let sesion = {}; // preguntas ya contestadas bien en esta visita

  const barra = pct => `<div class="sv-barra"><i style="width:${pct}%"></i></div>`;

  function arriba() {
    const v = document.querySelector('#mft-ai-overlay .mft-ai-window');
    if (v) v.scrollTop = 0;
  }

  function puente(leccion) {
    const lineas = [];
    (leccion.repasa || []).forEach(id => {
      const ref = buscarLeccion(id);
      if (!ref) return;
      const errores = (estado.intentos[id] && estado.intentos[id].errores) || 0;
      if (completada(id)) {
        lineas.push(errores >= 2
          ? `Repasá rápido «${ref.leccion.titulo}»: ahí tuviste dificultades y esta lección se apoya en eso.`
          : `Esto se apoya en lo que ya viste en «${ref.leccion.titulo}».`);
      } else {
        lineas.push(`Esta lección se apoya en «${ref.leccion.titulo}», que todavía no completaste: te conviene verla primero.`);
      }
    });
    return lineas;
  }

  function dibujarInicio() {
    const g = progresoGeneral();
    const r = recomendar();

    let reco = '';
    if (r.tipo === 'completo') {
      reco = `<div class="sv-card sv-reco"><b>Salvador dice</b><p>${e(r.texto)}</p></div>`;
    } else {
      reco = `<div class="sv-card sv-reco"><b>${r.tipo === 'repaso' ? 'Conviene repasar' : 'Seguí donde lo dejaste'}</b>
        <p><strong>${e(r.leccion.titulo)}</strong> · ${e(r.tema.titulo)}</p>
        <p class="sv-chico">${e(r.texto)}</p>
        <button type="button" class="sv-primario" data-ir="leccion:${e(r.leccion.id)}">${r.tipo === 'repaso' ? 'Repasar' : 'Continuar'}</button></div>`;
    }

    const lista = temas().map(t => {
      const p = progresoTema(t);
      return `<button type="button" class="sv-tema" data-ir="tema:${e(t.id)}">
        <span class="sv-tema-icono">${e(t.icono || '📘')}</span>
        <span class="sv-tema-cuerpo"><b>${e(t.titulo)}</b>
          <small>${p.hechas} de ${p.total} ${p.total === 1 ? 'lección' : 'lecciones'}</small>${barra(p.pct)}</span>
        <span class="sv-pct">${p.pct}%</span></button>`;
    }).join('');

    const lista2 = temas().map(t => {
      const p = progresoTema(t);
      return `<button type="button" class="sv-tema" data-ir="tema:${e(t.id)}">
        <span class="sv-tema-icono">${e(t.icono || '📘')}</span>
        <span class="sv-tema-cuerpo"><b>${e(t.titulo)}</b>
          <small>${p.hechas} de ${p.total}${p.pct === 100 ? ' · completo' : ''}</small>${barra(p.pct)}</span></button>`;
    }).join('');
    const robotA = window.mftRobot ? window.mftRobot('aprender') : '';
    const fraseA = g.pct >= 100 ? '¡Terminaste todo el curso! Podés repasar cuando quieras.' : (g.hechas === 0 ? 'Son lecciones cortas. Empecemos por la primera.' : '¡Vas ' + g.pct + '%! Una lección por día y listo.');

    raiz.innerHTML =
      `<div class="sv-robot-fila">${robotA}<div class="sv-hola-burbuja">${e(fraseA)}</div></div>` +
      reco +
      `<div class="sv-progreso"><div class="sv-fila"><b>Tu progreso</b><span class="sv-pct">${g.hechas} de ${g.total} · ${g.pct}%</span></div>${barra(g.pct)}</div>` +
      '<h3 class="sv-seccion">Temas</h3><div class="sv-temas-grid">' + lista2 + '</div>';
  }

  function dibujarTema(id) {
    const tema = temas().find(t => t.id === id);
    if (!tema) return dibujarInicio();
    const p = progresoTema(tema);

    const filas = tema.lecciones.map((l, i) => {
      const hecha = completada(l.id);
      const libre = desbloqueada(tema, i);
      const marca = hecha ? '✓' : libre ? '▶' : '—';
      const estadoTxt = hecha ? 'Completada' : libre ? `${l.minutos || 4} min` : 'Completá la anterior para desbloquear';
      return `<button type="button" class="sv-leccion ${hecha ? 'hecha' : ''} ${libre ? '' : 'bloqueada'}" ${libre ? `data-ir="leccion:${e(l.id)}"` : 'disabled'}>
        <span class="sv-marca">${marca}</span>
        <span class="sv-tema-cuerpo"><b>${i + 1}. ${e(l.titulo)}</b><small>${e(estadoTxt)}</small></span></button>`;
    }).join('');

    raiz.innerHTML =
      '<button type="button" class="sv-volver" data-ir="inicio">‹ Volver</button>' +
      `<h2 class="sv-titulo">${e(tema.icono || '')} ${e(tema.titulo)}</h2>` +
      `<p class="sv-sub">${e(tema.descripcion || '')}</p>` +
      `<div class="sv-card"><div class="sv-fila"><b>${p.hechas} de ${p.total} lecciones</b><span class="sv-pct">${p.pct}%</span></div>${barra(p.pct)}</div>` +
      filas;
  }

  function dibujarLeccion(id) {
    const ref = buscarLeccion(id);
    if (!ref) return dibujarInicio();
    const { tema, leccion, indice } = ref;
    if (!desbloqueada(tema, indice)) return dibujarTema(tema.id);

    abierta = ref;
    const hecha = completada(id);
    const ses = sesion[id] || (sesion[id] = {});
    const contexto = contextoReal();
    let tuCaso = '';
    try { tuCaso = leccion.tuCaso ? leccion.tuCaso(contexto) : ''; } catch (err) { tuCaso = ''; }
    const lineasPuente = puente(leccion);

    const preguntas = leccion.preguntas.map((q, qi) => {
      const ok = hecha || ses[qi];
      return `<div class="sv-pregunta" data-q="${qi}">
        <p><b>${qi + 1}. ${e(q.q)}</b></p>
        ${q.opciones.map((o, oi) => `<button type="button" class="sv-opcion ${ok && oi === q.correcta ? 'ok' : ''}" data-resp="${qi}:${oi}">${e(o)}</button>`).join('')}
        <p class="sv-retro" ${ok ? '' : 'hidden'}>${ok ? e(q.porque) : ''}</p></div>`;
    }).join('');

    const todasOk = hecha || leccion.preguntas.every((_, qi) => ses[qi]);

    raiz.innerHTML =
      `<button type="button" class="sv-volver" data-ir="tema:${e(tema.id)}">‹ ${e(tema.titulo)}</button>` +
      `<h2 class="sv-titulo">${e(leccion.titulo)}</h2>` +
      `<p class="sv-sub">Lección ${indice + 1} de ${tema.lecciones.length} · ${leccion.minutos || 4} min${hecha ? ' · ✓ Completada' : ''}</p>` +
      (lineasPuente.length ? `<div class="sv-card sv-puente">${lineasPuente.map(l => `<p>${e(l)}</p>`).join('')}</div>` : '') +
      `<div class="sv-card">${leccion.explicacion.map(p => `<p>${e(p)}</p>`).join('')}</div>` +
      `<div class="sv-card sv-ejemplo"><b>Un ejemplo de todos los días</b><p>${e(leccion.ejemplo)}</p></div>` +
      (tuCaso ? `<div class="sv-card sv-tucaso"><b>Tu caso</b><p>${e(tuCaso)}</p></div>` : '') +
      `<div class="sv-card"><b>Para practicar</b><p>${e(leccion.practica)}</p>
         <label class="sv-check"><input type="checkbox" data-practica="${e(id)}" ${estado.practicas[id] ? 'checked' : ''}> Ya lo hice</label></div>` +
      `<h3 class="sv-seccion">Comprobá lo aprendido</h3>${preguntas}` +
      `<button type="button" class="sv-primario" data-completar="${e(id)}" ${todasOk && !hecha ? '' : 'disabled'}>${hecha ? 'Lección completada ✓' : 'Completar lección'}</button>` +
      siguienteBoton(ref, hecha) +
      `<button type="button" class="sv-secundario" data-preguntar="${e(id)}">Preguntarle a Salvador sobre esta lección</button>`;
  }

  // Después de completar una lección: seguir con la próxima sin cerrar Salvador
  function siguienteBoton(ref, hecha) {
    if (!hecha) return '';
    const sig = ref.tema.lecciones[ref.indice + 1];
    if (sig) return `<button type="button" class="sv-primario sv-siguiente" data-ir="leccion:${e(sig.id)}">Siguiente lección →</button>`;
    const lista = temas();
    const pos = lista.findIndex(t => t.id === ref.tema.id);
    const prox = lista[pos + 1];
    if (prox && prox.lecciones && prox.lecciones.length) {
      return `<button type="button" class="sv-primario sv-siguiente" data-ir="leccion:${e(prox.lecciones[0].id)}">Siguiente tema: ${e(prox.titulo)} →</button>` +
        `<button type="button" class="sv-secundario" data-ir="inicio">Volver a los cursos</button>`;
    }
    return `<button type="button" class="sv-primario sv-siguiente" data-ir="inicio">Volver a los cursos</button>`;
  }

  function dibujar() {
    if (!raiz) return;
    if (vista.nombre === 'tema') dibujarTema(vista.id);
    else if (vista.nombre === 'leccion') dibujarLeccion(vista.id);
    else dibujarInicio();
  }

  function ir(destino) {
    if (destino === 'inicio') vista = { nombre: 'inicio' };
    else if (destino.startsWith('tema:')) vista = { nombre: 'tema', id: destino.slice(5) };
    else if (destino.startsWith('leccion:')) vista = { nombre: 'leccion', id: destino.slice(8) };
    dibujar();
    arriba();
  }

  // Respuesta a una pregunta del cuestionario
  function responder(id, qi, oi) {
    const ref = buscarLeccion(id);
    if (!ref) return;
    const q = ref.leccion.preguntas[qi];
    const ses = sesion[id] || (sesion[id] = {});
    const bloque = raiz.querySelector(`.sv-pregunta[data-q="${qi}"]`);
    if (!bloque || ses[qi] || completada(id)) return;

    const botones = bloque.querySelectorAll('.sv-opcion');
    const retro = bloque.querySelector('.sv-retro');
    const registro = estado.intentos[id] || (estado.intentos[id] = { aciertos: 0, errores: 0 });

    if (oi === q.correcta) {
      ses[qi] = true;
      registro.aciertos++;
      botones[oi].classList.add('ok');
      retro.hidden = false;
      retro.textContent = q.porque;
    } else {
      registro.errores++;
      botones[oi].classList.add('mal');
      retro.hidden = false;
      retro.textContent = 'Esa no es. Releé la lección y probá de nuevo.';
    }
    registro.ultimo = fechaLocal();
    guardarEstado();

    const boton = raiz.querySelector('[data-completar]');
    if (boton && ref.leccion.preguntas.every((_, k) => ses[k])) boton.disabled = false;
  }

  function completar(id) {
    const ref = buscarLeccion(id);
    if (!ref || completada(id)) return;
    const ses = sesion[id] || {};
    if (!ref.leccion.preguntas.every((_, k) => ses[k])) return;

    estado.completadas[id] = fechaLocal();
    guardarEstado();

    const siguiente = ref.tema.lecciones[ref.indice + 1];
    dibujarLeccion(id);
    const boton = raiz.querySelector('[data-completar]');
    if (boton) {
      boton.insertAdjacentHTML('beforebegin',
        `<div class="sv-card sv-exito"><b>¡Lección completada!</b><p>${siguiente ? `Se desbloqueó «${e(siguiente.titulo)}».` : 'Terminaste este tema. ¡Muy bien!'}</p></div>`);
    }
  }

  function conversar(id) {
    const ref = buscarLeccion(id);
    if (!ref) return;
    abierta = ref;

    const pestana = document.querySelector('#mft-ai-overlay .mft-tab-btn[data-tab="preguntar"]');
    if (pestana) pestana.click();

    const campo = document.getElementById('mftAiPregunta');
    if (campo) {
      campo.value = `Sobre la lección «${ref.leccion.titulo}»: `;
      campo.focus();
    }
    agregarMensajeAI(`Contame qué no te quedó claro de «${ref.leccion.titulo}» o qué querés profundizar, y lo vemos juntos.`, 'bot');
  }

  function montar() {
    raiz = document.createElement('div');
    raiz.id = 'svAprender';
    vista = { nombre: 'inicio' };
    sesion = {};

    raiz.addEventListener('click', ev => {
      const ira = ev.target.closest('[data-ir]');
      if (ira && !ira.disabled) return ir(ira.dataset.ir);

      const resp = ev.target.closest('[data-resp]');
      if (resp) { const [q, o] = resp.dataset.resp.split(':').map(Number); return responder(vista.id, q, o); }

      const comp = ev.target.closest('[data-completar]');
      if (comp && !comp.disabled) return completar(comp.dataset.completar);

      const conv = ev.target.closest('[data-preguntar]');
      if (conv) return conversar(conv.dataset.preguntar);
    });

    raiz.addEventListener('change', ev => {
      const pr = ev.target.closest('[data-practica]');
      if (!pr) return;
      estado.practicas[pr.dataset.practica] = pr.checked;
      guardarEstado();
    });

    dibujar();
    return raiz;
  }

  // Preguntas sobre una lección: con IA conectada responde la IA (conoce la lección);
  // sin IA no puedo conversar libremente y lo digo en vez de simularlo.
  const responderPrevio = window.responderPregunta;

  window.responderPregunta = function (pregunta) {
    if (/^\s*Sobre la lecci[oó]n/i.test(String(pregunta)) && !(window.mftIa && window.mftIa.configurada())) {
      agregarMensajeAI(pregunta, 'user');
      const resumen = abierta ? abierta.leccion.explicacion.join(' ') : '';
      agregarMensajeAI(
        'Para conversar libremente sobre una lección necesito la IA conectada (menú ☰ › Configuraciones). ' +
        (resumen ? 'Mientras tanto, te dejo el resumen de la lección:\n\n' + resumen : ''),
        'bot'
      );
      return;
    }
    return responderPrevio.apply(this, arguments);
  };

  window.mftAprender = { montar, contextoIA, progresoGeneral, progresoTema, recomendar, dificultades, contextoReal };

})();


;
/* === salvador.js === */
// ======================================================================
// MIS FINANZAS TRACKER — salvador.js
// Reorganiza las cuatro secciones del asistente (Preguntar · Plan ·
// Aprender · Resumen) usando tus datos y funciones reales:
//   · Plan: dinero disponible, límite diario y próximo ingreso, más cinco
//     herramientas (presupuesto, pagos, ahorro, meta y proyección).
//   · Resumen: 4 tarjetas, estadísticas y gráficos con valores reales.
//   · Aprender: lo arma aprender.js.
//   · Preguntar: queda limpio (sin avisos al pie) y con micrófono.
// Se carga DESPUÉS de orden.js y aprender.js.
// ======================================================================

(function () {

  const e = s => escapar(String(s == null ? '' : s));
  const $ = n => formato(Math.round(Number(n) || 0));
  const dmy = iso => { const [a, m, d] = String(iso).split('-'); return `${d}/${m}/${a}`; };
  const dm = iso => `${String(iso).slice(8, 10)}/${String(iso).slice(5, 7)}`;

  function sumarDias(iso, n) {
    const d = new Date(iso + 'T12:00:00');
    d.setDate(d.getDate() + n);
    return fechaLocal(d);
  }

  function mesSiguiente(iso, dia) {
    const d = new Date(iso + 'T12:00:00');
    const sig = new Date(d.getFullYear(), d.getMonth() + 1, 1, 12);
    const ultimo = new Date(sig.getFullYear(), sig.getMonth() + 1, 0).getDate();
    sig.setDate(Math.min(dia, ultimo));
    return fechaLocal(sig);
  }

  // ------------------------------------------------------------------
  // Ingreso estimado (nunca se inventa: lo definís vos o sale de tu último sueldo registrado)
  // ------------------------------------------------------------------

  const CLAVE_INGRESO = 'mftIngresoEstimado';

  function ingresoDefinido() {
    try { const v = Number(localStorage.getItem(CLAVE_INGRESO)); return v > 0 ? v : 0; } catch (err) { return 0; }
  }

  function ingresoEstimado() {
    const definido = ingresoDefinido();
    if (definido) return { importe: definido, origen: 'Definido por vos' };

    const sueldo = datos.movimientos.find(m => m.tipo === 'ingreso' && /sueldo|salario|haber|quincena/i.test(m.nombre || ''));
    if (sueldo) return { importe: Number(sueldo.importe) || 0, origen: `Según tu último sueldo registrado (${dmy(sueldo.fechaISO)})` };
    return null;
  }

  // ------------------------------------------------------------------
  // Gráficos simples (SVG con valores reales)
  // ------------------------------------------------------------------

  function svgSerie(valores, modo) {
    const W = 320, H = 130, P = 8;
    const min = Math.min(0, ...valores), max = Math.max(0, ...valores);
    const rango = (max - min) || 1;
    const y = v => P + (H - 2 * P) * (1 - (v - min) / rango);
    const y0 = y(0);
    const n = valores.length;
    let cuerpo = '';

    if (modo === 'barras') {
      const ancho = (W - 2 * P) / n;
      valores.forEach((v, i) => {
        const alto = Math.max(1, Math.abs(y(v) - y0));
        cuerpo += `<rect x="${(P + i * ancho + 2).toFixed(1)}" y="${Math.min(y(v), y0).toFixed(1)}" width="${(ancho - 4).toFixed(1)}" height="${alto.toFixed(1)}" rx="3" fill="${v >= 0 ? '#2e9e6a' : '#d23a3c'}"/>`;
      });
    } else {
      const puntos = valores.map((v, i) => `${(P + (W - 2 * P) * (n === 1 ? 0 : i / (n - 1))).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
      cuerpo += `<polyline points="${puntos}" fill="none" stroke="#1c3d6e" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
    }

    return `<svg viewBox="0 0 ${W} ${H}" class="sv-svg" role="img"><line x1="${P}" x2="${W - P}" y1="${y0.toFixed(1)}" y2="${y0.toFixed(1)}" stroke="#c9d3e3" stroke-dasharray="3 3"/>${cuerpo}</svg>`;
  }

  // ------------------------------------------------------------------
  // PLAN
  // ------------------------------------------------------------------

  let planEl = null;
  let planVista = { nombre: 'inicio' };

  function cerrarYAbrir(fn) {
    if (typeof cerrarAsistente === 'function') cerrarAsistente();
    setTimeout(fn, 80);
  }

  function datosPlan() {
    return { p: window.mftPlan.calcular(), ing: ingresoEstimado() };
  }

  function vistaInicioPlan() {
    const { p, ing } = datosPlan();
    const etiqueta = ({ ok: ['Vas bien', 'ok'], ajustado: ['Vas justo', 'aj'], riesgo: ['Ritmo alto', 'ri'], 'sin-datos': ['Pocos datos', ''], cobro: ['Hoy cobrás', 'ok'] })[p.estado] || ['', ''];
    const dias = p.dias === 0 ? 'hoy' : p.dias === 1 ? 'mañana' : `en ${p.dias} días`;

    const acciones = [
      { id: 'presupuesto', icono: '🎚️', titulo: 'Ajustar mi presupuesto', texto: 'Poné un límite por categoría y mirá cuánto te queda.' },
      { id: 'pagos', icono: '🧾', titulo: 'Organizar mis pagos', texto: 'Ordená tus cuotas por vencimiento y mirá cuáles podés pagar ya.' },
      { id: 'ahorro', icono: '🐷', titulo: 'Ahorrar un poco más', texto: 'Calculá cuánto apartar por mes y de dónde sacarlo.' },
      { id: 'meta', icono: '🎯', titulo: 'Crear una meta', texto: 'Definí un objetivo con monto y fecha.' },
      { id: 'proyeccion', icono: '📈', titulo: 'Ver proyección', texto: 'Mirá cómo llegás a tu próximo ingreso y a los próximos meses.' }
    ];

    const consejo = ({
      riesgo: 'Vas con ritmo alto. Te sugiero ajustar el presupuesto.',
      ajustado: 'Vas justo. Mirá tus pagos antes del cobro.',
      ok: 'Vas bien. ¿Y si ahorramos un poco más?',
      cobro: '¡Hoy cobrás! Buen momento para ordenar el mes.',
      'sin-datos': 'Cargá algunos movimientos más y te armo un plan.'
    })[p.estado] || 'Armemos tu plan juntos.';
    const destacada = ({ riesgo: 'presupuesto', ajustado: 'pagos', ok: 'ahorro', cobro: 'presupuesto' })[p.estado] || 'presupuesto';
    const usadoPct = p.limite > 0 ? Math.max(0, Math.min(100, (p.limite - p.restanteHoy) / p.limite * 100)) : 100;
    const robot = window.mftRobot ? window.mftRobot('cobro') : '';

    return `
      <div class="sv-robot-fila">${robot}<div class="sv-hola-burbuja">${e(consejo)}</div></div>
      <div class="sv-hero-plan">
        <small>Podés gastar por día</small>
        <strong>${$(p.limite)}</strong>
        <div class="sv-hero-barra"><i style="width:${Math.round(100 - usadoPct)}%"></i></div>
        <div class="sv-hero-pie"><span>Hoy te quedan ${$(p.restanteHoy)}</span><span class="sv-pill ${etiqueta[1]}">${e(etiqueta[0])}</span></div>
        <button type="button" class="sv-hero-ingreso" data-ir="ingreso"><span>Próximo ingreso · ${dm(p.cobro)} (${dias})</span><span>${ing ? $(ing.importe) : 'Cargar importe'} ›</span></button>
      </div>
      <h3 class="sv-seccion">¿Qué querés hacer?</h3>
      ${acciones.map(a => `<button type="button" class="sv-accion${a.id === destacada ? ' sv-destacada' : ''}" data-accion="${a.id}">
        <span class="sv-accion-icono">${a.icono}</span>
        <span class="sv-tema-cuerpo"><b>${e(a.titulo)}</b></span><span class="sv-flecha">›</span></button>`).join('')}`;
  }

  const volver = '<button type="button" class="sv-volver" data-ir="inicio">‹ Volver a Plan</button>';

  // ---- Próximo ingreso -------------------------------------------------
  function vistaIngreso() {
    const { p, ing } = datosPlan();
    return `${volver}
      <h2 class="sv-titulo">Próximo ingreso</h2>
      <p class="sv-sub">La fecha y el importe que esperás cobrar</p>
      <div class="sv-card">
        <label class="sv-campo">Fecha de cobro<input type="date" id="svFechaIngreso" value="${e(p.cobro)}" min="${fechaLocal()}"></label>
        <label class="sv-campo">Importe estimado<input type="number" id="svImporteIngreso" min="0" step="1" inputmode="decimal" value="${ing ? Math.round(ing.importe) : ''}" placeholder="Ej.: 940000"></label>
        <p class="sv-chico">${ing ? e(ing.origen) + '. ' : ''}Solo uso este importe para proyectar; no se suma a tu dinero hasta que registres el ingreso.</p>
        <p class="sv-error" id="svErrorIngreso" hidden></p>
        <button type="button" class="sv-primario" data-guardar-ingreso>Guardar</button>
      </div>`;
  }

  function guardarIngreso() {
    const fecha = document.getElementById('svFechaIngreso').value;
    const importe = Number(document.getElementById('svImporteIngreso').value);
    const error = document.getElementById('svErrorIngreso');
    const fallo = texto => { error.textContent = texto; error.hidden = false; };

    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) || fecha < fechaLocal()) return fallo('Elegí una fecha de hoy en adelante.');
    if (document.getElementById('svImporteIngreso').value !== '' && (!Number.isFinite(importe) || importe < 0)) return fallo('Revisá el importe.');

    datos.fechaProximoIngreso = fecha;
    datos.diaCobro = Number(fecha.slice(8, 10));
    try {
      if (importe > 0) localStorage.setItem(CLAVE_INGRESO, String(importe));
      else localStorage.removeItem(CLAVE_INGRESO);
    } catch (err) { /* sin almacenamiento */ }
    guardar();

    planVista = { nombre: 'inicio' };
    dibujarPlan();
  }

  // ---- Organizar mis pagos --------------------------------------------
  function vistaPagos() {
    const hoy = fechaLocal();
    const cobro = datos.fechaProximoIngreso;
    const lista = datos.deudas
      .map(d => ({ d, c: siguienteCuota(d) }))
      .filter(x => x.c)
      .map(x => ({ id: x.d.id, nombre: x.d.nombre, importe: Number(x.c.importe) || 0, vence: x.c.vencimiento }))
      .sort((a, b) => a.vence.localeCompare(b.vence));

    if (!lista.length) {
      return `${volver}<h2 class="sv-titulo">Organizar mis pagos</h2>
        <div class="sv-card"><p>No tenés pagos pendientes registrados.</p></div>`;
    }

    let resto = Number(datos.disponible) || 0;
    let alcanzan = 0;
    let gastado = 0;

    const filas = lista.map(it => {
      const dif = diasEntre(hoy, it.vence);
      const estado = dif < 0 ? ['Vencida', 'ri'] : dif === 0 ? ['Vence hoy', 'ri'] : dif <= 5 ? [`Vence en ${dif} días`, 'aj'] : [`Vence el ${dm(it.vence)}`, ''];
      const alcanza = resto >= it.importe;
      if (alcanza) { resto -= it.importe; alcanzan++; gastado += it.importe; }

      return `<div class="sv-pago">
        <div class="sv-fila"><b>${e(it.nombre)}</b><strong>${$(it.importe)}</strong></div>
        <div class="sv-fila"><span class="sv-pill ${estado[1]}">${e(estado[0])}</span>
          <small class="${alcanza ? 'sv-ok' : 'sv-mal'}">${alcanza ? '✓ Te alcanza' : '⚠ Falta dinero'}</small></div>
        <button type="button" class="sv-secundario sv-chico-btn" data-pagar="${e(it.id)}">Registrar pago</button></div>`;
    }).join('');

    const antesCobro = lista.filter(i => i.vence <= cobro).reduce((s, i) => s + i.importe, 0);

    return `${volver}
      <h2 class="sv-titulo">Organizar mis pagos</h2>
      <p class="sv-sub">El próximo pago de cada deuda, en orden de vencimiento</p>
      <div class="sv-card sv-tucaso">
        <p>Hasta tu próximo ingreso (${dm(cobro)}) tenés pagos por <b>${$(antesCobro)}</b>.</p>
        <p>Con tus ${$(datos.disponible)} disponibles podés pagar <b>${alcanzan} de ${lista.length}</b> en este orden y te quedarían <b>${$(Number(datos.disponible) - gastado)}</b>.</p>
        <p class="sv-chico">Orden sugerido: primero lo vencido y lo que vence antes, para evitar recargos.</p>
      </div>
      ${filas}
      <button type="button" class="sv-secundario" data-accion="deudas">Ver todas mis deudas</button>`;
  }

  // ---- Ahorrar un poco más --------------------------------------------
  function vistaAhorro() {
    const ing = ingresoEstimado();
    const mes = calcularResumenMes(obtenerMes());
    const base = ing ? ing.importe : mes.ingresos;
    const { p } = datosPlan();

    let opciones = '';
    if (base > 0) {
      opciones = [5, 10, 15].map(pct => {
        const m = base * pct / 100;
        return `<div class="sv-fila sv-linea"><div><b>${pct}% de tus ingresos</b><small>${$(m)} por mes</small></div>
          <div class="sv-der"><small>En 6 meses</small><b>${$(m * 6)}</b><small>En 12 meses</small><b>${$(m * 12)}</b></div></div>`;
      }).join('');
    }

    const recortables = (p.sugerencias || []).filter(s => s.actual > 0).map(s => {
      const mensual = s.actual * 30;
      return `<div class="sv-fila sv-linea"><div><b>${e(s.nombre)}</b><small>Hoy gastás unos ${$(mensual)} por mes</small></div>
        <div class="sv-der"><small>Bajando 20%</small><b>${$(mensual * 0.2)}</b></div></div>`;
    }).join('');

    return `${volver}
      <h2 class="sv-titulo">Ahorrar un poco más</h2>
      <p class="sv-sub">Cuánto apartar y de dónde sacarlo</p>
      ${base > 0
        ? `<div class="sv-card"><b>Cuánto apartar</b><p class="sv-chico">Calculado sobre ${ing ? `tu ingreso estimado (${$(ing.importe)})` : `lo que ingresó este mes (${$(mes.ingresos)})`}.</p>${opciones}</div>`
        : '<div class="sv-card"><p>Para calcular cuánto ahorrar necesito saber cuánto cobrás. Registrá tu sueldo o definí tu ingreso estimado en «Próximo ingreso».</p><button type="button" class="sv-secundario" data-ir="ingreso">Definir ingreso estimado</button></div>'}
      <div class="sv-card"><b>Lo que ya pasó este mes</b>
        <p class="sv-chico">${mes.balance > 0 ? `Entre ingresos y gastos te sobraron ${$(mes.balance)}.` : 'Este mes tus gastos igualan o superan tus ingresos: ahorrar va a requerir ajustar primero.'}</p></div>
      <div class="sv-card"><b>De dónde podrías sacarlo</b>
        ${recortables || '<p class="sv-chico">Todavía no tengo suficientes gastos registrados para mostrarte en qué podés recortar.</p>'}</div>
      <button type="button" class="sv-primario" data-accion="meta">Crear una meta con ese aporte</button>
      <button type="button" class="sv-secundario" data-accion="aportar">Aportar a una meta existente</button>`;
  }

  // ---- Ver proyección --------------------------------------------------
  function proyeccionDiaria(p) {
    const hoy = fechaLocal();
    const pend = cuotasPendientes();
    const valores = [];
    for (let d = 0; d <= Math.min(Math.max(p.dias, 1), 60); d++) {
      const fecha = sumarDias(hoy, d);
      const cuotas = pend.filter(c => c.vencimiento <= fecha).reduce((s, c) => s + Number(c.importe || 0), 0);
      valores.push((Number(datos.disponible) || 0) - p.promedio * d - cuotas);
    }
    return valores;
  }

  function proyeccionSemanal(p, ing) {
    const hoy = fechaLocal();
    const pend = cuotasPendientes();
    const cobros = {};

    if (ing && /^\d{4}-\d{2}-\d{2}$/.test(datos.fechaProximoIngreso || '')) {
      let f = datos.fechaProximoIngreso;
      const dia = Number(f.slice(8, 10));
      for (let k = 0; k < 4; k++) { cobros[f] = ing.importe; f = mesSiguiente(f, dia); }
    }

    let saldo = (Number(datos.disponible) || 0) - pend.filter(c => c.vencimiento <= hoy).reduce((s, c) => s + Number(c.importe || 0), 0);
    const semanas = [];

    for (let d = 1; d <= 91; d++) {
      const fecha = sumarDias(hoy, d);
      saldo -= p.promedio;
      saldo -= pend.filter(c => c.vencimiento === fecha).reduce((s, c) => s + Number(c.importe || 0), 0);
      saldo += cobros[fecha] || 0;
      if (d % 7 === 0) semanas.push(saldo);
    }
    return { semanas, incluyeIngresos: !!ing };
  }

  function vistaProyeccion() {
    const { p, ing } = datosPlan();
    const diaria = proyeccionDiaria(p);
    const llegada = diaria[diaria.length - 1];
    const semanal = proyeccionSemanal(p, ing);
    const minimo = Math.min(...semanal.semanas);
    const semanaMin = semanal.semanas.indexOf(minimo) + 1;

    const nota = p.grandes.cantidad
      ? `<p class="sv-chico">${p.incluirGrandes ? 'Estás contando' : 'No cuento'} ${p.grandes.cantidad} ${p.grandes.cantidad === 1 ? 'compra grande' : 'compras grandes'} (${$(p.grandes.total)}) en tu ritmo diario. <button type="button" class="sv-link" data-grandes>${p.incluirGrandes ? 'Dejarlas afuera' : 'Contarlas igual'}</button></p>`
      : '';

    return `${volver}
      <h2 class="sv-titulo">Proyección</h2>
      <p class="sv-sub">Con tu ritmo real de gasto de los últimos 30 días</p>
      <div class="sv-card">
        <b>Hasta tu próximo ingreso (${dm(p.cobro)})</b>
        ${p.dias > 0 ? svgSerie(diaria, 'linea') : ''}
        <p class="${llegada >= 0 ? 'sv-ok' : 'sv-mal'}"><b>${llegada >= 0 ? `Llegarías con unos ${$(llegada)} de margen.` : `Te faltarían unos ${$(-llegada)} para llegar.`}</b></p>
        <p class="sv-chico">Gasto diario habitual: ${$(p.promedio)}. Ya descuenta tus cuotas hasta esa fecha.</p>
        ${nota}
      </div>
      <div class="sv-card">
        <b>Próximas 13 semanas</b>
        ${svgSerie(semanal.semanas, 'barras')}
        <p class="${minimo >= 0 ? 'sv-ok' : 'sv-mal'}"><b>${minimo >= 0 ? `El punto más bajo sería de ${$(minimo)} (semana ${semanaMin}).` : `En la semana ${semanaMin} tu dinero llegaría a ${formato(Math.round(minimo))}: conviene ajustar antes.`}</b></p>
        <p class="sv-chico">${semanal.incluyeIngresos
          ? `Supone que cobrás ${$(ing.importe)} el día ${datos.fechaProximoIngreso.slice(8, 10)} de cada mes, que pagás tus cuotas en fecha y que gastás por día lo mismo que hoy.`
          : 'No incluí ingresos futuros porque todavía no definiste tu ingreso estimado. Podés cargarlo en «Próximo ingreso».'}</p>
        ${semanal.incluyeIngresos ? '' : '<button type="button" class="sv-secundario" data-ir="ingreso">Definir ingreso estimado</button>'}
      </div>
      <p class="sv-chico">Es una estimación con tu ritmo actual, no una promesa. Cambia con cada gasto que registrás.</p>`;
  }

  function dibujarPlan() {
    if (!planEl) return;
    try {
      planEl.innerHTML = ({
        ingreso: vistaIngreso, pagos: vistaPagos, ahorro: vistaAhorro, proyeccion: vistaProyeccion
      }[planVista.nombre] || vistaInicioPlan)();
    } catch (err) {
      planEl.innerHTML = '<div class="sv-card"><p>No pude armar esta pantalla con tus datos. Probá cerrar y abrir el asistente.</p></div>';
    }
  }

  function arriba() {
    const v = document.querySelector('#mft-ai-overlay .mft-ai-window');
    if (v) v.scrollTop = 0;
  }

  function crearPlan() {
    planEl = document.createElement('div');
    planEl.id = 'svPlan';
    planVista = { nombre: 'inicio' };

    planEl.addEventListener('click', ev => {
      const ir = ev.target.closest('[data-ir]');
      if (ir) { planVista = { nombre: ir.dataset.ir }; dibujarPlan(); arriba(); return; }

      const guardarI = ev.target.closest('[data-guardar-ingreso]');
      if (guardarI) return guardarIngreso();

      const pagar = ev.target.closest('[data-pagar]');
      if (pagar) {
        try { pagarCuota(Number(pagar.dataset.pagar)); } catch (err) { /* la app avisa */ }
        dibujarPlan();
        return;
      }

      const grandes = ev.target.closest('[data-grandes]');
      if (grandes) { window.mftPlan.alternarGrandes(); dibujarPlan(); return; }

      const acc = ev.target.closest('[data-accion]');
      if (!acc) return;

      switch (acc.dataset.accion) {
        case 'presupuesto': return cerrarYAbrir(() => abrirPresupuestos());
        case 'meta': return cerrarYAbrir(() => { abrirMetas(); setTimeout(() => document.getElementById('metaNombre')?.focus(), 250); });
        case 'aportar': return cerrarYAbrir(() => abrirMetas());
        case 'deudas': return cerrarYAbrir(() => mostrarPantalla('deudas'));
        case 'pagos': case 'ahorro': case 'proyeccion':
          planVista = { nombre: acc.dataset.accion };
          dibujarPlan(); arriba();
      }
    });

    dibujarPlan();
    return planEl;
  }

  // ------------------------------------------------------------------
  // RESUMEN
  // ------------------------------------------------------------------

  // ------------------------------------------------------------------
  // Enganche con el asistente
  // ------------------------------------------------------------------


  const SV_IC = {
    gasto: '<path d="M12 3v18M16.5 7.5c0-1.9-2-3-4.5-3s-4.5 1.2-4.5 3 2 2.6 4.5 3 4.5 1.2 4.5 3-2 3-4.5 3-4.5-1.1-4.5-3"/>',
    compra: '<path d="M6 8h12l-1 12H7L6 8Z"/><path d="M9 8a3 3 0 0 1 6 0"/>',
    deuda: '<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10.5h18M7 15h4"/>',
    ahorro: '<path d="M4 12.5c0-3.3 3.1-6 7-6h3.5l2.5-2v3.2c1.2.9 2 2.2 2 3.8v2.5l-2.5 1V19h-3v-2h-4v2h-3v-3.5C5 15 4 13.9 4 12.5Z"/><circle cx="15.5" cy="11" r=".7"/>',
    barras: '<path d="M5 20V11M12 20V4M19 20v-6"/>',
    cobro: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    anotar: '<path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17v3Z"/><path d="M14 8l3 3"/>'
  };
  const svIc = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${SV_IC[n]}</svg>`;

  function montarBienvenida(contenido) {
    const chat = document.getElementById('mftAiChat');
    if (!chat || document.getElementById('svHola')) return;

    const acciones = [
      ['anotar', 'Anotar un gasto', '', 'registrar'],
      ['gasto', '¿Cuánto puedo gastar hoy?', '', '¿Cuánto puedo gastar hoy?'],
      ['deuda', '¿Cómo están mis deudas?', '', '¿Cómo están mis deudas?'],
      ['ahorro', '¿Cómo puedo ahorrar?', '', '¿Cómo puedo ahorrar?']
    ];


    const caja = document.createElement('div');
    caja.id = 'svHola';
    let nom = '';
    try { nom = (localStorage.getItem('mftNombre') || '').trim(); } catch (e) {}
    nom = nom ? nom.charAt(0).toUpperCase() + nom.slice(1).toLowerCase().replace(/[<>&"]/g, '') : '';
    const lim = calcularLimite();
    const resto = Math.max(0, lim - (Number(datos.gastosHoy) || 0));
    const frase = lim <= 0
      ? 'Hoy no hay margen para gastar. ¿Lo vemos juntos?'
      : (resto <= 0 ? 'Hoy ya usaste todo lo disponible. ¿Revisamos?' : 'Hoy podés gastar <b>' + formato(resto) + '</b>. ¿Qué hacemos?');
    const filas = acciones.map(a => `
        <button type="button" class="sv-hola-fila" data-q="${a[3]}"><span class="sv-hola-ico">${svIc(a[0])}</span><span class="sv-hola-txt"><b>${a[1]}</b></span></button>`).join('');
    caja.innerHTML = `
      <div class="sv-hola-robot">${window.mftRobot ? window.mftRobot('hoy') : ''}<div class="sv-hola-burbuja"><b>${nom ? '¡Hola, ' + nom + '!' : '¡Hola!'}</b> Soy Salvador. ${frase}</div></div>
      <div class="sv-hola-lista">${filas}</div>`;
    caja.dataset.mftTab = 'preguntar';
    chat.before(caja);

    caja.addEventListener('click', ev => {
      const b = ev.target.closest('.sv-hola-fila');
      if (!b) return;
      if (b.dataset.q === 'registrar') {
        document.querySelector('#mft-ai-overlay .mft-chip-registrar')?.click();
      } else if (typeof responderPregunta === 'function') {
        responderPregunta(b.dataset.q);
      }
    });

    // En cuanto hay conversación, la bienvenida se guarda
    const revisar = () => {
      const hayChat = chat.querySelectorAll('.mft-ai-message').length > 1 || !!chat.querySelector('.mft-reg');
      contenido.classList.toggle('con-chat', hayChat);
    };
    new MutationObserver(revisar).observe(chat, { childList: true });
    revisar();
  }

  const consultarPrevio = window.consultarAsistente;

  window.consultarAsistente = function () {
    consultarPrevio.apply(this, arguments);

    const contenido = document.querySelector('#mft-ai-overlay .mft-ai-content');
    if (!contenido) return;

    const hd = document.querySelector('#mft-ai-overlay .mft-ai-header');
    if (hd) {
      const h2 = hd.querySelector('h2'), hp = hd.querySelector('p');
      if (h2) h2.textContent = 'Salvador';
      if (hp) hp.textContent = 'Tu asistente financiero';
      const sym = hd.querySelector('.mft-ai-symbol');
      if (sym) sym.remove();
    }

    // Preguntar: sin avisos al pie
    const pie = document.querySelector('#mft-ai-overlay .mft-ai-footnote');
    if (pie) pie.remove();
    const botonIa = document.getElementById('mftIaConfig');
    if (botonIa) botonIa.remove();

    const saludo = document.querySelector('#mftAiChat .mft-ai-message.bot');
    if (saludo) saludo.textContent = 'Soy Salvador. Preguntame lo que quieras sobre tu plata, o anotá un gasto escribiendo o hablando, por ejemplo: «gasté 3500 en Grido».';


    // Preguntar: pantalla de bienvenida con accesos rápidos (se va cuando empezás a chatear)
    montarBienvenida(contenido);

    // Plan y Aprender: se reemplazan por las versiones nuevas
    contenido.querySelectorAll('[data-mft-tab="plan"], [data-mft-tab="aprender"]').forEach(n => n.remove());

    const barra = contenido.querySelector('.mft-tabs');
    if (!barra) return;

    const plan = crearPlan(); plan.dataset.mftTab = 'plan';
    const aprender = window.mftAprender.montar(); aprender.dataset.mftTab = 'aprender';
    barra.after(plan, aprender);

    // El Plan se actualiza cada vez que entrás (por si registraste algo en Preguntar)
    contenido.querySelector('.mft-tab-btn[data-tab="plan"]')?.addEventListener('click', dibujarPlan);

    const activa = contenido.querySelector('.mft-tab-btn.activa');
    if (activa) activa.click();
  };

  window.mftSalvador = { ingresoEstimado };

})();


;
/* === voz.js === */
// ======================================================================
// MIS FINANZAS TRACKER — voz.js
// Salvador puede leer sus respuestas en voz alta (voz del dispositivo).
// · Botón de parlante en cada respuesta.
// · Interruptor "Salvador habla" en el menú: lee las respuestas solo.
// ======================================================================

(function () {

  const CLAVE = 'mftVoz';
  const hay = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

  const activa = () => { try { return localStorage.getItem(CLAVE) === '1'; } catch (e) { return false; } };

  function elegirVoz() {
    const voces = hay ? speechSynthesis.getVoices() : [];
    return voces.find(v => /es[-_]AR/i.test(v.lang)) ||
           voces.find(v => /es[-_](US|MX|419)/i.test(v.lang)) ||
           voces.find(v => /^es/i.test(v.lang)) || null;
  }

  function limpiar(texto) {
    return String(texto || '')
      .replace(/[\p{Extended_Pictographic}️‍]/gu, '')
      .replace(/[*_#•▶✓✔«»]/g, ' ')
      .replace(/\$\s?([\d.]+)(,\d+)?/g, (m, e, d) => e.replace(/\./g, '') + (d ? ' con ' + d.slice(1) : '') + ' pesos')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function parar() {
    if (hay) speechSynthesis.cancel();
    document.querySelectorAll('.mft-voz-btn.hablando').forEach(b => b.classList.remove('hablando'));
  }

  function hablar(texto, boton) {
    if (!hay) return;
    parar();
    const t = limpiar(texto);
    if (!t) return;
    const u = new SpeechSynthesisUtterance(t);
    const voz = elegirVoz();
    u.lang = voz ? voz.lang : 'es-AR';
    if (voz) u.voice = voz;
    u.rate = 1;
    if (boton) {
      boton.classList.add('hablando');
      const fin = () => boton.classList.remove('hablando');
      u.onend = fin; u.onerror = fin;
    }
    speechSynthesis.speak(u);
  }

  const ICONO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Z"/><path d="M15.5 9a4 4 0 0 1 0 6"/><path d="M18 6.5a8 8 0 0 1 0 11"/></svg>';

  function agregarBoton(mensaje) {
    if (mensaje.dataset.voz) return;
    const texto = mensaje.textContent.trim();
    if (!texto || /^\W*Leyendo el comprobante/i.test(texto)) return;
    mensaje.dataset.voz = '1';
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'mft-voz-btn';
    boton.setAttribute('aria-label', 'Escuchar respuesta');
    boton.innerHTML = ICONO;
    boton.addEventListener('click', () => {
      if (boton.classList.contains('hablando')) parar();
      else hablar(texto, boton);
    });
    mensaje.appendChild(boton);
    if (activa()) hablar(texto, boton);
  }

  function revisar(nodo) {
    if (!(nodo instanceof HTMLElement)) return;
    const lista = nodo.matches('.mft-ai-message.bot') ? [nodo] : [...nodo.querySelectorAll('.mft-ai-message.bot')];
    lista.forEach(m => {
      if (!m.previousElementSibling) return; // el saludo inicial
      // Se espera un instante: algunos mensajes se completan después de crearse.
      setTimeout(() => agregarBoton(m), 350);
    });
  }

  if (hay) {
    new MutationObserver(muts => muts.forEach(m => m.addedNodes.forEach(revisar)))
      .observe(document.body, { childList: true, subtree: true });
    try { speechSynthesis.getVoices(); } catch (e) {}
    window.addEventListener('pagehide', parar);
    document.addEventListener('click', e => { if (e.target.closest('.mft-ai-close, .mft-ai-header button')) parar(); });
  }

  window.mftVoz = {
    disponible: hay,
    activa,
    alternar() {
      const nuevo = !activa();
      try { localStorage.setItem(CLAVE, nuevo ? '1' : '0'); } catch (e) {}
      if (!nuevo) parar();
      return nuevo;
    },
    hablar,
    parar
  };

})();


;
/* === tema.js === */
// ======================================================================
// MIS FINANZAS TRACKER — tema.js
// Nuevo diseño: saludo y menú lateral (☰) en la cabecera, barra inferior
// con botón + central y botón flotante de IA. Se carga el ÚLTIMO.
// No cambia ninguna función de la app: solo reorganiza lo que se ve.
//
// Para agregar opciones al menú lateral, sumá un renglón en MENU (más abajo).
// ======================================================================

(function () {

  // Íconos de la barra: ".f" se rellena en la pestaña activa y ".d" es el detalle claro.
  const ICONOS = {
    inicio: '<svg viewBox="0 0 24 24"><path class="f" d="M12 3.2 3 11v9.3a.7.7 0 0 0 .7.7H9v-6h6v6h5.3a.7.7 0 0 0 .7-.7V11z"/></svg>',
    deudas: '<svg viewBox="0 0 24 24"><path class="f" d="M6.2 3h11.6A1.2 1.2 0 0 1 19 4.2V21l-2.6-1.7L14 21l-2-1.7L10 21l-2.4-1.7L5 21V4.2A1.2 1.2 0 0 1 6.2 3z"/><path class="d" d="M8.5 8h7M8.5 12h7"/></svg>',
    objetivos: '<svg viewBox="0 0 24 24"><path d="M5.5 3v18"/><path class="f" d="M5.5 4.5h12.5l-2.6 4.2 2.6 4.2H5.5z"/></svg>',
    gastos: '<svg viewBox="0 0 24 24"><rect class="f" x="3.5" y="5" width="17" height="14" rx="3"/><path class="d" d="M3.5 10h17M8 15h3"/></svg>',
    estadisticas: '<svg viewBox="0 0 24 24"><circle class="f" cx="12" cy="12" r="9"/><path class="d" d="M12 3v9h9"/></svg>'
  };

  const DESTELLOS_NAV =
    '<svg viewBox="0 0 24 24"><path d="M10 4.5Q10.9 12 18.5 13 10.9 14 10 21.5 9.1 14 1.5 13 9.1 12 10 4.5Z"/>' +
    '<path d="M19 2.2Q19.4 5 22 5.5 19.4 6 19 8.8 18.6 6 16 5.5 18.6 5 19 2.2Z"/>' +
    '<path d="M19.5 15.6Q19.9 18 22 18.4 19.9 18.8 19.5 21.2 19.1 18.8 17 18.4 19.1 18 19.5 15.6Z"/></svg>';
  const MAS = '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>';
  const HAMBURGUESA = '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';

  // Destellos del botón de IA (una estrella grande y dos chicas).
  const DESTELLOS =
    '<svg viewBox="0 0 24 24"><path d="M10 4.5Q10.9 12 18.5 13 10.9 14 10 21.5 9.1 14 1.5 13 9.1 12 10 4.5Z"/>' +
    '<path d="M19 2.2Q19.4 5 22 5.5 19.4 6 19 8.8 18.6 6 16 5.5 18.6 5 19 2.2Z"/>' +
    '<path d="M19.5 15.6Q19.9 18 22 18.4 19.9 18.8 19.5 21.2 19.1 18.8 17 18.4 19.1 18 19.5 15.6Z"/></svg>';

  // ------------------------------------------------------------------
  // Saludo según la hora
  // ------------------------------------------------------------------

  function saludo() {
    const h = new Date().getHours();
    const texto = h < 12 ? 'Buenos días' : h < 20 ? 'Buenas tardes' : 'Buenas noches';
    const titulo = document.querySelector('.topbar strong');
    let n = '';
    try { n = (localStorage.getItem('mftNombre') || '').trim(); } catch (e) {}
    if (titulo) titulo.textContent = n ? `${texto}, ${n}` : `¡${texto}!`;
  }

  window.mftSaludo = saludo;

  // ------------------------------------------------------------------
  // Barra inferior: íconos + botón + central
  // ------------------------------------------------------------------

  function armarBarra() {
    const nav = document.querySelector('.bottom-nav');
    if (!nav || nav.dataset.listo) return;
    nav.dataset.listo = '1';

    nav.querySelectorAll('.nav-item').forEach(b => {
      const destino = b.dataset.target;
      const emoji = b.querySelector('.nav-emoji');

      if (destino === 'asistente') {
        b.classList.add('nav-asistente'); // el asistente pasa al botón flotante
      } else if (emoji && ICONOS[destino]) {
        emoji.innerHTML = ICONOS[destino];
      }
    });

    const contenedor = document.createElement('div');
    contenedor.className = 'nav-mas';

    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'nav-mas-btn';
    boton.setAttribute('aria-label', 'Abrir Salvador, tu asistente');
    boton.innerHTML = DESTELLOS_NAV;
    boton.classList.add('nav-ia');
    boton.addEventListener('click', () => consultarAsistente());
    contenedor.appendChild(boton);

    // Queda en el medio: Inicio, Deudas, [Salvador], Objetivos, Estadísticas.
    const objetivos = nav.querySelector('.nav-item[data-target="objetivos"]');
    nav.insertBefore(contenedor, objetivos);
  }

  // ------------------------------------------------------------------
  // Botón flotante de IA
  // ------------------------------------------------------------------

  // ------------------------------------------------------------------
  // Hoja "Agregar" (botón +)
  // ------------------------------------------------------------------

  let fondo = null;

  function cerrarHoja() {
    if (fondo) fondo.classList.remove('abierto');
  }

  function accionar(fn) {
    return () => {
      cerrarHoja();
      setTimeout(fn, 0);
    };
  }

  function lanzarComprobante(idBoton) {
    return () => {
      mostrarPantalla('inicio'); // ahí aparece la lectura del comprobante
      const b = document.getElementById(idBoton);
      if (b) b.click();
    };
  }

  function armarHoja() {
    fondo = document.createElement('div');
    fondo.className = 'sheet-fondo';
    fondo.innerHTML =
      '<div class="sheet" role="dialog" aria-modal="true" aria-label="Registrar">' +
      '<div class="sheet-barra"></div>' +
      '<h3>Registrar</h3>' +
      '<div class="sheet-grid"></div>' +
      '</div>';

    const opciones = [
      { clase: 'gasto', icono: '➖', texto: 'Registrar gasto', fn: () => registrarGasto() },
      { clase: 'ingreso', icono: '➕', texto: 'Registrar ingreso', fn: () => mostrarIngreso() },
      { clase: 'foto', icono: '📷', texto: 'Foto de comprobante', fn: lanzarComprobante('abrirCamara') },
      { clase: 'archivo', icono: '🧾', texto: 'Subir comprobante', fn: lanzarComprobante('abrirArchivos') }
    ];

    const grilla = fondo.querySelector('.sheet-grid');

    opciones.forEach(o => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sheet-op ' + o.clase;
      b.innerHTML = `<i>${o.icono}</i><span>${o.texto}</span>`;
      b.addEventListener('click', accionar(o.fn));
      grilla.appendChild(b);
    });

    fondo.addEventListener('click', e => {
      if (e.target === fondo) cerrarHoja();
    });

    document.body.appendChild(fondo);
  }

  // La hoja ahora es "Registrar": gasto, ingreso y (aparte) elegir un archivo de comprobante.
  function abrirHoja() {
    if (!fondo) armarHoja();
    const titulo = fondo.querySelector('h3');
    if (titulo) titulo.textContent = 'Registrar';
    fondo.querySelectorAll('.sheet-op.foto').forEach(b => { b.style.display = 'none'; });
    fondo.classList.add('abierto');
  }

  function armarBotonRegistrar() {
    const b = document.getElementById('abrirRegistro');
    if (b && !b.dataset.listo) {
      b.dataset.listo = '1';
      b.addEventListener('click', abrirHoja);
    }
  }

  // ------------------------------------------------------------------
  // Páginas del menú (configuraciones, privacidad, etc.)
  // ------------------------------------------------------------------

  let pagina = null;

  function cerrarPagina() {
    if (pagina) pagina.classList.remove('abierto');
    devolverTarjetaIngreso();
  }

  function abrirPagina(titulo, rellenar) {
    if (!pagina) {
      pagina = document.createElement('div');
      pagina.className = 'pagina-fondo';
      pagina.innerHTML =
        '<div class="pagina" role="dialog" aria-modal="true">' +
        '<div class="pagina-cab"><h3></h3><button type="button" aria-label="Cerrar">✕</button></div>' +
        '<div class="pagina-cuerpo"></div></div>';
      pagina.addEventListener('click', e => { if (e.target === pagina) cerrarPagina(); });
      pagina.querySelector('.pagina-cab button').addEventListener('click', cerrarPagina);
      document.body.appendChild(pagina);
    }

    devolverTarjetaIngreso();
    pagina.querySelector('h3').textContent = titulo;
    const cuerpo = pagina.querySelector('.pagina-cuerpo');
    cuerpo.innerHTML = '';
    cuerpo.scrollTop = 0;
    rellenar(cuerpo);
    pagina.classList.add('abierto');
  }

  window.mftAbrirPagina = abrirPagina;

  function ajuste(titulo, detalle, alTocar) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ajuste';
    const pintar = (t, d) => { b.innerHTML = `<span><b>${t}</b><small>${d}</small></span><span>›</span>`; };
    pintar(titulo, detalle());
    b.addEventListener('click', () => {
      const msg = alTocar();
      pintar(titulo, msg || detalle());
    });
    return b;
  }

  // La tarjeta de "Próximo ingreso" vive en el menú: se guarda oculta y se muestra al abrir su página.
  let refugio = null;

  function guardarTarjetaIngreso() {
    const tarjeta = document.querySelector('.next-income-card');
    if (!tarjeta || refugio) return;
    refugio = document.createElement('div');
    refugio.id = 'refugioIngreso';
    refugio.hidden = true;
    document.body.appendChild(refugio);
    refugio.appendChild(tarjeta);

    // Si tocás "Ver calendario financiero" desde el menú, la página se cierra.
    const atajo = tarjeta.querySelector('.calendar-shortcut');
    if (atajo) atajo.addEventListener('click', cerrarPagina);
  }

  function devolverTarjetaIngreso() {
    const tarjeta = document.querySelector('.next-income-card');
    if (!tarjeta || !refugio || tarjeta.parentNode === refugio) return;
    const detalle = tarjeta.querySelector('details.inicio-fecha');
    if (detalle) detalle.open = false;
    refugio.appendChild(tarjeta);
  }

  function paginaIngreso(cuerpo) {
    const tarjeta = refugio && refugio.querySelector('.next-income-card');
    if (!tarjeta) return;
    const detalle = tarjeta.querySelector('details.inicio-fecha');
    if (detalle) detalle.open = true;
    cuerpo.appendChild(tarjeta);
    if (typeof actualizarPantallaIngreso === 'function') actualizarPantallaIngreso();
  }

  function paginaConfiguraciones(cuerpo) {
    if (window.mftIa) {
      cuerpo.appendChild(ajuste(
        'Asistente con IA',
        () => window.mftIa.configurada() ? 'Conectado a tu Worker. Tocá para cambiar los datos.' : 'Sin conectar: responde con reglas básicas. Tocá para conectarlo.',
        () => { window.mftIa.configurar(); }
      ));
    }

    if (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform() && window.mftAvisos) {
      cuerpo.appendChild(ajuste(
        'Avisos y notificaciones',
        () => 'Elegí qué avisos querés recibir: vencimientos, presupuestos, metas y más.',
        () => { abrirPagina('Avisos y notificaciones', paginaAvisos); return null; }
      ));
    }

    cuerpo.appendChild(ajuste(
      'Lecciones de educación financiera',
      () => 'Tocá para volver a empezar el progreso de las lecciones.',
      () => {
        if (!confirm('¿Borrar todo el progreso de las lecciones?')) return;
        try {
          localStorage.removeItem('mftLeccionesVistas');
          localStorage.removeItem('mftAprender_v1');
        } catch (e) { /* sin almacenamiento */ }
        location.reload();
      }
    ));

  }

  function paginaAvisos(cuerpo) {
    const A = window.mftAvisos;
    const nota = document.createElement('p');
    nota.innerHTML = '<small>Las notificaciones llegan aunque la app esté cerrada. Cada tipo se puede apagar por separado.</small>';
    cuerpo.appendChild(nota);

    configAvisos(cuerpo);
    A.tipos.forEach(t => {
      cuerpo.appendChild(ajuste(
        t.nombre,
        () => (A.activo(t.id) ? '🔔 Activado · ' : '🔕 Desactivado · ') + t.desc,
        () => { A.alternar(t.id); return null; }
      ));
    });

    cuerpo.appendChild(ajuste(
      'Enviar un aviso de prueba',
      () => 'Tocá y en unos segundos tiene que llegarte una notificación.',
      () => {
        A.probar().then(motivo => {
          if (motivo) alert('No se pudo enviar.\n\n' + motivo);
        });
        return 'Enviando… mirá la barra de notificaciones.';
      }
    ));
  }

  function paginaDatos(cuerpo) {
    const p = document.createElement('p');
    p.innerHTML = '<small>Tus datos viven solo en este dispositivo. Exportá un backup antes de borrar o cambiar de teléfono.</small>';
    cuerpo.appendChild(p);

    const ultimo = () => {
      let f = '';
      try { f = localStorage.getItem('mftUltimoBackup') || ''; } catch (e) {}
      if (!f) return 'Todavía no hiciste ningún backup.';
      const d = new Date(f);
      return 'Último backup: ' + d.toLocaleDateString('es-AR') + ' ' + d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
    };

    cuerpo.appendChild(ajuste(
      'Exportar backup',
      () => ultimo() + ' Toca para guardar un archivo con todos tus datos.',
      () => {
        const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
        const copia = {
          version: 1,
          fecha: new Date().toISOString(),
          datos: get('misFinanzasTracker'),
          aprender: get('mftAprender_v1'),
          nombre: get('mftNombre'),
          voz: get('mftVoz'),
          ingreso: get('mftIngresoEstimado'),
          foto: get('mftFoto')
        };
        const nombre = 'mis-finanzas-backup-' + new Date().toISOString().slice(0, 10) + '.json';
        const texto = JSON.stringify(copia);
        const marcar = () => {
          try { localStorage.setItem('mftUltimoBackup', new Date().toISOString()); } catch (e) {}
          if (window.mftRecordatorioBackup) window.mftRecordatorioBackup();
        };
        const descargar = () => {
          const blob = new Blob([texto], { type: 'application/json' });
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = nombre;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(a.href), 1000);
          marcar();
        };
        // En el celular se abre el menú de compartir (Drive, WhatsApp, Archivos...); si no, se descarga.
        try {
          const archivo = new File([texto], nombre, { type: 'application/json' });
          if (navigator.canShare && navigator.canShare({ files: [archivo] })) {
            navigator.share({ files: [archivo], title: 'Backup WalletRoutine' })
              .then(marcar)
              .catch(e => { if (!e || e.name !== 'AbortError') descargar(); });
            return 'Elegí dónde guardar el backup (Drive, WhatsApp, Archivos...).';
          }
        } catch (e) { /* sin compartir: se descarga */ }
        descargar();
        return 'Listo: se descargó el backup.';
      }
    ));

    cuerpo.appendChild(ajuste(
      'Importar backup',
      () => 'Reemplaza tus datos actuales por los de un archivo.',
      () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'application/json,.json';
        input.addEventListener('change', () => {
          const archivo = input.files && input.files[0];
          if (!archivo) return;
          const lector = new FileReader();
          lector.onload = () => {
            try {
              const copia = JSON.parse(lector.result);
              if (!copia || copia.version !== 1 || !copia.datos) throw new Error('formato');
              JSON.parse(copia.datos);
              if (!confirm('Esto reemplaza TODOS tus datos actuales. ¿Continuar?')) return;
              localStorage.setItem('misFinanzasTracker', copia.datos);
              if (copia.aprender) localStorage.setItem('mftAprender_v1', copia.aprender);
              if (copia.nombre) localStorage.setItem('mftNombre', copia.nombre);
              if (copia.voz) localStorage.setItem('mftVoz', copia.voz);
              if (copia.ingreso) localStorage.setItem('mftIngresoEstimado', copia.ingreso);
              if (copia.foto) localStorage.setItem('mftFoto', copia.foto);
              localStorage.setItem('mftUltimoBackup', new Date().toISOString());
              location.reload();
            } catch (e) {
              alert('El archivo no es un backup válido.');
            }
          };
          lector.readAsText(archivo);
        });
        input.click();
      }
    ));
    cuerpo.appendChild(ajuste(
      'Borrar todos mis datos',
      () => 'Empezás de cero. No se puede deshacer.',
      () => {
        if (!confirm('Vas a borrar TODOS tus datos: movimientos, deudas, metas, sobres y progreso. Esto no se puede deshacer.\n\n¿Ya exportaste un backup?')) return;
        if (!confirm('Última confirmación: ¿borrar todo y empezar de cero?')) return;
        try {
          localStorage.removeItem('misFinanzasTracker');
          localStorage.removeItem('mftAprender_v1');
          localStorage.removeItem('mftLeccionesVistas');
        } catch (e) { /* sin almacenamiento */ }
        location.reload();
      }
    ));
  }

  function paginaPrivacidad(cuerpo) {
    cuerpo.innerHTML =
      '<p><small>Última actualización: 28/11/2026</small></p>' +
      '<h4>Qué datos guarda la app</h4>' +
      '<p>Tus movimientos, deudas, cuotas, metas, presupuestos, tu nombre y tus preferencias se guardan solo en este dispositivo. No hay cuenta ni servidor propio, y los datos no tienen un cifrado adicional.</p>' +
      '<h4>Asistente con IA (opcional)</h4>' +
      '<p>Si lo conectás, cada pregunta envía a tu servicio de IA un resumen de tus finanzas (dinero disponible, deudas y cuotas, categorías de gasto, metas y tus últimos movimientos) para generar la respuesta. Si preferís no enviar esos datos, no lo conectes: sin conexión el asistente responde con reglas básicas y no envía nada.</p>' +
      '<h4>Comprobantes</h4>' +
      '<p>Cuando subís o compartís la foto de un comprobante, la imagen se envía a tu servicio de IA para leer el importe, la fecha y el concepto. La imagen no se guarda en la app. Necesita el asistente con IA conectado.</p>' +
      '<h4>Voz</h4>' +
      '<p>El dictado usa el micrófono del teclado de tu teléfono. La lectura en voz alta de Salvador usa la voz del dispositivo y es opcional.</p>' +
      '<h4>Tus decisiones</h4>' +
      '<p>Podés exportar o borrar tus datos desde «Mis datos y backup», o desinstalar la app. Cuidá el acceso a tu dispositivo, porque quien lo use puede ver tus finanzas.</p>';
  }


  // ------------------------------------------------------------------
  // Páginas nuevas: Gastos fijos, Exportar, Ayuda, Novedades
  // ------------------------------------------------------------------
  const escH = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad2 = n => String(n).padStart(2, '0');

  function paginaGastosFijos(cuerpo) {
    if (!Array.isArray(datos.fijos)) datos.fijos = [];
    const nota = document.createElement('p');
    nota.innerHTML = '<small>Cargá lo que pagás todos los meses (alquiler, Netflix, gimnasio…). La app lo anota sola el día que corresponde y lo descuenta de tu «plata libre» antes de que llegue.</small>';
    cuerpo.appendChild(nota);

    const lista = document.createElement('div');
    cuerpo.appendChild(lista);

    const total = datos.fijos.filter(f => f.activo !== false).reduce((t, f) => t + (Number(f.importe) || 0), 0);
    const pintar = () => {
      lista.innerHTML = '';
      if (!datos.fijos.length) {
        lista.innerHTML = '<p class="gf-vacio">Todavía no cargaste ninguno.</p>';
      }
      datos.fijos.slice().sort((a, b) => a.dia - b.dia).forEach(f => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ajuste gf-item' + (f.activo === false ? ' gf-pausado' : '');
        const emo = (window.mftIconos && f.categoria) ? window.mftIconos.emoCat(f.categoria) : '🔁';
        b.innerHTML = `<span><b>${emo} ${escH(f.nombre)}</b><small>Día ${f.dia} de cada mes · ${escH(f.categoria || 'Sin categoría')}${f.activo === false ? ' · pausado' : ''}</small></span><span class="gf-imp">${formato(f.importe)}</span>`;
        b.addEventListener('click', () => formularioFijo(f.id));
        lista.appendChild(b);
      });
      const t = datos.fijos.filter(f => f.activo !== false).reduce((x, f) => x + (Number(f.importe) || 0), 0);
      resumen.innerHTML = datos.fijos.length ? `Total por mes: <b>${formato(t)}</b>` : '';
    };
    const resumen = document.createElement('p');
    resumen.className = 'gf-total';
    cuerpo.insertBefore(resumen, lista);

    const nuevo = document.createElement('button');
    nuevo.type = 'button';
    nuevo.className = 'gf-nuevo';
    nuevo.textContent = '＋ Agregar gasto fijo';
    nuevo.addEventListener('click', () => formularioFijo(null));
    cuerpo.appendChild(nuevo);
    pintar();

    function formularioFijo(id) {
      const f = id ? datos.fijos.find(x => x.id === id) : null;
      const cats = (typeof CATEGORIAS !== 'undefined' ? CATEGORIAS : []);
      cuerpo.innerHTML = '';
      const sel = (arr, v) => arr.map(c => `<option value="${escH(c)}"${c === v ? ' selected' : ''}>${escH(c)}</option>`).join('');
      const w = document.createElement('div');
      w.className = 'gf-form';
      w.innerHTML =
        `<label>Nombre<input id="gfN" type="text" maxlength="30" placeholder="Ej: Alquiler" value="${escH(f ? f.nombre : '')}"></label>` +
        `<label>Importe<input id="gfI" type="text" inputmode="decimal" placeholder="0" value="${f ? f.importe : ''}"></label>` +
        `<label>Día del mes (1 a 28)<input id="gfD" type="number" min="1" max="28" value="${f ? f.dia : ''}"></label>` +
        `<label>Categoría<select id="gfC">${sel(cats, f ? f.categoria : cats[0])}</select></label>` +
        `<label>Subcategoría<select id="gfS"></select></label>` +
        '<div class="gf-acc"><button type="button" class="gf-guardar">Guardar</button>' +
        (f ? `<button type="button" class="gf-pausa">${f.activo === false ? 'Reactivar' : 'Pausar'}</button><button type="button" class="gf-borrar">Eliminar</button>` : '') +
        '<button type="button" class="gf-volver">Cancelar</button></div>' +
        '<p class="gf-msg"></p>';
      cuerpo.appendChild(w);
      const subs = () => {
        const c = w.querySelector('#gfC').value;
        const arr = (typeof SUBCATEGORIAS !== 'undefined' && SUBCATEGORIAS[c]) || ['Otros'];
        w.querySelector('#gfS').innerHTML = sel(arr, f ? f.subcategoria : '');
      };
      w.querySelector('#gfC').addEventListener('change', subs); subs();
      const volver = () => { cuerpo.innerHTML = ''; paginaGastosFijos(cuerpo); };
      w.querySelector('.gf-volver').addEventListener('click', volver);
      w.querySelector('.gf-guardar').addEventListener('click', () => {
        const nombre = w.querySelector('#gfN').value.trim();
        const imp = parseFloat(String(w.querySelector('#gfI').value).replace(/\./g, '').replace(',', '.'));
        const dia = Math.round(Number(w.querySelector('#gfD').value));
        const msg = w.querySelector('.gf-msg');
        if (!nombre) { msg.textContent = 'Escribí un nombre.'; return; }
        if (!(imp > 0)) { msg.textContent = 'Poné un importe válido.'; return; }
        if (!(dia >= 1 && dia <= 28)) { msg.textContent = 'El día tiene que ser de 1 a 28.'; return; }
        const cat = w.querySelector('#gfC').value, sub = w.querySelector('#gfS').value;
        if (f) { Object.assign(f, { nombre, importe: imp, dia, categoria: cat, subcategoria: sub }); }
        else {
          const hoy = fechaLocal(); const mes = hoy.slice(0, 7);
          const ant = fechaLocal(new Date(new Date().getFullYear(), new Date().getMonth() - 1, 15)).slice(0, 7);
          // Si el día de este mes ya pasó, se asume que ya lo anotaste y arranca el mes que viene.
          datos.fijos.push({ id: 'f' + Date.now(), nombre, importe: imp, dia, categoria: cat, subcategoria: sub, activo: true, ultimo: dia <= Number(hoy.slice(8, 10)) ? mes : ant });
        }
        guardar(); procesarFijos(); volver();
      });
      const pa = w.querySelector('.gf-pausa');
      if (pa) pa.addEventListener('click', () => { f.activo = f.activo === false; guardar(); volver(); });
      const bo = w.querySelector('.gf-borrar');
      if (bo) bo.addEventListener('click', () => {
        if (!confirm('¿Eliminar «' + f.nombre + '»? Los movimientos ya anotados se quedan.')) return;
        datos.fijos = datos.fijos.filter(x => x.id !== f.id); guardar(); volver();
      });
    }
  }

  // Anota solo los gastos fijos que ya vencieron (se llama al abrir la app y al volver a ella).
  function procesarFijos() {
    if (!Array.isArray(datos.fijos) || !datos.fijos.length) return;
    const hoy = fechaLocal();
    const mesHoy = hoy.slice(0, 7);
    const sig = m => { const [a, n] = m.split('-').map(Number); return n === 12 ? (a + 1) + '-01' : a + '-' + pad2(n + 1); };
    let cambio = false;
    datos.fijos.forEach(f => {
      if (f.activo === false) return;
      let m = sig(f.ultimo || mesHoy);
      let vueltas = 0;
      while (m <= mesHoy && vueltas++ < 12) {
        const dia = f.dia;
        const iso = m + '-' + pad2(dia);
        if (iso > hoy) break;
        const importe = Number(f.importe) || 0;
        datos.disponible = redondear(datos.disponible - importe);
        if (iso === hoy) datos.gastosHoy = (Number(datos.gastosHoy) || 0) + importe;
        registrarMovimiento(f.nombre, importe, 'gasto', f.categoria || '', f.subcategoria || '');
        const mv = datos.movimientos[0];
        mv.fechaISO = iso;
        mv.fecha = new Date(iso + 'T12:00:00').toLocaleDateString('es-AR');
        mv.fijoId = f.id;
        f.ultimo = m;
        cambio = true;
        m = sig(m);
      }
    });
    if (cambio) guardar();
  }
  // Los fijos que faltan anotar entre hoy y el cobro (para «Tu plata libre»)
  window.mftFijosPendientes = function (hastaISO) {
    if (!Array.isArray(datos.fijos)) return [];
    const hoy = fechaLocal();
    const out = [];
    datos.fijos.forEach(f => {
      if (f.activo === false) return;
      let [a, n] = hoy.slice(0, 7).split('-').map(Number);
      for (let k = 0; k < 3; k++) {
        const m = a + '-' + pad2(n);
        const iso = m + '-' + pad2(f.dia);
        if (iso > hoy && iso <= hastaISO && (!f.ultimo || m > f.ultimo)) out.push({ nombre: f.nombre, importe: Number(f.importe) || 0, fecha: iso });
        n++; if (n > 12) { n = 1; a++; }
      }
    });
    return out;
  };
  window.mftProcesarFijos = procesarFijos;
  setTimeout(() => { try { procesarFijos(); } catch (e) {} }, 900);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { try { procesarFijos(); } catch (e) {} } });

  function csvMes() {
    const mes = obtenerMes();
    const movs = datos.movimientos.filter(m => (m.fechaISO || '').slice(0, 7) === mes).slice().sort((a, b) => (a.fechaISO < b.fechaISO ? -1 : 1));
    const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const num = v => String(Number(v) || 0).replace('.', ',');
    const filas = [['Fecha', 'Tipo', 'Descripción', 'Categoría', 'Subcategoría', 'Importe'].map(q).join(';')];
    let ing = 0, gas = 0;
    movs.forEach(m => {
      if (m.tipo === 'ingreso') ing += Number(m.importe) || 0;
      else if (m.tipo === 'gasto') gas += Number(m.importe) || 0;
      filas.push([m.fechaISO, m.tipo, m.nombre, m.categoria || '', m.subcategoria || '', num(m.importe)].map(q).join(';'));
    });
    filas.push('');
    filas.push(['', '', 'Ingresos del mes', '', '', num(ing)].map(q).join(';'));
    filas.push(['', '', 'Gastos del mes', '', '', num(gas)].map(q).join(';'));
    filas.push(['', '', 'Balance', '', '', num(ing - gas)].map(q).join(';'));
    return { texto: '\ufeff' + filas.join('\r\n'), mes, n: movs.length, ing, gas };
  }
  function resumenTexto() {
    const r = csvMes();
    const porCat = {};
    datos.movimientos.filter(m => m.tipo === 'gasto' && (m.fechaISO || '').slice(0, 7) === r.mes).forEach(m => { const c = m.categoria || 'Otros'; porCat[c] = (porCat[c] || 0) + (Number(m.importe) || 0); });
    const top = Object.entries(porCat).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([c, v]) => '• ' + c + ': ' + formato(v)).join('\n');
    return 'Resumen de ' + nombreMes(r.mes) + '\nIngresos: ' + formato(r.ing) + '\nGastos: ' + formato(r.gas) + '\nBalance: ' + formato(r.ing - r.gas) + (top ? '\n\nGastos por categoría:\n' + top : '');
  }
  function paginaExportar(cuerpo) {
    const p = document.createElement('p');
    p.innerHTML = '<small>Exporta los movimientos del mes actual (' + escH(nombreMes(obtenerMes())) + '). El archivo se abre directo en Excel o Google Sheets.</small>';
    cuerpo.appendChild(p);
    cuerpo.appendChild(ajuste('Exportar a Excel (.csv)', () => 'Todos los movimientos del mes, con ingresos, gastos y balance.', () => {
      const r = csvMes();
      if (!r.n) return 'Este mes todavía no tiene movimientos.';
      const nombre = 'walletroutine-' + r.mes + '.csv';
      const descargar = () => {
        const blob = new Blob([r.texto], { type: 'text/csv;charset=utf-8' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre;
        document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      };
      try {
        const f = new File([r.texto], nombre, { type: 'text/csv' });
        if (navigator.canShare && navigator.canShare({ files: [f] })) {
          navigator.share({ files: [f], title: 'WalletRoutine ' + r.mes }).catch(e => { if (!e || e.name !== 'AbortError') descargar(); });
          return 'Elegí dónde guardarlo (Drive, WhatsApp, Archivos…).';
        }
      } catch (e) { /* se descarga */ }
      descargar();
      return 'Listo: se descargó el archivo.';
    }));
    cuerpo.appendChild(ajuste('Exportar a PDF', () => 'Un informe prolijo del mes: resumen, categorías y todos los movimientos.', () => { if (window.mftPDF) window.mftPDF(obtenerMes()); return null; }));
    cuerpo.appendChild(ajuste('Compartir resumen del mes', () => 'Un texto corto con ingresos, gastos y las categorías que más pesaron.', () => {
      const t = resumenTexto();
      if (navigator.share) { navigator.share({ text: t }).catch(() => {}); return null; }
      try { navigator.clipboard.writeText(t); return 'Copiado: pegalo donde quieras.'; } catch (e) { alert(t); return null; }
    }));
  }

  function paginaAyuda(cuerpo) {
    cuerpo.innerHTML =
      '<h4>Lo básico</h4><p>Tocá <b>＋</b> para anotar un gasto o ingreso. Todo se descuenta de tu dinero disponible.</p>' +
      '<h4>Tu plata libre</h4><p>Es lo que te queda hasta el cobro después de pagar las cuotas y los gastos fijos que vencen antes.</p>' +
      '<h4>Gastos fijos</h4><p>Cargalos una vez en el menú y la app los anota sola cada mes.</p>' +
      '<h4>Deudas y metas</h4><p>Cargá cada deuda con sus cuotas y la app te avisa antes de que venzan. En Objetivos armás metas de ahorro.</p>' +
      '<h4>Salvador</h4><p>Tu asistente: preguntale cómo llegar al cobro, qué mover o qué gasto recortar.</p>' +
      '<h4>Ocultar montos</h4><p>Actívalo en el menú para que nadie vea tus números si mirás la app en público.</p>' +
      '<p><button type="button" class="gf-nuevo" id="ayTour">Ver el tutorial</button></p>';
    const t = cuerpo.querySelector('#ayTour');
    t.addEventListener('click', () => { cerrarPagina(); setTimeout(() => window.mftTutorial && window.mftTutorial.abrir(), 100); });
  }

  const VERSION = '1.80 (build 80)';
  function paginaAcerca(cuerpo) {
    cuerpo.innerHTML =
      '<h4>WalletRoutine</h4>' +
      '<p>Registrá gastos e ingresos, controlá cuotas y deudas, armá metas y consultá a Salvador, un asistente que te ayuda a llegar al próximo cobro y a organizar tus deudas.</p>' +
      '<p>Tus datos viven en este dispositivo.</p>' +
      '<h4>Novedades</h4>' +
      '<p>• Menú reorganizado<br>• Gastos fijos que se anotan solos<br>• Avisos configurables (días y hora)<br>• Ocultar montos<br>• Exportar el mes a Excel<br>• «Tu plata libre» en Inicio y pestañas deslizantes</p>' +
      '<p><small>Versión ' + VERSION + '</small></p>';
  }

  // Ocultar montos: tapa los números con puntos hasta que lo vuelvas a apagar.
  const Ocultar = (function () {
    const RX = /\$\s?-?\d[\d.,]*/g;
    const orig = new Map();
    let activo = false;
    function enmascarar(raiz) {
      const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, {
        acceptNode: n => {
          const pt = n.parentNode && n.parentNode.nodeName;
          if (pt === 'SCRIPT' || pt === 'STYLE' || pt === 'TEXTAREA' || pt === 'OPTION') return NodeFilter.FILTER_REJECT;
          RX.lastIndex = 0;
          return RX.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
        }
      });
      const nodos = []; let n; while ((n = w.nextNode())) nodos.push(n);
      nodos.forEach(t => { if (!orig.has(t)) orig.set(t, t.nodeValue); t.nodeValue = t.nodeValue.replace(RX, '$ ••••'); });
    }
    let reloj = null, clic = null;
    function pasada() { if (activo) { try { enmascarar(document.body); } catch (e) {} } }
    function mirar() {
      if (reloj) return;
      reloj = setInterval(pasada, 450);
      clic = () => { setTimeout(pasada, 40); setTimeout(pasada, 260); };
      document.addEventListener('click', clic, true);
    }
    function poner(v) {
      activo = !!v;
      try { localStorage.setItem('mftOcultar', activo ? '1' : '0'); } catch (e) {}
      document.documentElement.classList.toggle('montos-ocultos', activo);
      if (activo) { enmascarar(document.body); mirar(); }
      else {
        if (reloj) { clearInterval(reloj); reloj = null; document.removeEventListener('click', clic, true); }
        orig.forEach((v2, t) => { if (t.isConnected) t.nodeValue = v2; });
        orig.clear();
        try { actualizar(); } catch (e) {}
      }
    }
    return { poner, esta: () => activo };
  })();
  window.mftOcultar = Ocultar;
  try { if (localStorage.getItem('mftOcultar') === '1') setTimeout(() => Ocultar.poner(true), 3600); } catch (e) {}

  // Config de avisos (se suma a la lista de tipos)
  function configAvisos(cuerpo) {
    const ciclo = (clave, valores, def) => {
      const v = Number(localStorage.getItem(clave)) || def;
      const i = valores.indexOf(v);
      const nuevo = valores[(i + 1) % valores.length];
      try { localStorage.setItem(clave, String(nuevo)); } catch (e) {}
      try { window.mftAvisos.reprogramar(); } catch (e) {}
    };
    const dias = [1, 2, 3, 5, 7];
    const horas = [7, 8, 9, 10, 12, 18, 20];
    const gd = () => Number(localStorage.getItem('mftAvisosDias')) || 1;
    const gh = () => Number(localStorage.getItem('mftAvisosHora')) || 9;
    cuerpo.appendChild(ajuste('Avisarme antes del vencimiento', () => gd() + (gd() === 1 ? ' día' : ' días') + ' antes · tocá para cambiar', () => { ciclo('mftAvisosDias', dias, 1); return null; }));
    cuerpo.appendChild(ajuste('Hora de los avisos de cuotas', () => gh() + ':00 · tocá para cambiar', () => { ciclo('mftAvisosHora', horas, 9); return null; }));
  }

  const MENU = [
    { icono: '💰', texto: 'Editar dinero disponible', abrir: () => abrirEditorSaldo() },
    { icono: '🏷️', texto: 'Categorías', abrir: () => window.mftAbrirCategorias && window.mftAbrirCategorias() },
    { icono: '📊', texto: 'Presupuestos mensuales', abrir: () => abrirPresupuestos() },
    { icono: '👛', texto: 'Mis cuentas y dólares', abrir: () => window.mftX && window.mftX.pagina('cuentas') },
    { icono: '🔁', texto: 'Gastos fijos', abrir: () => abrirPagina('Gastos fijos', paginaGastosFijos) },
    { icono: '🔔', texto: 'Avisos y notificaciones', soloApp: true, abrir: () => abrirPagina('Avisos y notificaciones', paginaAvisos) },
    { icono: '🔐', texto: 'PIN de acceso', abrir: () => window.mftPin && window.mftPin.configurar() },
    { icono: '📦', texto: 'Mis datos y backup', abrir: () => abrirPagina('Mis datos y backup', paginaDatos) },
    { icono: '📆', texto: 'Cierre del mes', abrir: () => window.mftX && window.mftX.pagina('cierre') },
    { icono: '🧠', texto: 'Resumen y hábitos', abrir: () => window.mftX && window.mftX.pagina('habitos') },
    { icono: '🧾', texto: 'Tickets guardados', abrir: () => window.mftX && window.mftX.pagina('tickets') },
    { icono: '📤', texto: 'Exportar el mes', abrir: () => abrirPagina('Exportar el mes', paginaExportar) },
    { icono: '⚙️', texto: 'Configuraciones', abrir: () => abrirPagina('Configuraciones', paginaConfiguraciones) },
    { icono: '💡', texto: 'Cómo funciona la app', abrir: () => abrirPagina('Ayuda', paginaAyuda) },
    { icono: '🔒', texto: 'Política de privacidad', abrir: () => abrirPagina('Política de privacidad', paginaPrivacidad) },
    { icono: 'ℹ️', texto: 'Versión y novedades', abrir: () => abrirPagina('Versión y novedades', paginaAcerca) }
  ];

  // ------------------------------------------------------------------
  // Menú lateral (☰)
  // ------------------------------------------------------------------

  let menu = null;

  function cerrarMenu() {
    if (menu) menu.classList.remove('abierto');
  }

  function armarMenu() {
    menu = document.createElement('div');
    menu.className = 'menu-fondo';
    menu.innerHTML =
      '<nav class="menu-panel" aria-label="Menú">' +
      '<div class="menu-cab"><div><b>WalletRoutine</b><small>Tus finanzas, bajo control</small></div>' +
      '<div class="menu-resumen" id="menuResumen"></div></div>' +
      '<div class="menu-lista"></div>' +
      '<div class="menu-pie">Tus datos se guardan en este dispositivo.</div>' +
      '</nav>';

    const lista = menu.querySelector('.menu-lista');

    MENU.forEach(o => {
      if (o.soloApp && !(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform())) return;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'menu-op';
      b.innerHTML = `<i>${o.icono}</i><span>${o.texto}</span>`;
      b.addEventListener('click', () => {
        cerrarMenu();
        setTimeout(o.abrir, 0);
      });
      lista.appendChild(b);
    });

    // Apariencia: claro / oscuro (se guarda en este dispositivo)
    const esOscuro = () => document.documentElement.getAttribute('data-tema') === 'oscuro';
    const tema = document.createElement('button');
    tema.type = 'button';
    tema.className = 'menu-op menu-tema';
    tema.innerHTML =
      '<i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/></svg></i>' +
      '<span>Modo oscuro</span><em class="menu-switch"><u></u></em>';
    const pintarTema = () => tema.classList.toggle('activo', esOscuro());
    tema.addEventListener('click', () => {
      const nuevo = esOscuro() ? 'claro' : 'oscuro';
      if (nuevo === 'oscuro') document.documentElement.setAttribute('data-tema', 'oscuro');
      else document.documentElement.removeAttribute('data-tema');
      try { localStorage.setItem('mftTema', nuevo); } catch (e) {}
      pintarTema();
      try { if (typeof actualizar === 'function') actualizar(); } catch (e) {}
    });
    pintarTema();
    lista.insertBefore(tema, lista.firstChild);

    // Salvador habla (lee las respuestas en voz alta)
    {
      const voz = document.createElement('button');
      voz.type = 'button';
      voz.className = 'menu-op menu-tema';
      voz.innerHTML =
        '<i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Z"/><path d="M15.5 9a4 4 0 0 1 0 6"/><path d="M18 6.5a8 8 0 0 1 0 11"/></svg></i>' +
        '<span>Salvador habla</span><em class="menu-switch"><u></u></em>';
      const pintarVoz = () => voz.classList.toggle('activo', !!(window.mftVoz && window.mftVoz.activa()));
      voz.addEventListener('click', () => {
        if (!window.mftVoz) { alert('No se cargó voz.js. Revisá que el archivo esté en la misma carpeta que index.html y recargá.'); return; }
        if (!window.mftVoz.disponible) { alert('Este navegador o dispositivo no tiene voz disponible para leer en voz alta.'); return; }
        window.mftVoz.alternar(); pintarVoz();
      });
      pintarVoz();
      lista.insertBefore(voz, tema.nextSibling);
    }

    // Ocultar montos
    {
      const oc = document.createElement('button');
      oc.type = 'button';
      oc.className = 'menu-op menu-tema';
      oc.innerHTML = '<i>🙈</i><span>Ocultar montos</span><em class="menu-switch"><u></u></em>';
      const pintarOc = () => oc.classList.toggle('activo', window.mftOcultar.esta());
      oc.addEventListener('click', () => { window.mftOcultar.poner(!window.mftOcultar.esta()); pintarOc(); });
      pintarOc();
      lista.appendChild(oc);
    }

    // Nombre para el saludo (se guarda en este dispositivo)
    const fila = document.createElement('div');
    fila.className = 'menu-op menu-nombre';
    fila.innerHTML =
      '<button type="button" class="menu-foto" aria-label="Elegir foto de perfil"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg><b><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12h14"/></svg></b></button>' +
      '<input type="text" maxlength="24" placeholder="Tu nombre" aria-label="Tu nombre" autocomplete="given-name">' +
      '<input type="file" accept="image/*" hidden class="menu-foto-archivo">';
    const campoNombre = fila.querySelector('input[type="text"]');
    const botonFoto = fila.querySelector('.menu-foto');
    const archivoFoto = fila.querySelector('.menu-foto-archivo');
    botonFoto.addEventListener('click', () => archivoFoto.click());
    archivoFoto.addEventListener('change', () => {
      const f = archivoFoto.files && archivoFoto.files[0];
      archivoFoto.value = '';
      if (!f) return;
      guardarFoto(f);
    });
    try { campoNombre.value = localStorage.getItem('mftNombre') || ''; } catch (e) {}
    campoNombre.addEventListener('input', () => {
      try { localStorage.setItem('mftNombre', campoNombre.value.trim()); } catch (e) {}
      pintarSaludo();
    });
    lista.insertBefore(fila, lista.firstChild);

    // Secciones del menú: Tu plata / La app / Ayuda
    const SEC = {
      'Editar dinero disponible': 'Organizar', 'Categorías': 'Organizar', 'Presupuestos mensuales': 'Organizar', 'Gastos fijos': 'Organizar', 'Mis cuentas y dólares': 'Organizar',
      'Avisos y notificaciones': 'Avisos y seguridad', 'PIN de acceso': 'Avisos y seguridad', 'Ocultar montos': 'Avisos y seguridad',
      'Mis datos y backup': 'Tus datos', 'Exportar el mes': 'Tus datos', 'Resumen y hábitos': 'Tus datos', 'Cierre del mes': 'Tus datos', 'Tickets guardados': 'Tus datos'
    };
    const ordenSec = ['Organizar', 'Avisos y seguridad', 'Tus datos', 'La app'];
    const ops = [...lista.querySelectorAll('.menu-op:not(.menu-nombre)')];
    ops.forEach(o => { const t = (o.querySelector('span') || {}).textContent; o.dataset.sec = SEC[t] || 'La app'; });
    ordenSec.forEach(nombre => {
      const grupo = ops.filter(o => o.dataset.sec === nombre);
      if (!grupo.length) return;
      const h = document.createElement('div');
      h.className = 'menu-sec';
      h.textContent = nombre;
      lista.appendChild(h);
      grupo.forEach(o => lista.appendChild(o));
    });

    menu.addEventListener('click', e => { if (e.target === menu) cerrarMenu(); });
    document.body.appendChild(menu);
  }

  function pintarSaludo() {
    const h = document.querySelector('#pantallaInicio .welcome-row h1');
    if (!h) return;
    let n = '';
    try { n = (localStorage.getItem('mftNombre') || '').trim(); } catch (e) {}
    h.textContent = n ? 'Hola, ' + n : 'Hola';
    try { if (window.mftIniRefrescar) window.mftIniRefrescar(); } catch (e) {}
    try { aplicarFoto(); } catch (e) {}
    try { saludo(); } catch (e) {}
  }
  window.mftPintarSaludo = pintarSaludo;
  pintarSaludo();

  function pintarResumenMenu() {
    const caja = document.getElementById('menuResumen');
    if (!caja) return;
    try {
      caja.innerHTML =
        '<button type="button" data-t="saldo"><small>Disponible ✎</small><b>' + formato(datos.disponible) + '</b></button>' +
        '<button type="button" data-t="ingreso"><small>Próximo ingreso ✎</small><b>' + (datos.fechaProximoIngreso ? (datos.fechaProximoIngreso.slice(8, 10) + '/' + datos.fechaProximoIngreso.slice(5, 7)) : '—') + '</b></button>';
      caja.querySelector('[data-t="saldo"]').addEventListener('click', () => { cerrarMenu(); setTimeout(() => abrirEditorSaldo(), 0); });
      caja.querySelector('[data-t="ingreso"]').addEventListener('click', () => { cerrarMenu(); setTimeout(() => abrirPagina('Próximo ingreso', paginaIngreso), 0); });
      if (window.mftOcultar && window.mftOcultar.esta()) caja.querySelectorAll('b').forEach(x => { if (x.textContent.charAt(0) === '$') x.textContent = '$ ••••'; });
    } catch (e) { caja.innerHTML = ''; }
  }

  function abrirMenu() {
    if (!menu) armarMenu();
    pintarResumenMenu();
    menu.classList.add('abierto');
  }

  function armarBotonMenu() {
    const barra = document.querySelector('.topbar');
    if (!barra || barra.querySelector('.menu-btn')) return;

    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'menu-btn';
    b.setAttribute('aria-label', 'Abrir menú');
    b.innerHTML = HAMBURGUESA;
    b.addEventListener('click', abrirMenu);
    barra.appendChild(b);
  }

  // ------------------------------------------------------------------
  // "Cobrás en X días" dentro de la tarjeta "Podés gastar por día"
  // ------------------------------------------------------------------

  function lineaCobro() {
    const copia = document.querySelector('.daily-copy');
    if (!copia) return;

    let linea = document.getElementById('mftLineaCobro');
    if (!linea) {
      linea = document.createElement('small');
      linea.id = 'mftLineaCobro';
      copia.appendChild(linea);
    }

    const dias = Number(datos.diasRestantes);
    linea.textContent = !Number.isFinite(dias) ? ''
      : dias === 0 ? '🗓️ Cobrás hoy'
      : dias === 1 ? '🗓️ Cobrás mañana'
      : `🗓️ Cobrás en ${dias} días`;
  }

  // Los menús ⋯ (movimientos y deudas) se cierran al tocar afuera o al elegir una opción.
  function cerrarMenusMas(e) {
    document.querySelectorAll('details.mov-mas[open], details.debt-mas[open]').forEach(d => {
      if (!d.contains(e.target) || e.target.closest('.mov-mas-lista button, .debt-mas-lista button')) {
        d.removeAttribute('open');
      }
    });
  }

  // ------------------------------------------------------------------
  // Título de la cabecera según la pantalla y fecha de cobro plegable
  // ------------------------------------------------------------------

  const TITULOS = { gastos: 'Gastos', objetivos: 'Objetivos', deudas: 'Deudas', estadisticas: 'Estadísticas', calendario: 'Calendario' };

  function titularPantalla(nombre) {
    const t = document.querySelector('.topbar strong');
    if (!t) return;
    if (TITULOS[nombre]) t.textContent = TITULOS[nombre];
    else saludo();
  }

  // En Inicio, el selector de fecha de cobro queda plegado: se abre solo si querés cambiarla.
  function plegarFechaCobro() {
    const edicion = document.querySelector('.next-income-card .date-edit');
    if (!edicion || edicion.closest('details')) return;
    const etiqueta = document.querySelector('.next-income-card label[for="fechaProximoIngreso"]');

    const d = document.createElement('details');
    d.className = 'inicio-fecha';
    d.innerHTML = '<summary>Cambiar fecha de cobro</summary>';
    edicion.parentNode.insertBefore(d, etiqueta || edicion);
    if (etiqueta) d.appendChild(etiqueta);
    d.appendChild(edicion);
  }

  // ------------------------------------------------------------------
  // Inicio
  // ------------------------------------------------------------------

  // Aviso en Inicio si hay datos y el último backup tiene más de 14 días (o no existe).
  function recordatorioBackup() {
    const inicio = document.getElementById('pantallaInicio');
    const tit = inicio && inicio.querySelector('.movement-heading');
    if (!tit) return;
    let caja = document.getElementById('mftAvisoBackup');
    let hay = false, viejo = true;
    try {
      const d = JSON.parse(localStorage.getItem('misFinanzasTracker') || '{}');
      hay = (d.movimientos && d.movimientos.length) || (d.deudas && d.deudas.length);
      const f = localStorage.getItem('mftUltimoBackup');
      viejo = !f || (Date.now() - new Date(f).getTime()) > 14 * 86400000;
      const desc = localStorage.getItem('mftBackupPosponer');
      if (desc && Date.now() - Number(desc) < 3 * 86400000) viejo = false;
    } catch (e) {}
    if (!hay || !viejo) { if (caja) caja.remove(); return; }
    if (caja) return;
    caja = document.createElement('div');
    caja.id = 'mftAvisoBackup';
    caja.className = 'aviso-backup';
    caja.innerHTML = '<span><b>Guardá un backup</b><small>Tus datos viven solo en este celular.</small></span><button type="button" class="ab-ir">Guardar</button><button type="button" class="ab-x" aria-label="Más tarde">×</button>';
    caja.querySelector('.ab-ir').addEventListener('click', () => abrirPagina('Mis datos y backup', paginaDatos));
    caja.querySelector('.ab-x').addEventListener('click', () => {
      try { localStorage.setItem('mftBackupPosponer', String(Date.now())); } catch (e) {}
      caja.remove();
    });
    tit.parentNode.insertBefore(caja, tit);
  }
  window.mftRecordatorioBackup = recordatorioBackup;

  // Pantalla de carga: se muestra desde el primer instante y se desvanece al abrir la app.
  function cerrarCarga() {
    const s = document.getElementById('mftSplash');
    if (!s) return;
    const resto = Math.max(0, 4300 - (performance.now ? performance.now() : 0));
    setTimeout(() => { s.classList.add('fuera'); setTimeout(() => s.remove(), 1000); }, resto);
  }

  // ---- Foto de perfil: se achica a 256 px y se guarda en el celular ----
  function guardarFoto(archivo) {
    const url = URL.createObjectURL(archivo);
    const img = new Image();
    img.onload = () => {
      const lado = Math.min(img.width, img.height);
      const c = document.createElement('canvas');
      c.width = c.height = 256;
      c.getContext('2d').drawImage(img, (img.width - lado) / 2, (img.height - lado) / 2, lado, lado, 0, 0, 256, 256);
      URL.revokeObjectURL(url);
      try { localStorage.setItem('mftFoto', c.toDataURL('image/jpeg', 0.85)); } catch (e) { alert('No se pudo guardar la foto.'); return; }
      aplicarFoto();
    };
    img.onerror = () => { URL.revokeObjectURL(url); alert('No se pudo abrir esa imagen.'); };
    img.src = url;
  }

  function quitarFoto() {
    try { localStorage.removeItem('mftFoto'); } catch (e) {}
    aplicarFoto();
  }

  function aplicarFoto() {
    let foto = '';
    try { foto = localStorage.getItem('mftFoto') || ''; } catch (e) {}
    const fondo = foto ? 'url("' + foto + '")' : '';
    document.querySelectorAll('.ini-avatar,.menu-foto').forEach(el => {
      if (fondo) el.style.setProperty('background-image', fondo, 'important'); else el.style.removeProperty('background-image');
      el.classList.toggle('con-foto', !!foto);
    });
    const op = document.querySelector('.menu-nombre');
    if (op) {
      let q = op.querySelector('.menu-foto-quitar');
      if (foto && !q) {
        q = document.createElement('button');
        q.type = 'button';
        q.className = 'menu-foto-quitar';
        q.textContent = 'Quitar';
        q.addEventListener('click', quitarFoto);
        op.appendChild(q);
      } else if (!foto && q) q.remove();
    }
  }
  window.mftAplicarFoto = aplicarFoto;

  function iniciar() {
    cerrarCarga();
    setTimeout(aplicarFoto, 500);
    setTimeout(aplicarFoto, 1500);
    saludo();
    armarBarra();
    armarBotonRegistrar();
    armarBotonMenu();
    setTimeout(recordatorioBackup, 600);
    plegarFechaCobro();

    // La línea de cobro se actualiza cada vez que la app refresca la fecha de cobro.
    const ingresoPrevio = window.actualizarPantallaIngreso;
    if (typeof ingresoPrevio === 'function') {
      window.actualizarPantallaIngreso = function () {
        const r = ingresoPrevio.apply(this, arguments);
        try { lineaCobro(); } catch (e) { /* sin acción */ }
        return r;
      };
    }
    lineaCobro();
    document.addEventListener('click', cerrarMenusMas);
    guardarTarjetaIngreso();

    const pantallaPrevia = window.mostrarPantalla;
    if (typeof pantallaPrevia === 'function') {
      window.mostrarPantalla = function (nombre) {
        const r = pantallaPrevia.apply(this, arguments);
        titularPantalla(nombre);
        return r;
      };
    }

    const tema = document.querySelector('meta[name="theme-color"]');
    if (tema) tema.setAttribute('content', '#f5f5fb');

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') { cerrarPagina(); cerrarMenu(); cerrarHoja(); }
    });

    // Si dejás la app abierta de un día para otro, el saludo se actualiza.
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) saludo();
    });
  }

  iniciar();

})();


;
/* === objetivos.js === */
// ======================================================================
// MIS FINANZAS TRACKER — objetivos.js
// Nueva pantalla de Objetivos: meses, tarjeta verde de ahorros, acciones
// rápidas y metas con progreso. Usa tus datos y funciones de siempre
// (crear meta, aportar, presupuestos, sobres); no cambia ninguna.
// Se carga DESPUÉS de tema.js.
// ======================================================================

(function () {

  const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

  const CERDITO =
    '<svg viewBox="0 0 24 24"><path d="M19.5 9.5h-.6a6.5 6.5 0 0 0-1.9-1.7L17 6.2a.9.9 0 0 0-1.5-.5l-1.4 1.2A7.6 7.6 0 0 0 12 6.7c-3.6 0-6.5 2.4-6.5 5.4 0 1.3.5 2.4 1.4 3.3V18a.9.9 0 0 0 .9.9h2a.9.9 0 0 0 .9-.9v-.7c.5.1 1 .1 1.5.1s1 0 1.5-.1V18a.9.9 0 0 0 .9.9h2a.9.9 0 0 0 .9-.9v-2.5c.6-.5 1.1-1.1 1.4-1.8h.5a.9.9 0 0 0 .9-.9v-2.4a.9.9 0 0 0-.9-.9z"/><circle cx="15.4" cy="10.9" r=".9" fill="#2a9d5c"/></svg>';
  const INFO =
    '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="7.8" r=".6" fill="#fff"/></svg>';
  const BANDERA =
    '<svg viewBox="0 0 24 24"><path d="M5.5 3v18"/><path d="M5.5 4.5h13l-2.7 4.2 2.7 4.2h-13z"/></svg>';
  const MAS_CIRCULO =
    '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>';
  const LISTA =
    '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h1M8 12h1M8 15h1M12 9h4M12 12h4M12 15h4"/></svg>';

  let mesElegido = null;

  // ------------------------------------------------------------------
  // Cálculos
  // ------------------------------------------------------------------

  function claveMes(fecha) {
    return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`;
  }

  function ultimosMeses() {
    const hoy = new Date();
    const lista = [];
    for (let i = 2; i >= 0; i--) {
      const d = new Date(hoy.getFullYear(), hoy.getMonth() - i, 1);
      lista.push({ clave: claveMes(d), texto: `${MESES[d.getMonth()]} ${d.getFullYear()}` });
    }
    return lista;
  }

  // Lo que apartaste en el mes: aportes a metas y sobres, menos los retiros.
  function ahorroDelMes(clave) {
    return datos.movimientos.reduce((suma, m) => {
      if (!String(m.fechaISO || '').startsWith(clave)) return suma;
      const n = Number(m.importe) || 0;
      if (m.tipo === 'reserva') return suma + n;
      if (m.tipo === 'retiro') return suma - n;
      return suma;
    }, 0);
  }

  // ------------------------------------------------------------------
  // Armado de la pantalla
  // ------------------------------------------------------------------

  function montar() {
    const pantalla = document.getElementById('pantallaObjetivos');
    if (!pantalla || document.getElementById('objNuevo')) return;

    const cont = document.createElement('div');
    cont.id = 'objNuevo';
    cont.innerHTML =
      '<div class="obj-meses" id="objMeses"></div>' +
      '<section class="obj-ahorro">' +
        `<div class="obj-ahorro-fila"><span class="obj-ahorro-icono">${CERDITO}</span>` +
        '<div><small id="objAhorroTitulo">Ahorros este mes</small><strong id="objAhorroMonto">$0</strong></div></div>' +
        `<div class="obj-capacidad" id="objCapacidad">${INFO}<span></span></div>` +
      '</section>' +
      '<h2 class="obj-titulo">⚡ Acciones rápidas</h2>' +
      '<div class="obj-acciones">' +
        `<button type="button" class="obj-acc" data-acc="nueva"><i class="gris">${MAS_CIRCULO}</i><span>Nueva meta</span></button>` +
        `<button type="button" class="obj-acc" data-acc="aportar"><i class="verde">${CERDITO}</i><span>Aportar ahorro</span></button>` +
        `<button type="button" class="obj-acc" data-acc="presupuestos"><i class="azul">${LISTA}</i><span>Presupuestos</span></button>` +
      '</div>' +
      '<div class="obj-titulo-fila"><h2 class="obj-titulo">🎯 Tus metas de ahorro</h2>' +
      '<button type="button" class="obj-vertodas" data-acc="ver">Ver todas</button></div>' +
      '<div id="objMetas"></div>';

    pantalla.insertBefore(cont, pantalla.firstChild);

    cont.addEventListener('click', e => {
      const mes = e.target.closest('[data-mes]');
      if (mes) { mesElegido = mes.dataset.mes; render(); return; }

      const acc = e.target.closest('[data-acc]');
      if (!acc) return;

      const enfocar = () => setTimeout(() => document.getElementById('metaNombre')?.focus(), 250);

      switch (acc.dataset.acc) {
        case 'nueva':
          abrirMetas(); enfocar(); break;
        case 'aportar':
          if (datos.metas.length === 1) { aportarMeta(datos.metas[0].id); }
          else { abrirMetas(); if (!datos.metas.length) enfocar(); }
          break;
        case 'presupuestos':
          abrirPresupuestos(); break;
        case 'ver':
          abrirMetas(); break;
      }
    });
  }

  function render() {
    const cont = document.getElementById('objNuevo');
    if (!cont) return;

    const meses = ultimosMeses();
    if (!mesElegido || !meses.some(m => m.clave === mesElegido)) mesElegido = meses[meses.length - 1].clave;

    const esActual = mesElegido === meses[meses.length - 1].clave;
    const elegido = meses.find(m => m.clave === mesElegido);

    document.getElementById('objMeses').innerHTML = meses
      .map(m => `<button type="button" class="obj-mes ${m.clave === mesElegido ? 'activo' : ''}" data-mes="${m.clave}">${m.texto}</button>`)
      .join('');

    document.getElementById('objAhorroTitulo').textContent = esActual ? 'Ahorros este mes' : `Ahorros de ${elegido.texto}`;
    document.getElementById('objAhorroMonto').textContent = formato(Math.max(0, ahorroDelMes(mesElegido)));

    // Capacidad de ahorro: lo que ingresó menos lo que gastaste este mes.
    const capacidad = document.getElementById('objCapacidad');
    if (esActual) {
      let balance = 0;
      try { balance = Number(obtenerAnalisis().resumen.balance) || 0; } catch (e) { balance = 0; }
      capacidad.hidden = false;
      capacidad.querySelector('span').textContent = balance > 0
        ? `Capacidad de ahorro este mes: ${formato(balance)}`
        : 'Registrá ingresos y gastos para calcular tu capacidad de ahorro';
    } else {
      capacidad.hidden = true;
    }

    const lista = document.getElementById('objMetas');

    if (!datos.metas.length) {
      lista.innerHTML =
        '<div class="obj-vacio">' +
          `<div class="obj-vacio-icono">${BANDERA}</div>` +
          '<h3>¡Creá tu primera meta!</h3>' +
          '<p>Definí metas de ahorro para alcanzar tus objetivos financieros.</p>' +
          '<button type="button" class="obj-crear" data-acc="nueva">+ Crear meta</button>' +
        '</div>';
      return;
    }

    lista.innerHTML = datos.metas.slice(0, 3).map(m => {
      const objetivo = Number(m.objetivo) || 0;
      const ahorrado = Number(m.ahorrado) || 0;
      const porcentaje = objetivo ? Math.min(100, Math.round(ahorrado * 100 / objetivo)) : 0;
      const falta = Math.max(0, objetivo - ahorrado);
      const completa = objetivo > 0 && ahorrado >= objetivo;

      return `<button type="button" class="obj-meta" data-acc="ver">
        <span class="obj-meta-cab">
          <span class="obj-meta-icono">${BANDERA}</span>
          <span class="obj-meta-nombre"><b>${escapar(m.nombre)}</b><small>Meta: ${formato(objetivo)}</small></span>
          <span class="obj-etiqueta ${completa ? 'ok' : ''}">${completa ? 'Completada' : 'En progreso'}</span>
        </span>
        <span class="obj-barra"><i style="width:${porcentaje}%"></i></span>
        <span class="obj-meta-pie"><span>Ahorrado: ${formato(ahorrado)}</span><span class="pct">${porcentaje}%</span><span>Faltan: ${formato(falta)}</span></span>
      </button>`;
    }).join('');
  }

  // ------------------------------------------------------------------
  // Enganche con la app
  // ------------------------------------------------------------------

  function iniciar() {
    montar();
    render();

    // Cada vez que se guarda algo, la pantalla se actualiza sola.
    const guardarPrevio = window.guardar;
    if (typeof guardarPrevio === 'function') {
      window.guardar = function () {
        const r = guardarPrevio.apply(this, arguments);
        try { render(); } catch (e) { /* sin acción */ }
        return r;
      };
    }

    // Al entrar a Objetivos se vuelve a dibujar la pantalla.
    const pantallaPrevia = window.mostrarPantalla;
    if (typeof pantallaPrevia === 'function') {
      window.mostrarPantalla = function (nombre) {
        const r = pantallaPrevia.apply(this, arguments);
        if (nombre === 'objetivos') {
          try { render(); } catch (e) { /* sin acción */ }
        }
        return r;
      };
    }
  }

  iniciar();

})();


;
/* === estadisticas.js === */
// ======================================================================
// MIS FINANZAS TRACKER — estadisticas.js
// Gráfico circular de gastos por categoría (con porcentajes) y la lista
// de categorías con su monto. Usa los mismos datos de siempre; no cambia
// ninguna función. Se carga DESPUÉS de objetivos.js.
// ======================================================================

(function () {

  const COLORES = ['#4fb7d9', '#f2a65a', '#6b6b8f', '#4b7bec', '#e86a92', '#6dc28f'];
  const COLOR_OTROS = '#b8bcc8';
  const MAX_CATEGORIAS = 6;

  function datosDona() {
    const porCategoria = gastosPorCategoria(obtenerMes());
    const lista = Object.entries(porCategoria)
      .map(([nombre, importe]) => ({ nombre, importe: Number(importe) || 0 }))
      .filter(c => c.importe > 0)
      .sort((a, b) => b.importe - a.importe);

    const total = lista.reduce((s, c) => s + c.importe, 0);
    if (!total) return null;

    let visibles = lista;
    if (lista.length > MAX_CATEGORIAS) {
      const resto = lista.slice(MAX_CATEGORIAS - 1).reduce((s, c) => s + c.importe, 0);
      visibles = lista.slice(0, MAX_CATEGORIAS - 1).concat({ nombre: 'Otros', importe: resto, otros: true });
    }

    visibles.forEach((c, i) => {
      c.porcentaje = c.importe * 100 / total;
      const propio = !c.otros && window.mftIconos && window.mftIconos.color ? window.mftIconos.color(c.nombre) : '';
      c.color = c.otros ? COLOR_OTROS : (propio || COLORES[i % COLORES.length]);
    });

    return { total, categorias: visibles };
  }

  function svgDona(categorias) {
    const radio = 15.9155; // circunferencia = 100, así los porcentajes se usan directo
    const hayVarias = categorias.length > 1;
    let acumulado = 0;
    let arcos = '';
    let etiquetas = '';

    categorias.forEach(c => {
      const largo = Math.max(0, c.porcentaje - (hayVarias ? 0.7 : 0));
      arcos += `<circle cx="21" cy="21" r="${radio}" fill="none" stroke="${c.color}" stroke-width="6.5" ` +
        `stroke-dasharray="${largo.toFixed(3)} ${(100 - largo).toFixed(3)}" stroke-dashoffset="${(25 - acumulado).toFixed(3)}"/>`;

      if (c.porcentaje >= 7) {
        const angulo = (acumulado + c.porcentaje / 2) / 100 * 2 * Math.PI - Math.PI / 2;
        const x = 21 + radio * Math.cos(angulo);
        const y = 21 + radio * Math.sin(angulo);
        etiquetas += `<text x="${x.toFixed(2)}" y="${y.toFixed(2)}" text-anchor="middle" dominant-baseline="central" ` +
          `font-size="2.9" font-weight="800" fill="#fff">${Math.round(c.porcentaje)}%</text>`;
      }
      acumulado += c.porcentaje;
    });

    return `<svg viewBox="0 0 42 42" role="img" aria-label="Gastos por categoría">${arcos}${etiquetas}</svg>`;
  }

  function dibujar() {
    const contenedor = document.getElementById('statsCategorias');
    if (!contenedor) return;

    const titulo = document.querySelectorAll('#panelEstadisticas .stats-section-title')[1];
    if (titulo) titulo.textContent = '¿En qué gastás tu plata?';

    const dona = datosDona();
    if (!dona) return; // sin gastos queda el mensaje de siempre

    const filas = dona.categorias.map(c => {
      const emoji = c.otros ? '➕' : emojiCategoria(c.nombre);
      return `<div class="dona-fila">
        <i class="dona-punto" style="background:${c.color}"></i>
        <span class="dona-icono">${emoji}</span>
        <span class="dona-nombre"><b>${escapar(c.nombre)}</b><small>${c.porcentaje.toFixed(0)}% del total</small></span>
        <strong>${formato(c.importe)}</strong>
      </div>`;
    }).join('');

    contenedor.innerHTML =
      '<div class="dona">' +
        `<div class="dona-grafico">${svgDona(dona.categorias)}` +
          `<div class="dona-centro"><small>Total gastado</small><strong>${formato(dona.total)}</strong></div></div>` +
        `<div class="dona-lista">${filas}</div>` +
      '</div>';
  }

  function iniciar() {
    // Cada vez que la app dibuja la distribución, se reemplaza por el gráfico.
    const previa = window.mostrarCategoriasEstadisticas;
    if (typeof previa === 'function') {
      window.mostrarCategoriasEstadisticas = function () {
        const r = previa.apply(this, arguments);
        try { dibujar(); } catch (e) { /* queda la lista de siempre */ }
        return r;
      };
    }
    try { dibujar(); } catch (e) { /* queda la lista de siempre */ }
  }

  iniciar();

})();


;
/* === mejoras.js === */
// ======================================================================
// MIS FINANZAS TRACKER — unificar.js (v2)
//  · Inicio: "Podés gastar por día" dentro de la tarjeta principal.
//  · Deudas: "+ Agregar" junto a "Mis compromisos".
//  · Estadísticas: barras y categorías tocables; categorizar gastos.
//  · Comprobantes: elegir la categoría al registrar.
//  · Presupuestos: "Ya gastaste" cuenta todos los gastos del mes.
//  · Objetivos: etiquetas más claras.
//  · Asistente: 3 pestañas, sugerencias en una fila.
//  · Íconos de línea en lugar de emojis.
// Se carga DESPUÉS de estadisticas.js. No cambia ninguna función de la app.
// ======================================================================

(function () {

  const $ = id => document.getElementById(id);
  const cap = s => String(s || '').charAt(0).toUpperCase() + String(s || '').slice(1);

  // ------------------------------------------------------------------
  // Inicio
  // ------------------------------------------------------------------

  function acomodarInicio() {
    const hero = document.querySelector('.balance-card');
    if (!hero || hero.dataset.listo) return;
    hero.dataset.listo = '1';

    const diaria = document.querySelector('.daily-card');
    if (diaria) {
      hero.append(diaria);
      const icono = diaria.querySelector('.daily-icon');
      if (icono) icono.innerHTML = svgIcono('chart');
    }
  }

  // ------------------------------------------------------------------
  // Deudas
  // ------------------------------------------------------------------

  function acomodarDeudas() {
    const panel = $('panelDeudas');
    if (!panel || panel.querySelector('.deudas-fila')) return;

    const boton = panel.querySelector('.section-title .debt-button');
    const titulo = panel.querySelector('.debt-panel > h3');
    if (!boton || !titulo) return;

    const fila = document.createElement('div');
    fila.className = 'deudas-fila';
    titulo.parentNode.insertBefore(fila, titulo);
    fila.append(titulo, boton);
  }

  // ------------------------------------------------------------------
  // Estadísticas
  // ------------------------------------------------------------------

  let mesElegido = null;
  let categoriaAbierta = null;
  let mensajeAuto = '';

  function detalleMes(esActual) {
    const r = calcularResumenMes(mesElegido);
    const nombre = cap(nombreMes(mesElegido));
    const balance = r.balance >= 0 ? 'stats-positive' : 'stats-negative';

    return `<h4>${escapar(esActual ? nombre + ' (este mes)' : nombre)}</h4>
      <div class="mes-detalle-grid ${esActual ? 'dos' : ''}">
        <div><small>Ingresos</small><strong class="stats-positive">${formato(r.ingresos)}</strong></div>
        <div><small>Gastos</small><strong class="stats-negative">${formato(r.gastos)}</strong></div>
        ${esActual ? '' : `<div><small>Balance</small><strong class="${balance}">${formato(r.balance)}</strong></div>`}
      </div>`;
  }

  function movimientosDeCategoria(nombre, nombresVisibles) {
    const otros = nombresVisibles.filter(n => n !== nombre);
    return movimientosDelMes(obtenerMes())
      .filter(m => m.tipo === 'gasto')
      .filter(m => {
        const cat = m.categoria || 'Sin categoría';
        return nombre === 'Otros' ? !otros.includes(cat) : cat === nombre;
      })
      .sort((a, b) => String(b.fechaISO).localeCompare(String(a.fechaISO)));
  }

  function detalleCategoria(nombre, nombresVisibles) {
    const lista = movimientosDeCategoria(nombre, nombresVisibles);
    const sin = nombre === 'Sin categoría';
    const MAX = 15;

    const opciones = '<option value="">Elegir categoría…</option>' +
      CATEGORIAS.map(c => `<option value="${escapar(c)}">${escapar(c)}</option>`).join('');

    const ayuda = sin
      ? `<div class="dona-ayuda"><span>${escapar(mensajeAuto || 'Asignales una categoría para que tus estadísticas sean más precisas.')}</span>
         <button type="button" data-auto>Categorizar solo</button></div>`
      : '';

    const filas = lista.slice(0, MAX).map(m => `
      <div class="dona-mov">
        <span><b>${escapar(m.nombre)}</b><small>${escapar(m.fecha || '')}${m.subcategoria ? ' · ' + escapar(m.subcategoria) : ''}</small></span>
        <strong>-${formato(m.importe)}</strong>
        ${sin ? `<select class="dona-asignar" data-asignar="${escapar(String(m.id))}">${opciones}</select>` : ''}
      </div>`).join('');

    const resto = lista.length > MAX ? `<div class="dona-mas">y ${lista.length - MAX} más</div>` : '';
    return ayuda + (filas ? filas + resto : '<div class="dona-mas">No hay gastos para mostrar.</div>');
  }

  function subcategoriaPorDefecto(cat) { return cat === 'Otros' ? 'Varios' : 'Otros'; }

  function categorizarSolo() {
    let n = 0;
    datos.movimientos.forEach(m => {
      if (m.tipo !== 'gasto' || m.categoria) return;
      let cat = '', sub = '';
      const c = clasificarGasto(m.nombre, '');
      if (c.categoria) { cat = c.categoria; sub = c.subcategoria; }
      else if (CATEGORIAS.includes(m.nombre)) { cat = m.nombre; sub = subcategoriaPorDefecto(cat); }
      if (cat) { m.categoria = cat; m.subcategoria = sub; n++; }
    });
    mensajeAuto = n
      ? `Se categorizaron ${n} ${n === 1 ? 'gasto' : 'gastos'}. Elegí la categoría de los que quedan.`
      : 'No encontré coincidencias claras: elegí la categoría de cada gasto.';
    guardar();
  }

  function asignarCategoria(id, categoria) {
    const m = datos.movimientos.find(x => String(x.id) === String(id));
    if (!m || !categoria) return;
    m.categoria = categoria;
    m.subcategoria = subcategoriaPorDefecto(categoria);
    mensajeAuto = '';
    guardar();
  }

  function mejorarEstadisticas() {
    const grafico = $('statsGrafico');
    if (!grafico) return;

    const meses = obtenerUltimosSeisMeses();
    const actual = meses[meses.length - 1];
    if (!mesElegido || !meses.includes(mesElegido)) mesElegido = actual;

    // Con un solo mes con datos, el gráfico de evolución no aporta nada.
    const conDatos = meses.filter(m => { const r = calcularResumenMes(m); return r.ingresos || r.gastos; }).length;
    $('panelEstadisticas')?.classList.toggle('sin-evolucion', conDatos < 2);

    grafico.querySelectorAll('.stats-month').forEach((col, i) => {
      col.dataset.mes = meses[i];
      col.setAttribute('role', 'button');
      col.setAttribute('aria-label', 'Ver ' + nombreMes(meses[i]));
      col.classList.toggle('sel', meses[i] === mesElegido);
    });
    grafico.querySelector('.stats-chart')?.classList.add('hay-sel');

    let detalle = $('statsDetalleMes');
    if (!detalle) {
      detalle = document.createElement('div');
      detalle.id = 'statsDetalleMes';
      detalle.className = 'mes-detalle';
      grafico.after(detalle);
    }
    detalle.innerHTML = detalleMes(mesElegido === actual);

    const filas = Array.from(document.querySelectorAll('#statsCategorias .dona-fila'));
    const nombres = filas.map(f => f.querySelector('.dona-nombre b')?.textContent || '');

    document.querySelectorAll('#statsCategorias .dona-detalle').forEach(n => n.remove());

    filas.forEach((fila, i) => {
      const abierta = nombres[i] === categoriaAbierta;
      fila.classList.toggle('abierta', abierta);
      fila.setAttribute('role', 'button');
      if (abierta) {
        const caja = document.createElement('div');
        caja.className = 'dona-detalle';
        caja.innerHTML = detalleCategoria(nombres[i], nombres);
        const dona = document.querySelector('#statsCategorias .dona');
        if (dona) dona.after(caja); else fila.after(caja);
      }
    });

    // --- gráfico circular: tocar un arco abre esa categoría ---
    const arcos = Array.from(document.querySelectorAll('#statsCategorias .dona-grafico svg circle'));
    arcos.forEach((arco, i) => {
      const elegido = nombres[i] === categoriaAbierta;
      arco.setAttribute('data-i', i);
      arco.style.cursor = 'pointer';
      arco.setAttribute('stroke-width', elegido ? '8.5' : '6.5');
      const PALETA_TORTA = paletaTorta();
      const propio = window.mftIconos && window.mftIconos.color && nombres[i] ? window.mftIconos.color(nombres[i]) : '';
      const color = propio || PALETA_TORTA[i % PALETA_TORTA.length];
      arco.setAttribute('stroke', color);
      const puntito = document.querySelectorAll('#statsCategorias .dona-punto')[i];
      if (puntito) puntito.style.background = color;
      arco.style.opacity = categoriaAbierta && !elegido ? '.35' : '1';
    });

    const centro = document.querySelector('#statsCategorias .dona-centro');
    if (centro) {
      const rotulo = centro.querySelector('small');
      const monto = centro.querySelector('strong');
      if (rotulo && monto) {
        if (!centro.dataset.base) centro.dataset.base = rotulo.textContent + '|' + monto.textContent;
        const [rotuloBase, montoBase] = centro.dataset.base.split('|');
        const k = nombres.indexOf(categoriaAbierta);
        rotulo.textContent = k >= 0 ? nombres[k] : rotuloBase;
        monto.textContent = k >= 0
          ? (filas[k].querySelector(':scope > strong')?.textContent || montoBase)
          : montoBase;
      }
    }

    const destinos = { statsDeudas: 'deudas', statsReservado: 'objetivos' };
    Object.entries(destinos).forEach(([id, pantalla]) => {
      const tarjeta = $(id)?.closest('.stats-card');
      if (tarjeta) { tarjeta.classList.add('tocable'); tarjeta.dataset.ir = pantalla; }
    });
  }

  function escucharToques() {
    const panel = $('panelEstadisticas');
    if (!panel || panel.dataset.toques) return;
    panel.dataset.toques = '1';

    panel.addEventListener('click', ev => {
      if (ev.target.closest('[data-auto]')) return categorizarSolo();
      if (ev.target.closest('.dona-asignar')) return;

      const arco = ev.target.closest('circle[data-i]');
      if (arco) {
        const nombres = Array.from(document.querySelectorAll('#statsCategorias .dona-fila'))
          .map(f => f.querySelector('.dona-nombre b')?.textContent || '');
        const nombre = nombres[Number(arco.getAttribute('data-i'))];
        categoriaAbierta = categoriaAbierta === nombre ? null : nombre;
        mejorarEstadisticas();
        if (categoriaAbierta) {
          document.querySelector('#statsCategorias .dona-detalle')
            ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        return;
      }

      const col = ev.target.closest('.stats-month');
      if (col && col.dataset.mes) { mesElegido = col.dataset.mes; return mejorarEstadisticas(); }

      const fila = ev.target.closest('.dona-fila');
      if (fila) {
        const nombre = fila.querySelector('.dona-nombre b')?.textContent || '';
        categoriaAbierta = categoriaAbierta === nombre ? null : nombre;
        mejorarEstadisticas();
        if (categoriaAbierta) {
          document.querySelector('#statsCategorias .dona-detalle')
            ?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        return;
      }

      const tarjeta = ev.target.closest('.stats-card[data-ir]');
      if (tarjeta) mostrarPantalla(tarjeta.dataset.ir);
    });

    panel.addEventListener('change', ev => {
      const sel = ev.target.closest('.dona-asignar');
      if (sel) asignarCategoria(sel.dataset.asignar, sel.value);
    });
  }

  // ------------------------------------------------------------------
  // Comprobantes: elegir la categoría al registrar
  // ------------------------------------------------------------------

  let categoriaPendiente = '';

  function agregarCategoriaAlComprobante(form) {
    if (form.querySelector('[name="catManual"]')) return;
    const concepto = form.querySelector('input[name="concepto"]');
    if (!concepto) return;

    const sugerida = clasificarGasto(concepto.value, '').categoria || '';
    const caja = document.createElement('div');
    caja.innerHTML = '<label>Categoría (para gastos)</label>' +
      '<select name="catManual"><option value="">Elegir categoría…</option>' +
      CATEGORIAS.map(c => `<option value="${escapar(c)}" ${c === sugerida ? 'selected' : ''}>${escapar(c)}</option>`).join('') +
      '</select>';
    concepto.after(caja);
  }

  function enlazarComprobantes() {
    const panel = $('lectorComprobantes');
    if (!panel || panel.dataset.cat) return;
    panel.dataset.cat = '1';

    new MutationObserver(() => {
      panel.querySelectorAll('form[data-receipt-index]').forEach(agregarCategoriaAlComprobante);
    }).observe(panel, { childList: true });

    // Antes de que la app registre el gasto, se recuerda la categoría elegida.
    panel.addEventListener('submit', ev => {
      const sel = ev.target.querySelector && ev.target.querySelector('[name="catManual"]');
      categoriaPendiente = sel ? sel.value : '';
      setTimeout(() => { categoriaPendiente = ''; }, 0);
    }, true);

    const previa = window.registrarMovimiento;
    window.registrarMovimiento = function (nombre, importe, tipo, categoria, subcategoria) {
      if (tipo === 'gasto' && categoriaPendiente) {
        categoria = categoriaPendiente;
        subcategoria = subcategoria || subcategoriaPorDefecto(categoria);
      }
      return previa.call(this, nombre, importe, tipo, categoria, subcategoria);
    };
  }

  // ------------------------------------------------------------------
  // Presupuestos: "Ya gastaste" cuenta todos los gastos del mes
  // ------------------------------------------------------------------

  function corregirPresupuestos() {
    const previa = window.resumenPresupuestos;
    if (typeof previa !== 'function') return;
    window.resumenPresupuestos = function () {
      const r = previa.apply(this, arguments);
      const gastado = calcularResumenMes(obtenerMes()).gastos;
      return { limiteTotal: r.limiteTotal, gastadoTotal: gastado, restante: r.limiteTotal - gastado };
    };
  }

  // ------------------------------------------------------------------
  // Objetivos: etiquetas claras
  // ------------------------------------------------------------------

  function etiquetasObjetivos() {
    const titulo = $('objAhorroTitulo');
    const hero = document.querySelector('.obj-ahorro');
    if (!titulo || !hero) return;

    const nuevo = titulo.textContent.replace(/^Ahorros/, 'Aportes');
    if (nuevo !== titulo.textContent) titulo.textContent = nuevo;

    let nota = $('objNotaAhorro');
    if (!nota) {
      nota = document.createElement('p');
      nota.id = 'objNotaAhorro';
      nota.className = 'obj-nota';
      const capacidad = hero.querySelector('.obj-capacidad');
      if (capacidad) capacidad.before(nota); else hero.append(nota);
    }
    const texto = 'Ahorrado hoy en metas y sobres: ' + formato(totalReservado());
    if (nota.textContent !== texto) nota.textContent = texto;
  }

  function vigilarObjetivos() {
    const cont = $('objNuevo');
    if (!cont || cont.dataset.vigila) return;
    cont.dataset.vigila = '1';
    new MutationObserver(etiquetasObjetivos).observe(cont, { childList: true, subtree: true, characterData: true });
    etiquetasObjetivos();
  }

  // ------------------------------------------------------------------
  // Asistente
  // ------------------------------------------------------------------

  function ajustarAsistente() {
    const contenido = document.querySelector('#mft-ai-overlay .mft-ai-content');
    if (!contenido) return;

    // El Resumen repetía lo que ya muestra Estadísticas.
    contenido.querySelectorAll('[data-mft-tab="resumen"]').forEach(n => n.remove());
    contenido.querySelector('.mft-tab-btn[data-tab="resumen"]')?.remove();

    // El título en mayúsculas sobra: las sugerencias se explican solas.
    const titulo = Array.from(contenido.querySelectorAll('.mft-ai-section-title'))
      .find(n => /QUÉ QUERÉS/i.test(n.textContent));
    if (titulo) { titulo.dataset.mftOculto = '1'; titulo.style.display = 'none'; }
  }

  // ------------------------------------------------------------------
  // Íconos de línea en lugar de emojis
  // ------------------------------------------------------------------

  const P = {
    utensils: '<path d="M3 2v7a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6a2 2 0 0 0 2 2h3Zm0 0v7"/>',
    bus: '<path d="M8 6v6M16 6v6M2 12h19.6M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3M9 18h5"/><circle cx="7" cy="18" r="2"/><circle cx="16" cy="18" r="2"/>',
    bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5M9 18h6M10 22h4"/>',
    home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 22V12h6v10"/>',
    cross: '<path d="M11 2a2 2 0 0 0-2 2v5H4a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h5v5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-5h5a2 2 0 0 0 2-2v-2a2 2 0 0 0-2-2h-5V4a2 2 0 0 0-2-2z"/>',
    bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4ZM3 6h18M16 10a4 4 0 0 1-8 0"/>',
    game: '<path d="M6 12h4M8 10v4M15 13h.01M18 11h.01M17.3 5H6.7a4 4 0 0 0-3.9 3.2L2 15a3 3 0 0 0 5.3 1.9L9 15h6l1.7 1.9A3 3 0 0 0 22 15l-.8-6.8A4 4 0 0 0 17.3 5Z"/>',
    book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
    card: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
    heart: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/>',
    box: '<path d="M21 8v13H3V8M1 3h22v5H1zM10 12h4"/>',
    icecream: '<path d="m7 11 4.1 10.4a1 1 0 0 0 1.8 0L17 11M17 7A5 5 0 0 0 7 7M17 7a2 2 0 0 1 0 4H7a2 2 0 0 1 0-4"/>',
    phone: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
    down: '<path d="M17 7 7 17M17 17H7V7"/>',
    coins: '<circle cx="8" cy="8" r="6"/><path d="M18.1 10.4A6 6 0 1 1 10.3 18M7 6h1v4M16.7 13.9l.7.7-2.8 2.8"/>',
    cart: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2 2h2l2.7 12.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6L22 7H5.1"/>',
    soda: '<path d="m6 8 1.8 12.3a2 2 0 0 0 2 1.7h4.4a2 2 0 0 0 2-1.7L18 8M5 8h14M7 15a6.5 6.5 0 0 1 5 0 6.5 6.5 0 0 0 5 0M12 8l1-6h2"/>',
    car: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2M9 17h6"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
    fuel: '<path d="M3 22h12M4 9h10M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 4 0V9.8a2 2 0 0 0-.6-1.4L18 5"/>',
    pill: '<path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7ZM8.5 8.5l7 7"/>',
    minus: '<path d="M5 12h14"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
    receipt: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1ZM8 8h8M8 12h8M8 16h5"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    trend: '<path d="M22 7 13.5 15.5l-5-5L2 17M16 7h6v6"/>',
    chart: '<path d="M3 3v18h18M18 17V9M13 17V5M8 17v-3"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.7 9a1 1 0 0 1-.7 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.2-2.7a1.2 1.2 0 0 1 1.5 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z"/>',
    sprout: '<path d="M7 20h10M12 20V10M12 10c0-3 2-5 6-5 0 4-2 6-6 6M12 13c0-2-1.5-4-5-4 0 3 1.5 5 5 5"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    tag: '<path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z"/><circle cx="7.5" cy="7.5" r=".5"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
    paw: '<circle cx="11" cy="4" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="4" cy="8" r="2"/><path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.8 1.2c-.4-1-1.2-1.7-2.2-2.2A5 5 0 0 1 9 10z"/>',
    plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
    shirt: '<path d="M20.4 6.5 16 4a4 4 0 0 1-8 0L3.6 6.5a1 1 0 0 0-.5 1.2l1.4 3.4a1 1 0 0 0 1 .6H7v9a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-9h1.5a1 1 0 0 0 1-.6l1.4-3.4a1 1 0 0 0-.5-1.2z"/>',
    music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    dumbbell: '<path d="M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11"/>',
    coffee: '<path d="M10 2v2M14 2v2M6 2v2M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/>',
    wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z"/>',
    briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>'
  };

  // Paleta de la torta: violeta, azul, celeste, verde menta y lavandas.
  const PALETAS = {
    claro: ['#1b1942', '#1264C5', '#22c55e', '#ef4444', '#8FB4F5', '#E9A93B'],
    oscuro: ['#b9b8ff', '#9aa3b5', '#6b6b8f', '#b08d3f', '#4cc38a', '#e5707a']
  };
  const paletaTorta = () => PALETAS[document.documentElement.getAttribute('data-tema') === 'oscuro' ? 'oscuro' : 'claro'];

  // El semáforo de Inicio usa los colores de la paleta.
  const COLORES_SEMAFORO = {
    'rgb(217, 83, 83)': '#ef4444',
    'rgb(57, 134, 108)': '#22c55e',
    'rgb(230, 162, 60)': '#E8A94B'
  };

  function recolorarSemaforo() {
    const punto = $('semaforo');
    if (!punto) return;
    const nuevo = COLORES_SEMAFORO[punto.style.backgroundColor];
    if (nuevo) {
      punto.style.backgroundColor = nuevo;
      punto.style.boxShadow = '0 0 0 6px ' + nuevo + '33';
    }
  }


  // Íconos extra (estilo de línea) y palabras que los sugieren.
  Object.assign(P, {
    headphones: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="7" rx="1.5"/><rect x="17" y="14" width="4" height="7" rx="1.5"/>',
    stadium: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M12 5v14"/><circle cx="12" cy="12" r="3"/><path d="M2.5 9.5h3v5h-3M21.5 9.5h-3v5h3"/>',
    ball: '<circle cx="12" cy="12" r="9"/><path d="m12 8 3.5 2.5-1.3 4h-4.4l-1.3-4Z"/><path d="M12 8V3M15.5 10.5l5-1.5M14.2 14.5l3 4M9.8 14.5l-3 4M8.5 10.5l-5-1.5"/>',
    film: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>',
    tv: '<rect x="2.5" y="6" width="19" height="13" rx="2"/><path d="m8 2 4 4 4-4"/>',
    play: '<circle cx="12" cy="12" r="9.5"/><path d="m10 8.5 5.5 3.5-5.5 3.5Z"/>',
    wifi: '<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10.5 10.5 0 0 1 14 0M8.5 16a5.5 5.5 0 0 1 7 0"/><path d="M12 19.5h.01"/>',
    scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/>',
    grad: '<path d="M22 10 12 5 2 10l10 5Z"/><path d="M6 12v5c3 2.5 9 2.5 12 0v-5"/>',
    bed: '<path d="M3 19V6M3 15h18v4M21 15v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="11.5" r="1.8"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M16 7l3 3M14 9l2 2"/>',
    bike: '<circle cx="5.5" cy="17" r="3.5"/><circle cx="18.5" cy="17" r="3.5"/><path d="M5.5 17 9 8h6l3.5 9M9 8l3.5 9M7.5 5.5h3"/>',
    train: '<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M9 21l2-4M15 21l-2-4M9 14h.01M15 14h.01"/>',
    beer: '<path d="M5 8h11v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1ZM16 11h2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2M9 12v5M12.5 12v5M5 8c0-2 1.5-3 3-3 .8-1.3 3.7-1.3 4.5 0 1.8-.3 3.5.8 3.5 3"/>',
    pizza: '<path d="M12 21 3.5 6.5A18 18 0 0 1 20.5 6.5Z"/><circle cx="12" cy="9" r="1"/><circle cx="9.5" cy="13" r="1"/><circle cx="14.5" cy="13" r="1"/>',
    apple: '<path d="M12 7c-2-2-7-1.5-7 4 0 5 3 9 5 9 1 0 1.5-.5 2-.5s1 .5 2 .5c2 0 5-4 5-9 0-5.5-5-6-7-4Z"/><path d="M12 7c0-2 1-3.5 3-4"/>',
    store: '<path d="M3 9 4.5 4h15L21 9M3 9v11h18V9M3 9h18M9 20v-6h6v6"/>',
    drop: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11Z"/>',
    flame: '<path d="M12 22c4 0 7-2.8 7-7 0-3.5-2.5-5.5-4-8-1 2-2 3-3 3 0-3-1-5-3-7-.5 4-4 6-4 11 0 4.2 3 8 7 8Z"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7Z"/>',
    laptop: '<rect x="4" y="5" width="16" height="11" rx="2"/><path d="M2 20h20"/>',
    sparkles: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z"/><path d="M19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    ticket: '<path d="M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4Z"/><path d="M14 7v10"/>',
    bank: '<path d="M3 10 12 4l9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',
    cloud: '<path d="M7 18a4.5 4.5 0 0 1-.5-9A6 6 0 0 1 18 9.5 4 4 0 0 1 17 18Z"/>',
    repeat: '<path d="m17 2 4 4-4 4M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v1a4 4 0 0 1-4 4H3"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/>',
    cake: '<path d="M4 21v-8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8M2 21h20M4 16c2 1.5 4 1.5 5.3 0 1.3 1.5 3.7 1.5 5 0 1.3 1.5 3.7 1.5 5.7 0M12 11V8M12 4.5v.01"/>'
  });
  const NUEVOS_EMOJI = {
    '🎧': 'headphones', '🏟': 'stadium', '⚽': 'ball', '🎬': 'film', '📺': 'tv', '▶': 'play', '📶': 'wifi',
    '✂': 'scissors', '🎓': 'grad', '🛏': 'bed', '🔑': 'key', '🚲': 'bike', '🚆': 'train', '🍺': 'beer',
    '🍕': 'pizza', '🍎': 'apple', '🏬': 'store', '💧': 'drop', '🔥': 'flame', '⚡': 'bolt', '💻': 'laptop',
    '✨': 'sparkles', '☀': 'sun', '🎟': 'ticket', '🏦': 'bank', '☁': 'cloud', '🔁': 'repeat', '👥': 'users', '🎂': 'cake'
  };

  // Palabras que sugieren un ícono (sin tildes, en minúscula).
  const SUGERENCIAS = [
    ['stadium', 'cancha estadio complejo padel'], ['ball', 'futbol pelota deporte padel tenis basquet partido club gol cancha'],
    ['headphones', 'spotify auricular musica deezer youtube music podcast'], ['music', 'musica spotify recital banda'],
    ['tv', 'netflix television disney hbo star flow cable series streaming prime'], ['film', 'cine pelicula pelis'],
    ['play', 'youtube twitch video streaming'], ['wifi', 'internet wifi fibra router'],
    ['phone', 'celular claro personal movistar telefono recarga abono'], ['pizza', 'pizza pizzeria'],
    ['utensils', 'comida restaurante resto cena almuerzo delivery pedidosya rappi mostaza mcdonald burger hamburguesa'],
    ['beer', 'cerveza bar birra trago boliche fernet salida'], ['coffee', 'cafe cafeteria starbucks'],
    ['cart', 'super supermercado vital coto carrefour changomas almacen mercado'], ['apple', 'verdura fruta verduleria frutas'],
    ['store', 'negocio local kiosco tienda comercio'], ['car', 'auto uber cabify taxi remis cochera'],
    ['fuel', 'nafta combustible ypf shell'], ['bus', 'colectivo bondi saeta sube transporte'], ['train', 'tren subte'],
    ['bike', 'bici moto bicicleta'], ['home', 'alquiler casa hogar vivienda expensas'], ['bed', 'hotel hospedaje airbnb'],
    ['key', 'llaves alquiler'], ['bolt', 'luz electricidad edesur edenor'], ['drop', 'agua aguas'], ['flame', 'gas camuzzi'],
    ['bulb', 'servicios'], ['laptop', 'compu notebook computadora software tecnologia'],
    ['cloud', 'icloud drive nube hosting'], ['repeat', 'suscripcion mensual membresia'],
    ['cross', 'salud medico doctor hospital clinica nobis dentista obra social'], ['pill', 'farmacia remedio medicina'],
    ['dumbbell', 'gimnasio gym crossfit entrenamiento'], ['scissors', 'peluqueria barberia corte pelo'],
    ['sparkles', 'belleza estetica spa maquillaje'], ['shirt', 'ropa remera indumentaria zapatillas'],
    ['bag', 'shopping zara shein compras'], ['gift', 'regalo regalos'], ['cake', 'cumpleanos torta fiesta'],
    ['heart', 'pareja novia novio lulu amor'], ['users', 'familia amigos hijos'],
    ['paw', 'mascota mascotas perro gato veterinaria'], ['grad', 'curso escuela facultad universidad estudio colegio'],
    ['book', 'libro libreria lectura'], ['plane', 'viaje vuelo vacaciones aerolinea'], ['sun', 'playa verano'],
    ['ticket', 'entradas recital show teatro'], ['game', 'juego playstation steam xbox gaming videojuegos'],
    ['camera', 'foto fotos'], ['bank', 'banco prestamo impuesto impuestos'], ['card', 'tarjeta naranja visa mastercard cuotas'],
    ['piggy', 'ahorro ahorros alcancia'], ['wallet', 'sueldo plata efectivo'], ['target', 'meta objetivo'],
    ['briefcase', 'trabajo oficina laburo'], ['wrench', 'arreglo mecanico taller reparacion herramientas'],
    ['icecream', 'helado grido postre'], ['soda', 'gaseosa bebida jugo coca']
  ];
  const sinTildes = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  function sugerirIconos(texto) {
    const t = sinTildes(texto);
    if (t.length < 2) return [];
    const palabras = t.split(/[^a-z0-9+]+/).filter(Boolean);
    const puntos = [];
    SUGERENCIAS.forEach(([ic, claves], orden) => {
      let p = 0;
      claves.split(' ').forEach(k => {
        palabras.forEach(w => {
          if (w === k) p += 3;
          else if (w.length >= 4 && (k.startsWith(w) || w.startsWith(k)) && k.length >= 4) p += 2;
        });
      });
      if (p) puntos.push([ic, p, orden]);
    });
    return puntos.sort((a, b) => b[1] - a[1] || a[2] - b[2]).slice(0, 5).map(x => x[0]);
  }

  // Logos de comercios: se muestran como íconos de línea, igual que las categorías.
  const MARCA_A_ICONO = {
    'Uber': 'car', 'Mostaza': 'utensils', 'GOcuotas': 'card', 'Naranja X': 'card',
    'SAETA': 'bus', 'Vital': 'cart', 'Grido': 'icecream', 'Claro': 'phone'
  };

  const EMOJI_A_ICONO = {
    '🍔': 'utensils', '🥩': 'utensils', '🍗': 'utensils', '🥬': 'utensils',
    '🚌': 'bus', '🚖': 'car', '🚕': 'car', '⛽': 'fuel',
    '💡': 'bulb', '🏠': 'home', '🏥': 'cross', '🩺': 'cross', '🔬': 'cross', '💊': 'pill',
    '🛍': 'bag', '🛒': 'cart', '🏪': 'cart', '🍬': 'cart',
    '🎮': 'game', '📚': 'book', '💳': 'card', '💑': 'heart', '📦': 'box',
    '🍦': 'icecream', '🥤': 'soda', '🧃': 'soda', '📱': 'phone', '✉': 'mail',
    '💰': 'wallet', '↙': 'down', '🐷': 'coins',
    '➖': 'minus', '➕': 'plus', '📷': 'camera', '🧾': 'receipt',
    '🎚': 'sliders', '⚙': 'sliders', '🎯': 'target', '📈': 'trend', '📊': 'chart',
    '🛡': 'shield', '🌱': 'sprout', '🔓': 'lock', '🔒': 'lock', '🗓': 'calendar', 'ℹ': 'info',
    '🎁': 'gift', '🐾': 'paw', '✈': 'plane', '👕': 'shirt', '🎵': 'music',
    '🐖': 'piggy', '🏋': 'dumbbell', '☕': 'coffee', '🔧': 'wrench', '💼': 'briefcase', '🏷': 'tag', '🔐': 'lock', '🙈': 'eye', '🧠': 'sparkles', '📆': 'calendar', '👛': 'wallet', '🧮': 'chart', '📤': 'receipt', '🔔': 'sparkles'
  };

  Object.assign(EMOJI_A_ICONO, NUEVOS_EMOJI);

  const ICON_CONTENEDORES =
    '.emoji-art:not(.heading-art):not(.movement-art),.sheet-op i,.menu-op i,.sv-accion-icono,.sv-tema-icono';
  const EMOJI_INICIO = /^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/u;
  const EMOJI_TODOS = /[\p{Extended_Pictographic}\uFE0F\u200D]+\s?/gu;

  // Íconos con cuerpo cerrado: se rellenan con un tono suave (estilo "duotono").
  const DUO = new Set(['cart', 'bag', 'store', 'home', 'heart', 'gift', 'shirt', 'cloud', 'bolt', 'flame', 'drop', 'apple', 'laptop',
    'tv', 'film', 'ball', 'stadium', 'cake', 'bed', 'grad', 'ticket', 'card', 'wallet', 'piggy', 'shield', 'camera', 'book',
    'briefcase', 'game', 'phone', 'mail', 'pill', 'cross', 'tag', 'box', 'coffee', 'soda', 'icecream', 'pizza', 'beer', 'car',
    'bus', 'train', 'plane', 'bulb', 'target', 'sun', 'users', 'paw', 'headphones', 'bank', 'receipt', 'calendar', 'sparkles']);
  function svgIcono(nombre) {
    return `<svg class="ico${DUO.has(nombre) ? ' duo' : ''}" viewBox="0 0 24 24" aria-hidden="true">${P[nombre] || P.box}</svg>`;
  }


  const EMO = {
    utensils:'🍔', cart:'🛒', coffee:'☕', soda:'🥤', icecream:'🍦', bus:'🚌', car:'🚗', fuel:'⛽', plane:'✈️', home:'🏠',
    bulb:'💡', wrench:'🔧', cross:'🏥', pill:'💊', heart:'❤️', bag:'🛍️', shirt:'👕', gift:'🎁', game:'🎮', music:'🎵',
    dumbbell:'🏋️', book:'📚', briefcase:'💼', card:'💳', coins:'🪙', wallet:'👛', phone:'📱', mail:'✉️', paw:'🐾', target:'🎯',
    trend:'📈', chart:'📊', box:'📦', tag:'🏷️', piggy:'🐷', shield:'🛡️', sprout:'🌱', receipt:'🧾', camera:'📷', calendar:'🗓️',
    headphones:'🎧', stadium:'🏟️', ball:'⚽', film:'🎬', tv:'📺', play:'▶️', wifi:'📶', scissors:'💈', grad:'🎓', bed:'🛏️',
    key:'🔑', bike:'🚲', train:'🚆', beer:'🍺', pizza:'🍕', apple:'🍎', store:'🏪', drop:'💧', flame:'🔥', bolt:'⚡',
    laptop:'💻', sparkles:'✨', sun:'☀️', ticket:'🎟️', bank:'🏦', cloud:'☁️', repeat:'🔁', users:'👥', cake:'🎂'
  };
  const EMO_PLANO = n => EMO[n] || '📦';
  function emoIcono(nombre) { return `<span class="emo">${EMO_PLANO(nombre)}</span>`; }

  function cambiarEmojis(raiz) {
    raiz.querySelectorAll(ICON_CONTENEDORES).forEach(el => {
      if (el.dataset.ico) return;
      const texto = el.textContent.replace(/\uFE0F/g, '').trim();
      if (!texto || !/^\p{Extended_Pictographic}/u.test(texto)) return;
      el.innerHTML = svgIcono(EMOJI_A_ICONO[texto] || 'box');
      el.dataset.ico = '1';
    });

    raiz.querySelectorAll('.movement-art.brand-logo-art').forEach(el => {
      const titulo = el.getAttribute('title') || '';
      const icono = MARCA_A_ICONO[titulo] || 'box';
      el.className = 'movement-art emoji-art';
      el.removeAttribute('title');
      const ce = (typeof EMOJIS_SUBCATEGORIA !== 'undefined' && EMOJIS_SUBCATEGORIA[quitarAcentos(titulo)]) ||
        (typeof EMOJIS_CATEGORIA !== 'undefined' && EMOJIS_CATEGORIA[el.dataset.cat]) || EMO_PLANO(icono);
      el.textContent = ce;
      el.dataset.ico = '1';
    });

    raiz.querySelectorAll('.movement-art[data-cat]').forEach(el => {
      const e = estiloCat(el.dataset.cat || '__otro');
      el.style.setProperty('background-color', e.bg, 'important');
      el.style.setProperty('color', e.fg, 'important');
    });

    // Emojis sueltos dentro de títulos, botones y textos: se sacan.
    const alInicio = '.mft-tab-btn,.mft-ai-quick button,.obj-titulo,.sv-reco b,.mft-ai-section-title,.mft-chip-registrar,#mftLineaCobro';
    raiz.querySelectorAll(alInicio).forEach(el => limpiarTexto(el, EMOJI_INICIO));

    const entreTexto = '.movement-copy p,.item-cab strong,#modalFormulario option,.mft-reg option,.receipt-review option';
    raiz.querySelectorAll(entreTexto).forEach(el => limpiarTexto(el, EMOJI_TODOS));
  }

  function limpiarTexto(el, expresion) {
    const recorrido = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let nodo;
    while ((nodo = recorrido.nextNode())) {
      const limpio = nodo.nodeValue.replace(expresion, '');
      if (limpio !== nodo.nodeValue) nodo.nodeValue = limpio;
    }
  }

  let pendiente = false;
  function programarEmojis() {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(() => {
      pendiente = false;
      try { inyectarEnMenu(); } catch (e) { /* sin acción */ }
      try { cambiarEmojis(document.body); } catch (e) { /* quedan los emojis */ }
    });
  }

  // ------------------------------------------------------------------
  // Inicio
  // ------------------------------------------------------------------

  // ------------------------------------------------------------------
  // Categorías y subcategorías (menú ☰ › Categorías)
  // Se puede crear, renombrar, cambiar de ícono, mover y eliminar.
  // ------------------------------------------------------------------

  const CLAVE_CATEGORIAS = 'mftCategorias_v1'; // versión anterior (se sigue leyendo)
  const CLAVE_SNAPSHOT = 'mftCategorias_v2';   // estado completo actual
  const ICONOS_ELEGIBLES = [
    'utensils', 'cart', 'coffee', 'soda', 'icecream', 'bus', 'car', 'fuel', 'plane', 'home', 'bulb', 'wrench',
    'cross', 'pill', 'heart', 'bag', 'shirt', 'gift', 'game', 'music', 'dumbbell', 'book', 'briefcase', 'card',
    'coins', 'wallet', 'phone', 'mail', 'paw', 'target', 'trend', 'chart', 'box', 'tag',
    'piggy', 'shield', 'sprout', 'receipt', 'camera', 'calendar',
    'headphones', 'stadium', 'ball', 'film', 'tv', 'play', 'wifi', 'scissors', 'grad', 'bed', 'key', 'bike', 'train', 'beer',
    'pizza', 'apple', 'store', 'drop', 'flame', 'bolt', 'laptop', 'sparkles', 'sun', 'ticket', 'bank', 'cloud', 'repeat',
    'users', 'cake'
  ];

  // Cada categoría tiene su color: se usa en el ícono de los movimientos y en las listas.
  const CLAVE_COLORES = 'mftCatColores_v1';
  const PALETA = ['#16a34a', '#8a8a93', '#4ade80', '#6b6b74', '#15803d', '#a1a1aa', '#86efac', '#52525b', '#22c55e', '#c4c4cc'];
  let COLORES = {};
  try { COLORES = JSON.parse(localStorage.getItem(CLAVE_COLORES) || '{}') || {}; } catch (e) { COLORES = {}; }
  function guardarColores() { try { localStorage.setItem(CLAVE_COLORES, JSON.stringify(COLORES)); } catch (e) { /* sin almacenamiento */ } }
  function colorDe(cat) {
    if (cat === '__ingreso') return '#16a34a';
    if (!cat || cat === '__otro') return '#6b6b8f';
    if (COLORES[cat] == null || !PALETA[COLORES[cat]]) {
      const uso = PALETA.map((_, i) => Object.values(COLORES).filter(v => v === i).length);
      COLORES[cat] = uso.indexOf(Math.min(...uso));
      guardarColores();
    }
    return PALETA[COLORES[cat]];
  }
  function estiloCat(cat) {
    const oscuro = document.documentElement.getAttribute('data-tema') === 'oscuro';
    if (cat === '__ingreso') return oscuro ? { fg: '#4ade80', bg: 'rgba(74,222,128,.14)' } : { fg: '#16a34a', bg: 'rgba(22,163,74,.12)' };
    return oscuro ? { fg: '#e9e8ff', bg: 'rgba(255,255,255,.08)' } : { fg: '#1b1942', bg: 'rgba(27,25,66,.06)' };
  }
  let iconoManual = false;
  const detAbiertos = {}; // secciones desplegadas (color / ícono)
  let colorNuevo = 0;
  let creando = false;

  let paginaCat = null;
  let catAbierta = null;
  let iconoNuevo = 'box';
  let subEditando = null; // { cat, sub }

  function emojiDe(icono) {
    return EMO[icono] || Object.keys(EMOJI_A_ICONO).find(k => EMOJI_A_ICONO[k] === icono) || '📦';
  }

  function iconoDe(cat) {
    return EMOJI_A_ICONO[String(emojiCategoria(cat)).replace(/\uFE0F/g, '')] || 'box';
  }

  function agregarSubA(lista, sub) {
    if (lista.includes(sub)) return;
    const i = lista.indexOf('Otros');
    if (i >= 0) lista.splice(i, 0, sub); else lista.push(sub);
  }

  // Versión anterior: solo agregados. Se lee una vez y después manda el estado completo.
  function aplicarCategorias() {
    let c;
    try { c = JSON.parse(localStorage.getItem(CLAVE_CATEGORIAS) || '{}'); } catch (e) { c = {}; }
    (Array.isArray(c.nuevas) ? c.nuevas : []).forEach(n => {
      if (!CATEGORIAS.includes(n)) CATEGORIAS.push(n);
      if (!SUBCATEGORIAS[n]) SUBCATEGORIAS[n] = ['Otros'];
    });
    Object.entries(c.subs && typeof c.subs === 'object' ? c.subs : {}).forEach(([cat, lista]) => {
      const base = SUBCATEGORIAS[cat] || (SUBCATEGORIAS[cat] = ['Otros']);
      (lista || []).forEach(s => agregarSubA(base, s));
    });
    Object.entries(c.iconos && typeof c.iconos === 'object' ? c.iconos : {}).forEach(([cat, ic]) => {
      EMOJIS_CATEGORIA[cat] = /^[a-z]+$/i.test(ic) ? emojiDe(ic) : ic;
    });
  }

  function aplicarSnapshot() {
    let x;
    try { x = JSON.parse(localStorage.getItem(CLAVE_SNAPSHOT) || 'null'); } catch (e) { x = null; }
    if (!x || !Array.isArray(x.cats) || !x.cats.length) return;

    CATEGORIAS.splice(0, CATEGORIAS.length, ...x.cats.map(c => c.n));
    Object.keys(SUBCATEGORIAS).forEach(k => delete SUBCATEGORIAS[k]);
    Object.keys(EMOJIS_CATEGORIA).forEach(k => delete EMOJIS_CATEGORIA[k]);
    x.cats.forEach(c => {
      SUBCATEGORIAS[c.n] = Array.isArray(c.s) ? c.s.slice() : [];
      EMOJIS_CATEGORIA[c.n] = /^[a-z]+$/i.test(c.ic) ? emojiDe(c.ic) : c.ic;
    });
  }

  function guardarSnapshot() {
    const cats = CATEGORIAS.map(n => ({ n, ic: emojiCategoria(n), s: (SUBCATEGORIAS[n] || []).slice() }));
    try { localStorage.setItem(CLAVE_SNAPSHOT, JSON.stringify({ cats })); } catch (e) { /* sin almacenamiento */ }
  }

  // Preset de categorías (una sola vez): solo agrega y ordena, no borra nada.
  // Alimentación: Carnicería, Pollería, Vital, Verdulería, Kiosco, Ali, Soraya y "Otros" al final.
  // Mostaza y McDonald's pasan a Gustos. Los movimientos ya guardados no se tocan.
  const CLAVE_PRESET = 'mftPreset_v1';
  function aplicarPreset() {
    try { if (localStorage.getItem(CLAVE_PRESET)) return; } catch (e) { return; }
    const orden = ['Carnicería', 'Pollería', 'Vital', 'Verdulería', 'Kiosco', 'Ali', 'Soraya'];
    const aGustos = ['Mostaza', "McDonald's"];
    const norm = quitarAcentos;

    if (!CATEGORIAS.includes('Alimentación')) { CATEGORIAS.push('Alimentación'); }
    const ali = (SUBCATEGORIAS['Alimentación'] || []).slice();
    const resto = ali.filter(x => !orden.some(o => norm(o) === norm(x)) && norm(x) !== 'otros' && !aGustos.some(g => norm(g) === norm(x)));
    SUBCATEGORIAS['Alimentación'] = [...orden, ...resto, 'Otros'];

    if (!CATEGORIAS.includes('Gustos')) { CATEGORIAS.push('Gustos'); SUBCATEGORIAS['Gustos'] = ['Otros']; }
    const gus = SUBCATEGORIAS['Gustos'] || (SUBCATEGORIAS['Gustos'] = ['Otros']);
    aGustos.forEach(g => { if (!gus.some(x => norm(x) === norm(g))) agregarSubA(gus, g); });

    if (!EMOJIS_CATEGORIA['Alimentación']) EMOJIS_CATEGORIA['Alimentación'] = '🍔';
    guardarSnapshot();
    try { localStorage.setItem(CLAVE_PRESET, '1'); } catch (e) { /* sin almacenamiento */ }
  }

  // Después de cada cambio: se guarda y la app se vuelve a dibujar.
  function persistir(tocoDatos) {
    guardarSnapshot();
    if (tocoDatos) { try { guardar(); } catch (e) { /* sin acción */ } }
    else { try { actualizar(); } catch (e) { /* sin acción */ } }
    renderCategorias();
  }

  const GRUPOS_ICONOS = [
    ['Comida', ['utensils', 'pizza', 'coffee', 'soda', 'icecream', 'beer', 'cake', 'apple', 'cart', 'store']],
    ['Transporte', ['car', 'bus', 'train', 'bike', 'fuel', 'plane', 'key']],
    ['Hogar y servicios', ['home', 'bed', 'bulb', 'bolt', 'drop', 'flame', 'wifi', 'wrench', 'phone', 'laptop', 'cloud']],
    ['Salud y cuidado', ['cross', 'pill', 'dumbbell', 'scissors', 'sparkles', 'shield', 'heart']],
    ['Compras', ['bag', 'shirt', 'gift', 'tag', 'receipt', 'ticket']],
    ['Ocio', ['game', 'music', 'headphones', 'film', 'tv', 'play', 'ball', 'stadium', 'camera', 'sun', 'paw']],
    ['Plata', ['card', 'wallet', 'coins', 'piggy', 'bank', 'trend', 'chart', 'repeat', 'target', 'briefcase']],
    ['Otros', ['book', 'grad', 'users', 'mail', 'calendar', 'box', 'sprout']]
  ];
  function chipsIconos(elegido) {
    return GRUPOS_ICONOS.map(([t, lista]) =>
      `<h5 class="cat-grupo">${t}</h5><div class="cat-grid">${lista.map(n =>
        `<button type="button" class="cat-icopick ${n === elegido ? 'sel' : ''}" data-ic="${n}" aria-label="Ícono ${n}">${emoIcono(n)}</button>`).join('')}</div>`
    ).join('');
  }

  function desplegable(clave, titulo, vista, contenido) {
    return `<details class="cat-det" data-det="${escapar(clave)}" ${detAbiertos[clave] ? 'open' : ''}>
      <summary><span class="cat-det-t">${titulo}</span><span class="cat-det-v">${vista}</span><span class="cat-det-f">›</span></summary>
      <div class="cat-det-c">${contenido}</div></details>`;
  }

  function htmlCategorias() {
    const colores = id => PALETA.map((c, i) =>
      `<button type="button" class="cat-color ${i === id ? 'sel' : ''}" data-cc="${i}" style="--cc:${c}" aria-label="Color ${i + 1}"></button>`).join('');
    const items = CATEGORIAS.map(cat => {
      const abierta = cat === catAbierta;
      const subs = SUBCATEGORIAS[cat] || [];
      const nombre = escapar(cat);
      let cuerpo = '';

      if (abierta) {
        const chips = subs.map(s => {
          const editando = subEditando && subEditando.cat === cat && subEditando.sub === s;
          return `<span class="cat-chip ${editando ? 'editando' : ''}">${escapar(s)}
            <button type="button" data-editsub="${escapar(s)}" data-cat="${nombre}" aria-label="Editar ${escapar(s)}">${svgIcono('edit')}</button>
            <button type="button" data-quitarsub="${escapar(s)}" data-cat="${nombre}" aria-label="Quitar ${escapar(s)}">${svgIcono('x')}</button></span>`;
        }).join('');

        let editor = '';
        if (subEditando && subEditando.cat === cat) {
          const destinos = CATEGORIAS.map(c =>
            `<option value="${escapar(c)}" ${c === cat ? 'selected' : ''}>${escapar(c)}</option>`).join('');
          editor = `<div class="cat-subedit">
            <small>Editar subcategoría</small>
            <input class="cat-input" maxlength="30" value="${escapar(subEditando.sub)}" data-subnombre>
            <small>Pertenece a</small>
            <select class="cat-select" data-subdest>${destinos}</select>
            <div class="cat-fila">
              <button type="button" class="cat-sec" data-guardarsub>Guardar</button>
              <button type="button" class="cat-claro" data-cancelsub>Cancelar</button>
            </div>
            <small>Si la pasás a otra categoría, los movimientos que ya la usan se mueven con ella.</small>
          </div>`;
        }

        cuerpo = `<div class="cat-cuerpo">
          <small>Nombre</small>
          <div class="cat-fila">
            <input class="cat-input" maxlength="25" value="${nombre}" data-nombrecat="${nombre}">
            <button type="button" class="cat-sec" data-renombrar="${nombre}">Guardar</button>
          </div>
          ${desplegable(cat + ':color', 'Color', `<i class="cat-punto" style="background:${colorDe(cat)}"></i>`,
            `<div class="cat-colores" data-cpick="${nombre}">${colores(COLORES[cat] != null ? COLORES[cat] : PALETA.indexOf(colorDe(cat)))}</div>`)}
          ${desplegable(cat + ':icono', 'Ícono', `<i class="cat-mini">${`<span class="emo">${emojiCategoria(cat)}</span>`}</i>`,
            `<div class="cat-iconos cat-gr" style="--cc:${colorDe(cat)}" data-pick="${nombre}">${chipsIconos(iconoDe(cat))}</div>`)}
          <small>Subcategorías</small>
          <div class="cat-subs">${chips || '<small>Todavía no tiene subcategorías.</small>'}</div>
          ${editor}
          <div class="cat-fila">
            <input class="cat-input" maxlength="30" placeholder="Nueva subcategoría" data-subinput="${nombre}">
            <button type="button" class="cat-sec" data-addsub="${nombre}">Agregar</button>
          </div>
          <p class="cat-error" data-err="${nombre}" hidden></p>
          <button type="button" class="cat-borrar" data-borrar="${nombre}">Eliminar categoría</button>
        </div>`;
      }

      return `<div class="cat-item ${abierta ? 'abierta' : ''}">
        <button type="button" class="cat-cab" data-abrir="${nombre}">
          <span class="cat-ico" style="background:${estiloCat(cat).bg} !important;color:${estiloCat(cat).fg} !important">${`<span class="emo">${emojiCategoria(cat)}</span>`}</span>
          <span class="cat-nom"><b>${nombre}</b><small>${subs.length} ${subs.length === 1 ? 'subcategoría' : 'subcategorías'}</small></span>
          <span class="cat-flecha">›</span>
        </button>${cuerpo}</div>`;
    }).join('');

    const nuevaCat = creando
      ? `<div class="cat-nueva">
          <div class="cat-prev"><span class="cat-ico" id="catPrevIco" style="background:${PALETA[colorNuevo]}24 !important;color:${PALETA[colorNuevo]} !important">${emoIcono(iconoNuevo)}</span>
            <input class="cat-input" id="catNombre" maxlength="25" placeholder="Nombre. Ej. Mascotas"></div>
          <div id="catSug" class="cat-sug"></div>
          ${desplegable('nueva:color', 'Color', `<i class="cat-punto" style="background:${PALETA[colorNuevo]}"></i>`,
            `<div class="cat-colores" data-cpick="__nueva">${colores(colorNuevo)}</div>`)}
          ${desplegable('nueva:icono', 'Todos los íconos', `<i class="cat-mini">${emoIcono(iconoNuevo)}</i>`,
            `<div class="cat-iconos cat-gr" style="--cc:${PALETA[colorNuevo]}" data-pick="__nueva">${chipsIconos(iconoNuevo)}</div>`)}
          <p class="cat-error" id="catError" hidden></p>
          <div class="cat-fila"><button type="button" class="cat-claro" data-cancelnueva>Cancelar</button>
          <button type="button" class="cat-primario" data-crear>Crear categoría</button></div>
        </div>`
      : `<button type="button" class="cat-agregar" data-nueva><span>${svgIcono('plus')}</span>Nueva categoría</button>`;
    return `${nuevaCat}
      <h4 class="cat-titulo">Tus categorías <small>${CATEGORIAS.length}</small></h4>
      ${items}
      <p class="cat-nota">Si eliminás una categoría o subcategoría, los movimientos que ya la usaban se conservan.</p>`;
  }

  function actualizarSug() {
    const caja = $('catSug'); if (!caja) return;
    const txt = $('catNombre') ? $('catNombre').value : '';
    const lista = sugerirIconos(txt);
    if (!lista.length) {
      caja.innerHTML = txt.trim().length >= 2
        ? '<small class="cat-sug-nada">No encontré una sugerencia para ese nombre. Elegí uno de la lista de abajo.</small>'
        : '<small class="cat-sug-nada">Escribí el nombre y te sugiero un ícono.</small>';
      return;
    }
    caja.innerHTML = '<small>Te sugiero</small><div class="cat-iconos cat-sug-fila" data-pick="__nueva">' +
      lista.map(n => `<button type="button" class="cat-icopick ${n === iconoNuevo ? 'sel' : ''}" data-ic="${n}" style="background:${PALETA[colorNuevo]}2b !important;background-image:none !important" aria-label="Ícono ${n}">${emoIcono(n)}</button>`).join('') + '</div>';
  }

  function renderCategorias() {
    if (!paginaCat) return;
    const cuerpo = paginaCat.querySelector('.pagina-cuerpo');
    const escrito = $('catNombre') ? $('catNombre').value : '';
    cuerpo.innerHTML = htmlCategorias();
    if ($('catNombre')) $('catNombre').value = escrito;
    actualizarSug();
  }

  function errorCategoria(cat, mensaje) {
    const e = cat == null ? $('catError')
      : Array.from(paginaCat.querySelectorAll('[data-err]')).find(x => x.dataset.err === cat);
    if (e) { e.textContent = mensaje; e.hidden = !mensaje; }
  }

  const limpiar = t => String(t || '').trim().replace(/\s+/g, ' ');
  const igual = (a, b) => a.toLowerCase() === b.toLowerCase();

  function crearCategoria() {
    const nombre = limpiar($('catNombre').value);
    if (!nombre) return errorCategoria(null, 'Escribí un nombre para la categoría.');
    if (CATEGORIAS.some(c => igual(c, nombre))) return errorCategoria(null, 'Ya existe una categoría con ese nombre.');

    CATEGORIAS.push(nombre);
    SUBCATEGORIAS[nombre] = ['Otros'];
    EMOJIS_CATEGORIA[nombre] = emojiDe(iconoNuevo);
    COLORES[nombre] = colorNuevo; guardarColores();
    creando = false; iconoManual = false; detAbiertos['nueva:color'] = false; detAbiertos['nueva:icono'] = false; colorNuevo = (colorNuevo + 1) % PALETA.length;

    $('catNombre').value = '';
    catAbierta = nombre;
    iconoNuevo = 'box';
    persistir(false);
  }

  function cambiarIcono(cat, icono) {
    EMOJIS_CATEGORIA[cat] = emojiDe(icono);
    persistir(false);
  }

  function renombrarCategoria(cat) {
    const campo = Array.from(paginaCat.querySelectorAll('[data-nombrecat]')).find(x => x.dataset.nombrecat === cat);
    const nuevo = limpiar(campo && campo.value);
    if (!nuevo) return errorCategoria(cat, 'El nombre no puede quedar vacío.');
    if (nuevo === cat) return errorCategoria(cat, '');
    if (CATEGORIAS.some(c => c !== cat && igual(c, nuevo))) return errorCategoria(cat, 'Ya existe una categoría con ese nombre.');

    CATEGORIAS[CATEGORIAS.indexOf(cat)] = nuevo;
    SUBCATEGORIAS[nuevo] = SUBCATEGORIAS[cat] || [];
    delete SUBCATEGORIAS[cat];
    EMOJIS_CATEGORIA[nuevo] = EMOJIS_CATEGORIA[cat];
    delete EMOJIS_CATEGORIA[cat];
    if (COLORES[cat] != null) { COLORES[nuevo] = COLORES[cat]; delete COLORES[cat]; guardarColores(); }

    // Todo lo que usaba el nombre viejo pasa al nuevo.
    datos.movimientos.forEach(m => { if (m.categoria === cat) m.categoria = nuevo; });
    datos.deudas.forEach(d => { if (d.categoria === cat) d.categoria = nuevo; });
    Object.values(datos.presupuestos || {}).forEach(mes => {
      if (mes && Object.prototype.hasOwnProperty.call(mes, cat)) { mes[nuevo] = mes[cat]; delete mes[cat]; }
    });
    REGLAS_CLASIFICACION.forEach(r => { if (r.categoria === cat) r.categoria = nuevo; });

    if (catAbierta === cat) catAbierta = nuevo;
    if (categoriaAbierta === cat) categoriaAbierta = nuevo;
    subEditando = null;
    persistir(true);
  }

  function eliminarCategoria(cat) {
    if (CATEGORIAS.length <= 1) return errorCategoria(cat, 'Tiene que quedar al menos una categoría.');
    CATEGORIAS.splice(CATEGORIAS.indexOf(cat), 1);
    delete SUBCATEGORIAS[cat];
    delete EMOJIS_CATEGORIA[cat];
    delete COLORES[cat]; guardarColores();
    catAbierta = null;
    subEditando = null;
    persistir(false);
  }

  function agregarSubcategoria(cat) {
    const campo = Array.from(paginaCat.querySelectorAll('[data-subinput]')).find(x => x.dataset.subinput === cat);
    const sub = limpiar(campo && campo.value);
    const lista = SUBCATEGORIAS[cat] || (SUBCATEGORIAS[cat] = []);

    if (!sub) return errorCategoria(cat, 'Escribí el nombre de la subcategoría.');
    if (lista.some(s => igual(s, sub))) return errorCategoria(cat, 'Esa subcategoría ya existe.');

    agregarSubA(lista, sub);
    persistir(false);
  }

  function quitarSubcategoria(cat, sub) {
    SUBCATEGORIAS[cat] = (SUBCATEGORIAS[cat] || []).filter(s => s !== sub);
    if (subEditando && subEditando.cat === cat && subEditando.sub === sub) subEditando = null;
    persistir(false);
  }

  // Renombra una subcategoría y, si hace falta, la pasa a otra categoría.
  function guardarSubcategoria() {
    if (!subEditando) return;
    const { cat, sub } = subEditando;
    const nuevo = limpiar(paginaCat.querySelector('[data-subnombre]')?.value);
    const destino = paginaCat.querySelector('[data-subdest]')?.value || cat;

    if (!nuevo) return errorCategoria(cat, 'El nombre no puede quedar vacío.');

    const listaDestino = SUBCATEGORIAS[destino] || (SUBCATEGORIAS[destino] = []);
    const hayRepetida = listaDestino.some(s => igual(s, nuevo) && !(destino === cat && s === sub));
    if (hayRepetida) return errorCategoria(cat, 'Ya existe esa subcategoría en la categoría elegida.');

    const origen = SUBCATEGORIAS[cat] || [];
    if (destino === cat) {
      const i = origen.indexOf(sub);
      if (i >= 0) origen[i] = nuevo;
    } else {
      SUBCATEGORIAS[cat] = origen.filter(s => s !== sub);
      agregarSubA(listaDestino, nuevo);
    }

    datos.movimientos.forEach(m => {
      if (m.categoria === cat && m.subcategoria === sub) { m.categoria = destino; m.subcategoria = nuevo; }
    });
    REGLAS_CLASIFICACION.forEach(r => {
      if (r.categoria === cat && r.sub === sub) { r.categoria = destino; r.sub = nuevo; }
    });

    subEditando = null;
    if (destino !== cat) catAbierta = destino;
    persistir(true);
  }

  function abrirCategorias() {
    if (!paginaCat) {
      paginaCat = document.createElement('div');
      paginaCat.className = 'pagina-fondo';
      paginaCat.id = 'paginaCategorias';
      paginaCat.innerHTML =
        '<div class="pagina" role="dialog" aria-modal="true">' +
        '<div class="pagina-cab"><h3>Categorías</h3><button type="button" aria-label="Cerrar">✕</button></div>' +
        '<div class="pagina-cuerpo"></div></div>';
      document.body.appendChild(paginaCat);

      const cerrar = () => paginaCat.classList.remove('abierto');
      paginaCat.addEventListener('click', ev => { if (ev.target === paginaCat) cerrar(); });
      paginaCat.querySelector('.pagina-cab button').addEventListener('click', cerrar);
      document.addEventListener('keydown', ev => { if (ev.key === 'Escape') cerrar(); });

      paginaCat.addEventListener('click', ev => {
        const t = ev.target;

        const icono = t.closest('.cat-icopick');
        if (icono) {
          const destino = icono.closest('[data-pick]').dataset.pick;
          detAbiertos[(destino === '__nueva' ? 'nueva' : destino) + ':icono'] = false;
          if (destino === '__nueva') { iconoNuevo = icono.dataset.ic; iconoManual = true; const n = $('catNombre') ? $('catNombre').value : ''; renderCategorias(); if ($('catNombre')) $('catNombre').value = n; }
          else cambiarIcono(destino, icono.dataset.ic);
          return;
        }

        const abrir = t.closest('[data-abrir]');
        if (abrir) {
          catAbierta = catAbierta === abrir.dataset.abrir ? null : abrir.dataset.abrir;
          subEditando = null;
          return renderCategorias();
        }

        const col = t.closest('.cat-color');
        if (col) {
          const dst = col.closest('[data-cpick]').dataset.cpick;
          detAbiertos[(dst === '__nueva' ? 'nueva' : dst) + ':color'] = false;
          if (dst === '__nueva') { colorNuevo = Number(col.dataset.cc); const n = $('catNombre') ? $('catNombre').value : ''; renderCategorias(); if ($('catNombre')) $('catNombre').value = n; }
          else { COLORES[dst] = Number(col.dataset.cc); guardarColores(); persistir(false); }
          return;
        }
        if (t.closest('[data-nueva]')) { creando = true; catAbierta = null; renderCategorias(); const i = $('catNombre'); if (i) i.focus(); return; }
        if (t.closest('[data-cancelnueva]')) { creando = false; iconoManual = false; iconoNuevo = 'box'; return renderCategorias(); }
        if (t.closest('[data-crear]')) return crearCategoria();

        const renombrar = t.closest('[data-renombrar]');
        if (renombrar) return renombrarCategoria(renombrar.dataset.renombrar);

        const agregar = t.closest('[data-addsub]');
        if (agregar) return agregarSubcategoria(agregar.dataset.addsub);

        const editar = t.closest('[data-editsub]');
        if (editar) { subEditando = { cat: editar.dataset.cat, sub: editar.dataset.editsub }; return renderCategorias(); }

        const quitar = t.closest('[data-quitarsub]');
        if (quitar) return quitarSubcategoria(quitar.dataset.cat, quitar.dataset.quitarsub);

        if (t.closest('[data-guardarsub]')) return guardarSubcategoria();
        if (t.closest('[data-cancelsub]')) { subEditando = null; return renderCategorias(); }

        // Eliminar una categoría pide una segunda pulsación, sin cuadros del navegador.
        const borrar = t.closest('[data-borrar]');
        if (borrar) {
          if (borrar.dataset.confirma) return eliminarCategoria(borrar.dataset.borrar);
          borrar.dataset.confirma = '1';
          borrar.textContent = 'Tocá de nuevo para confirmar';
          setTimeout(() => {
            if (borrar.isConnected) { delete borrar.dataset.confirma; borrar.textContent = 'Eliminar categoría'; }
          }, 3000);
        }
      });

      paginaCat.addEventListener('toggle', ev => {
        const d = ev.target;
        if (d.dataset && d.dataset.det) detAbiertos[d.dataset.det] = d.open;
      }, true);

      paginaCat.addEventListener('input', ev => {
        if (ev.target.id !== 'catNombre') return;
        const s = sugerirIconos(ev.target.value);
        if (!iconoManual) iconoNuevo = s.length ? s[0] : 'box';
        actualizarSug();
        const pv = $('catPrevIco'); if (pv) pv.innerHTML = emoIcono(iconoNuevo);
        const mini = paginaCat.querySelector('[data-det="nueva:icono"] .cat-mini'); if (mini) mini.innerHTML = emoIcono(iconoNuevo);
      });

      paginaCat.addEventListener('keydown', ev => {
        if (ev.key !== 'Enter') return;
        const el = ev.target;
        if (el.id === 'catNombre') { ev.preventDefault(); crearCategoria(); }
        else if (el.dataset && el.dataset.subinput) { ev.preventDefault(); agregarSubcategoria(el.dataset.subinput); }
        else if (el.dataset && el.dataset.nombrecat) { ev.preventDefault(); renombrarCategoria(el.dataset.nombrecat); }
        else if (el.hasAttribute && el.hasAttribute('data-subnombre')) { ev.preventDefault(); guardarSubcategoria(); }
      });
    }

    renderCategorias();
    paginaCat.classList.add('abierto');
  }

  // El botón vive dentro del menú ☰, que la app arma recién al abrirlo.
  window.mftAbrirCategorias = function () { abrirCategorias(); };
  function inyectarEnMenu() {
    return; // ahora la entrada "Categorías" la arma el propio menú
    const lista = document.querySelector('.menu-lista');
    if (!lista || lista.querySelector('[data-cat-menu]')) return;

    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'menu-op';
    boton.dataset.catMenu = '1';
    boton.innerHTML = `<i>${svgIcono('tag')}</i><span>Categorías</span>`;
    boton.addEventListener('click', () => {
      document.querySelector('.menu-fondo')?.classList.remove('abierto');
      setTimeout(abrirCategorias, 0);
    });
    lista.insertBefore(boton, lista.children[1] || null);
  }

  function refrescarApp() {
    try { actualizar(); } catch (e) { /* sin acción */ }
  }

  function iniciar() {
    window.mftIconos = { svg: svgIcono, emo: emoIcono, emoCat: c => emojiCategoria(c), P, categoria: iconoDe, estilo: estiloCat, color: colorDe };
    aplicarCategorias();
    aplicarSnapshot();
    aplicarPreset();
    acomodarInicio();
    acomodarDeudas();
    escucharToques();
    enlazarComprobantes();
    corregirPresupuestos();
    vigilarObjetivos();
    refrescarApp();

    const estadisticasPrevia = window.mostrarEstadisticas;
    if (typeof estadisticasPrevia === 'function') {
      window.mostrarEstadisticas = function () {
        const r = estadisticasPrevia.apply(this, arguments);
        try { mejorarEstadisticas(); } catch (e) { /* queda como estaba */ }
        return r;
      };
    }
    try { mejorarEstadisticas(); } catch (e) { /* queda como estaba */ }

    const asistentePrevio = window.consultarAsistente;
    if (typeof asistentePrevio === 'function') {
      window.consultarAsistente = function () {
        const r = asistentePrevio.apply(this, arguments);
        try { ajustarAsistente(); } catch (e) { /* queda como estaba */ }
        programarEmojis();
        return r;
      };
    }

    const actualizarPrevia = window.actualizar;
    if (typeof actualizarPrevia === 'function') {
      window.actualizar = function () {
        const r = actualizarPrevia.apply(this, arguments);
        try { recolorarSemaforo(); } catch (e) { /* sin acción */ }
        return r;
      };
    }
    recolorarSemaforo();

    const tema = document.querySelector('meta[name="theme-color"]');
    if (tema) tema.setAttribute('content', '#6b6b8f');

    new MutationObserver(programarEmojis).observe(document.body, { childList: true, subtree: true });
    programarEmojis();
  }

  iniciar();

})();

;
'use strict';

// ======================================================================
// MIS FINANZAS TRACKER — tarjetas.js
// Tarjetas de los bocetos aprobados, armadas con tus datos reales:
//  · Inicio: saldo con ojo y evolución, ingresos/gastos, capacidad diaria,
//    próximo ingreso y próximos vencimientos.
//  · Deudas: resumen con barras reales y filas con detalle al tocar.
//  · Objetivos: resumen, filtros y tarjetas con Editar / Ver detalles.
//  · Estadísticas: resumen, panorama y torta con lista al costado.
// No cambia ninguna cuenta ni ningún dato. Se carga DESPUÉS de unificar.js.
// ======================================================================

(function () {

  if (!window.mftIconos) return;

  const $ = id => document.getElementById(id);
  const esc = escapar;
  const ico = n => window.mftIconos.svg(n);

  // Íconos que faltaban para estas tarjetas
  Object.assign(window.mftIconos.P, {
    arrowdown: '<path d="M12 5v14M19 12l-7 7-7-7"/>',
    arrowup: '<path d="M12 19V5M5 12l7-7 7 7"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M17.9 17.9A10.4 10.4 0 0 1 12 19C5.5 19 2 12 2 12a18.4 18.4 0 0 1 4.1-5.1M9.9 4.2A9.8 9.8 0 0 1 12 4c6.5 0 10 8 10 8a18.5 18.5 0 0 1-2.2 3.2M1 1l22 22M14.1 14.1a3 3 0 1 1-4.2-4.2"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    piggy: '<path d="M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4c1-.5 1.7-1 2-2h2v-4h-2c0-1-.5-1.5-1-2z"/><path d="M2 9.5c0 .8.7 1.5 1.5 1.5M16 11h.01"/>'
  });

  // ------------------------------------------------------------------
  // Utilidades
  // ------------------------------------------------------------------

  const fm = n => { const v = Number(n) || 0; return v < 0 ? '-' + formato(-v) : formato(v); };
  const cap = s => String(s || '').charAt(0).toUpperCase() + String(s || '').slice(1);
  const dmy = iso => { const [a, m, d] = String(iso).split('-'); return `${d}/${m}/${a}`; };
  const dm = iso => `${String(iso).slice(8, 10)}/${String(iso).slice(5, 7)}`;

  function diaCorto(iso) {
    const t = new Date(iso + 'T12:00:00').toLocaleDateString('es-AR', { weekday: 'short' }).replace('.', '');
    return cap(t) + '.';
  }

  function sumarDias(iso, n) {
    const d = new Date(iso + 'T12:00:00');
    d.setDate(d.getDate() + n);
    return fechaLocal(d);
  }

  // Variación porcentual contra el mes anterior (null si no se puede comparar)
  function variacion(actual, previo) {
    if (!Number.isFinite(previo) || previo === 0) return null;
    return (actual - previo) / Math.abs(previo) * 100;
  }

  function chipVar(p, subeEsBueno) {
    if (p === null) return '';
    const sube = p >= 0;
    const bueno = sube === subeEsBueno;
    return `<span class="ic-var ${bueno ? 'ok' : 'mal'}">${ico(sube ? 'arrowup' : 'arrowdown')}${Math.round(Math.abs(p))}%</span>`;
  }

  function mesesAdelante(n) {
    const h = new Date();
    const lista = [];
    for (let i = 0; i < n; i++) lista.push(fechaLocal(new Date(h.getFullYear(), h.getMonth() + i, 1)).slice(0, 7));
    return lista;
  }

  function barras(valores, titulos) {
    const max = Math.max(...valores, 1);
    return valores.map((v, i) =>
      `<i class="${i === 0 || i === valores.length - 1 ? 'fuerte' : ''}" style="height:${Math.max(14, Math.round(v / max * 100))}%" title="${esc(titulos[i])}: ${esc(formato(v))}"></i>`
    ).join('');
  }

  // Hoja inferior para detalles
  function abrirHoja(html) {
    let fondo = $('detalleFondo');
    if (!fondo) {
      fondo = document.createElement('div');
      fondo.className = 'sheet-fondo';
      fondo.id = 'detalleFondo';
      fondo.innerHTML = '<div class="sheet detalle-hoja" role="dialog" aria-modal="true" id="detalleHoja"></div>';
      document.body.appendChild(fondo);
      fondo.addEventListener('click', alTocarHoja);
      document.addEventListener('keydown', ev => { if (ev.key === 'Escape') cerrarHoja(); });
    }
    $('detalleHoja').innerHTML = html;
    fondo.classList.add('abierto');
  }

  // Corregir el total de ingresos o gastos del mes (no toca movimientos ni el saldo)
  function abrirAjusteMes(tipo) {
    if (tipo !== 'ingresos' && tipo !== 'gastos') return;
    const mes = obtenerMes();
    const r = calcularResumenMes(mes);
    const mostrado = tipo === 'ingresos' ? r.ingresos : r.gastos;
    const aj = Number((((datos.ajustesMes || {})[mes]) || {})[tipo]) || 0;
    const titulo = tipo === 'ingresos' ? 'Ingresos del mes' : 'Gastos del mes';
    abrirHoja(`
      <div class="sheet-barra"></div>
      <div class="dd-cab">
        <span class="dd-ico">${ico(tipo === 'ingresos' ? 'arrowdown' : 'arrowup')}</span>
        <div><h3>${titulo}</h3><small>Corregí el total si no coincide con tus cuentas</small></div>
      </div>
      <div class="dd-grid">
        <div><small>Ahora se muestra</small><strong>${esc(formato(mostrado))}</strong></div>
        <div><small>Suma de movimientos</small><strong>${esc(formato(mostrado - aj))}</strong></div>
      </div>
      <div class="campo">
        <label for="ajusteValor">Valor correcto</label>
        <input class="input" id="ajusteValor" type="number" min="0" step="0.01" inputmode="decimal" value="${Math.round(mostrado * 100) / 100}">
      </div>
      <p class="nota">Esto no crea ni borra movimientos y no cambia tu dinero disponible. Los movimientos nuevos se siguen sumando a este valor.</p>
      <div class="dd-acc">
        <button type="button" class="dd-primario" data-do="ajuste-guardar" data-id="${tipo}">Guardar</button>
        <div class="dd-fila">
          ${aj ? `<button type="button" class="dd-sec" data-do="ajuste-reset" data-id="${tipo}">Volver al cálculo automático</button>` : ''}
          <button type="button" class="dd-sec" data-do="cerrar">Cancelar</button>
        </div>
      </div>`);
  }

  function guardarAjusteMes(tipo) {
    const campo = $('ajusteValor');
    const v = campo ? Number(String(campo.value).replace(',', '.')) : NaN;
    if (!isFinite(v) || v < 0) { alert('Ingresá un monto válido.'); return; }
    const mes = obtenerMes();
    const r = calcularResumenMes(mes);
    const mostrado = tipo === 'ingresos' ? r.ingresos : r.gastos;
    datos.ajustesMes = datos.ajustesMes || {};
    const e = datos.ajustesMes[mes] = datos.ajustesMes[mes] || {};
    const nuevo = Math.round(((Number(e[tipo]) || 0) + (v - mostrado)) * 100) / 100;
    if (nuevo) e[tipo] = nuevo; else delete e[tipo];
    guardar();
    actualizar();
  }

  function volverAlCalculo(tipo) {
    const mes = obtenerMes();
    if (datos.ajustesMes && datos.ajustesMes[mes]) delete datos.ajustesMes[mes][tipo];
    guardar();
    actualizar();
  }

  function cerrarHoja() {
    $('detalleFondo')?.classList.remove('abierto');
  }

  function alTocarHoja(ev) {
    if (ev.target.id === 'detalleFondo') return cerrarHoja();
    const boton = ev.target.closest('[data-do]');
    if (!boton) return;

    const accion = boton.dataset.do;
    const id = boton.dataset.id;
    cerrarHoja();

    // Se usan las mismas funciones de siempre: las cuentas no cambian.
    setTimeout(() => {
      switch (accion) {
        case 'ajuste-guardar': return guardarAjusteMes(id);
        case 'ajuste-reset': return volverAlCalculo(id);
        case 'pagar': return pagarCuota(Number(id));
        case 'deshacer': return deshacerPago(Number(id));
        case 'editar-deuda': return editarDeuda(Number(id));
        case 'eliminar-deuda': return eliminarDeuda(Number(id));
        case 'aportar': return aportarMeta(id);
        case 'retirar': return retirarMeta(id);
        case 'gastar-meta': return gastarMeta(id);
        case 'editar-meta': return editarMeta(id);
        case 'eliminar-meta': return eliminarMeta(id);
      }
    }, 0);
  }

  // ------------------------------------------------------------------
  // INICIO
  // ------------------------------------------------------------------

  const CLAVE_OJO = 'mftOcultarSaldo';

  function saldoOculto() {
    try { return localStorage.getItem(CLAVE_OJO) === '1'; } catch (e) { return false; }
  }

  function aplicarOjo() {
    const hero = document.querySelector('.balance-card');
    const ojo = $('icOjo');
    if (!hero || !ojo) return;
    const oculto = saldoOculto();
    hero.classList.toggle('oculto', oculto);
    ojo.innerHTML = ico(oculto ? 'eyeoff' : 'eye');
    ojo.setAttribute('aria-pressed', oculto ? 'true' : 'false');
  }


  function prepararInicio() {
    const hero = document.querySelector('.balance-card');
    if (!hero || hero.dataset.tarjetas) return;
    hero.dataset.tarjetas = '1';

    // La tarjeta vieja de "Podés gastar por día" sigue en la página (la app la actualiza) pero oculta.
    const diaria = document.querySelector('.daily-card');
    if (diaria) diaria.style.display = 'none';

    const cabecera = hero.querySelector('.balance-heading');
    const ojo = document.createElement('button');
    ojo.type = 'button';
    ojo.id = 'icOjo';
    ojo.className = 'ic-ojo';
    ojo.setAttribute('aria-label', 'Mostrar u ocultar el saldo');
    if (cabecera && cabecera.querySelector('span')) cabecera.querySelector('span').after(ojo);
    ojo.addEventListener('click', () => {
      try { localStorage.setItem(CLAVE_OJO, saldoOculto() ? '0' : '1'); } catch (e) { /* sin almacenamiento */ }
      aplicarOjo();
    });

    const evolucion = document.createElement('div');
    evolucion.id = 'icEvol';
    evolucion.className = 'ic-evol';
    const principal = hero.querySelector('.balance-main');
    if (principal) principal.after(evolucion);

    const grafico = document.createElement('div');
    grafico.id = 'icBarras';
    grafico.className = 'ic-barras';
    hero.append(grafico);

    const contenedor = document.createElement('div');
    contenedor.id = 'inicioTarjetas';
    hero.after(contenedor);

    contenedor.addEventListener('click', ev => {
      const destino = ev.target.closest('[data-ir]');
      if (!destino) return;
      const ir = destino.dataset.ir;

      if (ir.startsWith('ajuste:')) {
        abrirAjusteMes(ir.slice(7));
      } else if (ir === 'plan') {
        consultarAsistente();
        document.querySelector('#mft-ai-overlay .mft-tab-btn[data-tab="plan"]')?.click();
      } else if (ir === 'deudas') {
        mostrarPantalla('deudas');
      } else if (ir === 'ingreso') {
        // La fecha de cobro se cambia desde el menú ☰ › Próximo ingreso.
        document.querySelector('.menu-btn')?.click();
        document.querySelector('.menu-lista .menu-op')?.click();
      }
    });

    // "Ver todos" junto al título de movimientos
    const encabezado = document.querySelector('.movement-heading');
    if (encabezado && !$('icVerTodos')) {
      const boton = document.createElement('button');
      boton.type = 'button';
      boton.id = 'icVerTodos';
      boton.className = 'ic-vertodos';
      encabezado.append(boton);
      boton.addEventListener('click', () => {
        const total = datos.movimientos.length;
        movimientosVisibles = movimientosVisibles >= total ? 8 : total;
        mostrarMovimientos();
      });
    }
  }

  function renderInicio() {
    prepararInicio();
    const contenedor = $('inicioTarjetas');
    if (!contenedor) return;

    aplicarOjo();

    const mes = obtenerMes();
    const r = calcularResumenMes(mes);
    const meses = obtenerUltimosSeisMeses();
    const rp = calcularResumenMes(meses[meses.length - 2]);
    const hayPrevio = !!(rp.ingresos || rp.gastos);

    // Evolución contra el mes pasado
    const evolucion = $('icEvol');
    if (evolucion) {
      const p = hayPrevio ? variacion(r.balance, rp.balance) : null;
      evolucion.innerHTML = p === null
        ? '<span class="mut">Sin mes anterior para comparar</span>'
        : `<span class="${p >= 0 ? 'ok' : 'mal'}">${ico(p >= 0 ? 'arrowup' : 'arrowdown')}${p >= 0 ? '+' : '-'}${Math.round(Math.abs(p))}% balance vs. mes pasado</span>`;
    }

    // Barras: balance de los últimos 6 meses
    const grafico = $('icBarras');
    if (grafico) {
      grafico.innerHTML = barras(
        meses.map(m => Math.max(0, calcularResumenMes(m).balance)),
        meses.map(m => nombreMes(m))
      );
    }

    // Capacidad de gasto diario
    const limite = calcularLimite();
    const gastadoHoy = Number(datos.gastosHoy) || 0;
    const resto = Math.max(0, limite - gastadoHoy);
    const pct = limite > 0 ? Math.min(100, gastadoHoy / limite * 100) : (gastadoHoy > 0 ? 100 : 0);
    const pasado = gastadoHoy > limite;
    const estado = $('estado') ? $('estado').textContent : '';
    // Semáforo: verde = vas bien, amarillo = te queda poco, rojo = sin margen o te pasaste
    const semaforo = (limite <= 0 || gastadoHoy > limite) ? 'rojo' : (gastadoHoy >= limite * 0.7 ? 'amarillo' : 'verde');
    const semTexto = semaforo === 'rojo'
      ? (limite <= 0 ? 'Hoy no tenés margen para gastar' : 'Te pasaste del límite de hoy')
      : semaforo === 'amarillo' ? 'Te queda poco para hoy' : 'Vas bien';

    // Próximo ingreso
    const fecha = datos.fechaProximoIngreso;
    const dias = Number(datos.diasRestantes) || 0;
    const cuando = dias === 0 ? 'hoy' : dias === 1 ? 'mañana' : `en ${dias} días`;
    let estimado = null;
    try { estimado = window.mftSalvador && window.mftSalvador.ingresoEstimado(); } catch (e) { estimado = null; }
    const fechaCorta = `${diaCorto(fecha)} ${dm(fecha)}`;
    const fechaCobro = fecha ? `${fecha.slice(8, 10)}/${fecha.slice(5, 7)}/${fecha.slice(2, 4)}` : '—';

    // Próximos vencimientos (30 días, incluye vencidas)
    const hoy = fechaLocal();
    const limite30 = sumarDias(hoy, 30);
    const pendientes = cuotasPendientes().sort((a, b) => a.vencimiento.localeCompare(b.vencimiento));
    const proximas = pendientes.filter(c => c.vencimiento <= limite30);
    const totalProximas = proximas.reduce((s, c) => s + Number(c.importe || 0), 0);
    const primera = proximas[0];
    const vencida = !!primera && primera.vencimiento < hoy;

    contenedor.innerHTML = `
      <div class="ic-fila">
        <button type="button" class="ic-card ic-editable" data-ir="ajuste:ingresos" aria-label="Corregir los ingresos del mes">
          <span class="ic-circ verde">${ico('arrowdown')}</span>
          <span class="ic-txt"><small>Ingresos del mes</small><strong>${fm(Math.round(r.ingresos))}</strong></span>
          <i class="ic-lapiz" aria-hidden="true">✎</i>
        </button>
        <button type="button" class="ic-card ic-editable" data-ir="ajuste:gastos" aria-label="Corregir los gastos del mes">
          <span class="ic-circ violeta">${ico('arrowup')}</span>
          <span class="ic-txt"><small>Gastos del mes</small><strong>${fm(Math.round(r.gastos))}</strong></span>
          <i class="ic-lapiz" aria-hidden="true">✎</i>
        </button>
      </div>

      <button type="button" class="ic-card ic-ancho" data-ir="plan">
        <i class="ic-sem sem-${semaforo}" role="img" aria-label="${esc(semTexto)}"></i>
        <span class="ic-circ azul">${ico('calendar')}</span>
        <span class="ic-txt">
          <small>Tu capacidad de gasto diario</small>
          <strong>${fm(resto)} <em>/ ${fm(limite)}</em></strong>
          <span class="ic-barra sem-${semaforo} ${pasado ? 'pasado' : ''}"><i style="width:${pct}%"></i></span>
          <small class="ic-nota sem-${semaforo}">Gastaste ${fm(gastadoHoy)} hoy · ${esc(semTexto)}</small>
        </span>
        <span class="ic-flecha">${ico('chevron')}</span>
      </button>`;
  }

  // "Hoy" y "Ayer" en los movimientos, y el botón Ver todos
  function etiquetasFecha() {
    const hoy = fechaLocal();
    const ayer = sumarDias(hoy, -1);
    document.querySelectorAll('.movement-copy p').forEach(p => {
      const nodo = p.firstChild;
      if (!nodo || nodo.nodeType !== 3) return;
      const m = nodo.nodeValue.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
      if (!m) return;
      const iso = `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
      if (iso === hoy) nodo.nodeValue = nodo.nodeValue.replace(m[0], 'Hoy');
      else if (iso === ayer) nodo.nodeValue = nodo.nodeValue.replace(m[0], 'Ayer');
    });

    const boton = $('icVerTodos');
    if (boton) {
      const total = datos.movimientos.length;
      boton.hidden = total <= 8;
      boton.textContent = movimientosVisibles >= total ? 'Ver menos' : 'Ver todos';
    }
  }

  // ------------------------------------------------------------------
  // DEUDAS
  // ------------------------------------------------------------------

  function prepararDeudas() {
    const panel = $('panelDeudas');
    if (!panel || panel.dataset.tarjetas) return;
    panel.dataset.tarjetas = '1';

    const resumenes = panel.querySelectorAll('.debt-panel > .debt-summary');
    const [total, proximo, compromisos] = resumenes;

    if (total) {
      const texto = document.createElement('div');
      texto.className = 'dh-text';
      while (total.firstChild) texto.appendChild(total.firstChild);
      const icono = document.createElement('span');
      icono.className = 'dh-ico';
      icono.innerHTML = ico('wallet');
      const grafico = document.createElement('div');
      grafico.id = 'dhBarras';
      grafico.className = 'ic-barras';
      total.classList.add('dh');
      total.append(icono, texto, grafico);
    }

    [[proximo, 'calendar'], [compromisos, 'receipt']].forEach(([tarjeta, icono]) => {
      if (!tarjeta) return;
      const texto = document.createElement('div');
      texto.className = 'dc-text';
      while (tarjeta.firstChild) texto.appendChild(tarjeta.firstChild);
      const circulo = document.createElement('span');
      circulo.className = 'dc-ico';
      circulo.innerHTML = ico(icono);
      tarjeta.classList.add('dc');
      tarjeta.append(circulo, texto);
    });

    const lista = $('listaDeudas');
    if (lista) {
      lista.addEventListener('click', ev => abrirDeuda(ev));
      lista.addEventListener('keydown', ev => {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); abrirDeuda(ev); }
      });
    }
  }

  function tipoDeuda(d) {
    const cuotas = d.cuotas || [];
    if (d.recurrente) return 'Recurrente mensual';
    return cuotas.length > 1 ? 'En cuotas' : 'Pago único';
  }

  function filaDeuda(d) {
    const cuotas = d.cuotas || [];
    const pagadas = cuotas.filter(c => c.pagada).length;
    const proxima = siguienteCuota(d);
    const estado = proxima ? estadoVencimiento(proxima) : null;
    const enCuotas = !d.recurrente && cuotas.length > 1;
    const porcentaje = cuotas.length ? pagadas / cuotas.length * 100 : 0;
    const icono = window.mftIconos.categoria(d.categoria || 'Deudas y cuotas');

    let pie;
    if (!proxima) {
      pie = '<span class="ic-pill ok">¡Pagado!</span>';
    } else if (enCuotas) {
      pie = `<span class="dr-pie"><span class="dr-barra"><i style="width:${porcentaje}%"></i></span></span>
             <small>${pagadas} de ${cuotas.length} cuotas pagadas</small>`;
    } else {
      const clase = estado.clase === 'debt-alert' ? 'mal' : estado.clase === 'debt-warning' ? 'azul' : '';
      const texto = estado.clase ? estado.texto : 'Pendiente';
      pie = `<span class="ic-pill ${clase}">${esc(texto)}</span>`;
    }

    const derecha = proxima
      ? `<strong class="dr-monto">-${esc(formato(proxima.importe))}</strong>
         <small class="dr-vence ${estado.clase === 'debt-alert' ? 'mal' : ''}">${ico('clock')}Vence: ${dmy(proxima.vencimiento)}</small>`
      : `<strong class="dr-listo">${ico('check')}</strong><small>Sin saldo</small>`;

    const cat = d.categoria && d.categoria !== 'Deudas y cuotas' ? esc(d.categoria) + ' · ' : '';
    return `<div class="dr" role="button" tabindex="0" data-deuda="${Number(d.id)}">
      <span class="dr-ico">${ico(icono)}</span>
      <span class="dr-main"><b>${esc(d.nombre)}</b><small>${cat}${tipoDeuda(d)}</small></span>
      <span class="dr-der">${derecha}</span>
      <span class="dr-flecha">${ico('chevron')}</span>
      <span class="dr-base">${pie}</span>
    </div>`;
  }

  function renderDeudas() {
    prepararDeudas();

    // Contadores en los filtros
    const cuenta = { todos: datos.deudas.length, pendiente: 0, proximo: 0, vencido: 0, pagado: 0 };
    datos.deudas.forEach(d => { cuenta[estadoDeuda(d)]++; });
    const nombres = { todos: 'Todos', pendiente: 'Pendientes', proximo: 'Próximos', vencido: 'Vencidos', pagado: 'Pagados' };
    document.querySelectorAll('#filtrosDeudas button').forEach(b => {
      const k = b.dataset.filtro;
      if (nombres[k]) b.textContent = `${nombres[k]} (${cuenta[k]})`;
    });

    // Barras del resumen: compromisos de los próximos 6 meses
    const grafico = $('dhBarras');
    if (grafico) {
      const meses = mesesAdelante(6);
      const pendientes = cuotasPendientes();
      const valores = meses.map((m, i) => pendientes
        .filter(c => i === 0 ? c.vencimiento.slice(0, 7) <= m : c.vencimiento.slice(0, 7) === m)
        .reduce((s, c) => s + Number(c.importe || 0), 0));
      grafico.innerHTML = barras(valores, meses.map(m => nombreMes(m)));
    }

    // Filas
    const lista = $('listaDeudas');
    if (!lista || !datos.deudas.length) return;

    const filas = datos.deudas
      .filter(d => filtroDeudas === 'todos' || estadoDeuda(d) === filtroDeudas)
      .sort((a, b) => {
        const x = siguienteCuota(a);
        const y = siguienteCuota(b);
        if (!x && !y) return 0;
        if (!x) return 1;
        if (!y) return -1;
        return x.vencimiento.localeCompare(y.vencimiento);
      });

    lista.innerHTML = filas.length
      ? filas.map(filaDeuda).join('')
      : '<p class="debt-empty">No hay compromisos en esta sección.</p>';
  }

  function abrirDeuda(ev) {
    const fila = ev.target.closest('.dr');
    if (!fila) return;
    const d = datos.deudas.find(x => Number(x.id) === Number(fila.dataset.deuda));
    if (!d) return;

    const cuotas = d.cuotas || [];
    const pagadas = cuotas.filter(c => c.pagada).length;
    const proxima = siguienteCuota(d);
    const estado = proxima ? estadoVencimiento(proxima) : null;
    const enCuotas = !d.recurrente && cuotas.length > 1;
    const icono = window.mftIconos.categoria(d.categoria || 'Deudas y cuotas');
    const id = Number(d.id);

    abrirHoja(`
      <div class="sheet-barra"></div>
      <div class="dd-cab">
        <span class="dd-ico">${ico(icono)}</span>
        <div><h3>${esc(d.nombre)}</h3><small>${esc(d.categoria || 'Deudas y cuotas')} · ${tipoDeuda(d)}</small></div>
      </div>
      <div class="dd-grid">
        <div><small>Saldo pendiente</small><strong>${esc(formato(saldoDeuda(d)))}</strong></div>
        <div><small>${enCuotas ? 'Próxima cuota' : 'Próximo pago'}</small><strong>${proxima ? esc(formato(proxima.importe)) : '$0'}</strong></div>
        <div><small>Vencimiento</small><strong class="${estado && estado.clase === 'debt-alert' ? 'mal' : ''}">${proxima ? dmy(proxima.vencimiento) : '—'}</strong></div>
        <div><small>Total</small><strong>${esc(formato(d.montoTotal))}</strong></div>
      </div>
      ${enCuotas ? `<div class="dd-prog"><span class="dr-barra"><i style="width:${pagadas / cuotas.length * 100}%"></i></span><small>${pagadas} de ${cuotas.length} cuotas pagadas</small></div>`
        : d.recurrente ? `<div class="dd-prog"><small>${pagadas} pagos registrados</small></div>` : ''}
      <div class="dd-acc">
        ${proxima ? `<button type="button" class="dd-primario" data-do="pagar" data-id="${id}">Registrar pago</button>` : '<span class="ic-pill ok">¡Pagado!</span>'}
        <div class="dd-fila">
          ${pagadas ? `<button type="button" class="dd-sec" data-do="deshacer" data-id="${id}">Deshacer último pago</button>` : ''}
          <button type="button" class="dd-sec" data-do="editar-deuda" data-id="${id}">Editar</button>
          <button type="button" class="dd-sec peligro" data-do="eliminar-deuda" data-id="${id}">Eliminar</button>
        </div>
      </div>`);
  }

  // ------------------------------------------------------------------
  // OBJETIVOS
  // ------------------------------------------------------------------

  let filtroMetas = 'todos';

  const ICONOS_META = [
    ['auto', 'Automático'], ['plane', 'Viaje'], ['home', 'Casa'], ['car', 'Auto o moto'],
    ['gift', 'Regalo'], ['book', 'Estudios'], ['phone', 'Tecnología'], ['cross', 'Salud'],
    ['coins', 'Fondo de ahorro'], ['game', 'Ocio'], ['target', 'Objetivo general']
  ];

  function iconoMeta(m) {
    if (m.icono && m.icono !== 'auto') return m.icono;
    const t = quitarAcentos(m.nombre);
    if (/viaj|vacac|tour|pasaje|vuelo/.test(t)) return 'plane';
    if (/casa|depto|departamento|hogar|alquiler|terreno|mudanza/.test(t)) return 'home';
    if (/auto|moto|coche|bici|camioneta/.test(t)) return 'car';
    if (/regalo|cumple|boda|fiesta/.test(t)) return 'gift';
    if (/estudi|curso|carrera|facultad|libro|beca/.test(t)) return 'book';
    if (/celu|compu|notebook|tecno|tele|tablet/.test(t)) return 'phone';
    if (/consola|play|juego/.test(t)) return 'game';
    if (/salud|medic|operaci|dentista/.test(t)) return 'cross';
    if (/fondo|emergenc|ahorr|colchon/.test(t)) return 'coins';
    return 'target';
  }

  function infoMeta(m) {
    const objetivo = Number(m.objetivo) || 0;
    const ahorrado = Number(m.ahorrado) || 0;
    return {
      objetivo, ahorrado,
      pct: objetivo ? Math.min(100, Math.round(ahorrado * 100 / objetivo)) : 0,
      completa: objetivo > 0 && ahorrado >= objetivo,
      falta: Math.max(0, objetivo - ahorrado)
    };
  }

  function textoFechaMeta(m) {
    if (!m.fecha || !fechaValida(m.fecha)) return { texto: 'Sin fecha definida', mal: false };
    const dif = diasEntre(fechaLocal(), m.fecha);
    if (dif < 0) return { texto: `Venció el ${dmy(m.fecha)}`, mal: true };
    if (dif === 0) return { texto: 'Vence hoy', mal: true };
    return { texto: `Vence: ${dmy(m.fecha)} · ${dif} ${dif === 1 ? 'día' : 'días'}`, mal: false };
  }

  function prepararObjetivos() {
    const cont = $('objNuevo');
    if (!cont || cont.dataset.tarjetas) return;
    cont.dataset.tarjetas = '1';

    cont.insertAdjacentHTML('beforeend',
      '<section class="ob-hero" id="obHero"></section>' +
      '<div class="ob-sec" id="obSec1"><h2>Mis metas</h2><button type="button" class="ob-mas" id="obCrear">+ Nueva meta</button></div>' +
      '<div class="ob-lista" id="obLista"></div>' +
      '<div class="ob-sec" id="obSec2"><h2>Presupuestos mensuales</h2></div>' +
      '<div class="ob-pres" id="obPres"></div>');

    cont.addEventListener('click', ev => {
      if (ev.target.closest('#obCrear') || ev.target.closest('[data-nueva]')) {
        abrirMetas();
        setTimeout(() => $('metaNombre')?.focus(), 250);
        return;
      }
      if (ev.target.closest('[data-pres]')) return abrirPresupuestos();

      const pestana = ev.target.closest('[data-obtab]');
      if (pestana) { filtroMetas = pestana.dataset.obtab; renderObjetivos(); return; }

      const tarjeta = ev.target.closest('[data-meta]');
      if (!tarjeta) return;
      const id = tarjeta.dataset.meta;
      if (ev.target.closest('[data-ed]')) return editarMeta(id);
      if (ev.target.closest('[data-ver]')) return abrirMeta(id);
    });
  }

  function renderObjetivos() {
    prepararObjetivos();
    const hero = $('obHero');
    if (!hero) return;

    const infos = datos.metas.map(m => ({ m, i: infoMeta(m) }));
    const activos = infos.filter(x => !x.i.completa).length;
    const completos = infos.filter(x => x.i.completa).length;

    hero.innerHTML = `
      <span class="ob-hero-ico">${ico('target')}</span>
      <div class="ob-hero-txt"><small>Tus objetivos en total</small><strong>${esc(formato(totalMetas()))}</strong></div>
      <div class="ob-hero-der">
        <b>${activos} ${activos === 1 ? 'activo' : 'activos'}</b>
        <span>${ico('check')}${completos} ${completos === 1 ? 'completado' : 'completados'}</span>
      </div>`;

    const visibles = infos;

    const pl = Number(((document.getElementById('presupuestoAccesoLimite') || {}).textContent || '').replace(/[^0-9]/g, '')) || 0;
    const pg = document.getElementById('presupuestoAccesoGastado');
    $('obPres').innerHTML = `
      <div class="ob-pres-fila">
        <div><small>Presupuesto del mes</small><strong>${esc((document.getElementById('presupuestoAccesoLimite') || {}).textContent || '$0')}</strong></div>
        <div><small>Ya gastaste</small><strong>${esc(pg ? pg.textContent : '$0')}</strong></div>
      </div>
      <button type="button" class="ob-b claro" data-pres>${pl ? 'Administrar presupuestos' : 'Crear un presupuesto'}${ico('chevron')}</button>`;

    if (!datos.metas.length) {
      $('obLista').innerHTML = `<div class="obj-vacio"><div class="obj-vacio-icono">${ico('target')}</div>
        <h3>¡Creá tu primera meta!</h3><p>Apartá plata para algo puntual: una moto, un viaje o un fondo de emergencia.</p>
        <button type="button" class="ob-b" data-nueva>+ Crear meta</button></div>`;
      return;
    }

    $('obLista').innerHTML = visibles.map(({ m, i }, n) => {
      const f = textoFechaMeta(m);
      const color = i.completa ? 'ok' : (n % 2 ? 'azul' : 'violeta');
      return `<article class="ob-meta ${i.completa ? 'completa' : ''}" data-meta="${esc(m.id)}">
        <span class="ob-ico ${color}">${ico(iconoMeta(m))}${i.completa ? `<em>${ico('check')}</em>` : ''}</span>
        <div class="ob-info">
          <b>${esc(m.nombre)}</b>
          <span class="ob-monto"><strong>${esc(formato(i.ahorrado))}</strong> / ${esc(formato(i.objetivo))}</span>
          <span class="ob-prog"><span class="ob-barra"><i style="width:${i.pct}%"></i></span><em>${i.pct}%</em></span>
          ${i.completa
            ? `<span class="ic-pill ok">${ico('check')}Completado</span>`
            : `<small class="ob-fecha ${f.mal ? 'mal' : ''}">${ico('calendar')}${esc(f.texto)}</small>` + (window.mftRitmoMeta ? window.mftRitmoMeta(m, false) : '')}
        </div>
        <div class="ob-acc">
          <button type="button" class="ob-b claro" data-ver>Ver detalles${ico('chevron')}</button>
        </div>
      </article>`;
    }).join('');
  }

  // Gastar plata ya apartada en una meta (ej: comprar la moto). No toca tu dinero disponible.
  function gastarMeta(id) {
    const m = buscarMeta(id);
    if (!m) return;
    if (!(Number(m.ahorrado) > 0)) { alert('Esta meta todavía no tiene dinero ahorrado.'); return; }
    abrirFormulario({
      titulo: 'Gastar de ' + m.nombre,
      subtitulo: 'Tenés ' + formato(m.ahorrado) + ' apartados en esta meta.',
      boton: 'Registrar gasto',
      clase: 'btn-gasto',
      campos: campoImporte('importe', '¿Cuánto gastaste?'),
      alEnviar(fd) {
        const n = parseImporte(fd.get('importe'));
        if (!Number.isFinite(n) || n <= 0) return 'Ingresá un importe válido.';
        if (n > m.ahorrado) return 'La meta no tiene tanto dinero.';
        m.ahorrado = redondear(m.ahorrado - n);
        const mid = registrarMovimiento('Gasto: ' + m.nombre, n, 'gasto', 'Metas');
        const mov = datos.movimientos.find(x => x.id === mid);
        if (mov) { mov.sobreId = m.id; mov.accionSobre = 'gastar'; }
        guardar();
      }
    });
  }

  // Los sobres eran lo mismo que las metas: si quedó alguno, pasa a ser una meta.
  function migrarSobres() {
    if (!Array.isArray(datos.sobres) || !datos.sobres.length) return;
    datos.sobres.forEach(sb => {
      const nid = 'm' + sb.id;
      datos.movimientos.forEach(x => { if (x.sobreId === sb.id) x.sobreId = nid; });
      datos.metas.push({ id: nid, nombre: sb.nombre, objetivo: Number(sb.objetivo) || 0, ahorrado: Number(sb.saldo) || 0, fecha: '', creada: new Date().toISOString() });
    });
    datos.sobres = [];
    guardar();
  }

  function abrirMeta(id) {
    const m = buscarMeta(id);
    if (!m) return;
    const i = infoMeta(m);
    const f = textoFechaMeta(m);

    let sugerido = '';
    if (!i.completa && m.fecha && fechaValida(m.fecha)) {
      const dif = diasEntre(fechaLocal(), m.fecha);
      if (dif > 0 && i.falta > 0) {
        const meses = Math.max(1, Math.ceil(dif / 30));
        sugerido = `<div class="dd-prog"><small>Para llegar a tiempo: unos <b>${esc(formato(Math.ceil(i.falta / meses)))}</b> por mes (${meses} ${meses === 1 ? 'mes' : 'meses'}).</small></div>` + (window.mftRitmoMeta ? window.mftRitmoMeta(m, true) : '');
      }
    }
    if (!sugerido && !i.completa && window.mftRitmoMeta) sugerido = window.mftRitmoMeta(m, true);

    abrirHoja(`
      <div class="sheet-barra"></div>
      <div class="dd-cab">
        <span class="dd-ico">${ico(iconoMeta(m))}</span>
        <div><h3>${esc(m.nombre)}</h3><small>${i.completa ? '¡Objetivo alcanzado!' : esc(f.texto)}</small></div>
      </div>
      <div class="dd-grid">
        <div><small>Ahorrado</small><strong>${esc(formato(i.ahorrado))}</strong></div>
        <div><small>Objetivo</small><strong>${esc(formato(i.objetivo))}</strong></div>
        <div><small>Falta</small><strong>${esc(formato(i.falta))}</strong></div>
        <div><small>Avance</small><strong>${i.pct}%</strong></div>
      </div>
      <div class="dd-prog"><span class="dr-barra"><i style="width:${i.pct}%"></i></span></div>
      ${sugerido}
      <div class="dd-acc">
        <button type="button" class="dd-primario" data-do="aportar" data-id="${esc(m.id)}">Agregar dinero</button>
        <button type="button" class="dd-sec dd-auto" data-do="auto-meta" data-id="${esc(m.id)}">🔁 Aporte automático${m.auto && m.auto.activo !== false ? ': ' + esc(formato(m.auto.monto)) + ' el día ' + esc(m.auto.dia) : ''}</button>
        <div class="dd-fila">
          <button type="button" class="dd-sec" data-do="gastar-meta" data-id="${esc(m.id)}">Gastar</button>
          <button type="button" class="dd-sec" data-do="retirar" data-id="${esc(m.id)}">Retirar</button>
          <button type="button" class="dd-sec" data-do="editar-meta" data-id="${esc(m.id)}">Editar</button>
          <button type="button" class="dd-sec peligro" data-do="eliminar-meta" data-id="${esc(m.id)}">Eliminar</button>
        </div>
      </div>`);
  }

  // Editar un objetivo: nombre, monto, fecha e ícono. Lo ahorrado no se toca.
  function editarMeta(id) {
    const m = buscarMeta(id);
    if (!m) return;

    abrirFormulario({
      titulo: 'Editar objetivo',
      subtitulo: 'Cambiá el nombre, el monto, la fecha o el ícono. Lo ahorrado no se modifica.',
      boton: 'Guardar cambios',
      clase: 'btn-gasto',
      campos:
        campoTexto('nombre', 'Nombre del objetivo', 'Ej. Comprar una moto') +
        campoImporte('objetivo', 'Monto a juntar') +
        '<div class="campo"><label for="f-fecha">Fecha deseada (opcional)</label>' +
        '<input class="input" id="f-fecha" name="fecha" type="date"></div>' +
        campoSelect('icono', 'Ícono', ICONOS_META),
      alEnviar(fd) {
        const nombre = String(fd.get('nombre') || '').trim();
        const objetivo = Number(fd.get('objetivo'));
        const fecha = String(fd.get('fecha') || '');

        if (!nombre) return 'Escribí el nombre del objetivo.';
        if (!Number.isFinite(objetivo) || objetivo <= 0) return 'Ingresá un monto válido.';
        if (fecha && !fechaValida(fecha)) return 'La fecha no es válida.';

        m.nombre = nombre;
        m.objetivo = redondear(objetivo);
        m.fecha = fecha;
        m.icono = String(fd.get('icono') || 'auto');
        guardar();
      }
    });

    const poner = (campo, valor) => { const el = $(campo); if (el) el.value = valor; };
    poner('f-nombre', m.nombre || '');
    poner('f-objetivo', Number(m.objetivo) || '');
    poner('f-fecha', m.fecha || '');
    poner('f-icono', m.icono || 'auto');
  }

  // ------------------------------------------------------------------
  // ESTADÍSTICAS
  // ------------------------------------------------------------------

  function prepararEstadisticas() {
    const total = document.querySelector('#panelEstadisticas .stats-total');
    if (!total || total.dataset.tarjetas) return;
    total.dataset.tarjetas = '1';

    const texto = document.createElement('div');
    texto.className = 'es-txt';
    while (total.firstChild) texto.appendChild(total.firstChild);
    const delta = document.createElement('div');
    delta.id = 'esDelta';
    delta.className = 'ic-evol';
    const importe = texto.querySelector('#statsBalance');
    if (importe) importe.after(delta);

    const icono = document.createElement('span');
    icono.className = 'es-ico';
    icono.innerHTML = ico('trend');
    const mes = document.createElement('div');
    mes.id = 'esMes';
    mes.className = 'es-mes';
    total.append(icono, texto, mes);

    const grilla = document.querySelector('#panelEstadisticas .stats-grid');
    if (grilla) {
      grilla.insertAdjacentHTML('beforebegin',
        '<div class="es-titulo">Tu panorama financiero</div><div class="es-panorama" id="statsPanorama"></div>');
    }
  }

  function aportesDelMes() {
    const clave = fechaLocal().slice(0, 7);
    return Math.max(0, (datos.movimientos || []).reduce((t, m) => {
      if (!String(m.fechaISO || '').startsWith(clave)) return t;
      const n = Number(m.importe) || 0;
      return t + (m.tipo === 'reserva' ? n : m.tipo === 'retiro' ? -n : 0);
    }, 0));
  }

  function renderEstadisticas() {
    prepararEstadisticas();
    const pan = document.getElementById('statsPanorama');
    if (pan) {
      let c = document.getElementById('esAportes');
      if (!c) { c = document.createElement('div'); c.id = 'esAportes'; c.className = 'es-aportes'; pan.after(c); }
      c.innerHTML = `<span class="es-aportes-ico">${ico('target')}</span><div><small>Apartado en metas este mes</small><strong>${esc(formato(aportesDelMes()))}</strong></div>`;
    }

    const mes = obtenerMes();
    const r = calcularResumenMes(mes);
    const meses = obtenerUltimosSeisMeses();
    const rp = calcularResumenMes(meses[meses.length - 2]);
    const hayPrevio = !!(rp.ingresos || rp.gastos);

    const pastilla = $('esMes');
    if (pastilla) {
      const [a, m] = mes.split('-');
      const texto = new Date(Number(a), Number(m) - 1, 1)
        .toLocaleDateString('es-AR', { month: 'short', year: 'numeric' }).replace('.', '');
      pastilla.innerHTML = `${ico('calendar')}<span>${esc(cap(texto))}</span>`;
    }

    const delta = $('esDelta');
    if (delta) {
      const p = hayPrevio ? variacion(r.balance, rp.balance) : null;
      delta.innerHTML = p === null
        ? '<span class="mut">Sin mes anterior para comparar</span>'
        : `<span class="${p >= 0 ? 'ok' : 'mal'}">${ico(p >= 0 ? 'arrowup' : 'arrowdown')}${p >= 0 ? '+' : '-'}${Math.round(Math.abs(p))}% vs. mes anterior</span>`;
    }

    const panorama = $('statsPanorama');
    if (panorama) {
      const col = (etiqueta, icono, color, valor, p, subeEsBueno) => `
        <div class="es-col">
          <span class="ic-circ ${color}">${ico(icono)}</span>
          <small>${etiqueta}</small>
          <strong>${esc(fm(valor))}</strong>
          ${hayPrevio && p !== null ? chipVar(p, subeEsBueno) : ''}
        </div>`;
      panorama.innerHTML =
        col('Ingresos', 'arrowdown', 'verde', r.ingresos, variacion(r.ingresos, rp.ingresos), true) +
        col('Gastos', 'arrowup', 'violeta', r.gastos, variacion(r.gastos, rp.gastos), false) +
        col('Disponible', 'wallet', 'violeta', datos.disponible, null, true);
    }

    // Torta: título como en el boceto y porcentajes más cortos en la lista
    const titulos = document.querySelectorAll('#panelEstadisticas .stats-section-title');
    if (titulos[1]) titulos[1].textContent = 'Tus gastos por categoría';
    document.querySelectorAll('#statsCategorias .dona-nombre small').forEach(s => {
      s.textContent = s.textContent.replace(' del total', '');
    });
  }

  // ------------------------------------------------------------------
  // Enganche con la app
  // ------------------------------------------------------------------

  function renderTodo() {
    try { migrarSobres(); } catch (e) { console.error('Sobres', e); }
    try { renderInicio(); } catch (e) { console.error('Inicio', e); }
    try { renderDeudas(); } catch (e) { console.error('Deudas', e); }
    try { renderObjetivos(); } catch (e) { console.error('Objetivos', e); }
    try { renderEstadisticas(); } catch (e) { console.error('Estadísticas', e); }
    try { etiquetasFecha(); } catch (e) { /* sin acción */ }
  }

  function envolver(nombre, despues) {
    const previa = window[nombre];
    if (typeof previa !== 'function') return;
    window[nombre] = function () {
      const r = previa.apply(this, arguments);
      try { despues(); } catch (e) { console.error(nombre, e); }
      return r;
    };
  }

  function renderVencimientos() {
    const caja = document.getElementById('debtVenc');
    if (!caja) return;
    const hoy = fechaLocal();
    const pend = cuotasPendientes().sort((a, b) => a.vencimiento.localeCompare(b.vencimiento));
    const prox = pend.filter(c => c.vencimiento <= sumarDias(hoy, 30));
    const total = prox.reduce((s, c) => s + Number(c.importe || 0), 0);
    const primera = prox[0];
    const vencida = !!primera && primera.vencimiento < hoy;
    const titulo = prox.length ? `${prox.length} ${prox.length === 1 ? 'cuota' : 'cuotas'}` : 'Al día';
    let pie = '';
    if (primera) pie = (vencida ? 'Vencida: ' : 'Vence: ') + dm(primera.vencimiento);
    else if (pend[0]) pie = 'Próxima: ' + dm(pend[0].vencimiento);
    else pie = 'No tenés cuotas pendientes';
    caja.innerHTML = `<span class="dv-ico">${ico('clock')}</span>
      <span class="dv-txt"><small>Próximos vencimientos</small>
        <strong>${titulo}</strong>
        ${prox.length ? `<span class="ic-pill mal">-${esc(formato(total))}</span>` : ''}
        <small class="${vencida ? 'mal' : (prox.length ? '' : 'ok')}">${pie}</small></span>`;
  }

  envolver('actualizar', () => { renderInicio(); renderObjetivos(); try { renderVencimientos(); } catch (e) { console.error('Vencimientos', e); } });
  try { renderVencimientos(); } catch (e) { console.error('Vencimientos', e); }
  envolver('mostrarDeudas', renderDeudas);
  envolver('mostrarEstadisticas', renderEstadisticas);
  envolver('mostrarMovimientos', etiquetasFecha);
  envolver('mostrarPantalla', () => { renderObjetivos(); });

  renderTodo();

  window.mftTarjetas = { renderTodo };

})();


;
/* === deudas-plan.js === */
// ======================================================================
// MIS FINANZAS TRACKER — deudas-plan.js
// Agrega a la pantalla Deudas:
//   1) Calendario de cuotas: cuánto pagás por mes y cuándo te vas liberando.
//   2) Deudas en mora (a regularizar): se anotan aparte. NO entran en el límite
//      diario ni en los pagos antes del cobro.
//   3) Fondo de regularización: una meta para ir juntando de a poco.
// Se carga DESPUÉS de mejoras.js (al final de todo).
// ======================================================================

(function () {

  const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const NOMBRE_FONDO = 'Regularizar deudas en mora';
  const MAX_MESES = 12;

  function mora() {
    if (!Array.isArray(datos.mora)) datos.mora = [];
    return datos.mora;
  }

  const etiquetaMes = clave => {
    const [a, m] = clave.split('-').map(Number);
    return `${MESES[m - 1]} ${a}`;
  };

  // ------------------------------------------------------------------
  // Calendario de cuotas
  // ------------------------------------------------------------------

  function calendario() {
    const hoy = fechaLocal();
    const claveHoy = hoy.slice(0, 7);
    const porMes = new Map();
    const fin = [];

    datos.deudas.filter(d => !d.recurrente).forEach(d => {
      const pendientes = (d.cuotas || []).filter(c => !c.pagada);
      if (!pendientes.length) return;

      pendientes.forEach(c => {
        let clave = String(c.vencimiento).slice(0, 7);
        if (clave < claveHoy) clave = claveHoy; // lo vencido se cuenta este mes
        if (!porMes.has(clave)) porMes.set(clave, { total: 0, terminan: [], items: [] });
        const mes = porMes.get(clave);
        mes.total += Number(c.importe) || 0;
        mes.items.push({ nombre: d.nombre, n: Number(c.numero) || ((d.cuotas || []).indexOf(c) + 1), de: (d.cuotas || []).length, importe: Number(c.importe) || 0 });
      });

      const ultima = pendientes.slice().sort((a, b) => a.vencimiento.localeCompare(b.vencimiento)).pop();
      let claveFin = String(ultima.vencimiento).slice(0, 7);
      if (claveFin < claveHoy) claveFin = claveHoy;
      porMes.get(claveFin).terminan.push({ nombre: d.nombre, importe: Number(ultima.importe) || 0 });
      fin.push(claveFin);
    });

    const claves = Array.from(porMes.keys()).sort();
    const ultimaClave = claves[claves.length - 1] || null;

    // Todos los meses seguidos desde hoy, para que se vea cuándo queda en cero.
    const meses = [];
    if (ultimaClave) {
      let [a, m] = claveHoy.split('-').map(Number);
      while (meses.length < MAX_MESES) {
        const clave = `${a}-${String(m).padStart(2, '0')}`;
        const d = porMes.get(clave) || { total: 0, terminan: [], items: [] };
        meses.push({ clave, total: d.total, terminan: d.terminan, items: d.items });
        if (clave >= ultimaClave) break;
        m++; if (m > 12) { m = 1; a++; }
      }
    }

    return { meses, libreEn: ultimaClave };
  }

  // ------------------------------------------------------------------
  // Mora
  // ------------------------------------------------------------------

  const totalMora = () => mora().reduce((s, x) => s + (Number(x.monto) || 0), 0);
  const buscarFondo = () => datos.metas.find(m => m.nombre === NOMBRE_FONDO);

  function sincronizarFondo() {
    const f = buscarFondo();
    if (f) f.objetivo = Math.max(totalMora(), Number(f.ahorrado) || 0, 1);
  }

  function agregarMora() {
    abrirFormulario({
      titulo: 'Deuda en mora',
      subtitulo: 'Anotala para tenerla a la vista. No afecta tu límite diario.',
      boton: 'Guardar',
      clase: 'btn-gasto',
      campos:
        campoTexto('acreedor', '¿Con quién? (banco, tarjeta, comercio…)', 'Ej: Banco, tarjeta, financiera') +
        campoImporte('monto', 'Monto aproximado que debés') +
        campoTexto('nota', 'Nota (opcional)', 'Ej: pedir quita, número de gestión…'),
      alEnviar(fd) {
        const acreedor = String(fd.get('acreedor') || '').trim();
        const monto = parseImporte(fd.get('monto'));
        const nota = String(fd.get('nota') || '').trim();

        if (!acreedor) return 'Escribí con quién es la deuda.';
        if (!Number.isFinite(monto) || monto <= 0) return 'Ingresá un monto válido.';

        mora().push({ id: idUnico(), acreedor, monto, nota, creada: fechaLocal() });
        sincronizarFondo();
        guardar();
      }
    });
  }

  function actualizarMora(id) {
    const x = mora().find(i => String(i.id) === String(id));
    if (!x) return;

    abrirFormulario({
      titulo: 'Actualizar ' + x.acreedor,
      subtitulo: 'Monto anotado: ' + formato(x.monto),
      boton: 'Guardar',
      clase: 'btn-gasto',
      campos: campoImporte('monto', 'Monto actual (por ejemplo, después de negociar)'),
      alEnviar(fd) {
        const monto = parseImporte(fd.get('monto'));
        if (!Number.isFinite(monto) || monto <= 0) return 'Ingresá un monto válido.';
        x.monto = monto;
        sincronizarFondo();
        guardar();
      }
    });
  }

  function borrarMora(id) {
    const x = mora().find(i => String(i.id) === String(id));
    if (!x) return;
    if (!confirm(`¿Sacar “${x.acreedor}” de la lista? Hacelo solo si ya la regularizaste.`)) return;
    datos.mora = mora().filter(i => String(i.id) !== String(id));
    sincronizarFondo();
    guardar();
  }

  function crearFondo() {
    if (buscarFondo()) return;
    const total = totalMora();
    if (!(total > 0)) { alert('Primero anotá al menos una deuda en mora.'); return; }

    datos.metas.push({
      id: 'm' + idUnico(),
      nombre: NOMBRE_FONDO,
      objetivo: total,
      ahorrado: 0,
      fecha: '',
      creada: new Date().toISOString()
    });
    guardar();
    alert('Listo: creé el objetivo «' + NOMBRE_FONDO + '». Podés ir sumándole dinero desde Objetivos, cuando puedas.');
  }

  // ------------------------------------------------------------------
  // Pantalla
  // ------------------------------------------------------------------

  function estilos() {
    if (document.getElementById('mft-deudas-plan-estilos')) return;
    const st = document.createElement('style');
    st.id = 'mft-deudas-plan-estilos';
    st.textContent = `
      #mftPlanDeudas .dp-card{background:var(--c-tarjeta,#fff);border:1px solid var(--c-borde,#e8e8f4);border-radius:20px;padding:16px;margin-top:12px}
      #mftPlanDeudas .dp-resumen{font-size:14px;line-height:1.5;color:var(--c-texto,#1b1942)}
      #mftPlanDeudas .dp-resumen b{font-weight:800}
      #mftPlanDeudas .dp-fila{margin-top:12px}
      #mftPlanDeudas .dp-fila-cab{display:flex;justify-content:space-between;gap:8px;font-size:13px;font-weight:700;color:var(--c-texto,#1b1942)}
      #mftPlanDeudas .dp-barra{height:8px;border-radius:6px;background:var(--c-violeta-suave,#f6f6fc);margin-top:6px;overflow:hidden}
      #mftPlanDeudas .dp-barra i{display:block;height:100%;border-radius:6px;background:var(--c-violeta,#6b6b8f)}
      #mftPlanDeudas .dp-fin{margin-top:5px;font-size:12px;color:var(--c-verde-texto,#2d9f7e);font-weight:600}
      #mftPlanDeudas .dp-nota{margin-top:10px;font-size:12px;color:var(--c-texto2,#6b6b8f);line-height:1.4}
      #mftPlanDeudas .dp-item{display:flex;justify-content:space-between;gap:10px;align-items:flex-start;padding:12px 0;border-top:1px solid var(--c-borde,#e8e8f4)}
      #mftPlanDeudas .dp-item:first-of-type{border-top:0}
      #mftPlanDeudas .dp-item strong{display:block;font-size:14px}
      #mftPlanDeudas .dp-item small{display:block;color:var(--c-texto2,#6b6b8f);font-size:12px;margin-top:2px}
      #mftPlanDeudas .dp-acciones{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px}
      #mftPlanDeudas .dp-acciones button,#mftPlanDeudas .dp-mini{border:1px solid var(--c-borde,#e8e8f4);background:#fff;border-radius:12px;padding:9px 12px;font-size:13px;font-weight:700;color:inherit}
      #mftPlanDeudas .dp-mini{padding:6px 10px;font-size:12px}
      #mftPlanDeudas h2{font-size:17px;margin:0}
    `;
    document.head.appendChild(st);
  }

  function htmlCalendario() {
    const { meses, libreEn } = calendario();

    if (!meses.length) {
      return `<div class="dp-card"><h2>Calendario de cuotas</h2>
        <p class="dp-resumen" style="margin-top:8px">${datos.deudas.some(d => !d.recurrente)
          ? 'No tenés cuotas pendientes.'
          : 'Todavía no cargaste cuotas. Tocá «+ Agregar» arriba y acá vas a ver mes a mes cuánto pagás y cuándo te liberás.'}</p></div>`;
    }

    const max = Math.max(...meses.map(m => m.total), 1);
    const actual = meses[0].total;
    const baja = meses.find((m, i) => i > 0 && m.total < meses[i - 1].total);
    const previo = baja ? meses[meses.indexOf(baja) - 1].total : 0;

    const corto = clave => etiquetaMes(clave).split(' ')[0];

    const kpis = `<div class="dp-kpis">
      <div><small>Este mes</small><strong>${formato(actual)}</strong></div>
      ${baja ? `<div><small>Baja en ${etiquetaMes(baja.clave)}</small><strong>-${formato(previo - baja.total)}</strong></div>` : ''}
      ${libreEn ? `<div><small>Libre en</small><strong>${etiquetaMes(libreEn)}</strong></div>` : ''}
    </div>`;

    const grafico = `<div class="dp-grafico" role="group" aria-label="Total a pagar por mes">${meses.map((m, i) => `
      <button type="button" class="dp-col${i === 0 ? ' sel' : ''}" data-i="${i}" data-total="${formato(m.total)}" aria-label="${etiquetaMes(m.clave)}: ${formato(m.total)}">
        <i style="height:${Math.max(6, Math.round((m.total / max) * 100))}%"></i>
        <span>${corto(m.clave)}</span>
      </button>`).join('')}</div>`;

    const filas = meses.map((m, i) => {
      const cab = `<span class="dp-mes-nombre">${etiquetaMes(m.clave)}</span><b>${formato(m.total)}</b>`;
      const items = (m.items || []).slice().sort((a, b) => a.nombre.localeCompare(b.nombre)).map(it =>
        `<div class="dp-cuota"><span>Cuota ${it.n}/${it.de} · ${escapar(it.nombre)}</span><b>${formato(it.importe)}</b></div>`).join('');
      const fin = m.terminan.map(t => `<div class="dp-fin"><span>Termina ${escapar(t.nombre)}</span><b>te liberás ${formato(t.importe)}</b></div>`).join('');
      const vacio = !items ? '<div class="dp-cuota"><span>Sin cuotas este mes</span></div>' : '';
      return `<details class="dp-mes${i === 0 ? ' sel' : ''}" data-i="${i}"><summary class="dp-mes-cab">${cab}</summary>
        <div class="dp-mes-detalle">${items}${vacio}${fin}</div></details>`;
    }).join('');

    return `<div class="dp-card">
      <h2>Calendario de cuotas</h2>
      ${kpis}
      ${grafico}
      <div class="dp-meses">${filas}</div>
      <p class="dp-nota">Tocá un mes para ver qué cuotas pagás y cuál termina. No incluye pagos recurrentes (servicios) ni deudas en mora.</p>
    </div>`;
  }

  function htmlMora() {
    const lista = mora();
    const total = totalMora();
    const fondo = buscarFondo();

    const items = lista.map(x => `
      <div class="dp-item">
        <div><strong>${escapar(x.acreedor)}</strong>
          <small>${formato(x.monto)}${x.nota ? ' · ' + escapar(x.nota) : ''}</small></div>
        <div style="display:flex;gap:6px">
          <button type="button" class="dp-mini" onclick="mftMora.actualizar('${x.id}')">Editar</button>
          <button type="button" class="dp-mini" onclick="mftMora.borrar('${x.id}')">Quitar</button>
        </div>
      </div>`).join('');

    let fondoHTML = '';
    if (fondo) {
      const aho = Number(fondo.ahorrado) || 0;
      const pct = total > 0 ? Math.min(100, Math.round((aho / total) * 100)) : 0;
      fondoHTML = `<p class="dp-resumen" style="margin-top:12px">Fondo para regularizar: <b>${formato(aho)}</b> de ${formato(total)} (${pct}%).
        Sumale dinero desde Objetivos cuando puedas.</p>
        <div class="dp-barra"><i style="width:${pct}%"></i></div>`;
    }

    return `<div class="dp-card">
      <h2>Deudas en mora</h2>
      <p class="dp-nota" style="margin-top:6px">Anotadas aparte: no entran en tu límite diario ni en los pagos antes del cobro.</p>
      ${lista.length ? `<p class="dp-resumen" style="margin-top:10px">Total anotado: <b>${formato(total)}</b></p>${items}` : '<p class="dp-resumen" style="margin-top:10px">No tenés deudas en mora anotadas.</p>'}
      ${fondoHTML}
      <div class="dp-acciones">
        <button type="button" onclick="mftMora.agregar()">+ Anotar deuda</button>
        ${lista.length && !fondo ? '<button type="button" onclick="mftMora.fondo()">Crear fondo para regularizar</button>' : ''}
      </div>
    </div>`;
  }

  function dibujar() {
    const pantalla = document.getElementById('pantallaDeudas');
    if (!pantalla) return;

    estilos();

    let caja = document.getElementById('mftPlanDeudas');
    if (!caja) {
      caja = document.createElement('section');
      caja.id = 'mftPlanDeudas';
      caja.className = 'section';
      pantalla.appendChild(caja);
    }

    caja.innerHTML = htmlCalendario() + htmlMora();
  }

  // ------------------------------------------------------------------
  // Enganche con la app y con la IA
  // ------------------------------------------------------------------

  const previa = window.mostrarDeudas;

  window.mostrarDeudas = function () {
    const r = typeof previa === 'function' ? previa.apply(this, arguments) : undefined;
    try { dibujar(); } catch (e) { console.error('deudas-plan', e); }
    return r;
  };

  function contexto() {
    const { meses, libreEn } = calendario();
    const total = totalMora();
    const fondo = buscarFondo();

    return {
      calendarioCuotas: meses.slice(0, 12).map(m => ({ mes: etiquetaMes(m.clave), total: m.total })),
      libreDeCuotasEn: libreEn ? etiquetaMes(libreEn) : null,
      deudasEnMora: {
        total,
        detalle: mora().map(x => ({ acreedor: x.acreedor, monto: x.monto })),
        nota: 'No se pagan por ahora; no entran en el límite diario.'
      },
      fondoDeRegularizacion: fondo ? { ahorrado: Number(fondo.ahorrado) || 0, objetivo: fondo.objetivo } : null
    };
  }

  window.mftMora = { agregar: agregarMora, actualizar: actualizarMora, borrar: borrarMora, fondo: crearFondo };
  window.mftDeudasPlan = { calendario, contexto, totalMora };

  try { dibujar(); } catch (e) { console.error('deudas-plan', e); }

})();


;
/* === inicio.js === */
// ======================================================================
// MIS FINANZAS TRACKER — inicio.js
// Pantalla de Inicio: cabecera con logo, campana y avatar; saludo; íconos
// de las tarjetas. Los estilos están en inicio.css.
// ======================================================================

(function () {

  const svg = (d, extra = '') =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;

  const IC = {
    logo: svg('<path d="M5 20v-5M10 20v-8M15 20v-6M20 20V9"/><path d="m4 10 5-4 4 3 6-5"/><path d="M15 4h4v4"/>'),
    campana: svg('<path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"/><path d="M13.7 20a2 2 0 0 1-3.4 0"/>'),
    persona: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
    cartera: svg('<path d="M3 7a3 3 0 0 1 3-3h11v3"/><rect x="3" y="7" width="18" height="13" rx="3"/><path d="M16 13.5h2.5"/>'),
    flecha: svg('<path d="M7 17 17 7"/><path d="M8 7h9v9"/>')
  };

  const $ = s => document.querySelector(s);

  function nombre() {
    try { return (localStorage.getItem('mftNombre') || '').trim(); } catch (e) { return ''; }
  }

  function saludoTexto() {
    const h = new Date().getHours();
    const s = h < 12 ? 'Buenos días' : h < 20 ? 'Buenas tardes' : 'Buenas noches';
    const n = nombre();
    return n ? `${s}, ${n}` : s;
  }

  function construirCabecera() {
    const pantalla = $('#pantallaInicio');
    if (!pantalla) return;
    let cab = pantalla.querySelector('.ini-cab');
    if (!cab) {
      cab = document.createElement('div');
      cab.className = 'ini-cab';
      cab.innerHTML =
        `<div class="ini-marca"><img class="ini-logo-img" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAHgAAAB4CAYAAAA5ZDbSAABApklEQVR4Xu29abBk53nf93vP2uvd7519x8xgAAwAYuECgCQkkiIlU6QWi4xLTOJSVbaKXXIqrorL+eCkVFkdf3JV4sSOKkpUluzIlEJTNElQC0USJEhAGOwzg9ln7tx96b3Pnnrec07fvttMz50ZEFLhRV3cnr7dp0+f//vs/+c5ivu0HnvsiUQOnST6V29t/PdWr9np++7nsXd6ToO+7+rVS+p+QHFPD5qDmq8PwN3ZBr927fI9w+WuD/T4408mg0jOIK8ZdLe/lxtnp+e00/dt/G7Xr1+5K4x2/GYB9l6q13t1Qd4P53Q/vsuNG1d3hJWxE73/Abh35lMMor1u95r9+w+td2YGXHe0K3Jg3w9ScrsL8tPwA+6H5Pav/DtPT18bGLeBJfgDcNevQTbYvXrNxo2zb9/BgaV5IIA/APf9A24O9t69BwYC+bYAfwDu+w/cfA0C8i0B/gDc9y+4+dqzZ/8tJXlbgD8A9/0Pbm7jbwXylgB/AO5fHXBvJ8m3VNH3ywt8P4RZOw1pdvq+Qa7lTo+93fWUtSme+uuaxNhkqP6aFkFmZ6fXYbruH3+VwRW8ks0wSrZ/g8LdWQFgp9L1XkuufN7c3M0ertbGbz/ICQ3ymvt9QeK4Dzj9dRL9qx/PQc5zq9fIsW53XXZ67Pf6fT2k3+9VoU3AaTRTGAa5aANvuG3A7Vd1g3zeIK8Z+Jx2oIVyKe5J8E4OMujFvZtjb/xuvWPdD3C3uZAqQzcrn90T6b6f4PavTSo6X+9lzXWrC7tOBWfrvTynfgBy3PPPzwG/3yDdjWDkS+/N9wsTY+OF7F8/LXC33Fw98/De0ZF2spnm52fUpjj4vbyQ/Z/1VwZcfaVTuy/w5hAPIm07AWnLDXYHfsc6Ff3TAPdeeL2DXNz0c9aH/en78udSqO74GmwTng12Tre35zs6p77voX6a7Me175dkj/sv+A4utl7qzkG6pY2/tRrWQGZ7pLdVBgBukNfcLbiytATf8a695QVZv7Y69mbPOH/PmoQNfk5bSeXaWn+c9LVaufY8JS2Ca0mSzL6mr5EX3+ac+sM1tXYtbxVWvVfgaoAHv5C3B27jujW4qbRqAdCugEjxZjUZxzFhGBAlBrFpYxg2tlvCCwNKpTJepwNJRBIFRL6HQYRlKJT8yHH7XV4t4AqV2dCexOeaoxcO9WkSeXEuBH2A90vupg0vx1fZ/vgpp0RvaYO3ku6dSrx2SvqTT0r1QqH8IoRhSBArCtUxCqOTjB88THlolKl9+ykPj1EdGWJkeJhyqYRhKAzLIIrB73r4XpdaY4XV1Tori8vM3ZymU1tm5cY1WguzJF4DM4kxjNyvlE1gkMRxvxD22eX8ZHOVn4lqLqV6M+S6OducG0y6bJx1Tw2guu/m+m4lYHeU6LibD8+/m0iWXNQ4Tk/H87oMT+5j4uARjp7+ECcefZjDR44yOTlBpVrBccz0hXFCEsuvhDgM5J+oGA2Sob+FIjYUjm1q6Ynk2EHEaq3J9RtznDt7nvNvvMGFv3yZ7twNosYSppl+fZF0gUq0herBnanzJE2B6u++Eez8+dyBy6Q9fe2tbfe9Fp6twNXf7dFHPzQQcX2n4OYJC9GU6YVIiKKY8vAwxx99itMfe57jT32IqakpisUCZhRjBDFRGBNE4MUJQZIQIqCZhHKRtUY3tO20IrBVjBklECaoMBa7g20kFGyTUsnErdpYQxaeAdcW6rz+9iVe/ovv8/Z3v8PK5XewTUNLbi7R+W5ck7h+05E97oGb7dS+lWx4rn+TrG2K23vQg0j87V6jTp9+fNMn3e5Ng+6+HFxRp/I4ikImDxzmwz//RU59/HkKE3uJlEXBjBixDRwlF9oglJ/YwEvAiwTYhFDFRKLWxYaaaFVrqASRb0sZmCrBTgRspUF2uglWK8FuxRjNCEKfYhGKUy7uPpeoYvLu9CrffuF7vPT1P2L2zIvrhGAdSNq89CDtyfO6OH5TmLXZn7jXXvYgOG0CeJA3DfKatVRjaoUqlTLP/cqv8+BnfxVzdIyy7TFsK0YsCyKb1Tos1UNW6tDogieSnqlaUb3amFgCrgJT7CeY4kiZkd5ApmUgh3LtRDtZjqlwDYMSiiGVMOyBvRIRLQb4nQAKERPHSxQPFLle6/BH/+abvPDb/xvtueuZik21TbqZ+6U087p7z63JR3pd1pRz/u8NO2dbdXqvpVur6H4JHgS4QV7TD648fvgjz/C53/hNdp84jmX4TDkmSddkfibi+nTE7CrUA4UXK4RjomwDHAPDVhipiKKsWIMsAAuwoqG1k6w9ZvktKhYt1YZSyJ4Q8112FZUClEwoGIpyZFBsQzgb0LrRIcZn/2NFxh6q8uevXOZ//W9+i9nXv4dl2amXH4s1XwfbGnCZydlqE/Qigr6Ncq9q04NgkGvZHsCDvGmQ1/TbXHn84Z/7Ap/4jb/HqX1Vdrkx87OKd87FXJyJqHcN/ETAS4HTDq5IqKXFE2XH+m9iwA1TDC4YlrxOYpAEJWCapnZm5Sn5nT6ncCwoO4qyI6o/0dwkFSVYcYJrKUq2QcGD7sWAhbdrFPZFPP3FSS6udvmtv/8Pufqjb2PKsTcApKOB9UlKEl2b3kp198GbSfd6W33njtggGPSbUA3wIG8a9DU6rhWbG8U88dyn+Ox/+l/x+IOjmI2IF1/2OXvFoBWKjY2zGDhGmQKWgTKNNIwxRVoFeHlOwFUk8u9MakWqxWmTv8lnpddR4l4QTIoFKDoGrpXIYXBk36Aw4gQjEiWhsMRmm4qKY2IsJky/WmfFr/Opr+ziRrfLP/q7v8nS2Zf1BoojkeI+ye1LjqSqOgNqAFu9pvbvP7j6qjzyyGO3dbLuBNzcodq9/zBf+s3/niefOcbSnMeLP4iZW7EJopAkCXVyQp+ASJ7EtBpY0bFoaVUiqaapQUwymyvOlQ6LBFQtxdn7sojUMgxcBwoO2GZqiwVgUbZmolKHLEkwEnk++5tKKBYUbmBw/UyLG81VPve3p/jemSv87//136W7PKs3XxyHqeT2OVsa3KzokG6AzFave02/dGf6YAsve+O6VwmS21J27gTcVDWk1/70M7/MsVMHuTrT5ft/EtFctQnpEkUBhk4DpjtfA2uJ95w6MyLNSSzJBSMNZkU1azsryMvrFbGob/GWRXgNU0un/IhjZccKFYGY89iI9e8wUbmQY0o4lGcfDDk2RD7YbswDj5epvx7w7T+d4xOfOsZLn/sKP/79f0IkQbsyUQKMJDXkP62WRaXI8XLp7ktKr0vsrEXS6fVcy28Oen1vtwH61XK+5Nh3XU3SNqlPBwhIuw6d5OiHP4pnGnzvBz7LSw5J4BElHQ1u3ANXJDG94InoTrG/kswQQBOTUIVaBYuKTiU2IdFA5x6WOFPiVBnYhq3Vs4olESIvEVAVsWyiRDJWafowTS0nJPKhEm4phW3E2F7C6KjFIw8N8bVLXZrNJk99/NO8+/2vsXT9ot5Q+hiyVSQh0kuvruW2ld5Iud3NgUw/L9/8a0s28VYx9J2r7u3AlbVtJmvQndVfEcorOfsOP87ISJX5JZ/FBYMogCSIMPSFESMoIJNKqujNGCIz1qozNaQihZJWTO05sUkiG0EuSmZ/5U2GYWIrG8u0MJWh7StRlrDIK1SymbR6UKmjJbY+i59lQ1g6nEooikPmJ0wNm6iqSSuIGaqWOXT6WZauXcw0gKHB1c5AT12nYOvrJdIsf9HSnW5I/TvTTulKpXejJN8KpP41KC752nE1af0HpV9EnhMQxkeP0mxIfCqxrMItG3QWRVrMVA0jCQoJdWKdehSdqmJxZrJQJ4p1GCSSK5IjmlQA02parq+oZGXgmCaOYWHEWapR1xb61aS8NgVUjiHyLBpEv9cQbxoKlmS8oKigWlDctBOWgoSSa3CtE7Dr8CM60WLl594DV3RDVpXKf+VFjLygkUlv+rtfLfdD1g/42hoEyEE2xY6qSb0Yr3eiazXYGJuCU+Hm5QaHP1KlWI4Y3+2yqALai+gUotZ1Algkly61g3rXy4UxDGIBRGyjSK2o5yhVwyKiEu+aWq3aWBpR8cA16qknLRDKRtMhdSpR8lh2si3AqgTXiClIKtNQlICKihkuGDBp88KlZfaPK0pKMb/ss3tqF25xlMhrppIqx5R8eIaZtr9peUonU7WW6f2trxSrHYaNSZN0bS6f3j4ZMgi4stZRdgbZNZtf05/Gg2KxSLtbZvWmwbm/nOXhDxVYXGowebJKcVeZkKJkMvSlj7CJE4skEslMgSSUtKKodFABmIFC+fI4wQgMzMDECuW3giAhCSSfmZB0QXWVfmx6MaafYPkxZpDgBAluHFOIY4oklFVExVRUzYQhM2GqYlI86PLHq6ss+i1+6ckqL71Ww63YTE3YBF7mZImjpUFOS5Fa6ee/88upnb80KM8lNy1g5JY4d7jWihnp2vjvO5Pm7bDrAXyn4OaFg42bLQx9Ol6BdmOSaLaDd2WWpx9yWZqrM7TPZuKBApFdIkhKRLFLHFtEkUEUCsimtssiFUamTrVDoz1fiWPlR1KbBoQxyCYQcD0pHckmiDC9CCuIsYMYN1QUo4RCksi2oqwShoyEEQvG3JhdZcXufSb+AzZfb8xzo7XCf/DsOG++1eHirMnwmEtimVSGypntFodBVH76o8HVKlvsbf5Y/p09l2ZeenY4xTH7932W3BxPDfCdgpuvHOS1LA7Ytk25YNNYLFAw9zEZxeyuLfBrz1hUVBuKPvtPmxR2FwjsIr4qEqgiobIIMcXaoRILU35iGzN2MBNHPzZiM5Nugzg0tJRrCQ5jDPmJJM4FJzFwEzSwomqrAqqKmbQVe8twYNJk3yEX67jDm1MR36gtYFcTPvfIFGf+ssXLr7Z44NgQdT/RSqXjBYj0pgCtAanBzRzDVJpTye5JbgZ+qrJFjtf8g37ztoZBPw/kbnBZU/GbbPAgur3nTPSplvx9cSK13oCiaTHzboFdUy4PjHg4Nxb50vER3upYvDHXYWS/YnjKprbk0KqXCLsRUZL+6GNIcV471EqHwiLTohrF09YXSipL+tk0gkq3hoUrZkIllAxF1VFUi4m2r5WSQVlEd1ixUIi4EXsshR0qxYSPHS7RXFF884+bzC/6PPZQGWPCprXqYerkiY0fioqwtGFJXck0E6dPJctViymOxauWc9Xee65614DTdWftWOZ0oPVh5nove/3aSfLjjhMd68Fdi/XyD9e+UOrsMm47TJ+JcGybxx6vYk43+ajh89ABi7e7cLntY5ah3JVQyiQILDzPIfIUgdjPSGkHRjtMoqZFfYuKNMQbVpnjZGpQXTPBNQ2KtqLkQqmgKJUNzCqsFhWzdkJDdWgbPrYRcmjc5XSlSrwCf/kXDV59t41bttm/r4w1VEQlhnbCojAgFO9eS3AuGQJu5hRqp072m2zK1P7qDSCxt87UZM/lEVOchXsa+5TEsHHtXKNuds7uMtGx2TGQzJSyRN3GJMpgxLRpn485YwR89vOTTHkRQ1caTMUBj48oruw2udyJma4F1FoeBYmJlam9ZFHV2i5jpDFyqIiCmDA2CRKBWDzq1BuWeFZnupwE05LcdURi+WCF2FbIRDHh8KjNo0NFXN9i+UbEn/xFm0uzAUYcMVZ2iY0C/qJJxY1x9xmsykf6XULf15Kc0lCyGFg7V3IGKeVHCitpPJzKYKzBFbWdZlhkk+pCzFq0tMF/uT/x8V0kOtZi3/7VbQXEqk3H7eInRcI4YSI2Ma6HXL7QpXG8wOiTEwy1IkozLUZXOxyzI5b3GMwrm7kAFjox3cgnjjpZ9khhSYVBQqc4oe1ZaRZIFy1EMiWmlipSjOWYVOyAPUMmUyWliw4lx8ROLGo1ePFcm7mbXWqthMh3qQYm5WZCMqcoGCFjVdhdLVCrJBRcaNY7WJoTJBtWZ2d0XJ0XNxIxKZEAmOaidd5a5wNSNa2zWzoLlktuptPz7sg7VNWDSHe/mb2jRMd6DbA1/1hOwHQ77D8e07oQ6jCo68WUDGFXmDRnE27goYZgYn+ZkYNVnJrPrsUOu70ukQrwqwaeEmaHRQvoKpMwifBjRZCYRJKLJNICFSsTw3IIzEirc5Fm30+TJu1GwlwnZKUdE3ciHTolLQgbJmrRpjAfUPa7jEgmS0qUtqKjHBY9h8Wmz+4Jk2++fY7ayjzlalVTjaRIIkWQNGmT2U+NWZofj+JovZpOjW6P3SmApzY4Y3f2VPXtY987BVfWjhIdt3LEOp065965zme++GGuKp/Vy4rhyMRvxUQtKHsGQ3HCUifh/FxI5CrckiIpOSjbZUxiVT+g6IfYfsRI4OMYEYEvLrOlEx4BsabytMKEThLRNDuETkw3MWlFbc209KJE2/Kka6DaJmHNpL6k6C5B0gwYjTrsdhLKZoLnR8x4JvWKQ6MkGa4WyuvQWDSJ95zgU//xf4lrF4iShGazht9oU1+aZ/7GJcLWKp2lGSzbTpMqGm2x16K+peqRedBZwWMtq6WvYnYtc2cs92k2pzJ3Aq4GuF+93uog6wsK2yfEHdtiZeYSl95a5qGP2FxKbBqXpPCeQDsmaooEwLBh6Dpty4duE6ZXI66tJFi2pZ0yx7J0dUhSimacYIoKFs9aVLNcNykqCIiRIvQUUSMmkGPJRmpCt6G0pAYtE+0ABz7F0GeUgAkroqRCDey1WFErm8R7LUZPmpw+ZjM1aTBWHtbVy2dPP4WhPqw3jfjPgQixPI4ims0O8zNLvPb6m7z20k9YuPAm7YXrqb3WEOfedB779qv2TKrXqeoUjZ14y9u9b1sbvNUbbv/hon4i9u+ZYGmxyNkfTPPsLxS5Wa4Qnw9w/AK2qEgJVk0JgRJcSWAoRbljUKqn1SLZ9A0JOESdpfUDwjAlEYQhRKE4PwlxkAiXjsgTewqhZLf8BDNUCMOnkEQ4SYQbhwzFPhNmyJCULDseCwnUqxbloy5PfrjCsYfKVKoGtXbA3KrHuzdCOrUEr2XQ7UTEwvKMFV1hbjomZgkqwyb7pib50pf/Bl/+8s9z8coi3/vui7zyJ19n/p1XsC2RanG0REtrUe7LSa/xrdMaVO6w5q/rl+71axBp7kU1p049MiCjY5CdpbAsh8/92m9Rqz+Ot+zx4OEZPvxzR4hXquyPFS4mjcSkYSk6BnhKIbjMLgZcm450skPqt5KsEj80TMSxAqFGiTMj4MpjqVBpoOXfor3DVKKFc21EEXYc4yQBpThkLAoYNyLssEsQdmiUoHCiwpPPj3Ls4SozQcCF2S7NTkzVsZgyC0yEFoVmaq+77YRuF1pBRDtI6EQxtSRm1YipGRHdSsieffDE0SJHp6pcnWnyh3/4Lb7/1f+Hzo3zUjVJ/W0hOUiRou8nr0ql1a88dhZwt2Jy3nnyQz344MObrPtmFTEIuKnbb9tVfvHX/1turu6lszpCNQg4PrnEc5/dwxNP7sGpw/J5n6UVRS1RtI0EXxnMLUdM3wzxY4Mu4EvHQkp1JhBVLE6zAK/Vs/wWh0akOkIIIjqlKdIVx5gqxI5CSmHAaBIwoSIir0XHDon3Ojz88QkefXaUG37IqzeaWLbBib1VDjkuww1FMJuwPBOzUouotxMa3YSOlmBJxEipU6oXCss1MB1Fp6BYrcY0KyGjIyEfOehycmKYH74+w+/+i9/m/Lf/ZepoaaKAJHJSoFM2SFp80aDndrlHIMihyaX5zh2x2yY6bq+Wc7uR/hZPsyMhSBLglNvUV6u8NbOb+r9aonaxxSd/YR97Pl5mdCZm+VpAczGi3U0oJjFV16Dhpc5TK4zpirOU8aO7sdKOk9hAAV3CI6kZJ1GivWkJV1JVJwkSkeCQEgGVJMAPu9TKEWMPV/j5X9mDN2bztQs1MC0+fHKcQyWL8GbE8hsBl+cTlpvQ9KEdJvhhiB+FmtUhWTad6BFFGwvlx6RgONiByWRgcsCyaFvw3ZshF1cX+ezpMU7/j/+Af3byBC/8H/+YpN0glvhZg9lrXtqinLgRyJ2TAwZ2svK1vf5PbUipWESpAgW7Qr21wOiBSeav+pxtTDD9nRZnz1zjuY9XOfXsMHufrUBg0lkMqd/oUrvq0WokdFqKjmfSiKATJXiJQTNKaPmiHg260pAWJ/hamqEbgR+KfU7wgxDhWQlNtiihi8TNVcWJp8f49C/u4UeLXd5+u8bHHhrjwVGH1Utdzv7AY2nRZKWtaMgxxNYLoLrFJiKMQ/07TWtIyVJMkUUirBEV44vpj228uqIMPLS7QLfi8IeXWzw/YfGP/t6vMT45ye//D/8Q1VjSXnaP39XnQa+lMXttIDv0hdZWT0VvD9xaxuV24IoTYdllPvOF/4WW/yCm8SZtY4S9D5ziwqsSXoARdhkKPY6ORjx2yuGhJ8oceHCIyohLWA/wln28pQhvOdbOjYDZAepRQi0KaPpKx8ailVNpjgmFIYIkPUw6oaULEaYfUo5igm6bYw+7nP6ZXXz13Col1+Gzp4eJ532uvuozPW2wGljUdWglGiEkEbUv9jySOF6AFsnNcori1Qs327IwHFHRFmbBxiik/7ZKkiKFXbtMrGHFbL3Dh9yYRw4P8U9++8/41//zPyDqrGowpdNDJ1C0xKb+Q0ptWCP3bU+wX1tb4ZKvLRMd/Wo51xa32gD9y3VFem1mZ20OHj1GsXGWoObwsV88woUzHZZmyrQ6Dq82fF79rsfoDxbZO7bEgf0W+w7aTOx3qIzZDB2xcJyiptO4IdhRRFk5dFA0RXqzayA2WS5PGEVEvk+ixMZJ0svi8kWPw8MFTj0zye+8scKp/UM8s7/A9E/qXHzHYKHt0BB7rzVBnHrKkbBLfK3+xWvXvI0eAzTziHXWTNKhhi4nikOYVgGlFCHJEsXN5YQxL2HPUJk35tsEC0v8na/8DDNX/nP+/P/+n4jFS9SSujWjY7NpHJz50b92VE3ayi7r55CkQQevG+pq0rWrVZ792CNYjavYsxd47uN7mFu0uHQhYWVW0W1aLHUKzK0G/GSui/VKG8eJcKvgVmBoxKQ4ZGK5pm5NcV0bJT+WrUl6klTQ3rQQ2MOYTickCBTNbsxYMeDJwy6PfGw3v//6Mk8eH+Hhqs0b31rl8mWHxdiiqxmckpySZjdJOYY6vlWZqy7Sq+2t/l9KuNdcbMl6WULosogtU0u0Dpqzv0laMgwSFlflOwZUHJc3r0cYzQX+/n/2t7j4+mtce/n/SzstN/tNvWu5cQ0SH29c6uTJh9Z9xMaD6LTahpPYLM3ZiSooVUb45Gf/MfXFD+kLVRmKefaTCQ9UazQXuiQjLsFEmet1xaXrCQuzBs2liG4nIPLkJyTyA/xActEijRJepCnBSKca0oS/ThOmznOWrxbmpIArajPgl54v8+//xlH+9eU6Rw5UeXjI4a1v1rhyrciCaRFkqlAkVzxbqSsLwImW3lRdijaQSFzXsAxJiZoYEgPboo5tDFHPjsJwFU5BYRVNVCGTNE0AhLgjcbkQDhKi66t85qNFrnZX+S/+o78NnRtpfKydt1RNpx51v5ru96DXgLiVWl4nwf3/GGSHbA1unmJLDXahZLKYxBSEcNcxeOPPY8JPTvK5T7vE0w0Wp1vsHUo48YjB3EnF9IpidqlAbdWm3Qa/qQg7oaa/SvVIpCoOJVSSRIpYLaWdJzkXnduVJ8XD9sFwujx4uMuXf+UgLy53GB4t8si4y5mvr3L5Sol5TCGCZNoxpeHprJh8mKZr91WNJK8ueEl7qUiollyDRHqQRYKlh8oFs2BgVSVsEo0r0itJF4i6MUkHAomjfagYJV74dyt88cuTfPaXvsLX/q//DltY+bpClfVAbZLozR70oODKuotqUqZK8jPSTrTC74ZYBTRDIlwV6YNKYDP7E593TlqcemyMo6dGaF2qU5xrMmEFHN6VMD/pUY+gEUC9JQUDCHyXdhjTalr4XZOOn4YrOuMb634FzeqQ3mCZDtD2IqpNk888N0Zz1OTixQ6//JFx3nphjiuXS8wmCj8j6BkCTnZdk8hCcE0prmmxL+VlWLrDUfdDZaDGtkLZphSgUa7CLimcioFTSrnYUZAQSVlTvHphhHQNgo4ibCaYkY3fHeb731jk1//mL/Ldb/8xncUzmRmQzbsznvSt1h1Vk7a2CWtsBQHbMB2CsMXuYyFXXjFRhkUURFSk2Xc55tJ1H0oJY8eGGTk+jLnq4c00mFjp4JvQKii6QwlNkQQLamFEu5PGvSJ50vEQJwZeRyQ2wssyWdJYEnUMrJsGT31sjP/3cpMnT4yz+E6DS2+5zITioMkxFaZr4A6D4YpaNoi6CXRtYvnxJWGifVvNFMm7G2VchFbHtrxfYRbAKoFZMTBK0rec4EsYF4AfxMQCrm+ladSOVEYkUW5QdYq89madk49afP6LX+b3/tnrmNLFnq/+evEG27idvb4lwLdSyz0WwsAZFIXn1bh5Y4UPfSph8bpPZx5NcpOdnbTBaZk0mjEXF3woiDNlUTgwhj3sU2n6jHldVCsiDCTejOnEBrFtEZtCyEvoxhFektCyBPBEwmg6iTxWXFs1OXqgyJwpDeMWuy2Dl3/iMdcq07IUgXCzRjqUR9uUhxwcWwCWczNJOjF+JyIQtSrSF6U8atHluvdYarr6cYItYFuiuWPN8FQtsC2FJ6zOMKZCSDNo0eiWif1hXeww/FCraeGJRWaVn7zY4HMf/xjf+uopVpfeTJmYmUe9lRN7J2p5YBucfdJg3lxGODdUxMKNBeYurPLhT5R5408D4pogLOy1hLCV8porllB0FO3VmHkzZqYb0YltxooOQ9WEQiTsyAgzDDD8CKMNiS8Oka9Voa1MYs8k7IDhRVpKwpttHv7MHl643uLk/jFm324yfdOmboAPTI7XOXG8y+RIhEFHyr/pxsPENEydtQqFrSkbRjZY5lqIRi4IVV9ssnagDd3YVrANbGlCVuIYhTrEEtUs6UxvzOONa02uNTsQjWqigsTWXTEj5QJvnQ149mcmOfnwU/zwz19LG+r0Sm1uKsjbh1CDrm1tsN5FvRrH2tpa4tfUdBCEFB2PGxdN9k5M88wvn+D8NwLUUoDpyViFSPcEx7odVEjokjFULC7D9ZWYpaxrUEQkiC2S0E3DjjDRkqCL7oJBoIh8+YkIOhFRs80zJwyMIZPl64qHlcHbb/gs+zaBCjGdkKldHkMTRS7OFwjF7orKDtDOnHyGcPLTrjWZ8SETA6TrIcG1he0hTeQRVaQbQlG2oFq0KBVNLMdgOYq5uhKw6gsbBdpeyGMnAhq1NjcWA5xICIPSN6VwXXEcC1y92OFnnn+eF//sXwqtoU9y8+u5nnO+k3XbREf/2qoIsXFVhqaYPHiKIHR49fuKz1Wu8Kl/7xhzP/YpxyHVtq291o7YWElQqIRI7FoDzCXdXExkKG1TQ6n1BhDoHwNfNIBIrXipnYRYxDIy8LyYAgEnf6HEpSUfy3FoXPBZuGnSltBHGthIqJRgdTHm5ZcVJbGn4lllU3SEL6kBlg0nPpQNjgOekPdcA98QExrjiUmwEjq2xLiKckERWfDyfMS5eUWzZRJ40GglBA8n7N1d4MLFWGskzaqWWDr0Gam4vHu+yZOfOMLQ2BFatXc2tTjsVC2vU9G3sq9aQdyyCL0mubk6TxKHctlhtVmnrXbxnT9a4FPPXeaJn93LvkqRZN7AmA6wPEVTqkPiOEphvwGlulRrlBB6sjywoRmNkjSQ3IOS9FUgcaWhJ/HIk5JlcuOAajlg90Gb79zo4jplFi5G1DsxsRHq5IRI/8yMz4mDNkNGRNg2NB1XfwORWPGZRfWLOnYURWlKi6EUKxzpktCtLukoCGl3Eb51RVpfYpPLqzGLC8IUUVjdlKtdDoVVmtAMQ8qGNN4JcUHhSDo39hmvlJm5GVEpDjO15xgXV95edzXvBbiy7mE1KSWVSUbIcUp0vRWckSIr3hRf/06NufM3+OIv7eL402NUDrnUL4c0ZkJWGwmeqN6ulOEsOrFJO4zohOgSXTuUYkKMJeGRFPglNRlKQkIeRPp3EAdMjkOhYjK7GLJnyqK+0KEl2SkjTis/scHsDYPxYpu/8VSMLwSCINQhlmxiC5nUk1LTBWTp/rfFxgpLVKciJfmZJqxc+ZuMk5A4WuL+wOPkuM+hSlqfFv6Y65iMDNtcu9imoDWNpRksMgVIJLnsGtzwLULfYN++41x4Swh7m1mqd7vuTTWpz52XPLRwm8vFhOX6dUYOPMTKlYgXr3ks/vMVnnupwVOfG2X3Y1XGP1TGmw9pzQaMXesyaUos69AODGqdmLpv0DAUbV9pL1k85lC8UKHFaqaiSddXdJOAsXFo+wm1hsGeIiytBLpIoPuEhQQgvOWayetv+syMtakUwbHE2RLmY0rHWcvX6JFnqfPUaxrLPBKh60o4qNmzUo8WVS8bRjRNSqSTITF+bLLytke8CmZHwBUVrXCkcQ6lR0cZps1qzefQoaMoJc013Xsmufm6tZOVdeltp6a1I5ZzizIKmR94tNuSr93FZPE1OmqaQ08f4drrNd4JYi79uM2fvT7NYycMHv/YCIcfHWLs8RJjj7h4N7s0rnm0l3xa7YTVdkDbT0uGDd/V4VA7EiJ6qsLFM211Y2orPqUhm6VmRLdt4y1BS3hYOUFGi2CoCXuRV+LGNfmDjIeQvuMs4SHzQRIZD5Fz5qRdNaW/inHWU32yL6lTifKja9LSRiNaRemctlSizCAE39M16YIplN9Et9RId6OYApFiV+hKtqLRCnV6NxGAY6mb3ds1sJM1SCwsyy1ITxLML5V46OET1BbPMVo02f3ZfVy+EFKbdXi34XHhtQ7fenWJPWPzPHDI4dBRh8kjLpVxl9Iem3FlMirJCT/RdeFaACtBSN1TtHwpKsT4nsLyIsrTJuUStMTmBuC1I11dEodY7Ks4TUJT10wMLGxXKkAGqiAkfUle6IbHlKAuBQOJfKSWYEuiI20kS9+fSrmEO/q14j9ouhCEnpQmI6KuTCgQdS9AG1LE1DMyZeiL+O1CEhA7LGlcIRe22m1Gh0YoFEbw2sv3Ft2taLM9qexb24ObOVl5KjpJ9GBQlfhUlMXclUme/HCJqc48hWSeRz42zMVlk3evFFmZkd6fgLfbAa+/6mG90kCZc7jVmOFxi7FJm+HxAqVRB6sgiQUT23WxZSaHpA1lGp4kKXwJpyIsFZIEsW45lRqx8LNkmItmUIgkSh4ZGBnxqYykUwYsRxrJIz1Py49FpWv00uqFePeSHdOzQuR7GjqU1xpbs0jSLkidmgyEJCCOmcRQIqIGliRP2iaqa+AKF02GsyGctBjHMDUP27VD7USWyk4a/vVWVni4B+u2TtZgkpvubHFRHBlQlYaSlEOL62+VOfD8CQ4Pt0hWfB4Yinn0UYu3DxlcWyiwNG/RqTn4nRLdToVa12fpUsDZcz5RXEsHoGlTEKEkfZQNDtW9P6Ei8BJGTJOjX5rQHxpLQqSQ2kLd969Dn1QNT0z5jO2Fg1MwNaIoWDZWYqfedFxMPXphbmiA064JXcfQHnY6j0tacnzx7KW4ocuMwr8WgoDCSkzdASltrn5HceFil/mbcQYsFDJivnjj4sjJZ9hZ0cK0bO3pbyrd3eW6pZN1e3BT0U2drLThWegt4n36grihKPo2F38UETxV4KPPjVOq+0xNtzheDJidirl83ODyqsXcckxjyaRdcwjaEb6oYSkuCC1Wj6mKCMM0Xam50bpRXOZeCf9KeM9Sg4ZQGsELohrTa5WWDkwsM2J8V8LBAyWu3jS4PKN04/eYYzAkIY9SFKXl1DR0y0qhaEjqmPl2LHRuTRBsBDFNP9HUWUm8eL5kvJSm7oqazpvUJb4etgIePWHyw4U2bmLgxBGukoSJSVEyYZLJUx5W0dA9WbEO6u/9usfVJBkPHFIeD3C7Id260lUXu2uwdCbg2mGPqRMFivsK7PJgz1KHE3Mdlks+s3sSZkObFd+l7oV0uyGtbqLtquR4A/0jDMqAMLCIPYmFIzwvwegmBLWEskwjFcUqYY8y9KRaLcDSVRBIvjKksxrz6msFKkWH+rBiV0UxZiuGjJiqCVXboCoZGGVwvR1zoZ6OWWyK7fcU3UC0hnQ/StpRpFdouxLCSd5TQjIZYiHTCExGCiEls0scFXTrTkFaUVU6ZS+xDZrKpzpicPN8h0T6sPrrvaneumvE73k1SbK+QVjjxJMuZ1/o4nuOnhorA0+SVUVjNuamERIVDYYmC4xNFaiuhLiLHQ42O3h+QLeQEA5Li4qiFSU0AykmSI7XIoxsHRp5vonfjWkKA3I5otNokcQBQ2VDhyzSGdHW+eTUIZIK1OKix5HdLsNWlPK+BDDfwC9D6IJyxMFKa8xzDXhnPma2jXb0BMyOzNPsinOXVow8IQmI4In0Rmm7q9DpRHs5RkipLNPpI8x2iCuzS8R7tkxKrs2iTKCwQsbGhphZnJMsSQrmLTG9c8DvcW+Sottd4eyZ8/zcqSc58LTB8msRZclOJQFew6HYkDmjBrUGXE4Czkl1xoGg6BAaDsU40X1JhTCkKB0JfkzZCIgldxylQ1CCAjSNRKJGmkqxJI3ZixZJx2PvRImZaxHDrkniC8BpZVcSFSvNIRbnuvzcYxGNRkLRMKgWTF00qEgXomngWGk5st4MseyYyYrSXRWeFBI0J04IBmn5UpsAkXY9gTwdOmbrsU8wYifsqvos6RFflk6OSP9yyVIUizYLUUh1LKJYsLhy+TJet4aRDShf52vd5bqlDV7nUffXKTf2Jq250RiGxerSDG+9tMQzny5xPqrQfCPRk2yiZoK/GhPYssMVlcSgHcfI3r2+5HNjRRgZ4vWmMapEjTp7lF1UsbnSwRB0E7ptYUqk+emVWsyurs/R+TYPHC5z9m2fqVEXU3mEvQZtEZkCr1+OODDiMzLcwDMjmuLpykzMpoEhdQzNoIx0YkSksSIcdwmjrLQYkU5cFHJdat9F/ctgtyibtCb1b9tziZYdzv24hdEo4RoWBSPWPoIUKYyiwXwn4PADDivtgJXlq3rWV8oA2+hB37nU9q9tbXA/uFkyZz3g2UoTHbluSUtdx44dplF3+eG3LvHJXzjCyvgI3Vd9kkYMjYTQTAgsKTSkrRpil5yWwqqnowlTHpYUGFLpCUND2zlpMhO1HHiG9jil4CAVJUmKhFHM7MWQEz8Xa7UYJGU9R0tqxvp4EhmZDl6guLwaYPslTDcdPZy3iUiTmzhv+pYDQZyWJ0XNa0dekhrCF0pnfKVhQ5IOIBe+QBKukeF9xWjsUzGGKCoHx5KxTZK9Eo3h0qjYNMwuTx4pcvnCKotzb6ZjmdatuwM2XwMnOjQfbLuuwvwWI0C1OsnE1EGmV7rMzh/kjW/f4BNfSDCOjzMxG2HXhS5qygxwHWeKvQpFLBqJdJyl6UHhYumRhOn4QK0bAxnXLyOVFJavdLHBllaSOKJoenSbTRZnE062PR44YXH5bIepskW7LbMxpctP7u1g4pQkrpbhbMLMEGnUNULNURaVHnshoYQ9cmwlQVHOlZbiRqxDIMFZohwZiivTB+TxUDbRVmrMjjS+6XnVlh6TKNpKzEHZsaiMupwrxpSHQkbKLmdef43OyoV19vfeQJuugWiz6f5d/7HbhVAicd1Y6DE+7tAol+YOE//eNM//bMix5w6iagbz7/jYK+KYpFmitjjb7YThriQWlE5N6mYy4Tbp1sKUPSnEO7F5Zhhj6ixH6rWaytflxbnFiJXLXT5yusrZcy2cygRuEGmajsTGQga0hhRmSdpUpRVVJFLoslpdEAtxwJeESYQKQ0zJZWsfTe+ydEqelB71xFqZfidzQuT5dFyxlByloCDAisdcUKnklgRcW1pSTZKJAjeMJicPwPJKwPmzPyYJOhmxuu8ab0J5Z7DfNtGxSVVvIclrr0nTfIFXopgUCeJZCpPHefe6xfK/WmbxrSt86vMTHHh+mMnlhJUrASszIQ0p3Uk3oJlOfW9JO0oiDd3S1S835TAINNk958im4xA1c8qQlKTU9VwWVhssXodHTgacOmUzPxswvqfIUivCrDrYVQE3xrLk/bFWuXEo7M1Y88Y0ZTcItXpWop71RhOedDYDM1VjmtGpZ09n6jmtRMlcapnJZaUT9WSck6hlDa6i6pqM7irxzrBk17ocGXP41p9cY/7qy2lBo2cH+4HcGahb2uB+IPtXLqm5j7Vt8iOzw7YtA0JdTH+E8vAyLeMm1aP7mL6U8LVXO5x7Z55nnljhyU+Ps/cjVfYGhi4bTl4MWLzu0WkF1FsGdZFsQ3hUBl5o0DUlg5RNkNWjfGQ+S3oHlzix6Upq1Au4eS1h7GyHTzzp8rt/0mDXxCSVgiIQUkFBhoBL9UjAS8nuWmKlrOhHGmQtvX5mg7VKThvOc6nVdd2Uz6mdP5FaW7uDigIyAzMtJIhKloRGWX4ci7HxMuHeAuftBgfHhLpk8MpL36MxezZTz/2R790Du84G3w7c3roV+S6zw3KDqoIpMzFcJo4cYNK5IlQshp7ew8xFizfrBc5/r8GfvnSdD51yOf30EAcfrXD0uSIHmi7eok/jus/yQkS7FdNtKU1/aSeSC7bxokBLta7cajp02nTWCWJG5CImEfVVh+JynY8/PcKPz9Y4tm+EmRU/nSifgatBFWqIBjPQzeSSyxY7LPVmMQsyXE2cKu09Z7/llgApwAKspkXroeO6eCCZKnlsoAEumUpL70jZZvhwkZer0kfl8/BYka//u6u885M/SjWCLn2mU+Uze7ghIN454AM7WT1Jzifob+N02Y5FaASYTszSlTJPPnuScXuGtj9D6+OjXJxzWJid4OJsl7Ov1fnjMwscGJvj8CGHgw8W2XOwSOWAydABmDIduh2FF9jUOxGtIKAe+NQ8pckAHV/iYxlrmE4rqoRSdTJZtYokcxEnTreZ3lViqdNm11SBxVrWISjqWKtmkVgBWAoGUQqugCxMSW3j0zbRdJRippbz+VzZcFNJQwrFuqgBBtcwNcjC/JCQaKhoM3W0wvSk4qxf54l9Nleuhnz7hX9Ld/FCCl02xuFeZa/Wqejb55u36CrfCtzs9GrLC9S8G9gjD1JsGlw7YzH63BEeP9rBqbV4tGJydrfFuXmH2Zkx3c7y6qrHyz/uoH7Uwi3C0ETC2HjC+GQJe9hgdLzM6IiLVZbCv6tHD4sX7QS2Bjf0Y1ptxXLNZ6UTcWm5zkdOVLh2fYVPnirw1Vc6dEODyarD/Ir0H0kGKq0CCbhaen10VkqI9Pq+Dpp8JwALCT6/JYAetIgjtweQrFSSgYohZ4Wrp9mqFFzTpFqw2H2kwsrBAi96NR6YjHE8kz944QzTb31Tt82ktq//vg/r8LnrdVsna2tu0MaBXnksLK5LxOy113nm53+WG6/FjMUFrv0wInyqxKc+M87Bhsex6Qanh33e3AUXlgvMLbo05lw6dZ9OO6A263P5ekToy21v5Bsv694fMb2RLhOlLScSt2rTL+R1GZEk3rao647HyjuKz//qA8xcWuKLT0zw1ZcbTJTLjJYtPahc95dJOJYDm/G9xKHSo43jVJ3rez0IXVbfJySj7UjsLvZWHCutltN7NAlDVLhcZdtkpGiz68QQq4eLfGNlhV0TIQdLNr/7x9d5889+m8b8lWwkYH7bnn61fO8cLXXkyAO9o92KBJ+v/DX6TRslOeMUFcr7+dX/5J8yPL6PKz8yOOW4FEsdjn2+yJ7TBXZLWnDZozPX4mbN41Ir4WpLMd8xWV6B+kqoB6oFLSmiS1wq0ibhixQahCYjLWgbJrkLc0KfkvQRKdptj4PHXT76zCT7qgtMPjDFv3kpxk6KlC2bxaUOYTvQxxQHSxwrPcE2lvBI4sccYAE5vbGHpST2TvScEanvCrAFnaVC30ZPO1WOxfiwQ/WBKhfHLL63vMCevRFP7S7xR3+xyHf+4F9w8Ye/lza9ZV55Lwjt+Tj3AeA7ATffa+no+g1Lgxyz/4Ev8KXf+Dt01RALP7I54cQ8/OkqHDCoF2JGx2x2lQyGuyEseNQW2qy0hMccUpNccGJqdmVDuu7bMrpBKLQ+nW46cUfP5dBhbG8iJBbCZ5aqRqDJcl7XZ/ekzdiQQ7U4y8EHJ/nGqyZLSzYjpSLtmk+31iXxQ0xpWdG9wVHqSGkWhnjPMtU65VE5xKkq1rVdsbfiTFkUpIBgGgxXi5R3lVidMDmTeNz0lnn6lMv+ksW//X6dv/jO73P+u/+n5o6nLVB9Dd8a7HvnXOVLS/Cdgtvvdfefk+ZwyS1b9W+LI4/9h/zqV36N2Kpy86WE5x4bZe8xl5YMBjVifLlPQ1kxOmxhSQy6GjDsBxgdj0holVGIH0Z42tmV6TviTRn4kakTIjp80U5fGsP6vsThIZbh6Lp02zeYXkhQBZeh3Q4Fd4Hjx0q8MVfk1XNyX4gCpcQmagSEMhjVE5alSHmEKcxI2TCJFOwlJZna2YKMMddec1qkKDgOpaKNPWrTHC7wlh9wJVhlz56AzzxcoruY8K0f1fnBi3/Am9/757pJLs10ZhooTyHdB+mVpQ4fPrZODO/E6doIbnrEtJaaTooxOf70V/ilv/VlhsaGaDZdynaBCbkgtsJT0FQxnqFYavkstKFSEImQ9J54piIxIZZ4snFGnZVuhmx4lrSZiDR3uiFt6SmKTD3WwQsMOk2D2mqEtxrTnl9h3wGfQ0/uJrGbHNvnYw4N88plg8s3TezIZlgAE/JcJ9KT4p0w1H1EBa2SY21rtc3VFaOM7uOaBAXFimtwlYiZqM3QcMizD5c4Nu5w/pUuf/qTGX5y5nc495df7Q0yXQM3h/f+SO8mgO8E3P6lm8TXrezO3pLojxMOnv48n/ubX+H0Y/tZCmyWVx0KsUvJTm985aOYW/ZZrqWVJEkNCsEt1cIZV1ju0CKJCaHI6NBG6VRmLMPBdSyLnvwuuWphVkhfkxt72L6HG/l0Gw2cis/+p/cSjRuMuqucOmzStUu8PWdyaVbsvUE5MRhGypaG5mJbMj5Ck+4kxJKOGsmeBbRVQB3RRNIAHrN/SnFyn8ORqsXy1YCX3vb48Vsv8/prv8P0lTNZc5l8n37JzePejRWkjap656snwTsFV9NHc3pqL07Pn0kH7kq2aWj3CZ745Jf4mU9/nKGJMksdi/maSdB1UYnN6kpEa1XfT0UX3OVq5qO39f2PdNpQ2jLTscIpWSorQMiMLG0/EywhyUchdujjRgF2lODEvt4wnVDmWjapPDZJ9cAYjhmyx21wdDLCtA2uteBGQ8YomXhdaQwXMrqj530IER4jSG/bpwJKbnoLnv0VxX7xJbBZXTA5d6XLj8+e5ZU3v8blC9+gIx3tmYT2g3u/VXPPBouKvhtw89Xzqtd5gHlWJF2Scx07/BRPPf8FPvrRJxiaHKLegdllk8Ulk9VliNuGNP9oiTQl0SCJDJ1oEImSkpzEqKa2kTLnWTxe7RCJcyS0VH2rj5TwLn+MXAgLMWrUwhFbXzZodOtMX3uL2dk32H38Ixw+/AQHXJuDVsCIG2iin95DjsitrPSu4kYS6tyydrokTZmYdFsGMwuKs7OrvDt3jjffeYF3z76A366nvkiWpUqvSz49J79K90819wA+dOjo5rrFdmXBvrXdpljn4Gf/0GY5u++QPBcqk8mjT3Di8Wc49dDDHD18gEKpTCdSNLqKdkux3Ajp1mJNwAtbLmFX1LCNCuTCikyHOizSqUI9CdjXjAm7FGGUTdxhE2dIUahaGK4UK7oszU1z7syPuXzuDNNXzhMKQd0ImTh6iv2nn2N86iR7xg8zbg8xrlyGTJOSEObMbFR/EuMRaa7YXKPFfGOZ2eWrXL74ErM3z7A4f1bPGUnryyL9ElNn4VAP3FvZ3XunmrcF+N6Bm0PduxUFSa/BOa2eSA3WKE0yvu84R48/xqF9hzh44BBTU2OUh0pYJUvProoii5YnXCtpF5VMlI6CddtJUeZVye2GXUN3EZhGoCfhtRst6isNrl29zNVL55m5dpmbVy/SbS9hy7yFPDGYnafcZ0KyHNXJXZQm91IenqJSnqRUGNYEwKLr0m43iOI2zZUFVhdv0FqZxmsuEvqpZ5x6wunP2o0r+yV3I7gbAd0i7LzLtU6C7wbc2zlda2FACq6+rUV2cfVjaUUxXErVKYZG9jAyMsnw8ATjk3uplouMVEb1jTWKhovtlDUnKhGeV9gh6Hapd0Lm60vUV2oszE+zsrpIp75MvT6P0PdMU/xfWdlNLfXgsTQDl953IR24lc6MzEDSt8Dtm4CT9etmbl92vdLxifl4/3yYWW8O5SbJzTfC/QdXf9tcRd8rcNdlutYZ6P6Vj9LVt+xOwdd+Wd5NlIIgMaPhlAgl7+xKy4Bkgk0cy8XzAj03q+N1dGuKTKULwkB336fl1fw2OH1je/Xj7ML2xZ15kl/bzHQP6Mf5fYNzYHtg6db/tVh2K2ldb3P7CBP3Kd7dbt0D2uza6t8kPY5en6ru4d17Ts/k7ymm7LqlnRHiPAnLUDxh6RAMxBtNuwo98YA0gzPtXpAOB3mPzMnIdkrfvXz7zy99vCVpMG8oyyRr472BexKpN2M+fjDdLJtuEt3nTGWvyD84O5l7r4q3W3rDHjx4pPeJG7/8Vhdky4u0KRbearZx/30e+nth8zuEpe0v+lC5KGWvy3sF+28bt3ajqUzye1qgJ4a9eyWkq//z1y6yPvd1N3re6PHm3m428rfv7/2S2osg+m3x2q7eBtz7B3attqwGp81uI6mDboD0dfk083zn9759T0XLrKi8mJ+rytxuptKSSnxq8/KRvGu3ec+BXH/d+jfT+pVuzFzC8nPMoFoHVH9I03+799SmrgGdfrc1pdw/KXAjmPcP3HwNRJu9N+D27+CNd2zJqKuZ09P72n13K0mBWCNnp+BKMb7vWDkbIT9AH993CwWzHlyBRCf/NwC07rw3TGHvAZu9Zwu7vvZl3ntwU52VrQMHDq87g0FU7iCv2UrC18BaW2sA5D5qLovZKfYcpFR689JkL9bO7/i5pt/X1POWfsB6JvLaxPUtvNx+Ce39fetkxVqi56cruaKe5VQ3Ffy3AmR7kNavQQBfe03P0PY9l5PQe+iul+ZMJadaMFfr6T7VKdPsfb2bRK+NXV63to8Y+rSMPvwGu5mp7NwRy06kJ/W3t7e5dnjv1m0ZHfcH3HxtvDHjhn/rnHQfcPqqZ5ugd4g1tZ3LfC9U69dJua7q2cg8Rdxnf9ep0fz5HM714K9tvQ09gf1+xfpt9d6h2rd6KlrW/v2HNp3FvY6P+9fasbdygjZ62amkZjtu7XEvzl37e+qJ5zSitbXRDq9zsHobZu0SbJbgfgkcFNj3Xmpz9SxrSxW99l3X4z2ICtZf547f13+nr96n9wGyZs/6G9207PazSjL8e1NbtXRna5Bz2lKCNwK0HbDbAfnTkdx8rZNgWbkU3zlIuXDd+aZY/1m3k+Y15yl3qPq/xGa1vPU9FtevvnPeUsX2rG7+LTeEYVuBuNVz93/1S6++VFt95L59B+/Yo96Z5G6VDNk00a/v2Gunu6aC+6V087e5tRm4FQgbQc0kdP2V2Qax7Z6/v2sjuLJuqaK3Am3Q5wZR57d/zUZpzi56n7/Tqwr1eeU9OctemAdem2PhDdpmy+s/iLT2Sfb7bG0pwbJEim8PQL90ra1B3jfIa9Y20wbJXbc2q+BU1vocsW00xea15lFv+7ftNsFPeW0lvbK2BVjW3r0H7lhVDwLcIK/ZCpTNEjiYit/q826/tpbn9WuQ19z/tR24twW4H+RBQLlXr9ka3I0XcxvJvaWTt84d2+GV3+n77s+6FbgDASxrz5799yQ+HmQDDAbuRsndupiwM8ndar2/QM3X7cAdGOCNIN9aStK1k9fcu/dtLd2Dr/cnoP1rEHDvCOAc5J0Ad/8kd/DN9NdpDQruHQOcr92796X5nS28np1sgHsnuVuf01+XdSfA5uuWXvSt1q5de++JXf4A3MHWTsDdsQT3rxzoDyT3/qydAnvXErzVmpraM7Dq/kByt193C2r/2rGKvt2anNy9lrZ/j231X8V1L0HtX/8/BSo66l8RAeAAAAAASUVORK5CYII=" alt=""><span class="ini-nombre"><b>Wallet<em>Routine</em></b><small>Tus finanzas, bajo control.</small></span></div>` +
        `<div class="ini-acc">` +
        `<button type="button" class="ini-avatar" aria-label="Abrir menú"></button></div>`;
      const saludo = document.createElement('div');
      saludo.className = 'ini-saludo';
      saludo.innerHTML = '<h1></h1><p>Resumen de tu actividad financiera de hoy</p>';
      pantalla.insertBefore(saludo, pantalla.firstChild);
      pantalla.insertBefore(cab, pantalla.firstChild);

      cab.querySelector('.ini-avatar').addEventListener('click', () => {
        const m = document.querySelector('.menu-btn');
        if (m) m.click();
      });
    }
    pintarCabecera();
  }

  function pintarCabecera() {
    const pantalla = $('#pantallaInicio');
    if (!pantalla) return;
    const h1 = pantalla.querySelector('.ini-saludo h1');
    if (h1) h1.textContent = saludoTexto();
    const av = pantalla.querySelector('.ini-avatar');
    if (av) {
      const n = nombre();
      av.innerHTML = n ? n.charAt(0).toUpperCase() : IC.persona;
      av.classList.toggle('con-inicial', !!n);
    }
  }

  function decorarSaldo() {
    const tarjeta = $('#pantallaInicio .balance-card');
    if (!tarjeta) return;
    const cab = tarjeta.querySelector('.balance-heading');
    if (cab && !cab.querySelector('.bc-cartera')) {
      const i = document.createElement('i');
      i.className = 'bc-cartera';
      i.innerHTML = IC.cartera;
      cab.insertBefore(i, cab.firstChild);
    }
  }

  let ocupado = false;
  function retocarTarjetas() {
    if (ocupado) return;
    ocupado = true;
    try {
      const ing = document.querySelector('#inicioTarjetas [data-ir="ingreso"] .ic-circ');
      if (ing && !ing.dataset.ret) { ing.dataset.ret = '1'; ing.innerHTML = IC.flecha; }

      const venc = document.querySelector('#inicioTarjetas [data-ir="deudas"]');
      let alDia = true;
      if (venc) {
        const fuerte = venc.querySelector('strong');
        alDia = !!fuerte && /al d[ií]a/i.test(fuerte.textContent);
        const pie = venc.querySelector('.ic-txt small:last-child');
        if (pie) pie.classList.toggle('ok', alDia);
      }
      const barras = document.querySelector('#pantallaInicio #icBarras');
      if (barras) {
        const todasEnCero = [...barras.children].every(b => /\$\s*0\s*$/.test(b.getAttribute('title') || ''));
        barras.classList.toggle('vacio', todasEnCero);
      }
      const punto = document.querySelector('.ini-punto');
      if (punto) punto.hidden = alDia;
    } finally {
      ocupado = false;
    }
  }

  function iniciar() {
    construirCabecera();
    decorarSaldo();
    retocarTarjetas();

    const tarjetas = $('#pantallaInicio');
    if (tarjetas) {
      new MutationObserver(() => { decorarSaldo(); retocarTarjetas(); })
        .observe(tarjetas, { childList: true, subtree: true });
    }
    setInterval(pintarCabecera, 60000);
    window.mftIniRefrescar = pintarCabecera;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(iniciar, 0));
  else setTimeout(iniciar, 0);

})();


;
/* === deudas-vista.js === */
// ======================================================================
// MIS FINANZAS TRACKER — deudas-vista.js
// En Deudas muestra las primeras compromisos y un botón para ver el resto.
// ======================================================================

(function () {

  const LIMITE = 6;
  let expandida = false;

  function aplicar() {
    const lista = document.getElementById('listaDeudas');
    if (!lista) return;
    const filas = [...lista.querySelectorAll('.dr')];
    let boton = lista.querySelector('.dr-mas');

    if (filas.length <= LIMITE) {
      if (boton) boton.remove();
      filas.forEach(f => f.classList.remove('dr-oculta'));
      return;
    }

    filas.forEach((f, i) => f.classList.toggle('dr-oculta', !expandida && i >= LIMITE));

    if (!boton) {
      boton = document.createElement('button');
      boton.type = 'button';
      boton.className = 'dr-mas';
      boton.addEventListener('click', ev => {
        ev.stopPropagation();
        expandida = !expandida;
        aplicar();
      });
      lista.appendChild(boton);
    }
    const texto = expandida ? 'Ver menos' : `Ver todas (${filas.length})`;
    if (boton.textContent !== texto) boton.textContent = texto;
  }


  // Calendario de cuotas: tocar una barra selecciona ese mes y abre su detalle.
  document.addEventListener('click', ev => {
    const col = ev.target.closest('#mftPlanDeudas .dp-col');
    if (!col) return;
    const caja = document.getElementById('mftPlanDeudas');
    const i = col.dataset.i;
    caja.querySelectorAll('.dp-col.sel, .dp-mes.sel').forEach(x => x.classList.remove('sel'));
    col.classList.add('sel');
    const fila = caja.querySelector(`.dp-mes[data-i="${i}"]`);
    caja.querySelectorAll('details.dp-mes[open]').forEach(d => { if (d !== fila) d.removeAttribute('open'); });
    if (fila) {
      fila.classList.add('sel');
      if (fila.tagName === 'DETAILS') fila.setAttribute('open', '');
      fila.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  });

  function iniciar() {
    const lista = document.getElementById('listaDeudas');
    if (!lista) return;
    new MutationObserver(() => aplicar()).observe(lista, { childList: true });
    aplicar();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(iniciar, 0));
  else setTimeout(iniciar, 0);

})();


;
/* === avisos.js === */
// ======================================================================
// WALLETROUTINE — avisos.js
// Notificaciones locales de la app Android. Funcionan sin internet.
// En el navegador no hacen nada.
//
//   Programadas (fecha fija): vencimientos, cuotas vencidas, día de cobro,
//     recordatorio nocturno, resumen semanal, cierre de mes, backup mensual,
//     "te extrañamos".
//   Al momento (cuando algo cambia): presupuesto, límite diario, metas,
//     saldo que no alcanza.
// Cada tipo se puede prender o apagar en Configuraciones → Avisos.
// ======================================================================

(function () {

  const CFG = 'mftAvisosCfg';
  const VISTOS = 'mftAvisosVistos';
  const INICIO = 'mftAvisosInicio';
  const DIAS_ADELANTE = 75;
  const MAX_PROGRAMADOS = 120;

  const TIPOS = [
    { id: 'vencimientos', nombre: 'Cuotas por vencer', desc: 'El día anterior y el mismo día a las 9:00. Si es tu última cuota de una deuda, te lo celebra.' },
    { id: 'ahorro', nombre: 'Guardar para las cuotas', desc: '7 días antes de cada mes y el día 1: cuánto vence y cuánto tenés que guardar para pagar todo.' },
    { id: 'mora', nombre: 'Cuotas vencidas', desc: 'Si dejaste una cuota sin pagar, te lo recuerdo a las 10:00 durante 3 días.' },
    { id: 'cobro', nombre: 'Día de cobro', desc: 'Cuando llega tu fecha de próximo ingreso, para que lo registres.' },
    { id: 'presupuesto', nombre: 'Presupuestos', desc: 'Cuando llegás al 80% y al 100% del presupuesto de una categoría.' },
    { id: 'limite', nombre: 'Límite diario', desc: 'Cuando hoy gastaste más de lo que podés gastar por día.' },
    { id: 'saldo', nombre: 'Saldo que no alcanza', desc: 'Si tu dinero no cubre los pagos hasta el próximo ingreso.' },
    { id: 'metas', nombre: 'Metas de ahorro', desc: 'Cuando llegás al 50%, 75% y 100% de una meta.' },
    { id: 'nocturno', nombre: 'Anotar gastos', desc: 'A las 21:00, solo si hoy no registraste ningún movimiento.' },
    { id: 'semanal', nombre: 'Resumen semanal', desc: 'Los domingos a las 20:00, para revisar tu semana.' },
    { id: 'mensual', nombre: 'Cierre de mes', desc: 'El último día de cada mes a las 20:00.' },
    { id: 'backup', nombre: 'Backup mensual', desc: 'El día 1 de cada mes, para que exportes tus datos.' },
    { id: 'felicitaciones', nombre: 'Salvador te felicita', desc: 'Cuando pagás una cuota, cumplís un desafío o completás tu rutina del día.' },
    { id: 'inactividad', nombre: 'Te extrañamos', desc: 'Si pasan 3 días sin abrir la app.' }
  ];

  function nativa() {
    const c = window.Capacitor;
    return !!(c && c.isNativePlatform && c.isNativePlatform());
  }

  // En el APK los plugins se piden de varias formas posibles, según cómo los exponga Capacitor
  if (!window.__mftPlugin) {
    window.__mftPlugin = function (nombre) {
      const c = window.Capacitor;
      if (!c) return null;
      if (c.Plugins && c.Plugins[nombre]) return c.Plugins[nombre];
      if (c.registerPlugin) return c.registerPlugin(nombre);
      if (c.nativePromise) {
        return new Proxy({}, { get: (_, m) => (opciones) => c.nativePromise(nombre, String(m), opciones || {}) });
      }
      return null;
    };
  }

  let LN = null;
  function plugin() {
    if (!LN && nativa()) LN = window.__mftPlugin('LocalNotifications');
    return LN;
  }

  function leer(k, def) {
    try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; }
  }
  function escribir(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  function activo(id) { return leer(CFG, {})[id] !== false; }

  function dinero(n) {
    try { return '$' + Math.round(Number(n)).toLocaleString('es-AR'); } catch (e) { return '$' + n; }
  }

  function D() { return (typeof datos !== 'undefined') ? datos : null; }

  function hash(texto) {
    let h = 7;
    for (let i = 0; i < texto.length; i++) h = (h * 31 + texto.charCodeAt(i)) % 2000000000;
    return h + 1;
  }

  const fecha = (a, m, d, h, min) => new Date(a, m, d, h || 0, min || 0, 0);
  const iso = f => [f.getFullYear(), String(f.getMonth() + 1).padStart(2, '0'), String(f.getDate()).padStart(2, '0')].join('-');
  const partes = s => String(s || '').split('-').map(Number);

  // ------------------------------------------------------------------
  // Avisos programados (se vuelven a armar cada vez que cambian los datos)
  // ------------------------------------------------------------------
  function armarProgramados() {
    const d = D();
    if (!d) return [];
    const ahora = new Date();
    const limite = new Date(ahora.getTime() + DIAS_ADELANTE * 86400000);
    const lista = [];
    const sumar = (at, titulo, cuerpo, clave) => {
      if (at > ahora && at < limite) lista.push({ at, title: titulo, body: cuerpo, key: clave });
    };

    // Cuotas por vencer (agrupadas por día) y última cuota de una deuda
    if (activo('vencimientos') && Array.isArray(d.deudas)) {
      const porDia = {};
      d.deudas.forEach(deu => {
        const cuotas = deu.cuotas || [];
        const total = cuotas.length;
        const impagas = cuotas.filter(c => !c.pagada).length;
        cuotas.forEach((c, i) => {
          if (c.pagada || !c.vencimiento) return;
          const p = partes(c.vencimiento);
          if (p.length !== 3 || p.some(isNaN)) return;
          (porDia[c.vencimiento] = porDia[c.vencimiento] || []).push({
            nombre: deu.nombre || 'Pago',
            num: c.numero || i + 1,
            total,
            importe: Number(c.importe) || 0,
            ultima: total > 1 && impagas === 1
          });
        });
      });
      Object.keys(porDia).forEach(dia => {
        const items = porDia[dia];
        const p = partes(dia);
        const suma = items.reduce((t, x) => t + x.importe, 0);
        const hayUltima = items.some(x => x.ultima);
        const DIAS_ANTES = Math.max(1, Math.min(7, Number(localStorage.getItem('mftAvisosDias')) || 1));
        const HORA_AVISO = Math.max(0, Math.min(23, Number(localStorage.getItem('mftAvisosHora')) || 9));
        [['antes', -DIAS_ANTES], ['hoy', 0]].forEach(([cuando, corr]) => {
          const hoyDia = cuando === 'hoy';
          let titulo, cuerpo;
          if (items.length === 1) {
            const x = items[0];
            const det = x.total > 1 ? `cuota ${x.num} de ${x.total} de ` : '';
            if (x.ultima) {
              titulo = hoyDia ? '¡Hoy pagás tu última cuota!' : 'Mañana pagás tu última cuota';
              cuerpo = hoyDia
                ? `${x.nombre}: ${dinero(x.importe)}. ¡Terminás de pagarla, seguí así!`
                : `${x.nombre}: ${dinero(x.importe)}. ¡Ya casi terminás!`;
            } else {
              titulo = hoyDia ? 'Hoy tenés que pagar' : 'Mañana tenés que pagar';
              cuerpo = `Vence la ${det || 'cuota de '}${x.nombre}: ${dinero(x.importe)}.`;
            }
          } else {
            titulo = (hoyDia ? 'Hoy vencen ' : 'Mañana vencen ') + items.length + ' pagos';
            cuerpo = items.slice(0, 4).map(x => `${x.nombre} ${dinero(x.importe)}`).join(' · ')
              + (items.length > 4 ? ' · …' : '')
              + `. Total: ${dinero(suma)}.` + (hayUltima ? ' ¡Incluye una última cuota!' : '');
          }
          if (!hoyDia && DIAS_ANTES > 1) titulo = titulo.replace(/^Mañana/, 'En ' + DIAS_ANTES + ' días');
          sumar(fecha(p[0], p[1] - 1, p[2] + corr, HORA_AVISO), titulo, cuerpo, `venc-${cuando}:${dia}`);
        });
      });
    }

    // Guardar plata para los meses con cuotas
    if (activo('ahorro') && Array.isArray(d.deudas)) {
      const meses = {};
      d.deudas.forEach(deu => (deu.cuotas || []).forEach(c => {
        if (c.pagada || !c.vencimiento) return;
        const m = String(c.vencimiento).slice(0, 7);
        meses[m] = meses[m] || { total: 0, cant: 0 };
        meses[m].total += Number(c.importe) || 0;
        meses[m].cant++;
      }));
      const disp = Number(d.disponible) || 0;
      Object.keys(meses).forEach(m => {
        const [anio, mes] = m.split('-').map(Number);
        if (!anio || !mes) return;
        const nombreMes = new Date(anio, mes - 1, 1).toLocaleDateString('es-AR', { month: 'long' });
        const { total, cant } = meses[m];
        const faltante = total - disp;
        const cuotas = cant === 1 ? '1 cuota' : `${cant} cuotas`;
        const cierre = faltante > 0
          ? `Te faltan ${dinero(faltante)} para cubrirlo: empezá a guardar.`
          : 'Ya lo tenés disponible: reservalo para no gastarlo.';
        sumar(fecha(anio, mes - 1, -6, 10), `Guardá ${dinero(total)} para ${nombreMes}`, `En ${nombreMes} vencen ${cuotas} por ${dinero(total)}. ${cierre}`, `ahorro-antes:${m}`);
        sumar(fecha(anio, mes - 1, 1, 9), `Este mes vencen ${dinero(total)}`, `En ${nombreMes} tenés ${cuotas} para pagar. ¿Ya apartaste la plata?`, `ahorro-mes:${m}`);
      });
    }

    // Cuotas vencidas
    if (activo('mora') && Array.isArray(d.deudas)) {
      const hoyISO = iso(ahora);
      let cant = 0, suma = 0;
      d.deudas.forEach(deu => (deu.cuotas || []).forEach(c => {
        if (!c.pagada && c.vencimiento && c.vencimiento < hoyISO) { cant++; suma += Number(c.importe || 0); }
      }));
      if (cant) {
        const cuerpo = cant === 1 ? `Tenés 1 cuota vencida por ${dinero(suma)}. Pagala para evitar recargos.` : `Tenés ${cant} cuotas vencidas por ${dinero(suma)}. Pagalas para evitar recargos.`;
        for (let k = 0; k < 4; k++) {
          sumar(fecha(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + k, 10), 'Cuotas vencidas', cuerpo, `mora:${k}`);
        }
      }
    }

    // Día de cobro
    if (activo('cobro') && d.fechaProximoIngreso) {
      const p = partes(d.fechaProximoIngreso);
      if (p.length === 3 && !p.some(isNaN)) {
        sumar(fecha(p[0], p[1] - 1, p[2], 9), 'Hoy es tu día de cobro', 'Registrá tu ingreso para mantener tus números al día.', `cobro:${d.fechaProximoIngreso}`);
      }
    }

    // Recordatorio nocturno (solo si ese día no hay movimientos)
    if (activo('nocturno')) {
      const hoyISO = iso(ahora);
      const hayHoy = (d.movimientos || []).some(m => m.fechaISO === hoyISO);
      for (let k = 0; k < 4; k++) {
        if (k === 0 && hayHoy) continue;
        sumar(fecha(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + k, 21), '¿Anotaste tus gastos de hoy?', 'Tomate un minuto para registrar lo que gastaste.', `noche:${k}`);
      }
    }

    // Resumen semanal (domingos)
    if (activo('semanal')) {
      for (let k = 0; k < 28; k++) {
        const f = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + k, 20);
        if (f.getDay() === 0) sumar(f, 'Tu semana en WalletRoutine', 'Mirá cuánto gastaste y cuánto te queda disponible.', `sem:${iso(f)}`);
      }
    }

    // Cierre de mes y backup mensual
    for (let k = 0; k < 4; k++) {
      const ult = new Date(ahora.getFullYear(), ahora.getMonth() + k + 1, 0);
      if (activo('mensual')) {
        sumar(fecha(ult.getFullYear(), ult.getMonth(), ult.getDate(), 20), 'Hoy cierra el mes', 'Revisá tus ingresos, gastos y cómo quedaste en Estadísticas.', `mes:${iso(ult)}`);
      }
      const prim = new Date(ahora.getFullYear(), ahora.getMonth() + k + 1, 1);
      if (activo('backup')) {
        sumar(fecha(prim.getFullYear(), prim.getMonth(), 1, 10), 'Hacé tu backup', 'Exportá tus datos desde el menú para no perderlos si cambiás de teléfono.', `bk:${iso(prim)}`);
      }
    }

    // Si pasan 3 días sin abrir la app
    if (activo('inactividad')) {
      sumar(fecha(ahora.getFullYear(), ahora.getMonth(), ahora.getDate() + 3, 19), 'Hace unos días que no pasás', 'Entrá a WalletRoutine y mantené tus finanzas al día.', 'inactivo');
    }

    lista.sort((a, b) => a.at - b.at);
    return lista.slice(0, MAX_PROGRAMADOS);
  }

  // ------------------------------------------------------------------
  // Avisos al momento (se disparan cuando se cumple una condición nueva)
  // ------------------------------------------------------------------
  function mesActual() { return iso(new Date()).slice(0, 7); }

  function detectarEventos() {
    const d = D();
    if (!d) return [];
    const ev = [];
    const hoyISO = iso(new Date());

    // Presupuestos por categoría
    if (activo('presupuesto') && d.presupuestos && typeof gastosPorCategoria === 'function') {
      const mes = mesActual();
      const lims = d.presupuestos[mes] || {};
      const gast = gastosPorCategoria(mes);
      Object.keys(lims).forEach(cat => {
        const lim = Number(lims[cat]) || 0;
        const g = Number(gast[cat]) || 0;
        if (lim <= 0) return;
        const pct = g / lim * 100;
        if (pct >= 100) ev.push({ key: `pres:${mes}:${cat}:100`, title: 'Superaste un presupuesto', body: `${cat}: gastaste ${dinero(g)} de ${dinero(lim)}.` });
        else if (pct >= 80) ev.push({ key: `pres:${mes}:${cat}:80`, title: 'Cuidado con tu presupuesto', body: `${cat}: ya usaste el ${Math.round(pct)}% (${dinero(g)} de ${dinero(lim)}).` });
      });
    }

    // Límite diario
    if (activo('limite') && typeof calcularLimite === 'function') {
      const lim = calcularLimite();
      const gh = Number(d.gastosHoy) || 0;
      if (gh > 0 && gh > lim) {
        ev.push({ key: `lim:${hoyISO}`, title: 'Pasaste tu límite de hoy', body: `Hoy gastaste ${dinero(gh)} y lo recomendado era ${dinero(lim)}.` });
      }
    }

    // Saldo que no cubre los pagos hasta el próximo ingreso
    if (activo('saldo') && typeof compromisosAntesDelIngreso === 'function') {
      const falta = compromisosAntesDelIngreso() - (Number(d.disponible) || 0);
      if (falta > 0) {
        ev.push({ key: `saldo:${d.fechaProximoIngreso}:${Math.floor(falta / 10000)}`, title: 'Tu dinero no alcanza', body: `Para los pagos hasta tu próximo ingreso te faltan ${dinero(falta)}.` });
      }
    }

    // Metas de ahorro
    if (activo('metas') && Array.isArray(d.metas)) {
      d.metas.forEach(m => {
        const obj = Number(m.objetivo) || 0;
        if (obj <= 0) return;
        const pct = (Number(m.ahorrado) || 0) / obj * 100;
        const nombre = m.nombre || 'tu meta';
        if (pct >= 100) ev.push({ key: `meta:${m.id}:100`, title: '¡Meta alcanzada!', body: `Llegaste al 100% de "${nombre}".` });
        else if (pct >= 75) ev.push({ key: `meta:${m.id}:75`, title: 'Vas muy bien', body: `Ya llevás el 75% de "${nombre}".` });
        else if (pct >= 50) ev.push({ key: `meta:${m.id}:50`, title: 'Mitad de camino', body: `Ya llevás el 50% de "${nombre}".` });
      });
    }
    return ev;
  }

  async function permiso(ln) {
    let p = await ln.checkPermissions();
    if (!p || p.display !== 'granted') p = await ln.requestPermissions();
    return !!p && p.display === 'granted';
  }

  async function avisarEventos() {
    const ln = plugin();
    if (!ln) return;
    const lista = detectarEventos();
    const vistos = leer(VISTOS, {});
    const primera = !leer(INICIO, false);
    const nuevos = lista.filter(e => !vistos[e.key]);
    lista.forEach(e => { vistos[e.key] = 1; });
    // limpieza: se guardan solo las últimas claves
    const claves = Object.keys(vistos);
    if (claves.length > 400) claves.slice(0, claves.length - 400).forEach(k => delete vistos[k]);
    escribir(VISTOS, vistos);
    escribir(INICIO, true);
    // la primera vez se marca todo como visto, sin avisar por cosas que ya estaban
    if (primera || !nuevos.length) return;
    try {
      if (!(await permiso(ln))) return;
      const base = Date.now();
      await ln.schedule({
        notifications: nuevos.slice(0, 5).map((e, i) => ({
          id: hash(e.key + ':' + base),
          title: e.title,
          body: e.body,
          schedule: { at: new Date(base + 1500 + i * 400) },
          smallIcon: 'ic_stat_wr',
          channelId: 'vencimientos'
        }))
      });
    } catch (e) { /* sin aviso */ }
  }

  // ------------------------------------------------------------------
  // Programación
  // ------------------------------------------------------------------
  let ocupado = false;
  let repetir = false;

  async function reprogramar() {
    const ln = plugin();
    if (!ln) return;
    if (ocupado) { repetir = true; return; }
    ocupado = true;
    try {
      const previos = await ln.getPending();
      if (previos && previos.notifications && previos.notifications.length) {
        await ln.cancel({ notifications: previos.notifications.map(n => ({ id: n.id })) });
      }
      if (!(await permiso(ln))) return;
      const lista = armarProgramados();
      if (!lista.length) return;
      await ln.schedule({
        notifications: lista.map(a => ({
          id: hash(a.key),
          title: a.title,
          body: a.body,
          schedule: { at: a.at },
          smallIcon: 'ic_stat_wr',
          channelId: 'vencimientos'
        }))
      });
    } catch (e) {
      /* sin avisos: la app sigue igual */
    } finally {
      ocupado = false;
      if (repetir) { repetir = false; setTimeout(reprogramar, 800); }
    }
  }

  async function crearCanal() {
    const ln = plugin();
    if (!ln) return;
    try {
      await ln.createChannel({ id: 'vencimientos', name: 'Avisos de WalletRoutine', description: 'Vencimientos, presupuestos, metas y recordatorios', importance: 4, visibility: 1 });
    } catch (e) { /* ya existía */ }
  }

  let reloj = null;
  function pronto() {
    if (!nativa()) return;
    clearTimeout(reloj);
    reloj = setTimeout(() => { avisarEventos().then(reprogramar); }, 1500);
  }

  const guardarPrevio = window.guardar;
  if (typeof guardarPrevio === 'function') {
    window.guardar = function () {
      const r = guardarPrevio.apply(this, arguments);
      pronto();
      return r;
    };
  }

  window.mftAvisos = {
    tipos: TIPOS,
    reprogramar: function () { reprogramar(); },
    disponible: nativa,
    activo,
    alternar: function (id) {
      const c = leer(CFG, {});
      c[id] = c[id] === false;
      escribir(CFG, c);
      reprogramar();
      return c[id] !== false;
    },
    felicitar: async function (texto) {
      try {
        if (!activo('felicitaciones')) return;
        const ln = plugin();
        if (!ln || !(await permiso(ln))) return;
        const base = Date.now();
        await ln.schedule({ notifications: [{
          id: hash('felicita:' + base), title: '✦ Salvador', body: texto,
          schedule: { at: new Date(base + 1200) }, smallIcon: 'ic_stat_wr', channelId: 'vencimientos'
        }] });
      } catch (e) { /* sin aviso */ }
    },
    probar: async function () {
      const ln = plugin();
      if (!ln) return 'Esta función solo existe en la app instalada (APK).';
      try {
        let p = await ln.checkPermissions();
        if (!p || p.display !== 'granted') p = await ln.requestPermissions();
        if (!p || p.display !== 'granted') {
          return 'PERMISO: las notificaciones están bloqueadas. Activalas en Ajustes del teléfono → Aplicaciones → WalletRoutine → Notificaciones.';
        }
        try { await crearCanal(); } catch (e) {}
        // sin horario: se muestra en el momento
        await ln.schedule({ notifications: [{
          id: hash('prueba:' + Date.now()),
          title: 'Aviso de prueba',
          body: 'Si ves esto, las notificaciones de WalletRoutine funcionan.',
          smallIcon: 'ic_stat_wr',
          channelId: 'vencimientos'
        }] });
        return '';
      } catch (e) {
        // reintento sin ícono propio ni canal, por si alguno falla
        try {
          await ln.schedule({ notifications: [{ id: hash('prueba2:' + Date.now()), title: 'Aviso de prueba', body: 'Si ves esto, las notificaciones funcionan.' }] });
          return '';
        } catch (e2) {
          return 'ERROR: ' + ((e2 && (e2.message || e2.errorMessage)) || (e && e.message) || 'desconocido');
        }
      }
    },
    reprogramar
  };

  window.addEventListener('load', () => {
    if (!nativa()) return;
    crearCanal().then(() => setTimeout(() => { avisarEventos().then(reprogramar); }, 2500));
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) pronto(); });
})();


;
/* === rutina.js === */
// ======================================================================
// WALLETROUTINE — rutina.js
// Cupo del día, ciclo de cobro propio, proyección de cierre, racha y
// "hoy no gasté", semana, en qué se fue, meta visual, calendario del
// ciclo, tus meses y logros. Los estilos están en rutina.css.
// Datos nuevos (todos opcionales, dentro de `datos`):
//   datos.cicloCobro   {tipo:'habil'|'dia'|'cada', n, dia, cada}
//   datos.diasCalma    ['YYYY-MM-DD', …]
//   datos.saldoConfirmado 'YYYY-MM-DD'
// ======================================================================

(function () {

  const $ = id => document.getElementById(id);
  const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const MES_LARGO = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const DIA_LETRA = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  const DIA_CORTO = ['lun', 'mar', 'mié', 'jue', 'vie', 'sáb', 'dom'];
  const DIA_LARGO = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábados', 'domingos'];

  const fm = v => formato(Math.round(Number(v) || 0));
  const esc = t => escapar(String(t == null ? '' : t));
  const hoy = () => fechaLocal();
  const sum = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return fechaLocal(d); };
  const corta = iso => `${Number(iso.slice(8, 10))} ${MES[Number(iso.slice(5, 7)) - 1]}`;
  // Lunes = 0 … Domingo = 6
  const diaSemana = iso => (new Date(iso + 'T12:00:00').getDay() + 6) % 7;
  const compacto = v => {
    v = Math.round(Number(v) || 0);
    if (v >= 1000000) return (Math.round(v / 100000) / 10).toString().replace('.', ',') + 'M';
    if (v >= 10000) return Math.round(v / 1000) + 'k';
    if (v >= 1000) return (Math.round(v / 100) / 10).toString().replace('.', ',') + 'k';
    return String(v);
  };

  // ------------------------------------------------------------------
  // Ciclo de cobro
  // ------------------------------------------------------------------

  function cfg() {
    const c = datos.cicloCobro;
    return c && c.tipo ? c : { tipo: 'habil', n: 4 };
  }

  function diaHabilN(anio, mes, n) {
    if (n === 4 && window.mftPlan && window.mftPlan.cuartoDiaHabil) return window.mftPlan.cuartoDiaHabil(anio, mes);
    let cuenta = 0;
    for (let dia = 1; dia <= 31; dia++) {
      const d = new Date(anio, mes, dia, 12);
      if (d.getMonth() !== mes) break;
      const w = d.getDay();
      if (w !== 0 && w !== 6 && ++cuenta === n) return fechaLocal(d);
    }
    return null;
  }

  function cobroDelMes(anio, mes) {
    const c = cfg();
    if (c.tipo === 'dia') {
      const ultimo = new Date(anio, mes + 1, 0).getDate();
      return fechaLocal(new Date(anio, mes, Math.min(Number(c.dia) || 1, ultimo), 12));
    }
    return diaHabilN(anio, mes, Number(c.n) || 4);
  }

  // Cobro que sigue a la fecha de un cobro
  function siguiente(f) {
    const c = cfg();
    if (c.tipo === 'cada') return sum(f, Number(c.cada) || 14);
    const [a, m] = f.split('-').map(Number);
    const d = new Date(a, m, 1, 12); // m (1-12) como índice = mes siguiente
    return cobroDelMes(d.getFullYear(), d.getMonth());
  }

  function anterior(f) {
    const c = cfg();
    if (c.tipo === 'cada') return sum(f, -(Number(c.cada) || 14));
    const [a, m] = f.split('-').map(Number);
    const d = new Date(a, m - 2, 1, 12);
    return cobroDelMes(d.getFullYear(), d.getMonth());
  }

  // Primer cobro igual o posterior a `desde`
  function proximoDesde(desde) {
    const c = cfg();
    if (c.tipo === 'cada') {
      let f = fechaValida(datos.fechaProximoIngreso || '') ? datos.fechaProximoIngreso : desde;
      let v = 0;
      while (f < desde && v++ < 400) f = sum(f, Number(c.cada) || 14);
      return f;
    }
    const base = new Date(desde + 'T12:00:00');
    for (let i = 0; i < 4; i++) {
      const d = new Date(base.getFullYear(), base.getMonth() + i, 1, 12);
      const f = cobroDelMes(d.getFullYear(), d.getMonth());
      if (f && f >= desde) return f;
    }
    return sum(desde, 30);
  }

  function ciclo() {
    const h = hoy();
    let fin = datos.fechaProximoIngreso;
    if (!fechaValida(fin || '')) fin = proximoDesde(h);
    let ini = anterior(fin);
    if (!ini || !fechaValida(ini) || ini >= fin || diasEntre(ini, fin) > 70) ini = sum(fin, -30);
    if (ini > h) ini = h;
    const total = Math.max(1, diasEntre(ini, fin));
    const dia = Math.min(total, Math.max(1, diasEntre(ini, h) + 1));
    return { ini, fin, total, dia, restantes: Math.max(0, diasEntre(h, fin)) };
  }

  // ------------------------------------------------------------------
  // Datos derivados
  // ------------------------------------------------------------------

  function gastos(ini, fin) {
    return datos.movimientos.filter(m => m.tipo === 'gasto' && m.fechaISO && m.fechaISO >= ini && m.fechaISO < fin && !m.soloRegistro);
  }

  function porDia(lista) {
    const mapa = {};
    lista.forEach(m => { mapa[m.fechaISO] = (mapa[m.fechaISO] || 0) + (Number(m.importe) || 0); });
    return mapa;
  }

  function calmas() {
    if (!Array.isArray(datos.diasCalma)) datos.diasCalma = [];
    return datos.diasCalma;
  }

  function diasActivos() {
    const s = new Set(calmas());
    datos.movimientos.forEach(m => { if (m.tipo === 'gasto' && m.fechaISO) s.add(m.fechaISO); });
    return s;
  }

  function racha() {
    const s = diasActivos();
    let d = hoy();
    if (!s.has(d)) d = sum(d, -1);
    let n = 0;
    while (s.has(d) && n < 4000) { n++; d = sum(d, -1); }
    return n;
  }

  function mejorRacha() {
    const lista = [...diasActivos()].sort();
    let mejor = 0, actual = 0, previo = null;
    lista.forEach(f => {
      actual = previo && sum(previo, 1) === f ? actual + 1 : 1;
      if (actual > mejor) mejor = actual;
      previo = f;
    });
    return mejor;
  }

  const ETAPAS = [
    { desde: 0, emoji: '🌰', nombre: 'Semilla' },
    { desde: 1, emoji: '🌱', nombre: 'Brote' },
    { desde: 3, emoji: '🌿', nombre: 'Plantín' },
    { desde: 7, emoji: '🪴', nombre: 'Planta' },
    { desde: 14, emoji: '🌳', nombre: 'Árbol' },
    { desde: 30, emoji: '🌸', nombre: 'Árbol en flor' },
    { desde: 60, emoji: '🍎', nombre: 'Árbol frutal' },
    { desde: 100, emoji: '🌲', nombre: 'Bosque' }
  ];

  function etapa(n) {
    let i = 0;
    ETAPAS.forEach((e, k) => { if (n >= e.desde) i = k; });
    return { actual: ETAPAS[i], siguiente: ETAPAS[i + 1] || null };
  }

  function compromisosHasta(fecha) {
    return cuotasPendientes().filter(c => c.vencimiento <= fecha).reduce((s, c) => s + Number(c.importe || 0), 0);
  }

  // Proyección de cierre: cuánto te quedaría al llegar al cobro si seguís gastando como hasta ahora
  function proyeccion() {
    const cz = ciclo();
    const lista = gastos(cz.ini, cz.fin);
    const dias = new Set(lista.map(m => m.fechaISO));
    calmas().forEach(f => { if (f >= cz.ini && f < cz.fin && f <= hoy()) dias.add(f); });
    if (dias.size < 3) return { listo: false, n: dias.size };
    const primero = [...dias].sort()[0];
    const transcurridos = Math.max(1, diasEntre(primero, hoy()) + 1);
    const total = lista.reduce((s, m) => s + (Number(m.importe) || 0), 0);
    const promedio = total / transcurridos;
    const gastadoHoy = Number(datos.gastosHoy) || 0;
    const dd = cz.restantes;
    const futuro = dd > 0 ? promedio * Math.max(0, dd - 1) + Math.max(0, promedio - gastadoHoy) : 0;
    const saldo = (Number(datos.disponible) || 0) - compromisosHasta(cz.fin) - futuro;
    return { listo: true, promedio, futuro, saldo, cz };
  }

  // Serie de saldo día a día hasta el cobro para un gasto diario dado.
  function serieCiclo(py, gasto) {
    const h = hoy();
    const dd = Math.max(1, py.cz.restantes);
    const gh = Number(datos.gastosHoy) || 0;
    const base = Math.max(0, gasto - gh);
    const disp = Number(datos.disponible) || 0;
    const vals = [];
    for (let k = 0; k < dd; k++) {
      const comp = k === dd - 1 ? compromisosHasta(py.cz.fin) : compromisosHasta(sum(h, k));
      vals.push(disp - comp - (base + gasto * k));
    }
    return vals;
  }
  // Gasto diario con el que llegás justo a cero.
  function gastoJusto(py) {
    const dd = Math.max(1, py.cz.restantes);
    const gh = Number(datos.gastosHoy) || 0;
    const disp = Number(datos.disponible) || 0;
    return Math.max(0, (disp - compromisosHasta(py.cz.fin) + gh) / dd);
  }
  // Mini gráfico de línea con área. Verde si llegás, rojo si no.
  function svgSerie(vals, w, h, grande) {
    if (!vals.length) return '';
    const todo = vals.length === 1 ? [vals[0], vals[0]] : vals;
    const mn = Math.min(0, ...todo), mx = Math.max(0, ...todo);
    const rango = (mx - mn) || 1;
    const pad = grande ? 10 : 5;
    const X = i => pad + (w - pad * 2) * i / (todo.length - 1);
    const Y = v => pad + (h - pad * 2) * (1 - (v - mn) / rango);
    const fin = todo[todo.length - 1];
    const c = fin >= 0 ? '#4ade80' : '#f87171';
    const pts = todo.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`);
    const id = 'g' + Math.random().toString(36).slice(2, 7);
    const cero = Y(0).toFixed(1);
    return `<svg viewBox="0 0 ${w} ${h}" class="py-svg" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".35"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient></defs>
      <line x1="${pad}" x2="${w - pad}" y1="${cero}" y2="${cero}" stroke="rgba(255,255,255,.28)" stroke-width="1" stroke-dasharray="3 3"/>
      <polygon points="${X(0).toFixed(1)},${cero} ${pts.join(' ')} ${X(todo.length - 1).toFixed(1)},${cero}" fill="url(#${id})"/>
      <polyline points="${pts.join(' ')}" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${X(todo.length - 1).toFixed(1)}" cy="${Y(fin).toFixed(1)}" r="${grande ? 4.5 : 3.5}" fill="${c}"/>
    </svg>`;
  }

  // ------------------------------------------------------------------
  // Inicio
  // ------------------------------------------------------------------

  function botonCalma() {
    const h = hoy();
    if (calmas().includes(h)) return '<div class="rt-calma-hero ok">🌿 Día en calma anotado</div>';
    if (datos.movimientos.some(m => m.tipo === 'gasto' && m.fechaISO === h)) return '';
    return '<button type="button" class="rt-calma-hero" data-rt="calma">☺ Hoy no gasté nada</button>';
  }

  // Plata libre: lo que tenés hoy menos las cuotas que vencen antes del cobro.
  function datosLibre(cz) {
    const disp = Number(datos.disponible) || 0;
    const cuotas = cuotasPendientes().filter(c => c.vencimiento <= cz.fin).sort((a, b) => a.vencimiento < b.vencimiento ? -1 : 1);
    const fijos = (window.mftFijosPendientes ? window.mftFijosPendientes(cz.fin) : []);
    const compF = fijos.reduce((s, f) => s + f.importe, 0);
    const comp = cuotas.reduce((s, c) => s + Number(c.importe || 0), 0) + compF;
    const libre = disp - comp;
    const dd = Math.max(1, cz.restantes);
    return { disp, cuotas, fijos, comp, libre, porDia: Math.max(0, libre) / dd };
  }
  function htmlLibre(cz) {
    const L = datosLibre(cz);
    const mal = L.libre < 0;
    const pc = mal ? 100 : (L.disp > 0 ? Math.min(100, L.comp / L.disp * 100) : 0);
    const reserv = totalReservado();
    return `<button type="button" class="rt-libre ${mal ? 'mal' : ''}" data-rt="libre">
      <span class="rl-cab"><small>TU PLATA LIBRE</small><em>hasta el cobro ›</em></span>
      <strong>${mal ? '− ' + fm(-L.libre) : fm(L.libre)}</strong>
      <span class="rl-sub">${mal ? 'Tus cuotas superan lo que tenés. Tocá para ver cuál mover.' : 'Después de tus cuotas, te quedan unos ' + fm(L.porDia) + ' por día.'}</span>
      <span class="rl-barra"><i class="c" style="width:${pc}%"></i><i class="l" style="width:${100 - pc}%"></i></span>
      <span class="rl-fila"><span>Disponible hoy</span><b>${fm(L.disp)}</b></span>
      <span class="rl-fila"><span><s class="pc"></s>${(L.cuotas.length + L.fijos.length) ? (L.fijos.length ? 'Cuotas y fijos hasta el cobro (' : 'Cuotas hasta el cobro (') + (L.cuotas.length + L.fijos.length) + ')' : 'Sin cuotas hasta el cobro'}</span><b class="c">${L.comp ? '− ' + fm(L.comp) : fm(0)}</b></span>
      <span class="rl-fila total"><span><s class="${mal ? 'pc' : 'pl'}"></s>${mal ? 'Te faltan' : 'Libre para gastar'}</span><b class="${mal ? 'c' : 'l'}">${fm(Math.abs(L.libre))}</b></span>
      ${reserv > 0 ? `<span class="rl-aparte">Aparte: ${fm(reserv)} reservados en metas</span>` : ''}
    </button>`;
  }
  function hojaLibre() {
    const cz = ciclo();
    const L = datosLibre(cz);
    const mal = L.libre < 0;
    const escH = t => String(t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
    const filasF = L.fijos.map(f => `<div class="lb-fila"><span>🔁 ${escH(f.nombre)}<small>fijo · ${corta(f.fecha)}</small></span><b>− ${fm(f.importe)}</b></div>`).join('');
    const filas = filasF + L.cuotas.map(c => `<div class="lb-fila"><span>${escH(c.deudaNombre || 'Cuota')}<small>vence ${corta(c.vencimiento)}${c.vencimiento < hoy() ? ' · vencida' : ''}</small></span><b>− ${fm(c.importe)}</b></div>`).join('')
      || (filasF ? '' : '<p class="rt-lead">No tenés cuotas que venzan antes del cobro.</p>');
    hoja(`<div class="dd-cab"><div><h3>Tu plata libre</h3><small>Hasta el ${corta(cz.fin)} · ${Math.max(1, cz.restantes)} días</small></div></div>
      <div class="py-res"><small>${mal ? 'TE FALTAN' : 'LIBRE PARA GASTAR'}</small><strong class="${mal ? 'mal' : ''}">${fm(Math.abs(L.libre))}</strong>
        <span>${mal ? 'Mové una cuota o sumá un ingreso para llegar.' : 'Unos ' + fm(L.porDia) + ' por día hasta el cobro.'}</span></div>
      <div class="lb-lista">
        <div class="lb-fila"><span>Disponible hoy</span><b>${fm(L.disp)}</b></div>
        ${filas}
        <div class="lb-fila total"><span>${mal ? 'Te faltan' : 'Libre'}</span><b>${fm(Math.abs(L.libre))}</b></div>
      </div>
      <p class="nota">Las metas no se descuentan acá: el dinero reservado ya está aparte.</p>
      <div class="dd-acc"><button type="button" class="dd-primario" data-rt="ir-deudas">Ver mis deudas</button></div>`);
  }

  let heroTab = 'hoy';
  // Robot mascota (Salvador): cambia la cara y lo que sostiene según la pestaña.
  let rbContador = 0;
  function robotSVG(tab, mal, est) {
    const gid = 'rbG' + (++rbContador);
    est = est || { nivel: 1, carga: false };
    const vacio = est.nivel <= 0 && !est.carga;
    const ojos = vacio
      ? '<path d="M32 50h13M75 50h13" stroke="#5de0ee" stroke-width="4" stroke-linecap="round" opacity=".55"/>'
      : mal
      ? '<g class="rb-ojo"><path d="M33 47l12 4" stroke="#5de0ee" stroke-width="5" stroke-linecap="round"/><path d="M75 51l12-4" stroke="#5de0ee" stroke-width="5" stroke-linecap="round"/></g>'
      : (tab === 'hoy'
        ? '<path d="M32 52q6-10 12 0" class="rb-feliz"/><path d="M76 52q6-10 12 0" class="rb-feliz"/>'
        : '<rect class="rb-ojo" x="33" y="38" width="11" height="17" rx="5.5" fill="#5de0ee"/><rect class="rb-ojo" x="76" y="38" width="11" height="17" rx="5.5" fill="#5de0ee"/>');
    const col = est.nivel > .5 ? '#4ade80' : (est.nivel > .2 ? '#fbbf24' : '#f87171');
    const bateria = `<g class="rb-bat${est.nivel <= .2 && !est.carga ? ' rb-bat-baja' : ''}${est.carga ? ' rb-bat-carga' : ''}"><rect x="44" y="76" width="28" height="13" rx="3.5" fill="#0f2038" stroke="#e8fff5" stroke-width="1.6"/><rect x="72.5" y="79.5" width="3" height="6" rx="1.2" fill="#e8fff5"/><rect class="rb-bat-nivel" x="46.2" y="78.2" width="${Math.max(0, est.nivel) * 23.6}" height="8.6" rx="2" fill="${col}"/>${est.carga ? '<path d="M59 77.5l-5 6.5h4l-1.5 4.5 6-7h-4z" fill="#fff"/>' : ''}</g>`;
    const cable = est.carga ? '<g class="rb-cable"><path d="M2 108q6-18 24-14q10 2 18-6" stroke="#f6b73c" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="40" y="84" width="8" height="9" rx="2" fill="#c9c9f5" transform="rotate(-25 44 88)"/></g>' : '';
    const zzz = vacio ? '<g class="rb-zzz"><text x="92" y="22" font-size="13" font-weight="700" fill="#c9c9f5" font-family="sans-serif">z</text><text x="102" y="12" font-size="10" font-weight="700" fill="#c9c9f5" font-family="sans-serif">z</text></g>' : '';
    let objeto = '';
    if (tab === 'cobro') {
      objeto = '<g class="rb-obj"><path class="rb-hoja" d="M84 70q-2-12 10-14q2 12-10 14z" fill="#8fbf7a"/><path class="rb-hoja2" d="M84 70q-10-4-8-14q10 2 8 14z" fill="#a9d28f"/><path d="M84 82v-12" stroke="#6b5a3c" stroke-width="2.4"/><path d="M73 82h22l-3 17H76z" fill="#b5532f"/><circle cx="84" cy="91" r="5" fill="#f6b73c"/></g>';
    } else if (tab === 'aprender') {
      objeto = '<g class="rb-obj"><rect x="72" y="78" width="28" height="21" rx="3" fill="#5b5bf0"/><rect x="74.5" y="80.5" width="23" height="16" rx="2" fill="#fff"/><path d="M86 80.5v16" stroke="#c9c9f5" stroke-width="1.4"/><path d="M77 85h6M77 89h6M89 85h6M89 89h6" stroke="#8b8bb5" stroke-width="1.4" stroke-linecap="round"/></g>';
    } else if (tab === 'cuotas') {
      objeto = '<g class="rb-obj"><rect x="72" y="76" width="26" height="24" rx="4" fill="#fff"/><rect x="72" y="76" width="26" height="7" rx="3" fill="#ef6a6a"/><path d="M78 90h14M78 95h9" stroke="#8b8bb5" stroke-width="2" stroke-linecap="round"/></g>';
    } else {
      objeto = '<g class="rb-obj"><circle cx="90" cy="90" r="8" fill="#f6b73c"/><text x="90" y="94" text-anchor="middle" font-size="11" font-weight="700" fill="#b87a0a" font-family="sans-serif">$</text></g>';
    }
    return `<svg class="rb-svg" viewBox="0 0 120 112" aria-hidden="true">
      <ellipse class="rb-sombra" cx="60" cy="106" rx="30" ry="4" fill="#000" opacity=".25"/>
      <g class="rb-cuerpo">
        <ellipse cx="60" cy="54" rx="46" ry="43" fill="#58c196"/><ellipse cx="60" cy="86" rx="40" ry="11" fill="#3b9576" opacity=".55"/>
        <ellipse cx="46" cy="30" rx="20" ry="11" fill="#8fe0bd" opacity=".55"/>
        <rect x="22" y="27" width="76" height="46" rx="17" fill="#a9e6c9"/><rect x="22" y="27" width="76" height="46" rx="17" fill="none" stroke="#d6f56b" stroke-width="1" opacity=".5"/>
        <rect x="26" y="32" width="68" height="36" rx="13" fill="#0f2038"/>
        ${ojos}
        <ellipse cx="15" cy="56" rx="6.5" ry="10" fill="#6fd0a6"/><ellipse cx="15" cy="56" rx="4.2" ry="7.5" fill="none" stroke="#d6f56b" stroke-width="1.6"/>
        <path class="rb-brazo" d="M22 76q-12 12 6 20q14 2 18-8q-10-4-24-12z" fill="#3a9677"/><path d="M27 80l8 10" stroke="#d6f56b" stroke-width="2.2" stroke-linecap="round"/>
        ${objeto}
        <path d="M34 98q26 8 52 0" stroke="#3ea27d" stroke-width="4" fill="none" stroke-linecap="round"/>
        ${bateria}
      </g>${cable}${zzz}</svg>`;
  }
  function filaRobot(tab, mal, texto, est) {
    return `<div class="rt-rb-fila"><span class="rt-rb rb-${tab}${mal ? ' rb-mal' : ''}">${robotSVG(tab, mal, est)}</span><span class="rt-rb-txt">${texto}</span></div>`;
  }
  function htmlCuotasHero(cz) {
    const L = datosLibre(cz);
    const items = L.fijos.map(f => ({ n: '🔁 ' + f.nombre, f: f.fecha, v: f.importe }))
      .concat(L.cuotas.map(c => ({ n: c.deudaNombre || 'Cuota', f: c.vencimiento, v: Number(c.importe) || 0 })))
      .sort((a, b) => a.f < b.f ? -1 : 1);
    const esc = t => String(t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
    if (!items.length) return '<div class="rt-cu-vacio"><b>Sin cuotas hasta el cobro</b><span>No tenés vencimientos antes del ' + corta(cz.fin) + '.</span></div>';
    const filas = items.slice(0, 4).map(i => `<span class="rt-cu-fila"><span>${esc(i.n)}<small>${i.f < hoy() ? 'vencida' : 'vence ' + corta(i.f)}</small></span><b>${fm(i.v)}</b></span>`).join('');
    const mas = items.length > 4 ? `<span class="rt-cu-mas">y ${items.length - 4} más</span>` : '';
    return `<button type="button" class="rt-cuotas" data-rt="libre">${filas}${mas}<span class="rt-cu-tot"><span>Total hasta el cobro</span><b>${fm(L.comp)}</b></span></button>`;
  }
  window.mftRobot = function (tab) {
    const limite = calcularLimite();
    const gastado = Number(datos.gastosHoy) || 0;
    const est = { nivel: limite > 0 ? Math.max(0, Math.min(1, (limite - gastado) / limite)) : 0, carga: limite > 0 && gastado === 0 };
    return `<span class="rt-rb rb-${tab} sv-rb-grande${limite > 0 && gastado > limite ? ' rb-mal' : ''}">${robotSVG(tab, limite > 0 && gastado > limite, est)}</span>`;
  };
  function htmlHero() {
    const cz = ciclo();
    const limite = calcularLimite();
    const gastado = Number(datos.gastosHoy) || 0;
    const resto = Math.max(0, limite - gastado);
    const pct = limite > 0 ? Math.min(100, gastado / limite * 100) : (gastado > 0 ? 100 : 0);
    const sem = (limite <= 0 || gastado > limite) ? 'rojo' : (gastado >= limite * 0.7 ? 'amarillo' : 'verde');
    let estado;
    if (limite <= 0) estado = 'Sin margen hoy: tus compromisos superan lo que tenés';
    else if (gastado > limite) estado = `Te pasaste por ${fm(gastado - limite)}`;
    else if (gastado >= limite * 0.7) estado = `Cuidado: ya usaste el ${Math.round(pct)}%`;
    else if (gastado === 0) estado = 'Todavía no gastaste hoy';
    else estado = `Vas bien: usaste el ${Math.round(pct)}%`;
    const estRb = { nivel: limite > 0 ? Math.max(0, Math.min(1, (limite - gastado) / limite)) : 0, carga: limite > 0 && gastado === 0 };
    const circ = 2 * Math.PI * 19;
    const anillo = `<span class="rt-anillo sem-${sem}"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="19" class="fondo"/><circle cx="24" cy="24" r="19" class="arco" stroke-dasharray="${(pct / 100 * circ).toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90 24 24)"/></svg><b>${limite <= 0 ? '!' : Math.round(pct) + '%'}</b></span>`;
    const cuando = cz.restantes === 0 ? 'Cobrás hoy' : cz.restantes === 1 ? 'Cobrás mañana' : `Cobrás en ${cz.restantes} días`;
    const py = proyeccion();
    const confirmado = datos.saldoConfirmado === hoy();

    let proy;
    if (!py.listo) {
      const puntos = [0, 1, 2].map(i => `<i class="${i < py.n ? 'on' : ''}"></i>`).join('');
      proy = `<span class="rt-proy-tx"><small>Proyección al cobro</small><b>Anotá ${3 - py.n} ${3 - py.n === 1 ? 'día' : 'días'} más y aparece</b></span><span class="rt-puntos">${puntos}<em>${py.n} de 3</em></span>`;
    } else {
      const vals = serieCiclo(py, py.promedio);
      const justo = gastoJusto(py);
      const ok = py.saldo >= 0;
      proy = `<span class="rt-proy-tx ${ok ? '' : 'mal'}"><small>Proyección al cobro</small>
          <b>${ok ? 'Llegás con ~' + fm(py.saldo) : 'Te faltarían ~' + fm(-py.saldo)}</b>
          <em>${ok ? 'Hasta ' + fm(justo) + ' por día' : 'Para llegar: ' + fm(justo) + ' por día'}</em></span>
        <span class="rt-proy-graf">${svgSerie(vals, 110, 52, false)}</span>`;
    }

    return `
      <section class="rt-hero">
        <div class="rt-hero-cab">
          <span class="rt-eyebrow">De cobro a cobro<br><b>${corta(cz.ini)} → ${corta(sum(cz.fin, -1))}</b></span>
          <button type="button" class="rt-chip" data-rt="ciclo">${cuando} <i>✎</i></button>
        </div>
        <div class="rt-seg rt-seg-hero">
          <button type="button" class="${heroTab === 'hoy' ? 'on' : ''}" data-rt="htab:hoy">Hoy</button>
          <button type="button" class="${heroTab === 'cobro' ? 'on' : ''}" data-rt="htab:cobro">Hasta el cobro</button>
          <button type="button" class="${heroTab === 'cuotas' ? 'on' : ''}" data-rt="htab:cuotas">Cuotas</button>
        </div>
        <div class="rt-pan" data-pan="hoy"${heroTab === 'hoy' ? '' : ' hidden'}>
        ${filaRobot('hoy', limite > 0 && gastado > limite, estRb.carga ? 'No gastaste nada hoy: ¡estoy cargando pilas! Podés gastar <b>' + fm(resto) + '</b>.' : (limite <= 0 ? 'Sin pilas por hoy: no hay margen. Mañana nos recargamos.' : (gastado > limite ? 'Te pasaste y me quedé sin pilas. Mañana lo acomodamos.' : (estRb.nivel <= 0 ? 'Me quedé sin pilas: ya usaste todo lo de hoy.' : (estRb.nivel <= .2 ? 'Me estoy quedando sin pilas… quedan <b>' + fm(resto) + '</b>.' : 'Te quedan <b>' + fm(resto) + '</b> para hoy.')))), estRb)}
        <button type="button" class="rt-ticket" data-rt="plan" aria-label="Ver tu plan del día">
          <span class="rt-ticket-izq">
            <small>HOY PODÉS GASTAR</small>
            <strong>${fm(resto)}</strong>
            <span class="rt-barra sem-${sem}"><i style="width:${limite > 0 ? Math.max(pct, gastado > 0 ? 4 : 0) : 0}%"></i></span>
            <span class="rt-ticket-pie"><span>Gastaste ${fm(gastado)}</span><span>${limite > 0 ? 'de ' + fm(limite) : 'Sin margen hoy'}</span></span>
          </span>
          <span class="rt-ticket-der"><small>DÍA</small><b>${cz.dia}</b><small class="de">de ${cz.total}</small><span class="rt-dias"><i style="width:${Math.min(100, cz.dia / Math.max(1, cz.total) * 100)}%"></i></span></span>
        </button>
        ${botonCalma()}
        </div>
        <div class="rt-pan" data-pan="cobro"${heroTab === 'cobro' ? '' : ' hidden'}>${(() => { const L = datosLibre(cz); return filaRobot('cobro', L.libre < 0, L.libre < 0 ? 'Te faltan <b>' + fm(-L.libre) + '</b> para llegar. Movamos una cuota.' : 'Cuidá esto y llegás al cobro con <b>' + fm(L.libre) + '</b> libres.', estRb); })()}${htmlLibre(cz)}</div>
        <div class="rt-pan" data-pan="cuotas"${heroTab === 'cuotas' ? '' : ' hidden'}>${(() => { const L = datosLibre(cz); const n = L.cuotas.length + L.fijos.length; return filaRobot('cuotas', false, n ? (n === 1 ? 'Un pago antes del cobro:' : n + ' pagos antes del cobro:') + ' <b>' + fm(L.comp) + '</b>.' : '¡Sin cuotas antes del cobro! Respirá.', estRb); })()}${htmlCuotasHero(cz)}</div>
      </section>`;
  }

  function htmlRacha() {
    const n = racha();
    const e = etapa(n).actual;
    const activos = diasActivos();
    const h = hoy();
    const lunes = sum(h, -diaSemana(h));
    const puntos = DIA_LETRA.map((l, i) => {
      const f = sum(lunes, i);
      const on = activos.has(f);
      const esHoy = f === h;
      const fut = f > h;
      return `<span class="rt-dia ${on ? 'on' : ''} ${esHoy ? 'hoy' : ''} ${fut ? 'fut' : ''}"><b>${l}</b><i>${on ? '🌱' : ''}</i></span>`;
    }).join('');
    const hayGastoHoy = datos.movimientos.some(m => m.tipo === 'gasto' && m.fechaISO === h);
    const calmaHoy = calmas().includes(h);
    let accion = '';
    if (calmaHoy) accion = '<div class="rt-calma ok">🌿 Día en calma anotado. ¡Muy bien!</div>';
    else if (hayGastoHoy) accion = '<div class="rt-calma ok">✓ Hoy ya cargaste tus gastos</div>';
    else accion = '<button type="button" class="rt-calma btn" data-rt="calma">☺ Hoy no gasté nada</button>';
    const sub = n === 0
      ? 'Cargá un gasto o marcá que no gastaste para empezar.'
      : n === 1 ? 'Primer día. Mañana el brote sigue creciendo.' : `${n} días seguidos registrando. ¡Seguí así!`;
    return `
      <section class="rt-card rt-racha">
        <button type="button" class="rt-racha-cab" data-rt="jardin">
          <span class="rt-planta">${e.emoji}</span>
          <span class="rt-racha-tx"><b>Racha de ${n} ${n === 1 ? 'día' : 'días'}</b><small>${sub}</small></span>
          <span class="rt-link">Jardín ›</span>
        </button>
        <div class="rt-semana-pts">${puntos}</div>
        ${accion}
      </section>`;
  }

  let tabSemana = 'semana';

  const DIA_TIT = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  let diaSemSel = null, diaPatSel = null;

  function icoGasto(m) {
    const I = window.mftIconos;
    if (!I) return '<i class="rt-gi"></i>';
    const e = I.estilo(m.categoria || '__otro');
    return `<i class="rt-gi" style="background:${e.bg};color:${e.fg}"><span class="emo">${emojiMovimiento(m)}</span></i>`;
  }

  function htmlSemana() {
    const h = hoy();
    const lista = gastos(sum(h, -13), sum(h, 1));
    const mapa = porDia(lista);
    const esta = [], prev = [];
    for (let i = 6; i >= 0; i--) esta.push({ f: sum(h, -i), v: mapa[sum(h, -i)] || 0 });
    for (let i = 13; i >= 7; i--) prev.push(mapa[sum(h, -i)] || 0);
    const tEsta = esta.reduce((s, x) => s + x.v, 0);
    const tPrev = prev.reduce((s, x) => s + x, 0);
    const cabecera = `
      <div class="rt-tit-fila"><h3>Tu semana</h3>
        <div class="rt-seg">
          <button type="button" class="${tabSemana === 'semana' ? 'on' : ''}" data-rt="tab:semana">Últimos 7 días</button>
          <button type="button" class="${tabSemana === 'patron' ? 'on' : ''}" data-rt="tab:patron">Tu patrón</button>
        </div>
      </div>`;

    if (tabSemana === 'patron') {
      const desde = sum(h, -55);
      const todos = gastos(desde, sum(h, 1));
      if (todos.length < 7) {
        return `<section class="rt-card">${cabecera}<p class="rt-vacio">Tu patrón aparece cuando tengas unos 7 gastos cargados. Ahí vemos qué días de la semana gastás más.</p></section>`;
      }
      const tot = [0, 0, 0, 0, 0, 0, 0];
      const cant = [0, 0, 0, 0, 0, 0, 0];
      todos.forEach(m => { const d = diaSemana(m.fechaISO); tot[d] += Number(m.importe) || 0; cant[d]++; });
      const semanas = Math.max(1, Math.min(8, Math.ceil((diasEntre(todos.reduce((a, m) => m.fechaISO < a ? m.fechaISO : a, h), h) + 1) / 7)));
      const prom = tot.map(v => v / semanas);
      const max = Math.max(...prom, 1);
      const top = prom.indexOf(Math.max(...prom));
      const sel = diaPatSel == null ? top : diaPatSel;
      const barras = prom.map((v, i) => `<button type="button" class="rt-col ${i === sel ? 'top' : ''}" data-rt="pd:${i}" aria-label="${DIA_TIT[i]}: ${fm(v)}"><em>${v ? compacto(v) : ''}</em><i style="height:${Math.max(4, v / max * 100)}%"></i><small>${DIA_LETRA[i]}</small></button>`).join('');
      const totalP = prom.reduce((s, v) => s + v, 0) || 1;
      const lead = sel === top
        ? `Los <b>${DIA_LARGO[top]}</b> son tus días de más gasto: en promedio ${fm(prom[top])}.`
        : `Los <b>${DIA_LARGO[sel]}</b> gastás en promedio <b>${fm(prom[sel])}</b>. Tu día más caro son los ${DIA_LARGO[top]} (${fm(prom[top])}).`;
      return `<section class="rt-card">${cabecera}
        <p class="rt-lead">${lead}</p>
        <div class="rt-cols">${barras}</div>
        <div class="rt-stats">
          <div><small>Peso en tu semana</small><b>${Math.round(prom[sel] / totalP * 100)}%</b></div>
          <div><small>Gastos por ${DIA_LARGO[sel].replace(/s$/, '')}</small><b>${(cant[sel] / semanas).toFixed(1).replace('.', ',')}</b></div>
        </div><p class="rt-pista">Tocá una barra para ver otro día.</p></section>`;
    }

    const max = Math.max(...esta.map(x => x.v), 1);
    const masCaro = esta.reduce((a, x) => x.v > a.v ? x : a, esta[0]);
    const sel = (diaSemSel && esta.some(x => x.f === diaSemSel)) ? diaSemSel : (masCaro.v > 0 ? masCaro.f : h);
    const cols = esta.map(x => {
      return `<button type="button" class="rt-col ${x.f === sel ? 'top' : ''} ${x.f === h ? 'hoy' : ''}" data-rt="sd:${x.f}" aria-label="${DIA_TIT[diaSemana(x.f)]} ${corta(x.f)}: ${fm(x.v)}"><em>${x.v ? compacto(x.v) : ''}</em><i style="height:${x.v ? Math.max(6, x.v / max * 100) : 3}%"></i><small>${DIA_LETRA[diaSemana(x.f)]}</small></button>`;
    }).join('');
    let lead;
    if (!lista.length) lead = 'Todavía no hay gastos en los últimos días. Cargá uno y arranco a mostrarte la semana.';
    else if (tPrev > 0) {
      const p = Math.round(Math.abs(tEsta - tPrev) / tPrev * 100);
      lead = tEsta <= tPrev
        ? `Gastaste <b>${fm(tEsta)}</b> esta semana: <span class="ok">${p}% menos</span> que la anterior.`
        : `Gastaste <b>${fm(tEsta)}</b> esta semana: <span class="mal">${p}% más</span> que la anterior.`;
    } else lead = `Gastaste <b>${fm(tEsta)}</b> en los últimos 7 días. La comparación aparece cuando tengas dos semanas.`;

    // Detalle del día elegido
    const delDia = gastos(sel, sum(sel, 1)).sort((a, b) => (Number(b.importe) || 0) - (Number(a.importe) || 0));
    const totDia = delDia.reduce((s, m) => s + (Number(m.importe) || 0), 0);
    const nombreDia = `${DIA_TIT[diaSemana(sel)]} ${corta(sel)}${sel === h ? ' · hoy' : ''}`;
    let detalle;
    if (!delDia.length) {
      detalle = `<div class="rt-dia-cab"><b>${nombreDia}</b><span>$0</span></div><p class="rt-vacio">${calmas().includes(sel) ? '🌿 Día en calma: lo anotaste sin gastos.' : 'No hay gastos cargados este día.'}</p>`;
    } else {
      const filas = delDia.slice(0, 4).map(m => `<div class="rt-gfila">${icoGasto(m)}<span><b>${esc(m.nombre)}</b><small>${esc(m.categoria || 'Sin categoría')}</small></span><strong>${fm(m.importe)}</strong></div>`).join('');
      const mas = delDia.length > 4 ? `<p class="rt-pista">y ${delDia.length - 4} más</p>` : '';
      detalle = `<div class="rt-dia-cab"><b>${nombreDia}</b><span>${fm(totDia)}</span></div>${filas}${mas}`;
    }

    // Datos de la semana
    const prom = tEsta / 7;
    const sinGasto = esta.filter(x => !x.v).length;
    const porCat = {};
    gastos(sum(h, -6), sum(h, 1)).forEach(m => { const k = m.categoria || 'Sin categoría'; porCat[k] = (porCat[k] || 0) + (Number(m.importe) || 0); });
    const topCat = Object.entries(porCat).sort((a, b) => b[1] - a[1])[0];
    const stats = lista.length ? `<div class="rt-stats">
        <div><small>Promedio por día</small><b>${fm(prom)}</b></div>
        <div><small>Día más caro</small><b>${masCaro.v ? DIA_CORTO[diaSemana(masCaro.f)] : '—'}</b></div>
        <div><small>Días sin gastar</small><b>${sinGasto} de 7</b></div>
      </div>${topCat ? `<p class="rt-topcat">Lo que más pesó: <b>${esc(topCat[0])}</b> (${Math.round(topCat[1] / (tEsta || 1) * 100)}% de la semana)</p>` : ''}` : '';

    const limite = calcularLimite();
    return `<section class="rt-card">${cabecera}<p class="rt-lead">${lead}</p>
      <div class="rt-cols ${limite > 0 ? 'con-cupo' : ''}">${cols}</div>
      ${limite > 0 ? `<div class="rt-cupo-ref">Tu cupo diario hoy: ${fm(limite)}</div>` : ''}
      ${lista.length ? `<div class="rt-dia">${detalle}<button type="button" class="rt-dia-ver" data-rt="vdia:${sel}">Ver este día en el calendario ›</button></div>` : ''}
      ${stats}</section>`;
  }

  function htmlEnQue() {
    const cz = ciclo();
    const lista = gastos(cz.ini, cz.fin);
    const total = lista.reduce((s, m) => s + (Number(m.importe) || 0), 0);
    if (lista.length < 5) {
      return `<section class="rt-card"><div class="rt-tit-fila"><h3>En qué se fue</h3></div>
        <p class="rt-vacio">${lista.length} de 5 gastos del ciclo. Con ${5 - lista.length} más te muestro en qué se va tu plata.</p>
        <button type="button" class="rt-link-btn" data-rt="cal">Ver el calendario del ciclo ›</button></section>`;
    }
    const cats = {};
    lista.forEach(m => { const k = m.categoria || 'Sin categoría'; cats[k] = (cats[k] || 0) + (Number(m.importe) || 0); });
    const orden = Object.entries(cats).sort((a, b) => b[1] - a[1]);
    const top = orden.slice(0, 5);
    const resto = orden.slice(5).reduce((s, x) => s + x[1], 0);
    if (resto > 0) top.push(['Otros', resto]);
    const filas = top.map(([k, v]) => `
      <div class="rt-cat"><span class="rt-cat-n">${esc(k)}</span><span class="rt-cat-v">${fm(v)} <em>${Math.round(v / total * 100)}%</em></span>
      <span class="rt-barra"><i style="width:${Math.max(3, v / total * 100)}%"></i></span></div>`).join('');
    return `<section class="rt-card"><div class="rt-tit-fila"><h3>En qué se fue</h3><small>${fm(total)} en el ciclo</small></div>${filas}
      <button type="button" class="rt-link-btn" data-rt="cal">Ver los gastos del ciclo ›</button></section>`;
  }

  function colina(pct) {
    const pasos = [[44, 190], [78, 176], [112, 166], [146, 150], [176, 132], [204, 112], [226, 90], [246, 68]];
    const llenos = Math.round(pct / 100 * pasos.length);
    const piedras = pasos.map((p, i) => `<ellipse cx="${p[0]}" cy="${p[1]}" rx="16" ry="6.5" class="${i < llenos ? 'on' : ''}"/>`).join('');
    return `<svg viewBox="0 0 300 220" class="rt-colina" aria-hidden="true">
      <path d="M-10 220 C40 150 90 60 170 54 C230 50 270 120 310 220Z" class="rt-cerro"/>
      <g class="rt-piedras">${piedras}</g>
      <path d="M258 52V16" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>
      <path d="M258 16h28l-8 8 8 8h-28z" class="rt-bandera ${pct >= 100 ? 'on' : ''}"/>
    </svg>`;
  }

  function htmlMeta() {
    const metas = datos.metas || [];
    if (!metas.length) {
      return `<section class="rt-card rt-meta"><div class="rt-tit-fila"><h3>Tu meta</h3></div>
        ${colina(0)}
        <p class="rt-lead">Elegí adónde querés llegar y la montaña se va pintando con lo que ahorrás.</p>
        <button type="button" class="rt-btn" data-rt="meta-nueva">Crear una meta</button></section>`;
    }
    const pendientes = metas.filter(m => (Number(m.ahorrado) || 0) < (Number(m.objetivo) || 0));
    const m = (pendientes.sort((a, b) => (b.ahorrado / b.objetivo) - (a.ahorrado / a.objetivo))[0]) || metas[0];
    const obj = Number(m.objetivo) || 0;
    const ah = Number(m.ahorrado) || 0;
    const pct = obj > 0 ? Math.min(100, ah / obj * 100) : 0;
    return `<section class="rt-card rt-meta"><div class="rt-tit-fila"><h3>Tu meta</h3><small>${esc(m.nombre)}</small></div>
      ${colina(pct)}
      <p class="rt-lead"><b>${fm(ah)}</b> de ${fm(obj)} · ${Math.round(pct)}%${pct >= 100 ? ' · ¡La alcanzaste! 🎉' : ` · te faltan ${fm(Math.max(0, obj - ah))}`}</p>
      <button type="button" class="rt-btn sec" data-rt="meta">Ver mis metas</button></section>`;
  }

  function htmlAccesos() {
    return `<section class="rt-accesos">
      <button type="button" data-rt="cal"><i>${window.mftIconos.svg('calendar')}</i><span>Calendario<small>tus gastos día por día</small></span></button>
      <button type="button" data-rt="meses"><i>${window.mftIconos.svg('chart')}</i><span>Tus meses<small>lo que ingresó y gastaste cada mes</small></span></button>
      <button type="button" data-rt="rutina"><i>${window.mftIconos.svg('target')}</i><span>Tu rutina<small>${habitos().filter(x => x.ok).length} de 4 hoy · desafíos y medallas</small></span></button>
    </section>`;
  }

  let pendiente = false;
  function renderInicio() {
    pendiente = false;
    const pantalla = document.getElementById('pantallaInicio');
    const balance = pantalla && pantalla.querySelector('.balance-card');
    const tarjetas = $('inicioTarjetas');
    if (!balance || !tarjetas || typeof datos === 'undefined') return;

    let hero = $('rtHero');
    if (!hero) {
      hero = document.createElement('div');
      hero.id = 'rtHero';
      tarjetas.before(hero);
    }
    let resto = $('rtResto');
    if (!resto) {
      resto = document.createElement('div');
      resto.id = 'rtResto';
      tarjetas.after(resto);
    }
    try {
      hero.innerHTML = htmlHero();
      resto.innerHTML = htmlAccesos();
      revisarTodo();
      const est = $('pantallaEstadisticas');
      if (est) {
        let sem = $('rtSemana');
        if (!sem) {
          sem = document.createElement('div');
          sem.id = 'rtSemana';
          const panel = $('panelEstadisticas');
          if (panel) panel.after(sem); else est.appendChild(sem);
        }
        sem.innerHTML = htmlSemana();
      }
    } catch (e) {
      if (window.console) console.error('rutina', e);
    }
  }

  function programar() {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(renderInicio);
  }

  // ------------------------------------------------------------------
  // Hojas y páginas
  // ------------------------------------------------------------------

  function hoja(html) {
    let f = $('rtFondo');
    if (!f) {
      f = document.createElement('div');
      f.className = 'sheet-fondo';
      f.id = 'rtFondo';
      f.innerHTML = '<div class="sheet detalle-hoja rt-hoja" role="dialog" aria-modal="true" id="rtHoja"></div>';
      document.body.appendChild(f);
      f.addEventListener('click', ev => { if (ev.target === f) cerrarHoja(); });
    }
    $('rtHoja').innerHTML = '<div class="sheet-barra"></div>' + html;
    f.classList.add('abierto');
  }
  function cerrarHoja() { const f = $('rtFondo'); if (f) f.classList.remove('abierto'); }

  function pagina(titulo, html, extra) {
    let p = $('rtPagina');
    if (!p) {
      p = document.createElement('div');
      p.id = 'rtPagina';
      p.className = 'rt-pagina';
      p.innerHTML = '<div class="rt-pag-cab"><button type="button" data-rt="cerrar-pag" aria-label="Volver">‹</button><h2></h2><span class="rt-pag-extra"></span></div><div class="rt-pag-cuerpo" id="rtPagCuerpo"></div>';
      document.body.appendChild(p);
    }
    p.querySelector('h2').textContent = titulo;
    p.querySelector('.rt-pag-extra').innerHTML = extra || '';
    $('rtPagCuerpo').innerHTML = html;
    p.classList.add('abierto');
    $('rtPagCuerpo').scrollTop = 0;
    paginaActual = titulo;
  }
  let paginaActual = '';
  function cerrarPagina() { const p = $('rtPagina'); if (p) p.classList.remove('abierto'); paginaActual = ''; }

  // ---- Tu ciclo de cobro
  function hojaCiclo() {
    const c = cfg();
    const f = datos.fechaProximoIngreso || proximoDesde(hoy());
    hoja(`
      <div class="dd-cab"><span class="dd-ico">📅</span><div><h3>¿Cuándo cobrás?</h3><small>Así calculo cuánto podés gastar por día</small></div></div>
      <p class="rt-explica">Tu <b>ciclo</b> es el tiempo que pasa entre un cobro y el siguiente. Con la plata que tenés hoy y los días que faltan para cobrar, te digo cuánto podés gastar cada día. Elegí cómo cobrás y las fechas se arman solas.</p>
      <div class="rt-opciones">
        <label class="rt-op ${c.tipo === 'habil' ? 'on' : ''}"><input type="radio" name="rtTipo" value="habil" ${c.tipo === 'habil' ? 'checked' : ''}>
          <span><b>Un día hábil del mes</b><small>Por ejemplo, el 4.º día hábil</small></span>
          <input class="input rt-num" id="rtN" type="number" min="1" max="20" value="${Number(c.n) || 4}" inputmode="numeric"></label>
        <label class="rt-op ${c.tipo === 'dia' ? 'on' : ''}"><input type="radio" name="rtTipo" value="dia" ${c.tipo === 'dia' ? 'checked' : ''}>
          <span><b>Un día fijo del mes</b><small>Cobrás siempre el mismo número</small></span>
          <input class="input rt-num" id="rtDia" type="number" min="1" max="31" value="${Number(c.dia) || 1}" inputmode="numeric"></label>
        <label class="rt-op ${c.tipo === 'cada' ? 'on' : ''}"><input type="radio" name="rtTipo" value="cada" ${c.tipo === 'cada' ? 'checked' : ''}>
          <span><b>Cada cierta cantidad de días</b><small>Quincenal, semanal o a tu medida</small></span>
          <input class="input rt-num" id="rtCada" type="number" min="2" max="60" value="${Number(c.cada) || 14}" inputmode="numeric"></label>
      </div>
      <div class="campo"><label for="rtProx">Próximo cobro</label><input class="input" id="rtProx" type="date" value="${esc(f)}"></div>
      <p class="nota">Si elegís día hábil o día fijo, la fecha se calcula sola. Si ponés una fecha a mano, se respeta hasta que llegue.</p>
      <div class="dd-acc"><button type="button" class="dd-primario" data-rt="ciclo-guardar">Guardar</button>
      <div class="dd-fila"><button type="button" class="dd-sec" data-rt="cerrar">Cancelar</button></div></div>`);
  }

  function guardarCiclo() {
    const tipo = (document.querySelector('input[name="rtTipo"]:checked') || {}).value || 'habil';
    const num = id => Math.round(Number(($(id) || {}).value) || 0);
    const nuevo = { tipo };
    if (tipo === 'habil') nuevo.n = Math.min(20, Math.max(1, num('rtN') || 4));
    if (tipo === 'dia') nuevo.dia = Math.min(31, Math.max(1, num('rtDia') || 1));
    if (tipo === 'cada') nuevo.cada = Math.min(60, Math.max(2, num('rtCada') || 14));
    const guardada = datos.fechaProximoIngreso;
    datos.cicloCobro = nuevo;
    let f = ($('rtProx') || {}).value;
    if (!fechaValida(f || '') || f < hoy()) f = null;
    if (tipo === 'cada') f = f || proximoDesde(hoy());
    else if (!f || f === guardada) f = proximoDesde(hoy());
    datos.fechaProximoIngreso = f;
    guardar();
    cerrarHoja();
  }

  // ---- Cómo funciona
  function hojaAyuda() {
    hoja(`
      <div class="dd-cab"><span class="dd-ico">ⓘ</span><div><h3>¿Cómo funciona?</h3><small>En simple</small></div></div>
      <div class="rt-ayuda-l">
        <p><b>📅 De cobro a cobro.</b> Es el tiempo hasta que te vuelven a pagar. Si cobrás el 4, tu período va del 4 de un mes al 3 del siguiente.</p>
        <p><b>💵 Hoy podés gastar.</b> Tomo lo que tenés, le resto las cuotas que vencen antes de cobrar, y lo divido entre los días que faltan. Eso es lo que podés gastar hoy sin quedarte corto.</p>
        <p><b>🔭 Proyección de cierre.</b> Con lo que venís gastando por día, te cuento con cuánto llegarías al cobro. Aparece después de 3 días con gastos cargados.</p>
        <p><b>☺ Hoy no gasté nada.</b> Si no gastaste, tocalo: así el día queda anotado y no se corta tu racha.</p>
      </div>
      <div class="dd-acc"><button type="button" class="dd-primario" data-rt="cerrar">Entendido</button></div>`);
  }

  // ---- ¿Cuánto tenés hoy?
  function hojaSaldo() {
    const d = Number(datos.disponible) || 0;
    hoja(`
      <div class="dd-cab"><span class="dd-ico">💵</span><div><h3>¿Cuánto tenés hoy?</h3><small>Con ese monto calculamos tu cupo diario hasta el cobro</small></div></div>
      <div class="dd-grid"><div><small>En la app figura</small><strong>${fm(d)}</strong></div><div><small>Hasta el cobro</small><strong>${ciclo().restantes} días</strong></div></div>
      <button type="button" class="rt-confirma" data-rt="saldo-ok"><span>✓</span><b>Está bien, tengo ${fm(d)}</b></button>
      <div class="campo"><label for="rtSaldo">O ajustá el saldo real</label><input class="input" id="rtSaldo" type="number" min="0" step="0.01" inputmode="decimal" value="${Math.round(d * 100) / 100}"></div>
      <div class="dd-acc"><button type="button" class="dd-primario" data-rt="saldo-guardar">Guardar saldo</button>
      <div class="dd-fila"><button type="button" class="dd-sec" data-rt="cerrar">Cancelar</button></div></div>`);
  }

  function guardarSaldo() {
    const v = Number(String(($('rtSaldo') || {}).value).replace(',', '.'));
    if (!isFinite(v) || v < 0) { alert('Ingresá un saldo válido.'); return; }
    const anterior = Number(datos.disponible) || 0;
    const dif = redondear(v - anterior);
    datos.disponible = redondear(v);
    if (dif !== 0) {
      const id = registrarMovimiento('Ajuste de saldo', Math.abs(dif), dif > 0 ? 'ingreso' : 'gasto');
      const mv = datos.movimientos.find(x => x.id === id);
      if (mv) { mv.soloRegistro = true; mv.ajuste = true; }
    }
    datos.saldoConfirmado = hoy();
    guardar();
    cerrarHoja();
  }

  // ---- Pronóstico extendido
  function hojaProyeccion() {
    const py = proyeccion();
    if (!py.listo) {
      hoja(`<div class="dd-cab"><div><h3>Proyección al cobro</h3><small>Todavía faltan datos</small></div></div>
        <p class="rt-lead">Necesito que registres gastos (o marques "hoy no gasté") durante 3 días distintos para calcular cómo vas a llegar al cobro. Llevás ${py.n} de 3.</p>
        <div class="dd-acc"><button type="button" class="dd-primario" data-rt="cerrar">Entendido</button></div>`);
      return;
    }
    const dd = Math.max(1, py.cz.restantes);
    const justo = Math.round(gastoJusto(py));
    const prom = Math.round(py.promedio);
    const tope = Math.max(2000, Math.ceil(Math.max(prom * 2, justo * 1.6) / 1000) * 1000);
    const paso = tope > 60000 ? 1000 : 500;
    hoja(`<div class="dd-cab"><div><h3>Proyección al cobro</h3><small>Mové el control y mirá cómo llegás</small></div></div>
      <div class="py-res" id="pyRes"></div>
      <div class="py-graf" id="pyGraf"></div>
      <div class="py-eje"><span>Hoy</span><span id="pyMin"></span><span>Cobro</span></div>
      <div class="py-ctrl">
        <label for="pyRango">Gastar por día <b id="pyVal"></b></label>
        <input type="range" id="pyRango" min="0" max="${tope}" step="${paso}" value="${Math.min(tope, prom)}">
      </div>
      <div class="py-chips">
        <button type="button" data-py="${prom}">Mi ritmo<small>${fm(prom)}</small></button>
        <button type="button" data-py="${Math.round(prom * 0.9)}">10% menos<small>${fm(prom * 0.9)}</small></button>
        <button type="button" data-py="${justo}">Llegar justo<small>${fm(justo)}</small></button>
      </div>
      <p class="nota">Estimación con tu gasto promedio y las cuotas que cargaste. No incluye cobros extra.</p>
      <div class="dd-acc"><button type="button" class="dd-primario" data-rt="cerrar">Listo</button></div>`);

    const rango = $('pyRango');
    const pintar = g => {
      g = Math.max(0, Number(g) || 0);
      const vals = serieCiclo(py, g);
      const fin = vals[vals.length - 1];
      const dif = Math.round(g - py.promedio);
      const ok = fin >= 0;
      $('pyVal').textContent = fm(g);
      $('pyRes').innerHTML = `<small>${ok ? 'LLEGÁS AL COBRO CON' : 'TE FALTARÍAN'}</small>
        <strong class="${ok ? 'ok' : 'mal'}">${fm(Math.abs(fin))}</strong>
        <span>${dd === 1 ? 'Cobrás mañana' : 'Faltan ' + dd + ' días'}${dif !== 0 ? ' · ' + (dif < 0 ? fm(-dif) + ' menos' : fm(dif) + ' más') + ' por día que tu ritmo' : ''}</span>`;
      $('pyGraf').innerHTML = svgSerie(vals, 320, 120, true);
      const mn = Math.min(...vals);
      $('pyMin').textContent = mn < 0 ? 'Mínimo ' + fm(mn) : '';
      rango.value = Math.min(Number(rango.max), g);
      document.querySelectorAll('.py-chips button').forEach(b => b.classList.toggle('on', Math.abs(Number(b.dataset.py) - g) < paso / 2));
    };
    rango.addEventListener('input', () => pintar(rango.value));
    document.querySelectorAll('.py-chips button').forEach(b => b.addEventListener('click', () => pintar(b.dataset.py)));
    pintar(Math.min(tope, prom));
  }

  // ---- Calendario del ciclo
  let diaElegido = null;
  function paginaCalendario() {
    const cz = ciclo();
    const lista = gastos(cz.ini, cz.fin);
    const mapa = porDia(lista);
    const total = lista.reduce((s, m) => s + (Number(m.importe) || 0), 0);
    const h = hoy();
    const transc = Math.max(1, Math.min(cz.total, diasEntre(cz.ini, h) + 1));
    const venc = {};
    cuotasPendientes().forEach(c => { venc[c.vencimiento] = (venc[c.vencimiento] || 0) + 1; });
    const calma = new Set(calmas());
    const relleno = diaSemana(cz.ini);
    let celdas = '<span></span>'.repeat(relleno);
    for (let i = 0; i < cz.total + 1; i++) {
      const f = sum(cz.ini, i);
      const esCobro = f === cz.fin;
      const v = mapa[f] || 0;
      const clases = ['rt-cel'];
      if (f === h) clases.push('hoy');
      if (f > h) clases.push('fut');
      if (v) clases.push('con');
      if (calma.has(f) && !v) clases.push('calma');
      if (f === diaElegido) clases.push('sel');
      if (esCobro) clases.push('cobro');
      celdas += `<button type="button" class="${clases.join(' ')}" data-rt="dia:${f}"><b>${Number(f.slice(8, 10))}</b><small>${esCobro ? '💰' : v ? compacto(v) : calma.has(f) ? '🌿' : ''}</small>${venc[f] ? '<u></u>' : ''}</button>`;
    }
    let detalle = '';
    if (diaElegido) {
      const del = datos.movimientos.filter(m => m.fechaISO === diaElegido && m.tipo === 'gasto');
      detalle = `<div class="rt-dia-det"><h4>${corta(diaElegido)}${diaElegido === h ? ' · hoy' : ''}</h4>` +
        (del.length ? del.map(m => `<div class="rt-mov"><span>${esc(m.nombre)}<small>${esc(m.categoria || 'Sin categoría')}</small></span><b>${fm(m.importe)}</b></div>`).join('') : '<p class="rt-vacio">Sin gastos este día.</p>') + '</div>';
    }
    pagina('Calendario', `
      <p class="rt-explica">Cada casillero es un día entre un cobro y el siguiente. Si gastaste, se pinta de verde y ves cuánto. Tocá un día para ver en qué gastaste.</p>
      <div class="rt-cal-top"><span>${corta(cz.ini)} → ${corta(sum(cz.fin, -1))}</span>
        <div class="rt-cal-tot"><div><small>GASTASTE</small><b>${fm(total)}</b></div><div><small>POR DÍA</small><b>${lista.length ? fm(total / transc) : '—'}</b></div></div></div>
      <div class="rt-cal-sem">${DIA_LETRA.map(l => `<span>${l}</span>`).join('')}</div>
      <div class="rt-cal-grid">${celdas}</div>
      <p class="rt-ref"><u></u> vence una cuota · 🌿 día en calma · 💰 cobro</p>
      ${detalle}
      <button type="button" class="rt-btn sec" data-rt="compartir">Compartir resumen</button>`);
  }

  function textoResumen() {
    const cz = ciclo();
    const lista = gastos(cz.ini, cz.fin);
    const total = lista.reduce((s, m) => s + (Number(m.importe) || 0), 0);
    const cats = {};
    lista.forEach(m => { const k = m.categoria || 'Sin categoría'; cats[k] = (cats[k] || 0) + (Number(m.importe) || 0); });
    const top = Object.entries(cats).sort((a, b) => b[1] - a[1]).slice(0, 6);
    return `WalletRoutine · Ciclo ${corta(cz.ini)} → ${corta(sum(cz.fin, -1))}\nGastaste ${fm(total)} en ${lista.length} gastos.\n` +
      (top.length ? top.map(([k, v]) => `• ${k}: ${fm(v)}`).join('\n') + '\n' : '') +
      `Te queda ${fm(datos.disponible)} y cobrás el ${corta(cz.fin)}.`;
  }

  async function compartir() {
    const texto = textoResumen();
    try {
      if (navigator.share) { await navigator.share({ title: 'Resumen del ciclo', text: texto }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(texto); alert('Resumen copiado. Pegalo donde quieras.'); }
    catch (e) { alert(texto); }
  }

  // ---- Tus meses
  function claveMesAtras(n) {
    const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - n);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }
  function paginaMeses() {
    const filas = [];
    let max = 1;
    for (let i = 0; i < 12; i++) {
      const k = claveMesAtras(i);
      const r = calcularResumenMes(k);
      if (!r.ingresos && !r.gastos && i > 0) continue;
      max = Math.max(max, r.ingresos, r.gastos);
      filas.push({ k, r });
    }
    const html = filas.length ? filas.map(({ k, r }) => {
      const [a, m] = k.split('-').map(Number);
      const bal = r.ingresos - r.gastos;
      const ahorro = r.ingresos > 0 ? Math.round(bal / r.ingresos * 100) : null;
      return `<article class="rt-mes"><div class="rt-mes-cab"><b>${MES_LARGO[m - 1]} ${a}</b><span class="${bal >= 0 ? 'ok' : 'mal'}">${bal >= 0 ? '+' : '-'}${fm(Math.abs(bal))}</span></div>
        <div class="rt-mes-fila"><small>Ingresos</small><span class="rt-barra ing"><i style="width:${Math.max(2, r.ingresos / max * 100)}%"></i></span><b>${fm(r.ingresos)}</b></div>
        <div class="rt-mes-fila"><small>Gastos</small><span class="rt-barra gas"><i style="width:${Math.max(2, r.gastos / max * 100)}%"></i></span><b>${fm(r.gastos)}</b></div>
        ${ahorro !== null ? `<small class="rt-mes-nota">${ahorro >= 0 ? `Te quedó el ${ahorro}% de lo que ingresó` : 'Gastaste más de lo que ingresó'}</small>` : ''}</article>`;
    }).join('') : '<p class="rt-vacio">Cuando cargues movimientos, acá vas a ver cómo te fue mes a mes.</p>';
    pagina('Tus meses', '<p class="rt-explica">Acá comparás, mes por mes, cuánto te ingresó y cuánto gastaste. Si la barra de gastos es más corta que la de ingresos, te sobró plata.</p>' + html);
  }

  // ---- Jardín y logros
  const LOGROS = [
    { id: 'g1', ico: '🧾', n: 'Primer gasto', d: 'Cargaste tu primer gasto', ok: s => s.gastos >= 1 },
    { id: 'g2', ico: '📒', n: '10 gastos', d: 'Ya llevás 10 gastos anotados', ok: s => s.gastos >= 10 },
    { id: 'g3', ico: '📚', n: '50 gastos', d: 'Un hábito de verdad: 50 gastos', ok: s => s.gastos >= 50 },
    { id: 'r1', ico: '🌱', n: 'Racha de 3 días', d: '3 días seguidos registrando', ok: s => s.mejor >= 3 },
    { id: 'r2', ico: '🌿', n: 'Racha de 7 días', d: 'Una semana entera', ok: s => s.mejor >= 7 },
    { id: 'r3', ico: '🌳', n: 'Racha de 14 días', d: 'Dos semanas sin faltar', ok: s => s.mejor >= 14 },
    { id: 'r4', ico: '🌸', n: 'Racha de 30 días', d: 'Un mes completo', ok: s => s.mejor >= 30 },
    { id: 'c1', ico: '☺️', n: 'Día en calma', d: 'Marcaste un día sin gastos', ok: s => s.calmas >= 1 },
    { id: 'c2', ico: '🧘', n: '5 días en calma', d: 'Cinco días sin gastar', ok: s => s.calmas >= 5 },
    { id: 'm1', ico: '🎯', n: 'Primera meta', d: 'Creaste una meta de ahorro', ok: s => s.metas >= 1 },
    { id: 'm2', ico: '🏔️', n: 'Meta cumplida', d: 'Llegaste a la cima de una meta', ok: s => s.metasOk >= 1 },
    { id: 'd1', ico: '✅', n: 'Cuota pagada', d: 'Pagaste una cuota', ok: s => s.cuotas >= 1 },
    { id: 'v1', ico: '💚', n: 'Mes en verde', d: 'Un mes en que gastaste menos de lo que ingresó', ok: s => s.verde }
  ];

  function statsLogros() {
    const g = datos.movimientos.filter(m => m.tipo === 'gasto').length;
    const metas = datos.metas || [];
    let verde = false;
    for (let i = 0; i < 12 && !verde; i++) { const r = calcularResumenMes(claveMesAtras(i)); if (r.ingresos > 0 && r.gastos > 0 && r.gastos < r.ingresos) verde = true; }
    return {
      gastos: g, mejor: mejorRacha(), calmas: calmas().length, metas: metas.length,
      metasOk: metas.filter(m => Number(m.objetivo) > 0 && Number(m.ahorrado) >= Number(m.objetivo)).length,
      cuotas: (datos.deudas || []).reduce((s, d) => s + (d.cuotas || []).filter(c => c.pagada).length, 0),
      verde
    };
  }
  function logrosHechos() { try { const s = statsLogros(); return LOGROS.filter(l => l.ok(s)).length; } catch (e) { return 0; } }

  // ---- Tu rutina
  function leccionHoy() {
    try {
      const x = JSON.parse(localStorage.getItem('mftAprender_v1') || '{}');
      return Object.values(x.completadas || {}).indexOf(hoy()) >= 0;
    } catch (e) { return false; }
  }

  function vistos() {
    if (!datos.rutinaVista || typeof datos.rutinaVista !== 'object') datos.rutinaVista = {};
    return datos.rutinaVista;
  }

  function marcarVisto(k) {
    const h = hoy();
    const v = vistos();
    if (v[h] && v[h][k]) return;
    Object.keys(v).forEach(f => { if (f < sum(h, -30)) delete v[f]; });
    v[h] = v[h] || {};
    v[h][k] = 1;
    guardar();
  }

  function habitos() {
    const h = hoy();
    const gasto = datos.movimientos.some(m => m.tipo === 'gasto' && m.fechaISO === h) || calmas().includes(h);
    const saldo = datos.saldoConfirmado === h;
    const hayVenc = cuotasPendientes().some(c => c.vencimiento <= sum(h, 14));
    const venc = !hayVenc || !!(vistos()[h] && vistos()[h].venc);
    const lec = leccionHoy();
    return [
      { id: 'gasto', ok: gasto, ico: '🧾', t: 'Anotá tus gastos de hoy', s: gasto ? '¡Hecho!' : 'Cargá un gasto o marcá que no gastaste' },
      { id: 'saldo', ok: saldo, ico: '💵', t: 'Confirmá tu saldo', s: saldo ? '¡Hecho!' : 'Revisá que lo que ves coincida con tu cuenta' },
      { id: 'venc', ok: venc, ico: '🗓️', t: 'Mirá tus vencimientos', s: !hayVenc ? 'No tenés cuotas en los próximos 14 días' : venc ? '¡Hecho!' : 'Tenés cuotas por vencer pronto' },
      { id: 'leccion', ok: lec, ico: '🎓', t: 'Hacé una lección', s: lec ? '¡Hecho!' : 'Una lección corta de los cursos' }
    ];
  }

  function rutinaDias() {
    if (!Array.isArray(datos.rutinaDias)) datos.rutinaDias = [];
    return datos.rutinaDias;
  }

  const NIVELES = [
    { desde: 0, nombre: 'Aprendiz' },
    { desde: 7, nombre: 'Constante' },
    { desde: 15, nombre: 'Disciplinado' },
    { desde: 30, nombre: 'Estratega' },
    { desde: 60, nombre: 'Maestro de la plata' },
    { desde: 100, nombre: 'Salvador' }
  ];
  function nivel(n) {
    let i = 0;
    NIVELES.forEach((x, k) => { if (n >= x.desde) i = k; });
    return { actual: NIVELES[i], siguiente: NIVELES[i + 1] || null };
  }

  function pilaSVG(n) {
    const visibles = Math.min(n, 14);
    if (!visibles) {
      return '<svg viewBox="0 0 160 150" class="rt-pila" aria-hidden="true"><ellipse cx="80" cy="120" rx="46" ry="14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-dasharray="6 6" opacity=".5"/></svg>';
    }
    let monedas = '';
    for (let i = 0; i < visibles; i++) {
      const y = 126 - i * 7.5;
      monedas += `<rect x="34" y="${y}" width="92" height="9" rx="4" fill="#c58a12"/><ellipse cx="80" cy="${y}" rx="46" ry="13" fill="#f4c13d" stroke="#b9780c" stroke-width="2"/><ellipse cx="80" cy="${y}" rx="32" ry="8" fill="none" stroke="#d9a21f" stroke-width="2"/>`;
    }
    return `<svg viewBox="0 0 160 150" class="rt-pila" aria-hidden="true">${monedas}</svg>`;
  }

  // Si hoy completaste los 4 hábitos, la moneda de hoy se guarda una sola vez
  function sellarRutina() {
    const hs = habitos();
    if (!hs.every(x => x.ok)) return;
    const d = rutinaDias();
    const h = hoy();
    if (d.indexOf(h) >= 0) return;
    d.push(h);
    guardar();
    felicitar('rutina:' + h, '¡Rutina completa! Sumaste una moneda a tu pila 🪙 Ya tenés ' + d.length + '.');
  }

  // ---- Desafíos de la semana
  function lunesSemana() { const h = hoy(); return sum(h, -diaSemana(h)); }

  function desafios() {
    const lun = lunesSemana();
    const h = hoy();
    let ds = datos.desafiosSemana;
    if (!ds || ds.lunes !== lun) {
      const limite = Math.max(0, calcularLimite());
      const cupo = limite >= 2000 ? Math.floor(limite / 1000) * 1000 : Math.floor(limite);
      ds = datos.desafiosSemana = { lunes: lun, cupo };
      guardar();
    }
    const mapa = porDia(gastos(lun, sum(h, 1)));
    const pasados = [];
    for (let i = 0; i < 7; i++) { const f = sum(lun, i); if (f < h) pasados.push(f); }
    const act = diasActivos();
    const lista = [];
    if (ds.cupo > 0) {
      lista.push({ id: 'cupo', ico: '🎯', t: `Gastá menos de ${fm(ds.cupo)} por día`, s: 'Meta: 5 días dentro de ese tope', meta: 5, val: pasados.filter(f => (mapa[f] || 0) <= ds.cupo).length });
    }
    let reg = 0;
    for (let i = 0; i <= diaSemana(h); i++) if (act.has(sum(lun, i))) reg++;
    lista.push({ id: 'registro', ico: '🧾', t: 'Anotá tus gastos 5 días', s: 'Cargá un gasto o marcá "Hoy no gasté nada"', meta: 5, val: reg });
    const sinGasto = pasados.filter(f => !mapa[f]).length + ((calmas().includes(h) && !mapa[h]) ? 1 : 0);
    lista.push({ id: 'calma', ico: '☺️', t: 'Tené 2 días sin gastar', s: 'Un día sin gastos cuenta', meta: 2, val: sinGasto });
    return lista;
  }

  function revisarDesafios() {
    const lun = lunesSemana();
    if (!datos.desafiosOk || typeof datos.desafiosOk !== 'object') datos.desafiosOk = {};
    const hechos = datos.desafiosOk[lun] || [];
    let nuevo = false;
    desafios().forEach(d => {
      if (d.val >= d.meta && hechos.indexOf(d.id) < 0) {
        hechos.push(d.id); nuevo = true;
        felicitar('desafio:' + lun + ':' + d.id, '¡Desafío cumplido! 🏅 ' + d.t + '.');
      }
    });
    if (nuevo) { datos.desafiosOk[lun] = hechos; guardar(); }
  }

  function desafiosCumplidos() {
    return Object.values(datos.desafiosOk || {}).reduce((s, a) => s + a.length, 0);
  }

  // ---- Salvador te felicita
  let colaToast = [];
  function felicitar(clave, texto) {
    if (!Array.isArray(datos.felicitadas)) datos.felicitadas = [];
    if (datos.felicitadas.indexOf(clave) >= 0) return;
    datos.felicitadas.push(clave);
    if (datos.felicitadas.length > 300) datos.felicitadas = datos.felicitadas.slice(-200);
    if (!Array.isArray(datos.mensajesSalvador)) datos.mensajesSalvador = [];
    datos.mensajesSalvador.unshift({ f: hoy(), t: texto });
    datos.mensajesSalvador = datos.mensajesSalvador.slice(0, 20);
    colaToast.push(texto);
    mostrarToast();
    try { if (window.mftAvisos && window.mftAvisos.felicitar) window.mftAvisos.felicitar(texto); } catch (e) { /* nada */ }
  }

  let toastActivo = false;
  function mostrarToast() {
    if (toastActivo || !colaToast.length) return;
    toastActivo = true;
    const t = document.createElement('button');
    t.type = 'button';
    t.className = 'rt-toast';
    t.innerHTML = `<b>✦ Salvador</b><span>${esc(colaToast.shift())}</span>`;
    document.body.appendChild(t);
    requestAnimationFrame(() => t.classList.add('ver'));
    const quitar = () => { t.classList.remove('ver'); setTimeout(() => { t.remove(); toastActivo = false; mostrarToast(); }, 300); };
    t.addEventListener('click', quitar);
    setTimeout(quitar, 6500);
  }

  // Cuotas pagadas, aportes a metas y semana mejor que la anterior
  function revisarFelicitaciones() {
    const pagadas = (datos.deudas || []).reduce((s, d) => s + (d.cuotas || []).filter(c => c.pagada).length, 0);
    if (typeof datos.cuotasVistas !== 'number') datos.cuotasVistas = pagadas;
    else if (pagadas > datos.cuotasVistas) {
      datos.cuotasVistas = pagadas;
      const liquidada = (datos.deudas || []).some(d => (d.cuotas || []).length && (d.cuotas || []).every(c => c.pagada));
      felicitar('cuota:' + pagadas, liquidada ? '¡Pagaste una cuota! Si era la última, ¡terminaste de pagarla! Seguí así 💪' : '¡Pagaste una cuota! Un compromiso menos 💪');
    } else if (pagadas < datos.cuotasVistas) datos.cuotasVistas = pagadas;

    const ahorrado = (datos.metas || []).reduce((s, m) => s + (Number(m.ahorrado) || 0), 0);
    if (typeof datos.ahorroVisto !== 'number') datos.ahorroVisto = ahorrado;
    else if (ahorrado > datos.ahorroVisto) {
      const dif = ahorrado - datos.ahorroVisto;
      datos.ahorroVisto = ahorrado;
      felicitar('ahorro:' + Math.round(ahorrado), 'Sumaste ' + fm(dif) + ' a tus metas. ¡Así se llega! 🎯');
    } else if (ahorrado < datos.ahorroVisto) datos.ahorroVisto = ahorrado;

    const lun = lunesSemana();
    const w1 = gastos(sum(lun, -7), lun).reduce((s, m) => s + (Number(m.importe) || 0), 0);
    const w2 = gastos(sum(lun, -14), sum(lun, -7)).reduce((s, m) => s + (Number(m.importe) || 0), 0);
    if (w2 > 0 && w1 > 0 && w1 < w2 * 0.9) {
      felicitar('semana:' + lun, 'La semana pasada gastaste ' + Math.round((1 - w1 / w2) * 100) + '% menos que la anterior. ¡Muy bien! 👏');
    }
  }

  function revisarTodo() {
    try { sellarRutina(); revisarDesafios(); revisarFelicitaciones(); } catch (e) { if (window.console) console.error('rutina', e); }
  }

  function paginaRutina() {
    const hs = habitos();
    const hechos = hs.filter(x => x.ok).length;
    const total = rutinaDias().length;
    const { actual, siguiente } = nivel(total);
    const pct = siguiente ? Math.min(100, (total - actual.desde) / (siguiente.desde - actual.desde) * 100) : 100;
    const R = 34, C = 2 * Math.PI * R;
    const anillo = `<svg viewBox="0 0 80 80" class="rt-anillo"><circle cx="40" cy="40" r="${R}" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="8"/><circle cx="40" cy="40" r="${R}" fill="none" stroke="#22c55e" stroke-width="8" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - hechos / 4)}" transform="rotate(-90 40 40)"/><text x="40" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">${hechos}/4</text></svg>`;
    const filas = hs.map(x => `
      <button type="button" class="rt-hab ${x.ok ? 'ok' : ''}" data-rt="hab:${x.id}">
        <i>${x.ok ? '✓' : x.ico}</i><span><b>${x.t}</b><small>${x.s}</small></span><em>${x.ok ? '' : '›'}</em></button>`).join('');
    const ds = desafios();
    const cards = ds.map(d => {
      const ok = d.val >= d.meta;
      return `<div class="rt-des ${ok ? 'ok' : ''}"><i>${ok ? '🏅' : d.ico}</i><span><b>${d.t}</b><small>${d.s}</small>
        <span class="rt-barra"><i style="width:${Math.min(100, d.val / d.meta * 100)}%"></i></span></span><em>${Math.min(d.val, d.meta)}/${d.meta}</em></div>`;
    }).join('');
    const msgs = (datos.mensajesSalvador || []).slice(0, 5).map(m => `<div class="rt-msj"><b>✦</b><span>${esc(m.t)}<small>${corta(m.f)}</small></span></div>`).join('');
    const s = statsLogros();
    const medallas = LOGROS.map(l => { const ok = l.ok(s); return `<div class="rt-logro ${ok ? 'ok' : ''}"><i>${ok ? l.ico : '🔒'}</i><b>${l.n}</b><small>${l.d}</small></div>`; }).join('');
    pagina('Tu rutina', `
      <p class="rt-explica">Tu rutina son 4 pasos cortos para tener tu plata bajo control. Cada día que los completás, <b>sumás una moneda a tu pila</b> y subís de nivel. Los desafíos de la semana se miden solos con tus gastos.</p>
      <section class="rt-rutina-top">${anillo}<div><small>HOY</small><b>${hechos === 4 ? '¡Rutina completa!' : `${4 - hechos} ${4 - hechos === 1 ? 'paso' : 'pasos'} para completarla`}</b></div></section>
      <div class="rt-habs">${filas}</div>
      <section class="rt-pila-card">${pilaSVG(total)}
        <div><small>TU PILA DE MONEDAS</small><b>${total} ${total === 1 ? 'moneda' : 'monedas'}</b><span class="rt-nivel">Nivel: ${actual.nombre}</span>
        ${siguiente ? `<span class="rt-barra"><i style="width:${pct}%"></i></span><small>${siguiente.desde - total} ${siguiente.desde - total === 1 ? 'día' : 'días'} más para ser ${siguiente.nombre}</small>` : '<small>¡Llegaste al nivel más alto!</small>'}</div></section>
      <h3 class="rt-sec">Desafíos de la semana</h3>
      <div class="rt-des-lista">${cards}</div>
      <small class="rt-ref2">Desafíos cumplidos en total: ${desafiosCumplidos()}. Se renuevan cada lunes.</small>
      ${msgs ? `<h3 class="rt-sec">Salvador te felicita</h3><div class="rt-msjs">${msgs}</div>` : ''}
      <h3 class="rt-sec">Medallas · ${LOGROS.filter(l => l.ok(s)).length} de ${LOGROS.length}</h3>
      <div class="rt-logros">${medallas}</div>`);
  }

  // ------------------------------------------------------------------
  // Acciones
  // ------------------------------------------------------------------

  function accionHabito(id) {
    if (id === 'gasto') {
      const h = hoy();
      if (calmas().includes(h) || datos.movimientos.some(m => m.tipo === 'gasto' && m.fechaISO === h)) return;
      cerrarPagina();
      const b = $('abrirRegistro');
      if (b) b.click();
    } else if (id === 'saldo') { hojaSaldo(); }
    else if (id === 'venc') { cerrarPagina(); mostrarPantalla('deudas'); }
    else if (id === 'leccion') {
      cerrarPagina(); consultarAsistente();
      const t = document.querySelector('#mft-ai-overlay .mft-tab-btn[data-tab="aprender"]');
      if (t) t.click();
    }
  }

  function marcarCalma() {
    const h = hoy();
    if (datos.movimientos.some(m => m.tipo === 'gasto' && m.fechaISO === h)) return;
    const c = calmas();
    if (!c.includes(h)) c.push(h);
    guardar();
  }

  document.addEventListener('click', ev => {
    const b = ev.target.closest('[data-rt]');
    if (!b) return;
    const a = b.dataset.rt;
    ev.preventDefault();
    if (a === 'calma') marcarCalma();
    else if (a === 'ciclo') hojaCiclo();
    else if (a === 'ciclo-guardar') guardarCiclo();
    else if (a === 'saldo') hojaSaldo();
    else if (a === 'saldo-ok') { datos.saldoConfirmado = hoy(); guardar(); cerrarHoja(); }
    else if (a === 'saldo-guardar') guardarSaldo();
    else if (a === 'proy') hojaProyeccion();
    else if (a === 'libre') hojaLibre();
    else if (a === 'ir-deudas') { cerrarHoja(); mostrarPantalla('deudas'); }
    else if (a === 'ayuda') hojaAyuda();
    else if (a.indexOf('htab:') === 0) {
      heroTab = a.slice(5);
      const h = b.closest('.rt-hero');
      if (h) {
        h.querySelectorAll('.rt-seg-hero button').forEach(x => x.classList.toggle('on', x.getAttribute('data-rt') === a));
        h.querySelectorAll('.rt-pan').forEach(pn => { pn.hidden = pn.getAttribute('data-pan') !== heroTab; });
      }
    }
    else if (a === 'cerrar') cerrarHoja();
    else if (a === 'cerrar-pag') cerrarPagina();
    else if (a === 'plan') {
      consultarAsistente();
      const t = document.querySelector('#mft-ai-overlay .mft-tab-btn[data-tab="plan"]');
      if (t) t.click();
    }
    else if (a === 'cal') { diaElegido = null; paginaCalendario(); }
    else if (a.startsWith('dia:')) { diaElegido = a.slice(4); const y = $('rtPagCuerpo').scrollTop; paginaCalendario(); $('rtPagCuerpo').scrollTop = y; }
    else if (a === 'meses') paginaMeses();
    else if (a === 'rutina') paginaRutina();
    else if (a.startsWith('hab:')) accionHabito(a.slice(4));
    else if (a === 'compartir') compartir();
    else if (a === 'meta') { cerrarPagina(); mostrarPantalla('objetivos'); }
    else if (a === 'meta-nueva') {
      mostrarPantalla('objetivos');
      if (typeof abrirMetas === 'function') abrirMetas();
      setTimeout(() => { const i = $('metaNombre'); if (i) i.focus(); }, 300);
    }
    else if (a.startsWith('tab:')) { tabSemana = a.slice(4); diaSemSel = null; diaPatSel = null; renderInicio(); }
    else if (a.startsWith("sd:")) { diaSemSel = a.slice(3); renderInicio(); }
    else if (a.startsWith('pd:')) { diaPatSel = Number(a.slice(3)); renderInicio(); }
    else if (a.startsWith('vdia:')) { diaElegido = a.slice(5); paginaCalendario(); }
  });

  // Mantener los radios del ciclo resaltados
  document.addEventListener('change', ev => {
    if (ev.target && ev.target.name === 'rtTipo') {
      document.querySelectorAll('.rt-op').forEach(o => o.classList.toggle('on', !!o.querySelector('input[type=radio]:checked')));
    }
  });

  // ------------------------------------------------------------------
  // Enganche con el resto de la app
  // ------------------------------------------------------------------

  window.mftCiclo = { siguiente, anterior, proximoDesde, ciclo, racha, proyeccion, gastos, porDia, marcarCalma: () => marcarCalma(), calmaHoy: () => calmas().includes(hoy()) };

  function iniciar() {
    const original = window.actualizar;
    if (typeof original === 'function' && !original.__rt) {
      const envuelta = function () {
        const r = original.apply(this, arguments);
        programar();
        return r;
      };
      envuelta.__rt = true;
      window.actualizar = envuelta;
    }
    const prevPantalla = window.mostrarPantalla;
    if (typeof prevPantalla === 'function' && !prevPantalla.__rt) {
      const nueva = function (nombre) {
        const r = prevPantalla.apply(this, arguments);
        if (nombre === 'deudas') { try { marcarVisto('venc'); } catch (e) { /* nada */ } }
        return r;
      };
      nueva.__rt = true;
      window.mostrarPantalla = nueva;
    }
    document.addEventListener('visibilitychange', () => { if (!document.hidden) programar(); });
    programar();
    setTimeout(programar, 600);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();


;
/* === seguridad.js === */
// ======================================================================
// WALLETROUTINE — seguridad.js
// PIN de acceso (4 dígitos) y tutorial guiado. Todo queda en el teléfono.
// ======================================================================

(function () {

  const K_HASH = 'mftPinHash';
  const K_FALLOS = 'mftPinFallos';
  const K_TUT = 'mftTutorialVisto';
  const $ = id => document.getElementById(id);
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } };
  const del = k => { try { localStorage.removeItem(k); } catch (e) { /* nada */ } };

  async function hash(pin) {
    const txt = 'wr:' + pin;
    try {
      if (window.crypto && crypto.subtle) {
        const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt));
        return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
      }
    } catch (e) { /* cae al hash simple */ }
    let h = 5381;
    for (let i = 0; i < txt.length; i++) h = ((h << 5) + h + txt.charCodeAt(i)) >>> 0;
    return 'x' + h.toString(16);
  }

  const hayPin = () => !!get(K_HASH);

  // ---- Teclado numérico (devuelve una promesa con el PIN o null si se cancela)
  function pedirPin(titulo, sub, opciones) {
    opciones = opciones || {};
    return new Promise(resolve => {
      const f = document.createElement('div');
      f.className = 'pin-fondo';
      f.innerHTML = `
        <div class="pin-caja">
          ${opciones.cancelable ? '<button type="button" class="pin-x" data-k="x" aria-label="Cancelar">✕</button>' : ''}
          <div class="pin-logo">🪙</div>
          <h2>${titulo}</h2>
          <p class="pin-sub">${sub || ''}</p>
          <div class="pin-puntos"><i></i><i></i><i></i><i></i></div>
          <p class="pin-error" role="alert"></p>
          <div class="pin-teclado">
            ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button type="button" data-k="${n}">${n}</button>`).join('')}
            <span></span><button type="button" data-k="0">0</button><button type="button" data-k="b" aria-label="Borrar">⌫</button>
          </div>
          ${opciones.extra || ''}
        </div>`;
      document.body.appendChild(f);
      let pin = '';
      const pintar = () => f.querySelectorAll('.pin-puntos i').forEach((p, i) => p.classList.toggle('on', i < pin.length));
      const cerrar = v => { f.remove(); resolve(v); };
      f.__error = msg => {
        const e = f.querySelector('.pin-error'); e.textContent = msg || '';
        f.querySelector('.pin-puntos').classList.add('mal');
        setTimeout(() => f.querySelector('.pin-puntos').classList.remove('mal'), 400);
        pin = ''; pintar();
      };
      f.addEventListener('click', ev => {
        const b = ev.target.closest('[data-k]');
        if (!b) return;
        const k = b.dataset.k;
        if (k === 'x') return cerrar(null);
        if (k === 'b') { pin = pin.slice(0, -1); pintar(); return; }
        if (pin.length >= 4) return;
        pin += k; pintar();
        if (pin.length === 4) {
          setTimeout(() => {
            const r = opciones.validar ? opciones.validar(pin, f) : true;
            Promise.resolve(r).then(ok => { if (ok) cerrar(pin); });
          }, 120);
        }
      });
      f.__cerrar = cerrar;
    });
  }

  // ---- Bloqueo al abrir la app
  let bloqueando = false;
  async function bloquear() {
    if (!hayPin() || bloqueando) return;
    bloqueando = true;
    let intentos = Number(get(K_FALLOS)) || 0;
    const ayuda = '<button type="button" class="pin-olvide" data-k="olvide">Olvidé mi PIN</button>';
    await pedirPin('Ingresá tu PIN', 'Para ver tus finanzas', {
      extra: intentos >= 3 ? ayuda : '',
      validar: async (pin, f) => {
        const ok = (await hash(pin)) === get(K_HASH);
        if (ok) { del(K_FALLOS); return true; }
        intentos++; set(K_FALLOS, String(intentos));
        f.__error(intentos >= 3 ? 'PIN incorrecto. Si no te acordás, tocá "Olvidé mi PIN".' : 'PIN incorrecto');
        if (intentos >= 3 && !f.querySelector('.pin-olvide')) {
          f.querySelector('.pin-caja').insertAdjacentHTML('beforeend', ayuda);
        }
        return false;
      }
    }).then(() => { bloqueando = false; });
  }

  document.addEventListener('click', ev => {
    const b = ev.target.closest('.pin-olvide');
    if (!b) return;
    alert('Por seguridad, el PIN no se puede recuperar.\n\nLa única forma de entrar sin él es borrar los datos de la app (Ajustes del teléfono → Aplicaciones → WalletRoutine → Almacenamiento → Borrar datos). Eso borra tus movimientos, salvo que tengas un backup exportado desde ☰ → Mis datos y backup.');
  });

  // ---- Configurar
  async function configurar() {
    if (!hayPin()) {
      const a = await pedirPin('Creá tu PIN', 'Elegí 4 números que recuerdes', { cancelable: true });
      if (!a) return;
      const b = await pedirPin('Repetí tu PIN', 'Para confirmarlo', {
        cancelable: true,
        validar: (p, f) => { if (p === a) return true; f.__error('No coincide, probá de nuevo'); return false; }
      });
      if (!b) return;
      set(K_HASH, await hash(a)); del(K_FALLOS);
      alert('Listo: desde ahora la app te pide el PIN al abrirla.');
      return;
    }
    const actual = await pedirPin('Ingresá tu PIN actual', '', {
      cancelable: true,
      validar: async (p, f) => { if ((await hash(p)) === get(K_HASH)) return true; f.__error('PIN incorrecto'); return false; }
    });
    if (!actual) return;
    if (confirm('¿Querés QUITAR el PIN?\n\nAceptar = quitarlo\nCancelar = cambiarlo por otro')) {
      del(K_HASH); del(K_FALLOS);
      alert('PIN quitado.');
      return;
    }
    const a = await pedirPin('Nuevo PIN', 'Elegí 4 números', { cancelable: true });
    if (!a) return;
    const b = await pedirPin('Repetí el nuevo PIN', '', {
      cancelable: true,
      validar: (p, f) => { if (p === a) return true; f.__error('No coincide, probá de nuevo'); return false; }
    });
    if (!b) return;
    set(K_HASH, await hash(a));
    alert('PIN cambiado.');
  }

  // Volver a pedir el PIN si la app estuvo un rato en segundo plano
  let oculta = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) oculta = Date.now();
    else if (oculta && Date.now() - oculta > 60000) { oculta = 0; bloquear(); }
  });

  window.mftPin = { configurar, hayPin, bloquear };

  // ------------------------------------------------------------------
  // Tutorial
  // ------------------------------------------------------------------
  const PASOS = [
    { ico: '💵', t: 'Tu saldo', d: 'Arriba ves tu dinero disponible. Con el ojo lo podés ocultar si estás en un lugar público.' },
    { ico: '🍃', t: 'Hoy podés gastar', d: 'Es lo que podés gastar hoy sin quedarte corto antes de cobrar. Se calcula con tu saldo, tus cuotas y los días que faltan.' },
    { ico: '📅', t: 'De cobro a cobro', d: 'Tocá "Cobrás en N días" para decir cuándo cobrás: un día hábil, un día fijo o cada tantos días. La proyección te avisa si vas a llegar.' },
    { ico: '🧾', t: 'Anotá tus gastos', d: 'Con "Registrar" cargás un gasto o un ingreso. También podés sacar una foto del comprobante, compartirlo desde Mercado Pago o Lemon, o hablarle a Salvador.' },
    { ico: '🪙', t: 'Tu rutina', d: 'Cuatro pasos cortos por día. Si los completás sumás una moneda a tu pila, y cada semana tenés desafíos nuevos.' },
    { ico: '✦', t: 'Salvador', d: 'Es el botón del medio abajo. Te responde preguntas, te arma un plan y tiene cursos cortos para aprender sobre plata.' },
    { ico: '📊', t: 'Mirá cómo te va', d: 'En Estadísticas ves a dónde se va tu plata y tu semana. En Objetivos están tus metas y presupuestos, y en Deudas tus cuotas.' }
  ];
  let paso = 0;

  function abrirTutorial() {
    paso = 0;
    let f = $('tutFondo');
    if (!f) {
      f = document.createElement('div');
      f.className = 'sheet-fondo';
      f.id = 'tutFondo';
      f.innerHTML = '<div class="sheet detalle-hoja tut-hoja" role="dialog" aria-modal="true" id="tutHoja"></div>';
      document.body.appendChild(f);
      f.addEventListener('click', ev => {
        if (ev.target === f) return cerrarTutorial();
        const b = ev.target.closest('[data-tut]');
        if (!b) return;
        if (b.dataset.tut === 'sig') { if (paso < PASOS.length - 1) { paso++; pintarTut(); } else cerrarTutorial(); }
        else if (b.dataset.tut === 'ant') { if (paso > 0) { paso--; pintarTut(); } }
        else cerrarTutorial();
      });
    }
    pintarTut();
    f.classList.add('abierto');
  }

  function pintarTut() {
    const p = PASOS[paso];
    const ultimo = paso === PASOS.length - 1;
    $('tutHoja').innerHTML = `
      <div class="sheet-barra"></div>
      <div class="tut-cab"><span>${paso + 1} / ${PASOS.length}</span><button type="button" data-tut="saltar">Saltar</button></div>
      <div class="tut-ico">${p.ico}</div>
      <h3>${p.t}</h3>
      <p>${p.d}</p>
      <div class="tut-puntos">${PASOS.map((_, i) => `<i class="${i === paso ? 'on' : ''}"></i>`).join('')}</div>
      <div class="tut-acc">
        <button type="button" class="dd-sec" data-tut="ant" ${paso === 0 ? 'disabled' : ''}>Anterior</button>
        <button type="button" class="dd-primario" data-tut="sig">${ultimo ? 'Finalizar' : 'Siguiente'}</button>
      </div>`;
  }

  function cerrarTutorial() {
    const f = $('tutFondo');
    if (f) f.classList.remove('abierto');
    set(K_TUT, '1');
    const c = document.querySelector('.tut-chip');
    if (c) c.remove();
  }

  function chipInicio() {
    if (get(K_TUT) === '1') return;
    const pantalla = $('pantallaInicio');
    if (!pantalla || pantalla.querySelector('.tut-chip')) return;
    const ancla = document.getElementById('rtHero') || pantalla.querySelector('.ini-saludo');
    if (!ancla) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'tut-chip';
    b.innerHTML = '💡 ¿Te muestro cómo funciona? · 1 min';
    b.addEventListener('click', abrirTutorial);
    ancla.after(b);
  }

  window.mftTutorial = { abrir: abrirTutorial };

  function iniciar() {
    bloquear();
    setTimeout(chipInicio, 700);
    setTimeout(chipInicio, 2500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();


;
/* === diseno.js === */
// ======================================================================
// WALLETROUTINE — diseno.js
// Botón + (Registrar), pantalla Gastos, Salvador en la cabecera y
// "Últimos movimientos" en Inicio. Los estilos están en bonito.css.
// ======================================================================

(function () {

  const $ = id => document.getElementById(id);
  const fm = v => formato(Math.round(Number(v) || 0));
  const esc = t => escapar(String(t == null ? '' : t));
  const DESTELLOS =
    '<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M10 4.5Q10.9 12 18.5 13 10.9 14 10 21.5 9.1 14 1.5 13 9.1 12 10 4.5Z"/><path d="M19 2.2Q19.4 5 22 5.5 19.4 6 19 8.8 18.6 6 16 5.5 18.6 5 19 2.2Z"/></svg>';
  const IC = {
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg>',
    stats: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 20v-6M12 20V6M19 20v-9"/></svg>'
  };

  // ------------------------------------------------------------------
  // Hoja "Registrar" (botón + de la barra)
  // ------------------------------------------------------------------
  function hojaRegistrar() {
    let f = $('rgFondo');
    if (!f) {
      f = document.createElement('div');
      f.className = 'sheet-fondo';
      f.id = 'rgFondo';
      f.innerHTML = '<div class="sheet rg-hoja" role="dialog" aria-modal="true" aria-label="Registrar"><div class="sheet-barra"></div><h3>¿Qué querés registrar?</h3><div class="rg-grid" id="rgGrid"></div></div>';
      document.body.appendChild(f);
      f.addEventListener('click', ev => {
        if (ev.target === f) { f.classList.remove('abierto'); return; }
        const b = ev.target.closest('[data-rg]');
        if (!b) return;
        f.classList.remove('abierto');
        const a = b.dataset.rg;
        setTimeout(() => accion(a), 0);
      });
    }
    const calma = window.mftCiclo && window.mftCiclo.calmaHoy && window.mftCiclo.calmaHoy();
    const opciones = [
      ['gasto', '🧾', 'Gasto', 'Escribilo o dictalo'],
      ['ingreso', '💵', 'Ingreso', 'Sueldo, venta, regalo'],
      ['foto', '📷', 'Foto', 'De un comprobante'],
      ['archivo', '📎', 'Comprobante', 'Imagen o PDF'],
      ['calma', '☺️', calma ? 'Día en calma ✓' : 'Hoy no gasté', 'Anotá un día sin gastos'],
      ['salvador', '✦', 'Salvador', 'Preguntale lo que quieras']
    ];
    $('rgGrid').innerHTML = opciones.map(o => `<button type="button" data-rg="${o[0]}"><i>${o[1]}</i><b>${o[2]}</b><small>${o[3]}</small></button>`).join('');
    f.classList.add('abierto');
  }

  function accion(a) {
    const click = id => { const b = $(id); if (b) b.click(); };
    if (a === 'gasto') { if ($('abrirRegistro')) click('abrirRegistro'); else registrarGasto(); }
    else if (a === 'ingreso') mostrarIngreso();
    else if (a === 'foto') { mostrarPantalla('inicio'); click('abrirCamara'); }
    else if (a === 'archivo') { mostrarPantalla('inicio'); if ($('abrirArchivos')) click('abrirArchivos'); else click('abrirCamara'); }
    else if (a === 'calma') { if (window.mftCiclo) window.mftCiclo.marcarCalma(); }
    else if (a === 'salvador') consultarAsistente();
  }
  window.mftAbrirRegistrar = hojaRegistrar;

  // ------------------------------------------------------------------
  // Pantalla Gastos
  // ------------------------------------------------------------------
  function armarGastos() {
    if ($('pantallaGastos')) return;
    const main = document.querySelector('main');
    const mov = $('movimientos');
    const cab = document.querySelector('.movement-heading');
    if (!main || !mov || !cab) return;
    const s = document.createElement('section');
    s.className = 'app-screen';
    s.id = 'pantallaGastos';
    s.dataset.screen = 'gastos';
    s.innerHTML = `
      <div class="gs-acc">
        <button type="button" data-gs="cal">${IC.cal}<span>Calendario</span></button>
        <button type="button" data-gs="stats">${IC.stats}<span>Estadísticas</span></button>
        <button type="button" data-gs="salvador">${DESTELLOS}<span>Salvador</span></button>
      </div>
      <div id="gsResumen"></div>
      <section class="section gs-lista"></section>`;
    main.appendChild(s);
    const lista = s.querySelector('.gs-lista');
    cab.querySelector('.eyebrow') && (cab.querySelector('.eyebrow').textContent = 'TODO LO QUE CARGASTE');
    const h2 = cab.querySelector('h2'); if (h2) h2.textContent = 'Movimientos';
    lista.appendChild(cab);
    const fl = document.createElement('div'); fl.id = 'gsFiltros'; fl.innerHTML = htmlFiltros('todos', 'gas');
    lista.appendChild(fl);
    lista.appendChild(mov);
  }

  function htmlResumenGastos() {
    const c = window.mftCiclo;
    if (!c) return '';
    const cz = c.ciclo();
    const lst = c.gastos(cz.ini, cz.fin);
    const total = lst.reduce((s, m) => s + (Number(m.importe) || 0), 0);
    const transc = Math.max(1, Math.min(cz.total, diasEntre(cz.ini, fechaLocal()) + 1));
    return `<div class="gs-resumen"><span class="gs-eb">DE COBRO A COBRO</span>
      <div class="gs-fila"><div><small>GASTASTE</small><b>${fm(total)}</b></div><div><small>POR DÍA</small><b>${lst.length ? fm(total / transc) : '—'}</b></div><div><small>MOVIMIENTOS</small><b>${lst.length}</b></div></div></div>`;
  }

  // ------------------------------------------------------------------
  // Inicio: últimos movimientos (resumen) y botón de Salvador
  // ------------------------------------------------------------------
  function etiqueta(iso) {
    const h = fechaLocal();
    if (iso === h) return 'Hoy';
    const d = new Date(h + 'T12:00:00'); d.setDate(d.getDate() - 1);
    if (iso === fechaLocal(d)) return 'Ayer';
    return `${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
  }

  let filtroReciente = 'todos';
  const FILTROS = [['todos', 'Todos'], ['gasto', 'Gastos'], ['ingreso', 'Ingresos']];
  function htmlFiltros(actual, clave) {
    return `<div class="gs-filtros" role="tablist">${FILTROS.map(([k, t]) =>
      `<button type="button" role="tab" class="${k === actual ? 'on' : ''}" data-filtro="${k}" data-fg="${clave}">${t}</button>`).join('')}</div>`;
  }
  function icoMov(m) {
    const I = window.mftIconos;
    const ing = m.tipo === 'ingreso';
    const cat = ing ? '__ingreso' : (m.categoria || '__otro');
    const e = I.estilo(cat);
    const nom = ing ? 'wallet' : (I.categoria ? I.categoria(m.categoria) : 'box');
    return `<i class="gs-ico" style="background:${e.bg};color:${e.fg}"><span class="emo">${emojiMovimiento(m)}</span></i>`;
  }
  function htmlReciente() {
    const todos = datos.movimientos.filter(m => m.tipo === 'gasto' || m.tipo === 'ingreso');
    const ult = todos.filter(m => filtroReciente === 'todos' || m.tipo === filtroReciente).slice(0, 4);
    const filas = ult.length ? ult.map(m => {
      const ing = m.tipo === 'ingreso';
      return `<div class="gs-mov">${icoMov(m)}<span><b>${esc(m.nombre)}</b><small>${etiqueta(m.fechaISO || '')}${m.categoria ? ' · ' + esc(m.categoria) : ''}${window.mftTieneTicket && window.mftTieneTicket(m.id) ? ' · 📎' : ''}${window.mftCuentaTxt ? window.mftCuentaTxt(m) : ''}</small></span><strong class="${ing ? 'in' : (m.ajuste ? 'out' : '')}">${ing ? '+' : '-'}${fm(m.importe)}</strong></div>`;
    }).join('') : `<p class="gs-vacio">${todos.length ? 'No hay movimientos de este tipo.' : 'Todavía no cargaste nada. Tocá el + para empezar.'}</p>`;
    return `<section class="gs-reciente"><div class="gs-tit"><h3>Últimos movimientos</h3><button type="button" data-gs="gastos">Ver todos ›</button></div>${htmlFiltros(filtroReciente, 'ini')}${filas}</section>`;
  }

  function pintar() {
    armarGastos();
    const r = $('gsResumen');
    if (r) r.innerHTML = htmlResumenGastos();
    const resto = $('rtResto');
    if (resto) {
      let c = $('gsReciente');
      if (!c) { c = document.createElement('div'); c.id = 'gsReciente'; resto.after(c); }
      c.innerHTML = htmlReciente();
    }
    const acc = document.querySelector('#pantallaInicio .ini-acc');
    if (acc && !acc.querySelector('.ini-ia')) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ini-ia';
      b.setAttribute('aria-label', 'Registrar un gasto o ingreso');
      b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';
      b.addEventListener('click', () => (window.mftElegirRegistro ? window.mftElegirRegistro() : window.mftAbrirRegistrar()));
      acc.insertBefore(b, acc.firstChild);
    }
  }

  let pend = false;
  function programar() {
    if (pend) return;
    pend = true;
    requestAnimationFrame(() => { pend = false; try { pintar(); } catch (e) { if (window.console) console.error('diseno', e); } });
  }

  document.addEventListener('click', ev => {
    const fb = ev.target.closest('[data-filtro]');
    if (fb) {
      const k = fb.dataset.filtro;
      if (fb.dataset.fg === 'ini') { filtroReciente = k; programar(); }
      else {
        window.mftFiltroMov = k;
        movimientosVisibles = 8;
        const fl = $('gsFiltros'); if (fl) fl.innerHTML = htmlFiltros(k, 'gas');
        mostrarMovimientos();

      }
      return;
    }
    const b = ev.target.closest('[data-gs]');
    if (!b) return;
    const a = b.dataset.gs;
    if (a === 'gastos') mostrarPantalla('gastos');
    else if (a === 'stats') mostrarPantalla('estadisticas');
    else if (a === 'salvador') consultarAsistente();
    else if (a === 'cal') { const x = document.querySelector('[data-rt="cal"]'); if (x) x.click(); else mostrarPantalla('calendario'); }
  });

  // ------------------------------------------------------------------
  // Selector de categoría con íconos (reemplaza al desplegable)
  // ------------------------------------------------------------------
  function selectorCategorias(raiz) {
    const I = window.mftIconos;
    if (!I) return;
    raiz.querySelectorAll('select[name="categoria"], select[name="catManual"]').forEach(sel => {
      if (sel.dataset.pick) { refrescarSel(sel); return; }
      sel.dataset.pick = '1';
      sel.classList.add('cat-oculto');
      const caja = document.createElement('div');
      caja.className = 'cat-pick';
      sel.after(caja);
      caja.addEventListener('click', ev => {
        const b = ev.target.closest('button[data-v]');
        if (!b) return;
        sel.value = b.dataset.v;
        sel.dispatchEvent(new Event('change', { bubbles: true }));
        refrescarSel(sel);
      });
      refrescarSel(sel);
    });
  }
  function refrescarSel(sel) {
    const I = window.mftIconos;
    const caja = sel.nextElementSibling;
    if (!caja || !caja.classList.contains('cat-pick')) return;
    const vals = Array.from(sel.options).map(o => o.value).filter(Boolean);
    const firma = vals.join('|') + '#' + sel.value;
    if (caja.dataset.firma === firma) return;
    caja.dataset.firma = firma;
    caja.innerHTML = vals.map(v => {
      const e = I.estilo(v);
      return `<button type="button" data-v="${esc(v)}" class="${v === sel.value ? 'on' : ''}" style="--cc:${e.fg}"><i><span class="emo">${I.emoCat(v)}</span></i><span>${esc(v)}</span></button>`;
    }).join('');
  }

  function iniciar() {
    armarGastos();
    new MutationObserver(() => selectorCategorias(document.body)).observe(document.body, { childList: true, subtree: true });
    selectorCategorias(document.body);
    const original = window.actualizar;
    if (typeof original === 'function' && !original.__ds) {
      const envuelta = function () { const r = original.apply(this, arguments); programar(); return r; };
      envuelta.__ds = true;
      window.actualizar = envuelta;
    }
    // Estadísticas cuelga de Gastos en la barra
    const previa = window.mostrarPantalla;
    if (typeof previa === 'function' && !previa.__ds) {
      const nueva = function (nombre) {
        const r = previa.apply(this, arguments);
        if (nombre === 'estadisticas') {
          document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.target === 'estadisticas'));
        }
        if (nombre === 'gastos') programar();
        return r;
      };
      nueva.__ds = true;
      window.mostrarPantalla = nueva;
    }
    programar();
    setTimeout(programar, 700);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();


/* === segmentado.js — selector con pastilla deslizante === */
(function () {
  const CFG = [
    { sel: '.gs-filtros', act: 'button.on' },
    { sel: '.rt-seg', act: 'button.on' },
    { sel: '.mft-tabs', act: '.mft-tab-btn.activa' },
    { sel: '.bottom-nav', act: '.nav-item.active' }
  ];
  const ultimo = {};
  function aplicar(th, m) {
    th.style.width = m.w + 'px';
    th.style.height = m.h + 'px';
    th.style.transform = 'translate(' + m.x + 'px,' + m.y + 'px)';
  }
  function colocar(seg, cfg) {
    const act = seg.querySelector(cfg.act);
    if (!act || !act.offsetWidth) return;
    const m = { x: act.offsetLeft, y: act.offsetTop, w: act.offsetWidth, h: act.offsetHeight };
    let th = seg.querySelector(':scope > .seg-thumb');
    if (!th) {
      th = document.createElement('i');
      th.className = 'seg-thumb';
      th.setAttribute('aria-hidden', 'true');
      seg.classList.add('seg', 'seg-sin-anim');
      seg.insertBefore(th, seg.firstChild);
      // Si la barra se redibujó, arranca donde estaba la pastilla anterior y se desliza.
      aplicar(th, ultimo[cfg.sel] || m);
      void th.offsetWidth;
      if (ultimo[cfg.sel]) seg.classList.remove('seg-sin-anim');
    } else if (seg.classList.contains('seg-sin-anim') && ultimo[cfg.sel]) {
      seg.classList.remove('seg-sin-anim');
    }
    aplicar(th, m);
    ultimo[cfg.sel] = m;
    if (!ultimo[cfg.sel + '#listo']) {
      ultimo[cfg.sel + '#listo'] = true;
      requestAnimationFrame(() => seg.classList.remove('seg-sin-anim'));
    }
  }
  function refrescar() {
    CFG.forEach(cfg => document.querySelectorAll(cfg.sel).forEach(seg => colocar(seg, cfg)));
  }
  let pendiente = false;
  function programar() {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(() => { pendiente = false; refrescar(); });
  }
  new MutationObserver(programar).observe(document.body, {
    subtree: true, childList: true, attributes: true, attributeFilter: ['class']
  });
  window.addEventListener('resize', programar);
  window.addEventListener('load', programar);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(programar);
  programar();
})();


/* === orden de Inicio: ingresos y gastos del mes arriba de "De cobro a cobro" === */
(function () {
  function ordenar() {
    const hero = document.getElementById('rtHero');
    const tarjetas = document.getElementById('inicioTarjetas');
    if (!hero || !tarjetas || tarjetas.parentNode !== hero.parentNode) return;
    if (tarjetas.nextElementSibling !== hero) hero.parentNode.insertBefore(tarjetas, hero);
  }
  let pend = false;
  const programar = () => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; ordenar(); }); };
  new MutationObserver(programar).observe(document.body, { childList: true, subtree: true });
  programar();
})();


/* === Deudas: los filtros usan la pastilla deslizante === */
(function () {
  let ocupado = false;
  function sync() {
    if (ocupado) return;
    const c = document.getElementById('filtrosDeudas');
    if (!c) return;
    ocupado = true;
    c.querySelectorAll('button').forEach(b => {
      b.classList.toggle('on', b.classList.contains('activo'));
      if (!b.querySelector('small')) {
        const m = /^(.*?)\s*\((\d+)\)\s*$/.exec(b.textContent);
        if (m) b.innerHTML = '<span class="fl-t">' + m[1] + '</span><small>' + m[2] + '</small>';
      }
    });
    setTimeout(() => { ocupado = false; }, 0);
  }
  function iniciar() {
    const c = document.getElementById('filtrosDeudas');
    if (!c) return;
    sync();
    new MutationObserver(sync).observe(c, { attributes: true, attributeFilter: ['class'], childList: true, characterData: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();


/* === b77: registro rápido, hábitos, logros, aportes automáticos, simulador, cuentas, tickets === */
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const fm = n => formato(Number(n) || 0);
  const pad = n => String(n).padStart(2, '0');
  const isoDe = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const sumaDias = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return isoDe(d); };
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const mesTxt = ym => { const [a, m] = ym.split('-').map(Number); return MESES[m - 1] + ' ' + a; };
  const sigMes = ym => { const [a, m] = ym.split('-').map(Number); return m === 12 ? (a + 1) + '-01' : a + '-' + pad(m + 1); };
  const antMes = ym => { const [a, m] = ym.split('-').map(Number); return m === 1 ? (a - 1) + '-12' : a + '-' + pad(m - 1); };
  const D = () => window.datos || (typeof datos !== 'undefined' ? datos : null);
  const lsGet = (k, v) => { try { const x = localStorage.getItem(k); return x == null ? v : JSON.parse(x); } catch (e) { return v; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  function toast(msg, quien) {
    const t = document.createElement('button');
    t.type = 'button';
    t.className = 'rt-toast';
    t.innerHTML = `<b>✦ ${quien || 'Salvador'}</b><span>${esc(msg)}</span>`;
    document.body.appendChild(t);
    requestAnimationFrame(() => t.classList.add('ver'));
    const quitar = () => { t.classList.remove('ver'); setTimeout(() => t.remove(), 300); };
    t.addEventListener('click', quitar);
    setTimeout(quitar, 5500);
  }

  function hoja(html, clase) {
    const f = document.createElement('div');
    f.className = 'x77-fondo';
    f.innerHTML = `<div class="x77-hoja ${clase || ''}" role="dialog" aria-modal="true"><div class="sheet-barra"></div>${html}</div>`;
    const cerrar = () => { f.classList.remove('ver'); setTimeout(() => f.remove(), 220); };
    f.addEventListener('click', e => { if (e.target === f) cerrar(); });
    document.body.appendChild(f);
    requestAnimationFrame(() => f.classList.add('ver'));
    f.cerrar = cerrar;
    return f;
  }

  /* ---------- Tickets (fotos en IndexedDB) ---------- */
  const IDB = { db: null, ids: new Set() };
  function abrirDB() {
    return new Promise((ok, mal) => {
      if (IDB.db) return ok(IDB.db);
      try {
        const r = indexedDB.open('mftTickets', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('f');
        r.onsuccess = () => { IDB.db = r.result; ok(r.result); };
        r.onerror = () => mal(r.error);
      } catch (e) { mal(e); }
    });
  }
  const tx = (modo, fn) => abrirDB().then(db => new Promise((ok, mal) => {
    const t = db.transaction('f', modo); const s = t.objectStore('f'); const r = fn(s);
    t.oncomplete = () => ok(r && r.result); t.onerror = () => mal(t.error);
  }));
  const fotoPut = (id, blob) => tx('readwrite', s => s.put(blob, String(id))).then(() => IDB.ids.add(String(id)));
  const fotoGet = id => tx('readonly', s => s.get(String(id)));
  const fotoDel = id => tx('readwrite', s => s.delete(String(id))).then(() => IDB.ids.delete(String(id)));
  const fotoIds = () => tx('readonly', s => s.getAllKeys());
  abrirDB().then(() => fotoIds()).then(k => { (k || []).forEach(x => IDB.ids.add(String(x))); }).catch(() => {});
  window.mftTieneTicket = id => IDB.ids.has(String(id));

  function reducirFoto(file) {
    return new Promise((ok, mal) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        const max = 1100; const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        c.toBlob(b => { URL.revokeObjectURL(url); b ? ok(b) : mal(new Error('x')); }, 'image/jpeg', 0.65);
      };
      img.onerror = () => { URL.revokeObjectURL(url); mal(new Error('x')); };
      img.src = url;
    });
  }
  function pedirFoto() {
    return new Promise(ok => {
      const i = document.createElement('input');
      i.type = 'file'; i.accept = 'image/*'; i.setAttribute('capture', 'environment');
      i.style.display = 'none';
      i.addEventListener('change', () => { const f = i.files && i.files[0]; i.remove(); ok(f || null); });
      document.body.appendChild(i); i.click();
    });
  }
  async function verTicket(id) {
    const blob = await fotoGet(id).catch(() => null);
    if (!blob) { toast('No encontré la foto de ese ticket.'); return; }
    const m = D().movimientos.find(x => String(x.id) === String(id));
    const url = URL.createObjectURL(blob);
    const f = hoja(`<div class="x77-cab"><h3>${m ? esc(m.nombre) : 'Ticket'}</h3><small>${m ? esc(m.fecha || '') + ' · ' + fm(m.importe) : ''}</small></div><img class="x77-foto" src="${url}" alt="Ticket"><div class="x77-acc"><button type="button" class="x77-sec peligro" data-a="borrar">Eliminar foto</button><button type="button" class="x77-sec" data-a="cerrar">Cerrar</button></div>`, 'x77-grande');
    const fin = () => { URL.revokeObjectURL(url); f.cerrar(); };
    f.querySelector('[data-a=cerrar]').addEventListener('click', fin);
    f.querySelector('[data-a=borrar]').addEventListener('click', async () => {
      if (!confirm('¿Eliminar la foto de este ticket?')) return;
      await fotoDel(id); fin(); toast('Foto eliminada.'); const p = document.querySelector('.pagina-cuerpo .x77-tk'); if (p) paginaTickets(p.parentNode);
    });
  }

  /* ---------- Registro rápido ---------- */
  const CLAVES = [
    ['Alimentación', 'super supermercado verduleria carniceria panaderia almacen fiambre dia coto carrefour disco jumbo chino comida almuerzo cena desayuno verdura carne fruta'],
    ['Gustos', 'cafe helado grido mostaza mcdonalds burger hamburguesa pizza birra cerveza delivery pedidosya rappi sushi empanadas facturas medialunas golosinas kiosco'],
    ['Transporte', 'uber cabify taxi nafta combustible colectivo bondi sube saeta peaje estacionamiento cochera remis tren subte'],
    ['Comunicación', 'celular claro movistar personal internet wifi recarga plan datos'],
    ['Servicios', 'luz gas agua edesur edenor cable municipal abl patente seguro'],
    ['Vivienda', 'alquiler expensas ferreteria pintura plomero electricista'],
    ['Salud', 'farmacia medico remedio dentista obra social psicologo kinesiologo analisis turno'],
    ['Compras', 'ropa zapatillas shopping mercadolibre amazon regalo mueble tienda'],
    ['Entretenimiento', 'netflix spotify cine salida boliche steam juego disney hbo youtube recital teatro'],
    ['Educación', 'curso libro facultad colegio cuaderno universidad clase'],
    ['Deudas y cuotas', 'cuota cuotas tarjeta prestamo naranja gocuotas']
  ];
  function numeroEn(txt) {
    const re = /(\d[\d.,]*)\s*(k|mil|lucas?|palos?)?(?![\p{L}\d])/giu;
    let m, ult = null;
    while ((m = re.exec(txt))) ult = m;
    if (!ult) return null;
    let n, suf = norm(ult[2] || '');
    if (suf) { n = parseFloat(ult[1].replace(',', '.')); n *= /^palo/.test(suf) ? 1000000 : 1000; }
    else {
      const t = ult[1]; const lastC = t.lastIndexOf(','), lastP = t.lastIndexOf('.');
      if (lastC > lastP) n = parseFloat(t.replace(/\./g, '').replace(',', '.'));
      else if (/^\d{1,3}(\.\d{3})+$/.test(t)) n = parseFloat(t.replace(/\./g, ''));
      else n = parseFloat(t.replace(',', '.'));
    }
    if (!(n > 0)) return null;
    return { n: Math.round(n * 100) / 100, ini: ult.index, fin: ult.index + ult[0].length };
  }
  function interpretar(txt) {
    const t = String(txt || '').trim();
    const num = numeroEn(t);
    let nombre = t, importe = 0;
    if (num) { importe = num.n; nombre = (t.slice(0, num.ini) + ' ' + t.slice(num.fin)).replace(/[$+]/g, ' ').replace(/\s+/g, ' ').trim(); }
    nombre = nombre.replace(/^[+\-\s]+/, '').trim();
    const ingreso = /^\s*\+/.test(t) || /\b(cobre|cobré|sueldo|ingrese|ingresé|me pagaron|aguinaldo|vendi|vendí|venta|transferencia recibida)\b/i.test(t.normalize('NFC'));
    const nombreFin = nombre ? nombre.charAt(0).toUpperCase() + nombre.slice(1) : (ingreso ? 'Ingreso' : 'Gasto');
    return { importe, nombre: nombreFin, ingreso, texto: norm(nombre) };
  }
  function adivinarCategoria(texto) {
    const d = D(); const cats = typeof CATEGORIAS !== 'undefined' ? CATEGORIAS : [];
    const previo = d.movimientos.find(m => m.tipo === 'gasto' && !m.ajuste && m.categoria && norm(m.nombre) === texto);
    if (previo && cats.includes(previo.categoria)) return { cat: previo.categoria, sub: previo.subcategoria || '' };
    const pal = texto.split(/[^a-z0-9]+/).filter(Boolean);
    for (const [cat, claves] of CLAVES) {
      if (!cats.includes(cat)) continue;
      const ks = claves.split(' ');
      if (pal.some(w => ks.includes(w))) return { cat, sub: '' };
    }
    return { cat: cats.includes('Otros') ? 'Otros' : cats[0], sub: '' };
  }
  function subDe(cat, sub) {
    const arr = (typeof SUBCATEGORIAS !== 'undefined' && SUBCATEGORIAS[cat]) || [];
    if (sub && (!arr.length || arr.includes(sub))) return sub;
    return arr.includes('Otros') ? 'Otros' : (arr[0] || '');
  }

  function abrirRapido() {
    if (document.querySelector('.x77-rapido')) return;
    const d = D(); const cats = typeof CATEGORIAS !== 'undefined' ? CATEGORIAS : [];
    const f = hoja(`
      <div class="x77-cab"><h3>Anotar rápido</h3><small>Escribí como hablás: «café 3500», «super 18.200», «+ sueldo 900k».</small></div>
      <input id="x77T" class="x77-in" type="text" inputmode="text" autocomplete="off" placeholder="Ej: café 3500">
      <div class="x77-prev" id="x77P">Escribí lo que gastaste y el importe.</div>
      <div class="x77-fila"><select id="x77C" class="x77-in">${cats.map(c => `<option value="${esc(c)}">${esc(emojiCategoria(c))} ${esc(c)}</option>`).join('')}</select></div>
      ${(window.mftCuentasARS && window.mftCuentasARS().length) ? `<div class="x77-fila"><select id="x77Cu" class="x77-in">${window.mftCuentasARS().map(c => `<option value="${esc(c.id)}"${String(c.id) === String(d.cuentaDef) ? ' selected' : ''}>👛 ${esc(c.nombre)}</option>`).join('')}</select></div>` : ''}
      <div class="x77-fila"><button type="button" class="x77-sec" id="x77F">📷 Adjuntar ticket</button><button type="button" class="x77-sec" id="x77Tipo">Gasto</button></div>
      <p class="x77-msg" id="x77M"></p>
      <button type="button" class="x77-ok" id="x77G">Anotar</button>`, 'x77-rapido');
    const $ = s => f.querySelector(s);
    let tipoManual = null, catManual = false, foto = null, ing = false;
    const sel = $('#x77C');
    const pintar = () => {
      const r = interpretar($('#x77T').value);
      ing = tipoManual != null ? tipoManual === 'ingreso' : r.ingreso;
      if (!catManual && !ing) { const g = adivinarCategoria(r.texto); sel.value = g.cat; sel.dataset.sub = g.sub; }
      $('#x77Tipo').textContent = ing ? 'Ingreso' : 'Gasto';
      $('#x77Tipo').classList.toggle('ing', ing);
      sel.style.display = ing ? 'none' : '';
      $('#x77P').innerHTML = r.importe > 0
        ? `<b>${ing ? '+' : '−'}${fm(r.importe)}</b> · ${esc(r.nombre)}${ing ? '' : ' · ' + esc(emojiCategoria(sel.value)) + ' ' + esc(sel.value)}`
        : 'Escribí lo que gastaste y el importe.';
      $('#x77G').classList.toggle('ing', ing);
    };
    $('#x77T').addEventListener('input', pintar);
    sel.addEventListener('change', () => { catManual = true; sel.dataset.sub = ''; pintar(); });
    $('#x77Tipo').addEventListener('click', () => { tipoManual = ing ? 'gasto' : 'ingreso'; pintar(); });
    $('#x77F').addEventListener('click', async () => {
      const file = await pedirFoto(); if (!file) return;
      try { foto = await reducirFoto(file); $('#x77F').textContent = '✅ Ticket adjunto'; } catch (e) { $('#x77M').textContent = 'No pude leer esa foto.'; }
    });
    $('#x77G').addEventListener('click', async () => {
      const r = interpretar($('#x77T').value);
      const msg = $('#x77M');
      if (!(r.importe > 0)) { msg.textContent = 'Falta el importe. Ej: café 3500'; return; }
      let id;
      const snap = window.mftSnap ? window.mftSnap() : null;
      const cuSel = $('#x77Cu'); window.mftCuentaTemp = cuSel ? cuSel.value : null;
      if (ing) {
        d.disponible = redondear(d.disponible + r.importe);
        id = registrarMovimiento(r.nombre, r.importe, 'ingreso', '', '');
      } else {
        if (r.importe > d.disponible) { msg.textContent = 'No tenés tanto disponible (' + fm(d.disponible) + ').'; return; }
        d.disponible = redondear(d.disponible - r.importe);
        d.gastosHoy = (Number(d.gastosHoy) || 0) + r.importe;
        id = registrarMovimiento(r.nombre, r.importe, 'gasto', sel.value, subDe(sel.value, sel.dataset.sub));
      }
      if (foto) { try { await fotoPut(id, foto); } catch (e) { toast('Anoté el movimiento, pero no pude guardar la foto.'); } }
      guardar(); window.mftCuentaTemp = null; f.cerrar();
      const msgOk = (ing ? 'Ingreso anotado: ' : 'Anotado: ') + r.nombre + ' ' + fm(r.importe);
      if (snap && window.mftDeshacerToast) window.mftDeshacerToast(msgOk, snap, () => fotoDel(id).catch(() => {})); else toast(msgOk);
    });
    setTimeout(() => $('#x77T').focus(), 250);
  }
  window.mftRapido = abrirRapido;
  window.mftElegirRegistro = function () {
    const f = hoja(`<div class="x77-cab"><h3>¿Qué querés anotar?</h3><small>Elegí cómo cargarlo.</small></div>
      <button type="button" class="x77-op" data-o="r"><b>⚡ Anotar rápido</b><span>Escribís «café 3500» y listo.</span></button>
      <button type="button" class="x77-op" data-o="f"><b>📝 Formulario completo</b><span>Elegís categoría, tipo y detalles a mano.</span></button>`);
    f.querySelectorAll('.x77-op').forEach(b => b.addEventListener('click', () => {
      const o = b.dataset.o; f.cerrar();
      setTimeout(() => { if (o === 'r') abrirRapido(); else window.mftAbrirRegistrar(); }, 230);
    }));
  };

  function crearFab() {
    if (document.getElementById('mftFab')) return;
    const b = document.createElement('button');
    b.type = 'button'; b.id = 'mftFab'; b.className = 'x77-fab';
    b.setAttribute('aria-label', 'Anotar un gasto rápido');
    b.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>';
    b.addEventListener('click', abrirRapido);
    document.body.appendChild(b);
  }

  /* ---------- Cálculos de hábitos ---------- */
  const gastosReales = () => D().movimientos.filter(m => m.tipo === 'gasto' && !m.ajuste);
  const sumaRango = (desde, hasta) => gastosReales().filter(m => m.fechaISO >= desde && m.fechaISO <= hasta).reduce((s, m) => s + (Number(m.importe) || 0), 0);
  function lunesDe(iso) { const d = new Date(iso + 'T12:00:00'); const w = (d.getDay() + 6) % 7; d.setDate(d.getDate() - w); return isoDe(d); }
  function semanas() {
    const hoy = fechaLocal(); const lunes = lunesDe(hoy);
    const ant = sumaDias(lunes, -7), ant2 = sumaDias(lunes, -14);
    return {
      lunes, ant, ant2,
      esta: { d: lunes, h: hoy, t: sumaRango(lunes, hoy) },
      pasada: { d: ant, h: sumaDias(lunes, -1), t: sumaRango(ant, sumaDias(lunes, -1)) },
      previa: { d: ant2, h: sumaDias(ant, -1), t: sumaRango(ant2, sumaDias(ant, -1)) }
    };
  }
  function topCategoria(desde, hasta) {
    const a = {};
    gastosReales().filter(m => m.fechaISO >= desde && m.fechaISO <= hasta).forEach(m => { const k = m.categoria || 'Sin categoría'; a[k] = (a[k] || 0) + (Number(m.importe) || 0); });
    const e = Object.entries(a).sort((x, y) => y[1] - x[1])[0];
    return e ? { cat: e[0], t: e[1] } : null;
  }
  function diaMasCaro(desde, hasta) {
    const a = {};
    gastosReales().filter(m => m.fechaISO >= desde && m.fechaISO <= hasta).forEach(m => { a[m.fechaISO] = (a[m.fechaISO] || 0) + (Number(m.importe) || 0); });
    const e = Object.entries(a).sort((x, y) => y[1] - x[1])[0];
    return e ? { iso: e[0], t: e[1] } : null;
  }
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const dTxt = iso => { const d = new Date(iso + 'T12:00:00'); return pad(d.getDate()) + '/' + pad(d.getMonth() + 1); };
  function delta(a, b) {
    if (!(b > 0)) return a > 0 ? { txt: 'sin dato anterior', cls: '' } : { txt: '—', cls: '' };
    const p = Math.round((a - b) / b * 100);
    if (p === 0) return { txt: 'igual que antes', cls: '' };
    return { txt: (p > 0 ? '▲ ' : '▼ ') + Math.abs(p) + '%', cls: p > 0 ? 'sube' : 'baja' };
  }
  function resumenSemana() {
    const s = semanas(); const p = s.pasada;
    const tc = topCategoria(p.d, p.h), dm = diaMasCaro(p.d, p.h), dl = delta(p.t, s.previa.t);
    return { s, p, tc, dm, dl };
  }
  function htmlSemana(r) {
    const { p, tc, dm, dl } = r;
    return `<div class="x77-kpi"><span>Semana pasada (${dTxt(p.d)} al ${dTxt(p.h)})</span><b>${fm(p.t)}</b><em class="${dl.cls}">${dl.txt}${r.s.previa.t > 0 ? ' vs. la anterior (' + fm(r.s.previa.t) + ')' : ''}</em></div>` +
      (tc ? `<p class="x77-linea">${esc(emojiCategoria(tc.cat))} Lo que más pesó: <b>${esc(tc.cat)}</b> (${fm(tc.t)}).</p>` : '') +
      (dm ? `<p class="x77-linea">📅 Tu día más caro fue el <b>${DIAS[new Date(dm.iso + 'T12:00:00').getDay()]} ${dTxt(dm.iso)}</b> (${fm(dm.t)}).</p>` : '') +
      `<p class="x77-linea">Esta semana, hasta hoy: <b>${fm(r.s.esta.t)}</b>.</p>`;
  }
  function comparaMes() {
    const hoy = fechaLocal(); const ym = hoy.slice(0, 7), ant = antMes(ym), dia = Number(hoy.slice(8, 10));
    const hasta = ant + '-' + pad(Math.min(dia, 28 + (new Date(Number(ant.slice(0, 4)), Number(ant.slice(5)), 0).getDate() - 28)));
    const por = (desde, h) => { const a = {}; gastosReales().filter(m => m.fechaISO >= desde && m.fechaISO <= h).forEach(m => { const k = m.categoria || 'Sin categoría'; a[k] = (a[k] || 0) + (Number(m.importe) || 0); }); return a; };
    const A = por(ym + '-01', hoy), B = por(ant + '-01', hasta);
    const cats = [...new Set([...Object.keys(A), ...Object.keys(B)])].sort((x, y) => ((A[y] || 0) + (B[y] || 0)) - ((A[x] || 0) + (B[x] || 0))).slice(0, 7);
    const tA = Object.values(A).reduce((s, v) => s + v, 0), tB = Object.values(B).reduce((s, v) => s + v, 0);
    return { ym, ant, dia, cats, A, B, tA, tB };
  }
  function htmlComparar() {
    const c = comparaMes();
    if (!c.tA && !c.tB) return '<p class="x77-vacio">Todavía no hay gastos para comparar.</p>';
    const dt = delta(c.tA, c.tB);
    return `<div class="x77-kpi"><span>${mesTxt(c.ym)}, hasta el día ${c.dia}</span><b>${fm(c.tA)}</b><em class="${dt.cls}">${dt.txt}${c.tB > 0 ? ' vs. ' + fm(c.tB) + ' en ' + MESES[Number(c.ant.slice(5)) - 1] : ''}</em></div>` +
      '<div class="x77-tabla">' + c.cats.map(k => {
        const a = c.A[k] || 0, b = c.B[k] || 0, dd = delta(a, b);
        return `<div class="x77-tr"><span>${esc(emojiCategoria(k))} ${esc(k)}</span><b>${fm(a)}</b><em class="${dd.cls}">${dd.txt}</em></div>`;
      }).join('') + '</div>';
  }
  function hormigas() {
    const hoy = fechaLocal(), desde = sumaDias(hoy, -30);
    const todos = gastosReales().filter(m => m.fechaISO >= sumaDias(hoy, -90) && !m.fijoId && m.categoria !== 'Deudas y cuotas');
    if (todos.length < 6) return { lista: [], total: 0 };
    const imps = todos.map(m => Number(m.importe) || 0).sort((a, b) => a - b);
    const med = imps[Math.floor(imps.length / 2)];
    const tope = Math.max(med, 1500);
    const g = {};
    todos.filter(m => m.fechaISO >= desde && (Number(m.importe) || 0) <= tope).forEach(m => {
      const k = norm(m.nombre); if (!k) return;
      (g[k] = g[k] || { nombre: m.nombre, n: 0, t: 0 }); g[k].n++; g[k].t += Number(m.importe) || 0;
    });
    const lista = Object.values(g).filter(x => x.n >= 3).sort((a, b) => b.t - a.t).slice(0, 6);
    return { lista, total: lista.reduce((s, x) => s + x.t, 0), tope };
  }
  function htmlHormiga() {
    const h = hormigas();
    if (!h.lista.length) return '<p class="x77-vacio">Todavía no veo gastos chicos que se repitan. Cuando haya 3 o más del mismo tipo en el mes, aparecen acá.</p>';
    return `<div class="x77-kpi"><span>Gastos chicos repetidos (últimos 30 días)</span><b>${fm(h.total)}</b><em>Parecen poco de a uno, pero se juntan.</em></div><div class="x77-tabla">` +
      h.lista.map(x => `<div class="x77-tr"><span>🐜 ${esc(x.nombre)}</span><b>${fm(x.t)}</b><em>${x.n} veces</em></div>`).join('') + '</div>';
  }
  const HITOS = [[25, '🥉'], [50, '🥈'], [75, '🥇'], [100, '🏆']];
  const pctMeta = m => { const o = Number(m.objetivo) || 0; return o > 0 ? (Number(m.ahorrado) || 0) / o * 100 : 0; };
  const nivel = p => HITOS.reduce((n, [h]) => p >= h ? h : n, 0);
  function htmlLogros() {
    const ms = D().metas || [];
    if (!ms.length) return '<p class="x77-vacio">Creá una meta en Objetivos y acá vas a ver tus insignias.</p>';
    return '<div class="x77-tabla">' + ms.map(m => {
      const n = nivel(pctMeta(m));
      return `<div class="x77-tr"><span>${esc(m.nombre)}</span><b class="x77-ins">${HITOS.map(([h, e]) => `<i class="${n >= h ? 'on' : ''}">${e}</i>`).join('')}</b><em>${Math.round(pctMeta(m))}%</em></div>`;
    }).join('') + '</div>';
  }
  function paginaHabitos(c) {
    c.innerHTML = `<div class="x77-pg">
      <h4>📅 Tu semana</h4>${htmlSemana(resumenSemana())}
      <h4>📊 Este mes contra el anterior</h4>${htmlComparar()}
      <h4>🐜 Gastos hormiga</h4>${htmlHormiga()}
      <h4>🏅 Logros de tus metas</h4>${htmlLogros()}</div>`;
  }

  /* ---------- Tarjetas en Inicio y Estadísticas ---------- */
  function tarjetaSemana() {
    const hoy = new Date();
    const w = hoy.getDay();
    const ok = window.mftForzarSemana || (w >= 1 && w <= 3);
    const clave = lunesDe(fechaLocal());
    let el = document.getElementById('mftSemana');
    const r = resumenSemana();
    const mostrar = ok && lsGet('mftSemanaOk', '') !== clave && r.p.t > 0;
    if (!mostrar) { if (el) el.remove(); return; }
    const firma = clave + '|' + r.p.t + '|' + r.s.previa.t;
    const ref = document.getElementById('inicioTarjetas') || document.getElementById('rtHero');
    if (!ref || !ref.parentNode) return;
    if (el && el.dataset.f === firma && el.nextElementSibling === ref) return;
    if (el) el.remove();
    el = document.createElement('div');
    el.id = 'mftSemana'; el.dataset.f = firma; el.className = 'x77-card x77-semana';
    el.innerHTML = `<div class="x77-semcab"><b>✦ Salvador · Tu semana</b><button type="button" aria-label="Cerrar">✕</button></div>${htmlSemana(r)}<button type="button" class="x77-link">Ver más hábitos ›</button>`;
    el.querySelector('.x77-semcab button').addEventListener('click', () => { lsSet('mftSemanaOk', clave); el.remove(); });
    el.querySelector('.x77-link').addEventListener('click', () => window.mftX.pagina('habitos'));
    ref.parentNode.insertBefore(el, ref);
  }
  function tarjetaComparar() {
    const sec = document.getElementById('pantallaEstadisticas');
    if (!sec) return;
    let el = document.getElementById('mftComp');
    const c = comparaMes();
    const firma = c.tA + '|' + c.tB + '|' + c.ym;
    if (el && el.dataset.f === firma && el.parentNode === sec) return;
    if (el) el.remove();
    el = document.createElement('div');
    el.id = 'mftComp'; el.dataset.f = firma; el.className = 'x77-card';
    const h = hormigas();
    el.innerHTML = `<h4>📊 Contra el mes anterior</h4>${htmlComparar()}${h.lista.length ? `<h4>🐜 Gastos hormiga</h4>${htmlHormiga()}` : ''}`;
    sec.appendChild(el);
  }

  /* ---------- Hooks sobre guardar(): alertas de presupuesto y logros ---------- */
  const guardar0 = window.guardar;
  let enPost = false;
  function celebrar(m, h) {
    const em = (HITOS.find(x => x[0] === h) || [0, '🎉'])[1];
    const f = hoja(`<div class="x77-fiesta">${Array.from({ length: 22 }, (_, i) => `<i style="left:${(i * 37) % 100}%;animation-delay:${(i % 7) * 0.12}s">${['🎉', '✨', '⭐', '💚'][i % 4]}</i>`).join('')}</div>
      <div class="x77-cab" style="text-align:center"><div class="x77-trofeo">${em}</div><h3>${h === 100 ? '¡Meta cumplida!' : '¡Llegaste al ' + h + '%!'}</h3><small>${esc(m.nombre)}: ${fm(m.ahorrado)} de ${fm(m.objetivo)}.</small></div>
      <p class="x77-linea" style="text-align:center">${h === 100 ? 'Lo lograste. Salvador está orgulloso 💪' : 'Cada aporte cuenta. ¡Seguí así!'}</p><button type="button" class="x77-ok">¡Genial!</button>`);
    f.querySelector('.x77-ok').addEventListener('click', f.cerrar);
  }
  function post() {
    const d = D(); if (!d) return;
    let cambio = false;
    // Presupuestos al 80% y 100%
    const mes = fechaLocal().slice(0, 7);
    const lims = (d.presupuestos && d.presupuestos[mes]) || {};
    const gast = gastosPorCategoria(mes);
    const primera = !d.avisos80;
    if (primera) { d.avisos80 = {}; cambio = true; }
    const avisos = [];
    Object.keys(lims).forEach(cat => {
      const lim = Number(lims[cat]) || 0; if (lim <= 0) return;
      const p = (Number(gast[cat]) || 0) / lim * 100;
      [80, 100].forEach(u => {
        const k = mes + ':' + cat + ':' + u;
        if (p >= u && !d.avisos80[k]) { d.avisos80[k] = 1; cambio = true; if (!primera) avisos.push(u === 100 ? `Te pasaste del presupuesto de ${cat}: ${fm(gast[cat])} de ${fm(lim)}.` : `Ojo: ya usaste el ${Math.round(p)}% del presupuesto de ${cat}.`); }
        if (p < u * 0.8 && d.avisos80[k]) { delete d.avisos80[k]; cambio = true; }
      });
    });
    // Hitos de metas
    const fiestas = [];
    (d.metas || []).forEach(m => {
      const n = nivel(pctMeta(m));
      if (m.hito == null) { m.hito = n; cambio = true; }
      else if (n > m.hito) { m.hito = n; cambio = true; fiestas.push([m, n]); }
      else if (n < m.hito) { m.hito = n; cambio = true; }
    });
    if (cambio) { enPost = true; try { guardar0(); } finally { enPost = false; } }
    avisos.slice(0, 2).forEach((a, i) => setTimeout(() => toast(a), i * 700));
    if (fiestas.length) setTimeout(() => celebrar(fiestas[0][0], fiestas[0][1]), 600);
  }
  window.guardar = function () {
    const r = guardar0.apply(this, arguments);
    if (!enPost) { try { post(); } catch (e) { /* nada */ } }
    return r;
  };

  /* ---------- Aportes automáticos a metas ---------- */
  const buscaMeta = id => (D().metas || []).find(m => String(m.id) === String(id));
  function procesarAportes() {
    const d = D(); if (!d || !Array.isArray(d.metas)) return;
    const hoy = fechaLocal(), mesHoy = hoy.slice(0, 7);
    let cambio = false; const falla = [];
    d.metas.forEach(m => {
      const a = m.auto; if (!a || a.activo === false || !(a.monto > 0)) return;
      let ym = sigMes(a.ultimo || antMes(mesHoy)), v = 0;
      while (ym <= mesHoy && v++ < 12) {
        const iso = ym + '-' + pad(a.dia || 1);
        if (iso > hoy) break;
        if ((Number(m.ahorrado) || 0) >= (Number(m.objetivo) || Infinity)) { a.ultimo = ym; cambio = true; ym = sigMes(ym); continue; }
        if (d.disponible >= a.monto) {
          d.disponible = redondear(d.disponible - a.monto);
          m.ahorrado = (Number(m.ahorrado) || 0) + a.monto;
          registrarMovimiento('Meta: ' + m.nombre, a.monto, 'reserva');
          const mv = d.movimientos[0]; mv.fechaISO = iso; mv.fecha = new Date(iso + 'T12:00:00').toLocaleDateString('es-AR');
        } else falla.push(m.nombre);
        a.ultimo = ym; cambio = true; ym = sigMes(ym);
      }
    });
    if (cambio) { guardar(); }
    if (falla.length) setTimeout(() => toast('No alcanzó el disponible para el aporte automático a ' + falla[0] + '.'), 800);
  }
  function hojaAuto(id) {
    const m = buscaMeta(id); if (!m) return;
    const a = m.auto || { monto: '', dia: 1, activo: true };
    const f = hoja(`<div class="x77-cab"><h3>Aporte automático</h3><small>Cada mes la app pasa esta plata de tu disponible a «${esc(m.nombre)}» el día que elijas.</small></div>
      <label class="x77-lab">Monto por mes<input id="xaM" class="x77-in" inputmode="decimal" value="${a.monto || ''}" placeholder="0"></label>
      <label class="x77-lab">Día del mes (1 a 28)<input id="xaD" class="x77-in" type="number" min="1" max="28" value="${a.dia || 1}"></label>
      <p class="x77-msg" id="xaMsg"></p>
      <button type="button" class="x77-ok" id="xaG">Guardar</button>
      ${m.auto ? `<div class="x77-acc"><button type="button" class="x77-sec" id="xaP">${a.activo === false ? 'Reactivar' : 'Pausar'}</button><button type="button" class="x77-sec peligro" id="xaB">Quitar</button></div>` : ''}`);
    const q = s => f.querySelector(s);
    q('#xaG').addEventListener('click', () => {
      const monto = parseImporte(q('#xaM').value), dia = Math.round(Number(q('#xaD').value));
      if (!(monto > 0)) { q('#xaMsg').textContent = 'Poné un monto válido.'; return; }
      if (!(dia >= 1 && dia <= 28)) { q('#xaMsg').textContent = 'El día va de 1 a 28.'; return; }
      const hoy = fechaLocal(), ym = hoy.slice(0, 7);
      m.auto = { monto, dia, activo: true, ultimo: dia <= Number(hoy.slice(8, 10)) ? ym : antMes(ym) };
      guardar(); f.cerrar(); toast('Listo: ' + fm(monto) + ' por mes a ' + m.nombre + ', el día ' + dia + '.');
    });
    const p = q('#xaP'); if (p) p.addEventListener('click', () => { m.auto.activo = m.auto.activo === false; guardar(); f.cerrar(); toast(m.auto.activo ? 'Aporte reactivado.' : 'Aporte pausado.'); });
    const b = q('#xaB'); if (b) b.addEventListener('click', () => { delete m.auto; guardar(); f.cerrar(); toast('Aporte automático quitado.'); });
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-do="auto-meta"]');
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    const df = document.getElementById('detalleFondo'); if (df) df.classList.remove('abierto');
    setTimeout(() => hojaAuto(b.dataset.id), 60);
  }, true);

  /* ---------- Simulador de deudas ---------- */
  function datosDeuda() {
    const hoy = fechaLocal(), ym = hoy.slice(0, 7), por = {};
    let total = 0;
    (D().deudas || []).forEach(x => (x.cuotas || []).forEach(c => {
      if (c.pagada) return;
      let k = String(c.vencimiento || '').slice(0, 7); if (!k) return; if (k < ym) k = ym;
      por[k] = (por[k] || 0) + (Number(c.importe) || 0); total += Number(c.importe) || 0;
    }));
    const keys = Object.keys(por).sort();
    if (!keys.length) return null;
    const reg = []; let k = ym;
    while (k <= keys[keys.length - 1] && reg.length < 240) { reg.push(por[k] || 0); k = sigMes(k); }
    return { total, reg, ym };
  }
  function simular(dd, extra) {
    let cum = 0, k = 0;
    while (k < 600) { cum += (dd.reg[k] || 0) + extra; k++; if (cum >= dd.total - 0.01) break; }
    return k;
  }
  function paginaSimulador(c) {
    const dd = datosDeuda();
    if (!dd) { c.innerHTML = '<p class="x77-vacio">No tenés cuotas pendientes. ¡Libre de deudas! 🎉</p>'; return; }
    const base = dd.reg.length;
    const mesFin = n => { let k = dd.ym; for (let i = 1; i < n; i++) k = sigMes(k); return mesTxt(k); };
    c.innerHTML = `<div class="x77-pg"><div class="x77-kpi"><span>Todavía debés</span><b>${fm(dd.total)}</b><em>Si seguís como hasta ahora, terminás en ${mesFin(base)} (${base} ${base === 1 ? 'mes' : 'meses'}).</em></div>
      <label class="x77-lab">¿Cuánto más podrías pagar por mes?<input id="xsE" class="x77-in" inputmode="decimal" placeholder="Ej: 20000"></label>
      <div class="x77-chips">${[10000, 20000, 50000, 100000].map(v => `<button type="button" data-v="${v}">+${fm(v)}</button>`).join('')}</div>
      <div id="xsR" class="x77-res"></div><p class="x77-nota">Es una cuenta simple, sin intereses ni recargos. El extra se usa para adelantar cuotas.</p></div>`;
    const calc = () => {
      const e = parseImporte(c.querySelector('#xsE').value) || 0;
      const R = c.querySelector('#xsR');
      if (!(e > 0)) { R.innerHTML = ''; return; }
      const n = simular(dd, e), ahorro = base - n;
      R.innerHTML = ahorro > 0
        ? `<b>Con ${fm(e)} extra por mes terminás en ${mesFin(n)}</b><span>${ahorro} ${ahorro === 1 ? 'mes' : 'meses'} antes (${n} en total).</span>`
        : `<b>Con ese extra terminás igual en ${mesFin(base)}</b><span>Probá con un monto más grande.</span>`;
    };
    c.querySelector('#xsE').addEventListener('input', calc);
    c.querySelectorAll('.x77-chips button').forEach(b => b.addEventListener('click', () => { c.querySelector('#xsE').value = b.dataset.v; calc(); }));
  }

  /* ---------- Cuentas y dólares ---------- */
  const cuentas = () => { const d = D(); if (!Array.isArray(d.cuentas)) d.cuentas = []; return d.cuentas; };
  const cotiz = () => Number(D().cotizUSD) || 0;
  const enPesos = c => c.moneda === 'USD' ? (Number(c.saldo) || 0) * cotiz() : (Number(c.saldo) || 0);
  const fU = n => 'US$ ' + (Number(n) || 0).toLocaleString('es-AR', { maximumFractionDigits: 2 });
  const fC = c => c.moneda === 'USD' ? fU(c.saldo) : fm(c.saldo);
  function paginaCuentas(c) {
    const d = D(), L = cuentas();
    const totalARS = L.filter(x => x.moneda !== 'USD').reduce((s, x) => s + (Number(x.saldo) || 0), 0);
    const totalUSD = L.filter(x => x.moneda === 'USD').reduce((s, x) => s + (Number(x.saldo) || 0), 0);
    const todo = totalARS + totalUSD * cotiz();
    const dif = redondear(totalARS - d.disponible);
    c.innerHTML = `<div class="x77-pg">
      <p class="x77-nota">Anotá dónde tenés tu plata (efectivo, banco, billetera virtual, dólares). Es un resumen: tus gastos siguen restando de «Disponible».</p>
      <div class="x77-kpi"><span>Todo junto (en pesos)</span><b>${fm(todo)}</b><em>${totalUSD ? fU(totalUSD) + ' a ' + fm(cotiz()) + ' c/u' : 'Sin dólares cargados'}</em></div>
      <div class="x77-tabla">${L.length ? L.map(x => `<button type="button" class="x77-tr x77-btn" data-id="${esc(x.id)}"><span>${x.moneda === 'USD' ? '💵' : '👛'} ${esc(x.nombre)}</span><b>${fC(x)}</b><em>${x.moneda === 'USD' ? '≈ ' + fm(enPesos(x)) : 'Pesos'}</em></button>`).join('') : '<p class="x77-vacio">Todavía no cargaste ninguna cuenta.</p>'}</div>
      <button type="button" class="x77-ok" id="xcN">＋ Agregar cuenta</button>
      ${L.some(x => x.moneda !== 'USD') ? `<label class="x77-lab">Cuenta para tus gastos e ingresos<select id="xcDef" class="x77-in"><option value="">Ninguna (solo resumen)</option>${L.filter(x => x.moneda !== 'USD').map(x => `<option value="${esc(x.id)}"${String(x.id) === String(d.cuentaDef) ? ' selected' : ''}>${esc(x.nombre)}</option>`).join('')}</select></label><p class="x77-nota">Si elegís una, cada gasto o ingreso que anotes resta o suma en esa cuenta. Al anotar rápido podés elegir otra.</p>` : ''}
      <div class="x77-fila"><button type="button" class="x77-sec" id="xcM">⇄ Mover plata</button><button type="button" class="x77-sec" id="xcQ">💵 Cotización: ${cotiz() ? fm(cotiz()) : 'cargar'}</button></div>
      ${L.some(x => x.moneda !== 'USD') ? `<p class="x77-linea">Tus cuentas en pesos suman <b>${fm(totalARS)}</b> y tu disponible es <b>${fm(d.disponible)}</b>${dif ? ` (diferencia ${fm(Math.abs(dif))}).` : '. Coinciden ✅'}</p>${dif ? '<button type="button" class="x77-sec" id="xcS">Usar la suma de mis cuentas como disponible</button>' : ''}` : ''}</div>`;
    const q = s => c.querySelector(s);
    const volver = () => paginaCuentas(c);
    q('#xcN').addEventListener('click', () => formCuenta(c, null, volver));
    c.querySelectorAll('.x77-btn').forEach(b => b.addEventListener('click', () => formCuenta(c, b.dataset.id, volver)));
    q('#xcQ').addEventListener('click', () => formCotiz(volver));
    const df = q('#xcDef');
    if (df) df.addEventListener('change', () => { d.cuentaDef = df.value || null; guardar(); toast(df.value ? 'Listo: tus gastos e ingresos ahora mueven esa cuenta.' : 'Las cuentas quedan solo como resumen.'); volver(); });
    q('#xcM').addEventListener('click', () => formMover(volver));
    const s = q('#xcS');
    if (s) s.addEventListener('click', () => {
      if (!confirm('Tu disponible va a pasar a ' + fm(totalARS) + ' y se anota como «Ajuste de saldo». ¿Seguimos?')) return;
      const dd = redondear(totalARS - d.disponible); d.disponible = redondear(totalARS);
      const id = registrarMovimiento('Ajuste de saldo', Math.abs(dd), dd > 0 ? 'ingreso' : 'gasto');
      const mv = d.movimientos.find(x => x.id === id); if (mv) { mv.soloRegistro = true; mv.ajuste = true; }
      guardar(); volver(); toast('Disponible actualizado.');
    });
  }
  function formCuenta(c, id, volver) {
    const L = cuentas(), x = id ? L.find(k => String(k.id) === String(id)) : null;
    c.innerHTML = `<div class="x77-pg gf-form"><label>Nombre<input id="xnN" type="text" maxlength="24" placeholder="Ej: Efectivo, Mercado Pago" value="${esc(x ? x.nombre : '')}"></label>
      <label>Moneda<select id="xnM"><option value="ARS"${x && x.moneda === 'USD' ? '' : ' selected'}>Pesos</option><option value="USD"${x && x.moneda === 'USD' ? ' selected' : ''}>Dólares</option></select></label>
      <label>Saldo<input id="xnS" type="text" inputmode="decimal" value="${x ? x.saldo : ''}" placeholder="0"></label>
      <p class="gf-msg" id="xnE"></p>
      <div class="gf-acc"><button type="button" class="gf-guardar" id="xnG">Guardar</button>${x ? '<button type="button" class="gf-borrar" id="xnB">Eliminar</button>' : ''}<button type="button" id="xnV">Cancelar</button></div></div>`;
    const q = s => c.querySelector(s);
    q('#xnV').addEventListener('click', volver);
    q('#xnG').addEventListener('click', () => {
      const nombre = q('#xnN').value.trim(), saldo = parseImporte(q('#xnS').value);
      if (!nombre) { q('#xnE').textContent = 'Escribí un nombre.'; return; }
      if (!(saldo >= 0)) { q('#xnE').textContent = 'Poné un saldo válido.'; return; }
      const moneda = q('#xnM').value;
      if (x) Object.assign(x, { nombre, saldo, moneda }); else L.push({ id: 'c' + Date.now(), nombre, saldo, moneda });
      guardar(); volver();
    });
    const b = q('#xnB'); if (b) b.addEventListener('click', () => { if (!confirm('¿Eliminar «' + x.nombre + '»?')) return; D().cuentas = L.filter(k => k !== x); guardar(); volver(); });
  }
  function formCotiz(volver) {
    const f = hoja(`<div class="x77-cab"><h3>Cotización del dólar</h3><small>¿A cuántos pesos valorás cada dólar?</small></div>
      <input id="xqV" class="x77-in" inputmode="decimal" placeholder="Ej: 1200" value="${cotiz() || ''}">
      <div class="x77-chips"><button type="button" data-t="oficial">Traer oficial</button><button type="button" data-t="blue">Traer blue</button><button type="button" data-t="bolsa">Traer MEP</button></div>
      <p class="x77-msg" id="xqM"></p><button type="button" class="x77-ok" id="xqG">Guardar</button>`);
    const q = s => f.querySelector(s);
    f.querySelectorAll('.x77-chips button').forEach(b => b.addEventListener('click', async () => {
      q('#xqM').textContent = 'Buscando…';
      try {
        const r = await fetch('https://dolarapi.com/v1/dolares/' + b.dataset.t, { cache: 'no-store' });
        const j = await r.json(); const v = Number(j.venta);
        if (!(v > 0)) throw new Error('x');
        q('#xqV').value = v; q('#xqM').textContent = 'Venta ' + b.textContent.replace('Traer ', '') + ': ' + fm(v) + '.';
      } catch (e) { q('#xqM').textContent = 'No pude traerla (sin internet). Cargala a mano.'; }
    }));
    q('#xqG').addEventListener('click', () => {
      const v = parseImporte(q('#xqV').value);
      if (!(v > 0)) { q('#xqM').textContent = 'Poné un valor válido.'; return; }
      D().cotizUSD = v; guardar(); f.cerrar(); volver();
    });
  }
  function formMover(volver) {
    const L = cuentas();
    if (L.length < 2) { toast('Cargá al menos dos cuentas para mover plata.'); return; }
    const op = L.map(x => `<option value="${esc(x.id)}">${esc(x.nombre)} (${fC(x)})</option>`).join('');
    const f = hoja(`<div class="x77-cab"><h3>Mover plata</h3><small>Pasá saldo de una cuenta a otra.</small></div>
      <label class="x77-lab">Desde<select id="xmA" class="x77-in">${op}</select></label>
      <label class="x77-lab">Hacia<select id="xmB" class="x77-in">${op}</select></label>
      <label class="x77-lab">Monto (en la moneda de «Desde»)<input id="xmM" class="x77-in" inputmode="decimal" placeholder="0"></label>
      <p class="x77-msg" id="xmE"></p><button type="button" class="x77-ok" id="xmG">Mover</button>`);
    const q = s => f.querySelector(s); q('#xmB').selectedIndex = 1;
    q('#xmG').addEventListener('click', () => {
      const a = L.find(x => String(x.id) === q('#xmA').value), b = L.find(x => String(x.id) === q('#xmB').value), m = parseImporte(q('#xmM').value);
      if (a === b) { q('#xmE').textContent = 'Elegí dos cuentas distintas.'; return; }
      if (!(m > 0) || m > a.saldo) { q('#xmE').textContent = 'Monto inválido o mayor al saldo.'; return; }
      let abono = m;
      if (a.moneda !== b.moneda) {
        if (!(cotiz() > 0)) { q('#xmE').textContent = 'Cargá primero la cotización del dólar.'; return; }
        abono = a.moneda === 'USD' ? m * cotiz() : m / cotiz();
      }
      a.saldo = Math.round((a.saldo - m) * 100) / 100; b.saldo = Math.round((b.saldo + abono) * 100) / 100;
      guardar(); f.cerrar(); volver(); toast('Movido: ' + fC({ saldo: m, moneda: a.moneda }) + ' a ' + b.nombre + '.');
    });
  }

  /* ---------- Tickets guardados ---------- */
  async function paginaTickets(c) {
    c.innerHTML = '<div class="x77-pg x77-tk"><p class="x77-nota">Acá quedan las fotos de tus tickets. También podés adjuntarlas desde «Anotar rápido» (el botón +).</p><div class="x77-grid" id="xtG">Cargando…</div><button type="button" class="x77-ok" id="xtN">📷 Sacar foto a un ticket</button></div>';
    const g = c.querySelector('#xtG');
    let ids = []; try { ids = (await fotoIds()) || []; } catch (e) {}
    const movs = D().movimientos;
    const lista = ids.map(i => movs.find(m => String(m.id) === String(i))).filter(Boolean).slice(0, 60);
    g.innerHTML = lista.length ? '' : '<p class="x77-vacio">Todavía no guardaste ningún ticket.</p>';
    for (const m of lista) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'x77-th';
      const blob = await fotoGet(m.id).catch(() => null); if (!blob) continue;
      b.innerHTML = `<img alt=""><span><b>${esc(m.nombre)}</b><small>${esc(m.fecha || '')} · ${fm(m.importe)}</small></span>`;
      b.querySelector('img').src = URL.createObjectURL(blob);
      b.addEventListener('click', () => verTicket(m.id));
      g.appendChild(b);
    }
    c.querySelector('#xtN').addEventListener('click', async () => {
      const file = await pedirFoto(); if (!file) return;
      let blob; try { blob = await reducirFoto(file); } catch (e) { toast('No pude leer esa foto.'); return; }
      const ult = movs.filter(m => m.tipo === 'gasto' && !m.ajuste).slice(0, 12);
      if (!ult.length) { toast('Primero anotá un gasto.'); return; }
      const f = hoja(`<div class="x77-cab"><h3>¿A qué gasto va?</h3><small>Elegí el movimiento de este ticket.</small></div><div class="x77-tabla">${ult.map(m => `<button type="button" class="x77-tr x77-btn" data-id="${esc(m.id)}"><span>${esc(m.nombre)}</span><b>${fm(m.importe)}</b><em>${esc(m.fecha || '')}</em></button>`).join('')}</div>`);
      f.querySelectorAll('.x77-btn').forEach(b => b.addEventListener('click', async () => { await fotoPut(b.dataset.id, blob); f.cerrar(); toast('Ticket guardado.'); paginaTickets(c); }));
    });
  }

  /* ---------- API ---------- */
  window.mftX = {
    pagina(cual) {
      const abrir = window.mftAbrirPagina; if (!abrir) return;
      if (cual === 'habitos') abrir('Resumen y hábitos', paginaHabitos);
      else if (cual === 'cuentas') abrir('Mis cuentas y dólares', paginaCuentas);
      else if (cual === 'tickets') abrir('Tickets guardados', paginaTickets);
      else if (cual === 'simulador') abrir('Simulador de deudas', paginaSimulador);
    },
    habitos: paginaHabitos, rapido: abrirRapido, interpretar, adivinarCategoria, simular: (extra) => { const dd = datosDeuda(); return dd ? { base: dd.reg.length, con: simular(dd, extra) } : null; }, procesarAportes, hormigas
  };

  function iniciar() {
    setTimeout(() => { try { procesarAportes(); post(); } catch (e) {} }, 1300);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { try { procesarAportes(); } catch (e) {} } });
    setInterval(() => { try { tarjetaSemana(); tarjetaComparar(); } catch (e) {} }, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();


/* === b79: ritmo de metas, buscador de movimientos, cierre del mes === */
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const fm = n => formato(Number(n) || 0);
  const pad = n => String(n).padStart(2, '0');
  const D = () => datos;
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const mesTxt = ym => { const [a, m] = ym.split('-').map(Number); return MESES[m - 1] + ' ' + a; };
  const sigMes = ym => { const [a, m] = ym.split('-').map(Number); return m === 12 ? (a + 1) + '-01' : a + '-' + pad(m + 1); };
  const antMes = ym => { const [a, m] = ym.split('-').map(Number); return m === 1 ? (a - 1) + '-12' : a + '-' + pad(m - 1); };
  const lsGet = (k, v) => { try { const x = localStorage.getItem(k); return x == null ? v : JSON.parse(x); } catch (e) { return v; } };
  const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  /* ---------- Ritmo de metas ---------- */
  window.mftRitmoMeta = function (m, largo) {
    const o = Number(m.objetivo) || 0, a = Number(m.ahorrado) || 0;
    if (!(o > 0) || a >= o) return '';
    if (!m.fecha || !fechaValida(m.fecha)) {
      return largo ? '<div class="dd-prog"><small>💡 Ponele una fecha a esta meta y te digo cuánto aportar por mes.</small></div>' : '';
    }
    const hoy = fechaLocal(), dif = diasEntre(hoy, m.fecha);
    if (dif < 0) return largo ? `<div class="dd-prog"><small class="x79-mal">La fecha ya pasó y faltan ${esc(fm(o - a))}. Podés editarla con una nueva.</small></div>` : '';
    const meses = Math.max(1, Math.ceil(dif / 30)), nec = Math.ceil((o - a) / meses);
    let est = '';
    const ini = String(m.creada || '').slice(0, 10);
    if (ini && fechaValida(ini)) {
      const tot = diasEntre(ini, m.fecha), tr = diasEntre(ini, hoy);
      if (tot > 14 && tr > 7) {
        const esp = Math.min(100, tr / tot * 100), real = a / o * 100;
        est = real >= esp + 5 ? 'adelantada' : real >= esp - 5 ? 'en ritmo' : 'atrasada';
      }
    }
    if (!largo) {
      return `<small class="x79-ritmo ${est === 'atrasada' ? 'mal' : 'ok'}">≈ ${esc(fm(nec))} por mes${est ? ' · ' + est : ''}</small>`;
    }
    if (!est) return '';
    const msg = { 'adelantada': 'Vas adelantada respecto de la fecha. ¡Muy bien!', 'en ritmo': 'Vas en ritmo para llegar a la fecha.', 'atrasada': 'Vas un poco atrasada: conviene subir el aporte mensual.' }[est];
    return `<div class="dd-prog"><small class="${est === 'atrasada' ? 'x79-mal' : 'x79-ok'}">${est === 'atrasada' ? '⚠️' : '✅'} ${msg}</small></div>`;
  };

  /* ---------- Buscador de movimientos ---------- */
  const B = { q: '', desde: '', hasta: '' };
  window.mftBusqActiva = () => !!(B.q || B.desde || B.hasta);
  window.mftBuscar = lista => {
    if (!window.mftBusqActiva()) return lista;
    const q = norm(B.q), partes = q.split(/\s+/).filter(Boolean);
    return lista.filter(m => {
      if (B.desde && (m.fechaISO || '') < B.desde) return false;
      if (B.hasta && (m.fechaISO || '') > B.hasta) return false;
      if (!partes.length) return true;
      const txt = norm([m.nombre, m.categoria, m.subcategoria, m.importe, formato(m.importe)].join(' '));
      return partes.every(w => txt.includes(w));
    });
  };
  function resumenBusqueda() {
    const el = document.getElementById('x79Res'); if (!el) return;
    if (!window.mftBusqActiva()) { el.textContent = ''; return; }
    const l = movimientosFiltrados();
    const g = l.filter(m => m.tipo === 'gasto').reduce((s, m) => s + (Number(m.importe) || 0), 0);
    const i = l.filter(m => m.tipo === 'ingreso').reduce((s, m) => s + (Number(m.importe) || 0), 0);
    el.innerHTML = `<b>${l.length}</b> ${l.length === 1 ? 'resultado' : 'resultados'}` + (g ? ` · gastos <b>${esc(fm(g))}</b>` : '') + (i ? ` · ingresos <b>${esc(fm(i))}</b>` : '');
  }
  function refrescar() { movimientosVisibles = 8; mostrarMovimientos(); resumenBusqueda(); }
  function armarBuscador() {
    const fl = document.getElementById('gsFiltros');
    if (!fl || document.getElementById('x79Bus')) return;
    const w = document.createElement('div');
    w.id = 'x79Bus'; w.className = 'x79-bus';
    w.innerHTML = `<div class="x79-caja"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
      <input id="x79Q" type="search" placeholder="Buscar: café, super, 3500…" autocomplete="off"><button type="button" id="x79F" aria-label="Filtrar por fechas">📅</button></div>
      <div class="x79-fechas" id="x79Fe" hidden><label>Desde<input type="date" id="x79D"></label><label>Hasta<input type="date" id="x79H"></label><button type="button" id="x79L">Limpiar</button></div>
      <p class="x79-res" id="x79Res"></p>`;
    fl.parentNode.insertBefore(w, fl);
    const q = s => w.querySelector(s);
    q('#x79Q').value = B.q; q('#x79D').value = B.desde; q('#x79H').value = B.hasta;
    q('#x79Fe').hidden = !(B.desde || B.hasta);
    q('#x79Q').addEventListener('input', e => { B.q = e.target.value; refrescar(); });
    q('#x79F').addEventListener('click', () => { const f = q('#x79Fe'); f.hidden = !f.hidden; });
    q('#x79D').addEventListener('change', e => { B.desde = e.target.value; refrescar(); });
    q('#x79H').addEventListener('change', e => { B.hasta = e.target.value; refrescar(); });
    q('#x79L').addEventListener('click', () => { B.q = B.desde = B.hasta = ''; q('#x79Q').value = q('#x79D').value = q('#x79H').value = ''; refrescar(); });
    resumenBusqueda();
  }
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('[data-filtro]')) setTimeout(resumenBusqueda, 30); }, true);

  /* ---------- Cierre del mes ---------- */
  function datosCierre(ym) {
    const d = D(), movs = d.movimientos.filter(m => (m.fechaISO || '').slice(0, 7) === ym && !m.ajuste);
    const gastos = movs.filter(m => m.tipo === 'gasto'), ing = movs.filter(m => m.tipo === 'ingreso');
    const sum = l => l.reduce((s, m) => s + (Number(m.importe) || 0), 0);
    const G = sum(gastos), I = sum(ing);
    const porCat = {}; gastos.forEach(m => { const k = m.categoria || 'Sin categoría'; porCat[k] = (porCat[k] || 0) + (Number(m.importe) || 0); });
    const top = Object.entries(porCat).sort((a, b) => b[1] - a[1]).slice(0, 3);
    const ant = antMes(ym);
    const Gant = d.movimientos.filter(m => (m.fechaISO || '').slice(0, 7) === ant && m.tipo === 'gasto' && !m.ajuste).reduce((s, m) => s + (Number(m.importe) || 0), 0);
    const aMetas = sum(movs.filter(m => m.tipo === 'reserva'));
    const lims = (d.presupuestos && d.presupuestos[ym]) || {};
    const cats = Object.keys(lims).filter(k => Number(lims[k]) > 0);
    const cumplidos = cats.filter(k => (porCat[k] || 0) <= Number(lims[k])).length;
    const dias = {}; gastos.forEach(m => { dias[m.fechaISO] = (dias[m.fechaISO] || 0) + (Number(m.importe) || 0); });
    const caro = Object.entries(dias).sort((a, b) => b[1] - a[1])[0];
    const diasSin = (() => { const [a, mm] = ym.split('-').map(Number); const n = new Date(a, mm, 0).getDate(); const hoy = fechaLocal(); let c = 0; for (let k = 1; k <= n; k++) { const iso = ym + '-' + pad(k); if (iso <= hoy && !dias[iso]) c++; } return c; })();
    return { ym, G, I, neto: I - G, tasa: I > 0 ? Math.round((I - G) / I * 100) : null, top, Gant, aMetas, cats: cats.length, cumplidos, caro, diasSin, n: movs.length };
  }
  function mensajeCierre(c) {
    if (!c.n) return 'Todavía no hay movimientos en este mes.';
    if (c.neto > 0 && c.tasa >= 20) return `¡Gran mes! Te quedó el ${c.tasa}% de lo que entró. Seguí así.`;
    if (c.neto > 0) return 'Cerraste en verde: gastaste menos de lo que ingresó. Buen trabajo.';
    if (c.neto === 0) return 'Mes justo: gastaste lo mismo que ingresó.';
    return 'Este mes gastaste más de lo que ingresó. No pasa nada: mirá la categoría que más pesó y probá un tope para el mes que viene.';
  }
  function textoCierre(c) {
    return `Cierre de ${mesTxt(c.ym)} · WalletRoutine\nIngresos: ${fm(c.I)}\nGastos: ${fm(c.G)}\nResultado: ${c.neto >= 0 ? '+' : '−'}${fm(Math.abs(c.neto))}` +
      (c.top.length ? '\nLo que más pesó: ' + c.top.map(([k, v]) => k + ' ' + fm(v)).join(', ') : '') +
      (c.aMetas ? '\nAportado a metas: ' + fm(c.aMetas) : '');
  }
  function htmlCierre(c) {
    const dl = c.Gant > 0 ? Math.round((c.G - c.Gant) / c.Gant * 100) : null;
    return `<div class="x77-kpi x79-res-kpi ${c.neto >= 0 ? 'pos' : 'neg'}"><span>Resultado del mes</span><b>${c.neto >= 0 ? '+' : '−'}${esc(fm(Math.abs(c.neto)))}</b><em>${esc(mensajeCierre(c))}</em></div>
      <div class="x79-dos"><div class="x77-kpi"><span>Ingresos</span><b>${esc(fm(c.I))}</b></div><div class="x77-kpi"><span>Gastos</span><b>${esc(fm(c.G))}</b>${dl == null ? '' : `<em class="${dl > 0 ? 'sube' : 'baja'}">${dl > 0 ? '▲' : dl < 0 ? '▼' : ''} ${Math.abs(dl)}% vs. ${esc(MESES[Number(antMes(c.ym).slice(5)) - 1])}</em>`}</div></div>
      ${c.top.length ? `<h4>Lo que más pesó</h4><div class="x77-tabla">${c.top.map(([k, v]) => `<div class="x77-tr"><span>${esc(emojiCategoria(k))} ${esc(k)}</span><b>${esc(fm(v))}</b><em>${c.G ? Math.round(v / c.G * 100) : 0}%</em></div>`).join('')}</div>` : ''}
      <h4>Tu mes en datos</h4><div class="x77-tabla">
        ${c.cats ? `<div class="x77-tr"><span>🎯 Presupuestos cumplidos</span><b>${c.cumplidos} de ${c.cats}</b><em></em></div>` : ''}
        <div class="x77-tr"><span>🐷 Aportado a metas</span><b>${esc(fm(c.aMetas))}</b><em></em></div>
        <div class="x77-tr"><span>🌿 Días sin gastar</span><b>${c.diasSin}</b><em></em></div>
        ${c.caro ? `<div class="x77-tr"><span>📅 Día más caro</span><b>${esc(fm(c.caro[1]))}</b><em>${c.caro[0].slice(8, 10)}/${c.caro[0].slice(5, 7)}</em></div>` : ''}
      </div>
      <button type="button" class="x77-ok" id="x79Sh">Compartir resumen</button>
      <button type="button" class="x77-sec x79-pdf" id="x79Pdf">📄 Descargar PDF del mes</button>`;
  }
  function paginaCierre(c, ym) {
    const hoy = fechaLocal().slice(0, 7);
    ym = ym || (Number(fechaLocal().slice(8, 10)) <= 3 ? antMes(hoy) : hoy);
    const d = datosCierre(ym);
    c.innerHTML = `<div class="x77-pg"><div class="x79-nav"><button type="button" id="x79P" aria-label="Mes anterior">‹</button><b>${esc(mesTxt(ym))}${ym === hoy ? ' (en curso)' : ''}</b><button type="button" id="x79N" aria-label="Mes siguiente" ${ym >= hoy ? 'disabled' : ''}>›</button></div>${htmlCierre(d)}</div>`;
    c.querySelector('#x79P').addEventListener('click', () => paginaCierre(c, antMes(ym)));
    c.querySelector('#x79N').addEventListener('click', () => { if (ym < hoy) paginaCierre(c, sigMes(ym)); });
    c.querySelector('#x79Pdf').addEventListener('click', () => window.mftPDF && window.mftPDF(ym));
    c.querySelector('#x79Sh').addEventListener('click', async () => {
      const t = textoCierre(d);
      try { if (navigator.share) { await navigator.share({ text: t }); return; } } catch (e) { return; }
      try { await navigator.clipboard.writeText(t); alert('Resumen copiado.'); } catch (e) { prompt('Copiá el resumen:', t); }
    });
  }
  const p0 = window.mftX && window.mftX.pagina;
  if (window.mftX) window.mftX.pagina = function (cual) {
    if (cual === 'cierre') return window.mftAbrirPagina && window.mftAbrirPagina('Cierre del mes', c => paginaCierre(c));
    return p0 && p0.apply(this, arguments);
  };

  // Tarjeta en Inicio: últimos 2 días del mes y primeros 3 del siguiente
  function tarjetaCierre() {
    const hoy = fechaLocal(), dia = Number(hoy.slice(8, 10));
    const [a, m] = hoy.split('-').map(Number), ult = new Date(a, m, 0).getDate();
    let ym = null;
    if (dia >= ult - 1) ym = hoy.slice(0, 7); else if (dia <= 3) ym = antMes(hoy.slice(0, 7));
    let el = document.getElementById('mftCierre');
    if (!ym || lsGet('mftCierreOk', '') === ym || !datosCierre(ym).n) { if (el) el.remove(); return; }
    const ref = document.getElementById('mftSemana') || document.getElementById('inicioTarjetas') || document.getElementById('rtHero');
    if (!ref || !ref.parentNode) return;
    if (el && el.dataset.ym === ym && el.parentNode === ref.parentNode) return;
    if (el) el.remove();
    const c = datosCierre(ym);
    el = document.createElement('div'); el.id = 'mftCierre'; el.dataset.ym = ym; el.className = 'x77-card x79-cierre';
    el.innerHTML = `<div class="x77-semcab"><b>📆 Cierre de ${esc(MESES[Number(ym.slice(5)) - 1])}</b><button type="button" aria-label="Cerrar">✕</button></div>
      <p class="x77-linea">${c.neto >= 0 ? 'Resultado: <b>+' : 'Resultado: <b>−'}${esc(fm(Math.abs(c.neto)))}</b>. ${esc(mensajeCierre(c))}</p><button type="button" class="x77-link">Ver el cierre completo ›</button>`;
    el.querySelector('.x77-semcab button').addEventListener('click', () => { lsSet('mftCierreOk', ym); el.remove(); });
    el.querySelector('.x77-link').addEventListener('click', () => window.mftX.pagina('cierre'));
    ref.parentNode.insertBefore(el, ref);
  }
  setInterval(() => { try { armarBuscador(); tarjetaCierre(); } catch (e) {} }, 1500);
})();


/* === b80: cuentas asignadas, deshacer, presupuesto semanal, PDF === */
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fm = n => formato(Number(n) || 0);
  const pad = n => String(n).padStart(2, '0');
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const mesTxt = ym => { const [a, m] = ym.split('-').map(Number); return MESES[m - 1] + ' ' + a; };

  /* ---------- Cuentas asignadas ---------- */
  const EFECTO = { gasto: -1, ingreso: 1, reserva: -1, retiro: 1 };
  window.mftCuentasARS = () => (datos.cuentas || []).filter(c => c.moneda !== 'USD');
  const cuentaPorId = id => (datos.cuentas || []).find(c => String(c.id) === String(id));
  window.mftCuentaTxt = m => { const c = m && m.cuenta ? cuentaPorId(m.cuenta) : null; return c ? ' · 👛 ' + esc(c.nombre) : ''; };

  const rm0 = window.registrarMovimiento;
  window.registrarMovimiento = function () {
    const id = rm0.apply(this, arguments);
    try {
      const c = cuentaPorId(window.mftCuentaTemp || datos.cuentaDef);
      if (c && c.moneda !== 'USD') {
        const m = datos.movimientos.find(x => x.id === id);
        if (m) { m.cuenta = c.id; m.cuentaOk = false; }
      }
    } catch (e) { /* nada */ }
    return id;
  };
  function aplicarCuentas() {
    if (!Array.isArray(datos.cuentas) || !datos.cuentas.length) return;
    datos.movimientos.forEach(m => {
      if (!m.cuenta) return;
      const c = cuentaPorId(m.cuenta); if (!c) return;
      const sg = EFECTO[m.tipo];
      if (m.ajuste || m.soloRegistro || !sg) { m.cuentaOk = true; m.cuentaImp = 0; return; }
      const imp = Number(m.importe) || 0, prev = m.cuentaOk ? (Number(m.cuentaImp) || 0) : 0;
      if (!m.cuentaOk || prev !== imp) { c.saldo = redondear((Number(c.saldo) || 0) + sg * (imp - prev)); m.cuentaOk = true; m.cuentaImp = imp; }
    });
  }
  const g1 = window.guardar;
  window.guardar = function () { try { aplicarCuentas(); } catch (e) { /* nada */ } return g1.apply(this, arguments); };

  /* ---------- Deshacer ---------- */
  window.mftSnap = () => JSON.stringify(datos);
  function restaurar(snap) {
    const o = JSON.parse(snap);
    Object.keys(datos).forEach(k => delete datos[k]);
    Object.assign(datos, o);
    guardar();
  }
  window.mftDeshacerToast = function (msg, snap, extra) {
    document.querySelectorAll('.x80-undo').forEach(e => e.remove());
    const t = document.createElement('div');
    t.className = 'x80-undo';
    t.innerHTML = `<span>${esc(msg)}</span><button type="button">Deshacer</button>`;
    document.body.appendChild(t);
    requestAnimationFrame(() => t.classList.add('ver'));
    const quitar = () => { t.classList.remove('ver'); setTimeout(() => t.remove(), 250); };
    t.querySelector('button').addEventListener('click', () => { try { restaurar(snap); if (extra) extra(); } catch (e) {} quitar(); });
    setTimeout(quitar, 7000);
  };
  const el0 = window.eliminarMovimiento;
  window.eliminarMovimiento = function (id) {
    const snap = JSON.stringify(datos), n = datos.movimientos.length;
    const m = datos.movimientos.find(x => String(x.id) === String(id));
    const r = el0.apply(this, arguments);
    if (m && datos.movimientos.length < n) {
      try {
        const c = m.cuenta ? cuentaPorId(m.cuenta) : null, sg = EFECTO[m.tipo];
        if (c && m.cuentaOk && m.cuentaImp && sg) { c.saldo = redondear((Number(c.saldo) || 0) - sg * m.cuentaImp); guardar(); }
      } catch (e) { /* nada */ }
      window.mftDeshacerToast('Movimiento eliminado: ' + m.nombre, snap);
    }
    return r;
  };

  /* ---------- Presupuesto por semana ---------- */
  const isoDe = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  function lunesDe(iso) { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return isoDe(d); }
  function htmlSemanal() {
    const hoy = fechaLocal(), ym = hoy.slice(0, 7), [a, m] = ym.split('-').map(Number);
    const dm = new Date(a, m, 0).getDate(), dia = Number(hoy.slice(8, 10));
    const lims = (datos.presupuestos && datos.presupuestos[ym]) || {};
    const cats = Object.keys(lims).filter(k => Number(lims[k]) > 0);
    if (!cats.length) return '<p class="x77-vacio">Cargá presupuestos en «Presupuestos mensuales» y acá ves cómo vas semana a semana.</p>';
    const lunes = lunesDe(hoy), gm = gastosPorCategoria(ym);
    const gs = {};
    datos.movimientos.filter(x => x.tipo === 'gasto' && !x.ajuste && x.fechaISO >= lunes && x.fechaISO <= hoy).forEach(x => { const k = x.categoria || 'Sin categoría'; gs[k] = (gs[k] || 0) + (Number(x.importe) || 0); });
    const filas = cats.map(k => {
      const lim = Number(lims[k]), g = Number(gm[k]) || 0, esp = lim * dia / dm, sem = Math.round(lim * 7 / dm), gw = gs[k] || 0;
      const est = g > lim ? 'pasado' : g > esp * 1.1 && g > lim * 0.15 ? 'rapido' : 'bien';
      return { k, lim, g, esp, sem, gw, est, p: g / lim };
    }).sort((x, y) => y.p - x.p).slice(0, 6);
    return '<div class="x80-sem">' + filas.map(f => {
      const pw = f.sem ? Math.min(100, Math.round(f.gw / f.sem * 100)) : 0;
      const msg = f.est === 'pasado' ? 'Ya te pasaste del mes' : f.est === 'rapido' ? 'Vas más rápido de lo esperado' : 'Vas bien de ritmo';
      return `<div class="x80-it x80-${f.est}"><div class="x80-t"><span>${esc(emojiCategoria(f.k))} ${esc(f.k)}</span><b>${esc(fm(f.gw))} <small>de ≈${esc(fm(f.sem))} esta semana</small></b></div>
        <div class="x80-bar"><i style="width:${pw}%"></i></div><small>${msg} · mes: ${Math.round(f.p * 100)}% usado (ritmo esperado ${Math.round(f.esp / f.lim * 100)}%)</small></div>`;
    }).join('') + '</div>';
  }
  const pg0 = window.mftX && window.mftX.pagina;
  if (window.mftX) window.mftX.pagina = function (cual) {
    if (cual === 'habitos' && window.mftAbrirPagina && window.mftX.habitos) {
      return window.mftAbrirPagina('Resumen y hábitos', c => { window.mftX.habitos(c); const pgc = c.querySelector('.x77-pg'); if (pgc) pgc.insertAdjacentHTML('afterbegin', '<h4>🗓️ Presupuesto de esta semana</h4>' + htmlSemanal()); });
    }
    return pg0.apply(this, arguments);
  };
  function tarjetaSemanal() {
    const sec = document.getElementById('pantallaEstadisticas'); if (!sec) return;
    let el = document.getElementById('mftSemanal');
    const h = htmlSemanal(), firma = h.length + ':' + (h.match(/\d+%/g) || []).join('');
    if (el && el.dataset.f === firma && el.parentNode === sec) return;
    if (el) el.remove();
    el = document.createElement('div'); el.id = 'mftSemanal'; el.dataset.f = firma; el.className = 'x77-card';
    el.innerHTML = '<h4>🗓️ Presupuesto de esta semana</h4>' + h;
    const comp = document.getElementById('mftComp');
    if (comp && comp.parentNode === sec) sec.insertBefore(el, comp); else sec.appendChild(el);
  }
  setInterval(() => { try { tarjetaSemanal(); } catch (e) {} }, 1600);

  /* ---------- PDF ---------- */
  const W = 595, H = 842, MX = 40;
  const wTxt = (t, sz, neg) => { let w = 0; for (const c of String(t)) w += /[0-9]/.test(c) ? 0.556 : /[ .,:;'|!il]/.test(c) ? 0.28 : /[mMW]/.test(c) ? 0.85 : /[A-Z]/.test(c) ? 0.67 : 0.52; return w * sz * (neg ? 1.06 : 1); };
  const lat = t => String(t == null ? '' : t).replace(/[−–—]/g, '-').replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/…/g, '...').replace(/[^\x20-\x7E\u00A0-\u00FF]/g, '').replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
  function recorte(t, sz, max, neg) { t = String(t); if (wTxt(t, sz, neg) <= max) return t; while (t.length > 1 && wTxt(t + '...', sz, neg) > max) t = t.slice(0, -1); return t + '...'; }
  function armarPDF(ym) {
    const movs = datos.movimientos.filter(m => (m.fechaISO || '').slice(0, 7) === ym && !m.ajuste).slice().sort((a, b) => a.fechaISO < b.fechaISO ? -1 : a.fechaISO > b.fechaISO ? 1 : 0);
    const gastos = movs.filter(m => m.tipo === 'gasto'), ings = movs.filter(m => m.tipo === 'ingreso');
    const sum = l => l.reduce((s, m) => s + (Number(m.importe) || 0), 0);
    const G = sum(gastos), I = sum(ings), neto = I - G;
    const porCat = {}; gastos.forEach(m => { const k = m.categoria || 'Sin categoría'; porCat[k] = (porCat[k] || 0) + (Number(m.importe) || 0); });
    const cats = Object.entries(porCat).sort((a, b) => b[1] - a[1]).slice(0, 8);
    const pags = []; let cur = null, y = 0;
    const nueva = () => { cur = []; pags.push(cur); y = H - 50; };
    const txt = (x, yy, t, sz, bold, col, der) => { const w = wTxt(t, sz, bold); const xx = der ? x - w : x; cur.push(`BT /${bold ? 'F2' : 'F1'} ${sz} Tf ${col || '0.11 0.10 0.26'} rg ${xx.toFixed(1)} ${yy.toFixed(1)} Td (${lat(t)}) Tj ET`); };
    const rect = (x, yy, w, h, col) => cur.push(`${col} rg ${x} ${yy} ${w} ${h} re f`);
    nueva();
    rect(0, H - 92, W, 92, '0.26 0.22 0.79');
    txt(MX, H - 48, 'WalletRoutine', 22, true, '1 1 1');
    txt(MX, H - 72, 'Resumen de ' + mesTxt(ym), 13, false, '0.86 0.86 1');
    y = H - 130;
    const caja = (x, tit, val, col) => { rect(x, y - 44, 163, 54, '0.93 0.93 0.98'); txt(x + 12, y - 8, tit, 9, false, '0.42 0.42 0.56'); txt(x + 12, y - 30, val, 15, true, col); };
    caja(MX, 'INGRESOS', fm(I), '0.08 0.5 0.29'); caja(MX + 176, 'GASTOS', fm(G), '0.75 0.22 0.17'); caja(MX + 352, 'RESULTADO', (neto >= 0 ? '+' : '-') + fm(Math.abs(neto)), neto >= 0 ? '0.08 0.5 0.29' : '0.75 0.22 0.17');
    y -= 78;
    if (cats.length) {
      txt(MX, y, 'En qué gastaste', 12, true); y -= 20;
      cats.forEach(([k, v]) => {
        const p = G ? v / G : 0;
        txt(MX, y, recorte(k, 10, 170), 10, false); rect(MX + 180, y - 2, 200, 8, '0.9 0.9 0.96'); rect(MX + 180, y - 2, Math.max(2, 200 * p), 8, '0.36 0.36 0.94');
        txt(MX + 515, y, fm(v), 10, true, null, true); txt(MX + 440, y, Math.round(p * 100) + '%', 9, false, '0.42 0.42 0.56', true); y -= 17;
      });
      y -= 12;
    }
    const cab = () => { rect(MX, y - 6, W - 2 * MX, 20, '0.93 0.93 0.98'); txt(MX + 8, y, 'Fecha', 9, true); txt(MX + 62, y, 'Descripción', 9, true); txt(MX + 290, y, 'Categoría', 9, true); txt(W - MX - 8, y, 'Importe', 9, true, null, true); y -= 24; };
    txt(MX, y, 'Movimientos (' + movs.length + ')', 12, true); y -= 24; cab();
    movs.forEach((m, i) => {
      if (y < 60) { nueva(); y = H - 50; cab(); }
      if (i % 2) rect(MX, y - 5, W - 2 * MX, 17, '0.98 0.98 1');
      const ing = m.tipo === 'ingreso', col = ing ? '0.08 0.5 0.29' : m.tipo === 'gasto' ? '0.75 0.22 0.17' : '0.3 0.3 0.45';
      txt(MX + 8, y, m.fechaISO.slice(8, 10) + '/' + m.fechaISO.slice(5, 7), 9, false);
      txt(MX + 62, y, recorte(m.nombre, 9, 215), 9, false);
      txt(MX + 290, y, recorte(m.categoria || (ing ? 'Ingreso' : m.tipo === 'reserva' ? 'Meta' : ''), 9, 130), 9, false, '0.42 0.42 0.56');
      txt(W - MX - 8, y, (ing ? '+' : m.tipo === 'gasto' ? '-' : '') + fm(m.importe), 9, true, col, true);
      y -= 17;
    });
    if (!movs.length) { txt(MX, y, 'Este mes no tiene movimientos.', 10, false, '0.42 0.42 0.56'); }
    // armado binario
    const objs = [];
    const add = s => { objs.push(s); return objs.length; };
    add('<< /Type /Catalog /Pages 2 0 R >>');
    add(null); // pages placeholder
    add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    const hojas = [];
    pags.forEach((p, i) => {
      p.push(`BT /F1 8 Tf 0.5 0.5 0.62 rg ${MX} 24 Td (WalletRoutine - página ${i + 1} de ${pags.length}) Tj ET`);
      const cont = p.join('\n');
      const c = add(`<< /Length ${cont.length} >>\nstream\n${cont}\nendstream`);
      hojas.push(add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${c} 0 R >>`));
    });
    objs[1] = `<< /Type /Pages /Kids [${hojas.map(h => h + ' 0 R').join(' ')}] /Count ${hojas.length} >>`;
    let out = '%PDF-1.4\n'; const off = [];
    objs.forEach((o, i) => { off.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
    const xr = out.length;
    out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + off.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('');
    out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF`;
    const u = new Uint8Array(out.length); for (let i = 0; i < out.length; i++) u[i] = out.charCodeAt(i) & 255;
    return { bytes: u, n: movs.length };
  }
  window.mftPDFBytes = armarPDF;
  window.mftPDF = function (ym) {
    ym = ym || fechaLocal().slice(0, 7);
    const r = armarPDF(ym);
    if (!r.n) { alert('Ese mes todavía no tiene movimientos.'); return; }
    const nombre = 'walletroutine-' + ym + '.pdf';
    const descargar = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([r.bytes], { type: 'application/pdf' })); a.download = nombre; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1500); };
    try {
      const f = new File([r.bytes], nombre, { type: 'application/pdf' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: 'WalletRoutine ' + ym }).catch(e => { if (!e || e.name !== 'AbortError') descargar(); }); return; }
    } catch (e) { /* descarga */ }
    descargar();
  };
})();
