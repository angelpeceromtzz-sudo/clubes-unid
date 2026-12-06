/* Aviso que aparece sobre el inicio de sesión cuando faltan aceptar documentos.
   Sólo muestra los acuerdos pendientes; «Ver» abre la página correspondiente. */
import { createPortal } from 'react-dom';
import { useTheme } from '../../contexts/ThemeContext';
import { useBloqueoScroll } from '../../hooks/useBloqueoScroll';
import { BotonCerrar } from '../ui/BotonCerrar';

const DOCUMENTOS = {
  privacidad: 'Aviso de privacidad',
  terminos: 'Términos y condiciones',
};

export function ModalConfirmacionAcuerdo({ faltantes = [], onVer, onAceptar, onRechazar }) {
  const { modoOscuro } = useTheme();
  useBloqueoScroll(true);

  return createPortal(
    <div
      className="fixed inset-0 z-[150] flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm"
      onClick={onRechazar}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-acuerdo"
        onClick={(evento) => evento.stopPropagation()}
        className={`w-full max-w-lg overflow-hidden rounded-xl border shadow-2xl ${modoOscuro ? 'border-slate-700 bg-[#0e162c]' : 'border-slate-300 bg-white'}`}
      >
        <div className={`flex items-center justify-between gap-3 border-b px-4 py-2.5 ${modoOscuro ? 'border-slate-700 bg-slate-800/60' : 'border-slate-200 bg-slate-100'}`}>
          <h2 id="titulo-acuerdo" className={`flex items-center gap-2 text-sm font-black uppercase tracking-wider ${modoOscuro ? 'text-amber-400' : 'text-amber-700'}`}>
            <span className={`h-6 w-1 rounded-sm ${modoOscuro ? 'bg-amber-400' : 'bg-amber-500'}`} aria-hidden="true" />
            Notificación de confirmación de acuerdo
          </h2>
          <BotonCerrar onClick={onRechazar} />
        </div>

        <div className="p-5 sm:p-6">
          <p className={`text-sm ${modoOscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            Lee con atención y acepta el siguiente acuerdo.
          </p>

          <div className="mt-5 space-y-2.5">
            {faltantes.map((campo) => (
              <div
                key={campo}
                className={`flex items-center justify-between gap-3 rounded-lg border px-4 py-3 ${modoOscuro ? 'border-slate-700 bg-slate-800/40' : 'border-slate-300 bg-slate-50'}`}
              >
                <span className={`text-sm font-bold ${modoOscuro ? 'text-white' : 'text-slate-900'}`}>
                  {DOCUMENTOS[campo]}
                </span>
                <button
                  type="button"
                  onClick={() => onVer?.(campo)}
                  className={`shrink-0 rounded-md border px-4 py-1.5 text-sm font-bold cursor-pointer transition-colors ${
                    modoOscuro
                      ? 'border-slate-500 text-slate-200 hover:bg-slate-700'
                      : 'border-slate-400 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Ver
                </button>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3 sm:justify-end">
            <button
              type="button"
              onClick={onRechazar}
              className={`rounded-md border px-5 py-2.5 text-sm font-bold cursor-pointer transition-colors ${
                modoOscuro
                  ? 'border-slate-500 text-slate-200 hover:bg-slate-800'
                  : 'border-slate-400 text-slate-700 hover:bg-slate-100'
              }`}
            >
              No aceptar
            </button>
            <button
              type="button"
              onClick={onAceptar}
              className="rounded-md bg-amber-400 px-6 py-2.5 text-sm font-black text-[#0e162c] cursor-pointer transition-colors hover:bg-amber-300"
            >
              Aceptar
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
