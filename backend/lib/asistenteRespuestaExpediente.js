const normalizar = texto => String(texto || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const palabrasGenerales = new Set(['hola', 'buenas', 'hey', 'gracias', 'ayuda', 'uriel', 'vive', 'mfi', 'misiones', 'trineo', 'club', 'clubes', 'actividad', 'actividades', 'alumno', 'alumnos', 'estudiante', 'estudiantes', 'expediente', 'mural', 'coordinacion', 'rectoria', 'admin', 'administrador', 'correo', 'rol', 'roles', 'si', 'no']);
const fecha = valor => valor instanceof Date ? valor.toISOString().slice(0, 10) : valor ? String(valor).slice(0, 10) : null;
const lista = (registros, formatear, maximo = 6) => {
  const visibles = registros.slice(0, maximo).map(formatear).join('; ');
  return `${visibles}${registros.length > maximo ? `; y ${registros.length - maximo} más` : ''}.`;
};

export function esNombreSolo(pregunta) {
  const texto = String(pregunta || '').trim();
  return /^[\p{L}][\p{L}'-]{2,49}$/u.test(texto) && !palabrasGenerales.has(normalizar(texto));
}

export function pideMayorExpediente(pregunta) {
  const texto = normalizar(pregunta);
  return /\bexpedientes?\b/.test(texto)
    && /\b(?:mas|mayor)\s+(?:(?:numero|cantidad|total)\s+de\s+)?registros\b|\bregistros\s+(?:mas\s+altos?|mayores?)\b/.test(texto)
    && /\b(?:alumnos?|estudiantes?|personas?|quien|cual|expediente)\b/.test(texto);
}

export function pideAlumnoMasClubes(pregunta) {
  const texto = normalizar(pregunta);
  return /\b(?:alumnos?|estudiantes?|personas?|quien|cual|quienes)\b/.test(texto)
    && /\b(?:mas|mayor(?:\s+numero|\s+cantidad)?)\b/.test(texto)
    && /\b(?:clubes|clubs)\b/.test(texto)
    && !/\b(?:activos?|registros|inscripciones|postulaciones|asistencias|actividades)\b/.test(texto);
}

export function solicitaExpedienteCompleto(pregunta) {
  const texto = normalizar(pregunta);
  return /\b(?:abre|abrir|muestra|muestras|muestrame|mostrar|ver|quiero|dame|ensename|consulta|consultar)\b.{0,80}\b(?:expediente|ficha|historial completo|todos (?:los )?datos|toda (?:la )?informacion)\b/.test(texto)
    || /^\s*(?:expediente|ficha|historial completo)\b/.test(texto)
    || /^\s*¿?\s*(?:y\s+)?(?:su|el)\s+(?:expediente|ficha)\b/.test(texto)
    || /\b(?:cual es|donde esta)\s+(?:el|su)\s+(?:expediente|ficha)\b/.test(texto);
}

export function extraerBusquedaPersona(pregunta) {
  const correo = pregunta.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i)?.[0];
  if (correo) return correo;
  const matricula = pregunta.match(/\b\d{7,12}\b/)?.[0];
  if (matricula) return matricula;
  const nombre = pregunta.match(/[\p{Lu}][\p{L}.'-]+(?:\s+[\p{Lu}][\p{L}.'-]+){1,5}/u)?.[0];
  return nombre?.replace(/^(?:Expediente|Ficha|Alumno|Alumna|Estudiante|Usuario|Usuaria)\s+/i, '') || null;
}

