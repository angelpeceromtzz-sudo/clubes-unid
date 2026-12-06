import pool from '../db.js';
import { ROLES_CON_EXPEDIENTE } from '../constants/roles.js';
import { resumirExpediente } from './resumirExpediente.js';

// Los mismos apartados y criterios del panel de Expediente Estudiantil.
// El teléfono se añade solo para consultas de una persona identificada.
export async function obtenerDatosAlumno(idUsuario) {
  const [perfil, inscripciones, postulaciones, asistenciaPorClub, sesiones, actividadesAsistencia, registrosActividades, reconocimientos] = await Promise.all([
    pool.query(`SELECT u.id_usuario, u.nombre_completo, u.correo_institucional, u.institutional_id,
      u.telefono_celular, u.fecha_nacimiento, u.fecha_registro, u.last_login,
      (u.deleted_at IS NULL) AS cuenta_activa, f.matricula, f.cuatrimestre,
      f.telefono_contacto, l.nombre AS licenciatura
      FROM usuarios u
      LEFT JOIN LATERAL (SELECT matricula, cuatrimestre, telefono_contacto, id_licenciatura
        FROM formularios WHERE id_alumno = u.id_usuario ORDER BY fecha_envio DESC LIMIT 1) f ON TRUE
      LEFT JOIN cat_licenciaturas l ON l.id_licenciatura = f.id_licenciatura
      WHERE u.id_usuario = $1 AND u.id_rol = ANY($2::int[])`, [idUsuario, ROLES_CON_EXPEDIENTE]),
    pool.query(`SELECT i.id_inscripcion, i.id_club, c.nombre_club, e.nombre_estatus AS estatus,
      i.fecha_inscripcion, i.fecha_baja
      FROM inscripciones i JOIN clubes c ON c.id_club = i.id_club
      JOIN cat_estatus_inscripciones e ON e.id_estatus_inscripcion = i.id_estatus_inscripcion
      WHERE i.id_usuario = $1 ORDER BY i.fecha_inscripcion DESC`, [idUsuario]),
    pool.query(`SELECT f.id_formulario, f.id_club, c.nombre_club, f.status, f.bloque_asignado,
      f.fecha_envio, f.fecha_respuesta, f.motivo_rechazo
      FROM formularios f JOIN clubes c ON c.id_club = f.id_club
      WHERE f.id_alumno = $1 ORDER BY f.fecha_envio DESC`, [idUsuario]),
    pool.query(`SELECT s.id_club, c.nombre_club,
      COUNT(*)::int AS sesiones_registradas,
      COUNT(*) FILTER (WHERE a.estado = 'presente')::int AS presentes,
      COUNT(*) FILTER (WHERE a.estado = 'justificado')::int AS justificadas,
      COUNT(*) FILTER (WHERE a.estado = 'ausente')::int AS ausentes,
      TO_CHAR(MIN(s.fecha), 'YYYY-MM-DD') AS primera_sesion,
      TO_CHAR(MAX(s.fecha), 'YYYY-MM-DD') AS ultima_sesion
      FROM asistencias a JOIN sesiones s ON s.id_sesion = a.id_sesion
      JOIN clubes c ON c.id_club = s.id_club
      WHERE a.id_usuario = $1 AND s.estado <> 'cancelada'
      GROUP BY s.id_club, c.nombre_club ORDER BY MAX(s.fecha) DESC`, [idUsuario]),
    pool.query(`SELECT s.id_sesion, s.id_club, c.nombre_club, p.nombre AS periodo,
      TO_CHAR(s.fecha, 'YYYY-MM-DD') AS fecha, s.hora_inicio, s.hora_fin,
      a.estado, a.motivo_justificacion
      FROM asistencias a JOIN sesiones s ON s.id_sesion = a.id_sesion
      JOIN clubes c ON c.id_club = s.id_club
      JOIN periodos_actividad p ON p.id_periodo = s.id_periodo
      WHERE a.id_usuario = $1 AND s.estado <> 'cancelada'
      ORDER BY s.fecha DESC, s.hora_inicio DESC`, [idUsuario]),
    pool.query(`SELECT aa.id_registro, ae.id_edicion, c.nombre_club AS actividad, c.plantilla,
      ae.nombre AS edicion, ae.fecha_inicio, ae.fecha_fin, aa.estado, aa.origen, aa.registrada_en,
      EXTRACT(YEAR FROM COALESCE(ae.fecha_inicio, ae.fecha_fin,
        (aa.registrada_en AT TIME ZONE 'America/Merida')::date))::int AS anio
      FROM actividades_asistencias aa JOIN actividades_registros ar ON ar.id_registro = aa.id_registro
      JOIN actividades_ediciones ae ON ae.id_edicion = ar.id_edicion
      JOIN clubes c ON c.id_club = ae.id_actividad
      WHERE ar.id_usuario = $1 AND ar.tipo_participante = 'unid' AND ar.matricula IS NOT NULL
      ORDER BY ae.fecha_inicio DESC NULLS LAST, aa.registrada_en DESC`, [idUsuario]),
    pool.query(`SELECT c.nombre_club AS actividad, e.nombre AS edicion, e.fecha_inicio,
      r.estado AS estado_registro, a.estado AS asistencia, r.creado_en
      FROM actividades_registros r JOIN actividades_ediciones e ON e.id_edicion = r.id_edicion
      JOIN clubes c ON c.id_club = e.id_actividad
      LEFT JOIN actividades_asistencias a ON a.id_registro = r.id_registro
      WHERE r.id_usuario = $1 AND r.tipo_participante = 'unid'
      ORDER BY r.creado_en DESC`, [idUsuario]),
    pool.query(`SELECT er.id_reconocimiento, er.id_edicion, er.tipo_actividad AS plantilla,
      COALESCE(i.nombre, er.nombre_actividad) AS actividad, er.nombre_edicion AS edicion,
      er.anio, COALESCE(i.imagen, er.insignia_key) AS insignia_key, er.otorgada_en, er.oculta
      FROM expediente_reconocimientos er LEFT JOIN insignias i ON i.id_insignia = er.id_insignia
      WHERE er.id_usuario = $1 ORDER BY er.anio DESC, er.otorgada_en DESC`, [idUsuario]),
  ]);
  const datos = {
    perfil: perfil.rows[0] || null,
    inscripciones: inscripciones.rows,
    postulaciones: postulaciones.rows,
    asistencia_por_club: asistenciaPorClub.rows,
    sesiones: sesiones.rows,
    actividades_asistencia: actividadesAsistencia.rows,
    actividades: registrosActividades.rows,
    reconocimientos: reconocimientos.rows,
  };
  return { ...datos, resumen: resumirExpediente(datos) };
}

