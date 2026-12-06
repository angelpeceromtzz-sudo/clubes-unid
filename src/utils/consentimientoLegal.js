/* Estado temporal del consentimiento legal en el modal de inicio de sesión.
   Al abrir Términos o Privacidad se navega en la misma pestaña y el modal se
   remonta, así que la marca de "leído" y el método elegido se guardan en
   sessionStorage para que el checkbox siga seleccionado al volver.
   Todas las funciones fallan cerrado si el almacenamiento no está disponible. */

const CLAVES_LEIDO = {
  terminos: 'clubs.legal.terminos.leido',
  privacidad: 'clubs.legal.privacidad.leido',
};
// La aceptación explícita de cada casilla se guarda aparte del "leído": abrir
// el documento para leerlo no debe marcar la casilla por el usuario.
const CLAVES_ACEPTADO = {
  terminos: 'clubs.legal.terminos.aceptado',
  privacidad: 'clubs.legal.privacidad.aceptado',
};
const CLAVE_METODO_PENDIENTE = 'clubs.login.metodo-pendiente';

export function leerDocumentosLeidos() {
  try {
    return {
      terminos: sessionStorage.getItem(CLAVES_LEIDO.terminos) === '1',
      privacidad: sessionStorage.getItem(CLAVES_LEIDO.privacidad) === '1',
    };
  } catch {
    return { terminos: false, privacidad: false };
  }
}

export function guardarDocumentoLeido(campo, valor) {
  try {
    if (valor) sessionStorage.setItem(CLAVES_LEIDO[campo], '1');
    else sessionStorage.removeItem(CLAVES_LEIDO[campo]);
  } catch {
    // El estado de React sigue funcionando aunque sessionStorage esté bloqueado.
  }
}

export function leerAceptacionDocumentos() {
  try {
    return {
      terminos: sessionStorage.getItem(CLAVES_ACEPTADO.terminos) === '1',
      privacidad: sessionStorage.getItem(CLAVES_ACEPTADO.privacidad) === '1',
    };
  } catch {
    return { terminos: false, privacidad: false };
  }
}

export function guardarAceptacionDocumento(campo, valor) {
  try {
    if (valor) sessionStorage.setItem(CLAVES_ACEPTADO[campo], '1');
    else sessionStorage.removeItem(CLAVES_ACEPTADO[campo]);
  } catch {
    // Sin almacenamiento la aceptación se mantiene sólo en memoria.
  }
}

export function leerMetodoPendiente() {
  try {
    const metodo = sessionStorage.getItem(CLAVE_METODO_PENDIENTE);
    return metodo === 'local' || metodo === 'otp' ? metodo : '';
  } catch {
    return '';
  }
}

export function guardarMetodoPendiente(metodo) {
  try {
    sessionStorage.setItem(CLAVE_METODO_PENDIENTE, metodo);
  } catch {
    // Sin almacenamiento habrá que volver a elegir el método al regresar.
  }
}

export function limpiarMetodoPendiente() {
  try {
    sessionStorage.removeItem(CLAVE_METODO_PENDIENTE);
  } catch {
    // Nada que limpiar si el almacenamiento no está disponible.
  }
}

export function limpiarEstadoLegalTemporal() {
  try {
    Object.values(CLAVES_LEIDO).forEach((clave) => sessionStorage.removeItem(clave));
    Object.values(CLAVES_ACEPTADO).forEach((clave) => sessionStorage.removeItem(clave));
    sessionStorage.removeItem(CLAVE_METODO_PENDIENTE);
  } catch {
    // Nada que limpiar si el almacenamiento no está disponible.
  }
}
