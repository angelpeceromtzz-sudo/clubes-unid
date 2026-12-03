// El orden del hero se decide con el arrastre: se mueve por ID (no por índice,
// que cambia durante el drag) y se reindexan sólo los banners activos.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { moverBanner, reordenarActivos } from '../src/utils/ordenDiapositivas.js';

function banner(id, orden, activa = true) {
  return { id_diapositiva: id, orden, activa, titulo: `Banner ${id}` };
}

test('moverBanner reordena por ID hacia la posición destino', () => {
  const lista = [banner(1, 1), banner(2, 2), banner(3, 3), banner(4, 4)];
  const movida = moverBanner(lista, 1, 3);

  assert.deepEqual(movida.map((d) => d.id_diapositiva), [2, 3, 4, 1]);
  assert.deepEqual(lista.map((d) => d.id_diapositiva), [1, 2, 3, 4], 'no muta la original');
});

test('moverBanner no cambia nada si el ID no existe o ya está en el destino', () => {
  const lista = [banner(1, 1), banner(2, 2)];

  assert.equal(moverBanner(lista, 99, 1), lista);
  assert.equal(moverBanner(lista, 2, 1), lista);
  assert.equal(moverBanner(lista, 1, null), lista);
});

test('reordenarActivos reindexa 1..N los activos y deja quietos los inactivos', () => {
  const completa = [banner(1, 1), banner(2, 2), banner(3, 3), banner(9, 0, false)];
  const arrastrados = [banner(3, 3), banner(1, 1), banner(2, 2)];

  const resultado = reordenarActivos(completa, arrastrados);

  assert.deepEqual(
    resultado.filter((d) => d.activa).map((d) => [d.id_diapositiva, d.orden]),
    [[3, 1], [1, 2], [2, 3]],
  );
  assert.deepEqual(resultado.find((d) => !d.activa), banner(9, 0, false));
});

test('reordenarActivos no deja posiciones duplicadas', () => {
  const completa = [banner(1, 1), banner(2, 2), banner(3, 3)];
  const arrastrados = [banner(2, 2), banner(3, 3), banner(1, 1)];

  const ordenes = reordenarActivos(completa, arrastrados)
    .filter((d) => d.activa)
    .map((d) => d.orden);

  assert.deepEqual(ordenes, [1, 2, 3]);
  assert.equal(new Set(ordenes).size, ordenes.length);
});
