import { useEffect, useRef, useState } from 'react';
import { RefreshCw, ShieldAlert, WifiOff } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';

export function AvisoConexion() {
  const [motivo, setMotivo] = useState(() => (
    typeof navigator !== 'undefined' && navigator.onLine === false ? 'offline' : ''
  ));
  const botonRef = useRef(null);
  const { cardCls, modoOscuro, tema } = useTheme();

  useEffect(() => {
    const mostrarSinConexion = () => setMotivo('offline');
    const mostrarSesionInvalida = () => setMotivo((actual) => actual || 'sesion');
    const cerrarAvisoParaReautenticacion = () => setMotivo('');

    window.addEventListener('offline', mostrarSinConexion);
    window.addEventListener('clubsunid:sin-conexion', mostrarSinConexion);
    window.addEventListener('clubsunid:sesion-invalida', mostrarSesionInvalida);
    window.addEventListener('clubsunid:reautenticacion-requerida', cerrarAvisoParaReautenticacion);

    return () => {
      window.removeEventListener('offline', mostrarSinConexion);
      window.removeEventListener('clubsunid:sin-conexion', mostrarSinConexion);
      window.removeEventListener('clubsunid:sesion-invalida', mostrarSesionInvalida);
      window.removeEventListener('clubsunid:reautenticacion-requerida', cerrarAvisoParaReautenticacion);
    };
  }, []);

  useEffect(() => {
    if (motivo) botonRef.current?.focus();
  }, [motivo]);

  if (!motivo) return null;

  const sinConexion = motivo === 'offline';
  const IconoAviso = sinConexion ? WifiOff : ShieldAlert;

  function reintentar() {
    if (motivo === 'sesion') {
      try {
        sessionStorage.setItem('clubsunid:forzar-renovacion-sesion', 'true');
      } catch {
        // La recarga sigue siendo útil aunque el navegador bloquee sessionStorage.
      }
    }
    window.location.reload();
  }

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="aviso-conexion-titulo"
        aria-describedby="aviso-conexion-mensaje"
        className={`w-full max-w-md rounded-2xl border p-6 text-center shadow-2xl sm:p-8 ${cardCls}`}
      >
        <div className={`mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full ${sinConexion ? 'bg-amber-400/15 text-amber-500' : 'bg-red-500/10 text-red-500'}`}>
          <IconoAviso aria-hidden="true" className="h-7 w-7" />
        </div>
        <h2 id="aviso-conexion-titulo" className={`text-xl font-black tracking-tight ${tema.title}`}>
          {sinConexion ? 'No hay conexión' : 'No se pudo validar tu sesión'}
        </h2>
        <p id="aviso-conexion-mensaje" className={`mt-3 text-sm leading-relaxed ${tema.subtitle}`}>
          {sinConexion
            ? 'No pudimos conectar con el servidor. Revisa tu conexión a internet e inténtalo de nuevo.'
            : 'Tu sesión ya no pudo verificarse. Recarga esta página para volver a intentarlo sin salir de donde estás.'}
        </p>
        <button
          ref={botonRef}
          type="button"
          onClick={reintentar}
          className={`mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-black transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 cursor-pointer ${modoOscuro ? 'bg-amber-400 text-[#0e162c] hover:bg-amber-300 focus-visible:ring-offset-[#0e162c]' : 'bg-amber-500 text-white hover:bg-amber-600 focus-visible:ring-offset-white'}`}
        >
          <RefreshCw aria-hidden="true" className="h-4 w-4" />
          Reintentar
        </button>
      </section>
    </div>
  );
}
