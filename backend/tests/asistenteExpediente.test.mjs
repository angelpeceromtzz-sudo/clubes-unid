import test from 'node:test';
import assert from 'node:assert/strict';
import { esNombreSolo, esSeguimientoExpediente, extraerBusquedaPersona, pideAlumnoMasClubes, pideMayorExpediente, prepararDatosExpediente, responderConsultaExpediente, solicitaExpedienteCompleto } from '../lib/asistenteRespuestaExpediente.js';
import { resumirExpediente } from '../lib/resumirExpediente.js';

const ficha = {
  nombre: 'Carlos Alberto Méndez Rivas',
  rol: 'responsable_mural',
  correo: 'carlos@unid.mx',
  cuenta_activa: true,
  expediente: {
    perfil: {
      correo_institucional: 'carlos@unid.mx',
      institutional_id: 'U12345',
      matricula: '202412345',
      licenciatura: 'Arquitectura',
      cuatrimestre: 4,
      telefono_celular: '9991234567',
      telefono_contacto: '9997654321',
      fecha_nacimiento: '2004-05-10',
      fecha_registro: '2024-08-01',
    },
    resumen: {
      clubes_distintos: 2,
      membresias_activas: 1,
      total_postulaciones: 2,
      sesiones_registradas: 3,
      sesiones_asistidas: 2,
      presentes: 1,
      justificadas: 1,
      ausentes: 1,
      porcentaje_asistencia: 67,
      actividades_registradas: 1,
      actividades_asistidas: 1,
    },
    inscripciones: [{ nombre_club: 'Club de Boxeo', estatus: 'activo', fecha_inscripcion: '2025-01-01' }],
    postulaciones: [{ nombre_club: 'Club de Boxeo', status: 'Miembro oficial', bloque_asignado: 'A', fecha_envio: '2025-01-01' }],
    asistencia_por_club: [{ nombre_club: 'Club de Boxeo', sesiones_registradas: 3, presentes: 1, justificadas: 1, ausentes: 1 }],
    sesiones: [
      { nombre_club: 'Club de Boxeo', fecha: '2025-01-15', estado: 'presente' },
      { nombre_club: 'Club de Boxeo', fecha: '2025-02-15', estado: 'justificado', motivo_justificacion: 'Consulta médica' },
      { nombre_club: 'Club de Boxeo', fecha: '2025-03-15', estado: 'ausente' },
    ],
    actividades_asistencia: [{ actividad: 'Taller de arte', edicion: 'Primavera', estado: 'presente', fecha_inicio: '2025-04-01' }],
    actividades: [{ actividad: 'Taller de arte', edicion: 'Primavera', estado_registro: 'confirmado', fecha_inicio: '2025-04-01' }],
    reconocimientos: [{ actividad: 'Taller de arte', edicion: 'Primavera', anio: 2025, otorgada_en: '2025-04-01' }],
  },
};

test('el panel y Uriel comparten el cálculo de la trayectoria completa', () => {
  const resumen = resumirExpediente({
    inscripciones: [
      { id_club: 1, estatus: 'activo', fecha_inscripcion: new Date('2025-11-01T00:00:00Z') },
      { id_club: 2, estatus: 'baja', fecha_inscripcion: new Date('2025-02-01T00:00:00Z') },
    ],
    postulaciones: [{ id_club: 1, fecha_envio: new Date('2025-01-15T00:00:00Z') }],
    asistencia_por_club: [
      { id_club: 1, sesiones_registradas: 3, presentes: 1, justificadas: 1, ausentes: 1 },
      { id_club: 2, sesiones_registradas: 2, presentes: 1, justificadas: 0, ausentes: 1 },
    ],
    actividades_asistencia: [{ estado: 'presente' }, { estado: 'ausente' }],
  });
  assert.equal(resumen.clubes_distintos, 2);
  assert.equal(resumen.membresias_activas, 1);
  assert.equal(resumen.sesiones_registradas, 5);
  assert.equal(resumen.sesiones_asistidas, 3);
  assert.equal(resumen.ausentes, 2);
  assert.equal(resumen.porcentaje_asistencia, 60);
  assert.equal(resumen.actividades_asistidas, 1);
  assert.equal(resumen.primer_registro.toISOString().slice(0, 10), '2025-01-15');
  assert.equal(resumen.ultimo_registro.toISOString().slice(0, 10), '2025-11-01');
});

test('extrae un nombre, correo o matrícula de una pregunta natural', () => {
  assert.equal(extraerBusquedaPersona('¿Cuántas faltas tiene Carlos Alberto Méndez Rivas?'), 'Carlos Alberto Méndez Rivas');
  assert.equal(extraerBusquedaPersona('Expediente Carlos Alberto Méndez Rivas'), 'Carlos Alberto Méndez Rivas');
  assert.equal(extraerBusquedaPersona('¿Cuál es la matrícula de carlos@unid.mx?'), 'carlos@unid.mx');
  assert.equal(extraerBusquedaPersona('¿Qué carrera estudia 202412345?'), '202412345');
});