// Usa exactamente las cuatro categorías que suma la búsqueda del panel.
export async function obtenerMayorExpediente() {
  const { rows } = await pool.query(`WITH candidatos AS (
    SELECT u.id_usuario, u.nombre_completo, u.id_rol,
      COALESCE(i.total, 0) AS inscripciones,
      COALESCE(f.total, 0) AS postulaciones,
      COALESCE(a.total, 0) AS asistencias,
      COALESCE(ar.total, 0) AS actividades,
      COALESCE(i.total, 0) + COALESCE(f.total, 0) + COALESCE(a.total, 0) + COALESCE(ar.total, 0) AS total_registros
    FROM usuarios u
    LEFT JOIN (SELECT id_usuario, COUNT(*)::int AS total FROM inscripciones GROUP BY id_usuario) i ON i.id_usuario = u.id_usuario
    LEFT JOIN (SELECT id_alumno, COUNT(*)::int AS total FROM formularios GROUP BY id_alumno) f ON f.id_alumno = u.id_usuario
    LEFT JOIN (SELECT id_usuario, COUNT(*)::int AS total FROM asistencias GROUP BY id_usuario) a ON a.id_usuario = u.id_usuario
    LEFT JOIN (SELECT id_usuario, COUNT(*)::int AS total FROM actividades_registros GROUP BY id_usuario) ar ON ar.id_usuario = u.id_usuario
    WHERE u.id_rol = ANY($1::int[])
  ), clasificados AS (
    SELECT *, MAX(total_registros) OVER() AS maximo FROM candidatos
  )
  SELECT id_usuario, nombre_completo, id_rol, inscripciones, postulaciones, asistencias, actividades,
    total_registros, COUNT(*) OVER()::int AS total_empates
  FROM clasificados WHERE total_registros = maximo AND total_registros > 0
  ORDER BY nombre_completo LIMIT 10`, [ROLES_CON_EXPEDIENTE]);
  return rows;
}

// Participación comprobable: membresía o asistencia en una sesión no cancelada.
// Una postulación por sí sola no cuenta como participación.
export async function obtenerAlumnoMasClubes() {
  const { rows } = await pool.query(`WITH participaciones AS (
    SELECT id_usuario, id_club FROM inscripciones
    UNION
    SELECT a.id_usuario, s.id_club FROM asistencias a
    JOIN sesiones s ON s.id_sesion = a.id_sesion
    WHERE s.estado <> 'cancelada' AND a.estado IN ('presente', 'justificado')
  ), conteos AS (
    SELECT u.id_usuario, u.nombre_completo, u.id_rol,
      COUNT(DISTINCT p.id_club)::int AS clubes_participados
    FROM usuarios u JOIN participaciones p ON p.id_usuario = u.id_usuario
    WHERE u.id_rol = ANY($1::int[])
    GROUP BY u.id_usuario, u.nombre_completo, u.id_rol
  ), clasificados AS (
    SELECT *, MAX(clubes_participados) OVER() AS maximo FROM conteos
  )
  SELECT id_usuario, nombre_completo, id_rol, clubes_participados,
    COUNT(*) OVER()::int AS total_empates
  FROM clasificados WHERE clubes_participados = maximo
  ORDER BY nombre_completo LIMIT 10`, [ROLES_CON_EXPEDIENTE]);
  return rows;
}

