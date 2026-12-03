import { useRef, useState } from 'react';
import { Badge } from '../../ui/Badge';
import { Icono } from '../../ui/Icono';
import { obtenerUrlImagen } from '../../../utils/imagen';
import { moverBanner } from '../../../utils/ordenDiapositivas';

export function TablaDiapositivasDesktop({ diapositivas, modoOscuro, tableBg, thCls, tdCls, tdTitle, onToggle, onEditar, onEliminar, onReordenar, onGuardarOrden, arrastrable = false }) {
  const [dragIndex, setDragIndex] = useState(null);
  const dragIdRef = useRef(null);
  const reordenoRef = useRef(false);

  function onDragStart(e, id, index) {
    if (!arrastrable) return;
    dragIdRef.current = id;
    setDragIndex(index);
    reordenoRef.current = false;
    const tr = e.currentTarget.closest('tr');
    if (tr && e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      try { e.dataTransfer.setDragImage(tr, 24, 24); } catch { /* sin imagen */ }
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

  function onDragEnd() {
    if (!arrastrable) return;
    setDragIndex(null);
    dragIdRef.current = null;
    if (!reordenoRef.current) return;
    reordenoRef.current = false;
    onGuardarOrden?.();
  }

  return (
    <div className={`${tableBg} rounded-2xl overflow-hidden hidden md:block`}>
      <div className="overflow-x-auto">
        <table className="min-w-max w-full text-sm">
          <thead>
            <tr className={`border-b text-left ${modoOscuro ? 'border-slate-700/50' : 'border-slate-200'}`}>
              {arrastrable && <th className={`px-3 py-4 text-[10px] uppercase tracking-wider font-bold ${thCls}`}></th>}
              <th className={`px-5 py-4 text-[10px] uppercase tracking-wider font-bold ${thCls}`}>Orden</th>
              <th className={`px-5 py-4 text-[10px] uppercase tracking-wider font-bold ${thCls}`}>Imagen</th>
              <th className={`px-5 py-4 text-[10px] uppercase tracking-wider font-bold ${thCls}`}>Título</th>
              <th className={`px-5 py-4 text-[10px] uppercase tracking-wider font-bold ${thCls}`}>Estado</th>
              <th className={`px-5 py-4 text-[10px] uppercase tracking-wider font-bold ${thCls}`}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {diapositivas.map((d, index) => (
              <tr
                key={d.id_diapositiva}
                onDragOver={(e) => onDragOver(e, index)}
                onDragEnd={onDragEnd}
                className={`border-b transition-colors ${dragIndex === index ? 'opacity-50' : ''} ${modoOscuro ? 'border-slate-800/50 hover:bg-slate-800/30' : 'border-slate-100 hover:bg-slate-50'}`}
              >
                {arrastrable && (
                  <td className="px-3 py-4 cursor-move">
                    <span
                      draggable={arrastrable}
                      onDragStart={(e) => onDragStart(e, d.id_diapositiva, index)}
                      className="inline-flex cursor-grab active:cursor-grabbing text-slate-400"
                      title="Arrastrar para reordenar"
                    >
                      ⋮⋮
                    </span>
                  </td>
                )}
                <td className={`px-5 py-4 ${tdCls}`}>{d.orden}</td>
                <td className="px-5 py-4">
                  <div className="w-16 h-10 rounded-lg overflow-hidden bg-slate-800/30">
                    <img draggable={false} src={obtenerUrlImagen(d.url_imagen)} alt={d.titulo} className="w-full h-full object-cover" />
                  </div>
                  {d.url_imagen_movil && (
                    <span className="mt-1 inline-block text-[9px] uppercase tracking-wider font-bold text-amber-400">Con imagen móvil</span>
                  )}
                </td>
                <td className={`px-5 py-4 font-medium ${tdTitle} max-w-md break-words`}>{d.titulo}</td>
                <td className="px-5 py-4">
                  <Badge texto={d.activa ? 'Activa' : 'Inactiva'} color={d.activa ? 'emerald' : 'slate'} size="md" />
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    <button onClick={() => onToggle(d)}
                      className={`text-xs font-bold px-2 py-1.5 rounded-lg border cursor-pointer active:scale-95 transition-colors ${
                        d.activa
                          ? 'text-amber-400 border-amber-400/30 bg-amber-400/10 hover:bg-amber-400/20'
                          : 'text-emerald-400 border-emerald-400/30 bg-emerald-400/10 hover:bg-emerald-400/20'
                      }`}
                      title={d.activa ? 'Desactivar' : 'Activar'}
                    >
                      {d.activa ? 'Desactivar' : 'Activar'}
                    </button>
                    <button onClick={() => onEditar(d)}
                      className="text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-colors px-2 py-1.5 rounded-lg border border-indigo-400/30 bg-indigo-400/10 cursor-pointer active:scale-95 flex items-center gap-1"
                      title="Editar"
                    >
                      <Icono nombre="edit" strokeWidth={2} className="h-4 w-4" />
                      Editar
                    </button>
                    <button onClick={() => onEliminar(d)}
                      className="text-xs font-bold text-red-400 hover:text-red-300 transition-colors px-2 py-1.5 rounded-lg border border-red-400/30 bg-red-400/10 cursor-pointer active:scale-95"
                      title="Eliminar"
                    >
                      <Icono nombre="trash" strokeWidth={2} className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
