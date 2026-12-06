import { useState, useEffect, useCallback } from 'react';
import { notificarEstadoTutorial } from './useTutorialActivo';

export function useTutorial(id) {
  const storageKey = id ? `tutorial_${id}_done` : null;
  const enCursoKey = id ? `tutorial_${id}_en_curso` : null;
  const [activo, setActivo] = useState(false);
  const [paso, setPaso] = useState(0);

  useEffect(() => {
    if (!storageKey) return;
    try {
      // Si una pestaña se cerró durante el tutorial, no dejar una marca huérfana
      // que mantenga bloqueada la navegación al volver a iniciar sesión.
      if (enCursoKey && localStorage.getItem(enCursoKey) === 'true') {
        const clavePendiente = enCursoKey.replace(/_en_curso$/, '_pending');
        if (!localStorage.getItem(clavePendiente)) {
          localStorage.removeItem(enCursoKey);
          notificarEstadoTutorial(false);
        }
      }
      if (localStorage.getItem(storageKey) === 'true') return;
    } catch { /* ignore */ }
  }, [storageKey, enCursoKey]);

  const iniciar = useCallback(() => {
    setPaso(0);
    setActivo(true);
    if (enCursoKey) { try { localStorage.setItem(enCursoKey, 'true'); } catch { /* ignore */ } }
    notificarEstadoTutorial(true);
  }, [enCursoKey]);

  const siguiente = useCallback((total) => {
    if (paso + 1 >= total) {
      if (storageKey) {
        try { localStorage.setItem(storageKey, 'true'); } catch { /* ignore */ }
      }
      if (enCursoKey) { try { localStorage.removeItem(enCursoKey); } catch { /* ignore */ } }
      notificarEstadoTutorial(false);
      setActivo(false);
      setPaso(0);
      return;
    }
    setPaso((p) => p + 1);
  }, [paso, storageKey, enCursoKey]);

  const saltar = useCallback(() => {
    if (storageKey) {
      try { localStorage.setItem(storageKey, 'true'); } catch { /* ignore */ }
    }
    if (enCursoKey) { try { localStorage.removeItem(enCursoKey); } catch { /* ignore */ } }
    notificarEstadoTutorial(false);
    setActivo(false);
    setPaso(0);
  }, [storageKey, enCursoKey]);

  const reintentar = useCallback(() => {
    if (storageKey) {
      try { localStorage.removeItem(storageKey); } catch { /* ignore */ }
    }
    if (enCursoKey) { try { localStorage.setItem(enCursoKey, 'true'); } catch { /* ignore */ } }
    iniciar();
  }, [storageKey, enCursoKey, iniciar]);

  return { activo, paso, iniciar, siguiente, saltar, reintentar };
}
