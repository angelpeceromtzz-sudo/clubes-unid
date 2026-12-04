// Avisos de apertura de la convocatoria de inscripción (formulario).
//
// Tres avisos por ciclo y suscriptor: "programada" al aprobarse o al
// suscribirse, "manana" 24 horas antes y "abierta" a la hora de apertura.
// El canal in-app siempre se escribe; el correo se envía solo a los clubes
// suscritos, sin consultar la preferencia global ni la frecuencia de correo.
import { mailer } from './mailer.js';

export const TIPOS_AVISO_CONVOCATORIA = Object.freeze(['programada', 'manana', 'abierta']);
const DIA_MS = 24 * 60 * 60 * 1000;

function fechaValida(valor) {
  if (valor == null) return null;
  const fecha = valor instanceof Date ? valor : new Date(valor);
  return Number.isFinite(fecha.getTime()) ? fecha : null;
}

/** Clasifica el aviso que corresponde según la fecha de apertura y `ahora`. */
export function tipoAvisoPorFecha({ fechaApertura, ahora = new Date() }) {
  const apertura = fechaValida(fechaApertura);
  const instante = fechaValida(ahora);
  if (!apertura || !instante) return null;
  if (instante.getTime() >= apertura.getTime()) return 'abierta';
  if (instante.getTime() >= apertura.getTime() - DIA_MS) return 'manana';
  return null;
}

