// Pruebas de ruta de los cuatro flujos instrumentados: comprueban que los
// envíos que llegan generan trazas con el prefijo correcto, el ID del recurso
// y el resultado HTTP, sin copiar correos, nombres ni datos del usuario.
// Pool y red simulados; no se usa PostgreSQL.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

process.env.JWT_SECRET = 'secreto-de-prueba-ficticio-solo-para-tests';
process.env.DB_PASSWORD = 'ficticio';
process.env.ADMIN_SECRET = 'secreto-admin-prueba';

const { default: pool } = await import('../db.js');
const encuestasRouter = (await import('../routes/encuestas.js')).default;
const formulariosRouter = (await import('../routes/formularios.js')).default;
const inscripcionesRouter = (await import('../routes/inscripciones.js')).default;
const reportesRouter = (await import('../routes/reportes.js')).default;
const jwt = (await import('jsonwebtoken')).default;
const express = (await import('express')).default;

const SECRET = process.env.JWT_SECRET;
const USUARIO = { id_usuario: 100, nombre_completo: 'Alumno Ficticio', id_rol: 1 };

pool.query = async (sql) => {
  const texto = String(sql).trim();

  if (/FROM usuarios u\s+WHERE u\.id_usuario = \$1 AND u\.deleted_at IS NULL/.test(texto)) {
    return { rows: [USUARIO], rowCount: 1 };
  }
  if (/SELECT institutional_id FROM usuarios/.test(texto)) {
    return { rows: [{ institutional_id: null }], rowCount: 1 };
  }
  if (/SELECT id_usuario FROM usuarios WHERE id_rol/.test(texto)) {
    return { rows: [], rowCount: 0 };
  }
  if (/SELECT tipo_privacidad FROM encuestas WHERE slug/.test(texto)) {
    return { rows: [{ tipo_privacidad: 'publico_anonimo' }], rowCount: 1 };
  }
  if (/SELECT id_encuesta, fecha_inicio, fecha_fin, tipo_privacidad/.test(texto)) {
    return { rows: [{ id_encuesta: 7, fecha_inicio: null, fecha_fin: null, tipo_privacidad: 'publico_anonimo' }], rowCount: 1 };
  }
  if (/FROM preguntas\s+WHERE id_encuesta/.test(texto)) {
    return { rows: [], rowCount: 0 };
  }
  if (/SELECT tipo_privacidad FROM encuestas\s+WHERE id_encuesta = \$1 AND estado = 'publicada'\s+FOR SHARE/.test(texto)) {
    return { rows: [{ tipo_privacidad: 'publico_anonimo' }], rowCount: 1 };
  }
  if (/INSERT INTO respuestas_encuesta/.test(texto)) {
    return { rows: [{ id_respuesta: 99 }], rowCount: 1 };
  }
  if (/SELECT id_licenciatura FROM cat_licenciaturas/.test(texto)) {
    return { rows: [{ id_licenciatura: 1 }], rowCount: 1 };
  }
  if (/SELECT id_club, id_estatus_club FROM clubes_operativos/.test(texto)) {
    return { rows: [{ id_club: 3, id_estatus_club: 1 }], rowCount: 1 };
  }
  if (/SELECT cupo_maximo FROM clubes_operativos/.test(texto)) {
    return { rows: [{ cupo_maximo: 10 }], rowCount: 1 };
  }
  if (/SELECT id_convocatoria_inscripcion_actual\s+FROM clubes_operativos/.test(texto)) {
    return { rows: [{ id_convocatoria_inscripcion_actual: 5 }], rowCount: 1 };
  }
  if (/FROM convocatorias_inscripcion\s+WHERE id_convocatoria_inscripcion/.test(texto)) {
    return { rows: [{ fecha_apertura_programada: '2020-01-01T00:00:00.000Z', fecha_limite_cierre: null, max_postulaciones: 10, cerrada_manualmente: false }], rowCount: 1 };
  }
  if (/SELECT COUNT\(\*\)(?:::int)?\s+as\s+total\s+FROM\s+formularios/i.test(texto)) {
    return { rows: [{ total: 0 }], rowCount: 1 };
  }
  if (/SELECT COUNT\(\*\)(?:::int)?\s+as\s+count\s+FROM\s+inscripciones/i.test(texto)) {
    return { rows: [{ count: 0 }], rowCount: 1 };
  }
  if (/FROM club_formulario_preguntas/.test(texto)) {
    return { rows: [], rowCount: 0 };
  }
  if (/SELECT id_inscripcion FROM inscripciones/.test(texto)) {
    return { rows: [], rowCount: 0 };
  }
  if (/SELECT id_formulario FROM formularios/.test(texto)) {
    return { rows: [], rowCount: 0 };
  }
  if (/UPDATE formularios\s+SET status/.test(texto)) {
    return { rows: [], rowCount: 0 };
  }
  if (/INSERT INTO formularios/.test(texto)) {
    return { rows: [{ id_formulario: 55 }], rowCount: 1 };
  }
  if (/INSERT INTO inscripciones/.test(texto)) {
    return { rows: [{ id_inscripcion: 33 }], rowCount: 1 };
  }
  if (/SELECT 1 FROM reportes/.test(texto)) {
    return { rows: [], rowCount: 0 };
  }
  if (/INSERT INTO reportes/.test(texto)) {
    return {
      rows: [{ id_reporte: 12, folio: 'REP-20261202-1234', estado: 'Pendiente', creado_en: '2026-12-02T00:00:00.000Z' }],
      rowCount: 1,
    };
  }
  return { rows: [], rowCount: 0 };
};

