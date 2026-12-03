import test from 'node:test';
import assert from 'node:assert/strict';
import { pideAlumnosCercaVive, pideAlumnosCumplenVive, responderMfi } from '../lib/asistenteMfi.js';
import { crearPresentacion } from '../lib/asistentePresentacion.js';

test('explica los fundamentos y áreas de Vive con el PDF como fuente', () => {
  const mfi = responderMfi('¿Qué es el Modelo de Formación Integral de UNID?');
  assert.match(mfi.respuesta, /valores, el alumno al centro y experiencias/);
  assert.match(mfi.respuesta, /Impacto Social, Vida Universitaria y Espiritualidad/);
  assert.deepEqual(mfi.paginas, [2, 3]);
  const presentacion = crearPresentacion({ tipo: 'mfi', rows: [], datos: mfi, rol: 7 });
  assert.equal(presentacion.contexto.tipo, 'mfi');
  assert.match(presentacion.fuentes[0].nombre, /texto y PDF, páginas 2, 3/);
});

test('responde sobre valores, áreas y metodología sin inventar cifras', () => {
  assert.match(responderMfi('¿Cuáles son los valores de Vive?').respuesta, /verdad, confianza, respeto, solidaridad, fraternidad y caridad/);
  assert.match(responderMfi('¿Qué es impacto social?').respuesta, /sostenibilidad, voluntariado y acción social/);
  assert.match(responderMfi('¿Cómo se relacionan los clubes con el MFI?').respuesta, /Vida Universitaria/);
  assert.match(responderMfi('¿Qué propone la espiritualidad en Vive?').respuesta, /dirección espiritual, retiros y misiones/);
  assert.match(responderMfi('¿Cuál es la metodología del aprendizaje experiencial?').respuesta, /experiencia concreta, reflexión, conceptualización y aplicación/);
  assert.match(responderMfi('¿Y los valores?', true).respuesta, /seis valores/);
  assert.equal(responderMfi('¿Cuántos alumnos hay en clubes de vida universitaria?'), null);
  assert.equal(responderMfi('¿Cuántas inscripciones tiene el Club de Boxeo?'), null);
  assert.match(responderMfi('¿Qué alumnos cumplen el modelo Vive?').respuesta, /no establece criterios formales/);
});

test('reconoce la consulta de cumplimiento sin confundirla con la explicación del modelo', () => {
  assert.equal(pideAlumnosCumplenVive('alumnos que pueden cumplir con el modelo Vive'), true);
  assert.equal(pideAlumnosCumplenVive('¿Quiénes cumplen el MFI?'), true);
  assert.equal(pideAlumnosCumplenVive('¿Qué es Vive?'), false);
  const rows = [{ id_usuario: 20, nombre_completo: 'Ana López', id_rol: 5, total_personas: 1 }];
  const presentacion = crearPresentacion({ tipo: 'mfi_cumplimiento', rows, rol: 7 });
  assert.equal(presentacion.contexto.tipo, 'mfi_cumplimiento');
  assert.equal(presentacion.visualizacion.total, 1);
  assert.match(presentacion.fuentes[0].nombre, /Trineo, Misiones y 80%/);
});

test('el contexto de Vive persiste incluso sin alumnos y reconoce la pregunta «cuál está cerca»', () => {
  const presentacion = crearPresentacion({ tipo: 'mfi_cumplimiento', rows: [], rol: 7 });
  assert.equal(presentacion.contexto.tipo, 'mfi_cumplimiento');
  assert.equal(pideAlumnosCercaVive('¿Cuál está cerca?', presentacion.contexto), true);
  assert.equal(pideAlumnosCercaVive('¿Quién está más cerca de cumplir Vive?'), true);
  assert.equal(pideAlumnosCercaVive('¿Cuál está cerca?', { tipo: 'clubes' }), false);
});
