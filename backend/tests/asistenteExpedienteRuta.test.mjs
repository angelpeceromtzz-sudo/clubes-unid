import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

process.env.JWT_SECRET = 'secreto-de-prueba-ficticio-solo-para-tests';
process.env.DB_PASSWORD = 'ficticio';

const { default: express } = await import('express');
const jwt = (await import('jsonwebtoken')).default;
const { default: pool } = await import('../db.js');
const { default: asistenteRouter } = await import('../routes/asistente.js');
process.env.GEMINI_API_KEY = '';

const persona = {
  id_usuario: 55,
  nombre_completo: 'Carlos Alberto Méndez Rivas',
  correo_institucional: 'carlos@unid.mx',
  id_rol: 6,
  rol: 'responsable_mural',
  cuenta_activa: true,
};
const diana = { ...persona, id_usuario: 56, nombre_completo: 'Diana Ortiz', id_rol: 1, rol: 'alumno' };
const consultas = [];
const consultaOriginal = pool.query;

function respuesta(sql, params = []) {
  const texto = String(sql);
  if (/WITH participaciones AS/.test(texto)) {
    assert.deepEqual(params[0], [1, 2, 5, 6]);
    assert.match(texto, /a\.estado IN \('presente', 'justificado'\)/);
    assert.doesNotMatch(texto, /FROM formularios/);
    return { rows: [{ ...persona, clubes_participados: 3, total_empates: 1 }] };
  }
  if (/WITH candidatos AS/.test(texto)) {
    assert.deepEqual(params[0], [1, 2, 5, 6]);
    return { rows: [{ ...persona, inscripciones: 2, postulaciones: 3, asistencias: 5, actividades: 1, total_registros: 11, total_empates: 1 }] };
  }
  if (/WHERE u\.id_usuario = \$1 AND u\.deleted_at IS NULL/.test(texto)) {
    const id = Number(params[0]);
    const rol = { 3: 'admin', 4: 'rectoria', 7: 'coordinacion' }[id];
    return { rows: rol ? [{ id_usuario: id, nombre_completo: rol, id_rol: id }] : [] };
  }
  if (/translate\(lower\(u\.nombre_completo\)/.test(texto)) {
    consultas.push(params[0]);
    const busqueda = String(params[0]);
    return { rows: busqueda.includes('carlos alberto mendez rivas') ? [persona] : busqueda.includes('diana ortiz') ? [diana] : [] };
  }
  if (/FROM usuarios u[\s\S]*WHERE u\.id_usuario = \$1/.test(texto) && !/ANY\(\$2::int\[\]\)/.test(texto)) return { rows: Number(params[0]) === 55 ? [persona] : [] };
  if (/ANY\(\$2::int\[\]\)/.test(texto)) {
    assert.deepEqual(params[1], [1, 2, 5, 6]);
    return { rows: [{ ...persona, institutional_id: 'U12345', matricula: '202412345', cuatrimestre: 4, licenciatura: 'Arquitectura', telefono_celular: '9991234567', telefono_contacto: '9997654321', fecha_nacimiento: '2004-05-10' }] };
  }
  if (/FROM inscripciones i/.test(texto)) return { rows: [{ id_club: 10, nombre_club: 'Club de Boxeo', estatus: 'activo', fecha_inscripcion: '2025-01-01' }] };
  if (/FROM formularios f JOIN clubes/.test(texto)) return { rows: [{ id_club: 10, nombre_club: 'Club de Boxeo', status: 'Miembro oficial', bloque_asignado: 'A', fecha_envio: '2025-01-01' }] };
  if (/GROUP BY s\.id_club/.test(texto)) return { rows: [{ id_club: 10, nombre_club: 'Club de Boxeo', sesiones_registradas: 2, presentes: 1, justificadas: 0, ausentes: 1 }] };
  if (/JOIN periodos_actividad p/.test(texto)) return { rows: [{ id_sesion: 11, id_club: 10, nombre_club: 'Club de Boxeo', fecha: '2025-02-15', estado: 'ausente', periodo: 'Ene-Abr 2025' }, { id_sesion: 12, id_club: 10, nombre_club: 'Club de Boxeo', fecha: '2025-01-15', estado: 'presente', periodo: 'Ene-Abr 2025' }] };
  if (/FROM actividades_asistencias aa/.test(texto)) return { rows: [] };
  if (/FROM actividades_registros r/.test(texto)) return { rows: [] };
  if (/FROM expediente_reconocimientos er/.test(texto)) return { rows: [] };
  if (/FROM clubes WHERE id_responsable_club/.test(texto)) return { rows: [] };
  throw new Error(`Consulta inesperada: ${texto.slice(0, 80)}`);
}

let servidor;
let base;

before(async () => {
  pool.query = async (sql, params) => respuesta(sql, params);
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

async function consultar(cuerpo, rol = 7) {
  const token = jwt.sign({ id: rol, id_rol: rol, auth_otp: false }, process.env.JWT_SECRET, { expiresIn: '5m' });
  const res = await fetch(`${base}/api/asistente/consultar`, { method: 'POST', headers: { authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });
  return { status: res.status, datos: await res.json(), cache: res.headers.get('cache-control') };
}

test('un saludo seguido de nombre ofrece abrir el expediente, sin incluir datos privados ni usar Gemini', async () => {
  const { status, datos, cache } = await consultar({ pregunta: 'hola Diana oRTIZ' });
  assert.equal(status, 200);
  assert.match(cache, /private, no-store/);
  assert.match(datos.respuesta, /Encontré a Diana Ortiz.*¿Quieres abrir su expediente\?/);
  assert.equal(datos.persona.id, 56);
  assert.equal(datos.expediente, undefined);
  assert.equal(consultas.at(-1), '%diana ortiz%');
});

test('preguntar por una cifra responde sin tarjeta ni Gemini', async () => {
  const { status, datos } = await consultar({ pregunta: '¿Cuántas faltas tiene Carlos Alberto Mendez Rivas?' });
  assert.equal(status, 200);
  assert.match(datos.respuesta, /1 ausencia registrada/);
  assert.equal(datos.expediente, undefined);
  assert.equal(datos.persona, undefined);
  assert.equal(consultas.at(-1), '%carlos alberto mendez rivas%');
});

test('una pregunta de seguimiento conserva a la persona y sigue sin abrir la tarjeta', async () => {
  const primera = await consultar({ pregunta: 'Carlos Alberto Mendez Rivas' });
  const { status, datos } = await consultar({ pregunta: '¿Y sus faltas?', contexto: primera.datos.contexto });
  assert.equal(status, 200);
  assert.match(datos.respuesta, /1 ausencia registrada/);
  assert.equal(datos.expediente, undefined);
});

test('responder sí al ofrecimiento abre la tarjeta de expediente', async () => {
  const primera = await consultar({ pregunta: 'Carlos Alberto Mendez Rivas' });
  const { status, datos } = await consultar({ pregunta: 'Sí', contexto: primera.datos.contexto, historial: [{ rol: 'asistente', texto: primera.datos.respuesta }] });
  assert.equal(status, 200);
  assert.equal(datos.expediente.expediente.perfil.matricula, '202412345');
});

test('una petición explícita abre el expediente de un responsable del mural', async () => {
  const { status, datos } = await consultar({ pregunta: 'Abre el expediente de Carlos Alberto Mendez Rivas' }, 4);
  assert.equal(status, 200);
  assert.equal(datos.expediente.expediente.perfil.matricula, '202412345');
  assert.equal(datos.expediente.expediente.resumen.porcentaje_asistencia, 50);
  assert.equal(datos.expediente.expediente.perfil.telefono_celular, '9991234567');
});

test('la acción de la tarjeta abre el mismo expediente con permisos de Coordinación', async () => {
  const { status, datos } = await consultar({ accion: 'ver_expediente', idUsuario: 55 });
  assert.equal(status, 200);
  assert.equal(datos.expediente.expediente.sesiones.length, 2);
});

test('identifica al alumno con más registros según las cuatro categorías del panel', async () => {
  const { status, datos } = await consultar({ pregunta: 'el alumno que tine más registros en el expediente estudiantil' });
  assert.equal(status, 200);
  assert.match(datos.respuesta, /Carlos Alberto Méndez Rivas.*11 en total.*2 inscripciones.*3 postulaciones.*5 asistencias.*1 registros/);
  assert.equal(datos.visualizacion.elementos[0].valor, 11);
  assert.equal(datos.contexto.id, 55);
  assert.equal(datos.expediente, undefined);
});

test('identifica al estudiante con más clubes distintos sin contar solo postulaciones', async () => {
  const { status, datos } = await consultar({ pregunta: 'alumno que h participado en más clubs' });
  assert.equal(status, 200);
  assert.match(datos.respuesta, /Carlos Alberto Méndez Rivas.*3 distintos/);
  assert.equal(datos.visualizacion.elementos[0].valor, 3);
  assert.equal(datos.contexto.id, 55);
  assert.equal(datos.expediente, undefined);
});
