// Escritura del catálogo de insignias: además del rol se exige ADMIN_SECRET.
// Pool simulado, sin base de datos ni red externa.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

process.env.JWT_SECRET = 'secreto-de-prueba-ficticio-solo-para-tests';
process.env.DB_PASSWORD = 'ficticio';
process.env.ADMIN_SECRET = 'secreto-admin-insignias-tests';

const { default: pool } = await import('../db.js');
const { default: insigniasRouter } = await import('../routes/insignias.js');
const jwt = (await import('jsonwebtoken')).default;
const express = (await import('express')).default;

const SECRET = process.env.JWT_SECRET;
const CLAVE = process.env.ADMIN_SECRET;
const llamadas = [];

pool.query = async (sql, params = []) => {
  const texto = String(sql).trim();
  llamadas.push({ sql: texto, params });
  if (/FROM usuarios u[\s\S]*deleted_at IS NULL/.test(texto)) {
    return { rows: [{ id_usuario: 10, nombre_completo: 'Admin Ficticio', id_rol: 3 }], rowCount: 1 };
  }
  if (/INSERT INTO insignias \(/.test(texto)) {
    return { rows: [{ id_insignia: 99, nombre: params[0], descripcion: params[1], imagen: params[2], activa: true }], rowCount: 1 };
  }
  if (/UPDATE insignias/.test(texto)) {
    return { rows: [{ id_insignia: params[0] }], rowCount: 1 };
  }
  return { rows: [], rowCount: 0 };
};

let servidor;
let base;

before(async () => {
  const app = express();
  app.use(express.json());
  app.use('/api/insignias', insigniasRouter);
  servidor = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  base = `http://127.0.0.1:${servidor.address().port}`;
});

after(() => {
  servidor?.close();
});

function tokenAdmin() {
  return jwt.sign(
    { id: 10, nombre_completo: 'Admin Ficticio', correo_institucional: 'ficticio@unid.mx', institutional_id: 'F000', id_rol: 3, rol: 'test', auth_otp: false },
    SECRET,
    { expiresIn: '5m' }
  );
}

async function pedir(metodo, ruta, body) {
  const res = await fetch(`${base}${ruta}`, {
    method: metodo,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${tokenAdmin()}`,
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  return { status: res.status, json: await res.json().catch(() => null) };
}

function escrituras() {
  return llamadas.filter((l) => /INSERT INTO insignias|UPDATE insignias/.test(l.sql));
}

const insignia = { nombre: 'Insignia de prueba', descripcion: 'Descripción', imagen: null };

test('POST sin contraseña: 403 y ninguna inserción', async () => {
  llamadas.length = 0;
  const r = await pedir('POST', '/api/insignias', insignia);
  assert.equal(r.status, 403);
  assert.equal(escrituras().length, 0);
});

test('POST con contraseña incorrecta: 403 y ninguna inserción', async () => {
  llamadas.length = 0;
  const r = await pedir('POST', '/api/insignias', { ...insignia, password: 'incorrecta' });
  assert.equal(r.status, 403);
  assert.equal(escrituras().length, 0);
});

test('POST con ADMIN_SECRET: 201 y una inserción', async () => {
  llamadas.length = 0;
  const r = await pedir('POST', '/api/insignias', { ...insignia, password: CLAVE });
  assert.equal(r.status, 201);
  assert.equal(r.json.nombre, insignia.nombre);
  assert.equal(escrituras().length, 1);
});

test('PUT sin contraseña: 403 y ninguna actualización', async () => {
  llamadas.length = 0;
  const r = await pedir('PUT', '/api/insignias/99', { nombre: 'Otro nombre' });
  assert.equal(r.status, 403);
  assert.equal(escrituras().length, 0);
});

test('PUT con ADMIN_SECRET: 200 y una actualización', async () => {
  llamadas.length = 0;
  const r = await pedir('PUT', '/api/insignias/99', { nombre: 'Otro nombre', password: CLAVE });
  assert.equal(r.status, 200);
  assert.equal(escrituras().length, 1);
});

test('DELETE sin contraseña: 403 y ninguna actualización', async () => {
  llamadas.length = 0;
  const r = await pedir('DELETE', '/api/insignias/99');
  assert.equal(r.status, 403);
  assert.equal(escrituras().length, 0);
});

test('DELETE con ADMIN_SECRET: 200 y soft delete', async () => {
  llamadas.length = 0;
  const r = await pedir('DELETE', '/api/insignias/99', { password: CLAVE });
  assert.equal(r.status, 200);
  assert.deepEqual(r.json, { ok: true });
  assert.equal(escrituras().length, 1);
  assert.match(escrituras()[0].sql, /activa = FALSE/);
});
