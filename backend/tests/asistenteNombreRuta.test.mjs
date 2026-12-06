import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

process.env.JWT_SECRET = 'secreto-de-prueba-ficticio-solo-para-tests';
process.env.DB_PASSWORD = 'ficticio';
process.env.GEMINI_API_KEY = '';

const { default: express } = await import('express');
const jwt = (await import('jsonwebtoken')).default;
const { default: pool } = await import('../db.js');
const { default: asistenteRouter } = await import('../routes/asistente.js');

const usuarios = [
  { id_usuario: 31, nombre_completo: 'Laura Ramírez', id_rol: 1, rol: 'alumno', cuenta_activa: true },
  { id_usuario: 32, nombre_completo: 'Ana López', id_rol: 1, rol: 'alumno', cuenta_activa: true },
  { id_usuario: 33, nombre_completo: 'Ana Pérez', id_rol: 1, rol: 'alumno', cuenta_activa: true },
];
const consultaOriginal = pool.query;
let servidor;
let base;

before(async () => {
  pool.query = async (sql, params) => {
    if (/WHERE u\.id_usuario = \$1 AND u\.deleted_at IS NULL/.test(String(sql))) return { rows: [{ id_usuario: 7, id_rol: 7, nombre_completo: 'Coordinación' }] };
    if (/translate\(lower\(u\.nombre_completo\)/.test(String(sql))) {
      const nombre = String(params[0]).replaceAll('%', '');
      return { rows: usuarios.filter(usuario => usuario.nombre_completo.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().includes(nombre)) };
    }
    if (/ANY\(\$2::int\[\]\)/.test(String(sql))) return { rows: usuarios.filter(usuario => usuario.id_usuario === params[0]) };
    if (/FROM inscripciones i|FROM formularios f JOIN clubes|GROUP BY s\.id_club|JOIN periodos_actividad p|FROM actividades_asistencias aa|FROM actividades_registros r|FROM expediente_reconocimientos er/.test(String(sql))) return { rows: [] };
    throw new Error('Consulta inesperada en la prueba de nombres');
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

async function preguntar(pregunta) {
  const token = jwt.sign({ id: 7, id_rol: 7, auth_otp: false }, process.env.JWT_SECRET, { expiresIn: '5m' });
  const res = await fetch(`${base}/api/asistente/consultar`, { method: 'POST', headers: { authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ pregunta }) });
  return { status: res.status, datos: await res.json() };
}

test('Laura abre directamente el expediente cuando hay una sola coincidencia', async () => {
  const { status, datos } = await preguntar('Laura');
  assert.equal(status, 200);
  assert.equal(datos.respuesta, 'Expediente de Laura Ramírez');
  assert.equal(datos.expediente.id, 31);
  assert.equal(datos.expediente.expediente.perfil.nombre_completo, 'Laura Ramírez');
  assert.equal(datos.persona, undefined);
});

test('un nombre compartido pide el apellido', async () => {
  const { status, datos } = await preguntar('Ana');
  assert.equal(status, 200);
  assert.match(datos.respuesta, /Encontré varias personas llamadas Ana.*apellidos/);
  assert.equal(datos.persona, undefined);
  assert.equal(datos.expediente, undefined);
});

test('un nombre ausente pide más datos sin inventar una persona', async () => {
  const { status, datos } = await preguntar('Ximena');
  assert.equal(status, 200);
  assert.match(datos.respuesta, /No encontré una persona.*apellido, correo o matrícula/);
});
