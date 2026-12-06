import { useTheme } from '../../contexts/ThemeContext';

export function TarjetaKPI({ titulo, valor, descripcion, contexto }) {
  const { cardCls, modoOscuro } = useTheme();
  return (
    <div className={`${cardCls} min-w-0 border rounded-2xl p-3 sm:p-4`}>
      <p className={`text-xs uppercase tracking-wider font-bold ${modoOscuro ? 'text-slate-400' : 'text-slate-500'}`}>{titulo}</p>
      <p className={`mt-1 break-words text-2xl font-black tabular-nums sm:text-3xl ${modoOscuro ? 'text-white' : 'text-slate-900'}`}>{valor}</p>
      <p className={`mt-1 break-words text-xs ${modoOscuro ? 'text-slate-500' : 'text-slate-400'}`}>{descripcion}</p>
      {contexto && <p className={`mt-2 break-words text-[10px] ${modoOscuro ? 'text-slate-600' : 'text-slate-400'}`}>{contexto}</p>}
    </div>
  );
}
