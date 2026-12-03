# Logs de envíos de usuarios

El backend registra en `stdout` lo que ocurre cuando un usuario envía algo. Es la misma idea que los logs `[OTP]`: una línea por evento, con un identificador generado en el servidor y un JSON con campos permitidos únicamente.

## Prefijos y flujos

| Prefijo | Flujo | Ruta |
|---|---|---|
| `[ENCUESTA]` | `encuesta_respuesta` | `POST /api/encuestas/publico/:slug` |
| `[FORMULARIO]` | `formulario_club` | `POST /api/formularios` |
| `[INSCRIPCION]` | `inscripcion_club` | `POST /api/inscripciones` |
| `[REPORTE]` | `reporte_problemas` | `POST /api/reportes` |

Ejemplo:

```
[ENCUESTA] {"evento":"guardado","envio_id":"…","flujo":"encuesta_respuesta","id_encuesta":7,"id_respuesta":99,"total":5}
[ENCUESTA] {"evento":"finalizado","envio_id":"…","flujo":"encuesta_respuesta","http":201}
```

## Eventos

- `recibido`: entró una solicitud al flujo (se emite automáticamente).
- `guardado`: se confirmó la escritura; incluye el ID del recurso creado y, cuando aplica, `total` de respuestas.
- `rechazado`: validación, duplicado, cupo o convocatoria cerrada; incluye `motivo` con código (`respuesta_invalida`, `duplicado`, `cupo_lleno`, `convocatoria_cerrada`, …) y el ID de recurso disponible.
- `fallido`: error inesperado; puede incluir `codigo_sql` (SQLSTATE de 5 caracteres).
- `finalizado`: se emite automáticamente al cerrar la respuesta, con el `http` real (incluye 400, 409, 429 y 500).

Todos los eventos de una solicitud comparten el mismo `envio_id`, así que se puede seguir un envío completo filtrando por ese valor.

## Privacidad

Sólo aparecen identificadores de recurso (`id_encuesta`, `id_respuesta`, `id_club`, `id_formulario`, `id_inscripcion`, `id_reporte`), `folio`, `total`, `motivo`, `codigo_sql` y `http`. Nunca se registran correos, nombres, matrículas, `id_usuario`, códigos de acceso, texto de respuestas ni mensajes. El helper `backend/lib/envioDiagnostico.js` descarta cualquier campo que no esté en esa lista.

## Consulta en Render

En los logs del servicio se puede filtrar por prefijo:

```
[ENCUESTA]  → respuestas de encuestas
[FORMULARIO]→ postulaciones a clubes
[INSCRIPCION]→ altas directas a clubes
[REPORTE]   → reportes de problemas
```

Para seguir un envío concreto, copiar su `envio_id` y filtrar por ese texto: aparecen el `recibido`, los eventos intermedios y el `finalizado`.

## Alcance

Estos logs cubren las solicitudes que llegan a Express. Un 429 del limitador queda registrado como `finalizado` con `http: 429`. Un fallo de red, CORS o del navegador antes de llegar al servidor no aparece aquí. Los logs se escriben en `stdout` y se consultan en la plataforma de despliegue; no se guardan archivos en disco.