export function escaparHtml(valor) {
  return String(valor ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function formatearFechaApertura(valor) {
  const fecha = fechaValida(valor);
  if (!fecha) return 'fecha por definir';
  return new Intl.DateTimeFormat('es-MX', {
    day: 'numeric', month: 'long', year: 'numeric',
    hour: '2-digit', minute: '2-digit', timeZone: 'America/Merida',
  }).format(fecha);
}

/** Textos de los tres avisos, reutilizables por campana y correo. */
export function contenidoAvisoConvocatoria({ nombreClub, fechaApertura, tipo }) {
  const club = String(nombreClub || 'El club').trim();
  const fecha = formatearFechaApertura(fechaApertura);
  let titulo;
  let mensaje;

  if (tipo === 'programada') {
    titulo = `Convocatoria de ${club}`;
    mensaje = `${club} abrirá su convocatoria el ${fecha}. Puedes activar «Notificar» en la página del club para recibir los recordatorios.`;
  } else if (tipo === 'manana') {
    titulo = `Mañana abren las convocatorias de ${club}`;
    mensaje = `Mañana abren las convocatorias de ${club}. Revisa tu formulario de inscripción.`;
  } else if (tipo === 'abierta') {
    titulo = `Ya está abierta la convocatoria de ${club}`;
    mensaje = `Ya está abierta la convocatoria de ${club}. Entra al catálogo y postúlate.`;
  } else {
    return null;
  }

  const seguro = escaparHtml(club);
  const html = `<div style="font-family:Arial,sans-serif;color:#0e162c">`
    + `<h2 style="color:#b45309">${escaparHtml(titulo)}</h2>`
    + `<p>${escaparHtml(mensaje)}</p>`
    + `<p style="font-size:12px;color:#64748b">Recibes este aviso porque seguiste a <strong>${seguro}</strong> en Clubs UNID.</p>`
    + '</div>';
  return { titulo, mensaje, textoPlano: mensaje, html };
}

async function obtenerEmisor(db, idClub) {
  const responsable = await db.query(
    'SELECT id_responsable_club FROM clubes_operativos WHERE id_club = $1',
    [idClub],
  );
  if (responsable.rows[0]?.id_responsable_club) return responsable.rows[0].id_responsable_club;
  const alterno = await db.query(
    'SELECT id_usuario FROM usuarios ORDER BY id_rol DESC, id_usuario LIMIT 1',
  );
  return alterno.rows[0]?.id_usuario ?? null;
}

async function suscriptoresDelClub(db, idClub) {
  const resultado = await db.query(
    `SELECT u.id_usuario, u.correo_institucional
     FROM usuario_clubes_convocatorias s
     JOIN usuarios u ON u.id_usuario = s.id_usuario
     WHERE s.id_club = $1
     ORDER BY s.id_usuario`,
    [idClub],
  );
  return resultado.rows;
}

async function registrarEnvio(db, { idCiclo, idClub, idUsuario, tipo }) {
  const resultado = await db.query(
    `INSERT INTO convocatorias_avisos_enviados
       (id_convocatoria_inscripcion, id_club, id_usuario, tipo_aviso)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (id_convocatoria_inscripcion, id_usuario, tipo_aviso) DO NOTHING
     RETURNING tipo_aviso`,
    [idCiclo, idClub, idUsuario, tipo],
  );
  return resultado.rows.length > 0;
}

/**
 * Envía un tipo de aviso a todos los suscriptores del club. Los envíos ya
 * registrados se omiten, de modo que reiniciar el job no duplique correos.
 */
export async function enviarAviso({
  db, mailer: proveedorCorreo = mailer, idCiclo, idClub, nombreClub,
  fechaApertura, tipo,
}) {
  const contenido = contenidoAvisoConvocatoria({ nombreClub, fechaApertura, tipo });
  if (!contenido) return 0;
  const [suscriptores, idEmisor] = await Promise.all([
    suscriptoresDelClub(db, idClub),
    obtenerEmisor(db, idClub),
  ]);
  let enviados = 0;

  for (const suscriptor of suscriptores) {
    // eslint-disable-next-line no-await-in-loop
    const nuevo = await registrarEnvio(db, { idCiclo, idClub, idUsuario: suscriptor.id_usuario, tipo });
    if (!nuevo) continue;
    if (idEmisor) {
      // eslint-disable-next-line no-await-in-loop
      await db.query(
        `INSERT INTO notificaciones
           (id_emisor, titulo, mensaje, audiencia, id_club, id_destinatario)
         VALUES ($1, $2, $3, 'club', $4, $5)`,
        [idEmisor, contenido.titulo, contenido.mensaje, idClub, suscriptor.id_usuario],
      );
    }
    try {
      // eslint-disable-next-line no-await-in-loop
      await proveedorCorreo.enviarCorreo({
        correo: suscriptor.correo_institucional,
        asunto: contenido.titulo,
        textoPlano: contenido.textoPlano,
        html: contenido.html,
      });
    } catch (err) {
      // La notificación in-app ya quedó registrada: el correo es best-effort
      // y no se reintenta para no enviar duplicados.
      console.error('No se pudo enviar el correo de convocatoria:', {
        codigo: err?.code, mensaje: err?.message,
      });
    }
    enviados += 1;
  }
  return enviados;
}

/** Aviso 1: se llama al aprobar la convocatoria o al suscribirse al club. */
export async function avisarConvocatoriaProgramada({
  db, mailer: proveedorCorreo = mailer, idCiclo, ahora = new Date(),
}) {
  const ciclo = await db.query(
    `SELECT ci.id_club, ci.fecha_apertura_programada, c.nombre_club
     FROM convocatorias_inscripcion ci
     JOIN clubes_operativos c ON c.id_club = ci.id_club
     WHERE ci.id_convocatoria_inscripcion = $1`,
    [idCiclo],
  );
  const fila = ciclo.rows[0];
  const apertura = fechaValida(fila?.fecha_apertura_programada);
  const instante = fechaValida(ahora);
  if (!fila || !apertura || !instante || apertura.getTime() <= instante.getTime()) return 0;
  return enviarAviso({
    db,
    mailer: proveedorCorreo,
    idCiclo,
    idClub: fila.id_club,
    nombreClub: fila.nombre_club,
    fechaApertura: fila.fecha_apertura_programada,
    tipo: 'programada',
  });
}

/** Avisos 2 y 3: los dispara el programador periódico. */
export async function revisarAvisosConvocatorias({
  db, mailer: proveedorCorreo = mailer, ahora = new Date(),
}) {
  const ciclos = await db.query(
    `SELECT ci.id_convocatoria_inscripcion, ci.id_club,
            ci.fecha_apertura_programada, c.nombre_club
     FROM convocatorias_inscripcion ci
     JOIN clubes_operativos c ON c.id_club = ci.id_club
     WHERE ci.fecha_apertura_programada IS NOT NULL
       AND ci.cerrada_manualmente = FALSE
     ORDER BY ci.fecha_apertura_programada`,
  );
  let enviados = 0;
  for (const ciclo of ciclos.rows) {
    const tipo = tipoAvisoPorFecha({ fechaApertura: ciclo.fecha_apertura_programada, ahora });
    if (!tipo) continue;
    // eslint-disable-next-line no-await-in-loop
    enviados += await enviarAviso({
      db,
      mailer: proveedorCorreo,
      idCiclo: ciclo.id_convocatoria_inscripcion,
      idClub: ciclo.id_club,
      nombreClub: ciclo.nombre_club,
      fechaApertura: ciclo.fecha_apertura_programada,
      tipo,
    });
  }
  return enviados;
}
