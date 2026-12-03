import { useRef, useState } from 'react';
import { Badge } from '../../ui/Badge';
import { Icono } from '../../ui/Icono';
import { obtenerUrlImagen } from '../../../utils/imagen';
import { moverBanner } from '../../../utils/ordenDiapositivas';

export function TarjetasDiapositivasMobile({ diapositivas, modoOscuro, tdTitle, tdCls, onToggle, onEditar, onEliminar, onReordenar, onGuardarOrden, arrastrable = false }) {
  const [dragIndex, setDragIndex] = useState(null);
  const dragIdRef = useRef(null);
  const reordenoRef = useRef(false);

  function onDragStart(e, id, index) {
    if (!arrastrable) return;
    dragIdRef.current = id;
    setDragIndex(index);
    reordenoRef.current = false;
    const card = e.currentTarget.closest('[data-banner-card]');
    if (card && e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      try { e.dataTransfer.setDragImage(card, 24, 24); } catch { /* sin imagen */ }
    }
  }

  function onDragOver(e, index) {
    if (!arrastrable || dragIdRef.current === null) return;
    e.preventDefault();
    const reordenadas = moverBanner(diapositivas, dragIdRef.current, index);
    if (reordenadas === diapositivas) return;
    onReordenar?.(reordenadas);
    setDragIndex(index);
    reordenoRef.current = true;
  }

  async function onDragEnd() {
    if (!arrastrable) return;
    setDragIndex(null);
    dragIdRef.current = null;
    if (!reordenoRef.current) return;
    reordenoRef.current = false;
    onGuardarOrden?.();
  }

  return (
    <div className="space-y-2 md:hidden">
      {diapositivas.map((d, index) => (
        <div
          key={d.id_diapositiva}
          data-banner-card
          onDragOver={(e) => onDragOver(e, index)}
          onDragEnd={onDragEnd}
          className={`rounded-xl border p-3 ${dragIndex === index ? 'opacity-50' : ''} ${modoOscuro ? 'bg-[#0e162c] border-slate-700/50' : 'bg-white border-slate-200'}`}
        >
          <div className="flex items-center gap-3 mb-2">
            {arrastrable && (
              <span
                draggable={arrastrable}
                onDragStart={(e) => onDragStart(e, d.id_diapositiva, index)}
                className="cursor-grab active:cursor-grabbing text-slate-400 select-none"
                title="Arrastrar para reordenar"
              >
                ⋮⋮
              </span>
            )}
            <div className="w-14 h-10 rounded-lg overflow-hidden bg-slate-800/30 shrink-0">
              <img draggable={false} src={obtenerUrlImagen(d.url_imagen)} alt={d.titulo} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <p className={`text-sm font-semibold truncate ${tdTitle}`}>{d.titulo}</p>
              <div className="flex items-center gap-2 mt-0.5">
                <span className={`text-[10px] ${tdCls}`}>Orden: {d.orden}</span>
                {d.url_imagen_movil && (
                  <span className="text-[9px] uppercase tracking-wider font-bold text-amber-400">Con imagen móvil</span>
                )}
              </div>
            </div>
            <Badge texto={d.activa ? 'Activa' : 'Inactiva'} color={d.activa ? 'emerald' : 'slate'} size="sm" />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button onClick={() => onToggle(d)}
              className={`text-xs font-bold px-2 py-1.5 rounded-lg border cursor-pointer active:scale-95 transition-colors ${
                d.activa
                  ? 'text-amber-400 border-amber-400/30 bg-amber-400/10'
                  : 'text-emerald-400 border-emerald-400/30 bg-emerald-400/10'
              }`}
            >
              {d.activa ? 'Desactivar' : 'Activar'}
            </button>
            <button onClick={() => onEditar(d)}
              className="text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-colors px-2 py-1.5 rounded-lg border border-indigo-400/30 bg-indigo-400/10 cursor-pointer active:scale-95 flex items-center gap-1"
            >
              <Icono nombre="edit" strokeWidth={2} className="h-4 w-4" />
              Editar
            </button>
            <button onClick={() => onEliminar(d)}
              className="text-xs font-bold text-red-400 hover:text-red-300 transition-colors px-2 py-1.5 rounded-lg border border-red-400/30 bg-red-400/10 cursor-pointer active:scale-95"
            >
              <Icono nombre="trash" strokeWidth={2} className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
