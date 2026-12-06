import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  actividadesDeCategorias,
  alternarCategoria,
  alternarElemento,
  construirPayload,
  correoInicial,
  errorPropuesta,
  pasoEsValido,
  respuestasIniciales,
  TIPOS_CORREO,
} from './onboardingReglas.js';
import {
  normalizarTelefono,
  validarFechaNacimientoNuevoUsuario,
  validarTelefono,
} from './validacionRegistro.js';

const actividades = [
  { id: 10, id_categoria: 1, nombre: 'Fútbol' },
  { id: 11, id_categoria: 1, nombre: 'Voleibol' },
  { id: 40, id_categoria: 4, nombre: 'Programación' },
];

test('la propuesta válida no genera error y la inválida explica el motivo', () => {
  assert.equal(errorPropuesta('Club de robótica'), null);
  assert.equal(errorPropuesta(''), null);
  assert.match(errorPropuesta('ab'), /entre 3 y 80/);
  assert.match(errorPropuesta('a'.repeat(81)), /entre 3 y 80/);
  assert.match(errorPropuesta('<b>club</b>'), /no permitidos/);
  assert.match(errorPropuesta('1234'), /no permitidos/);
});

test('alternarElemento agrega y quita sin mutar la lista original', () => {
  const original = [1, 2];
  assert.deepEqual(alternarElemento(original, 3), [1, 2, 3]);
  assert.deepEqual(alternarElemento(original, 1), [2]);
  assert.deepEqual(original, [1, 2]);
});

test('al desmarcar una categoría se quitan sus actividades y se informa cuántas', () => {
  const respuestas = { ...respuestasIniciales(), categorias: [1, 4], actividades: [10, 40] };
  const resultado = alternarCategoria(respuestas, 1, actividades);
  assert.deepEqual(resultado.categorias, [4]);
  assert.deepEqual(resultado.actividades, [40]);
  assert.equal(resultado.quitadas, 1);
});

test('al marcar una categoría no se alteran las actividades', () => {
  const respuestas = { ...respuestasIniciales(), categorias: [4], actividades: [40] };
  const resultado = alternarCategoria(respuestas, 1, actividades);
  assert.deepEqual(resultado.categorias, [4, 1]);
  assert.deepEqual(resultado.actividades, [40]);
  assert.equal(resultado.quitadas, 0);
});

test('actividadesDeCategorias devuelve solo las de las categorías seleccionadas', () => {
  assert.deepEqual(actividadesDeCategorias(actividades, [4]).map((a) => a.nombre), ['Programación']);
  assert.deepEqual(actividadesDeCategorias(actividades, []), []);
});

test('el correo inicia desactivado con todos los tipos apagados', () => {
  const correo = correoInicial();
  assert.equal(correo.activo, false);
  assert.equal(correo.frecuencia, 'inmediata');
  assert.ok(TIPOS_CORREO.every((tipo) => correo.tipos[tipo] === false));
});

test('construirPayload envía los cinco tipos aunque el usuario solo haya tocado uno', () => {
  const respuestas = { ...respuestasIniciales(), correo: { ...correoInicial(), tipos: { eventos: true } } };
  const payload = construirPayload(respuestas, 'onboarding');
  assert.deepEqual(Object.keys(payload.correo.tipos).sort(), [...TIPOS_CORREO].sort());
  assert.equal(payload.correo.tipos.eventos, true);
  assert.equal(payload.correo.tipos.noticias, false);
  assert.equal(payload.correo.activo, false);
});

test('construirPayload conserva las selecciones de correo con el interruptor apagado', () => {
  const respuestas = {
    ...respuestasIniciales(),
    correo: { activo: false, frecuencia: 'semanal', tipos: { ...correoInicial().tipos, mis_clubes: true } },
  };
  const payload = construirPayload(respuestas, 'perfil');
  assert.equal(payload.correo.activo, false);
  assert.equal(payload.correo.frecuencia, 'semanal');
  assert.equal(payload.correo.tipos.mis_clubes, true);
});

test('construirPayload omite la propuesta vacía y limpia la no vacía', () => {
  assert.deepEqual(construirPayload(respuestasIniciales(), 'onboarding').propuestas, []);
  const conTexto = { ...respuestasIniciales(), propuesta: '  Club   de ajedrez ' };
  assert.deepEqual(construirPayload(conTexto, 'onboarding').propuestas, ['Club de ajedrez']);
});

test('construirPayload normaliza teléfono y usa null cuando no se responde el género', () => {
  const payload = construirPayload({ ...respuestasIniciales(), telefono: '(981) 123-4567' }, 'onboarding');
  assert.equal(payload.telefono_contacto, '9811234567');
  assert.equal(construirPayload(respuestasIniciales(), 'onboarding').genero, null);
});

