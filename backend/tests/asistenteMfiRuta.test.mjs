import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

process.env.JWT_SECRET = 'secreto-de-prueba-ficticio-solo-para-tests';
process.env.DB_PASSWORD = 'ficticio';

const { default: express } = await import('express');
const jwt = (await import('jsonwebtoken')).default;
const { default: pool } = await import('../db.js');
const { default: asistenteRouter } = await import('../routes/asistente.js');
process.env.GEMINI_API_KEY = '';

const consultaOriginal = pool.query;
let sinCumplidores = false;
let cercanosSinCriterio = false;
let servidor;
let base;

before(async () => {
  pool.query = async (sql, params) => {
    if (/WITH asistencia_clubes AS/.test(String(sql))) {
      assert.deepEqual(params[0], [1, 2, 5, 6]);
      assert.match(String(sql), /asistidas \* 100 >= sesiones \* 80/);
      assert.match(String(sql), /c\.plantilla = 'trineo'/);
      assert.match(String(sql), /c\.plantilla = 'misiones'/);
      if (/cercanos AS/.test(String(sql))) return { rows: [cercanosSinCriterio
        ? { id_usuario: 22, nombre_completo: 'María Ruiz', id_rol: 1, sesiones: 10, asistidas: 7, porcentaje_asistencia: 70, impacto_asistencias: 0, espiritualidad_asistencias: 0, impacto_actividades: null, espiritualidad_actividades: null, criterios_cumplidos: 0, total_personas: 1 }
        : { id_usuario: 21, nombre_completo: 'Luis Pérez', id_rol: 1, sesiones: 10, asistidas: 7, porcentaje_asistencia: 70, impacto_asistencias: 1, espiritualidad_asistencias: 1, impacto_actividades: 'Trineo de los Sueños', espiritualidad_actividades: 'Misiones', criterios_cumplidos: 2, total_personas: 1 }] };
      if (sinCumplidores) return { rows: [] };
      return { rows: [{ id_usuario: 20, nombre_completo: 'Ana López', id_rol: 5, sesiones: 10, asistidas: 8, porcentaje_asistencia: 80, impacto_asistencias: 1, espiritualidad_asistencias: 2, impacto_actividades: 'Trineo de los Sueños', espiritualidad_actividades: 'Misiones', total_personas: 1 }] };
    }
    assert.match(String(sql), /WHERE u\.id_usuario = \$1 AND u\.deleted_at IS NULL/);
    return { rows: [{ id_usuario: 7, nombre_completo: 'Coordinación', id_rol: 7 }] };
  };
  const app = express();
  app.use(express.json());
  app.use('/api/asistente', asistenteRouter);
  servidor = await new Promise(resolve => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  base = `http://127.0.0.1:${servidor.address().port}`;
});

after(() => {
  servidor?.close();
  pool.query = consultaOriginal;
});

async function preguntar(pregunta, contexto) {
  const token = jwt.sign({ id: 7, id_rol: 7, auth_otp: false }, process.env.JWT_SECRET, { expiresIn: '5m' });
  const res = await fetch(`${base}/api/asistente/consultar`, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ pregunta, contexto }),
  });
  return { status: res.status, datos: await res.json() };
}

test('Uriel responde un saludo sin Gemini y explica cuando falta la clave para otras preguntas', async () => {
  const saludo = await preguntar('hola');
  assert.equal(saludo.status, 200);
  assert.match(saludo.datos.respuesta, /¡Hola! Soy Uriel/);
  const otraPregunta = await preguntar('¿Me puedes ayudar?');
  assert.equal(otraPregunta.status, 503);
  assert.match(otraPregunta.datos.error, /GEMINI_API_KEY/);
});

test('Uriel explica Vive y sigue la conversación con fuente sin depender de Gemini', async () => {
  const primera = await preguntar('¿Qué es el MFI?');
  assert.equal(primera.status, 200);
  assert.match(primera.datos.respuesta, /alumno al centro/);
  assert.match(primera.datos.fuentes[0].nombre, /texto y PDF, páginas 2, 3/);
  const siguiente = await preguntar('¿Y los valores?', primera.datos.contexto);
  assert.equal(siguiente.status, 200);
  assert.match(siguiente.datos.respuesta, /verdad, confianza, respeto, solidaridad, fraternidad y caridad/);
});

test('Uriel lista estudiantes con las tres evidencias Vive y enlaza su expediente', async () => {
  const resultado = await preguntar('alumnos que pueden cumplir con el modelo Vive');
  assert.equal(resultado.status, 200);
  assert.match(resultado.datos.respuesta, /Ana López.*Impacto Social.*Trineo de los Sueños.*Espiritualidad.*Misiones.*80%/);
  assert.match(resultado.datos.respuesta, /No se evalúan los valores/);
  assert.equal(resultado.datos.visualizacion.total, 1);
  assert.equal(resultado.datos.contexto.tipo, 'mfi_cumplimiento');
  assert.equal(resultado.datos.expediente, undefined);
});

test('tras una lista vacía, «cuál está cerca» conserva Vive y explica lo que falta', async () => {
  sinCumplidores = true;
  try {
    const primera = await preguntar('alumnos que pueden cumplir con el modelo Vive');
    assert.equal(primera.status, 200);
    assert.match(primera.datos.respuesta, /ningún estudiante reúne/);
    assert.equal(primera.datos.contexto.tipo, 'mfi_cumplimiento');
    const siguiente = await preguntar('cual esta cerca', primera.datos.contexto);
    assert.equal(siguiente.status, 200);
    assert.match(siguiente.datos.respuesta, /Luis Pérez.*2 de 3.*80% en clubes.*70%/);
    assert.equal(siguiente.datos.visualizacion.elementos[0].nombre, 'Luis Pérez');
    assert.equal(siguiente.datos.contexto.tipo, 'mfi_cumplimiento');
  } finally {
    sinCumplidores = false;
  }
});

test('si nadie completa una evidencia, Uriel muestra el mayor avance registrado sin afirmar cumplimiento', async () => {
  cercanosSinCriterio = true;
  try {
    const resultado = await preguntar('¿Quién está más cerca de cumplir Vive?');
    assert.equal(resultado.status, 200);
    assert.match(resultado.datos.respuesta, /Ningún estudiante ha completado aún una de las tres evidencias/);
    assert.match(resultado.datos.respuesta, /María Ruiz.*0 de 3.*Impacto Social.*Espiritualidad.*80% en clubes/);
  } finally {
    cercanosSinCriterio = false;
  }
});