export function esSeguimientoExpediente(pregunta) {
  const texto = normalizar(pregunta);
  if (/\b(?:clubes? activos?|clubes? con mas|clubes? con menos|actividades? con mas|actividades? con menos|alumnos? hay|usuarios? hay)\b/.test(texto)) return false;
  if (/\b(?:club|equipo|taller|actividad) (?:de|del|llamad[oa])\s+\w+/.test(texto) && !/\b(?:su|sus|ella|tiene|tuvo)\b/.test(texto)) return false;
  const referencia = /\b(?:su|sus|el|ella|tiene|tuvo|esta|estuvo)\b|^\s*¿?\s*y\b/.test(texto);
  const tema = /\b(?:expediente|ficha|rol|perfil|correo|email|matricula|carrera|licenciatura|cuatrimestre|telefono|nacimiento|edad|clubes?|membresias?|inscripciones?|postulaciones?|solicitudes?|asistencias?|sesiones?|faltas?|ausencias?|actividades?|reconocimientos?|insignias?)\b/.test(texto);
  return referencia && tema;
}

function periodoSolicitado(pregunta) {
  const texto = normalizar(pregunta);
  const hoy = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Merida', year: 'numeric', month: 'numeric' }).formatToParts(new Date());
  const actual = Object.fromEntries(hoy.map(parte => [parte.type, Number(parte.value)]));
  if (/\beste mes\b/.test(texto)) return { anio: actual.year, mes: actual.month };
  if (/\bmes pasado\b/.test(texto)) return actual.month === 1 ? { anio: actual.year - 1, mes: 12 } : { anio: actual.year, mes: actual.month - 1 };
  if (/\b(?:este ano|ano actual)\b/.test(texto)) return { anio: actual.year };
  if (/\bano pasado\b/.test(texto)) return { anio: actual.year - 1 };
  const anio = Number(texto.match(/\b20\d{2}\b/)?.[0]) || null;
  const meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const mes = meses.findIndex(nombre => new RegExp(`\\b${nombre}\\b`).test(texto)) + 1;
  if (mes) return { anio: anio || actual.year, mes };
  if (anio) return { anio };
  return null;
}

function nombreMencionado(registros, pregunta, campo) {
  const texto = normalizar(pregunta);
  return [...new Set(registros.map(item => item[campo]).filter(Boolean))]
    .sort((a, b) => b.length - a.length)
    .find(nombre => {
      const completo = normalizar(nombre);
      const corto = completo.replace(/^(?:club|equipo|taller) de(?:l)?\s+/, '');
      return texto.includes(completo) || (corto.length >= 5 && texto.includes(corto));
    });
}

function filtrarPorPeriodo(registros, pregunta, obtenerFecha) {
  const periodo = periodoSolicitado(pregunta);
  if (!periodo) return registros;
  return registros.filter(item => {
    const dia = fecha(obtenerFecha(item, periodo));
    return dia && Number(dia.slice(0, 4)) === periodo.anio && (!periodo.mes || Number(dia.slice(5, 7)) === periodo.mes);
  });
}

function filtrarSesiones(datos, pregunta) {
  const periodo = periodoSolicitado(pregunta);
  const nombreClub = nombreMencionado(datos.asistencia_por_club || [], pregunta, 'nombre_club');
  const registros = (datos.sesiones || []).filter(item => {
    const dia = fecha(item.fecha);
    if (nombreClub && item.nombre_club !== nombreClub) return false;
    if (periodo && (!dia || Number(dia.slice(0, 4)) !== periodo.anio || (periodo.mes && Number(dia.slice(5, 7)) !== periodo.mes))) return false;
    return true;
  }).sort((a, b) => (fecha(b.fecha) || '').localeCompare(fecha(a.fecha) || '') || String(b.hora_inicio || '').localeCompare(String(a.hora_inicio || '')));
  const alcance = [nombreClub ? `en ${nombreClub}` : null, periodo ? `durante ${periodo.mes ? `${String(periodo.mes).padStart(2, '0')}/${periodo.anio}` : periodo.anio}` : null].filter(Boolean).join(' ');
  return { registros, alcance: alcance ? ` ${alcance}` : '' };
}