// Rúbrica Vive acordada para la consulta: Trineo (Impacto Social), Misiones
// (Espiritualidad) y al menos 80% de sesiones de clubes con asistencia.
const consultaEvidenciasVive = `WITH asistencia_clubes AS (
    SELECT a.id_usuario, COUNT(*)::int AS sesiones,
      COUNT(*) FILTER (WHERE a.estado IN ('presente', 'justificado'))::int AS asistidas
    FROM asistencias a
    JOIN sesiones s ON s.id_sesion = a.id_sesion
    JOIN clubes c ON c.id_club = s.id_club AND c.tipo = 'club'
    WHERE s.estado <> 'cancelada'
    GROUP BY a.id_usuario
  ), actividades_vive AS (
    SELECT ar.id_usuario,
      COUNT(*) FILTER (WHERE c.plantilla = 'trineo')::int AS impacto_asistencias,
      COUNT(*) FILTER (WHERE c.plantilla = 'misiones')::int AS espiritualidad_asistencias,
      STRING_AGG(DISTINCT CASE WHEN c.plantilla = 'trineo' THEN c.nombre_club END, ', ') AS impacto_actividades,
      STRING_AGG(DISTINCT CASE WHEN c.plantilla = 'misiones' THEN c.nombre_club END, ', ') AS espiritualidad_actividades
    FROM actividades_asistencias aa
    JOIN actividades_registros ar ON ar.id_registro = aa.id_registro
    JOIN actividades_ediciones ae ON ae.id_edicion = ar.id_edicion
    JOIN clubes c ON c.id_club = ae.id_actividad AND c.tipo = 'actividad'
    WHERE aa.estado = 'presente' AND ar.tipo_participante = 'unid' AND ar.matricula IS NOT NULL
    GROUP BY ar.id_usuario
  ), evidencias AS (
    SELECT u.id_usuario, u.nombre_completo, u.id_rol,
      COALESCE(ac.sesiones, 0) AS sesiones, COALESCE(ac.asistidas, 0) AS asistidas,
      ROUND(100.0 * ac.asistidas / NULLIF(ac.sesiones, 0))::int AS porcentaje_asistencia,
      COALESCE(av.impacto_asistencias, 0) AS impacto_asistencias,
      COALESCE(av.espiritualidad_asistencias, 0) AS espiritualidad_asistencias,
      av.impacto_actividades, av.espiritualidad_actividades
    FROM usuarios u
    LEFT JOIN asistencia_clubes ac ON ac.id_usuario = u.id_usuario
    LEFT JOIN actividades_vive av ON av.id_usuario = u.id_usuario
    WHERE u.id_rol = ANY($1::int[])
  ), evaluados AS (
    SELECT *, (impacto_asistencias > 0)::int + (espiritualidad_asistencias > 0)::int
      + (sesiones > 0 AND asistidas * 100 >= sesiones * 80)::int AS criterios_cumplidos
    FROM evidencias
  )`;

const columnasVive = `id_usuario, nombre_completo, id_rol, sesiones, asistidas, porcentaje_asistencia,
  impacto_asistencias, espiritualidad_asistencias, impacto_actividades, espiritualidad_actividades,
  criterios_cumplidos, COUNT(*) OVER()::int AS total_personas`;

export async function obtenerAlumnosCumplenVive() {
  const { rows } = await pool.query(`${consultaEvidenciasVive}
    SELECT ${columnasVive} FROM evaluados WHERE criterios_cumplidos = 3
    ORDER BY asistidas DESC, nombre_completo LIMIT 10`, [ROLES_CON_EXPEDIENTE]);
  return rows;
}

export async function obtenerAlumnosCercaVive() {
  const { rows } = await pool.query(`${consultaEvidenciasVive}, cercanos AS (
    SELECT *, MAX(criterios_cumplidos) OVER() AS maximo
    FROM evaluados WHERE criterios_cumplidos < 3
      AND (sesiones > 0 OR impacto_asistencias > 0 OR espiritualidad_asistencias > 0)
  )
  SELECT ${columnasVive} FROM cercanos WHERE criterios_cumplidos = maximo
  ORDER BY porcentaje_asistencia DESC NULLS LAST, nombre_completo LIMIT 10`, [ROLES_CON_EXPEDIENTE]);
  return rows;
}
