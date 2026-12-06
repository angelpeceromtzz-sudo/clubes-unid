/* Aceptación legal compartida por el acceso OTP y el acceso de administración. */
import { Link } from 'react-router-dom';

export function CheckboxesLegales({ esOscuro, terminos, privacidad, rutaOrigen, onTerminos, onPrivacidad, onLeido }) {
  const estadoDocumento = { desdeLogin: true, rutaOrigen };
  return (
    <div className={`space-y-1.5 rounded-xl border p-2.5 ${esOscuro ? 'border-slate-700/70 bg-slate-800/30' : 'border-slate-200 bg-slate-50'}`}>
      <label className={`flex cursor-pointer items-start gap-2 text-xs leading-snug ${esOscuro ? 'text-slate-300' : 'text-slate-600'}`}>
        <input type="checkbox" checked={terminos} onChange={(evento) => onTerminos(evento.target.checked)} className="mt-0.5 cursor-pointer accent-amber-400" />
        <span>Acepto los <Link to="/terminos" state={estadoDocumento} onClick={(evento) => { evento.stopPropagation(); onLeido?.('terminos'); }} className="cursor-pointer font-bold text-amber-500 underline">Términos y condiciones</Link>.</span>
      </label>
      <label className={`flex cursor-pointer items-start gap-2 text-xs leading-snug ${esOscuro ? 'text-slate-300' : 'text-slate-600'}`}>
        <input type="checkbox" checked={privacidad} onChange={(evento) => onPrivacidad(evento.target.checked)} className="mt-0.5 cursor-pointer accent-amber-400" />
        <span>He leído y acepto el <Link to="/privacidad" state={estadoDocumento} onClick={(evento) => { evento.stopPropagation(); onLeido?.('privacidad'); }} className="cursor-pointer font-bold text-amber-500 underline">Aviso de privacidad</Link>.</span>
      </label>
    </div>
  );
}