pool.connect = async () => ({ query: pool.query, release: () => {} });

let servidor;
let base;

before(async () => {
  const app = express();
  app.use(express.json());
  app.use('/api/encuestas', encuestasRouter);
  app.use('/api/formularios', formulariosRouter);
  app.use('/api/inscripciones', inscripcionesRouter);
  app.use('/api/reportes', reportesRouter);
  servidor = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  base = `http://127.0.0.1:${servidor.address().port}`;
});

after(() => {
  servidor?.close();
});

function token() {
  return jwt.sign(
    { id: 100, nombre_completo: 'Alumno Ficticio', correo_institucional: 'ficticio@unid.mx', institutional_id: 'F000', id_rol: 1, rol: 'test', auth_otp: false },
    SECRET,
    { expiresIn: '5m' },
  );
}

async function pedir(ruta, body, usarToken = false) {
  const res = await fetch(`${base}${ruta}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(usarToken ? { Authorization: `Bearer ${token()}` } : {}),
    },
    body: JSON.stringify(body),
  });
  return { status: res.status, json: await res.json().catch(() => null) };
}

async function capturarEnvios(accion) {
  const original = console.info;
  const registros = [];
  console.info = (prefijo, dato) => registros.push({ prefijo, registro: JSON.parse(dato) });
  try {
    await accion();
    return registros;
  } finally {
    console.info = original;
  }
}

function sinDatosPrivados(registros) {
  for (const { registro } of registros) {
    for (const clave of ['id_usuario', 'correo', 'nombre', 'matricula', 'contenido', 'codigo']) {
      assert.ok(!(clave in registro), `el registro filtró ${clave}`);
    }
  }
}

test('encuesta: envío correcto registra guardado con id_respuesta y http 201', async () => {
  let respuesta;
  const registros = await capturarEnvios(async () => {
    respuesta = await pedir('/api/encuestas/publico/demo', { respuestas: [] });
  });

  assert.equal(respuesta.status, 201);
  assert.ok(registros.every((item) => item.prefijo === '[ENCUESTA]'));
  const guardado = registros.find((item) => item.registro.evento === 'guardado');
  assert.equal(guardado.registro.id_encuesta, 7);
  assert.equal(guardado.registro.id_respuesta, 99);
  assert.equal(guardado.registro.total, 0);
  assert.equal(registros.at(-1).registro.evento, 'finalizado');
  assert.equal(registros.at(-1).registro.http, 201);
  sinDatosPrivados(registros);
});

test('encuesta: envío inválido registra motivo y http 400', async () => {
  let respuesta;
  const registros = await capturarEnvios(async () => {
    respuesta = await pedir('/api/encuestas/publico/demo', { respuestas: 'no-lista' });
  });

  assert.equal(respuesta.status, 400);
  assert.equal(registros.find((item) => item.registro.evento === 'rechazado').registro.motivo, 'respuestas_no_lista');
  assert.equal(registros.at(-1).registro.http, 400);
  sinDatosPrivados(registros);
});

test('formulario de club: envío correcto registra id_formulario e id_club', async () => {
  const cuerpo = {
    id_club: 3,
    nombre_completo: 'Alumno Ficticio',
    matricula: 'F000',
    id_licenciatura: 1,
    cuatrimestre: 1,
    telefono_contacto: '5551234567',
    motivo_ingreso: 'Interés en el club',
    experiencia_previa: '',
    respuestas_extra: {},
  };
  let respuesta;
  const registros = await capturarEnvios(async () => {
    respuesta = await pedir('/api/formularios', cuerpo, true);
  });

  assert.equal(respuesta.status, 201);
  assert.ok(registros.every((item) => item.prefijo === '[FORMULARIO]'));
  const guardado = registros.find((item) => item.registro.evento === 'guardado');
  assert.equal(guardado.registro.id_club, 3);
  assert.equal(guardado.registro.id_formulario, 55);
  assert.equal(guardado.registro.total, 0);
  assert.equal(registros.at(-1).registro.http, 201);
  sinDatosPrivados(registros);
});

test('formulario de club: campos incompletos registra motivo y http 400', async () => {
  let respuesta;
  const registros = await capturarEnvios(async () => {
    respuesta = await pedir('/api/formularios', { id_club: 3 }, true);
  });

  assert.equal(respuesta.status, 400);
  assert.equal(registros.find((item) => item.registro.evento === 'rechazado').registro.motivo, 'campos_incompletos');
  assert.equal(registros.at(-1).registro.http, 400);
  sinDatosPrivados(registros);
});

test('inscripción a club: envío correcto registra id_inscripcion', async () => {
  let respuesta;
  const registros = await capturarEnvios(async () => {
    respuesta = await pedir('/api/inscripciones', { id_club: 3 }, true);
  });

  assert.equal(respuesta.status, 201);
  assert.ok(registros.every((item) => item.prefijo === '[INSCRIPCION]'));
  const guardado = registros.find((item) => item.registro.evento === 'guardado');
  assert.equal(guardado.registro.id_club, 3);
  assert.equal(guardado.registro.id_inscripcion, 33);
  assert.equal(registros.at(-1).registro.http, 201);
  sinDatosPrivados(registros);
});

test('inscripción a club: falta id_club registra motivo y http 400', async () => {
  let respuesta;
  const registros = await capturarEnvios(async () => {
    respuesta = await pedir('/api/inscripciones', {}, true);
  });

  assert.equal(respuesta.status, 400);
  assert.equal(registros.find((item) => item.registro.evento === 'rechazado').registro.motivo, 'id_club_requerido');
  assert.equal(registros.at(-1).registro.http, 400);
  sinDatosPrivados(registros);
});

test('reporte de problemas: envío correcto registra folio sin correo ni descripción', async () => {
  const cuerpo = {
    tipo: 'Error técnico',
    modulo: 'Encuestas',
    descripcion: 'No se guardó mi respuesta',
    pasos: 'Abrí la encuesta y envié',
    importancia: 'Medio',
    correo: 'alumno@red.unid.mx',
  };
  let respuesta;
  const registros = await capturarEnvios(async () => {
    respuesta = await pedir('/api/reportes', cuerpo);
  });

  assert.equal(respuesta.status, 201);
  assert.ok(registros.every((item) => item.prefijo === '[REPORTE]'));
  const guardado = registros.find((item) => item.registro.evento === 'guardado');
  assert.equal(guardado.registro.folio, 'REP-20261202-1234');
  assert.equal(guardado.registro.id_reporte, 12);
  assert.equal(registros.at(-1).registro.http, 201);
  sinDatosPrivados(registros);
});

test('reporte de problemas: tipo inválido registra motivo y http 400', async () => {
  let respuesta;
  const registros = await capturarEnvios(async () => {
    respuesta = await pedir('/api/reportes', { tipo: 'No válido' });
  });

  assert.equal(respuesta.status, 400);
  assert.equal(registros.find((item) => item.registro.evento === 'rechazado').registro.motivo, 'tipo_invalido');
  assert.equal(registros.at(-1).registro.http, 400);
  sinDatosPrivados(registros);
});
