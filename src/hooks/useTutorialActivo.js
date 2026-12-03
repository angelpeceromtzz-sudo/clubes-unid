export const EVENTO_TUTORIAL_ESTADO = 'clubsunid:tutorial-estado';

/** Detecta marcas pendientes o en curso de cualquier tutorial de la cuenta. */
export function hayTutorialActivo(storage = obtenerStorage(), idUsuario = null) {
  if (!storage) return false;

  try {
    for (let indice = 0; indice < storage.length; indice += 1) {
      const clave = storage.key(indice);
      if (!clave?.startsWith('tutorial_')) continue;
      // Si se conoce la cuenta, una marca de otro usuario no debe suprimir noticias.
      if (idUsuario !== null && !clave.includes(`_${idUsuario}_`)) continue;

      if (clave.endsWith('_pending') && storage.getItem(clave)) return true;
      if (clave.endsWith('_en_curso') && storage.getItem(clave) === 'true') return true;
    }
  } catch {
    return false;
  }

  return false;
}

export function notificarEstadoTutorial(activo) {
  if (typeof window === 'undefined' || typeof window.dispatchEvent !== 'function') return;
  window.dispatchEvent(new CustomEvent(EVENTO_TUTORIAL_ESTADO, { detail: { activo } }));
}

function obtenerStorage() {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}