test('un nombre aislado se distingue de saludos y temas del sistema', () => {
  assert.equal(esNombreSolo('Laura'), true);
  assert.equal(esNombreSolo('laura'), true);
  assert.equal(esNombreSolo('hola'), false);
  assert.equal(esNombreSolo('Vive'), false);
  assert.equal(esNombreSolo('Misiones'), false);
});

test('detecta la consulta del expediente con más registros sin confundirla con otras métricas', () => {
  assert.equal(pideMayorExpediente('el alumno que tine más registros en el expediente estudiantil'), true);
  assert.equal(pideMayorExpediente('¿Quién tiene el mayor número de registros en su expediente?'), true);
  assert.equal(pideMayorExpediente('¿Qué alumno tiene más reconocimientos?'), false);
});

test('detecta el estudiante con más clubes sin mezclar registros ni clubes activos', () => {
  assert.equal(pideAlumnoMasClubes('alumno que h participado en más clubs'), true);
  assert.equal(pideAlumnoMasClubes('¿Quién ha participado en más clubes?'), true);
  assert.equal(pideAlumnoMasClubes('¿Qué alumno tiene más registros en clubes?'), false);
  assert.equal(pideAlumnoMasClubes('¿Qué alumno tiene más clubes activos?'), false);
});

test('solo abre tarjeta ante una solicitud de expediente completo', () => {
  assert.equal(solicitaExpedienteCompleto('Abre el expediente de Carlos Alberto Méndez Rivas'), true);
  assert.equal(solicitaExpedienteCompleto('Expediente Carlos Alberto Méndez Rivas'), true);
  assert.equal(solicitaExpedienteCompleto('¿Cuál es el expediente de Carlos Alberto Méndez Rivas?'), true);
  assert.equal(solicitaExpedienteCompleto('¿Y su expediente?'), true);
  assert.equal(solicitaExpedienteCompleto('¿Cuántas faltas hay en el expediente de Carlos?'), false);
  assert.equal(solicitaExpedienteCompleto('¿Cuál es su matrícula?'), false);
});

test('el seguimiento reconoce preguntas sobre la misma persona sin absorber comparaciones generales', () => {
  assert.equal(esSeguimientoExpediente('¿Y sus faltas?'), true);
  assert.equal(esSeguimientoExpediente('¿Qué carrera tiene?'), true);
  assert.equal(esSeguimientoExpediente('¿Qué club tiene más miembros?'), false);
});

test('responde con cifras del resumen del expediente y respeta el periodo solicitado', () => {
  assert.match(responderConsultaExpediente(ficha, '¿Cuál es su porcentaje de asistencia?'), /3 sesiones registradas.*67%/);
  assert.match(responderConsultaExpediente(ficha, '¿Cuántas faltas tiene?'), /1 ausencia registrada/);
  assert.match(responderConsultaExpediente(ficha, '¿Cuántas faltas tuvo en febrero de 2025?'), /0 ausencias registradas durante 02\/2025/);
  assert.match(responderConsultaExpediente(ficha, '¿Qué pasó en su última sesión?'), /2025-03-15.*ausente/);
  assert.match(responderConsultaExpediente(ficha, '¿Cuántas faltas tuvo en Boxeo en marzo de 2025?'), /1 ausencia registrada en Club de Boxeo durante 03\/2025/);
  assert.match(responderConsultaExpediente(ficha, '¿Cuántas asistencias tiene por club en 2025?'), /Club de Boxeo: 3 sesiones/);
});

test('responde por apartados del expediente sin exponer datos de contacto en preguntas ajenas', () => {
  assert.match(responderConsultaExpediente(ficha, '¿En qué clubes está inscrito?'), /Club de Boxeo/);
  assert.match(responderConsultaExpediente(ficha, '¿Qué postulaciones tiene?'), /bloque A/);
  assert.match(responderConsultaExpediente(ficha, '¿Qué reconocimientos tiene?'), /Taller de arte/);
  assert.match(responderConsultaExpediente(ficha, '¿Cuántos reconocimientos tiene en 2024?'), /no tiene reconocimientos registrados para ese periodo/);
  assert.match(responderConsultaExpediente(ficha, '¿Cuántas inscripciones tiene en Club de Boxeo?'), /1 inscripción en Club de Boxeo/);
  assert.match(responderConsultaExpediente(ficha, '¿Qué actividades tuvo en 2025?'), /Taller de arte/);
  assert.match(responderConsultaExpediente(ficha, '¿Cuál es su teléfono?'), /9991234567.*9997654321/);
  const datos = prepararDatosExpediente(ficha, '¿Qué pasó en sus sesiones?');
  assert.equal(datos.perfil.telefono_celular, undefined);
  assert.equal(datos.perfil.telefono_contacto, undefined);
  assert.equal(datos.perfil.fecha_nacimiento, undefined);
  assert.equal(datos.inscripciones, undefined);
  assert.equal(datos.sesiones.length, 3);
});