export function responderConsultaExpediente(ficha, pregunta) {
  const datos = ficha.expediente;
  if (!datos?.perfil) return null;
  const texto = normalizar(pregunta);
  const perfil = datos.perfil;
  const resumen = datos.resumen;
  const nombre = ficha.nombre;

  if (/\b(telefono|celular|contacto)\b/.test(texto)) {
    const telefonos = [perfil.telefono_celular, perfil.telefono_contacto].filter(Boolean);
    const unicos = [...new Set(telefonos)];
    return unicos.length ? `Teléfono de ${nombre}: ${unicos.join('; contacto de inscripción: ')}.` : `No hay un teléfono registrado para ${nombre}.`;
  }
  if (/\b(nacimiento|nacio|cumpleanos|edad)\b/.test(texto)) {
    const nacimiento = fecha(perfil.fecha_nacimiento);
    if (!nacimiento) return `No hay fecha de nacimiento registrada para ${nombre}.`;
    if (/\bedad\b/.test(texto)) {
      const partes = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Merida', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date());
      const hoy = Object.fromEntries(partes.map(parte => [parte.type, Number(parte.value)]));
      const [anio, mes, dia] = nacimiento.split('-').map(Number);
      const edad = hoy.year - anio - (hoy.month < mes || (hoy.month === mes && hoy.day < dia) ? 1 : 0);
      return `${nombre} tiene ${edad} años. Fecha de nacimiento: ${nacimiento}.`;
    }
    return `La fecha de nacimiento de ${nombre} es ${nacimiento}.`;
  }
  if (/\b(correo|email|mail)\b/.test(texto)) return `${nombre}: ${ficha.correo || 'sin correo institucional registrado'}.`;
  if (/\bmatricula\b/.test(texto)) return `La matrícula de ${nombre} es ${perfil.matricula || 'no registrada'}.`;
  if (/\b(id institucional|identificador institucional)\b/.test(texto)) return `El identificador institucional de ${nombre} es ${perfil.institutional_id || 'no registrado'}.`;
  if (/\b(carrera|licenciatura)\b/.test(texto)) return `${nombre} estudia ${perfil.licenciatura || 'una carrera no registrada en el expediente'}.`;
  if (/\bcuatrimestre\b/.test(texto)) return `Cuatrimestre de ${nombre}: ${perfil.cuatrimestre || 'no registrado'}.`;
  if (/\b(cuenta activa|cuenta desactivada|activo en el sistema)\b/.test(texto)) return `La cuenta de ${nombre} está ${ficha.cuenta_activa ? 'activa' : 'desactivada'}.`;
  if (/\b(ultimo acceso|ultima conexion)\b/.test(texto)) return perfil.last_login ? `El último acceso de ${nombre} fue el ${fecha(perfil.last_login)}.` : `No hay un último acceso registrado para ${nombre}.`;
  if (/\b(primer registro|ultimo registro)\b/.test(texto)) {
    const primero = /primer registro/.test(texto);
    const valor = primero ? resumen.primer_registro : resumen.ultimo_registro;
    return valor ? `El ${primero ? 'primer' : 'último'} registro de participación de ${nombre} fue el ${fecha(valor)}.` : `${nombre} no tiene registros de participación fechados.`;
  }

  if (/\b(reconocimiento|reconocimientos|insignia|insignias)\b/.test(texto)) {
    const registros = filtrarPorPeriodo(datos.reconocimientos || [], pregunta, (item, periodo) => periodo.mes ? item.otorgada_en : item.anio ? `${item.anio}-01-01` : item.otorgada_en);
    return registros.length ? `${nombre} tiene ${registros.length} reconocimiento${registros.length === 1 ? '' : 's'}: ${lista(registros, item => `${item.actividad} (${item.edicion || item.anio}${item.edicion && item.anio ? `, ${item.anio}` : ''})`)}` : `${nombre} no tiene reconocimientos registrados${periodoSolicitado(pregunta) ? ' para ese periodo' : ''}.`;
  }
  if (/\b(postulacion|postulaciones|solicitud|solicitudes)\b/.test(texto)) {
    const club = nombreMencionado(datos.postulaciones || [], pregunta, 'nombre_club');
    const registros = filtrarPorPeriodo((datos.postulaciones || []).filter(item => !club || item.nombre_club === club), pregunta, item => item.fecha_envio);
    return registros.length ? `${nombre} tiene ${registros.length} postulacion${registros.length === 1 ? '' : 'es'}: ${lista(registros, item => `${item.nombre_club} (${item.status}${item.bloque_asignado ? `, bloque ${item.bloque_asignado}` : ''}${item.fecha_envio ? `, enviada ${fecha(item.fecha_envio)}` : ''}${item.fecha_respuesta ? `, respuesta ${fecha(item.fecha_respuesta)}` : ''}${item.motivo_rechazo ? `, motivo: ${item.motivo_rechazo}` : ''})`)}` : `${nombre} no tiene postulaciones registradas.`;
  }
  if (/\b(actividad|actividades|edicion|ediciones)\b/.test(texto)) {
    const todas = [...(datos.actividades_asistencia || []), ...(datos.actividades || [])];
    const actividad = nombreMencionado(todas, pregunta, 'actividad');
    const asistencias = filtrarPorPeriodo((datos.actividades_asistencia || []).filter(item => !actividad || item.actividad === actividad), pregunta, item => item.fecha_inicio || item.registrada_en);
    const registros = filtrarPorPeriodo((datos.actividades || []).filter(item => !actividad || item.actividad === actividad), pregunta, item => item.fecha_inicio || item.creado_en);
    if (/\b(inscripcion|inscripciones|registro|registros)\b/.test(texto)) return registros.length ? `${nombre} tiene ${registros.length} registro${registros.length === 1 ? '' : 's'} en actividades: ${lista(registros, item => `${item.actividad} (${item.edicion}, ${item.estado_registro}${item.fecha_inicio ? `, ${fecha(item.fecha_inicio)}` : ''})`)}` : `${nombre} no tiene registros en actividades.`;
    const presentes = asistencias.filter(item => item.estado === 'presente').length;
    return asistencias.length ? `${nombre} tiene ${asistencias.length} registro${asistencias.length === 1 ? '' : 's'} de asistencia a actividades; ${presentes} con asistencia presente: ${lista(asistencias, item => `${item.actividad} (${item.edicion}, ${item.estado}${item.fecha_inicio ? `, ${fecha(item.fecha_inicio)}` : ''})`)}` : `${nombre} no tiene asistencias a actividades registradas.`;
  }

  if (/\b(asistencia|asistencias|sesion|sesiones|faltas?|ausencias?|ausentes?|presentes?|justificad[ao]s?|porcentaje)\b/.test(texto)) {
    const { registros, alcance } = filtrarSesiones(datos, pregunta);
    const total = registros.length;
    const presentes = registros.filter(item => item.estado === 'presente').length;
    const justificadas = registros.filter(item => item.estado === 'justificado').length;
    const ausentes = registros.filter(item => item.estado === 'ausente').length;
    const usarResumen = !alcance;
    const sesiones = usarResumen ? resumen.sesiones_registradas : total;
    const asistidas = usarResumen ? resumen.sesiones_asistidas : presentes + justificadas;
    const porcentaje = usarResumen ? resumen.porcentaje_asistencia : total ? Math.round(((presentes + justificadas) / total) * 100) : null;
    const presentesFinal = usarResumen ? resumen.presentes : presentes;
    const justificadasFinal = usarResumen ? resumen.justificadas : justificadas;
    const ausentesFinal = usarResumen ? resumen.ausentes : ausentes;
    if (/\b(por club|cada club)\b/.test(texto)) {
      const grupos = usarResumen ? datos.asistencia_por_club || [] : [...registros.reduce((acumulado, item) => {
        const grupo = acumulado.get(item.nombre_club) || { nombre_club: item.nombre_club, sesiones_registradas: 0, presentes: 0, justificadas: 0, ausentes: 0 };
        grupo.sesiones_registradas++;
        if (item.estado === 'presente') grupo.presentes++;
        if (item.estado === 'justificado') grupo.justificadas++;
        if (item.estado === 'ausente') grupo.ausentes++;
        acumulado.set(item.nombre_club, grupo);
        return acumulado;
      }, new Map()).values()];
      return grupos.length ? `Asistencia de ${nombre} por club${alcance}: ${lista(grupos, item => `${item.nombre_club}: ${item.sesiones_registradas} sesiones, ${item.presentes} presentes, ${item.justificadas} justificadas y ${item.ausentes} ausentes`)}` : `${nombre} no tiene asistencias a clubes registradas${alcance}.`;
    }
    if (/\b(faltas?|ausencias?|ausentes?)\b/.test(texto)) return `${nombre} tiene ${ausentesFinal} ausencia${ausentesFinal === 1 ? '' : 's'} registrada${ausentesFinal === 1 ? '' : 's'}${alcance}.`;
    if (/\bjustificad[ao]s?\b/.test(texto)) return `${nombre} tiene ${justificadasFinal} asistencia${justificadasFinal === 1 ? '' : 's'} justificada${justificadasFinal === 1 ? '' : 's'}${alcance}.`;
    if (/\bpresentes?\b/.test(texto)) return `${nombre} tiene ${presentesFinal} asistencia${presentesFinal === 1 ? '' : 's'} presente${presentesFinal === 1 ? '' : 's'}${alcance}.`;
    if (/\b(ultima|ultima sesion|reciente)\b/.test(texto) && /\bsesion/.test(texto)) {
      const ultima = registros[0];
      return ultima ? `La última sesión registrada de ${nombre}${alcance} fue el ${fecha(ultima.fecha)} en ${ultima.nombre_club}: ${ultima.estado}${ultima.motivo_justificacion ? ` (${ultima.motivo_justificacion})` : ''}.` : `${nombre} no tiene sesiones registradas${alcance}.`;
    }
    if (/\b(historial|detalle|cuales|cuando)\b/.test(texto)) return total ? `Sesiones de ${nombre}${alcance} (${total}): ${lista(registros, item => `${fecha(item.fecha)} en ${item.nombre_club}, ${item.estado}${item.motivo_justificacion ? ` (${item.motivo_justificacion})` : ''}`)}` : `${nombre} no tiene sesiones registradas${alcance}.`;
    return `${nombre} tiene ${sesiones} sesiones registradas${alcance}: ${asistidas} con asistencia (${presentesFinal} presentes y ${justificadasFinal} justificadas) y ${ausentesFinal} ausencias. Su porcentaje de asistencia es ${porcentaje === null ? 'no disponible' : `${porcentaje}%`}.`;
  }

  if (/\b(club|clubes|membresia|membresias|inscripcion|inscripciones)\b/.test(texto)) {
    const club = nombreMencionado(datos.inscripciones || [], pregunta, 'nombre_club');
    const registros = filtrarPorPeriodo((datos.inscripciones || []).filter(item => !club || item.nombre_club === club), pregunta, item => item.fecha_inscripcion);
    const activos = registros.filter(item => item.estatus === 'activo');
    if (periodoSolicitado(pregunta) && /\b(activo|activos|activa|activas|pertenecia)\b/.test(texto)) return `El expediente de ${nombre} muestra las fechas de ingreso y baja, pero no registra el estado de cada membresía en ese periodo.`;
    if (/\b(dirige|a cargo|preside|presidente|vicepresidente|responsable)\b/.test(texto)) {
      const aCargo = ficha.clubes_a_cargo || [];
      return aCargo.length ? `Clubes a cargo de ${nombre}: ${lista(aCargo, item => `${item.nombre_club} (${item.relacion})`)}` : `${nombre} no tiene clubes a cargo registrados.`;
    }
    if (/\b(actual|actuales|activo|activos|pertenece|esta inscrito|esta inscrita)\b/.test(texto)) return activos.length ? `${nombre} tiene ${activos.length} membresía${activos.length === 1 ? '' : 's'} activa${activos.length === 1 ? '' : 's'}: ${activos.map(item => item.nombre_club).join(', ')}.` : `${nombre} no tiene una membresía activa en clubes.`;
    if (/\b(cuantos|cuantas|total|numero|cantidad)\b/.test(texto)) {
      if (club || periodoSolicitado(pregunta) || /\binscripciones?\b/.test(texto)) return `${nombre} tiene ${registros.length} ${registros.length === 1 ? 'inscripción' : 'inscripciones'} en ${club || 'clubes'}${periodoSolicitado(pregunta) ? ' durante el periodo indicado' : ''}.`;
      return `${nombre} ha participado en ${resumen.clubes_distintos} club${resumen.clubes_distintos === 1 ? '' : 'es'} distintos y tiene ${resumen.membresias_activas} membresía${resumen.membresias_activas === 1 ? '' : 's'} activa${resumen.membresias_activas === 1 ? '' : 's'}.`;
    }
    return registros.length ? `Membresías de ${nombre}: ${lista(registros, item => `${item.nombre_club} (${item.estatus}, ingreso ${fecha(item.fecha_inscripcion) || 'sin fecha'}${item.fecha_baja ? `, baja ${fecha(item.fecha_baja)}` : ''})`)}` : `${nombre} no tiene membresías en clubes registradas.`;
  }

  if (/\b(trayectoria|resumen|que sabes|que informacion|participacion)\b/.test(texto)) return `${nombre} ha participado en ${resumen.clubes_distintos} clubes, tiene ${resumen.membresias_activas} membresías activas y ${resumen.total_postulaciones} postulaciones. Registra ${resumen.sesiones_asistidas} asistencias de ${resumen.sesiones_registradas} sesiones (${resumen.porcentaje_asistencia === null ? 'sin porcentaje disponible' : `${resumen.porcentaje_asistencia}%`}) y ${resumen.actividades_asistidas} asistencias a actividades.`;
  return null;
}

