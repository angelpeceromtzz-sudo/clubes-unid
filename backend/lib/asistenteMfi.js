const normalizar = valor => String(valor || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function pideAlumnosCumplenVive(pregunta) {
  const texto = normalizar(pregunta);
  return /\b(?:vive|mfi|formacion integral)\b/.test(texto)
    && /\b(?:alumnos?|estudiantes?|personas?|quien|quienes)\b/.test(texto)
    && /\b(?:cumplir|cumplen|cumple|cumplimiento|acreditar|acreditan|acredita|candidatos?)\b/.test(texto);
}

export function pideAlumnosCercaVive(pregunta, contexto = null) {
  const texto = normalizar(pregunta);
  const referenciaVive = /\b(?:vive|mfi|formacion integral)\b/.test(texto) || contexto?.tipo === 'mfi_cumplimiento' || contexto?.tipo === 'mfi_cercanos';
  return referenciaVive && /\b(?:cerca|cercano|cercana|cercanos|cercanas|proximo|proxima|proximos|proximas)\b/.test(texto);
}

export function responderMfi(pregunta, contextoMfi = false) {
  const texto = normalizar(pregunta);
  if (/\b(?:cuantos?|cuantas?|total|numero)\b/.test(texto) && /\b(?:clubes?|actividades?|alumnos?|estudiantes?)\b/.test(texto)) return null;
  const temaExplicito = /\b(?:mfi|vive|formacion integral|modelo de formacion|impacto social|vida universitaria|espiritualidad|aprendizaje experiencial)\b/.test(texto);
  const temaSeguimiento = contextoMfi && /\b(?:valores?|fundamentos?|areas?|dimensiones?|clubes?|programas?|proyectos?|habilidades?|metodologia|conoce|expresa|entrega|retiros?|misiones?|centro formador)\b/.test(texto);
  const valoresUnid = /\b(?:valores? (?:de|del|en) (?:unid|vive|modelo)|seis valores|6 valores|nuestros valores)\b/.test(texto);
  if (!temaExplicito && !temaSeguimiento && !valoresUnid) return null;

  if (/\b(?:alumnos?|estudiantes?|personas?)\b/.test(texto) && /\b(?:cumplir|cumplen|cumplimiento|acreditar|acreditan|evaluar|evaluacion)\b/.test(texto)) {
    return { respuesta: 'El material de Vive describe sus áreas y valores, pero no establece criterios formales para acreditar a un alumno. El sistema registra participación y asistencia; no evalúa la práctica de los seis valores. Puedo mostrar evidencias registradas, pero no afirmar un cumplimiento formal sin una rúbrica definida.', paginas: [3, 4] };
  }

  if (/\b(?:aprendizaje experiencial|experiencia concreta|conceptualizacion|metodologia)\b/.test(texto)) {
    return { respuesta: 'El aprendizaje experiencial de Vive sigue un ciclo: experiencia concreta, reflexión, conceptualización y aplicación. Lo aprendido se lleva de nuevo a situaciones reales.', paginas: [9] };
  }
  if (/\b(?:conoce|expresa|entrega)\b/.test(texto)) {
    return { respuesta: 'Vive propone disfrutar cada paso del camino: Conoce (sé tú mismo, cree en ti y construye relaciones auténticas), Expresa (sé leal, honra a tu familia y defiende tu opinión) y Entrega (busca el bien común, apoya a otros, comparte quién eres y trasciende).', paginas: [5] };
  }
  if (/\b(?:materias|asignaturas|humanidades|etica profesional|responsabilidad social|fe y mundo)\b/.test(texto)) {
    return { respuesta: 'El eje transversal de Humanidades relaciona seis materias con los valores: Ser Humano con verdad; Valores en lo Personal con confianza; Valores en lo Común con respeto; Ética Profesional con solidaridad; Fe y Mundo Contemporáneo con fraternidad; y Responsabilidad Social con caridad.', paginas: [4] };
  }
  if (/\b(?:valores?|verdad|confianza|respeto|solidaridad|fraternidad|caridad)\b/.test(texto) && !/\b(?:impacto social|vida universitaria|espiritualidad)\b/.test(texto)) {
    return { respuesta: 'Los seis valores de Vive son verdad, confianza, respeto, solidaridad, fraternidad y caridad. Se practican en la comunidad UNID para fortalecer el autoconocimiento y las relaciones interpersonales.', paginas: [3, 4] };
  }
  if (/\bimpacto social\b/.test(texto)) {
    return { respuesta: 'Impacto social invita a comprometerse con realidades de la comunidad y actuar como agente de cambio dentro y fuera de la Universidad. El modelo incluye sostenibilidad, voluntariado y acción social, con proyectos como reforestación, reciclaje, campañas y visitas comunitarias. Busca desarrollar compromiso, responsabilidad social y empatía; fomenta solidaridad, caridad y respeto.', paginas: [6] };
  }
  if (/\bvida universitaria\b/.test(texto) || (/\bclubes?\b/.test(texto) && (contextoMfi || temaExplicito))) {
    return { respuesta: 'Vida Universitaria complementa la formación profesional con liderazgo estudiantil, arte y cultura, deporte, salud y recreación. Los clubes son una forma de vivir esas experiencias; el modelo también menciona talleres, intercambios, presentaciones y torneos. Busca fortalecer liderazgo, creatividad, disciplina y trabajo en equipo, junto con confianza, respeto y fraternidad.', paginas: [7] };
  }
  if (/\b(?:espiritualidad|centro formador|retiros?|misiones?)\b/.test(texto)) {
    return { respuesta: 'Espiritualidad propone vivir la fe mediante acompañamiento, dirección espiritual, retiros y misiones. El PDF incluye el Centro Formador, retiros de alumnos y colaboradores, y misiones de Semana Santa, Navidad y carcelarias. Busca desarrollar conciencia, comunión y trascendencia; fomenta fraternidad, caridad y verdad.', paginas: [8] };
  }
  if (/\b(?:areas?|dimensiones?|componentes?)\b/.test(texto)) {
    return { respuesta: 'Vive se organiza en cuatro áreas: Valores, Impacto Social, Vida Universitaria y Espiritualidad. Las experiencias de estas áreas acompañan al estudiante en su formación dentro y fuera del aula.', paginas: [3] };
  }
  return { respuesta: 'El Modelo de Formación Integral de UNID, Vive, se apoya en tres fundamentos: los valores, el alumno al centro y experiencias en un entorno adecuado. Busca que esas experiencias significativas ayuden al estudiante a actuar en situaciones reales, impactar positivamente en su vida y transformar su entorno. Sus áreas son Valores, Impacto Social, Vida Universitaria y Espiritualidad.', paginas: [2, 3] };
}
