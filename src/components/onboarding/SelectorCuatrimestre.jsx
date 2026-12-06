import { useEffect, useRef, useState } from 'react';
import { useTheme } from '../../contexts/ThemeContext';

const ALTURA_ITEM = 44;
const VALORES = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export function SelectorCuatrimestre({ valor, onCambiar }) {
  const { modoOscuro } = useTheme();
  const listaRef = useRef(null);
  const [centro, setCentro] = useState(valor ?? 0);

  useEffect(() => {
    const lista = listaRef.current;
    if (lista) lista.scrollTop = (valor ?? 0) * ALTURA_ITEM;
    // El centro se inicializa una sola vez; el scroll del usuario manda después.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function alDeslizar(evento) {
    const indice = Math.max(0, Math.min(9, Math.round(evento.currentTarget.scrollTop / ALTURA_ITEM)));
    setCentro(indice);
    if (indice !== valor) onCambiar(indice);
  }

  function seleccionar(indice) {
    const lista = listaRef.current;
    if (lista) lista.scrollTo({ top: indice * ALTURA_ITEM, behavior: 'smooth' });
    setCentro(indice);
    onCambiar(indice);
  }

  return (
    <div className="mt-7">
      <p className={`mb-1 text-xs font-bold uppercase tracking-wider ${modoOscuro ? 'text-slate-400' : 'text-slate-600'}`}>
        Cuatrimestre
      </p>
      <div
        ref={listaRef}
        onScroll={alDeslizar}
        role="listbox"
        aria-label="Selecciona tu cuatrimestre"
        className={`relative h-[220px] overflow-y-auto rounded-xl border [scrollbar-width:none] [&::-webkit-scrollbar]:hidden snap-y snap-mandatory ${modoOscuro ? 'border-slate-700 bg-[#0e162c]' : 'border-slate-200 bg-white'}`}
      >
        <div style={{ height: ALTURA_ITEM * 2 }} aria-hidden="true" />
        {VALORES.map((numero, indice) => {
          const distancia = Math.abs(indice - centro);
          const seleccionado = indice === centro;
          return (
            <button
              key={numero}
              type="button"
              role="option"
              aria-selected={seleccionado}
              onClick={() => seleccionar(indice)}
              style={{ height: ALTURA_ITEM, opacity: Math.max(0.25, 1 - distancia * 0.28) }}
              className={`flex w-full snap-center items-center justify-center text-2xl font-black tracking-tight outline-none transition-all ${
                seleccionado
                  ? modoOscuro ? 'text-white' : 'text-slate-900'
                  : modoOscuro ? 'text-slate-500' : 'text-slate-400'
              }`}
            >
              {numero === 0 ? '0' : String(numero).padStart(2, '0')}
            </button>
          );
        })}
        <div style={{ height: ALTURA_ITEM * 2 }} aria-hidden="true" />
      </div>
      <div aria-hidden="true" className="pointer-events-none -mt-[110px] flex h-[220px] flex-col justify-between">
        <div className={`border-t ${modoOscuro ? 'border-slate-700' : 'border-slate-200'}`} />
        <div className={`border-t ${modoOscuro ? 'border-slate-700' : 'border-slate-200'}`} />
      </div>
      <p className={`mt-2 text-xs ${modoOscuro ? 'text-slate-500' : 'text-slate-500'}`}>
        Desliza para elegir del 1 al 9. El 0 significa que aún no lo has seleccionado.
      </p>
    </div>
  );
}
