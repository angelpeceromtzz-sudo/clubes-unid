/* Trazas de envíos de usuarios, con la misma filosofía que otpDiagnostico:
   console.info con un prefijo, un identificador generado en el servidor y un
   JSON donde sólo se admiten campos explícitos. Nunca se copian correos,
   nombres, matrículas, códigos, texto de respuestas ni mensajes. */
import { randomUUID } from 'node:crypto';

const IDS_PERMITIDOS = new Set([
  'id_encuesta',
  'id_respuesta',
  'id_club',
  'id_formulario',
  'id_inscripcion',
  'id_reporte',
]);

const CAMPOS_PERMITIDOS = new Set([
  'http',
  ...IDS_PERMITIDOS,
  'folio',
  'total',
  'motivo',
  'codigo_sql',
]);

function enteroNoNegativo(valor) {
  return Number.isInteger(valor) && valor >= 0;
}

function estadoHttpValido(valor) {
  return Number.isInteger(valor) && valor >= 100 && valor <= 599;
}

function codigoValido(valor, expresion, longitudMaxima) {
  return typeof valor === 'string'
    && valor.length <= longitudMaxima
    && expresion.test(valor);
}

function prefijoValido(valor) {
  return typeof valor === 'string' && /^\[[A-Z_]+\]$/.test(valor) ? valor : '[ENVIO]';
}

function flujoValido(valor) {
  return typeof valor === 'string' && /^[a-z_]+$/.test(valor) ? valor : 'desconocido';
}

export function diagnosticarEnvio({ prefijo, flujo } = {}) {
  const prefijoSeguro = prefijoValido(prefijo);
  const flujoSeguro = flujoValido(flujo);

  return (req, res, next) => {
    const envioId = randomUUID();

    res.locals.registrarEnvio = (evento, detalle = {}) => {
      const registro = {
        evento: codigoValido(evento, /^[a-z_]+$/, 40) ? evento : 'evento_desconocido',
        envio_id: envioId,
        flujo: flujoSeguro,
      };

      for (const [clave, valor] of Object.entries(detalle || {})) {
        if (!CAMPOS_PERMITIDOS.has(clave)) continue;
        if (clave === 'http' && estadoHttpValido(valor)) registro.http = valor;
        else if (clave === 'total' && enteroNoNegativo(valor)) registro.total = valor;
        else if (clave === 'motivo' && codigoValido(valor, /^[a-z_]+$/, 40)) registro.motivo = valor;
        else if (clave === 'codigo_sql' && codigoValido(valor, /^[0-9A-Z]{5}$/, 5)) registro.codigo_sql = valor;
        else if (clave === 'folio' && codigoValido(valor, /^[A-Z0-9-]+$/, 40)) registro.folio = valor;
        else if (IDS_PERMITIDOS.has(clave) && enteroNoNegativo(valor)) registro[clave] = valor;
      }

      console.info(prefijoSeguro, JSON.stringify(registro));
    };

    res.locals.registrarEnvio('recibido');
    res.once('finish', () => {
      res.locals.registrarEnvio('finalizado', { http: res.statusCode });
    });
    next();
  };
}
