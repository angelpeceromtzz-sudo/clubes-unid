import { useCallback, useEffect, useState } from 'react';
import { request } from '../services/api-core';

// La identidad forma parte de la clave para no reutilizar datos de otra sesión.
export function useActividadRecurso(ruta, identidad = 'publico', refrescar = false, { conservarDatosAlRecargar = false } = {}) {
  const [version, setVersion] = useState(0);
  const clave = String(identidad) + ':' + ruta + ':' + version;
  const claveRecurso = String(identidad) + ':' + ruta;
  const [estado, setEstado] = useState({ clave: null, claveRecurso: null, datos: null, error: '' });
  const recargar = useCallback(() => setVersion((actual) => actual + 1), []);
  useEffect(() => {
    if (!ruta) return;
    let activo = true;
    const cargar = () => request('/actividades' + ruta).then((datos) => {
      if (activo) setEstado({ clave, claveRecurso, datos, error: '' });
    }).catch((error) => {
      if (activo) setEstado({ clave, claveRecurso, datos: null, error: error.mensajeServidor || error.message });
    });
    cargar();
    const intervalo = refrescar ? window.setInterval(() => {
      if (!document.hidden) cargar();
    }, typeof refrescar === 'number' ? refrescar : 60000) : null;
    const alVolver = () => { if (!document.hidden) cargar(); };
    if (refrescar) document.addEventListener('visibilitychange', alVolver);
    if (refrescar) window.addEventListener('focus', alVolver);
    return () => { activo = false; if (intervalo) window.clearInterval(intervalo); document.removeEventListener('visibilitychange', alVolver); window.removeEventListener('focus', alVolver); };
  }, [ruta, clave, claveRecurso, refrescar]);
  const vigente = estado.clave === clave;
  const conservarAnterior = conservarDatosAlRecargar && estado.claveRecurso === claveRecurso && estado.datos !== null;
  return {
    datos: vigente || conservarAnterior ? estado.datos : null,
    error: vigente ? estado.error : '',
    cargando: Boolean(ruta && !vigente && !conservarAnterior),
    recargar,
  };
}
