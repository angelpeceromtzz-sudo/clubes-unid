import test from 'node:test';
import assert from 'node:assert/strict';
import { hayTutorialActivo } from '../src/hooks/useTutorialActivo.js';

function crearStorage(entradas) {
  const datos = new Map(Object.entries(entradas));
  return {
    get length() { return datos.size; },
    key(indice) { return [...datos.keys()][indice] ?? null; },
    getItem(clave) { return datos.get(clave) ?? null; },
  };
}

test('detecta tutoriales pendientes de alumno, responsable y miembro', () => {
  for (const clave of [
    'tutorial_alumno_12_pending',
    'tutorial_responsable_12_pending',
    'tutorial_alumno_club_12_4_pending',
  ]) {
    assert.equal(hayTutorialActivo(crearStorage({ [clave]: 'true' })), true, clave);
  }
});

test('detecta tutoriales en curso, pero ignora tutoriales completados o marcas falsas', () => {
  assert.equal(hayTutorialActivo(crearStorage({ tutorial_alumno_12_en_curso: 'true' })), true);
  assert.equal(hayTutorialActivo(crearStorage({ tutorial_alumno_12_en_curso: 'false' })), false);
  assert.equal(hayTutorialActivo(crearStorage({ tutorial_alumno_12_done: 'true' })), false);
  assert.equal(hayTutorialActivo(crearStorage({ tutorial_alumno_12_pending: '' })), false);
});

test('si recibe una cuenta, ignora las marcas de tutorial de otra cuenta', () => {
  const storage = crearStorage({
    tutorial_alumno_12_en_curso: 'true',
    tutorial_responsable_34_pending: 'true',
  });

  assert.equal(hayTutorialActivo(storage, 12), true);
  assert.equal(hayTutorialActivo(storage, 34), true);
  assert.equal(hayTutorialActivo(storage, 56), false);
});

test('devuelve false si el almacenamiento no está disponible', () => {
  assert.equal(hayTutorialActivo(null), false);
  assert.equal(hayTutorialActivo({ get length() { throw new Error('inaccesible'); } }), false);
});
