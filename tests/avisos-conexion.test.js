import { test } from 'node:test';
import assert from 'node:assert/strict';
import { motivoAvisoConexion } from '../src/utils/avisosConexion.js';

test('un fallo de red muestra el aviso de conexión', () => {
  assert.equal(motivoAvisoConexion({ status: 0 }), 'offline');
});

test('un 401 en una solicitud autenticada muestra el aviso de sesión', () => {
  assert.equal(motivoAvisoConexion({ status: 401, token: 'jwt', endpoint: '/clubes' }), 'sesion');
});

test('un 401 sin token mantiene el flujo de acceso público', () => {
  assert.equal(motivoAvisoConexion({ status: 401, endpoint: '/clubes' }), null);
});

test('un 401 del login local no se confunde con sesión caducada', () => {
  assert.equal(motivoAvisoConexion({ status: 401, token: 'jwt-viejo', endpoint: '/auth/login-local' }), null);
});

test('un 401 de verificación OTP no activa el aviso global', () => {
  assert.equal(motivoAvisoConexion({ status: 401, token: 'jwt-viejo', endpoint: '/auth/otp/verificar' }), null);
});

test('los errores de validación de nombre y los errores 500 no activan avisos globales', () => {
  assert.equal(motivoAvisoConexion({ status: 401, token: 'jwt', endpoint: '/auth/register', data: { requiere_nombre: true } }), null);
  assert.equal(motivoAvisoConexion({ status: 500, token: 'jwt', endpoint: '/clubes' }), null);
});