export function prepararDatosExpediente(ficha, pregunta) {
  const datos = ficha.expediente;
  if (!datos?.perfil) return ficha;
  const texto = normalizar(pregunta);
  const resultado = {
    nombre: ficha.nombre,
    rol_actual: ficha.rol,
    cuenta_activa: ficha.cuenta_activa,
    perfil: {
      correo_institucional: datos.perfil.correo_institucional,
      institutional_id: datos.perfil.institutional_id,
      matricula: datos.perfil.matricula,
      cuatrimestre: datos.perfil.cuatrimestre,
      licenciatura: datos.perfil.licenciatura,
      fecha_registro: datos.perfil.fecha_registro,
    },
    resumen: datos.resumen,
  };
  const categorias = {
    inscripciones: /\b(club|clubes|membresia|membresias|inscripcion|inscripciones|trayectoria|participacion)\b/,
    postulaciones: /\b(postulacion|postulaciones|solicitud|solicitudes|trayectoria)\b/,
    asistencia_por_club: /\b(asistencia|asistencias|sesion|sesiones|faltas?|ausencias?|periodo)\b/,
    sesiones: /\b(asistencia|asistencias|sesion|sesiones|faltas?|ausencias?|periodo|justificacion)\b/,
    actividades_asistencia: /\b(actividad|actividades|edicion|ediciones|trayectoria)\b/,
    actividades: /\b(actividad|actividades|edicion|ediciones|registro|registros)\b/,
    reconocimientos: /\b(reconocimiento|reconocimientos|insignia|insignias|trayectoria)\b/,
  };
  const pertinente = Object.entries(categorias).filter(([, patron]) => patron.test(texto)).map(([categoria]) => categoria);
  const seleccion = pertinente.length ? pertinente : Object.keys(categorias);
  for (const categoria of seleccion) {
    const registros = datos[categoria] || [];
    const limite = categoria === 'sesiones' ? 80 : 30;
    resultado[categoria] = registros.slice(0, limite);
    if (registros.length > limite) resultado[`${categoria}_omitidos`] = registros.length - limite;
  }
  return resultado;
}
