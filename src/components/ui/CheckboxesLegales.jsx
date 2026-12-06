/* Aceptación legal compartida por el acceso OTP y el acceso de administración.
   El enlace abre el documento en otra página; marcar la casilla es una acción
   explícita del usuario y no se deriva de haberlo leído. */
export function CheckboxesLegales({ esOscuro, terminos, privacidad, onTerminos, onPrivacidad, onVerDocumento }) {
  const ver = (evento, campo) => {
    evento.preventDefault();
    evento.stopPropagation();
    onVerDocumento?.(campo);
  };
  const enlace = 'cursor-pointer font-bold text-amber-500 underline';

  return (
    <div className={`space-y-1.5 rounded-xl border p-2.5 ${esOscuro ? 'border-slate-700/70 bg-slate-800/30' : 'border-slate-200 bg-slate-50'}`}>
      <label className={`flex cursor-pointer items-start gap-2 text-xs leading-snug ${esOscuro ? 'text-slate-300' : 'text-slate-600'}`}>
        <input type="checkbox" checked={terminos} onChange={(evento) => onTerminos(evento.target.checked)} className="mt-0.5 cursor-pointer accent-amber-400" />
        <span>
          Acepto los{' '}
          <button type="button" onClick={(evento) => ver(evento, 'terminos')} className={`${enlace} bg-transparent p-0`}>
            Términos y condiciones
          </button>
          .
        </span>
      </label>
      <label className={`flex cursor-pointer items-start gap-2 text-xs leading-snug ${esOscuro ? 'text-slate-300' : 'text-slate-600'}`}>
        <input type="checkbox" checked={privacidad} onChange={(evento) => onPrivacidad(evento.target.checked)} className="mt-0.5 cursor-pointer accent-amber-400" />
        <span>
          He leído y acepto el{' '}
          <button type="button" onClick={(evento) => ver(evento, 'privacidad')} className={`${enlace} bg-transparent p-0`}>
            Aviso de privacidad
          </button>
          .
        </span>
      </label>
    </div>
  );
}
