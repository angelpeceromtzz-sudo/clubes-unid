import { useState } from 'react';
import { SelectorOpciones } from '../ui/SelectorOpciones';
import { BotonAccion } from '../ui/BotonAccion';

const dinero = (centavos) => (centavos / 100).toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });

export function SelectorCompraCamisa({ campo, valor, onChange }) {
  return <SelectorOpciones
      id="talla-compra-camisa"
      name="talla_compra_camisa"
      etiqueta="Talla de camisa"
      valor={valor || ''}
      alCambiar={onChange}
      required
      opciones={[{ value: '', label: 'Selecciona una talla' }, ...(campo?.opciones || []).map((opcion) => ({ value: opcion, label: opcion }))]}
      className="ml-auto w-full min-w-0 max-w-sm"
      botonClassName="h-11 text-base"
    />;
}

export function ResumenCamisaTrineo({ pedido, campo, valor, onChange, mostrarImagen = true, enLista = false, esTrineo = true }) {
  const [editarTalla, setEditarTalla] = useState(false);
  if (pedido?.tipo !== 'camisa_trineo' && !campo) return null;
  const camisa = pedido?.lineas?.[0];
  const imagen = mostrarImagen ? (campo?.imagen_url || pedido?.imagen_url) : null;
  const mostrarSelector = Boolean(campo && onChange && (!valor || editarTalla));

  const nombre = esTrineo ? 'Camisa del Trineo' : 'Camisa';
  return <section aria-label={'Pedido de ' + nombre.toLowerCase()} className={enLista ? 'min-w-0 space-y-3' : 'space-y-3 rounded-xl border border-slate-400/25 p-4 shadow-[-4px_-4px_12px_rgba(0,0,0,0.08),4px_4px_12px_rgba(0,0,0,0.12)]'}>
    <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <h4 className="break-words font-bold">{nombre}</h4>
        <span className="rounded-full bg-amber-400/15 px-2 py-0.5 text-xs font-bold text-amber-800 dark:text-amber-300">Pedido</span>
      </div>
      {mostrarSelector && <SelectorCompraCamisa campo={campo} valor={valor} onChange={(siguiente) => { setEditarTalla(false); onChange(siguiente); }} />}
      {campo && onChange && valor && !editarTalla && <BotonAccion variant="outline" size="sm" onClick={() => setEditarTalla(true)}>Cambiar talla</BotonAccion>}
    </div>
    <hr className="border-slate-400/15" />
    {campo && onChange && !valor && <p className="text-xs">Selecciona la talla que necesitas.</p>}
    {camisa && <><p className="break-words text-sm">1 camisa · Talla {camisa.talla}</p><p className="text-lg font-bold" aria-live="polite">Total: {dinero(pedido.total_centavos)} MXN</p><p className="text-sm">El pago se acuerda con el encargado.</p></>}
    {imagen && <img src={imagen} alt={nombre} className="mx-auto aspect-[1152/1408] w-full max-w-md rounded-lg object-contain shadow-md" loading="lazy" />}
  </section>;
}