describe('validación de fecha de nacimiento para nuevo usuario', () => {
  const ref = new Date('2026-11-29T12:00:00Z');

  test('acepta 11 y 100 años por año calendario, incluso si aún no cumple años', () => {
    assert.equal(validarFechaNacimientoNuevoUsuario('2015-12-31', ref), '');
    assert.equal(validarFechaNacimientoNuevoUsuario('1926-01-01', ref), '');
  });

  test('rechaza edades fuera de rango por año calendario', () => {
    assert.match(validarFechaNacimientoNuevoUsuario('2016-01-01', ref), /entre 11 y 100/);
    assert.match(validarFechaNacimientoNuevoUsuario('1925-12-31', ref), /entre 11 y 100/);
  });

  test('rechaza fechas inválidas o futuras', () => {
    assert.match(validarFechaNacimientoNuevoUsuario('', ref), /Selecciona/);
    assert.match(validarFechaNacimientoNuevoUsuario('2025-02-30', ref), /válida/);
    assert.match(validarFechaNacimientoNuevoUsuario('2026-11-30', ref), /futura/);
  });
});

describe('validación de teléfono', () => {
  test('normaliza espacios, guiones y paréntesis a 10 dígitos', () => {
    assert.equal(normalizarTelefono('(981) 123-4567'), '9811234567');
    assert.equal(normalizarTelefono('981 123 4567'), '9811234567');
    assert.equal(normalizarTelefono('981-123-4567'), '9811234567');
  });

  test('acepta vacío opcional y rechaza inválidos', () => {
    assert.equal(validarTelefono('', { requerido: false }), '');
    assert.equal(validarTelefono(null, { requerido: false }), '');
    assert.match(validarTelefono('', { requerido: true }), /Ingresa/);
    assert.match(validarTelefono('12345', { requerido: true }), /10 dígitos/);
    assert.match(validarTelefono('abcdefghij', { requerido: true }), /10 dígitos/);
    assert.equal(validarTelefono('(981) 123-4567', { requerido: true }), '');
  });
});

describe('pasoEsValido', () => {
  const base = () => respuestasIniciales();

  test('paso 1 exige al menos una categoría', () => {
    assert.equal(pasoEsValido(1, base()), false);
    assert.equal(pasoEsValido(1, { ...base(), categorias: [1] }), true);
  });

  test('paso 2 acepta actividad o propuesta válida, rechaza vacío', () => {
    assert.equal(pasoEsValido(2, base()), false);
    assert.equal(pasoEsValido(2, { ...base(), actividades: [10] }), true);
    assert.equal(pasoEsValido(2, { ...base(), propuesta: 'Club de robótica' }), true);
    assert.equal(pasoEsValido(2, { ...base(), propuesta: 'ab' }), false);
  });

  test('paso 3 exige al menos una motivación', () => {
    assert.equal(pasoEsValido(3, base()), false);
    assert.equal(pasoEsValido(3, { ...base(), motivaciones: [1] }), true);
  });

  test('paso 4 exige una selección explícita, incluido prefiero no responder', () => {
    assert.equal(pasoEsValido(4, base()), false);
    assert.equal(pasoEsValido(4, { ...base(), genero: 'prefiero_no_responder' }), true);
    assert.equal(pasoEsValido(4, { ...base(), genero: 'mujer' }), true);
  });

  test('paso 5 exige licenciatura', () => {
    assert.equal(pasoEsValido(5, base()), false);
    assert.equal(pasoEsValido(5, { ...base(), licenciatura: 3 }), true);
  });

  test('paso 6 exige fecha de nacimiento válida en rango 11-100 por año', () => {
    const anio = new Date().getFullYear();
    assert.equal(pasoEsValido(6, base()), false);
    assert.equal(pasoEsValido(6, { ...base(), fechaNacimiento: `${anio - 11}-01-01` }), true);
    assert.equal(pasoEsValido(6, { ...base(), fechaNacimiento: `${anio - 10}-01-01` }), false);
    assert.equal(pasoEsValido(6, { ...base(), fechaNacimiento: `${anio - 101}-01-01` }), false);
  });

  test('paso 7 exige disposición', () => {
    assert.equal(pasoEsValido(7, base()), false);
    assert.equal(pasoEsValido(7, { ...base(), disposicion: 'no' }), true);
  });

  test('paso 8 exige teléfono de 10 dígitos, aceptando formato normalizable', () => {
    assert.equal(pasoEsValido(8, base()), false);
    assert.equal(pasoEsValido(8, { ...base(), telefono: '9811234567' }), true);
    assert.equal(pasoEsValido(8, { ...base(), telefono: '(981) 123-4567' }), true);
    assert.equal(pasoEsValido(8, { ...base(), telefono: '12345' }), false);
  });

  test('paso 9 exige actividades de responsable solo si aplica', () => {
    assert.equal(pasoEsValido(9, { ...base(), disposicion: 'no' }), true);
    assert.equal(pasoEsValido(9, { ...base(), disposicion: 'responsable' }), false);
    assert.equal(pasoEsValido(9, { ...base(), disposicion: 'responsable', actividadesResponsable: [10] }), true);
  });

  test('paso 10 exige decisión explícita sobre correos', () => {
    assert.equal(pasoEsValido(10, base()), false);
    assert.equal(pasoEsValido(10, { ...base(), correo: { ...correoInicial(), decision: 'rechazar' } }), true);
    assert.equal(pasoEsValido(10, { ...base(), correo: { ...correoInicial(), decision: 'aceptar' } }), false);
    assert.equal(pasoEsValido(10, { ...base(), correo: { ...correoInicial(), decision: 'aceptar', tipos: { ...correoInicial().tipos, eventos: true } } }), true);
  });
});
