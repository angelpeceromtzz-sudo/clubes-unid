/* Helpers puros para el orden de los banners del hero. El arrastre es la
   fuente de verdad: mueve por ID (no por índice, que cambia durante el drag)
   y reindexa sólo los banners activos; los inactivos conservan su orden. */

export function moverBanner(lista, idArrastrado, indiceDestino) {
  const indiceOrigen = lista.findIndex((d) => d.id_diapositiva === idArrastrado);
  if (indiceOrigen < 0 || !Number.isInteger(indiceDestino)) return lista;

  const destino = Math.max(0, Math.min(indiceDestino, lista.length - 1));
  if (indiceOrigen === destino) return lista;

  const reordenadas = [...lista];
  const [movida] = reordenadas.splice(indiceOrigen, 1);
  reordenadas.splice(destino, 0, movida);
  return reordenadas;
}

export function reordenarActivos(listaCompleta, activosEnOrden) {
  const nuevoOrden = new Map(
    activosEnOrden.map((d, indice) => [d.id_diapositiva, indice + 1]),
  );

  const conOrdenes = listaCompleta.map((d) => (
    nuevoOrden.has(d.id_diapositiva) ? { ...d, orden: nuevoOrden.get(d.id_diapositiva) } : d
  ));

  return conOrdenes.sort((a, b) => (
    (a.orden ?? 0) - (b.orden ?? 0) || a.id_diapositiva - b.id_diapositiva
  ));
}
