/* Modal único de cierre de sesión: ofrece salir solo u olvidar el dispositivo. */
import { useTheme } from '../../contexts/ThemeContext';
import { Icono } from './Icono';
import { ModalBase } from './ModalBase';

export function ModalCerrarSesion({ show, onClose, onCerrarSesion, onOlvidarDispositivo, mostrarOlvidarDispositivo = false }) {
  const { tema } = useTheme();
  const baseBoton = 'w-full flex items-center gap-3 rounded-xl px-5 py-3.5 text-left transition cursor-pointer active:scale-[0.99] text-sm font-bold';

  return (
    <ModalBase show={show} onClose={onClose} maxWidth="max-w-sm">
      <div className="text-center mb-6">
        <div className="mx-auto w-14 h-14 rounded-full flex items-center justify-center bg-amber-400/15 mb-4">
          <Icono nombre="logout" strokeWidth={2} className="h-7 w-7 text-amber-400" />
        </div>
        <h3 className={`text-lg font-black uppercase tracking-wider ${tema.title}`}>Cerrar sesión</h3>
        <p className={`mt-2 text-sm leading-relaxed ${tema.subtitle}`}>
          Elige cómo quieres salir de tu cuenta.
        </p>
      </div>

      <div className="space-y-3">
        <button
          type="button"
          onClick={onCerrarSesion}
          className={`${baseBoton} bg-amber-400 text-[#0e162c] hover:bg-amber-500`}
        >
          <Icono nombre="logout" strokeWidth={2} className="h-5 w-5 shrink-0" />
          Cerrar sesión
        </button>

        {mostrarOlvidarDispositivo && (
          <button
            type="button"
            onClick={onOlvidarDispositivo}
            className={`${baseBoton} border ${
              tema.isDark
                ? 'border-slate-600 text-slate-200 hover:bg-slate-800'
                : 'border-slate-300 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Icono nombre="trash" strokeWidth={2} className="h-5 w-5 shrink-0" />
            <span>
              Cerrar sesión y olvidar este dispositivo
              <span className={`mt-0.5 block text-xs font-normal ${tema.subtitle}`}>
                Necesitarás un código OTP la próxima vez que inicies sesión en este navegador.
              </span>
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={onClose}
          className={`w-full py-2 text-sm font-bold transition cursor-pointer ${tema.subtitle} hover:text-amber-500`}
        >
          Cancelar
        </button>
      </div>
    </ModalBase>
  );
}
