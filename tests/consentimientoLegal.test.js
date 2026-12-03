// Verificación del flujo "abrir documento legal y volver al inicio de sesión":
// marcar un documento nunca debe desmarcar el otro, y la marca debe sobrevivir
// al remontado del modal. Se usa un sessionStorage simulado (sin DOM).
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

function crearStorage() {
  const datos = new Map();
  return {
    datos,
    getItem: (clave) => (datos.has(clave) ? datos.get(clave) : null),
    setItem: (clave, valor) => datos.set(clave, String(valor)),
    removeItem: (clave) => datos.delete(clave),
    clear: () => datos.clear(),
  };
}

let storage;
beforeEach(() => {
  storage = crearStorage();
  globalThis.sessionStorage = storage;
});

const {
  leerDocumentosLeidos,
  guardarDocumentoLeido,
  leerMetodoPendiente,
  guardarMetodoPendiente,
  limpiarEstadoLegalTemporal,
  limpiarMetodoPendiente,
} = await import('../src/utils/consentimientoLegal.js');

test('marcar términos no desmarca la privacidad ya seleccionada', () => {
  guardarDocumentoLeido('terminos', true);
  guardarDocumentoLeido('privacidad', true);

  // Equivale a hacer clic en "Términos y condiciones" cuando ya está leído.
  guardarDocumentoLeido('terminos', true);
  assert.deepEqual(leerDocumentosLeidos(), { terminos: true, privacidad: true });
});

test('marcar privacidad no desmarca los términos ya seleccionados', () => {
  guardarDocumentoLeido('terminos', true);
  guardarDocumentoLeido('privacidad', true);

  // Equivale a hacer clic en "Aviso de privacidad" cuando ya está leído.
  guardarDocumentoLeido('privacidad', true);
  assert.deepEqual(leerDocumentosLeidos(), { terminos: true, privacidad: true });
});

test('abrir un documento conserva el método de acceso pendiente', () => {
  guardarMetodoPendiente('otp');
  guardarDocumentoLeido('terminos', true);

  assert.equal(leerMetodoPendiente(), 'otp');
  assert.deepEqual(leerDocumentosLeidos(), { terminos: true, privacidad: false });
});

test('al volver del documento se restauran ambas marcas y el método', () => {
  guardarDocumentoLeido('terminos', true);
  guardarDocumentoLeido('privacidad', true);
  guardarMetodoPendiente('local');

  assert.deepEqual(leerDocumentosLeidos(), { terminos: true, privacidad: true });
  assert.equal(leerMetodoPendiente(), 'local');
});

test('cerrar el modal limpia las marcas y el método', () => {
  guardarDocumentoLeido('terminos', true);
  guardarDocumentoLeido('privacidad', true);
  guardarMetodoPendiente('local');
  limpiarEstadoLegalTemporal();

  assert.deepEqual(leerDocumentosLeidos(), { terminos: false, privacidad: false });
  assert.equal(leerMetodoPendiente(), '');
});

test('desmarcar un checkbox quita solo esa marca', () => {
  guardarDocumentoLeido('terminos', true);
  guardarDocumentoLeido('privacidad', true);
  guardarDocumentoLeido('terminos', false);

  assert.deepEqual(leerDocumentosLeidos(), { terminos: false, privacidad: true });
  limpiarMetodoPendiente();
});
