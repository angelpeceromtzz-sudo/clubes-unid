/* Contenido del modal de Ayuda.
   Las guías viven aquí para ajustar el copy sin tocar el menú del componente.
   El modal detecta el rol del usuario y muestra solo la guía que le corresponde;
   quien no tiene una guía propia ve el objetivo general de Clubs UNID. */

// Contacto público de soporte. Se usa un número de ejemplo mientras no se
// defina el teléfono oficial de atención.
export const TELEFONO_SOPORTE = '+52 981 123 4567';
export const TELEFONO_SOPORTE_HREF = 'tel:+529811234567';

// Se deja en null mientras no exista una encuesta de retroalimentación del
// piloto. Al asignar una ruta (interna o externa), la fila «Danos tu opinión»
// deja de mostrarse como «Próximamente» y se vuelve navegable.
export const URL_OPINION = null;

const GUIA_ALUMNO = {
  clave: 'alumno',
  icono: 'graduation-cap',
  titulo: 'Guía para alumnos',
  subtitulo: 'Explora clubes, postúlate y sigue tu participación.',
  intro: 'Estos son los pasos principales para usar Clubs UNID como alumno.',
  pasos: [
    {
      titulo: 'Explora el catálogo',
      texto: 'Entra a Clubs y actividades y revisa los clubes que tienen convocatoria abierta.',
    },
    {
      titulo: 'Envía tu postulación',
      texto: 'Abre el detalle del club y usa «Inscribirme ahora». Puedes mantener hasta 3 postulaciones activas.',
    },
    {
      titulo: 'Sigue el estado',
      texto: 'En Mi panel → Mis postulaciones consulta si tu solicitud está postulada, en revisión, preseleccionada, convocada o aceptada.',
    },
    {
      titulo: 'Consulta horarios y avisos',
      texto: 'Revisa los horarios, avisos y actividades de tu club desde el panel. Solo puedes ser miembro de un club a la vez.',
    },
    {
      titulo: 'Registra tu asistencia',
      texto: 'Cuando una actividad lo requiera, usa el enlace o QR de registro que recibiste y conserva tu comprobante.',
    },
  ],
};

const GUIA_RESPONSABLE = {
  clave: 'responsable',
  icono: 'users',
  titulo: 'Guía para presidentes y responsables de club',
  subtitulo: 'Gestiona solicitudes, convocatorias y la participación de tu club.',
  intro: 'Estas son las herramientas principales del panel de responsable de club.',
  pasos: [
    {
      titulo: 'Revisa las solicitudes',
      texto: 'En Convocatorias → Formularios consulta las postulaciones recibidas y actualiza su estado.',
    },
    {
      titulo: 'Configura la convocatoria',
      texto: 'Define fechas de apertura y cierre, cupo y bloques de la convocatoria. La coordinación aprueba los cambios cuando corresponda.',
    },
    {
      titulo: 'Gestiona tu club',
      texto: 'Actualiza miembros, horarios, eventos, avisos y el chat del club desde las secciones del panel.',
    },
    {
      titulo: 'Pasa lista',
      texto: 'Desde Asistencia registra la llegada de los miembros y revisa los cambios en Historial.',
    },
    {
      titulo: 'Resuelve dudas',
      texto: 'Consulta las preguntas frecuentes o reporta un problema si necesitas apoyo del equipo administrativo.',
    },
  ],
};

const GUIA_MURAL = {
  clave: 'mural',
  icono: 'palette',
  titulo: 'Guía para responsables del mural',
  subtitulo: 'Administra el mural digital, las noticias y los eventos.',
  intro: 'Estas son las acciones disponibles para el responsable del mural.',
  pasos: [
    {
      titulo: 'Abre el mural digital',
      texto: 'Publica y edita el contenido visible en el mural del campus desde tu panel.',
    },
    {
      titulo: 'Gestiona noticias y eventos',
      texto: 'Redacta, revisa y administra las publicaciones que se muestran en el mural.',
    },
    {
      titulo: 'Cuida la información',
      texto: 'Verifica fechas, lugares y datos antes de publicar para evitar avisos incorrectos.',
    },
    {
      titulo: 'Reporta incidencias',
      texto: 'Si un contenido o una imagen no carga, usa Reportar un problema para avisar al equipo de soporte.',
    },
  ],
};

export const GUIA_OBJETIVO = {
  clave: 'objetivo',
  icono: 'sparkles',
  titulo: 'Objetivo de Clubs UNID',
  subtitulo: 'Qué es la plataforma y cómo acompaña la vida estudiantil.',
  intro: 'Clubs UNID es la plataforma de registro y gestión de clubes universitarios del campus Campeche. Conecta a la comunidad estudiantil con actividades formativas, deportivas, culturales y de servicio.',
  pasos: [
    {
      titulo: 'Explora y participa',
      texto: 'Consulta el catálogo, conoce las convocatorias y postúlate al club que mejor coincida con tus intereses.',
    },
    {
      titulo: 'Haz seguimiento',
      texto: 'Revisa horarios, avisos, actividades y asistencias desde tu panel.',
    },
    {
      titulo: 'Gestiona según tu rol',
      texto: 'Alumnos, responsables de club, mural y administración acceden a herramientas distintas para organizar la vida estudiantil.',
    },
  ],
};

const GUIAS_POR_ROL = {
  1: GUIA_ALUMNO,
  2: GUIA_RESPONSABLE,
  5: GUIA_RESPONSABLE,
  6: GUIA_MURAL,
};

export function obtenerGuiaAyuda(idRol) {
  return GUIAS_POR_ROL[Number(idRol)] || GUIA_OBJETIVO;
}

/* Devuelve la fila «Mi cuenta…» con su destino de panel. Los roles sin una
   entrada específica no muestran la fila porque no tienen un panel propio. */
export function obtenerAccesoPanel(usuario) {
  if (!usuario) return null;
  const idRol = Number(usuario.id_rol);

  if (idRol === 1) {
    return {
      titulo: 'Mi cuenta y postulaciones',
      subtitulo: 'Revisa tu perfil, tus postulaciones y el club al que perteneces.',
      ruta: '/campus/campeche/alumno/panel',
    };
  }
  if (idRol === 2 || idRol === 5) {
    return {
      titulo: 'Mi club y postulaciones',
      subtitulo: 'Gestiona solicitudes, miembros y convocatorias de tu club.',
      ruta: '/campus/campeche/portal/responsable-de-club/panel?seccion=convocatorias',
    };
  }
  if (idRol === 3 || idRol === 7) {
    return {
      titulo: 'Mi panel de administración',
      subtitulo: 'Usuarios, clubes, convocatorias y reportes.',
      ruta: '/admin/panel',
    };
  }
  if (idRol === 4) {
    return {
      titulo: 'Mi panel de rectoría',
      subtitulo: 'Consulta indicadores, padrón y revisión de actividades.',
      ruta: '/rectoria/panel',
    };
  }
  if (idRol === 6) {
    return {
      titulo: 'Mi panel de mural',
      subtitulo: 'Administra el mural, las noticias y los eventos.',
      ruta: '/mural/panel',
    };
  }
  return null;
}
