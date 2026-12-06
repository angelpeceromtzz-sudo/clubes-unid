import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  contenidoAvisoConvocatoria,
  enviarAviso,
  escaparHtml,
  tipoAvisoPorFecha,
} from '../lib/avisosConvocatorias.js';

const APERTURA = new Date('2026-01-15T10:00:00.000Z');
const HORA = 60 * 60 * 1000;

test('el aviso de mañana solo aplica dentro de las 24 horas previas', () => {
  assert.equal(tipoAvisoPorFecha({ fechaApertura: APERTURA, ahora: new Date(APERTURA.getTime() - 25 * HORA) }), null);
  assert.equal(tipoAvisoPorFecha({ fechaApertura: APERTURA, ahora: new Date(APERTURA.getTime() - 23 * HORA) }), 'manana');
  assert.equal(tipoAvisoPorFecha({ fechaApertura: APERTURA, ahora: APERTURA }), 'abierta');
  assert.equal(tipoAvisoPorFecha({ fechaApertura: APERTURA, ahora: new Date(APERTURA.getTime() + HORA) }), 'abierta');
  assert.equal(tipoAvisoPorFecha({ fechaApertura: null, ahora: APERTURA }), null);
});

test('los tres avisos tienen texto propio y escapan el nombre del club', () => {
  const programada = contenidoAvisoConvocatoria({ nombreClub: 'Robótica', fechaApertura: APERTURA, tipo: 'programada' });
  const manana = contenidoAvisoConvocatoria({ nombreClub: 'Robótica', fechaApertura: APERTURA, tipo: 'manana' });
  const abierta = contenidoAvisoConvocatoria({ nombreClub: 'Robótica', fechaApertura: APERTURA, tipo: 'abierta' });
  assert.match(programada.titulo, /Convocatoria de Robótica/);
  assert.match(programada.mensaje, /abrirá su convocatoria el/);
  assert.match(manana.titulo, /Mañana abren/);
  assert.match(abierta.titulo, /Ya está abierta/);
  assert.equal(contenidoAvisoConvocatoria({ nombreClub: 'X', fechaApertura: APERTURA, tipo: 'otro' }), null);
  assert.equal(escaparHtml('<Club & "Amigos">'), '&lt;Club &amp; &quot;Amigos&quot;&gt;');
});

test('un segundo envío del mismo aviso no duplica notificación ni correo', async () => {
  const enviados = new Set();
  const notificaciones = [];
  const correos = [];
  const db = {
    query: async (sql, params) => {
      if (sql.includes('FROM usuario_clubes_convocatorias')) {
        return { rows: [{ id_usuario: 42, correo_institucional: 'alumno@red.unid.mx' }] };
      }
      if (sql.includes('FROM clubes_operativos')) {
        return { rows: [{ id_responsable_club: 7 }] };
      }
      if (sql.includes('INSERT INTO convocatorias_avisos_enviados')) {
        const clave = `${params[0]}:${params[2]}:${params[3]}`;
        if (enviados.has(clave)) return { rows: [] };
        enviados.add(clave);
        return { rows: [{ tipo_aviso: params[3] }] };
      }
      if (sql.includes('INSERT INTO notificaciones')) {
        notificaciones.push(params);
        return { rows: [] };
      }
      throw new Error(`Consulta inesperada: ${sql}`);
    },
  };
  const correo = { enviarCorreo: async (datos) => { correos.push(datos); } };
  const args = {
    db,
    mailer: correo,
    idCiclo: 1,
    idClub: 3,
    nombreClub: 'Robótica',
    fechaApertura: APERTURA,
    tipo: 'manana',
  };

  assert.equal(await enviarAviso(args), 1);
  assert.equal(await enviarAviso(args), 0);
  assert.equal(notificaciones.length, 1);
  assert.equal(correos.length, 1);
  assert.equal(notificaciones[0][3], 3);
  assert.equal(notificaciones[0][4], 42);
  assert.match(correos[0].asunto, /Mañana abren/);
});
