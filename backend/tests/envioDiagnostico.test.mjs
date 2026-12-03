import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { diagnosticarEnvio } from '../lib/envioDiagnostico.js';

function capturar(accion) {
  const original = console.info;
  const registros = [];
  console.info = (prefijo, dato) => {
    registros.push({ prefijo, registro: JSON.parse(dato) });
  };
  try {
    accion();
    return registros;
  } finally {
    console.info = original;
  }
}

function crearRespuesta(codigo = 201) {
  const res = new EventEmitter();
  res.locals = {};
  res.statusCode = codigo;
  return res;
}

test('usa el prefijo del flujo y el mismo envio_id en toda la traza', () => {
  const res = crearRespuesta();
  const registros = capturar(() => {
    diagnosticarEnvio({ prefijo: '[ENCUESTA]', flujo: 'encuesta_respuesta' })({}, res, () => {});
    res.locals.registrarEnvio('guardado', { id_encuesta: 7, id_respuesta: 99, total: 3 });
    res.emit('finish');
  });

  assert.equal(registros.length, 3);
  assert.ok(registros.every((item) => item.prefijo === '[ENCUESTA]'));
  assert.equal(new Set(registros.map((item) => item.registro.envio_id)).size, 1);
  assert.match(registros[0].registro.envio_id, /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/);
  assert.deepEqual(registros[0].registro, {
    evento: 'recibido',
    envio_id: registros[0].registro.envio_id,
    flujo: 'encuesta_respuesta',
  });
  assert.deepEqual(registros[1].registro, {
    evento: 'guardado',
    envio_id: registros[1].registro.envio_id,
    flujo: 'encuesta_respuesta',
    id_encuesta: 7,
    id_respuesta: 99,
    total: 3,
  });
  assert.deepEqual(registros[2].registro, {
    evento: 'finalizado',
    envio_id: registros[2].registro.envio_id,
    flujo: 'encuesta_respuesta',
    http: 201,
  });
});

test('descarta datos privados, campos desconocidos y valores inválidos', () => {
  const res = crearRespuesta(429);
  const registros = capturar(() => {
    diagnosticarEnvio({ prefijo: '[FORMULARIO]', flujo: 'formulario_club' })({}, res, () => {});
    res.locals.registrarEnvio('rechazado', {
      correo: 'alumno@red.unid.mx',
      codigo: '123456',
      authorization: 'Bearer secreto',
      contenido: 'texto del alumno',
      id_usuario: 5,
      id_club: 'no-numero',
      total: -1,
      motivo: 'Motivo con espacios',
      codigo_sql: 'CODIGO_LARGO',
      folio: 'REP-20261202-1234',
      http: 999,
    });
    res.emit('finish');
  });

  assert.deepEqual(Object.keys(registros[1].registro).sort(), [
    'envio_id', 'evento', 'flujo', 'folio',
  ].sort());
  assert.equal(registros[1].registro.evento, 'rechazado');
  assert.equal(registros[1].registro.folio, 'REP-20261202-1234');
  assert.equal(registros.at(-1).registro.http, 429);
});

test('normaliza prefijo, flujo y evento cuando vienen mal formados', () => {
  const res = crearRespuesta();
  const registros = capturar(() => {
    diagnosticarEnvio({ prefijo: 'malo\n[OTP]', flujo: 'Flujo Invalido' })({}, res, () => {});
    res.locals.registrarEnvio('evento-con-guiones');
  });

  assert.equal(registros[0].prefijo, '[ENVIO]');
  assert.equal(registros[0].registro.flujo, 'desconocido');
  assert.equal(registros[1].registro.evento, 'evento_desconocido');
});
