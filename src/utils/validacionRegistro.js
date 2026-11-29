// Reglas puras de validación para registro de nuevos usuarios.
// Se comparten entre UI y pruebas; el backend mantiene su propia validación autoritativa.

export const EDAD_MINIMA_REGISTRO = 11;
export const EDAD_MAXIMA_REGISTRO = 100;
export const LONGITUD_TELEFONO = 10;

const RE_FECHA_ISO = /^\d{4}-\d{2}-\d{2}$/;
const RE_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizarCorreo(valor) {
  return String(valor ?? '').trim().toLowerCase();
}

export function validarCorreo(valor, { dominiosPermitidos } = {}) {
  const correo = normalizarCorreo(valor);
  if (!correo) return 'Ingresa tu correo institucional.';
  if (!RE_CORREO.test(correo)) return 'Ingresa un correo electrónico válido.';
  if (Array.isArray(dominiosPermitidos) && dominiosPermitidos.length > 0) {
    const permitido = dominiosPermitidos.some((dominio) => correo.endsWith(`@${dominio}`));
    if (!permitido) return `Usa un correo ${dominiosPermitidos.map((d) => `@${d}`).join(' o ')}.`;
  }
  return '';
}

export function esFechaCalendarioValida(valor) {
  if (typeof valor !== 'string' || !RE_FECHA_ISO.test(valor)) return false;
  const [anio, mes, dia] = valor.split('-').map(Number);
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  return fecha.getUTCFullYear() === anio && fecha.getUTCMonth() === mes - 1 && fecha.getUTCDate() === dia;
}

export function obtenerAnioReferencia(fechaReferencia = new Date()) {
  if (fechaReferencia instanceof Date && !Number.isNaN(fechaReferencia.getTime())) {
    return fechaReferencia.getFullYear();
  }
  if (typeof fechaReferencia === 'string' && RE_FECHA_ISO.test(fechaReferencia)) {
    return Number(fechaReferencia.slice(0, 4));
  }
  const fecha = new Date(fechaReferencia);
  return Number.isNaN(fecha.getTime()) ? new Date().getFullYear() : fecha.getFullYear();
}

export function calcularEdadPorAnio(fechaNacimiento, fechaReferencia = new Date()) {
  if (!esFechaCalendarioValida(fechaNacimiento)) return null;
  const anioNacimiento = Number(fechaNacimiento.slice(0, 4));
  const anioReferencia = obtenerAnioReferencia(fechaReferencia);
  return anioReferencia - anioNacimiento;
}

export function validarFechaNacimientoNuevoUsuario(valor, fechaReferencia = new Date()) {
  const fecha = typeof valor === 'string' ? valor.trim() : '';
  if (!fecha) return 'Selecciona tu fecha de nacimiento.';
  if (!esFechaCalendarioValida(fecha)) return 'Ingresa una fecha de nacimiento válida.';

  const hoy = fechaReferencia instanceof Date ? fechaReferencia : new Date(fechaReferencia);
  const hoyIso = Number.isNaN(hoy.getTime())
    ? new Date().toISOString().slice(0, 10)
    : `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
  if (fecha > hoyIso) return 'La fecha de nacimiento no puede ser futura.';

  const edadAnio = calcularEdadPorAnio(fecha, hoy);
  if (edadAnio == null) return 'Ingresa una fecha de nacimiento válida.';
  if (edadAnio < EDAD_MINIMA_REGISTRO || edadAnio > EDAD_MAXIMA_REGISTRO) {
    return `La fecha de nacimiento debe corresponder a una edad entre ${EDAD_MINIMA_REGISTRO} y ${EDAD_MAXIMA_REGISTRO} años.`;
  }
  return '';
}

export function obtenerRangoFechaNacimiento(fechaReferencia = new Date()) {
  const hoy = fechaReferencia instanceof Date && !Number.isNaN(fechaReferencia.getTime())
    ? fechaReferencia
    : new Date();
  const anio = hoy.getFullYear();
  // Regla por año calendario: se acepta quien cumple la edad durante el año actual.
  const max = `${anio - EDAD_MINIMA_REGISTRO}-12-31`;
  const min = `${anio - EDAD_MAXIMA_REGISTRO}-01-01`;
  const hoyIso = `${anio}-${String(hoy.getMonth() + 1).padStart(2, '0')}-${String(hoy.getDate()).padStart(2, '0')}`;
  return { min, max: max < hoyIso ? max : hoyIso };
}

export function normalizarTelefono(valor) {
  return String(valor ?? '').replace(/\D/g, '').slice(0, LONGITUD_TELEFONO);
}

export function formatearTelefonoEntrada(valor) {
  const digitos = normalizarTelefono(valor);
  if (digitos.length <= 3) return digitos;
  if (digitos.length <= 6) return `(${digitos.slice(0, 3)}) ${digitos.slice(3)}`;
  return `(${digitos.slice(0, 3)}) ${digitos.slice(3, 6)}-${digitos.slice(6, 10)}`;
}

export function validarTelefono(valor, { requerido = false } = {}) {
  const crudo = String(valor ?? '').trim();
  const digitos = normalizarTelefono(crudo);
  if (!digitos) {
    if (!requerido) return '';
    return crudo ? `El teléfono debe tener ${LONGITUD_TELEFONO} dígitos.` : 'Ingresa tu número de teléfono.';
  }
  if (digitos.length !== LONGITUD_TELEFONO) {
    return `El teléfono debe tener ${LONGITUD_TELEFONO} dígitos.`;
  }
  return '';
}
