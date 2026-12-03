export function resumirExpediente({ inscripciones, postulaciones, asistencia_por_club, actividades_asistencia }) {
  const clubes = new Set([
    ...inscripciones.map(item => item.id_club),
    ...postulaciones.map(item => item.id_club),
    ...asistencia_por_club.map(item => item.id_club),
  ]);
  const sumar = campo => asistencia_por_club.reduce((total, item) => total + Number(item[campo] || 0), 0);
  const sesiones = sumar('sesiones_registradas');
  const presentes = sumar('presentes');
  const justificadas = sumar('justificadas');
  const fechas = [
    ...inscripciones.map(item => item.fecha_inscripcion),
    ...postulaciones.map(item => item.fecha_envio),
  ].filter(Boolean).sort((a, b) => new Date(a) - new Date(b));
  return {
    clubes_distintos: clubes.size,
    membresias_activas: inscripciones.filter(item => item.estatus === 'activo').length,
    total_postulaciones: postulaciones.length,
    sesiones_registradas: sesiones,
    sesiones_asistidas: presentes + justificadas,
    presentes,
    justificadas,
    ausentes: sumar('ausentes'),
    porcentaje_asistencia: sesiones ? Math.round(((presentes + justificadas) / sesiones) * 100) : null,
    primer_registro: fechas[0] || null,
    ultimo_registro: fechas.at(-1) || null,
    actividades_registradas: actividades_asistencia.length,
    actividades_asistidas: actividades_asistencia.filter(item => item.estado === 'presente').length,
  };
}
