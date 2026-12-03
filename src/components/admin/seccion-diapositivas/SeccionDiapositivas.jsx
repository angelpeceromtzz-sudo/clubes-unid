/* Sección de gestión de banners principales: tabla con CRUD y modal de creación/edición. */
import { useState } from 'react';
import { useTheme } from '../../../contexts/ThemeContext';
import { Icono } from '../../ui/Icono';
import { BotonAccion } from '../../ui/BotonAccion';
import { TablaDiapositivasDesktop } from './TablaDiapositivasDesktop';
import { TarjetasDiapositivasMobile } from './TarjetasDiapositivasMobile';
import { ModalFormularioDiapositiva } from './ModalFormularioDiapositiva';

export function SeccionDiapositivas({
  diapositivas,
  diapositivasFiltradas,
  busqueda,
  setBusqueda,
  showModal,
  editando,
  form,
  enviando,
  errorModal,
  abrirModalCrear,
  abrirModalEditar,
  cerrarModal,
  toggleActiva,
  eliminar,
  guardar,
  handleFormChange,
  subirImagen,
  subirImagenMovil,
  quitarImagenMovil,
  posicionesDisponibles,
  maxBanners,
  onReordenar,
  onGuardarOrden,
}) {
  const { modoOscuro, tableBg, thCls, tdCls, tdTitle, labelCls, tema } = useTheme();

  const [modalLimite, setModalLimite] = useState(false);
  const handleToggle = (d) => {
    if (!d.activa) {
      const activas = diapositivas.filter((x) => x.activa);
      if (activas.length >= maxBanners) {
        setModalLimite(true);
        return;
      }
    }
    toggleActiva(d);
  };

  // El límite se mide por banners registrados (no solo por posiciones libres):
  // si dos banners comparten posición, el conteo es el que manda.
  const limiteAlcanzado = !editando && (diapositivas.filter((d) => d.activa).length >= maxBanners || posicionesDisponibles.length === 0);
const activas = diapositivasFiltradas.filter((d) => d.activa);
const inactivas = diapositivasFiltradas.filter((d) => !d.activa);

  return (
    <div>
      <p className={`text-sm mb-3 ${tema.subtitle}`}>{diapositivas.filter((d) => d.activa).length} de {maxBanners} banners activos ({diapositivas.length} registrados)</p>
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Icono nombre="search" strokeWidth={2} className={`absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 ${modoOscuro ? 'text-slate-500' : 'text-slate-400'}`} />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por título..."
            className={`w-full pl-10 pr-4 py-3 rounded-xl border text-sm outline-none transition-all duration-200 focus:ring-2 focus:ring-amber-400/50 ${
              modoOscuro
                ? 'bg-[#0e162c] border-slate-700 text-slate-200 placeholder-slate-500'
                : 'bg-white border-slate-200 text-slate-800 placeholder-slate-400'
            }`}
          />
        </div>
        <BotonAccion
          onClick={() => {
            if (limiteAlcanzado) {
              setModalLimite(true);
              return;
            }
            abrirModalCrear();
          }}
          className={`flex-1 sm:flex-none shrink-0 ${
            limiteAlcanzado
              ? '!bg-slate-600 !text-slate-400 !cursor-not-allowed'
              : ''
          }`}
        >
          <Icono nombre="plus" strokeWidth={2} className="h-4 w-4" />
          Agregar Banner
        </BotonAccion>
      </div>
      {limiteAlcanzado && (
        <p className={`text-xs mb-4 ${modoOscuro ? 'text-slate-500' : 'text-slate-400'}`}>
          Límite de {maxBanners} banners alcanzado. Elimina uno para agregar otro.
        </p>
      )}

      {activas.length > 0 && (
        <div className="space-y-2">
          <h3 className={`text-sm font-black uppercase tracking-wider ${modoOscuro ? 'text-slate-300' : 'text-slate-700'}`}>Activas ({activas.length})</h3>
          <TablaDiapositivasDesktop
            diapositivas={activas}
            modoOscuro={modoOscuro}
            tableBg={tableBg}
            thCls={thCls}
            tdCls={tdCls}
            tdTitle={tdTitle}
            onToggle={handleToggle}
            onEditar={abrirModalEditar}
            onEliminar={eliminar}
            onReordenar={onReordenar}
            onGuardarOrden={onGuardarOrden}
            arrastrable={!busqueda.trim()}
          />
          <TarjetasDiapositivasMobile
            diapositivas={activas}
            modoOscuro={modoOscuro}
            tdTitle={tdTitle}
            tdCls={tdCls}
            onToggle={handleToggle}
            onEditar={abrirModalEditar}
            onEliminar={eliminar}
            onReordenar={onReordenar}
            onGuardarOrden={onGuardarOrden}
            arrastrable={!busqueda.trim()}
          />
        </div>
      )}

      {inactivas.length > 0 && (
        <div className="space-y-2">
          <h3 className={`text-sm font-black uppercase tracking-wider ${modoOscuro ? 'text-slate-400' : 'text-slate-500'}`}>Inactivas ({inactivas.length})</h3>
          <TablaDiapositivasDesktop
            diapositivas={inactivas}
            modoOscuro={modoOscuro}
            tableBg={tableBg}
            thCls={thCls}
            tdCls={tdCls}
            tdTitle={tdTitle}
            onToggle={handleToggle}
            onEditar={abrirModalEditar}
            onEliminar={eliminar}
            onReordenar={onReordenar}
            arrastrable={false}
          />
          <TarjetasDiapositivasMobile
            diapositivas={inactivas}
            modoOscuro={modoOscuro}
            tdTitle={tdTitle}
            tdCls={tdCls}
            onToggle={handleToggle}
            onEditar={abrirModalEditar}
            onEliminar={eliminar}
            onReordenar={onReordenar}
            arrastrable={false}
          />
        </div>
      )}

      <ModalFormularioDiapositiva
        show={showModal}
        editando={editando}
        form={form}
        enviando={enviando}
        errorModal={errorModal}
        modoOscuro={modoOscuro}
        tema={tema}
        labelCls={labelCls}
        onClose={cerrarModal}
        onGuardar={guardar}
        onFormChange={handleFormChange}
        onSubirImagen={subirImagen}
        onSubirImagenMovil={subirImagenMovil}
        onQuitarImagenMovil={quitarImagenMovil}
      />
    {modalLimite && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
        <div className={`w-full max-w-md rounded-2xl border p-6 shadow-2xl ${modoOscuro ? 'bg-[#0e162c] border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-900'}`}>
          <h3 className="text-lg font-black">Límite de banners alcanzado</h3>
          <p className={`mt-2 text-sm ${modoOscuro ? 'text-slate-400' : 'text-slate-600'}`}>
            Solo se pueden tener {maxBanners} banners activos a la vez. Desactiva uno para poder activar o crear otro.
          </p>
          <div className="mt-5 flex justify-end">
            <button type="button" onClick={() => setModalLimite(false)} className="cursor-pointer rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-black text-slate-950 transition hover:bg-amber-300">
              Entendido
            </button>
          </div>
        </div>
      </div>
    )}

    </div>
  );
}
