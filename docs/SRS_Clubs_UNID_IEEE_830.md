# Clubs UNID — Especificación de requisitos software (IEEE 830-1998)

**Documento de trabajo — borrador para revisión del equipo.**

| Campo | Valor |
| --- | --- |
| Título | Especificación de requisitos software de Clubs UNID |
| Versión del documento | Borrador 0.1 (versión documental; no identifica una versión del software) |
| Fecha de elaboración | 30 de noviembre de 2026 |
| Última revisión | 1 de diciembre de 2026 |
| Línea base funcional | Rama `develop`, commit `7cab0bc7bfa1df04423dcdb20aa3b8cd18598601` (29 de noviembre de 2026). Se inspeccionó sin cambiar de rama. La rama `feat/T-01-Estandarizacion-de-roles` no representa por sí sola el alcance actual. |
| Equipo de trabajo | Ángel Antonio Pecero Martínez; Jorge Armando Martínez Maldonado; Gustavo Enrique Gallegos Reyes |
| Beneficiario institucional | UNID Campus Campeche, como institución |
| Representante institucional | Pendiente de designación. Este borrador no registra aprobación institucional ni atribuye una firma a persona alguna. |
| Propósito | Documentar el comportamiento observable del sistema tal como existe en el repositorio y servir de base para su mantenimiento, continuidad y entrega académica. |
| Estado de revisión | Borrador revisable. Pendiente de validación por el equipo técnico y, cuando se designe, por el representante institucional. |
| Alcance de la evidencia | Árbol de `develop` en el commit indicado, documentación del repositorio y SRS histórico como fuente externa. Las rutas de código se citan con el prefijo `develop:` cuando pertenecen a esa línea base. |

> **Criterio de lectura.** Por decisión del equipo, la línea base funcional de este SRS es `develop` en el commit `7cab0bc7bfa1df04423dcdb20aa3b8cd18598601`; la rama de trabajo `feat/T-01-Estandarizacion-de-roles` no representa por sí sola el alcance del producto. Los requisitos se redactan contra el estado comprobable de esa línea base. El SRS anterior y el contexto histórico ([F1], [F8]) explican el origen, no el estado actual. Las etiquetas `Implementado en develop`, `Parcial`, `Solo en otra rama`, `Documentado pero no verificado` y `Por definir` se precisan en §1.5. No se han ejecutado flujos contra entornos desplegados ni se han modificado archivos del producto para ajustarlos a este documento.

---

## 1. Introducción

### 1.1 Propósito

Este documento especifica el sistema Clubs UNID desde tres perspectivas complementarias:

1. **Estado actual:** qué capacidades existen en el código, qué reglas aplican y qué evidencia de prueba hay en el repositorio.
2. **Intención histórica:** qué necesidades se plantearon en las primeras etapas y qué decisiones se tomaron, con indicación explícita de su vigencia incierta.
3. **Continuidad:** historias de usuario y criterios de aceptación que permitan mantener el sistema y decidir qué falta verificar.

La audiencia son docentes evaluadores, integrantes del equipo técnico actual y futuro, y —una vez designado— el representante de UNID Campus Campeche. El documento no sustituye un acta de aprobación, un informe de pruebas de aceptación ni un plan de implantación.

### 1.2 Alcance y exclusiones

**Comprende la línea base `develop@7cab0bc...`:**

- presentación pública general y de Campus Campeche, catálogo unificado de clubes y actividades, filtros, detalle, ediciones, lugares con mapa, reacciones y galerías;
- autenticación local, Microsoft (MSAL) y OTP, con sesión revalidada, consentimiento legal y preferencias de perfil;
- postulación, convocatorias VIVE, ofertas, inscripción y autosinscripción directa del alumno;
- operación del club: responsables, vicepresidencia, miembros, avisos, eventos del club, horarios, notificaciones y chat entre integrantes;
- actividades y eventos con ediciones, inscripción, formularios dinámicos, fotos, asistencia, Misiones y Trineo;
- expediente estudiantil, insignias, reportes/incidencias y exportaciones ejecutivas CSV/Excel;
- paneles de administración, coordinación, Rectoría y responsable del mural, con estadísticas, padrón, historial y actividad;
- noticias con revisión editorial, calendario académico, mural digital con QR y encuestas anónimas por enlace;
- gestión de imágenes y servicios de soporte (correo OTP y de Misiones, limitación de peticiones, encabezados de seguridad y trazabilidad).

**Quedan fuera de alcance de este documento:**

- pagos y cobros reales: el sistema calcula y registra pedidos y totales de camisas/artículos, pero el pago se acuerda externamente; tampoco hay aplicación móvil nativa ni expedición de constancias;
- integración con un sistema escolar o ERP;
- un modelo de datos multicampus, tabla `campus`, `campus_id` o autenticación multicampus: `develop` usa rutas `/campus/campeche/...` sin modelo multicampus;
- el chatbot Uriel, las reacciones y los stickers de Uriel como capacidades disponibles: existen solo en `origin/feat/chatbot-uriel-reacciones`, no en `develop`, y se registran como «en desarrollo» en §7.2;
- funcionalidades mencionadas solo como antecedente histórico ([F8]) sin evidencia en `develop`: recepción de sugerencias y expedientes como módulo independiente (el expediente estudiantil sí existe y se documenta);
- la referencia histórica del entonces rector al 30 % de adopción del sistema ([F8]): no es una meta de participación en clubes, no consta como meta institucional vigente ni aprobada, y el sistema no la calcula;
- la designación de un representante institucional y la aprobación formal de este SRS.

Las rutas públicas y de panel se documentan tal como existen en `develop`, incluidas `/campus/campeche`, `/campus/campeche/portal`, `/actividades`, `/oferta`, `/perfil` y `/perfil/preferencias`. El plan `PLAN-PORTAL-CAMPUS.md` se considera ejecutado en esa línea base.

### 1.3 Definiciones, siglas y términos

| Término | Definición adoptada en este documento | Evidencia |
| --- | --- | --- |
| Rol 1 — Alumno | Usuario que explora el catálogo, se postula, responde ofertas y consulta su club o sus postulaciones. | `backend/schema.sql`, `backend/constants/roles.js` |
| Rol 2 — Responsable del club | Identificador técnico `responsable_club`. En interfaz puede mostrarse como *Entrenador* (Deportes), *Instructor* (Cultura), *Coordinador* (Tecnología) o *Responsable del club* (predeterminado). El SRS antiguo lo denominaba «Presidente». | `src/utils/club.js`, `AGENTS.md`, `backend/schema.sql` |
| Rol 3 — Administrador / Coordinación | Gestión global de usuarios, clubes, diapositivas, anuncios, actividades y módulos de coordinación. En `develop`, los identificadores 3 y 7 comparten facultades de coordinación y publicación de actividades; ver §6, BR-04 y BR-05. | `develop:docs/ACTIVIDADES.md`, `develop:src/contexts/AuthContext.jsx`, `develop:backend/middleware/auth.js` |
| Rol 4 — Rectoría | Consulta institucional y aprobación editorial de noticias; puede administrar fechas académicas y mural. | `src/contexts/AuthContext.jsx`, `backend/routes/noticias.js` |
| Rol 5 — Vicepresidente | Líder de apoyo del mismo club. Conserva consulta y varias operaciones de líder; en asistencia V1 queda fuera. | `backend/middleware/auth.js` |
| Rol 6 — Responsable del mural | Editor de mural digital y redactor de noticias; no aprueba publicaciones. | `src/constants/navegacion.js`, `backend/routes/noticias.js` |
| Rol 7 — Coordinación | Identificador histórico de Coordinación; comparte con el rol 3 la gestión y publicación de actividades en `develop`. Su frontera en otros módulos sigue requiriendo validación (§6, BR-04 y BR-05). | `develop:backend/constants/roles.js`, `develop:docs/ACTIVIDADES.md` |
| Postulación | Solicitud de un alumno a un club. Estados: En revisión, Preseleccionado, Convocado, Oferta enviada, Miembro oficial y Rechazado. | `backend/schema.sql` |
| Convocatoria | Configuración y programación de evaluación por bloques; en el flujo VIVE existe además una propuesta sujeta a aprobación. | `backend/routes/convocatorias.js`, `backend/routes/convocatoriasInscripcion.js` |
| Oferta | Invitación de ingreso con vigencia de 72 horas documentada en el código. | `backend/routes/formularios.js`, `backend/routes/ofertas.js` |
| Inscripción activa | Vínculo vigente usuario–club, restringido a una por alumno mediante índice único parcial. | `backend/schema.sql` |
| Estado dinámico | Resultado calculado `abierto`, `proximo`, `lleno` o `cerrado` a partir de cierre manual, fechas y cupo. | `backend/lib/estadoClub.js` |
| Baja lógica | Desactivación mediante `deleted_at`, conservando filas relacionadas. | `backend/schema.sql`, `backend/middleware/auth.js` |
| OTP | Código de un solo uso para acceso por correo institucional; depende de una migración manual. | `backend/routes/otp.js`, `README.md` |
| Mural | Panel público de publicaciones seleccionadas, distinto de noticias, eventos y fechas académicas. | `README.md`, `backend/routes/mural.js` |
| Chat por club | Conversación privada del club, restringida a miembros activos, responsable y vicepresidente. | `develop:src/components/clubes/ChatClub.jsx`, `develop:backend/routes/chatClub.js` |
| Chatbot Uriel | Asistente conversacional de consulta institucional en desarrollo, distinto del chat entre integrantes. | `origin/feat/chatbot-uriel-reacciones:src/components/AsistenteFlotante.jsx`, `backend/routes/asistente.js` |
| Actividad | Oferta del catálogo unificado distinta de un club. Puede ser Misiones, Trineo u otra plantilla y se organiza en ediciones. | `develop:backend/schema.sql` (`actividades_ediciones`), `develop:docs/ACTIVIDADES.md` |
| Edición | Instancia temporal de una actividad con fechas, inscripciones, formulario, aportaciones y publicación propia. | `develop:backend/lib/actividadesRouter.js` |
| Gestor de actividad | Cualquier cuenta activa asignada como responsable principal o adicional de una actividad; no implica cambio de rol global. | `develop:backend/lib/actividadesRouter.js`, `develop:docs/ACTIVIDADES.md` |
| Misiones | Plantilla de actividad con formulario ampliado, artículos, PDF privado y registro de invitados con enlace propio. | `develop:backend/lib/misionesRouter.js` |
| Trineo | Plantilla de actividad con cartas de regalo, camisa opcional y aportaciones independientes. | `develop:backend/lib/trineoCartas.js`, `develop:backend/lib/trineoInvitados.js` |
| Expediente estudiantil | Consulta de datos académicos, membresías, asistencia, actividades y reconocimientos con control de visibilidad. | `develop:backend/routes/expediente.js` |
| Insignia | Reconocimiento institucional otorgado manualmente o por edición de actividad. | `develop:backend/routes/insignias.js` |
| SPA | Aplicación de una sola página (React). | `src/App.jsx`, `package.json` |
| API | Interfaz REST Express montada bajo `/api`. | `backend/index.js` |
| IEEE 830-1998 | Norma de estructura de especificación de requisitos software seguida en este documento. | — |

### 1.4 Referencias y fuentes consultadas

**Fuente histórica externa**

- **[F1]** `SRS_Clubs_UNID_original_v0.9.2.md`, transcripción del SRS del 30 de julio de 2026. Es antecedente de requisitos y decisiones; sus afirmaciones de estado, cargos, entrevistas, ejecución de pruebas y despliegue pueden estar desactualizadas. **No contiene la meta del 30 % ni documenta las sugerencias o los expedientes como necesidades iniciales.**
- **[F8]** Contexto histórico proporcionado por el equipo, pendiente de incorporar como fuente documental: ensayo de las primeras semanas, fechado el 23 de septiembre de 2026. Registra las necesidades iniciales (difusión de actividades, inscripción a clubes, recepción de sugerencias y seguimiento de la participación estudiantil) y las propuestas iniciales (noticias, eventos, expedientes y métricas institucionales). También registra que el entonces rector planteó como referencia de éxito que el 30 % del alumnado de Campus Campeche usara Clubs UNID: una meta histórica de **adopción del sistema**, no una meta de participación en clubes ni un indicador institucional vigente. No se dispone del archivo del ensayo en este repositorio, por lo que [F8] se cita solo con este alcance.

**Documentación del repositorio**

- **[F2]** `README.md`: arquitectura, variables, migraciones, módulos VIVE, mural, encuestas y estado pendiente del despliegue.
- **[F3]** `MANUAL.md`: roles, navegación, paneles, endpoints y comportamiento de encuestas.
- **[F4]** `AUDITORIA-SEGURIDAD.md` (16 de octubre de 2026) y sus fases 1 y 2: controles implementados, pruebas reportadas y verificaciones operativas pendientes.
- **[F5]** `DESIGN.md`: guía visual basada en código; registra verificado, inconsistente y propuesto.
- **[F6]** `PLAN-PORTAL-CAMPUS.md`: plan de cuatro fases para una arquitectura pública por campus; archivo sin seguimiento en Git al elaborar este borrador.
- **[F7]** `AGENTS.md`: reglas permanentes, jerarquía de fuentes y etiquetas de responsables por categoría.

**Evidencia de código y pruebas**

- **[C1]** `src/App.jsx`, `src/main.jsx`, `src/constants/navegacion.js` y `src/contexts/AuthContext.jsx`: rutas, paneles y roles de interfaz.
- **[C2]** `backend/index.js`, `backend/routes/` y `backend/middleware/auth.js`: endpoints y autorización.
- **[C3]** `backend/schema.sql`, `backend/migrations/`, `backend/migrations_legacy/` y `backend/seed.sql`: datos, estados y migraciones.
- **[C4]** `backend/lib/` y `backend/constants/roles.js`: reglas de estado, permisos, limitación de peticiones, encabezados y manejo de errores.
- **[C5]** `src/services/`, `src/hooks/`, `src/components/` y `src/pages/`: flujos de interfaz y llamadas a API.
- **[C6]** `tests/` y `backend/tests/`: pruebas automatizadas existentes.
- **[C7]** `package.json`, `backend/package.json`, `vercel.json` y archivos `.env.example`: dependencias, scripts y configuración declarada (sin valores secretos).
- **[C8]** Línea base `develop@7cab0bc7bfa1df04423dcdb20aa3b8cd18598601`: árbol inspeccionado con `git show`/`git grep` sin cambio de rama. Es la fuente de verdad funcional; se cita como `develop:ruta/archivo`.

No se encontraron otros documentos de requisitos o backlog versionados en el repositorio. Las listas de historias del SRS antiguo y las secciones de pruebas del manual y la auditoría se tratan como fuentes distintas, con su procedencia indicada cuando se usan.

### 1.5 Criterios de evidencia y organización

| Etiqueta | Significado |
| --- | --- |
| **Implementado en develop** | El comportamiento se observa en la línea base indicada y existe una cadena suficiente de evidencia (interfaz, API, autorización, persistencia y, cuando aplica, prueba) para describirlo. No implica prueba de aceptación en producción. |
| **Parcial** | Existen pantalla, ruta o código parcial en `develop`, pero falta un eslabón del flujo, una regla no se comprueba de extremo a extremo o hay una limitación de permisos/estado documentada. |
| **Solo en otra rama** | La capacidad existe en una rama distinta de la línea base, como `origin/feat/chatbot-uriel-reacciones`; no se afirma que esté disponible en `develop`. |
| **Documentado pero no verificado** | La capacidad se afirma en documentación o se infiere de una pantalla aislada, sin evidencia suficiente en el repositorio para confirmar el flujo completo. |
| **Por definir** | No hay decisión del equipo ni implementación; se registra como incertidumbre, no como requisito. |

El resto del documento se organiza así: §2 describe el producto y sus usuarios; §3 contiene los requisitos específicos; §4 las historias y sus criterios; §5 la trazabilidad; §6 las brechas y contradicciones; §7 las funcionalidades futuras; §8 los anexos, incluida la evolución desde el SRS original y el registro de verificaciones ejecutadas.

---

## 2. Descripción general

### 2.1 Perspectiva del producto

Clubs UNID es una aplicación web Full Stack. En la línea base `develop@7cab0bc...`, la interfaz es una SPA React 19 con Vite 8 y React Router 7; la API es Express 5 sobre PostgreSQL; la autenticación combina credenciales locales, Microsoft Entra ID mediante MSAL y códigos OTP enviados por correo. Las imágenes se alojan en Cloudinary o en `/uploads`. En `develop`, el catálogo de clubes muestra enlaces de ubicación y las ediciones de actividades pueden mostrar un mapa integrado de OpenStreetMap cuando la URL contiene coordenadas ([C8], `develop:docs/ACTIVIDADES.md`). La configuración declarada sitúa el frontend en Vercel y el backend en un host Node con PostgreSQL; **el destino desplegado efectivo queda pendiente de confirmación** ([F2]).

La persistencia se organiza en catálogos (roles, estatus, licenciaturas, intereses y motivaciones), entidades operativas (usuarios, clubes, inscripciones, formularios y preguntas dinámicas, convocatorias, ofertas, horarios, avisos y eventos del club), comunicaciones (notificaciones, lecturas/eliminaciones y chat de club), trazabilidad (`historial_admin`, `actividad_clubes`, historial de postulaciones), contenido (noticias, fechas académicas, mural, encuestas), asistencia de club (periodos, sesiones, asistencias), actividades (`actividades_ediciones`, registros, aportaciones, fotos, publicaciones y reacciones), Misiones y Trineo (documentos, cartas, reservas), perfil (preferencias, consentimientos) y reconocimientos (insignias, expediente). Las migraciones se aplican de forma manual y controlada; el arranque del backend no ejecuta `schema.sql` ([C8], `develop:backend/schema.sql`, [F4]).

**Límites contextuales.** El sistema se concibe para una sola institución/unidad (Campus Campeche). No hay modelo multicampus. Las decisiones de producto o arquitectura que cambien ese supuesto requieren decisión humana previa ([F6], [F7]).

### 2.2 Funciones generales

| Dominio | Capacidad observable | Estado en `develop` |
| --- | --- | --- |
| Acceso | Ingreso local, Microsoft y OTP; sesión revalidada; consentimiento legal; redirección según rol. | Implementado / pendiente de prueba en entorno desplegado |
| Catálogo | Clubes y actividades en un catálogo unificado; filtros; detalle de club y de edición; mapa integrado en actividades cuando hay coordenadas. | Implementado |
| Reclutamiento | Postulación (hasta tres activas), convocatorias VIVE, ofertas de 72 h, inscripción y autosinscripción directa. | Implementado |
| Operación de club | Responsables, vicepresidencia, miembros, avisos, eventos del club, horarios, notificaciones y chat entre integrantes. | Implementado |
| Asistencia de club | Periodos, sesiones, listas y estadísticas, con permisos específicos por rol. | Implementado / parcial para el vicepresidente |
| Actividades y eventos | Ediciones, formularios dinámicos, inscripción, fotos, reacciones, publicaciones, asistencia, Misiones y Trineo. | Implementado con flujos de revisión y permisos por asignación |
| Perfil y reconocimientos | Preferencias del alumno, consentimiento de correo, expediente con visibilidad de reconocimientos e insignias. | Implementado |
| Reportes y exportación | Incidencias reportadas por cualquier usuario y exportación ejecutiva CSV/Excel. | Implementado |
| Administración | Usuarios, roles, baja lógica y reactivación, clubes, diapositivas del hero, anuncios y actividad. | Implementado |
| Consulta institucional | Panel de Rectoría con indicadores, padrón filtrable/exportable, asistencia y consulta de clubes. | Implementado / parcial en la precisión de indicadores históricos |
| Comunicación | Noticias con aprobación editorial, calendario académico, mural con QR, anuncios y notificaciones. | Implementado |
| Encuestas | Edición, publicación por enlace anónimo, respuestas, resultados y cierre; el panel genera enlace y QR. | Implementado / CTA de landing con slug fijo (BR-09) |
| Chatbot y stickers Uriel | Asistente con Gemini y stickers/reacciones de Uriel. | Solo en otra rama; en desarrollo (§7.2) |
| Seguridad y soporte | Autorización por rol y propiedad, TLS verificado, limitación de peticiones, cabeceras, errores genéricos y auditoría. | Implementado en código; verificaciones operativas pendientes |

### 2.3 Clases de usuarios y sus necesidades

| Clase | Necesidad principal | Límites observados |
| --- | --- | --- |
| Visitante | Conocer clubes, actividades, su oferta y el calendario/mural público sin iniciar sesión. | No puede postularse ni responder encuestas salvo por enlace público; puede registrarse como invitado en Misiones/Trineo mediante enlace privado; el mural solo muestra publicaciones aprobadas. |
| Alumno (1) | Postularse, autosinscribirse, seguir solicitudes, responder ofertas, consultar su club, participar en el chat e inscribirse en actividades. | Máximo tres postulaciones activas; una inscripción activa; chat solo si es miembro del club; en actividades depende del estado de la edición. |
| Responsable del club (2) | Gestionar su club, solicitudes, convocatorias, bloques, asistencia, horarios y chat del club. | Solo el club donde figura como responsable; las operaciones VIVE requieren aprobación de coordinación. En el chat puede fijar mensajes y silenciar miembros. |
| Vicepresidente (5) | Apoyar la operación del mismo club, incluida la participación en su chat. | Conserva consulta y operaciones de líder; asistencia V1 y la moderación del chat están reservadas al responsable. |
| Administrador (3) | Mantener usuarios, clubes, contenido global, actividades y parámetros. | Cambios sensibles protegidos con contraseña administrativa secundaria; comparte coordinación con el rol 7. |
| Rectoría (4) | Consultar indicadores y aprobar contenido institucional. | No edita clubes ni usuarios; la emisión de notificaciones por API está permitida y su conveniencia es decisión pendiente. |
| Coordinación (7) | Participar en aprobaciones VIVE, horarios, mural, gestión y publicación de actividades. | Comparte facultades con el rol 3 en actividades; la frontera en otros módulos varía entre documentación y código (BR-04 y BR-05). |
| Responsable del mural (6) | Redactar noticias y gestionar el mural desde su panel. | No aprueba publicaciones; solo edita sus propias noticias sin publicar. |
| Gestor de actividad | Configurar ediciones, inscripciones y asistencia de las actividades asignadas. | No requiere cambio de rol global; la asignación se comprueba en servidor. |
| Invitado de Misiones/Trineo | Registrarse y consultar su registro mediante enlace y credencial privada. | No es cuenta institucional; la credencial no da acceso a otros módulos. |

### 2.4 Restricciones

- La autorización se comprueba en el backend por rol, vigencia de cuenta y pertenencia al club; la ocultación de controles en la interfaz no es el único control ([C2], [F4]).
- El rol técnico 2 permanece como `responsable_club`; las etiquetas visibles dependen de la categoría del club ([F7], `src/utils/club.js`).
- Un alumno no puede superar tres postulaciones activas ni mantener más de una inscripción activa ([C3], `backend/routes/formularios.js`).
- Una oferta caduca a las 72 horas y su expiración se registra como rechazo con motivo ([C2]).
- En el chat por club, solo pueden entrar el responsable, el vicepresidente y los miembros activos del club; no hay bypass para roles 3, 4, 6 o 7. Los mensajes admiten hasta 400 caracteres y tienen una cadencia mínima de 4 segundos por autor; el responsable puede fijar mensajes y silenciar miembros (`develop:backend/routes/chatClub.js`). Esta capacidad pertenece a la línea base `develop` (BR-27).
- Los secretos de conexión, JWT, administración y proveedores se mantienen fuera del control de versiones; los archivos `.env.example` contienen solo ejemplos ([F2], [F4]).
- No se introducen nuevos roles, Campus ni modelos de datos sin decisión del equipo ([F6], [F7]).
- El despliegue no debe ejecutar migraciones destructivas ni sembrar credenciales de demostración en bases compartidas ([F2], [F4]).

### 2.5 Supuestos y dependencias

- Se supone un navegador moderno con soporte para módulos ES; Node.js 20+ y PostgreSQL 14+ para el backend ([F2], [F3]).
- La correcta operación depende de Microsoft Entra ID/Graph, del proveedor de correo OTP (Resend o SMTP), de Cloudinary y del proveedor de PostgreSQL. Leaflet/OpenStreetMap es una dependencia disponible, no un flujo activo verificado.
- La migración de `otp_codigos` es manual y previa a habilitar OTP (`AUTH_OTP_ENABLED=true`); sin la configuración de correo requerida, el backend responde 503 y no genera códigos ([F2]).
- Se supone que las fotografías y datos institucionales usados cuentan con autorización de uso; este borrador no verifica esa autorización.
- Las mediciones de rendimiento, disponibilidad y tráfico real no están disponibles en este repositorio; los umbrales se tratan como propuestas o valores configurables, no como resultados medidos.

## 3. Requisitos específicos

### 3.1 Interfaces externas

#### 3.1.1 Interfaz de usuario

- **IU-01.** La aplicación se presenta como SPA en navegador, con componentes reutilizables, tema claro/oscuro y navegación adaptada a móvil y escritorio. Las páginas públicas y los paneles comparten barra de navegación, salvo `/encuesta/:slug`, `/conoce-clubs` y `/acerca-del-proyecto`, que se montan fuera del diseño del sistema ([C1], [F5]).
- **IU-02.** Las operaciones sensibles muestran estados de carga, error y vacío y confirman las acciones destructivas; la ocultación de un botón por rol no sustituye la autorización del servidor ([C5], [F5]).
- **IU-03.** El panel correspondiente al rol se selecciona al iniciar sesión: `/dashboard` para alumno, `/presidente/dashboard` para rol 2, `/admin/dashboard` para roles 3 y 7, `/rectoria/dashboard` para rol 4 y `/mural/dashboard` para rol 6 ([C1]).

#### 3.1.2 Interfaces software

- **IS-01.** API REST bajo `/api`, con respuestas JSON y un endpoint `GET /api/health` exento del limitador global ([C2]).
- **IS-02.** Autenticación con credenciales locales, token de Microsoft Entra ID (MSAL) y código OTP; el token JWT se revalida contra la base en cada petición autenticada ([C2], [C4]).
- **IS-03.** PostgreSQL como sistema de persistencia, con catálogos y estados declarados en `backend/schema.sql` y migraciones manuales adicionales ([C3]).
- **IS-04.** Cloudinary o `/uploads` para imágenes; Leaflet/OpenStreetMap como dependencia de mapas no cableada en la vista activa; proveedor de correo Resend o SMTP para OTP ([F2], [C5]).

#### 3.1.3 Comunicaciones

- **IC-01.** El backend configura CORS mediante `CORS_ORIGIN`, encabezados de seguridad y una política de limitación de peticiones por IP, usuario o cuenta según la operación ([C2], [C4], [F4]).
- **IC-02.** La conexión remota a PostgreSQL exige TLS con verificación de cadena e identidad; la cadena de conexión no debe incluir parámetros TLS que sobrescriban esa configuración ([C4], [F4]).
- **IC-03.** Los umbrales de limitación son configurables por variables de entorno; los valores observados en código son provisionales y no consta medición con tráfico real ([C4], [F4]).

#### 3.1.4 Interfaz de hardware

No se requiere hardware dedicado. Solo se requiere un dispositivo con navegador y acceso a red; el QR del mural puede visualizarse desde un teléfono ([F2]).

---

### 3.2 Requisitos funcionales

Los identificadores RF-01 a RF-21 se conservan solo cuando sigue vigente la capacidad común del SRS original. RF-16 se limita a la designación del vicepresidente y RF-17 a la consulta de horarios y ubicación; las capacidades añadidas se documentan con IDs nuevos (RF-43 para la asignación administrativa de responsables; RF-30/RF-31 para la propuesta y aprobación de horarios). RF-22 en adelante son capacidades incorporadas con posterioridad o precisadas ahora. La tabla de equivalencias está en §8.1.

#### Dominio A — Acceso y sesión

**RF-01 — Inicio de sesión y panel por rol** · *Implementado; código y pruebas de revalidación.* [F1]
- **Actor/condición:** usuario con credenciales locales válidas o cuenta institucional autorizada.
- **Comportamiento:** el sistema verifica credenciales, emite una sesión y dirige al usuario al panel de su rol.
- **Resultado observable:** la sesión queda establecida y la interfaz muestra el panel correspondiente; credenciales inválidas o cuenta desactivada impiden el acceso.
- **Evidencia:** `backend/routes/auth.js`, `src/contexts/AuthContext.jsx`, `src/App.jsx`, `backend/tests/authRevalidacion.test.mjs`.

**RF-22 — Acceso por código OTP** · *Implementado en código; configuración desplegada pendiente.*
- **Actor/condición:** usuario con correo institucional permitido y `AUTH_OTP_ENABLED=true`. En `develop`, Rectoría (rol 4) queda excluida de OTP (`develop:backend/lib/otp.js`, `ROLES_SIN_OTP`); los demás roles no están excluidos por esa regla.
- **Comportamiento:** el sistema envía un código de seis dígitos, lo valida contra `otp_codigos` y rechaza códigos inválidos o expirados sin revelar si la cuenta existe.
- **Resultado observable:** el usuario obtiene sesión o recibe un mensaje genérico de código inválido/expirado; sin proveedor de correo configurado la respuesta es 503 y no se genera código.
- **Evidencia:** `backend/routes/otp.js`, `backend/migrations/migrate-otp-codigos.sql`, `src/utils/otpAcceso.test.js`, `README.md`.

**RF-23 — Nombre completo en primer acceso OTP** · *Implementado.*
- **Actor/condición:** cuenta OTP nueva sin nombre completo registrado.
- **Comportamiento:** la interfaz solicita nombre completo antes de completar el ingreso y normaliza el valor.
- **Resultado observable:** se rechazan nombres vacíos, cortos o con números, y se conserva el nombre normalizado.
- **Evidencia:** `src/utils/nombreOtp.js`, `src/utils/nombreOtp.test.js`, `backend/tests/nombreUsuario.test.mjs`.

**RF-24 — Revalidación y revocación efectiva de la sesión** · *Implementado y probado con dobles; sin prueba en entorno desplegado.*
- **Actor/condición:** toda petición con token JWT.
- **Comportamiento:** el backend verifica firma y expiración, consulta el usuario activo en base y construye la identidad solo con datos vigentes.
- **Resultado observable:** token ausente/inválido → 401; rol cambiado o cuenta dada de baja → 403/401 según el caso; fallo de base → 500 sin aceptar claims del token.
- **Evidencia:** `backend/middleware/auth.js`, `backend/tests/authRevalidacion.test.mjs` (ejecutado: 11/11 en esta sesión dentro de un lote de 71 pruebas).

#### Dominio B — Catálogo y postulación

**RF-02 — Catálogo y detalle públicos** · *Implementado.*
- **Actor/condición:** visitante sin sesión.
- **Comportamiento:** el sistema lista clubes activos/próximos, permite filtrar por categoría y estado y muestra el detalle con descripción, cupo, estado calculado, horarios y ubicación.
- **Resultado observable:** no se exponen campos de responsable en el listado público; el detalle muestra la información pública del club y el enlace de ubicación cuando existe.
- **Evidencia:** `backend/routes/clubes.js`, `src/pages/PaginaInicio.jsx`, `src/components/clubes/DetalleClub.jsx`, `backend/tests/clubesPublico.test.mjs`.

**RF-25 — Catálogo de licenciaturas** · *Implementado.*
- **Actor/condición:** alumno que postula o responde una pregunta de licenciatura; administración que administra el catálogo.
- **Comportamiento:** el sistema sirve los programas del catálogo con caché temporal y los usa como referencia en formularios y respuestas de encuesta.
- **Resultado observable:** los selectores muestran los programas vigentes y las respuestas se agrupan por identificador de programa.
- **Evidencia:** `backend/schema.sql` (`cat_licenciaturas`), `backend/routes/catalogos.js`, `src/services/encuesta.service.js`.

**RF-03 — Envío de postulación** · *Implementado.*
- **Actor/condición:** alumno autenticado, sin superar tres postulaciones activas y con club en estado que admita postulaciones.
- **Comportamiento:** el formulario registra datos personales académicos y de contacto, sin el campo «Turno», y crea la solicitud en «En revisión».
- **Resultado observable:** la solicitud aparece en «Mis postulaciones»; el cuarto intento activo, el duplicado o un club cerrado producen error sin crear la fila.
- **Evidencia:** `backend/routes/formularios.js`, `src/components/formularios/inscripcion/FormularioInscripcion.jsx`, `backend/schema.sql`.

**RF-20 — Estado dinámico y cierre de postulaciones** · *Implementado.*
- **Actor/condición:** club con cierre manual, fechas programadas, límite de cupo o ausencia de apertura.
- **Comportamiento:** el sistema calcula `cerrado`, `proximo`, `lleno` o `abierto` con la prioridad documentada en `backend/lib/estadoClub.js`.
- **Resultado observable:** el catálogo muestra el estado calculado y el alta de postulaciones se bloquea cuando no está abierto.
- **Evidencia:** `backend/lib/estadoClub.js`, `backend/routes/clubes.js`, `backend/routes/formularios.js`, `src/constants/estatus.js`.

#### Dominio C — Selección, convocatorias y ofertas

**RF-04 — Gestión de la selección** · *Implementado.*
- **Actor/condición:** responsable o vicepresidente del club sobre solicitudes de ese club.
- **Comportamiento:** el sistema permite consultar solicitudes y moverlas entre estados válidos, asignar bloque y registrar la decisión.
- **Resultado observable:** el cambio se refleja en el historial de la postulación; un rol ajeno al club recibe 403 y una transición no permitida se rechaza.
- **Evidencia:** `backend/routes/formularios.js`, `src/components/responsable/secciones/SeccionPostulaciones.jsx`, `src/components/alumno/TimelinePostulacion.jsx`.

**RF-05 — Generación y envío de convocatorias** · *Implementado.*
- **Actor/condición:** responsable del club, con club activo y preseleccionados disponibles.
- **Comportamiento:** el sistema genera bloques, permite configurar fecha, hora y lugar, y envía la convocatoria aprobada a los alumnos.
- **Resultado observable:** los preseleccionados reciben la convocatoria y las fechas se muestran sin desplazamientos de zona horaria.
- **Evidencia:** `backend/routes/convocatorias.js`, `src/components/responsable/vistas/VistaConvocatorias.jsx`, `backend/tests/pbi12-13.integration.test.js` (integración con base de datos temporal; no ejecutada en esta sesión).

**RF-26 — Propuesta de convocatoria sujeta a aprobación VIVE** · *Implementado.*
- **Actor/condición:** responsable que prepara inscripción y bloques; coordinación que revisa.
- **Comportamiento:** las propuestas se guardan en borrador/pendiente, se revisan y solo la aprobación publica o convoca; una propuesta rechazada exige observaciones.
- **Resultado observable:** antes de aprobar no hay convocatoria pública ni notificación a alumnos; la decisión queda registrada y notificada al responsable.
- **Evidencia:** `backend/routes/convocatoriasInscripcion.js`, `backend/routes/convocatorias.js`, `src/components/admin/secciones/SeccionConvocatoriasAdmin.jsx`, `README.md`.

**RF-27 — Vencimiento de propuestas de convocatoria** · *Implementado en código; prueba de integración no ejecutada aquí.*
- **Actor/condición:** propuesta pendiente cuyo cierre de inscripciones o evaluación ya pasó en zona `America/Mexico_City`.
- **Comportamiento:** al consultar o intentar aprobar, el sistema la marca como vencida y exige nuevas fechas.
- **Resultado observable:** la convocatoria publicada no se modifica; el responsable puede corregir y reenviar, y coordinación debe revisar de nuevo.
- **Evidencia:** `backend/routes/convocatoriasInscripcion.js`, `backend/schema.sql`, `README.md`.

**RF-06 — Envío de ofertas de ingreso** · *Implementado.*
- **Actor/condición:** responsable o vicepresidente que selecciona alumnos evaluados.
- **Comportamiento:** el sistema crea ofertas con expiración de 72 horas y registra a los no seleccionados como rechazados.
- **Resultado observable:** cada oferta muestra fecha de expiración y el historial del club distingue aceptadas, rechazadas y expiradas.
- **Evidencia:** `backend/routes/formularios.js`, `backend/routes/convocatorias.js`, `src/components/responsable/secciones/SeccionSeguimientoOfertas.jsx`.

**RF-07 — Respuesta del alumno a la oferta** · *Implementado.*
- **Actor/condición:** alumno con oferta vigente.
- **Comportamiento:** el alumno acepta o rechaza; una oferta vencida se marca automáticamente como rechazada con motivo «Oferta expirada (72h)».
- **Resultado observable:** al aceptar se crea la inscripción activa y el estado pasa a «Miembro oficial»; al rechazar o expirar se conserva el registro.
- **Evidencia:** `backend/routes/ofertas.js`, `backend/routes/formularios.js`, `src/components/alumno/OfertaCard.jsx`.

#### Dominio D — Operación del club

**RF-08 — Avisos del club** · *Implementado.*
- **Actor/condición:** responsable o vicepresidente del club.
- **Comportamiento:** el sistema publica y elimina avisos asociados al club.
- **Resultado observable:** la vista del club muestra el aviso; un usuario sin autoridad no puede crear ni eliminar avisos.
- **Evidencia:** `backend/routes/avisos.js`, `src/components/responsable/secciones/SeccionAvisos.jsx`.

**RF-09 — Notificaciones por audiencia** · *Implementado; regla del rol 4 pendiente de decisión.*
- **Actor/condición:** usuario autenticado según matriz de permisos; receptor según audiencia.
- **Comportamiento:** el sistema entrega notificaciones globales, por rol, por club o personales y guarda lectura y eliminación por usuario.
- **Resultado observable:** cada bandeja muestra solo las notificaciones aplicables; las denegaciones no generan inserciones.
- **Evidencia:** `backend/routes/notificaciones.js`, `backend/lib/notificacionPermisos.js`, `backend/tests/notificacionPermisos.test.mjs`, `backend/tests/notificacionesRuta.test.mjs`.

**RF-16 — Designación del vicepresidente por el responsable del club** · *Implementado en API; parcial en interfaz.*
- **Actor/condición:** responsable del club (rol 2) sobre un integrante activo de ese club.
- **Comportamiento:** el sistema asocia al usuario con `id_vicepresidente` del club; el vicepresidente apoya la operación del mismo club.
- **Resultado observable:** el usuario queda vinculado como líder de apoyo; las operaciones exclusivas del responsable no se amplían.
- **Evidencia:** `backend/routes/clubes.js` (`PUT /:id/vicepresidente`), `src/pages/PanelPresidente.jsx`. Sin prueba automatizada dedicada a esta designación.

**RF-43 — Asignación administrativa de responsables de club** · *Implementado; prueba ejecutada en esta sesión.*
- **Actor/condición:** administración o coordinación (roles 3 y 7) sobre un usuario elegible.
- **Comportamiento:** el sistema cambia el rol a `responsable_club` (2) y actualiza la relación con el club; un club no admite dos responsables y un responsable no puede figurar en dos clubes.
- **Resultado observable:** la asignación aparece en la tabla de usuarios y en el club; las operaciones fallidas revierten la transacción.
- **Evidencia:** `backend/routes/usuarios.js` (`PUT /:id/asignar-club`), `backend/routes/clubes.js`, `backend/tests/responsablesAutorizacion.test.mjs` (ejecutado: 14/14 en esta sesión).

**RF-17 — Consulta de horarios oficiales y ubicación** · *Parcial: horarios implementados; mapa interactivo no cableado.*
- **Actor/condición:** visitante o integrante que consulta los horarios del club.
- **Comportamiento:** el sistema muestra horarios semanales vigentes con día, intervalo y lugar, y expone la URL de ubicación recibida. La propuesta y aprobación de cambios se especifican en RF-30 y RF-31, no en RF-17.
- **Resultado observable:** la vista de horarios muestra solo horarios oficiales vigentes en `America/Mexico_City`; el enlace de ubicación aparece si fue registrado. No se ha verificado un mapa Leaflet en la interfaz activa.
- **Evidencia:** `backend/routes/horarios.js`, `src/components/clubes/sections/horarios/HorarioStackedView.jsx`, `src/components/ui/SelectorMapa.jsx` (solo referenciado por componentes huérfanos), `backend/lib/validarUrl.js`.

**RF-30 — Propuesta y aprobación de horarios VIVE** · *Implementado; integración con base no ejecutada aquí.*
- **Actor/condición:** responsable que prepara horario recurrente; coordinación que aprueba o rechaza.
- **Comportamiento:** las propuestas pasan por borrador, pendiente y aprobado/rechazado; la aprobación valida conflictos bajo bloqueo y conserva el horario anterior hasta la vigencia del nuevo.
- **Resultado observable:** los horarios oficiales solo cambian tras aprobación; el rechazo incluye observaciones obligatorias y se notifica.
- **Evidencia:** `backend/routes/horarios.js`, `backend/lib/propuestasHorario.js`, `backend/schema.sql` (`solicitudes_horario`), `README.md`.

**RF-31 — Espacios y prevención de cruces** · *Implementado.*
- **Actor/condición:** coordinación que administra el catálogo de espacios; responsable que propone horarios.
- **Comportamiento:** el sistema comprueba cruces dentro del club y ocupación entre clubes, considerando vigencias y horas consecutivas.
- **Resultado observable:** la propuesta conflictiva se rechaza con 409 y detalle de conflictos; la aprobación vuelve a validar dentro de una transacción con bloqueo.
- **Evidencia:** `backend/routes/horarios.js`, `backend/lib/propuestasHorario.js`, `backend/tests/pbi12-13.integration.test.js`.

**RF-21 — Integrantes e historial de membresía** · *Implementado.*
- **Actor/condición:** responsable o vicepresidente del club.
- **Comportamiento:** el sistema consulta integrantes activos y movimientos históricos del mismo club.
- **Resultado observable:** la vista separa vigentes de históricos; un líder de otro club obtiene 403.
- **Evidencia:** `backend/routes/clubes.js`, `src/components/responsable/vistas/VistaMiembros.jsx`, `src/components/responsable/vistas/VistaHistorial.jsx`.

**RF-44 — Acceso al chat por club** · *Implementado en `develop` (línea base).*
- **Actor/condición:** usuario autenticado que es responsable (`id_responsable_club`), vicepresidente (`id_vicepresidente`) o miembro con inscripción activa del club.
- **Comportamiento:** el sistema verifica la relación con el club en base de datos antes de servir la conversación.
- **Resultado observable:** el participante ve el chat y el listado de miembros del club; club inexistente devuelve 404 y usuario sin esa relación devuelve 403. Roles 3, 4, 6 y 7 no tienen acceso automático.
- **Evidencia:** `develop:backend/routes/chatClub.js` (`consultarClub`), `develop:src/components/clubes/ChatClub.jsx`, `develop:src/pages/PanelAlumno.jsx`, `develop:src/pages/PanelResponsableClub.jsx`. No aparece en la rama de trabajo `feat/T-01-Estandarizacion-de-roles`, que no es la línea base (BR-27).

**RF-45 — Envío y consulta de mensajes del chat** · *Implementado en `develop` (línea base).*
- **Actor/condición:** participante autorizado por RF-44 que no esté silenciado.
- **Comportamiento:** el sistema acepta texto de 1 a 400 caracteres, hasta 20 menciones de miembros activos del club, aplica una cadencia mínima de 4 segundos por autor y sustituye determinadas palabras por `####` antes de persistir. La consulta devuelve los últimos 60 mensajes en orden cronológico y permite cargar anteriores con un cursor.
- **Resultado observable:** el mensaje queda guardado con autor y fecha, y aparece para los participantes; mensaje vacío, demasiado largo o con menciones inválidas devuelve 400; un envío dentro de los 4 segundos devuelve 429 con segundos de espera; un usuario silenciado recibe 403. No hay adjuntos.
- **Evidencia:** `develop:backend/routes/chatClub.js` (`POST /mensajes`, `cargarChat`), `develop:src/services/chatClub.service.js`, `develop:backend/schema.sql` (`club_chat_mensajes`, `club_chat_menciones`).

**RF-46 — Edición y eliminación de mensajes del chat** · *Implementado en `develop` (línea base).*
- **Actor/condición:** autor del mensaje para editar; autor o responsable del club para eliminar.
- **Comportamiento:** el sistema bloquea la fila, actualiza `editado_en` al editar y realiza baja lógica al eliminar, limpiando menciones, fijados, reacciones y notificaciones asociadas.
- **Resultado observable:** un mensaje editado muestra «(editado)»; uno eliminado muestra «Mensaje eliminado» y ya no puede editarse. Editar un mensaje ajeno o eliminar uno ajeno sin ser responsable devuelve 403; un mensaje eliminado devuelve 409.
- **Evidencia:** `develop:backend/routes/chatClub.js` (`PUT` y `DELETE /mensajes/:idMensaje`).

**RF-47 — Moderación del chat por club** · *Implementado en `develop` (línea base).*
- **Actor/condición:** responsable del club.
- **Comportamiento:** el sistema permite fijar o desfijar mensajes vigentes y silenciar a miembros activos durante 60 minutos, 24 horas, 7 días o sin límite.
- **Resultado observable:** los mensajes fijados aparecen en una sección separada; un miembro silenciado no puede enviar mensajes. No se puede silenciar al responsable, al vicepresidente ni a uno mismo; otro rol que intente estas operaciones recibe 403.
- **Evidencia:** `develop:backend/routes/chatClub.js` (`PUT .../fijado`, `PUT .../miembros/:idUsuario/silencio`), `develop:backend/schema.sql` (`club_chat_fijados`, `club_chat_silencios`).

**RF-48 — Presencia, lectura y notificaciones del chat** · *Implementado en `develop` (línea base).*
- **Actor/condición:** participantes autorizados por RF-44.
- **Comportamiento:** el sistema registra latidos de presencia, estado de escritura con caducidad de 6 segundos y conexión con ventana de 45 segundos; calcula mensajes no leídos, permite marcar la conversación como leída y genera notificaciones personales a destinatarios desconectados del club.
- **Resultado observable:** la interfaz muestra quién está conectado y quién escribe; al marcar como leído, el contador de no leídos se pone en 0 y las notificaciones vinculadas se marcan leídas. El refresco es por sondeo (3,5 s) con heartbeats de presencia (15 s), no WebSocket ni SSE.
- **Evidencia:** `develop:backend/routes/chatClub.js` (`PUT /presencia`, `POST /leer`, `cargarChat`), `develop:src/components/clubes/ChatClub.jsx`, `develop:src/utils/chatClubCadencia.js`, `develop:backend/tests/chatPresenciaRateLimit.test.mjs`.

#### Dominio E — Asistencia

**RF-28 — Sesiones y listas de asistencia** · *Implementado.*
- **Actor/condición:** responsable del club (rol 2) en asistencia V1.
- **Comportamiento:** el sistema administra periodos y sesiones, permite iniciar/finalizar/cancelar sesión y registrar asistencia por alumno.
- **Resultado observable:** se generan listas imprimibles, historial y estadísticas; el vicepresidente no tiene acceso a estas operaciones en V1. Los umbrales de porcentaje usados en el código (90 % y 70 %) son referenciales y no constituyen una meta institucional acordada.
- **Evidencia:** `backend/routes/asistencia.js`, `backend/middleware/auth.js` (`requireClubPresident`), `src/components/asistencia/`, `backend/tests/asistenciaRutas.test.mjs`.

**RF-29 — Consulta institucional de asistencia** · *Implementado para roles 3 y 4; rol 7 pendiente de decisión.*
- **Actor/condición:** administración (3) o Rectoría (4), en modo lectura.
- **Comportamiento:** el sistema permite consultar historial, sesiones y estadísticas de cualquier club mediante la API; el panel de Rectoría expone la consulta.
- **Resultado observable:** la consulta responde con datos del club solicitado; un rol sin autoridad, incluido el 7 en el guard vigente, recibe 403.
- **Evidencia:** `backend/routes/asistencia.js`, `backend/middleware/auth.js` (`requireAdminOrRectoria`, que acepta solo 3 y 4), `src/components/rectoria/SeccionAsistencia.jsx`. El panel de administración no muestra una sección propia de asistencia. Si el rol 7 debe consultarla es decisión pendiente (§6, BR-04).

#### Dominio F — Administración y consulta institucional

**RF-10 — Administración de usuarios** · *Implementado.*
- **Actor/condición:** administrador.
- **Comportamiento:** el sistema crea usuarios, consulta activos/desactivados, cambia roles, da de baja lógicamente y reactiva cuentas.
- **Resultado observable:** la baja fija `deleted_at` y conserva relaciones; la reactivación restaura el acceso.
- **Evidencia:** `backend/routes/usuarios.js`, `src/components/admin/secciones/SeccionUsuarios.jsx`, `src/components/admin/secciones/SeccionUsuariosDesactivados.jsx`.

**RF-40 — Acciones administrativas protegidas** · *Implementado.*
- **Actor/condición:** administrador que realiza una acción sensible, como cambios de rol.
- **Comportamiento:** el sistema exige contraseña administrativa secundaria definida fuera del repositorio.
- **Resultado observable:** sin el valor correcto la acción se rechaza y no se modifica el rol.
- **Evidencia:** `backend/routes/usuarios.js` (`admin-action`), `src/components/admin/modales/ModalPasswordAdmin.jsx`.

**RF-11 — Asignación directa de alumno a club** · *Implementado.*
- **Actor/condición:** administración o coordinación, con alumno elegible y cupo disponible.
- **Comportamiento:** el sistema crea una inscripción activa sin postulación previa.
- **Resultado observable:** la inscripción queda consultable y se respeta la restricción de una sola inscripción activa por alumno.
- **Evidencia:** `backend/routes/admin.js`, `src/components/admin/`, `backend/schema.sql`.

**RF-12 — Administración de clubes** · *Implementado.*
- **Actor/condición:** administración o coordinación.
- **Comportamiento:** el sistema crea, edita, consulta y cambia el estatus de clubes, validando campos obligatorios y URL de portada.
- **Resultado observable:** un club inactivo deja de exponerse en el catálogo público y no admite nuevas postulaciones; su historial se conserva.
- **Evidencia:** `backend/routes/clubes.js`, `src/components/admin/tablas/TablaClubes.jsx`, `backend/lib/validarUrl.js`.

**RF-18 — Diapositivas del hero** · *Implementado.*
- **Actor/condición:** administración o coordinación.
- **Comportamiento:** el sistema crea, edita, activa, reordena y elimina diapositivas, con límite configurable de activas y protección de la última activa.
- **Resultado observable:** el carrusel público refleja los cambios y las operaciones inválidas se rechazan.
- **Evidencia:** `backend/routes/diapositivasHero.js`, `src/components/admin/seccion-diapositivas/`, `backend/tests/diapositivasHeroLimite.test.mjs`, `backend/tests/diapositivasHeroMovil.test.mjs`.

**RF-19 — Carga de imágenes** · *Implementado.*
- **Actor/condición:** roles 3, 4 o 6 que cargan una imagen válida.
- **Comportamiento:** el sistema envía el archivo al proveedor configurado y devuelve una URL persistente.
- **Resultado observable:** una carga válida devuelve la URL; un formato no permitido (incluido SVG) o una falla produce error sin guardar referencia rota.
- **Evidencia:** `backend/routes/upload.js`, `src/components/ui/SubirImagen.jsx`, `backend/tests/uploadSvg.test.mjs`.

**RF-13 — Panel de Rectoría** · *Implementado; precisión de indicadores pendiente de validación institucional.*
- **Actor/condición:** usuario de Rectoría.
- **Comportamiento:** el sistema muestra indicadores de alumnos, inscripción, clubes y ocupación, además de consulta de clubes y actividad.
- **Resultado observable:** los valores provienen de datos persistidos y el rol 4 no dispone de operaciones de edición administrativa.
- **Evidencia:** `backend/routes/estadisticas.js`, `src/pages/PanelRectoria.jsx`, `src/components/rectoria/`.

**RF-14 — Padrón institucional** · *Implementado.*
- **Actor/condición:** Rectoría.
- **Comportamiento:** el sistema filtra el padrón por club, licenciatura, nombre o matrícula y exporta los resultados filtrados.
- **Resultado observable:** la exportación contiene únicamente el conjunto filtrado; no se ofrece el campo «Turno».
- **Evidencia:** `backend/routes/estadisticas.js` (`/padron`), `src/components/rectoria/SeccionPadron.jsx`, `backend/tests/validarId.test.mjs`.

**RF-15 — Historial y actividad** · *Implementado.*
- **Actor/condición:** roles 3, 4 y 7 que consultan; sistema que registra operaciones administrativas y de club.
- **Comportamiento:** el sistema conserva `historial_admin` y `actividad_clubes` como fuentes separadas, con actor, fecha, entidad y filtros.
- **Resultado observable:** los filtros por acción/tipo, fecha y actor devuelven resultados coherentes; fechas inválidas producen 400.
- **Evidencia:** `backend/lib/audit.js`, `backend/lib/clubActivity.js`, `backend/routes/historial.js`, `backend/tests/historialesFiltros.test.mjs` (ejecutado: 14/14 en esta sesión).

#### Dominio G — Comunicación institucional

**RF-32 — Panel del responsable del mural** · *Implementado.*
- **Actor/condición:** usuario de rol 6.
- **Comportamiento:** el sistema ofrece un panel con mural y redacción de noticias, con permisos de edición sobre el mural y de borrador sobre noticias.
- **Resultado observable:** el editor puede publicar en el mural, pero no aprobar noticias.
- **Evidencia:** `src/pages/PanelMural.jsx`, `src/constants/navegacion.js`, `backend/routes/mural.js`, `backend/routes/noticias.js`.

**RF-33 — Noticias y eventos con revisión editorial** · *Implementado.*
- **Actor/condición:** roles 3, 4 y 6 redactan; solo rol 4 aprueba, rechaza u oculta.
- **Comportamiento:** el sistema mantiene estados borrador, pendiente, publicado y rechazado; la publicación directa al crear está reservada a Rectoría.
- **Resultado observable:** el público solo ve contenido aprobado; una noticia publicada no puede eliminarse sin ocultarla previamente.
- **Evidencia:** `backend/routes/noticias.js`, `src/constants/noticias.js`, `src/components/admin/seccion-noticias/`, `backend/tests/noticias.integration.test.js` (integración con base de prueba; no ejecutada aquí).

**RF-34 — Calendario académico** · *Implementado.*
- **Actor/condición:** roles 3, 4 y 7 administran; público consulta.
- **Comportamiento:** el sistema registra concepto, símbolo, fecha o periodo y visibilidad en una tabla independiente de noticias y eventos.
- **Resultado observable:** las fechas públicas aparecen en calendario/mural según visibilidad, sin mezclarse con noticias.
- **Evidencia:** `backend/routes/calendario.js`, `backend/schema.sql` (`fechas_calendario`), `backend/tests/fechasCalendario.test.js`, `backend/tests/calendario.test.js`.

**RF-35 — Mural digital y enlace QR** · *Implementado.*
- **Actor/condición:** editores autorizados y público que abre el enlace.
- **Comportamiento:** el sistema crea, edita, destaca, oculta y elimina publicaciones, configura la dirección pública y genera un QR hacia `/calendario?vista=mural`.
- **Resultado observable:** el público ve solo publicaciones publicadas y no retiradas; el QR funciona sin sesión y se descarga en PNG o SVG.
- **Evidencia:** `backend/routes/mural.js`, `src/pages/PanelMural.jsx`, `src/components/calendario/QrMural.jsx`, `backend/tests/mural.test.js`, `tests/mural.test.js`.

**RF-36 — Administración de encuestas** · *Implementado.*
- **Actor/condición:** administración o coordinación edita; Rectoría consulta.
- **Comportamiento:** el sistema crea encuestas en borrador, edita metadatos y preguntas, duplica, reordena y publica o cierra; impide borrar contenido con respuestas y admite una sola pregunta de licenciatura.
- **Resultado observable:** las operaciones inválidas responden 400 o 409 con mensaje acorde; los resultados se agregan por pregunta.
- **Evidencia:** `backend/routes/encuestas.js`, `src/components/admin/seccion-encuestas/`, `backend/schema.sql`, `MANUAL.md`.

**RF-37 — Respuesta pública anónima a encuesta** · *Implementado.*
- **Actor/condición:** persona con el enlace `/encuesta/:slug`, sin sesión.
- **Comportamiento:** el sistema muestra la encuesta publicada dentro de su vigencia y registra respuestas sin nombre ni matrícula; solo conserva licenciatura si el editor añadió esa pregunta.
- **Resultado observable:** estados 404 (no encontrada/borrador), 403 (aún no disponible), 410 (cerrada) y 429 (demasiados envíos) muestran pantallas distintas; al terminar aparece agradecimiento.
- **Evidencia:** `src/App.jsx`, `src/pages/PaginaEncuesta.jsx`, `backend/routes/encuestas.js`, `MANUAL.md`.

**RF-38 — Resultados y sondeo de encuestas** · *Implementado.*
- **Actor/condición:** administración o Rectoría con encuesta publicada.
- **Comportamiento:** el panel consulta resultados agregados y sondea el total cada siete segundos mientras la encuesta esté publicada.
- **Resultado observable:** se muestra «Última respuesta» y solo se recarga el detalle cuando cambia el total; las respuestas de texto libre se paginan.
- **Evidencia:** `src/hooks/useSeccionEncuestas.js`, `src/components/admin/seccion-encuestas/PanelResultados.jsx`, `backend/routes/encuestas.js`.

**RF-39 — Registro de interés en eventos** · *Implementado.*
- **Actor/condición:** usuario autenticado que consulta eventos.
- **Comportamiento:** el sistema registra y consulta el interés del usuario en un evento.
- **Resultado observable:** el botón de interés refleja el estado confirmado y el registro es consultable por el usuario.
- **Evidencia:** `backend/routes/noticias.js` (`/eventos/:id/interes`, `/eventos/intereses/mios`), `backend/schema.sql` (`intereses_eventos`), `src/components/noticias/`.

#### Dominio H — Soporte transversal

**RF-41 — Limitación de peticiones** · *Implementado en código; umbrales provisionales.*
- **Actor/condición:** toda petición a `/api`, con reglas específicas para acceso, postulación, subida, notificaciones y envío de encuestas.
- **Comportamiento:** el sistema aplica límites por IP, usuario o cuenta y responde 429 con encabezados de reintento.
- **Resultado observable:** una operación protegida no se ejecuta tras el 429; salud y preflight quedan exentos del limitador global.
- **Evidencia:** `backend/lib/rateLimits.js`, `backend/index.js`, `backend/tests/rateLimit.test.mjs`.

**RF-42 — Encabezados de seguridad y errores genéricos** · *Implementado en código; verificación en despliegue pendiente.*
- **Actor/condición:** cualquier respuesta HTTP del frontend y del backend.
- **Comportamiento:** el sistema envía encabezados contra clickjacking y mime-sniffing, y responde errores no controlados con mensaje genérico.
- **Resultado observable:** `curl -I` muestra los encabezados declarados; un error interno no expone stack ni mensaje del controlador.
- **Evidencia:** `backend/lib/securityHeaders.js`, `backend/lib/errorHandler.js`, `vercel.json`, `backend/tests/securityHeaders.test.mjs`, `backend/tests/errorHandler.test.mjs`.

---

#### Dominio I — Actividades, eventos, perfil y operación ampliada (línea base `develop`)

**RF-49 — Catálogo unificado y detalle de actividades** · *Implementado en `develop`.*
- **Actor/condición:** visitante o usuario autenticado.
- **Comportamiento:** el sistema lista clubes y actividades publicadas, permite filtrar y muestra el detalle de una edición con fechas, lugar, mapa opcional, fotos y reacciones aprobadas.
- **Resultado observable:** no se exponen participantes, encargados, respuestas personales ni fotos sin aprobar; las reacciones requieren sesión.
- **Evidencia:** `develop:src/pages/PaginaActividades.jsx`, `develop:src/pages/DetalleActividad.jsx`, `develop:backend/lib/actividadConsultaRouter.js`, `develop:backend/lib/actividadesRouter.js`, `develop:docs/ACTIVIDADES.md`.

**RF-50 — Gestión y publicación de actividades y ediciones** · *Implementado en `develop`.*
- **Actor/condición:** roles 3, 7 y 4 publican directamente; gestores asignados editan y envían a revisión.
- **Comportamiento:** el sistema administra información general, ediciones, responsables principales y adicionales, borradores, propuestas, revisión y publicación con transacción y registro de auditoría.
- **Resultado observable:** la versión pública anterior permanece visible mientras se guarda un borrador; la publicación aplica la propuesta y notifica el cambio; un gestor sin permiso no publica directamente.
- **Evidencia:** `develop:src/pages/GestionActividades.jsx`, `develop:src/components/actividades/WizardEdicionActividad.jsx`, `develop:backend/lib/actividadesRouter.js`, `develop:backend/lib/actividadesDominio.js`, `develop:backend/tests/actividadesAprobacion.test.mjs`.

**RF-51 — Inscripción del alumno en actividades** · *Implementado en `develop`.*
- **Actor/condición:** alumno autenticado, con edición publicada y periodo de inscripción abierto.
- **Comportamiento:** el sistema valida el formulario dinámico de la edición, calcula totales de artículos o camisa cuando aplica y guarda la inscripción con estado confirmado o pendiente según la configuración.
- **Resultado observable:** el registro aparece en «Mis actividades»; una edición cerrada o un formulario inválido rechaza el envío.
- **Evidencia:** `develop:src/components/actividades/RegistroActividad.jsx`, `develop:backend/lib/actividadesRouter.js`, `develop:backend/schema.sql` (`actividades_registros`), `develop:backend/tests/actividades.integration.test.mjs`.

**RF-52 — Asistencia a actividades e invitados** · *Implementado en `develop`.*
- **Actor/condición:** gestor autorizado o invitado con credencial privada de su registro.
- **Comportamiento:** el sistema genera acceso por folio y código, permite consultar y editar el registro del invitado, registrar asistencia y corregirla con motivo.
- **Resultado observable:** la asistencia queda asociada a la edición; la credencial del invitado no autoriza otros módulos; reintentos no duplican la marca.
- **Evidencia:** `develop:src/pages/PaginaAsistenciaActividad.jsx`, `develop:src/services/misiones.service.js`, `develop:backend/lib/misionesRouter.js`, `develop:backend/lib/trineoInvitados.js`, `develop:backend/tests/asistenciaTemplate.test.mjs`, `develop:backend/tests/misiones.integration.test.mjs`.

**RF-53 — Misiones: formulario ampliado y documentos** · *Implementado en `develop`.*
- **Actor/condición:** gestor de la edición o participante/invitado de Misiones.
- **Comportamiento:** el sistema configura campos ampliados, catálogo de artículos con precios, PDF privado del código de conducta y registro de invitados con enlace propio.
- **Resultado observable:** el participante firma y sube un PDF de hasta 10 MB; el servidor valida tipo, cabecera y cierre; el archivo se descarga solo por API y no tiene URL pública.
- **Evidencia:** `develop:src/components/actividades/RegistroMisiones.jsx`, `develop:src/pages/PaginaRegistroInvitadoMisiones.jsx`, `develop:backend/lib/misionesArchivos.js`, `develop:backend/lib/misionesRouter.js`, `develop:backend/schema.sql` (`misiones_documentos`), `develop:backend/tests/misionesArchivos.test.mjs`.

**RF-54 — Trineo: cartas, camisa y aportaciones** · *Implementado en `develop`.*
- **Actor/condición:** gestor del Trineo o alumno/invitado inscrito.
- **Comportamiento:** el sistema administra cartas de regalo, reserva atómica por inscripción, camisa opcional con precio vigente y aportaciones independientes; permite confirmar recepción de regalos y aportaciones.
- **Resultado observable:** una carta no puede tener dos reservas vigentes; cambiar o cancelar libera la carta pendiente; el pedido conserva talla y precio; el pago no se procesa en el sistema.
- **Evidencia:** `develop:src/components/actividades/GestionCartasTrineo.jsx`, `develop:src/pages/PaginaRegistroInvitadoTrineo.jsx`, `develop:backend/lib/trineoCartas.js`, `develop:backend/lib/trineoInvitados.js`, `develop:backend/lib/misionesRouter.js`, `develop:backend/tests/trineo.integration.test.mjs`.

**RF-55 — Perfil y preferencias del alumno** · *Implementado en `develop`.*
- **Actor/condición:** alumno autenticado.
- **Comportamiento:** el sistema guarda intereses, motivaciones, categorías y preferencias de correo, permite omitir capturas y consulta el historial de correo.
- **Resultado observable:** el perfil refleja las preferencias vigentes y las decisiones de correo quedan trazadas; un rol sin autorización recibe 403.
- **Evidencia:** `develop:src/pages/PaginaPerfilPreferencias.jsx`, `develop:src/services/preferencias.service.js`, `develop:backend/routes/preferencias.js`, `develop:backend/tests/preferencias.integration.test.js`, `develop:src/utils/preferenciasPerfil.test.js`.

**RF-56 — Expediente estudiantil** · *Implementado en `develop`.*
- **Actor/condición:** roles 3, 4 y 7 para búsqueda; alumno para sus propios reconocimientos.
- **Comportamiento:** el sistema consulta un expediente con perfil, inscripciones, postulaciones, asistencia, actividades y reconocimientos, con cabeceras de no caché y límite de lecturas pesadas.
- **Resultado observable:** la búsqueda devuelve solo datos autorizados; el alumno puede cambiar la visibilidad de sus reconocimientos.
- **Evidencia:** `develop:src/pages/PaginaPerfilPreferencias.jsx`, `develop:backend/routes/expediente.js`, `develop:backend/lib/cacheExpediente.js`, `develop:backend/tests/expediente.test.mjs`, `develop:backend/tests/expedienteCache.test.mjs`.

**RF-57 — Insignias** · *Implementado en `develop`.*
- **Actor/condición:** roles 3 y 7 administran el catálogo y otorgan; el alumno consulta sus reconocimientos.
- **Comportamiento:** el sistema crea, edita y retira insignias y permite otorgarlas manualmente o por edición de actividad.
- **Resultado observable:** la insignia otorgada aparece en el expediente del alumno; retirarla elimina el reconocimiento sin borrar el historial de la actividad.
- **Evidencia:** `develop:src/components/admin/secciones/SeccionInsignias.jsx`, `develop:backend/routes/insignias.js`, `develop:backend/routes/expediente.js`, `develop:backend/schema.sql` (`insignias`, `expediente_reconocimientos`).

**RF-58 — Reportes e incidencias** · *Implementado en `develop`.*
- **Actor/condición:** cualquier usuario autenticado reporta; rol 3 consulta y actualiza.
- **Comportamiento:** el sistema registra un reporte y permite cambiar su estado desde el panel administrativo.
- **Resultado observable:** el reporte queda almacenado con fecha y estado; un rol distinto de administrador no puede listarlo ni modificarlo.
- **Evidencia:** `develop:src/pages/PaginaReportarProblemas.jsx`, `develop:backend/routes/reportes.js`, `develop:backend/schema.sql` (`reportes`).

**RF-59 — Exportación ejecutiva** · *Implementado en `develop`.*
- **Actor/condición:** roles 3, 4 y 7.
- **Comportamiento:** el sistema exporta la vista ejecutiva en CSV o XLSX con filtros de club, periodo, carrera y estado.
- **Resultado observable:** el archivo respeta los filtros; un formato distinto de `csv` o `xlsx` devuelve 400. La exportación ejecutiva **no genera PDF**; los PDF existen en Misiones (RF-53).
- **Evidencia:** `develop:src/services/exportaciones.service.js`, `develop:backend/routes/estadisticas.js`, `develop:backend/lib/reporteEjecutivoExcel.js`, `develop:backend/tests/exportacionesEstadisticas.test.mjs`, `develop:backend/tests/reporteEjecutivoExcel.test.mjs`.

**RF-60 — Eventos del club** · *Implementado en `develop`.*
- **Actor/condición:** responsable o vicepresidente del club para escribir; público para consultar.
- **Comportamiento:** el sistema crea, edita y elimina eventos del club con título, descripción, fecha, hora y lugar, validando fechas dentro del año actual.
- **Resultado observable:** los eventos aparecen en la vista del club; un líder de otro club recibe 403.
- **Evidencia:** `develop:backend/routes/eventosClub.js`, `develop:src/constants/navegacion.js` (`eventos`), `develop:backend/schema.sql` (`eventos_clubes`).

**RF-61 — Preguntas dinámicas del club** · *Implementado en `develop`.*
- **Actor/condición:** usuario autenticado con autorización sobre el club.
- **Comportamiento:** el sistema administra preguntas y plantillas asociadas al formulario de inscripción del club.
- **Resultado observable:** las preguntas configuradas se incorporan al formulario; las operaciones se rechazan sin relación con el club.
- **Evidencia:** `develop:backend/routes/clubFormulario.js`, `develop:backend/schema.sql` (`club_formulario_preguntas`, `formulario_respuestas_extra`).

**RF-62 — Autosinscripción directa del alumno** · *Implementado en `develop`.*
- **Actor/condición:** alumno autenticado que no sea rol 3 ni 7.
- **Comportamiento:** el sistema crea una inscripción activa siempre que el club esté activo, publicado y con cupo, y no exista otra inscripción activa del alumno.
- **Resultado observable:** la inscripción aparece en la vista «Mi club»; un administrador/coordinador que intente inscribirse recibe 403 y un club no disponible devuelve 404.
- **Evidencia:** `develop:backend/routes/inscripciones.js` (`POST /`), `develop:src/services/inscripcion.service.js`, `develop:backend/schema.sql` (`uq_un_club_activo_por_alumno`).

**RF-63 — Sesión confiable por dispositivo en OTP** · *Implementado en `develop`.*
- **Actor/condición:** usuario que inicia sesión por OTP y marca «Recordar esta cuenta por 30 días».
- **Comportamiento:** el sistema vincula un identificador de dispositivo y un token secreto, renueva la sesión sin nuevo código mientras la credencial sea válida y revoca la confianza al cerrar sesión o al usar una credencial inválida.
- **Resultado observable:** el dispositivo recordado conserva la sesión hasta 30 días; el identificador por sí solo no autoriza, y una renovación sin token válido exige un nuevo código.
- **Evidencia:** `develop:src/components/modals/ModalInicioSesion.jsx`, `develop:src/services/api-core.js`, `develop:backend/routes/otp.js` (`/dispositivo/renovar`, `/dispositivo/revocar`), `develop:backend/lib/dispositivosConfiables.js`, `develop:backend/schema.sql` (`dispositivos_confiables`).

**RF-64 — Consentimiento legal** · *Implementado en `develop`.*
- **Actor/condición:** cualquier usuario autenticado.
- **Comportamiento:** el sistema consulta el estado de aceptación de los términos y registra la aceptación legal del usuario.
- **Resultado observable:** el estado pasa a aceptado y queda disponible para consulta; sin sesión la operación se rechaza. Es una capacidad distinta de RF-55: comparte dominio de perfil, pero tiene ruta, actores y persistencia propios.
- **Evidencia:** `develop:src/pages/PaginaTerminosCondiciones.jsx`, `develop:src/pages/PaginaAvisoPrivacidad.jsx`, `develop:backend/routes/consentimientoLegal.js` (`GET /estado`, `POST /aceptar`), `develop:backend/schema.sql` (`aceptaciones_legales`).

### 3.3 Reglas de negocio y permisos por rol

| ID | Regla | Resultado observable | Evidencia |
| --- | --- | --- | --- |
| RN-01 | Máximo tres postulaciones activas por alumno; se cuenta solo el ciclo vigente y se aplica en código, no como restricción de base. | Cuarta postulación → 400 sin inserción. | `backend/routes/formularios.js` |
| RN-02 | Una sola inscripción activa por alumno. | Índice único parcial impide duplicado. | `backend/schema.sql` |
| RN-03 | Oferta vigente 72 horas; expiración → rechazo con motivo. | `fecha_expiracion = NOW() + INTERVAL '3 days'`. | `backend/routes/formularios.js`, `backend/routes/ofertas.js` |
| RN-04 | Prioridad del estado dinámico: cierre manual, próximo, lleno, fecha límite, sin apertura, abierto. | Estado calculado coherente en catálogo y detalle. | `backend/lib/estadoClub.js` |
| RN-05 | Solo club activo admite nuevas convocatorias. | Club inactivo → 409 con mensaje específico. | `backend/lib/estadoClub.js`, `backend/routes/convocatoriasInscripcion.js` |
| RN-06 | El listado público no expone datos del responsable ni clubes inactivos. | Consulta pública filtrada en servidor. | `backend/routes/clubes.js`, `backend/tests/clubesPublico.test.mjs` |
| RN-07 | Líderes (2/5) solo operan sobre su club; el vicepresidente queda fuera de asistencia V1. | 403 para club ajeno o rol no autorizado. | `backend/middleware/auth.js` |
| RN-08 | Notificaciones: alumno no emite; líderes solo `club` propio; roles 3/4/7 con audiencias amplias y destinatario válido. | Denegaciones sin inserciones; matriz en `backend/lib/notificacionPermisos.js`. | `backend/lib/notificacionPermisos.js`, `backend/tests/notificacionPermisos.test.mjs` |
| RN-09 | Solo rectoría aprueba, rechaza u oculta noticias; el responsable edita sus borradores. | 403 al intentar aprobación con otro rol. | `backend/routes/noticias.js` |
| RN-10 | Cambios de horario requieren propuesta y aprobación; escrituras directas → 409. | Horario oficial inmutable sin aprobación. | `backend/routes/horarios.js` |
| RN-11 | Baja lógica conserva relaciones; la reactivación restaura acceso. | `deleted_at` y consultas filtradas. | `backend/schema.sql`, `backend/middleware/auth.js` |
| RN-12 | La encuesta anónima no conserva identidad; como máximo una pregunta de licenciatura. | Índice parcial único y 400 al duplicar. | `backend/schema.sql`, `backend/routes/encuestas.js` |
| RN-13 | El mural público solo incluye publicaciones publicadas y no retiradas. | Consulta pública filtrada por fecha de retiro en zona `America/Mexico_City`. | `backend/routes/mural.js` |
| RN-14 | Acciones administrativas sensibles requieren contraseña secundaria. | Sin valor correcto, operación rechazada. | `backend/routes/usuarios.js` |
| RN-15 | La sesión se revalida contra base; rol vigente manda sobre claim del token. | Rol retirado deja de operar de inmediato. | `backend/middleware/auth.js`, `backend/tests/authRevalidacion.test.mjs` |
| RN-16 | El chat de un club solo es accesible para responsable, vicepresidente o miembro activo de ese club. | Sin esa relación: 403; club inexistente: 404. | `develop:backend/routes/chatClub.js` |
| RN-17 | Los mensajes tienen máximo 400 caracteres y una cadencia de 4 segundos por autor; un usuario silenciado no puede enviar. | 400 por validación, 429 por cadencia, 403 por silencio. | `develop:backend/routes/chatClub.js` |
| RN-18 | Solo el responsable puede fijar mensajes o silenciar miembros; no puede silenciar al vicepresidente ni a otro responsable. | 403 para otros roles o targets protegidos. | `develop:backend/routes/chatClub.js` |
| RN-19 | Solo los roles 3, 4 y 7 crean, supervisan y publican actividades; los gestores asignados conservan permisos sin cambio de rol global. | Botón y API coinciden; 403 sin permiso de gestión. | `develop:backend/lib/actividadesDominio.js`, `develop:docs/ACTIVIDADES.md` |
| RN-20 | Las rutas públicas de actividades no exponen participantes, encargados, respuestas personales ni fotos sin aprobar. | Respuesta con `Cache-Control: private, no-store` en datos privados. | `develop:docs/ACTIVIDADES.md`, `develop:backend/lib/actividadesRouter.js` |
| RN-21 | Un invitado usa una credencial privada por folio; no es sesión institucional ni habilita otros módulos. | 401/403 sin credencial válida; reenvío limitado. | `develop:backend/lib/misionesRouter.js`, `develop:backend/lib/trineoInvitados.js` |
| RN-22 | En Trineo, cada carta tiene como máximo una reserva vigente y cada inscripción una carta; la camisa y su pago son independientes de las aportaciones. | Reserva atómica con bloqueo; liberación al cambiar o cancelar. | `develop:backend/lib/trineoCartas.js`, `develop:docs/ACTIVIDADES.md` |
| RN-23 | Los PDF de Misiones son recursos privados: se validan tipo, cabecera, cierre y tamaño máximo de 10 MB; no tienen URL pública. | Descarga solo por API y solo para participante o gestor autorizado. | `develop:backend/lib/misionesArchivos.js`, `develop:backend/lib/misionesRouter.js` |
| RN-24 | La exportación ejecutiva acepta solo `csv` y `xlsx`; el PDF no es formato de esa exportación. | `formato=pdf` → 400. | `develop:backend/routes/estadisticas.js`, `develop:backend/tests/exportacionesEstadisticas.test.mjs` |
| RN-25 | La autosinscripción está prohibida a roles 3 y 7 y exige club activo, publicado y con cupo. | 403 para roles 3/7; 404 para club no disponible. | `develop:backend/routes/inscripciones.js` |
| RN-26 | Una sesión confiable requiere identificador de dispositivo y token secreto; el identificador solo no autoriza y la confianza se revoca al cerrar sesión. | Renovación inválida → 401 y petición de nuevo código. | `develop:backend/lib/dispositivosConfiables.js`, `develop:backend/middleware/auth.js` |

**Matriz resumida por rol**

| Rol | Capacidades de escritura | Capacidades de lectura | Observaciones |
| --- | --- | --- | --- |
| 1 Alumno | Postulación, respuesta de oferta, cancelación, interés en eventos, respuesta de encuesta por enlace. | Catálogo, sus postulaciones, su club, bandeja, encuesta pública. | No emite notificaciones. |
| 2 Responsable del club | Solicitudes, convocatorias, bloques, avisos, horarios (vía propuesta), asistencia, vicepresidente. | Su club, miembros, historial, ofertas. | Asistencia V1 exclusiva de rol 2. |
| 3 Admin / 7 Coordinación | Usuarios, clubes, hero, anuncios, encuestas, mural, aprobaciones VIVE, espacios, catálogos. | Panel administrativo e institucional según ruta. | RF-13 de Rectoría comparte varias lecturas. |
| 4 Rectoría | Aprobación de noticias, fechas académicas, mural; emisión de notificaciones por API. | Panel institucional, padrón, asistencia, encuestas, historial. | Emisión por API pendiente de decisión. |
| 5 Vicepresidente | Operación de club según permisos de líder, salvo asistencia V1 y acciones exclusivas. | Club asignado. | No designa vicepresidente. |
| 6 Responsable del mural | Mural y borradores de noticias. | Su panel mural y contenido público. | No aprueba. |

### 3.4 Datos relevantes y estados de flujo

| Entidad | Estados / valores observados | Transición o restricción | Evidencia |
| --- | --- | --- | --- |
| Postulación (`formularios.status`) | En revisión → Preseleccionado → Convocado → Oferta enviada → Miembro oficial; Rechazado desde evaluación o expiración. | `es_final` en `cat_estatus_postulacion`; expiración on-read y on-response. | `backend/schema.sql`, `backend/routes/formularios.js` |
| Inscripción | Activo, Baja. | Una activa por usuario; baja conserva `fecha_baja`. | `backend/schema.sql` |
| Club | Activo, Próximamente, Inactivo; estado calculado abierto/proximo/lleno/cerrado. | Inactivo oculto del catálogo público; cierre manual prioritario. | `backend/schema.sql`, `backend/lib/estadoClub.js` |
| Convocatoria VIVE | borrador, pendiente, aprobado, rechazado, vencido. | Aprobación pública; vencimiento exige nuevas fechas. | `backend/routes/convocatoriasInscripcion.js`, `README.md` |
| Propuesta de horario | borrador, pendiente, aprobado, rechazado. | Aprobación con bloqueo y validación de conflictos; historial en tabla propia. | `backend/routes/horarios.js`, `backend/schema.sql` |
| Noticia | borrador, pending, published, rejected. | Solo rol 4 aprueba/rechaza/oculta. | `backend/routes/noticias.js`, `src/constants/noticias.js` |
| Encuesta | borrador, publicada, cerrada. | Pública solo dentro de vigencia; borrado con respuestas → 409. | `backend/schema.sql`, `backend/routes/encuestas.js` |
| Notificación | Audiencias global, presidentes, alumnos, club; lectura/eliminación por usuario. | Matriz de emisión por rol. | `backend/schema.sql`, `backend/lib/notificacionPermisos.js` |
| Chat por club | Mensaje vigente o eliminado; fijado/no fijado; miembro conectado o escribiendo; silencio temporal o permanente; lectura por usuario. | Baja lógica del mensaje conserva la fila; `antes` desplaza el historial; el silencio vence según duración. | `develop:backend/schema.sql` (`club_chat_*`), `develop:backend/routes/chatClub.js` |
| Actividad y edición | Borrador, pendiente de revisión, aprobada, publicada, archivada; inscripción abierta o cerrada. | Un borrador no sustituye la versión pública; la aprobación/publicación se registra en historial. | `develop:backend/lib/actividadesDominio.js`, `develop:backend/schema.sql` |
| Registro de actividad | Confirmado, pendiente, cancelado; asistencia presente/ausente/justificada. | Cambios de estado y asistencia con motivo; credencial de invitado por folio. | `develop:backend/schema.sql`, `develop:backend/lib/actividadesRouter.js` |
| Trineo | Carta disponible, reservada pendiente o recibida; pedido de camisa con talla/precio; aportación comprometida o recibida. | Reserva única por carta e inscripción; cancelación libera solo lo pendiente. | `develop:backend/lib/trineoCartas.js`, `develop:backend/schema.sql` |
| Misiones | Formato clásico o MEGAMISIONES; PDF original y PDF firmado; invitado con folio y credencial. | Archivos privados y validados; reenvío de enlace limitado. | `develop:backend/lib/misionesRouter.js`, `develop:backend/schema.sql` |
| Perfil y preferencias | Preferencias vigentes u omitidas; historial de correo. | El alumno omite o actualiza preferencias; un rol no alumno recibe 403. | `develop:backend/routes/preferencias.js` |
| Consentimiento legal | Aceptación registrada o pendiente. | El usuario autenticado consulta su estado y registra la aceptación en `aceptaciones_legales`. | `develop:backend/routes/consentimientoLegal.js`, `develop:backend/schema.sql` |
| Expediente e insignia | Reconocimiento visible u oculto; insignia otorgada manualmente o por edición. | Cambio de visibilidad del alumno; otorgamiento/retiro por roles 3/7. | `develop:backend/routes/expediente.js`, `develop:backend/routes/insignias.js` |
| Reporte e incidencia | Abierto, en atención, resuelto. | Registro público autenticado; actualización solo administrador. | `develop:backend/routes/reportes.js` |
| Evento del club | Programado dentro del año actual; editado o eliminado por líder del club. | Validación de fechas y pertenencia al club. | `develop:backend/routes/eventosClub.js` |
| Dispositivo confiable | Vigente 30 días; renovado, revocado o con gracia de token anterior de 60 segundos. | El token se guarda como hash; el identificador no basta para renovar. | `develop:backend/lib/dispositivosConfiables.js`, `develop:backend/schema.sql` |
| Mural | publicada, destacada, fecha_retiro; borradores visibles solo en administración. | Retiro inclusivo en fecha; QR normalizado a `/calendario?vista=mural`. | `backend/routes/mural.js` |
| Asistencia | periodos, sesiones, registros por alumno. | Inicio/finalización/cancelación con permisos de responsable. | `backend/schema.sql`, `backend/routes/asistencia.js` |

### 3.5 Requisitos no funcionales

Los identificadores RNF-01 a RNF-06 se conservan del SRS original. En la última columna se distingue entre **requisito definido**, **propuesta histórica** y **resultado medido**. RNF-02 **no se declara verificable ni cumplido**: su objetivo numérico sigue pendiente de acuerdo.

| ID | Categoría | Requisito | Cómo medirlo | Clasificación y evidencia |
| --- | --- | --- | --- | --- |
| RNF-01 | Seguridad | Toda ruta protegida debe rechazar peticiones sin token válido, con cuenta desactivada o con rol insuficiente; los secretos no deben aparecer en el repositorio. | Pruebas con tokens ficticios; inspección de archivos y configuración de detección de secretos. | **Requisito definido**, con resultado medido en esta sesión para la revalidación (`backend/tests/authRevalidacion.test.mjs`, 11/11). Resto de evidencia: `backend/tests/notificacionPermisos.test.mjs`, `AUDITORIA-SEGURIDAD.md`. Rotación operativa pendiente. |
| RNF-02 | Rendimiento | **Pendiente de acuerdo:** definir un objetivo numérico de respuesta para vistas principales y operaciones comunes en el entorno de aceptación. Mientras no se acuerde, este requisito no es verificable ni se declara cumplido. | Una vez acordado el objetivo, medir con navegador y API en entorno de aceptación. | **Propuesta histórica:** 3 s para vistas y 1 s para operaciones REST en [F1], no aprobada ni medida. Sin resultado medido en este borrador. |
| RNF-03 | Usabilidad y accesibilidad | La interfaz debe ofrecer navegación adaptable a móvil y escritorio, etiquetas en formularios, validaciones, estados de carga/error/vacío y foco visible en controles interactivos. | Recorrido por breakpoints, revisión de componentes `ui/` y lista básica WCAG. | **Requisito definido** en estructura; evidencia parcial en `src/components/ui/` y `DESIGN.md`. No hay auditoría de accesibilidad ejecutada, por lo que no se declara cumplido. |
| RNF-04 | Integridad | Operaciones que afectan cupo, ofertas, liderazgo, aprobaciones y asistencia deben conservar consistencia ante error parcial, con rollback o restricciones que impidan estados inválidos. | Transacciones con rollback, restricciones únicas y pruebas con fallos simulados. | **Requisito definido** con resultado medido en esta sesión para autorización de responsables (`backend/tests/responsablesAutorizacion.test.mjs`, 14/14). `backend/tests/pbi12-13.integration.test.js` existe pero no se ejecutó aquí. |
| RNF-05 | Mantenibilidad | El código debe separar rutas, servicios, hooks y componentes, y pasar lint y build antes de cada entrega. | `npm run lint` y `npm run build`. | **Resultado medido:** lint ejecutado con salida 0. Build no ejecutado en esta sesión; [F4] reporta builds previos exitosos con advertencia de chunk >500 kB. |
| RNF-06 | Disponibilidad y portabilidad | La SPA debe desplegarse en un host estático y la API en Node/PostgreSQL mediante variables de entorno, con un health check consultable. | `GET /api/health`, revisión de `vercel.json` y manifiestos. | **Requisito definido** y configuración declarada; destino desplegado pendiente de confirmación ([F2]). Sin medición de disponibilidad. |
| RNF-07 | Privacidad | La encuesta pública no debe conservar nombre ni matrícula; el listado público no debe exponer datos del responsable; los mensajes OTP no deben revelar existencia de cuenta. | Inspección de esquema, consultas y pruebas de mensajería. | **Requisito definido** con evidencia de código en `backend/schema.sql` y `backend/routes/clubes.js`; `src/utils/otpAcceso.test.js` se ejecutó en esta sesión dentro de `npm test` (17/17). |
| RNF-08 | Seguridad operativa | Los límites de peticiones deben estar activos en todo entorno y ser configurables; las respuestas 429 deben incluir indicación de reintento. | Pruebas con umbrales reducidos y verificación de encabezados. | **Requisito definido** con valores de código: global 1200/min/IP; login local 20/15 min por IP y 5/15 min por cuenta; formularios 5/h/usuario; subida 30/min/usuario; notificaciones 30/min/usuario; encuestas 300/min/IP; resultados 60/min/usuario. Umbrales provisionales, no medidos en producción; `backend/tests/rateLimit.test.mjs` no se ejecutó aquí. |
| RNF-09 | Transporte y configuración | La conexión remota a base debe usar TLS con verificación completa y rechazar parámetros TLS incompatibles en la URL. | Pruebas de configuración y handshake local. | **Requisito definido** en código; `backend/tests/dbTlsConfig.test.mjs` y `backend/tests/dbTlsHandshake.test.mjs` existen pero no se ejecutaron en esta sesión. Verificación en Render pendiente. |
| RNF-10 | Observabilidad | Los errores no controlados deben registrarse en servidor y devolver mensaje genérico; la ruta global 404 no debe revelar método/ruta al cliente. | Pruebas de manejador de errores y 404. | **Requisito definido** en código (`backend/lib/errorHandler.js`, `backend/index.js`); `backend/tests/errorHandler.test.mjs` existe pero no se ejecutó en esta sesión. |

### 3.6 Restricciones técnicas documentadas como requisitos

- **RT-01.** Las migraciones no se ejecutan automáticamente al arrancar; toda migración sobre una base compartida debe aplicarse manualmente con respaldo previo ([C2], [F2]).
- **RT-02.** `otp_codigos` se crea únicamente mediante `backend/migrations/migrate-otp-codigos.sql`; si faltan credenciales de correo, el sistema falla cerrado ([F2]).
- **RT-03.** No se ejecuta `backend/seed.sql` en producción ni en bases compartidas: contiene cuentas de demostración ([F2], [F4]).
- **RT-04.** La zona horaria `America/Mexico_City` rige vencimientos de propuestas, mural y vigencias de horarios ([C2], [F2]).
- **RT-05.** El rol 2 conserva el identificador técnico `responsable_club`; las etiquetas visibles se calculan por categoría ([F7], `src/utils/club.js`).
- **RT-06.** Las escrituras directas de horario quedan desactivadas; el cambio pasa por propuesta y aprobación ([C2]).
- **RT-07.** No se introducen `campus_id`, tabla `campus` ni modelos multicampus en esta iniciativa ([F6]).

## 4. Historias de usuario y criterios de aceptación

**Convención.** Cada historia indica la capacidad que describe y su estado de evidencia. «Implementado» significa que el comportamiento se observa en código y, cuando se indica, en pruebas automatizadas; **no** significa que se haya ejecutado una prueba de aceptación en el entorno desplegado. Los identificadores US-01 a US-21 se conservan solo para la capacidad común del SRS original: US-16 se limita a designar vicepresidente y US-17 a consultar horarios y ubicación. La asignación administrativa de responsables se documenta como US-40 y la propuesta/aprobación de horarios como US-28. Los textos se reformulan sin la frase genérica anterior.

### 4.1 Acceso y catálogo

**US-01 — Ingreso y panel según rol** · RF-01 · *Implementado; revalidación probada con dobles.*
> Como alumno o miembro del equipo institucional, quiero iniciar sesión y llegar directamente a mi panel, para usar las funciones que corresponden a mi responsabilidad sin buscarlas.

- **Dado** un usuario activo con rol asignado, **cuando** inicia sesión con credenciales válidas, **entonces** se crea la sesión y se abre el panel de su rol.
- **Dado** un usuario desactivado, **cuando** intenta iniciar sesión, **entonces** se deniega el acceso sin emitir token.
- **Dado** un token válido cuyo rol fue cambiado en base, **cuando** llama a una ruta del rol anterior, **entonces** obtiene 403.

**US-02 — Explorar clubes sin sesión** · RF-02 · *Implementado.*
> Como visitante, quiero ver y filtrar los clubes disponibles, para decidir cuáles me interesan antes de iniciar sesión.

- **Dado** un visitante sin sesión, **cuando** abre `/`, **entonces** ve el catálogo y puede filtrar por categoría y estado.
- **Dado** un club inactivo, **cuando** se consulta el listado público, **entonces** no aparece ni se exponen datos del responsable.
- **Dado** un club con horario y ubicación, **cuando** abre su detalle, **entonces** ve descripción, cupo, estado, horarios y el enlace de ubicación registrado.

**US-03 — Postularse a un club** · RF-03, RF-20 · *Implementado.*
> Como alumno, quiero enviar mi solicitud de ingreso desde el detalle del club, para que el responsable pueda evaluarme.

- **Dado** un alumno autenticado sin club activo, **cuando** envía el formulario completo, **entonces** la solicitud queda «En revisión».
- **Dado** un alumno con tres postulaciones activas, **cuando** intenta una cuarta, **entonces** recibe un error y no se crea la solicitud.
- **Dado** un club cerrado o lleno, **cuando** intenta postularse, **entonces** la operación se bloquea conforme al estado calculado.

**US-22 — Acceder con correo institucional y código OTP** · RF-22, RF-23 · *Implementado en código; despliegue pendiente.*
> Como alumno con cuenta institucional, quiero recibir un código por correo, para ingresar sin depender de una contraseña local.

- **Dado** OTP habilitado y correo permitido, **cuando** solicito un código, **entonces** recibo un código de seis dígitos vigente.
- **Dado** un código expirado, **cuando** lo envío, **entonces** veo un mensaje genérico que no revela si la cuenta existe.
- **Dado** un primer acceso sin nombre completo, **cuando** completo el registro, **entonces** el sistema valida y conserva el nombre normalizado.

**US-23 — Revocar permisos de forma efectiva** · RF-24 · *Implementado con pruebas unitarias; sin prueba en entorno desplegado.*
> Como administrador, quiero que un cambio de rol o una baja surta efecto de inmediato, para evitar que permisos antiguos sigan vigentes.

- **Dado** un token emitido con rol de administrador, **cuando** el rol en base pasa a alumno, **entonces** el token deja de autorizar rutas administrativas.
- **Dado** una cuenta dada de baja, **cuando** reutiliza su token, **entonces** obtiene 401.
- **Dado** un fallo de base durante la revalidación, **cuando** llega la petición, **entonces** se responde 500 sin aceptar los datos del token.

**US-24 — Elegir licenciatura desde un catálogo** · RF-25 · *Implementado.*
> Como alumno, quiero seleccionar mi programa de una lista oficial, para que mis datos y las encuestas usen el mismo catálogo.

- **Dado** el catálogo de licenciaturas, **cuando** lleno el formulario de postulación, **entonces** selecciono un programa por su identificador.
- **Dado** una licenciatura dada de alta, **cuando** se consulta el catálogo público, **entonces** aparece en la lista disponible.

### 4.2 Selección, convocatorias, ofertas e inscripción

**US-04 — Revisar y avanzar solicitudes** · RF-04 · *Implementado.*
> Como responsable del club, quiero revisar y avanzar las solicitudes de mi club, para formar el grupo de evaluación.

- **Dado** un responsable autenticado, **cuando** consulta las solicitudes, **entonces** ve solo las de su club.
- **Dado** una solicitud en revisión, **cuando** la preselecciona, **entonces** el cambio queda registrado en su historial.
- **Dado** un responsable de otro club, **cuando** intenta consultar o mover la solicitud, **entonces** recibe 403.

**US-05 — Programar convocatorias** · RF-05 · *Implementado; integración con base no ejecutada aquí.*
> Como responsable del club, quiero programar bloques con fecha, hora y lugar, para que los alumnos preseleccionados sepan cuándo serán evaluados.

- **Dado** un club activo con preseleccionados, **cuando** genero y envío la convocatoria, **entonces** los alumnos reciben la información.
- **Dado** una fecha programada, **cuando** se muestra al alumno, **entonces** conserva el día y la hora esperados sin desplazamiento de zona.

**US-25 — Enviar propuesta de convocatoria a revisión** · RF-26, RF-27 · *Implementado; pendiente de prueba de extremo a extremo.*
> Como responsable del club, quiero enviar mi propuesta de convocatoria a Coordinación VIVE, para que se publique solo después de revisarse.

- **Dado** una propuesta en borrador, **cuando** la envío a revisión, **entonces** pasa a pendiente sin convocar alumnos.
- **Dado** una propuesta con fecha de cierre ya pasada, **cuando** Coordinación intenta aprobarla, **entonces** aparece como vencida y debe corregirse.
- **Dado** una propuesta rechazada, **cuando** se corrige, **entonces** requiere una nueva revisión antes de publicarse.

**US-06 — Enviar ofertas de ingreso** · RF-06 · *Implementado.*
> Como responsable del club, quiero ofrecer cupos a los alumnos seleccionados, para completar la integración del club.

- **Dado** un alumno seleccionado, **cuando** se le envía oferta, **entonces** queda registrada con vigencia de 72 horas.
- **Dado** un alumno no seleccionado, **cuando** se cierra la selección, **entonces** su estado pasa a rechazado.

**US-07 — Aceptar o rechazar una oferta** · RF-07 · *Implementado.*
> Como alumno, quiero responder la oferta que recibí, para saber si pertenezco al club.

- **Dado** un alumno con oferta vigente, **cuando** la acepta, **entonces** se crea su inscripción activa y su estado pasa a «Miembro oficial».
- **Dado** una oferta vencida, **cuando** el alumno intenta responder, **entonces** se marca como rechazada por expiración y no se crea inscripción.
- **Dado** un alumno que rechaza la oferta, **cuando** consulta sus postulaciones, **entonces** ve el motivo conservado.

### 4.3 Operación del club y asistencia

**US-08 — Publicar avisos del club** · RF-08 · *Implementado.*
> Como responsable del club, quiero publicar avisos para mis integrantes, para mantenerlos informados de las actividades.

- **Dado** un líder del club, **cuando** crea un aviso válido, **entonces** aparece en la vista de los miembros de ese club.
- **Dado** un alumno sin autoridad, **cuando** intenta crear o eliminar un aviso, **entonces** la API rechaza la operación.

**US-09 — Recibir notificaciones pertinentes** · RF-09 · *Implementado; regla de Rectoría pendiente.*
> Como integrante de la comunidad, quiero recibir solo las notificaciones que me corresponden, para no saturar mi bandeja con mensajes ajenos.

- **Dado** un alumno autenticado, **cuando** consulta su bandeja, **entonces** ve notificaciones globales, de alumnos o dirigidas a él, según aplique.
- **Dado** un alumno que intenta enviar una notificación global, **cuando** llama a la API, **entonces** recibe 403 sin inserción.
- **Dado** un responsable que intenta notificar a otro club, **cuando** llama a la API, **entonces** recibe 403.

**US-16 — Designar vicepresidente del club** · RF-16 · *Implementado en API; parcial en interfaz.*
> Como responsable del club, quiero designar a un integrante activo como vicepresidente, para contar con apoyo en la operación del mismo club.

- **Dado** un responsable del club, **cuando** designa vicepresidente a un integrante activo, **entonces** el usuario queda vinculado como líder de apoyo del club.
- **Dado** un responsable de otro club, **cuando** intenta designar vicepresidente, **entonces** recibe 403.
- **Dado** un usuario que no es integrante activo, **cuando** se intenta designar, **entonces** la operación se rechaza.

**US-21 — Consultar integrantes e historial** · RF-21 · *Implementado.*
> Como responsable del club, quiero distinguir entre miembros vigentes y movimientos pasados, para llevar el control de la membresía.

- **Dado** un líder del club, **cuando** abre miembros e historial, **entonces** ve ambas listas separadas del mismo club.
- **Dado** un líder ajeno, **cuando** intenta consultar el historial, **entonces** recibe 403.

**US-26 — Tomar asistencia en sesiones** · RF-28 · *Implementado.*
> Como responsable del club, quiero registrar la asistencia en cada sesión, para tener un seguimiento verificable de la participación.

- **Dado** un responsable del club, **cuando** inicia una sesión y registra asistencia, **entonces** los registros quedan asociados a la sesión.
- **Dado** un vicepresidente, **cuando** intenta operar asistencia en V1, **entonces** recibe 403.
- **Dado** una sesión finalizada, **cuando** se consulta su lista, **entonces** se muestra para impresión con los datos escapados.

**US-27 — Consultar asistencia desde administración o Rectoría** · RF-29 · *Implementado para roles 3 y 4; rol 7 pendiente de decisión.*
> Como integrante de administración o de Rectoría, quiero consultar la asistencia de cualquier club, para apoyar la supervisión institucional.

- **Dado** un usuario con rol 3 o 4, **cuando** consulta la API de asistencia de un club, **entonces** obtiene su historial y estadísticas en modo lectura.
- **Dado** un usuario de Rectoría, **cuando** abre su panel, **entonces** encuentra la sección de listas de asistencia.
- **Dado** un alumno, **cuando** intenta acceder a esa consulta, **entonces** recibe 403. El rol 7 también queda fuera por el guard vigente; su conveniencia está pendiente de decisión (§6, BR-04).

**US-17 — Ver horarios y ubicación del club** · RF-17 · *Parcial: mapa interactivo no cableado.*
> Como alumno o visitante, quiero ver el horario semanal y la ubicación del club, para saber dónde y cuándo se reúne.

- **Dado** un club con horarios oficiales vigentes, **cuando** consulto su detalle, **entonces** veo días, horas, lugar y, si existe, el enlace de ubicación.
- **Dado** un horario con vigencia futura, **cuando** consulto el horario público, **entonces** no se muestra hasta su inicio de vigencia.
- **Dado** un club sin URL de ubicación registrada, **cuando** consulto su detalle, **entonces** no se muestra un enlace de mapa.

**US-28 — Proponer y aprobar horarios** · RF-30, RF-31 · *Implementado; integración con base no ejecutada aquí.*
> Como responsable del club y como coordinación, quiero un flujo de propuesta y aprobación de horarios, para que el horario oficial no cambie sin revisión.

- **Dado** un borrador de horario, **cuando** se envía a revisión, **entonces** pasa a pendiente sin modificar el horario oficial.
- **Dado** una propuesta con cruce de espacios, **cuando** se envía o aprueba, **entonces** se rechaza con 409 y detalle de conflicto.
- **Dado** una propuesta aprobada con vigencia futura, **cuando** llega esa fecha, **entonces** el horario anterior se conserva hasta entonces y el nuevo pasa a ser oficial.
- **Dado** una URL de mapa con esquema distinto de http o https, **cuando** se guarda la propuesta, **entonces** la API responde 400 y no persiste la referencia.

**US-41 — Conversar en el chat del club** · RF-44, RF-45, RF-48 · *Implementado en `develop` (línea base).*
> Como integrante activo de un club, quiero entrar al chat y enviar mensajes, para comunicarme con las personas de mi club sin salir del sistema.

- **Dado** un alumno con inscripción activa, un responsable o un vicepresidente, **cuando** abre «Chat del Club», **entonces** ve los mensajes y los miembros de ese club.
- **Dado** un usuario sin esa relación con el club, **cuando** intenta abrir o consultar el chat, **entonces** recibe 403 y no ve la conversación.
- **Dado** un texto de 1 a 400 caracteres, **cuando** lo envío, **entonces** se guarda con mi nombre y fecha y aparece para los participantes.
- **Dado** un mensaje vacío, mayor a 400 caracteres o con menciones de personas ajenas al club, **cuando** intento enviarlo, **entonces** recibo 400 y no se guarda.
- **Dado** un mensaje enviado hace menos de 4 segundos, **cuando** reintento, **entonces** recibo 429 con el tiempo de espera.
- **Dado** un historial de más de 60 mensajes, **cuando** solicito anteriores, **entonces** veo la página previa sin duplicados.
- **Dado** un mensaje de otra persona, **cuando** marco la conversación como leída, **entonces** el contador de no leídos se pone en 0.

**US-42 — Moderar el chat del club** · RF-46, RF-47 · *Implementado en `develop` (línea base).*
> Como responsable del club, quiero editar o retirar mensajes y controlar la participación, para mantener una conversación útil y segura.

- **Dado** un mensaje propio, **cuando** lo edito, **entonces** se actualiza y muestra «(editado)»; un mensaje ajeno no puede editarse.
- **Dado** un mensaje propio o ajeno del club, **cuando** lo elimino siendo responsable, **entonces** se muestra «Mensaje eliminado» y se limpian sus menciones y fijados.
- **Dado** un mensaje vigente, **cuando** lo fijo o desfijo, **entonces** aparece o desaparece de la sección de fijados; otro rol recibe 403.
- **Dado** un miembro activo, **cuando** lo silencio por 1 hora, 24 horas, 7 días o sin límite, **entonces** no puede enviar mensajes hasta que venza el plazo.
- **Dado** el responsable, el vicepresidente o mi mismo, **cuando** intento silenciar, **entonces** la operación se rechaza.

### 4.4 Administración y consulta institucional

**US-10 — Administrar usuarios** · RF-10 · *Implementado.*
> Como administrador, quiero gestionar cuentas y estados, para mantener el padrón de acceso del sistema.

- **Dado** un usuario activo, **cuando** se da de baja, **entonces** `deleted_at` se fija y sus relaciones se conservan.
- **Dado** un usuario dado de baja, **cuando** se reactiva, **entonces** recupera acceso con su rol vigente.
- **Dado** un administrador sin contraseña secundaria, **cuando** intenta una acción protegida, **entonces** la operación se rechaza.

**US-40 — Asignar responsable a un club** · RF-43 · *Implementado; prueba ejecutada en esta sesión.*
> Como administrador o coordinación, quiero asignar a una persona como responsable de un club, para que la gestión del club tenga un titular reconocido.

- **Dado** un usuario elegible, **cuando** administración o coordinación lo asigna, **entonces** su rol pasa a `responsable_club` (2) y queda asociado al club.
- **Dado** un club con responsable, **cuando** se intenta asignar un segundo, **entonces** la operación se revierte.
- **Dado** un responsable ya asignado a otro club, **cuando** se intenta reasignarlo, **entonces** la operación se revierte.

**US-11 — Asignar directamente a un alumno** · RF-11 · *Implementado.*
> Como administrador o coordinación, quiero asignar un alumno a un club sin postulación, para corregir casos operativos autorizados.

- **Dado** un alumno elegible y un club con cupo, **cuando** se asigna, **entonces** se crea su inscripción activa.
- **Dado** un alumno ya inscrito, **cuando** se intenta asignar de nuevo, **entonces** la restricción de unicidad lo impide.

**US-12 — Administrar clubes** · RF-12 · *Implementado.*
> Como administrador o coordinación, quiero crear y mantener clubes, para que la oferta pública sea correcta.

- **Dado** un club con campos obligatorios completos, **cuando** se crea, **entonces** queda disponible según su estatus.
- **Dado** un club inactivo, **cuando** se consulta el catálogo público, **entonces** no aparece y no admite postulaciones.

**US-18 — Administrar el carrusel principal** · RF-18 · *Implementado.*
> Como administrador o coordinación, quiero gestionar las diapositivas del hero, para mostrar información actual en la página pública.

- **Dado** una diapositiva creada, **cuando** se activa, **entonces** aparece en el carrusel público.
- **Dado** el límite de diapositivas activas, **cuando** se intenta superarlo, **entonces** la operación se rechaza.
- **Dado** la última diapositiva activa, **cuando** se intenta eliminar, **entonces** el sistema la protege.

**US-19 — Subir imágenes** · RF-19 · *Implementado.*
> Como editor autorizado, quiero subir imágenes y usar su URL, para ilustrar clubes, noticias y diapositivas.

- **Dado** un archivo válido, **cuando** se sube, **entonces** se devuelve una URL persistente.
- **Dado** un formato no permitido, **cuando** se intenta subir, **entonces** se responde 400 sin guardar referencia rota.

**US-20 — Conocer el estado del club** · RF-20 · *Implementado.*
> Como alumno, quiero saber si un club está abierto, próximo, lleno o cerrado, para no perder tiempo postulándome cuando no es posible.

- **Dado** un cierre manual activo, **cuando** se calcula el estado, **entonces** prevalece sobre fechas y cupo.
- **Dado** un cupo de postulaciones alcanzado, **cuando** se consulta el estado, **entonces** muestra «lleno» y bloquea nuevas solicitudes.

**US-13 — Consultar indicadores institucionales** · RF-13 · *Implementado; validación institucional pendiente.*
> Como integrante de Rectoría, quiero consultar indicadores y clubes en un panel, para apoyar decisiones institucionales.

- **Dado** un usuario de Rectoría, **cuando** abre su panel, **entonces** ve totales y ocupación calculados desde datos persistidos.
- **Dado** ese mismo usuario, **cuando** intenta una operación administrativa de escritura, **entonces** no se le permite.

**US-14 — Filtrar y exportar el padrón** · RF-14 · *Implementado.*
> Como integrante de Rectoría, quiero filtrar y exportar el padrón, para preparar reportes institucionales.

- **Dado** un filtro por club, licenciatura, nombre o matrícula, **cuando** aplico la búsqueda, **entonces** la tabla muestra solo los resultados coincidentes.
- **Dado** el padrón filtrado, **cuando** exporto CSV, **entonces** el archivo contiene únicamente esos resultados.

**US-15 — Consultar trazabilidad** · RF-15 · *Implementado.*
> Como administrador, Rectoría o coordinación, quiero consultar por separado la actividad administrativa y la de clubes, para explicar cambios recientes.

- **Dado** un filtro por tipo de acción y rango de fechas, **cuando** consulto el historial, **entonces** recibo solo los registros coincidentes.
- **Dado** una fecha inválida, **cuando** consulto, **entonces** recibo 400.
- **Dado** un actor inexistente, **cuando** filtro por actor, **entonces** obtengo una lista vacía sin error.

**US-37 — Proteger acciones administrativas sensibles** · RF-40 · *Implementado.*
> Como administrador, quiero que los cambios de rol exijan una segunda credencial, para reducir el riesgo de escalada accidental o malintencionada.

- **Dado** un cambio de rol sensible, **cuando** no se proporciona la credencial secundaria correcta, **entonces** el rol permanece sin cambios.

### 4.5 Comunicación, mural y encuestas

**US-29 — Gestionar el mural desde el rol propio** · RF-32 · *Implementado.*
> Como responsable del mural, quiero un panel con mis herramientas de edición, para mantener el mural al día sin permisos administrativos globales.

- **Dado** un usuario con rol 6, **cuando** entra a `/mural/dashboard`, **entonces** ve mural y noticias, sin opciones de aprobación.
- **Dado** un usuario sin rol de editor, **cuando** intenta entrar, **entonces** es redirigido.

**US-30 — Publicar noticias con revisión** · RF-33 · *Implementado.*
> Como redactor institucional, quiero enviar noticias a revisión, para que Rectoría valide lo que se publica.

- **Dado** un borrador de noticia, **cuando** un redactor lo envía a revisión, **entonces** queda pendiente sin ser público.
- **Dado** una noticia pendiente, **cuando** Rectoría la aprueba, **entonces** aparece en el contenido público.
- **Dado** un redactor que intenta aprobar, **cuando** llama a la API, **entonces** recibe 403.

**US-31 — Administrar fechas académicas** · RF-34 · *Implementado.*
> Como coordinación, quiero capturar fechas académicas con concepto y periodo, para que la comunidad consulte un calendario confiable.

- **Dado** una fecha con concepto y rango válido, **cuando** se guarda, **entonces** queda disponible según su visibilidad.
- **Dado** un periodo inválido, **cuando** se guarda, **entonces** se rechaza con mensaje de validación.
- **Dado** una fecha académica, **cuando** se consulta el mural, **entonces** no se mezcla con noticias ni eventos.

**US-32 — Compartir el mural por QR** · RF-35 · *Implementado.*
> Como responsable del mural, quiero configurar la dirección pública y descargar el QR, para que estudiantes accedan al mural desde su teléfono.

- **Dado** una dirección pública válida, **cuando** se guarda, **entonces** el QR apunta a `/calendario?vista=mural`.
- **Dado** una visita sin sesión, **cuando** abre el QR, **entonces** ve solo publicaciones publicadas y vigentes.
- **Dado** una publicación retirada, **cuando** se consulta el mural público, **entonces** no aparece.

**US-33 — Crear y mantener encuestas** · RF-36 · *Implementado en `develop`; el CTA público usa un slug fijo (BR-09).*
> Como administrador, quiero diseñar encuestas con distintos tipos de pregunta, para recoger opiniones de la comunidad.

- **Dado** una encuesta nueva, **cuando** se crea, **entonces** queda en borrador y devuelve un slug.
- **Dado** una pregunta con respuestas existentes, **cuando** intento borrarla, **entonces** recibo 409 y se sugiere cerrar la encuesta.
- **Dado** una segunda pregunta de licenciatura, **cuando** intento añadirla, **entonces** recibo 400.

**US-34 — Responder una encuesta anónima** · RF-37 · *Implementado.*
> Como estudiante con el enlace, quiero responder la encuesta sin iniciar sesión, para opinar sin exponer mi identidad.

- **Dado** un enlace de encuesta publicada y vigente, **cuando** lo abro, **entonces** veo las preguntas sin barra de navegación del sistema.
- **Dado** una encuesta cerrada, **cuando** intento responder, **entonces** veo la pantalla de cierre sin botón de reintento.
- **Dado** un envío completado, **cuando** termina, **entonces** no se guarda nombre ni matrícula y aparece agradecimiento.

**US-35 — Consultar resultados de encuesta** · RF-38 · *Implementado.*
> Como administrador o integrante de Rectoría, quiero ver resultados agregados y su última actualización, para seguir la opinión de la comunidad.

- **Dado** una encuesta publicada, **cuando** el panel está abierto, **entonces** sondea cambios y actualiza los resultados cuando hay nuevas respuestas.
- **Dado** respuestas de texto libre, **cuando** se listan, **entonces** se muestran de diez en diez.

**US-36 — Mostrar interés en un evento** · RF-39 · *Implementado.*
> Como alumno, quiero marcarme interesado en un evento, para que el sistema registre mi preferencia.

- **Dado** un usuario autenticado, **cuando** marca interés en un evento, **entonces** el botón muestra el estado confirmado.
- **Dado** el mismo usuario, **cuando** consulta sus intereses, **entonces** ve el evento registrado.

### 4.6 Soporte y comportamiento observable de seguridad

**US-38 — Operar bajo límites de uso** · RF-41 · *Implementado en código; umbrales no medidos en producción.*
> Como usuario del sistema, quiero que las operaciones normales funcionen y que los abusos se detengan, para conservar la disponibilidad del servicio.

- **Dado** un número de intentos dentro del límite, **cuando** opero, **entonces** la petición se procesa.
- **Dado** un exceso de intentos, **cuando** repito la operación, **entonces** recibo 429 con indicación de reintento y no se ejecuta la acción.
- **Dado** 50 usuarios detrás de la misma IP, **cuando** cada uno agota su cuota individual, **entonces** el bloqueo debe ser por usuario y no por la IP compartida. **Criterio pendiente de verificar:** `backend/tests/rateLimit.test.mjs` contiene un escenario equivalente, pero **no se ejecutó en esta sesión** (véase §8.3); no se afirma aquí que haya pasado.

**US-39 — Ver mensajes de error seguros y claros** · RF-42 · *Implementado en código; verificación en despliegue pendiente.*
> Como usuario del sistema, quiero mensajes comprensibles cuando falla una operación, para saber si debo reintentar o corregir mis datos.

- **Dado** un error interno no controlado, **cuando** llega al cliente, **entonces** ve un mensaje genérico sin stack ni datos internos.
- **Dado** una ruta inexistente de la API, **cuando** se consulta, **entonces** responde 404 sin revelar método ni ruta internos.
- **Dado** un panel del sistema, **cuando** se inspeccionan cabeceras, **entonces** se observan las declaraciones de protección contra iframes y MIME sniffing.

> **Nota sobre US-38 y US-39.** El comportamiento se documenta sobre la base del código y de pruebas que existen en el repositorio, pero esas pruebas no se ejecutaron en esta sesión. La verificación con tráfico y cabeceras reales del despliegue sigue pendiente y se registra en §6.

### 4.7 Actividades, eventos, perfil y operación ampliada

**US-43 — Descubrir actividades y ediciones** · RF-49 · *Implementado en `develop`.*
> Como visitante o alumno, quiero explorar las actividades publicadas y sus ediciones, para elegir en cuáles participar.

- **Dado** un catálogo con actividades publicadas, **cuando** abro `/actividades`, **entonces** veo las actividades y sus ediciones destacadas.
- **Dado** una edición con coordenadas, **cuando** abro su detalle, **entonces** veo el lugar y el mapa integrado.
- **Dado** un registro privado de otra persona, **cuando** consulto el detalle público, **entonces** no aparece.

**US-44 — Inscribirme en una actividad** · RF-51 · *Implementado en `develop`.*
> Como alumno, quiero registrarme en una edición de una actividad, para participar en ella.

- **Dado** un alumno autenticado y una edición abierta, **cuando** envía el formulario, **entonces** su registro queda guardado y aparece en «Mis actividades».
- **Dado** un formulario incompleto o una edición cerrada, **cuando** intento inscribirme, **entonces** se rechaza el envío.
- **Dado** un registro con artículos o camisa configurados, **cuando** lo confirmo, **entonces** el total calculado se guarda con nombres y precios.

**US-45 — Registrarme como invitado en Misiones o Trineo** · RF-52, RF-53, RF-54 · *Implementado en `develop`.*
> Como invitado sin cuenta institucional, quiero registrarme con un enlace privado, para participar sin matricula UNID.

- **Dado** un enlace válido de invitado, **cuando** completa el formulario, **entonces** recibe un folio y una credencial privada.
- **Dado** esa credencial, **cuando** consulto o edito mi registro, **entonces** veo solo mi información de esa edición.
- **Dado** un invitado de Trineo, **cuando** elijo carta, camisa o aportaciones, **entonces** queda sujeto a las reglas de la edición.
- **Dado** un PDF firmado, **cuando** lo subo en Misiones, **entonces** se valida su tipo y tamaño y queda privado.

**US-46 — Gestionar y publicar actividades** · RF-50, RF-61 · *Implementado en `develop`.*
> Como coordinación o gestor asignado, quiero preparar y publicar actividades y ediciones, para ofrecer información confiable a la comunidad.

- **Dado** un perfil con permiso de creación, **cuando** guardo una actividad y sus ediciones, **entonces** puedo publicarlas o enviarlas a revisión según mi permiso.
- **Dado** una propuesta pendiente, **cuando** se aprueba, **entonces** se aplica en una transacción y queda registrada.
- **Dado** un gestor sin permiso de publicación, **cuando** intenta publicar directamente, **entonces** se le deniega.
- **Dado** un club con preguntas dinámicas configuradas, **cuando** se abre su formulario, **entonces** aparecen esas preguntas.

**US-47 — Tomar asistencia en una actividad** · RF-52 · *Implementado en `develop`.*
> Como gestor de una actividad, quiero registrar la asistencia de participantes e invitados, para llevar un control verificable.

- **Dado** un registro confirmado, **cuando** se registra asistencia con código válido, **entonces** queda marcado como presente.
- **Dado** una marca incorrecta, **cuando** se corrige, **entonces** se guarda con motivo.
- **Dado** un invitado sin credencial, **cuando** intenta registrar asistencia, **entonces** se rechaza.

**US-48 — Configurar Misiones** · RF-53 · *Implementado en `develop`.*
> Como gestor de Misiones, quiero configurar el formulario, artículos y documento, para capturar inscripciones completas.

- **Dado** una edición en borrador, **cuando** configuro campos, artículos y PDF original, **entonces** se conservan en la propuesta.
- **Dado** un PDF configurado como obligatorio, **cuando** el participante confirma sin adjuntarlo, **entonces** se rechaza.
- **Dado** un documento privado, **cuando** lo descarga una persona no autorizada, **entonces** se deniega.

**US-49 — Configurar el Trineo** · RF-54 · *Implementado en `develop`.*
> Como gestor del Trineo, quiero administrar cartas, camisas y aportaciones, para coordinar regalos y materiales.

- **Dado** una carta disponible, **cuando** un alumno la elige, **entonces** queda reservada para su inscripción.
- **Dado** una carta ya reservada, **cuando** otro alumno intenta elegirla, **entonces** se rechaza.
- **Dado** una camisa opcional, **cuando** el alumno elige «Ya tengo camisa», **entonces** no se genera pedido ni cobro.
- **Dado** una entrega confirmada, **cuando** se cancela la inscripción, **entonces** la reserva recibida se conserva.

**US-50 — Gestionar perfil y preferencias** · RF-55 · *Implementado en `develop`.*
> Como alumno, quiero configurar mis intereses y preferencias de correo, para recibir información relevante.

- **Dado** un alumno autenticado, **cuando** actualiza sus preferencias, **entonces** se guardan y se reflejan en su perfil.
- **Dado** una preferencia omitida, **cuando** consulto el historial de correo, **entonces** veo la decisión registrada.
- **Dado** un rol no alumno, **cuando** intenta modificar preferencias, **entonces** recibe 403.

**US-51 — Consultar un expediente estudiantil** · RF-56 · *Implementado en `develop`.*
> Como coordinación, Rectoría o administración, quiero consultar el expediente de un alumno, para apoyar decisiones institucionales.

- **Dado** un rol institucional autorizado, **cuando** busca por nombre o matrícula, **entonces** obtiene el expediente correspondiente.
- **Dado** un reconocimiento marcado como oculto por el alumno, **cuando** se consulta el expediente, **entonces** se respeta la visibilidad.
- **Dado** un rol no autorizado, **cuando** consulta la API, **entonces** recibe 403.

**US-52 — Gestionar insignias** · RF-57 · *Implementado en `develop`.*
> Como coordinación o administración, quiero otorgar insignias, para reconocer la participación del alumnado.

- **Dado** una insignia del catálogo, **cuando** se otorga manualmente o por edición, **entonces** aparece en el expediente del alumno.
- **Dado** una insignia retirada, **cuando** se consulta el expediente, **entonces** el reconocimiento deja de mostrarse.

**US-53 — Reportar una incidencia** · RF-58 · *Implementado en `develop`.*
> Como usuario autenticado, quiero reportar un problema, para que el equipo administrativo pueda atenderlo.

- **Dado** un usuario autenticado, **cuando** envía un reporte, **entonces** queda almacenado con fecha y estado inicial.
- **Dado** un administrador, **cuando** consulta y actualiza el reporte, **entonces** cambia su estado.
- **Dado** un rol distinto de administrador, **cuando** intenta listar reportes, **entonces** recibe 403.

**US-54 — Exportar la vista ejecutiva** · RF-59 · *Implementado en `develop`.*
> Como integrante de coordinación, Rectoría o administración, quiero exportar la vista ejecutiva, para preparar informes.

- **Dado** un rol autorizado, **cuando** solicita `csv` o `xlsx` con filtros, **entonces** obtiene un archivo con los datos filtrados.
- **Dado** `formato=pdf`, **cuando** se solicita la exportación ejecutiva, **entonces** recibe 400.

**US-55 — Gestionar eventos del club** · RF-60 · *Implementado en `develop`.*
> Como responsable o vicepresidente, quiero programar eventos de mi club, para informar a la comunidad.

- **Dado** un líder del club, **cuando** crea un evento con fecha válida del año actual, **entonces** aparece en la vista del club.
- **Dado** un líder de otro club, **cuando** intenta editarlo, **entonces** recibe 403.

**US-56 — Autosinscribirme a un club** · RF-62 · *Implementado en `develop`.*
> Como alumno, quiero unirme directamente a un club disponible, para formar parte sin esperar una convocatoria.

- **Dado** un club activo, publicado y con cupo, **cuando** envío mi inscripción, **entonces** queda activa y aparece en «Mi club».
- **Dado** un alumno ya inscrito, **cuando** intenta otra inscripción, **entonces** se rechaza.
- **Dado** un rol 3 o 7, **cuando** intenta autosinscribirse, **entonces** recibe 403.

**US-57 — Configurar preguntas del club** · RF-61 · *Implementado en `develop`.*
> Como responsable del club, quiero añadir preguntas al formulario de inscripción, para reunir la información que necesito.

- **Dado** un usuario autorizado sobre el club, **cuando** crea, edita o elimina una pregunta, **entonces** el formulario del club refleja el cambio.
- **Dado** un usuario sin relación con el club, **cuando** intenta modificar preguntas, **entonces** se rechaza.

**US-58 — Recordar mi cuenta en este dispositivo** · RF-63 · *Implementado en `develop`.*
> Como usuario que accede por OTP, quiero recordar mi cuenta en este navegador, para no escribir un código en cada ingreso.

- **Dado** un código OTP válido y la opción «Recordar esta cuenta por 30 días», **cuando** inicio sesión, **entonces** el dispositivo queda vinculado con un token secreto.
- **Dado** una sesión expirada en ese dispositivo, **cuando** se renueva con el token válido, **entonces** se obtiene una nueva sesión sin código.
- **Dado** un identificador de dispositivo sin token válido, **cuando** intento renovar, **entonces** se exige un nuevo código.
- **Dado** un cierre de sesión, **cuando** se renueva la confianza, **entonces** el dispositivo deja de ser recordado.

**US-59 — Aceptar los términos y el aviso de privacidad** · RF-64 · *Implementado en `develop`.*
> Como usuario autenticado, quiero consultar y aceptar el consentimiento legal, para cumplir con las condiciones de uso del sistema.

- **Dado** un usuario autenticado, **cuando** consulta su estado legal, **entonces** ve si la aceptación está pendiente o registrada.
- **Dado** un usuario con aceptación pendiente, **cuando** registra su aceptación, **entonces** el sistema la conserva y el estado cambia.
- **Dado** una petición sin sesión, **cuando** intenta consultar o aceptar, **entonces** se rechaza.

---

## 5. Matriz de trazabilidad

### 5.1 Necesidades de origen

| ID | Necesidad o antecedente | Procedencia | Situación actual |
| --- | --- | --- | --- |
| N-01 | Difusión de actividades y oferta de clubes. | Contexto de las primeras semanas ([F8]); [F1] recoge funciones derivadas. | Implementada en catálogo, noticias, calendario y mural. |
| N-02 | Inscripción a clubes y recepción de postulaciones. | Contexto de las primeras semanas ([F8]); [F1] recoge el flujo inicial. | Implementada con fase de aprobación VIVE. |
| N-03 | Recepción de sugerencias. | Contexto de las primeras semanas ([F8]); ausente en [F1]. | Sin evidencia de implementación en el repositorio. |
| N-04 | Seguimiento de la participación estudiantil. | Contexto de las primeras semanas ([F8]). | Parcial: asistencia, historial e indicadores; la referencia histórica de adopción del 30 % no es una meta vigente ni un cálculo del sistema. |
| N-05 | Noticias y eventos. | Propuesta inicial ([F8]); [F1] y [F2] documentan capacidades posteriores. | Implementados con flujo de revisión. |
| N-06 | Expedientes institucionales. | Propuesta inicial ([F8]); ausente en [F1]. | Sin evidencia de implementación. |
| N-07 | Métricas institucionales. | Propuesta inicial ([F8]); [F2] documenta indicadores. | Implementadas como indicadores de panel; la referencia del 30 % es adopción histórica, no una meta de participación ni un indicador calculado. |
| N-08 | Seguridad, trazabilidad y continuidad técnica. | [F4], [F7]. | Implementada en código; verificaciones operativas pendientes. |
| N-09 | Comunicación directa entre integrantes del club. | Capacidad detectada por auditoría de cobertura en `develop`; no formaba parte de la propuesta histórica documentada. | Implementada en la línea base `develop`; ausente solo en la rama de trabajo (BR-27). |
| N-10 | Oferta de actividades extracurriculares con ediciones, inscripción y asistencia, incluidas Misiones y Trineo. | Catálogo unificado y documentación de `develop` ([C8], `develop:docs/ACTIVIDADES.md`). | Implementada en `develop`. |
| N-11 | Conocimiento institucional del estudiante mediante perfil, preferencias, expediente, insignias e incidencias. | Rutas y servicios de `develop` ([C8]). | Implementada en `develop`. |
| N-12 | Reportes ejecutivos descargables. | `develop:backend/routes/estadisticas.js`, pruebas de exportación. | Implementada en `develop` en CSV/XLSX. |
| N-13 | Ingreso directo a un club sin postulación previa. | `develop:backend/routes/inscripciones.js`. | Implementada en `develop`. |

### 5.2 Matriz requisito — historia — código — prueba

**Leyenda de ejecución.** `Ejecutada` significa que la prueba se corrió en esta sesión y el resultado se registró en §8.3, en la rama y commit indicados allí. `Existe, no ejecutada aquí` significa que el archivo de prueba está en el repositorio pero no se ejecutó en esta revisión. `Sin prueba automatizada` indica que solo hay código o documentación. **Salvo indicación explícita con otro prefijo, las rutas de esta matriz se refieren a `develop@7cab0bc7bfa1df04423dcdb20aa3b8cd18598601`.**

| Necesidad | RF | Historia | Código (ruta concreta) | Prueba existente | Ejecución en esta sesión | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| N-08 | RF-01 | US-01 | `backend/routes/auth.js`; `src/contexts/AuthContext.jsx`; `src/App.jsx` | `backend/tests/authRevalidacion.test.mjs`; `backend/tests/authLogin.test.mjs` | Ejecutada: revalidación 11/11; login no ejecutado | Implementado |
| N-02, N-08 | RF-22, RF-23 | US-22 | `backend/routes/otp.js`; `src/components/modals/ModalInicioSesion.jsx`; `src/utils/otpAcceso.js` | `src/utils/otpAcceso.test.js`; `src/utils/nombreOtp.test.js`; `backend/tests/otpUtils.test.mjs` | Ejecutadas: `npm test` 17/17 | Implementado en código; despliegue pendiente |
| N-08 | RF-24 | US-23 | `backend/middleware/auth.js` | `backend/tests/authRevalidacion.test.mjs` | Ejecutada: 11/11 | Implementado |
| N-01 | RF-02 | US-02 | `backend/routes/clubes.js`; `src/pages/PaginaInicio.jsx`; `src/components/clubes/DetalleClub.jsx` | `backend/tests/clubesPublico.test.mjs` | Existe, no ejecutada aquí | Implementado; mapa parcial |
| N-02 | RF-25 | US-24 | `backend/schema.sql`; `backend/routes/catalogos.js`; `src/hooks/useLicenciaturas.js` | sin prueba automatizada específica | Sin prueba automatizada | Implementado |
| N-02 | RF-03, RF-20 | US-03 | `backend/routes/formularios.js`; `backend/lib/estadoClub.js`; `src/components/formularios/inscripcion/FormularioInscripcion.jsx` | Sin prueba específica del flujo; `backend/tests/debugPostulaciones.test.mjs` cubre solo el endpoint de depuración | Sin prueba automatizada del flujo | Implementado |
| N-02 | RF-04 | US-04 | `backend/routes/formularios.js`; `src/components/responsable/secciones/SeccionPostulaciones.jsx` | `backend/tests/responsablesAutorizacion.test.mjs` | Ejecutada: 14/14 cubre autorización, no transiciones | Implementado |
| N-02 | RF-05 | US-05 | `backend/routes/convocatorias.js`; `src/components/responsable/vistas/VistaConvocatorias.jsx` | `backend/tests/pbi12-13.integration.test.js` | Existe, no ejecutada aquí (requiere base temporal) | Implementado |
| N-02, N-08 | RF-26, RF-27 | US-25 | `backend/routes/convocatoriasInscripcion.js`; `src/components/admin/secciones/SeccionConvocatoriasAdmin.jsx` | `backend/tests/pbi12-13.integration.test.js` | Existe, no ejecutada aquí | Implementado; E2E pendiente |
| N-02 | RF-06 | US-06 | `backend/routes/formularios.js`; `backend/routes/convocatorias.js` | sin prueba automatizada específica | Sin prueba automatizada | Implementado |
| N-02 | RF-07 | US-07 | `backend/routes/ofertas.js`; `src/components/alumno/OfertaCard.jsx` | sin prueba automatizada específica | Sin prueba automatizada | Implementado |
| N-01 | RF-08 | US-08 | `backend/routes/avisos.js`; `src/components/responsable/secciones/SeccionAvisos.jsx` | `backend/tests/validarId.test.mjs` (ruta `/avisos/:clubId`) | Ejecutada: 12/12 en lote | Implementado |
| N-04 | RF-09 | US-09 | `backend/routes/notificaciones.js`; `backend/lib/notificacionPermisos.js` | `backend/tests/notificacionPermisos.test.mjs`; `backend/tests/notificacionesRuta.test.mjs` | Ejecutada: 16/16 en lote; ruta no ejecutada | Implementado; rol 4 pendiente |
| N-02, N-08 | RF-16 | US-16 | `backend/routes/clubes.js` (`PUT /:id/vicepresidente`); `src/pages/PanelPresidente.jsx` | Sin prueba automatizada dedicada a la designación de vicepresidente | Sin prueba automatizada | Implementado en API; parcial en interfaz (rol 5 sin panel propio) |
| N-08 | RF-43 | US-40 | `backend/routes/usuarios.js` (`PUT /:id/asignar-club`); `src/components/admin/tablas/tabla-usuarios/AccionesUsuario.jsx` | `backend/tests/responsablesAutorizacion.test.mjs` | Ejecutada: 14/14 | Implementado |
| N-01 | RF-17 | US-17 | `backend/routes/horarios.js`; `src/components/clubes/sections/horarios/HorarioStackedView.jsx` | `backend/tests/validarUrl.test.mjs`; `backend/tests/horariosAutorizacion.test.mjs` y `horariosDelete.test.mjs` (posiblemente desactualizadas, BR-23) | Existen, no ejecutadas aquí | Parcial: mapa no cableado |
| N-04 | RF-28 | US-26 | `backend/routes/asistencia.js`; `src/components/asistencia/` | `backend/tests/asistenciaRutas.test.mjs` | Existe, no ejecutada aquí | Implementado |
| N-04, N-07 | RF-29 | US-27 | `backend/routes/asistencia.js`; `backend/middleware/auth.js` (`requireAdminOrRectoria`, roles 3/4); `src/components/rectoria/SeccionAsistencia.jsx` | `backend/tests/asistenciaRutas.test.mjs` | Existe, no ejecutada aquí | Implementado para roles 3/4; acceso del rol 7 pendiente (BR-04) |
| N-08 | RF-10 | US-10 | `backend/routes/usuarios.js`; `src/components/admin/secciones/SeccionUsuarios.jsx` | `backend/tests/responsablesAutorizacion.test.mjs` | Ejecutada: 14/14 | Implementado; UI parcial para rol 7 |
| N-08 | RF-40 | US-37 | `backend/routes/usuarios.js`; `src/components/admin/modales/ModalPasswordAdmin.jsx` | sin prueba automatizada específica | Sin prueba automatizada | Implementado |
| N-02 | RF-11 | US-11 | `backend/routes/admin.js`; `backend/schema.sql` | sin prueba automatizada específica | Sin prueba automatizada | Implementado |
| N-01, N-08 | RF-12 | US-12 | `backend/routes/clubes.js`; `src/components/admin/tablas/TablaClubes.jsx` | `backend/tests/clubesPublico.test.mjs` | Existe, no ejecutada aquí | Implementado |
| N-04, N-07 | RF-13 | US-13 | `backend/routes/estadisticas.js`; `src/pages/PanelRectoria.jsx` | `backend/tests/validarId.test.mjs` (rutas de estadísticas) | Ejecutada: 12/12 en lote | Implementado; validación institucional pendiente |
| N-07 | RF-14 | US-14 | `backend/routes/estadisticas.js`; `src/components/rectoria/SeccionPadron.jsx` | `backend/tests/validarId.test.mjs` | Ejecutada: 12/12 en lote | Implementado |
| N-08 | RF-15 | US-15 | `backend/lib/audit.js`; `backend/lib/clubActivity.js`; `backend/routes/historial.js` | `backend/tests/historialesFiltros.test.mjs` | Ejecutada: 14/14 | Implementado |
| N-01 | RF-18 | US-18 | `backend/routes/diapositivasHero.js`; `src/components/admin/seccion-diapositivas/` | `backend/tests/diapositivasHeroLimite.test.mjs`; `backend/tests/diapositivasHeroMovil.test.mjs` | Existen, no ejecutadas aquí | Implementado |
| N-01 | RF-19 | US-19 | `backend/routes/upload.js`; `src/components/ui/SubirImagen.jsx` | `backend/tests/uploadSvg.test.mjs` | Existe, no ejecutada aquí | Implementado |
| N-04 | RF-21 | US-21 | `backend/routes/clubes.js`; `src/components/responsable/vistas/VistaMiembros.jsx` | sin prueba automatizada específica | Sin prueba automatizada | Implementado |
| N-09 | RF-44, RF-45 | US-41 | `develop:backend/routes/chatClub.js`; `develop:src/components/clubes/ChatClub.jsx`; `develop:src/services/chatClub.service.js`; `develop:backend/schema.sql` | `develop:backend/tests/chatPresenciaRateLimit.test.mjs`; sin prueba de envío/permisos | Existen en `develop`, no ejecutadas aquí | Implementado en la línea base `develop` (BR-27) |
| N-09 | RF-46, RF-47, RF-48 | US-42 | `develop:backend/routes/chatClub.js`; `develop:src/utils/chatClubCadencia.js` | `develop:src/utils/chatClubCadencia.test.js`; sin prueba de moderación | Existen en `develop`, no ejecutadas aquí | Implementado en la línea base `develop` (BR-27) |
| N-01 | RF-30, RF-31 | US-28 | `backend/routes/horarios.js`; `backend/lib/propuestasHorario.js` | `backend/tests/pbi12-13.integration.test.js` | Existe, no ejecutada aquí | Implementado; E2E pendiente |
| N-04 | RF-32 | US-29 | `src/pages/PanelMural.jsx`; `src/constants/navegacion.js`; `backend/routes/mural.js` | `backend/tests/mural.test.js`; `tests/mural.test.js` | Ejecutadas: `npm run test:mural` 10/10 | Implementado |
| N-05 | RF-33 | US-30 | `backend/routes/noticias.js`; `src/components/admin/seccion-noticias/` | `backend/tests/noticias.integration.test.js`; `backend/tests/calendario.test.js` | Ejecutada parcial: calendario 19/19; noticias no ejecutada | Implementado; página pública no enrutada |
| N-01, N-05 | RF-34 | US-31 | `backend/routes/calendario.js`; `backend/schema.sql` (`fechas_calendario`) | `backend/tests/fechasCalendario.test.js`; `tests/calendario.test.js` | Ejecutadas: `npm run test:calendario` 19/19 | Implementado |
| N-01, N-05 | RF-35 | US-32 | `backend/routes/mural.js`; `src/components/calendario/QrMural.jsx` | `backend/tests/mural.test.js`; `tests/mural.test.js` | Ejecutadas: 10/10 | Implementado |
| N-04, N-07 | RF-36 | US-33 | `develop:backend/routes/encuestas.js`; `develop:src/components/admin/seccion-encuestas/ModalCompartirEncuesta.jsx` | `develop:backend/tests/encuestas-otro.test.mjs` | Existe, no ejecutada aquí | Implementado en develop; CTA de landing con slug fijo (BR-09) |
| N-04 | RF-37 | US-34 | `src/pages/PaginaEncuesta.jsx`; `backend/routes/encuestas.js` | `src/utils/otpAcceso.test.js` (no cubre encuesta); sin prueba de flujo público | Sin prueba automatizada | Implementado |
| N-07 | RF-38 | US-35 | `src/hooks/useSeccionEncuestas.js`; `backend/routes/encuestas.js` | sin prueba automatizada específica | Sin prueba automatizada | Implementado |
| N-05 | RF-39 | US-36 | `backend/routes/noticias.js`; `src/components/noticias/TarjetaNoticia.jsx` | sin prueba automatizada específica | Sin prueba automatizada | Implementado |
| N-08 | RF-41 | US-38 | `backend/lib/rateLimits.js`; `backend/index.js` | `backend/tests/rateLimit.test.mjs` (incluye el escenario de 50 usuarios con una misma IP) | Existe, no ejecutada aquí; criterio pendiente de verificar | Implementado en código; umbrales provisionales |
| N-08 | RF-42 | US-39 | `backend/lib/securityHeaders.js`; `backend/lib/errorHandler.js`; `vercel.json` | `backend/tests/securityHeaders.test.mjs`; `backend/tests/errorHandler.test.mjs` | Existen, no ejecutadas aquí | Implementado en código; verificación en despliegue pendiente |

| N-10 | RF-49 | US-43 | `develop:src/pages/PaginaActividades.jsx`; `develop:backend/lib/actividadConsultaRouter.js`; `develop:backend/lib/actividadesRouter.js` | `develop:tests/actividades.test.js`; `develop:tests/ubicacionMaps.test.js` | Existen, no ejecutadas aquí | Implementado en `develop` |
| N-10 | RF-50, RF-61 | US-46, US-57 | `develop:src/pages/GestionActividades.jsx`; `develop:backend/lib/actividadesRouter.js`; `develop:backend/routes/clubFormulario.js` | `develop:backend/tests/actividadesAprobacion.test.mjs`; `develop:tests/edicionActividad.test.js` | Existen, no ejecutadas aquí | Implementado en `develop` |
| N-10 | RF-51 | US-44 | `develop:src/components/actividades/RegistroActividad.jsx`; `develop:backend/lib/actividadesRouter.js` | `develop:backend/tests/actividades.integration.test.mjs` | Existe, no ejecutada aquí | Implementado en `develop` |
| N-10 | RF-52 | US-45, US-47 | `develop:src/pages/PaginaAsistenciaActividad.jsx`; `develop:backend/lib/misionesRouter.js`; `develop:backend/lib/trineoInvitados.js` | `develop:backend/tests/asistenciaTemplate.test.mjs`; `develop:backend/tests/misiones.integration.test.mjs` | Existen, no ejecutadas aquí | Implementado en `develop` |
| N-10 | RF-53 | US-45, US-48 | `develop:src/components/actividades/RegistroMisiones.jsx`; `develop:backend/lib/misionesArchivos.js` | `develop:backend/tests/misionesArchivos.test.mjs`; `develop:backend/tests/misionesCorreo.test.mjs` | Existen, no ejecutadas aquí | Implementado en `develop` |
| N-10 | RF-54 | US-45, US-49 | `develop:src/components/actividades/GestionCartasTrineo.jsx`; `develop:backend/lib/trineoCartas.js` | `develop:backend/tests/trineo.integration.test.mjs`; `develop:tests/trineo.test.js` | Existen, no ejecutadas aquí | Implementado en `develop` |
| N-11 | RF-55 | US-50 | `develop:src/pages/PaginaPerfilPreferencias.jsx`; `develop:backend/routes/preferencias.js` | `develop:backend/tests/preferencias.integration.test.js`; `develop:src/utils/preferenciasPerfil.test.js` | Existen, no ejecutadas aquí | Implementado en `develop` |
| N-11 | RF-64 | US-59 | `develop:src/pages/PaginaTerminosCondiciones.jsx`; `develop:backend/routes/consentimientoLegal.js` | Sin prueba automatizada específica | Sin prueba automatizada | Implementado en `develop` |
| N-11 | RF-56 | US-51 | `develop:backend/routes/expediente.js`; `develop:backend/lib/cacheExpediente.js` | `develop:backend/tests/expediente.test.mjs`; `develop:backend/tests/expedienteCache.test.mjs`; `develop:backend/tests/expedienteRateLimit.test.mjs` | Existen, no ejecutadas aquí | Implementado en `develop` |
| N-11 | RF-57 | US-52 | `develop:src/components/admin/secciones/SeccionInsignias.jsx`; `develop:backend/routes/insignias.js` | `develop:backend/tests/expediente.test.mjs` (reconocimientos) | Existe, no ejecutada aquí | Implementado en `develop` |
| N-11 | RF-58 | US-53 | `develop:src/pages/PaginaReportarProblemas.jsx`; `develop:backend/routes/reportes.js` | Sin prueba automatizada específica | Sin prueba automatizada | Implementado en `develop` |
| N-12 | RF-59 | US-54 | `develop:src/services/exportaciones.service.js`; `develop:backend/routes/estadisticas.js`; `develop:backend/lib/reporteEjecutivoExcel.js` | `develop:backend/tests/exportacionesEstadisticas.test.mjs`; `develop:backend/tests/reporteEjecutivoExcel.test.mjs`; `develop:tests/exportaciones-estadisticas.test.js` | Existen, no ejecutadas aquí | Implementado en `develop` |
| N-01 | RF-60 | US-55 | `develop:backend/routes/eventosClub.js`; `develop:backend/schema.sql` (`eventos_clubes`) | Sin prueba automatizada específica | Sin prueba automatizada | Implementado en `develop` |
| N-13 | RF-62 | US-56 | `develop:backend/routes/inscripciones.js` (`POST /`); `develop:src/services/inscripcion.service.js` | Sin prueba automatizada específica | Sin prueba automatizada | Implementado en `develop` |
| N-08 | RF-63 | US-58 | `develop:src/components/modals/ModalInicioSesion.jsx`; `develop:backend/routes/otp.js`; `develop:backend/lib/dispositivosConfiables.js` | `develop:backend/tests/authOtp.test.mjs`; `develop:backend/tests/otpJwtRol.test.mjs` | Existen, no ejecutadas aquí | Implementado en `develop` |

### 5.3 Observaciones de trazabilidad

- Las pruebas ejecutadas en esta sesión usan dobles de base de datos o datos ficticios locales; **ninguna** se ejecutó contra la base desplegada ni contra el frontend en navegador.
- Existen pruebas de integración que requieren una base PostgreSQL temporal (`backend/tests/pbi12-13.integration.test.js`, `backend/tests/noticias.integration.test.js`). No se ejecutaron para no conectarse a entornos externos.
- `src/components/clubes/sections/horarios/HorarioFormModal.jsx`, `src/pages/PaginaNoticias.jsx` y varios componentes de club están presentes en el repositorio pero no son referenciados por la aplicación activa; por eso no se usarán como evidencia de flujos implementados.
- La ausencia de una prueba automatizada no implica ausencia de funcionalidad; implica que el comportamiento se documenta solo con base en código y, cuando aplica, en manuales.
- Dos pruebas de autorización de horarios pueden estar desalineadas con el router vigente (BR-23); no se usan como evidencia de que la escritura directa funcione.
- Las reglas de tres postulaciones activas y de expiración de ofertas no tienen prueba automatizada dedicada; se documentan por su implementación en `backend/routes/formularios.js` y `backend/routes/ofertas.js`.

## 6. Brechas, contradicciones y aspectos pendientes de validación

**Criterio.** Se registra una contradicción cuando dos fuentes sostienen estados incompatibles; se registra una brecha cuando falta evidencia o falta una decisión. Ninguna de estas entradas se ha resuelto inventando datos.

| ID | Hallazgo | Fuentes en conflicto o evidencia | Impacto | Qué falta para resolverlo |
| --- | --- | --- | --- | --- |
| BR-01 | El SRS original define cinco roles con «Presidente» como rol 2; el código define siete y el nombre técnico del rol 2 es `responsable_club`. | [F1] vs `backend/schema.sql`, `backend/constants/roles.js`, [F7] | Terminología y matriz de permisos desactualizadas. | Decisión del equipo sobre léxico oficial en documentación e interfaz; el identificador técnico 2 ya está fijado por [F7]. |
| BR-02 | El SRS original afirma que no existía suite formal de pruebas y marca 21 casos como «Aprobado (registro manual)». | [F1] vs `backend/tests/` y `tests/` actuales | No es posible heredar el estado «aprobado» sin nueva ejecución. | Ejecutar pruebas relevantes en entorno controlado y registrar resultados; este borrador solo reporta las ejecuciones de §8.3. |
| BR-03 | El SRS original da por hecho despliegue en Vercel/Render/Supabase; `README.md` marca el destino real como pendiente de confirmación. | [F1] vs [F2] | No se puede afirmar disponibilidad ni URL vigente. | Información autorizada del entorno desplegado. |
| BR-04 | `README.md` describe Coordinación VIVE como rol 3; el código admite también el rol 7 en panel y API, pero `requireAdminOrRectoria` solo acepta 3 y 4, por lo que el rol 7 queda fuera de la consulta de asistencia (RF-29). | [F2] vs `src/App.jsx`, `backend/middleware/auth.js`, `src/contexts/AuthContext.jsx` | Posible ampliación no documentada de permisos y acceso institucional incoherente. | Decisión sobre si rol 7 debe tener las mismas facultades que el rol 3 y si debe consultar asistencia. |
| BR-05 | En `develop` persiste la diferencia: la ruta `/admin/panel` usa `requiereAdminOCoordinacion`, pero `PanelAdmin` vuelve a exigir `requiereAdmin`. | `develop:src/App.jsx:611-613`, `develop:src/pages/PanelAdmin.jsx:54,61` | Capacidad parcial para Coordinación (roles 3 y 7). | Corregir el guard interno o confirmar que rol 7 solo opera mediante secciones específicas. |
| BR-06 | En `develop`, el rol 5 sigue sin ruta de panel propia: `PanelResponsableClub` usa `RutaProtegida` sin restricción de rol y la ruta exige `requierePresidente` (rol 2). | `develop:src/App.jsx:606`, `develop:src/pages/PanelResponsableClub.jsx:106,113`, `develop:src/constants/roles.js` | La designación RF-16/US-16 está implementada en API, pero no puede operarse desde un panel del vicepresidente. | Decisión sobre acceso de vicepresidente y alcance real de sus permisos. |
| BR-07 | En `develop`, las ediciones de actividades sí pueden mostrar mapa integrado (RF-49); en cambio, el selector de mapa del club sigue importado solo por `HorarioFormModal`, que no es usado por `HorariosClub`. | [F1], [F3], [F5] vs `develop:src/components/ui/SelectorMapa.jsx`, `develop:src/components/clubes/sections/horarios/HorarioFormModal.jsx`, `develop:src/components/clubes/sections/HorariosClub.jsx` | RF-17/US-17 siguen siendo parciales para clubes: hay horarios y enlaces, no mapa de club verificado. El mapa de actividades no está en disputa. | Decidir si se recupera el mapa en clubes o se documenta solo el enlace de ubicación. |
| BR-08 | En `develop`, `PaginaNoticias.jsx` existe pero `/noticias` y `/eventos` siguen redirigiendo a un modal. | `develop:src/pages/PaginaNoticias.jsx`, `develop:src/App.jsx:57,567-568` | Posible confusión sobre la interfaz pública de noticias. | Decisión sobre mantener modales, habilitar la página o retirar el código huérfano. |
| BR-09 | En `develop` sí existe `ModalCompartirEncuesta` con enlace y QR; lo que sigue sin automatizarse es la publicación en la landing: `ENCUESTA_SLUG` es una constante y requiere redesplegue. | `develop:src/components/admin/seccion-encuestas/ModalCompartirEncuesta.jsx`, `develop:src/config/landing.js:3-13` | La generación/compartición ya no es una brecha; queda la actualización dinámica del CTA público. | Decisión sobre publicar el slug desde la encuesta sin editar código ni redesplegar. |
| BR-10 | La referencia del entonces rector a que el 30 % del alumnado usara Clubs UNID procede de [F8], no de [F1]. Es una meta histórica de adopción del sistema, no una meta de participación en clubes; no consta como meta institucional vigente ni aprobada, y el código no la mide. | [F8] (contexto histórico sin archivo disponible) vs búsqueda en repositorio | No debe escribirse como indicador implementado ni como compromiso vigente. | Decisión institucional, solo si existe una meta actual debidamente aprobada. |
| BR-11 | Sugerencias y expedientes se plantearon en el contexto histórico ([F8]); [F1] no los documenta como necesidades iniciales. **El expediente sí quedó implementado en `develop`** (`develop:backend/routes/expediente.js`, RF-56/US-51). Lo que no existe es un módulo propio de recepción de sugerencias: solo aparece la categoría «Sugerencia de mejora» dentro de RF-58/US-53. | [F8], [F1] vs `develop:backend/routes/expediente.js`, `develop:backend/routes/reportes.js`, `develop:src/pages/PaginaReportarProblemas.jsx` | No debe afirmarse que falta el expediente; la brecha se limita a sugerencias como capacidad independiente. | Decidir si se crea un módulo de sugerencias o si RF-58 cubre esa necesidad. |
| BR-12 | En `develop`, la API permite a Rectoría emitir notificaciones con audiencias amplias; no hay interfaz de Rectoría para hacerlo. | `develop:backend/lib/notificacionPermisos.js`, [F4] §8.2.1 | Permiso sin flujo de producto claro. | Decisión del equipo sobre conservar o restringir el permiso del rol 4. |
| BR-13 | RF-17 del SRS original daba por válidas altas, ediciones y borrados directos de horarios; en `develop` esas rutas siguen respondiendo 409 y exigen aprobación. | [F1] vs `develop:backend/routes/horarios.js` (bloque de escrituras directas) | Requisito antiguo contradictorio con la arquitectura actual. | Ninguna para la documentación: prevalece la línea base. Validar que el flujo VIVE cubre todos los casos operativos. |
| BR-14 | Pendientes operativos de seguridad: rotación/verificación de credenciales históricas, TLS real, cabeceras en despliegue, `NODE_ENV`, estado de `seed.sql` y columna `fecha` legada. | [F2], [F4] §8.3 y §8B.13 | Riesgo no cuantificable con evidencia local. | Acceso autorizado a los entornos y ejecución de las comprobaciones descritas en la auditoría. |
| BR-15 | En `develop`, la migración OTP sigue siendo manual (`backend/migrations/migrate-otp-codigos.sql`) y no forma parte del arranque; sin proveedor de correo el sistema responde 503. | [F2], `develop:backend/migrations/migrate-otp-codigos.sql`, `develop:backend/routes/otp.js` | OTP puede estar inactivo aunque el código exista. | Confirmar migración aplicada y configuración del proveedor en el entorno destino. |
| BR-16 | En `develop` hay componentes no referenciados, el estado muerto `catalogoKey` y comentarios con codificación dañada en `src/constants/roles.js`. | `develop:src/App.jsx:210`, `develop:src/constants/roles.js`, [F5] | Deuda de mantenimiento; riesgo de confundir código abandonado con funcionalidad vigente. | Priorización de limpieza por el equipo; no afecta la especificación funcional. |
| BR-17 | En asistencia V1 de `develop` el vicepresidente sigue fuera: las rutas usan `requireClubPresident` y `requirePresidenteDeLaSesion` (rol 2). | [F1], [F3] vs `develop:backend/routes/asistencia.js`, `develop:backend/middleware/auth.js` | RF-28/US-26 deben entenderse con ese límite; RF-16/US-16 solo cubre la designación. | Decisión sobre ampliar o no la asistencia al rol 5. |
| BR-18 | **Resuelta en develop para las rutas.** `develop:src/App.jsx` implementa `/campus/campeche`, `/campus/campeche/portal`, los paneles bajo `/campus/...` y el redireccionamiento desde `/conoce-clubs`. Solo queda una observación documental: `PLAN-PORTAL-CAMPUS.md` no está versionado en `develop`. | `develop:src/App.jsx`, [F6] | Las rutas sí se documentan como implementadas; no debe afirmarse lo contrario. | Si se considera necesario, incorporar el plan al repositorio; no hay pendiente funcional de rutas. |
| BR-19 | En esta revisión no se ejecutaron pruebas de integración que requieran base de datos ni pruebas de navegador. `develop` contiene más pruebas que la rama donde se corrieron las de §8.3, pero solo se localizaron. | `develop:backend/tests/`, `develop:tests/`, registro de §8.3 | Varias historias quedan como «Implementado en develop» sin aceptación ejecutada sobre esa línea base. | Plan de pruebas de aceptación sobre `develop@7cab0bc...` con datos ficticios y entorno aislado. |
| BR-20 | En `develop` existen perfil y preferencias (RF-55/US-50) y consentimiento (RF-64/US-59). Lo que falta es edición de datos personales de la cuenta —por ejemplo `nombre_completo` o correo— desde `/perfil`; la página principalmente configura intereses y preferencias. Además, algunos flujos siguen usando `alert()` y la ayuda es texto estático. | `develop:src/pages/PaginaPerfilPreferencias.jsx`, `develop:src/components/layout/MenuUsuario.jsx`, `develop:src/components/clubes/DetalleClub.jsx`, `develop:src/components/layout/navegacion/ModalAyuda.jsx` | Brecha de experiencia y de edición de datos, no de preferencias. | Decisión de priorización; no se redactan requisitos nuevos en este borrador. |
| BR-21 | El manual incluye cuentas de demostración y contraseñas; `develop:backend/seed.sql` contiene credenciales públicas de desarrollo. | [F3] §4, `develop:backend/seed.sql` | Riesgo si se aplica en entorno accesible. | No reproducir credenciales en documentación; verificar que el seed no se aplicó en producción (BR-14). |
| BR-22 | **Resuelta en develop.** `develop:backend/seed.sql` usa `responsable_club` para el rol 2, en coherencia con `cat_roles`; ya no inserta el rol `presidente` heredado. | `develop:backend/seed.sql`, `develop:backend/schema.sql` | No hay contradicción de rol en la línea base. | Ninguna; conservar la advertencia de no ejecutar seed fuera de desarrollo (BR-21). |
| BR-23 | En `develop` persiste la posible desalineación: `horariosAutorizacion.test.mjs` y `horariosDelete.test.mjs` ejercen escrituras directas que la API responde 409. | `develop:backend/tests/horariosAutorizacion.test.mjs`, `develop:backend/tests/horariosDelete.test.mjs`, `develop:backend/routes/horarios.js` | Posible desalineación entre pruebas y comportamiento vigente. | Revisar y actualizar esas pruebas a la vía de propuesta/aprobación antes de usarlas como evidencia de RF-30/RF-31. |
| BR-24 | En `develop` coexisten `POST /formularios/seleccionar` y `POST /convocatorias/ofertas`, con distinto comportamiento de notificación y registro. | `develop:backend/routes/formularios.js`, `develop:backend/routes/convocatorias.js` | Riesgo de usar una vía que no notifica ni registra actividad. | Decisión sobre conservar una sola vía o documentar cuándo usar cada una. |
| BR-25 | En `develop` el código usa `America/Merida` en configuración de base y `America/Mexico_City` en consultas de vencimiento. | `develop:backend/db.js`, `develop:backend/config/timezone.js`, `develop:backend/lib/vencimientoConvocatorias.js` | Misma hora civil, pero dos identificadores distintos; riesgo de confusión al mantener reglas. | Estandarizar el identificador o documentar la equivalencia. |
| BR-26 | En `develop` existe `opciones_pregunta.id_club`, pero `backend/routes/encuestas.js` no implementa recomendación de clubes ni designación automática por encuesta. | `develop:backend/schema.sql`, `develop:backend/routes/encuestas.js` | No debe describirse una función de recomendación como implementada. | Decisión sobre si se retira el campo o se desarrolla la función. |
| BR-27 | Decisión del equipo: `develop@7cab0bc...` es la línea base funcional; `feat/T-01-Estandarizacion-de-roles` no representa por sí sola el alcance. El chat por club está en `develop`, pero no en esa rama de trabajo. | `develop:backend/routes/chatClub.js`, `develop:src/components/clubes/ChatClub.jsx`, `develop:backend/schema.sql`; búsqueda sin resultados en la rama de trabajo | El SRS debe basarse en `develop`; RF-44 a RF-48 y US-41/US-42 pasan a «Implementado en develop». La rama de trabajo queda como origen de cambios de roles, no como base funcional. | Ninguna para el SRS. Al integrar cambios hacia `develop`, conservar el chat y el resto de capacidades de la línea base. |
| BR-28 | El chatbot Uriel existe solo en `origin/feat/chatbot-uriel-reacciones`: `POST /api/asistente/consultar`, roles 3/7/4, límite 10/min, dependencia de `GEMINI_API_KEY`, interfaz flotante en paneles de administración y Rectoría. Sin clave responde 503; sin streaming ni persistencia de conversación. | `origin/feat/chatbot-uriel-reacciones:backend/routes/asistente.js`, `backend/index.js`, `src/components/AsistenteFlotante.jsx`, `backend/.env.example` | Capacidad **en desarrollo**, no incluida como requisito ni historia terminada. | Decidir integración, proveedor/modelo, configuración de clave, roles autorizados, privacidad de expedientes y límites. Ver §7.2. |
| BR-29 | Tras la auditoría sobre `develop@7cab0bc...`, todas las capacidades de usuario detectadas en rutas, interfaz, servicios y esquema tienen RF/US. Quedan fuera elementos operativos internos sin historia de usuario: `GET /api/formularios/debug-postulaciones`, `GET /api/health`, caché de catálogo y limpieza de imágenes. | `develop:backend/index.js`, `develop:backend/routes/`, matriz de §5 | No son funcionalidades de usuario; se documentan como soporte en RNF-06/RNF-10 y en la matriz, no como RF. | Ninguna para cobertura funcional; se revisarían solo si se exponen a usuarios finales. |
| BR-30 | Las reglas de OTP difieren entre ramas: en `develop` solo Rectoría (rol 4) queda excluida por `ROLES_SIN_OTP`; versiones anteriores excluían también a roles 3 y 7. | `develop:backend/lib/otp.js`, `develop:backend/routes/otp.js` | RF-22 se redactó contra la línea base; no se hereda la regla antigua. | Confirmar en el entorno destino qué roles pueden usar OTP antes de publicar. |

**Hecho relevante para la lectura.** El entonces rector, mencionado en el SRS original y en `src/config/acerca.js`, participó como interlocutor o beneficiario en las primeras etapas. Según [F8], planteó el 30 % de adopción de Clubs UNID como referencia de éxito; según el contexto proporcionado, ya no ocupa el cargo. Por eso aparece solo como antecedente: no se le atribuye la aprobación de este borrador, una meta institucional vigente ni una representación institucional actual.

---

## 7. Funcionalidades futuras

### 7.1 Por definir por el equipo

**Este apartado se deja intencionalmente sin requisitos ni historias.** Las decisiones abiertas están registradas en §6 como brechas o contradicciones (por ejemplo BR-04 a BR-12 y BR-27 a BR-30; BR-18 quedó resuelta en develop) y deberán resolverse antes de redactar requisitos nuevos. Este borrador no adelanta soluciones, no asigna prioridades y no compromete funcionalidad, arquitectura ni fechas.

### 7.2 Chatbot Uriel — en desarrollo

El chatbot **no se describe como funcionalidad terminada** y no tiene RF ni US en este borrador. Su estado es «en desarrollo» y se registra solo para que el inventario no lo confunda con el chat entre integrantes:

- **Qué existe en código** (únicamente en `origin/feat/chatbot-uriel-reacciones`): ruta `POST /api/asistente/consultar` con autenticación y roles 3, 7 y 4, límite local de 10 peticiones/minuto, llamada directa a Gemini mediante `GEMINI_API_KEY`, consultas de catálogo, clasificación de intenciones, seguimiento de contexto y presentación de resultados; componentes `AsistenteFlotante`, `UrielAvatar`, `ExpedienteChat` y `ResultadoVisualChat`; pruebas de presentación y formato (`backend/tests/asistentePresentacion.test.mjs`). No hay streaming, WebSocket ni persistencia de conversación del asistente.
- **Qué no está demostrado:** ejecución contra el proveedor externo, exactitud de respuestas, integración con la línea base, aprobación de alcance y uso real desde un entorno desplegado.
- **Decisiones pendientes:** integración de la rama, proveedor/modelo y configuración de credenciales, roles autorizados, tratamiento de expedientes personales, límites de uso y validación con datos reales (BR-28).
- **Complementos del chat también en desarrollo:** reacciones y catálogo de stickers de Uriel existen en esa misma rama (`backend/migrations/migrate-chat-club-reacciones.sql`, `shared/stickersUriel.js`, `backend/tests/chatClubStickers.test.mjs`). No están en la línea base `develop`; por eso no se incorporan a RF-44 a RF-48.

---

## 8. Anexos

### 8.1 Equivalencia de identificadores

Los identificadores RF-01 a RF-21 y US-01 a US-21 se conservan solo cuando permanece la capacidad común del SRS original, aunque se reformula su redacción y su estado. RF-16 y RF-17 se limitan a esa capacidad común: las capacidades añadidas reciben IDs nuevos o se remiten a RF-30/RF-31 y US-28. No se han reutilizado los criterios de aceptación genéricos del documento anterior.

| ID original | ID actual | Observación |
| --- | --- | --- |
| RF-01 / US-01 | RF-01 / US-01 | Se añade revalidación de sesión (RF-24, US-23). |
| RF-02 / US-02 | RF-02 / US-02 | El detalle expone enlace de ubicación; mapa interactivo queda parcial. |
| RF-03 / US-03 | RF-03 / US-03 | Se vincula al estado dinámico RF-20 y al catálogo RF-25. |
| RF-04 / US-04 | RF-04 / US-04 | Sin cambio de identificador. |
| RF-05 / US-05 | RF-05 / US-05 | Se separa la aprobación VIVE en RF-26/RF-27 y US-25. |
| RF-06 / US-06 | RF-06 / US-06 | Sin cambio de identificador. |
| RF-07 / US-07 | RF-07 / US-07 | Se precisa expiración on-read y en respuesta. |
| RF-08 / US-08 | RF-08 / US-08 | Sin cambio de identificador. |
| RF-09 / US-09 | RF-09 / US-09 | Se documenta matriz de permisos y decisión pendiente del rol 4. |
| RF-10 / US-10 | RF-10 / US-10 | Se separa acción protegida en RF-40/US-37. |
| RF-11 / US-11 | RF-11 / US-11 | Sin cambio de identificador. |
| RF-12 / US-12 | RF-12 / US-12 | Se incorpora validación de URL de portada. |
| RF-13 / US-13 | RF-13 / US-13 | Valor de indicadores pendiente de validación institucional. |
| RF-14 / US-14 | RF-14 / US-14 | «Carrera» se sustituye por licenciatura del catálogo. |
| RF-15 / US-15 | RF-15 / US-15 | Fuentes separadas ya presentes en código. |
| RF-16 / US-16 | RF-16 / US-16 | Se conserva solo la designación de vicepresidente por el responsable del club. La asignación administrativa de responsables que se había agrupado aquí se documenta como RF-43/US-40, sin equivalente en [F1]. |
| RF-17 / US-17 | RF-17 / US-17 | Se conserva solo la consulta de horarios semanales y ubicación. El mantenimiento directo declarado en el RF-17 original se sustituye por la propuesta y aprobación de RF-30/RF-31 y US-28. |
| RF-18 / US-18 | RF-18 / US-18 | Sin cambio de identificador. |
| RF-19 / US-19 | RF-19 / US-19 | Se excluyen SVG de nuevas cargas. |
| RF-20 / US-20 | RF-20 / US-20 | Prioridad de estados tomada de `backend/lib/estadoClub.js`. |
| RF-21 / US-21 | RF-21 / US-21 | Sin cambio de identificador. |
| Sin equivalente | RF-43 / US-40 | Asignación administrativa de responsables de club: actor distinto del de RF-16/US-16, por eso se separó con un ID nuevo. |
| Sin equivalente | RF-44 a RF-48 / US-41 y US-42 | Chat por club: existe en `develop` y figuraba como exclusión en el SRS original; se documenta como implementado en la línea base. |
| Sin equivalente | RF-49 a RF-64 / US-43 a US-59 | Capacidades auditadas en `develop@7cab0bc...`: actividades, Misiones, Trineo, perfil, preferencias, consentimiento legal, expediente, insignias, reportes, exportaciones, eventos del club, autosinscripción y dispositivo confiable. RF-64/US-59 se separaron de RF-55/US-50 por ser capacidades distintas. |
| Sin equivalente | RF-22 a RF-42 / US-22 a US-39 | Capacidades posteriores o precisiones nuevas; no se inventó un ID antiguo para ellas. |

### 8.2 Síntesis de la evolución desde el SRS original

| Tema | SRS v0.9.2 (julio de 2026) | Estado documentado ahora (noviembre de 2026) |
| --- | --- | --- |
| Roles | 5 roles; presidente como rol 2. | 7 roles; rol 2 `responsable_club`; rol 6 mural y rol 7 coordinación; etiquetas por categoría. |
| Arquitectura | SPA React + API Express + PostgreSQL; despliegue afirmado. | Misma base tecnológica; despliegue real pendiente de confirmación; migraciones manuales. |
| Reclutamiento | Postulación, convocatoria y oferta directas. | Se conserva el flujo y se añade aprobación VIVE, vencimiento de propuestas y horarios sujetos a revisión. |
| Asistencia | Lista de asistencia mencionada como evidencia de prueba. | Módulo completo con periodos, sesiones, estadísticas y permisos; vicepresidente excluido en V1. |
| Comunicación | Avisos y notificaciones; el chat figuraba entre las exclusiones. | Se añaden noticias con revisión de Rectoría, calendario académico, mural con QR y encuestas anónimas. La exclusión de chat quedó obsoleta: el chat por club existe en `develop` y se documenta como RF-44 a RF-48/US-41 y US-42 en la línea base. |
| Catálogo unificado y actividades | No aparecía en el SRS original como módulo de ediciones. | `develop` incorpora actividades, ediciones, inscripción, fotos, reacciones, Misiones y Trineo (RF-49 a RF-54, US-43 a US-49). |
| Perfil y reconocimientos | Perfil ausente; insignias no documentadas. | Preferencias (RF-55/US-50), consentimiento legal (RF-64/US-59), expediente e insignias (RF-56/RF-57, US-51/US-52). |
| Reportes y exportación | Solo padrón CSV en el SRS original. | Incidencias y exportación ejecutiva CSV/XLSX (RF-58/RF-59, US-53/US-54); no PDF en la exportación ejecutiva. |
| Inscripción y sesión | Asignación administrativa y login local/Microsoft. | Autosinscripción directa y dispositivo OTP recordado por 30 días (RF-62/RF-63, US-56/US-58). |
| Chatbot | Sin registro en el SRS original. | Uriel existe solo en una rama de desarrollo, con dependencia de proveedor externo; se registra en §7.2 como «en desarrollo», sin RF ni US. |
| Seguridad | Controles descritos de forma general; sin suite formal. | Revalidación por request, TLS verificado, rate limits, cabeceras, errores genéricos y numerosas pruebas unitarias/de ruta; verificaciones en producción pendientes. |
| Pruebas | 21 casos «Aprobado (registro manual)». | Pruebas automatizadas existentes en `develop`; las ejecutadas el 30 de noviembre corrieron en `feat/T-01-Estandarizacion-de-roles@4238a76`, no sobre `develop@7cab0bc...`. Ninguna contra entorno desplegado. |
| Meta del 30 % | No aparece en [F1]. Según [F8], el entonces rector la planteó como referencia de adopción del sistema: 30 % del alumnado de Campus Campeche usando Clubs UNID. | Se conserva solo como antecedente histórico. No es una meta de participación en clubes, no consta aprobada como meta institucional vigente y el sistema no la calcula. |
| Antecedentes iniciales | [F1] recoge funciones, no las necesidades iniciales. [F8] registra sugerencias, expedientes, difusión, inscripción, seguimiento, noticias, eventos y métricas. | El expediente sí está implementado en `develop` (RF-56/US-51). No hay módulo propio de sugerencias; solo la categoría dentro de RF-58/US-53. Las demás necesidades están en la matriz. |
| Representación institucional | Entrevista con coordinadora e interés del entonces rector. | Beneficiario actual: UNID Campus Campeche; representante pendiente de designación; el rector se conserva solo como antecedente, sin atribuirle aprobación vigente. |

### 8.3 Registro de verificaciones ejecutadas

**Contexto de las ejecuciones.** Las pruebas de la tabla se ejecutaron el 30 de noviembre de 2026 desde la raíz del repositorio, en la rama **`feat/T-01-Estandarizacion-de-roles`**, commit **`4238a76425fb86e5cde4f3e5c93953baa611f3a9`**. **No se ejecutaron sobre `develop@7cab0bc7bfa1df04423dcdb20aa3b8cd18598601`**, que es la línea base funcional de este SRS. Fueron comprobaciones locales: sin conexión a bases de datos remotas, sin arrancar servidores y sin modificar archivos del producto. No se ejecutaron migraciones, seed ni pruebas de integración que requieran PostgreSQL.

| Comando | Resultado observado |
| --- | --- |
| `npm run lint` | Salida 0 (sin errores de ESLint). |
| `npm test` | 17/17 pruebas superadas (`src/utils/otpAcceso.test.js`, `src/utils/nombreOtp.test.js`, `src/utils/reintentosHttp.test.js`). |
| `npm run test:calendario` | 19/19 pruebas superadas (periodos, fechas académicas y permisos). |
| `npm run test:mural` | 10/10 pruebas superadas (mural, QR y permisos de edición). |
| En `backend/`: `node --test tests/validarId.test.mjs tests/notificacionPermisos.test.mjs tests/authRevalidacion.test.mjs tests/responsablesAutorizacion.test.mjs tests/historialesFiltros.test.mjs tests/schemaArranque.test.mjs` | 71/71 pruebas superadas: validación de IDs (12), matriz de notificaciones (16), revalidación de sesión (11), autorización de responsables (14), filtros de historial (14) y arranque no destructivo (4). Los mensajes de error vistos en la consola corresponden a fallos simulados por las propias pruebas. |
| `git status --short` antes y después | Sin cambios en archivos versionados; únicamente `PLAN-PORTAL-CAMPUS.md` permaneció como archivo sin seguimiento preexistente. |

**Pruebas solo localizadas en `develop@7cab0bc...`:** las pruebas citadas en la matriz con prefijo `develop:` se localizaron por inspección del commit de referencia, pero **no se ejecutaron en esta revisión**. Su presencia se registra como «existe», no como resultado obtenido.

**Verificaciones pendientes / no ejecutadas:** `npm run build`, `npm run test:permisos-horarios`, `backend/tests/pbi12-13.integration.test.js`, `backend/tests/noticias.integration.test.js`, `backend/tests/rateLimit.test.mjs` (incluye el caso de 50 usuarios con la misma IP citado en US-38), `backend/tests/notificacionesRuta.test.mjs`, `backend/tests/securityHeaders.test.mjs`, `backend/tests/errorHandler.test.mjs`, el resto de pruebas de `backend/`, todas las pruebas propias de `develop`, pruebas en navegador, peticiones HTTP a entornos desplegados, migraciones y seed. Por tanto, no se afirma que esas verificaciones hayan pasado.

### 8.4 Notas de integridad y procedencia

- El SRS original ([F1]) y el contexto histórico proporcionado por el equipo ([F8], sin archivo disponible) se usaron como fuentes de antecedentes; sus afirmaciones de aprobación, entrevistas, resultados manuales y despliegue no se heredaron como hechos vigentes. En particular, la referencia del 30 % se atribuye al acercamiento con el entonces rector y se trata como meta histórica de adopción, no como meta institucional vigente ni de participación en clubes.
- Las afirmaciones de implementación se apoyan en rutas concretas de la línea base `develop@7cab0bc...`, citadas con el prefijo `develop:`. Las capacidades de otras ramas se citan con su prefijo y se marcan «Solo en otra rama» o «en desarrollo» (BR-27 y BR-28). Las afirmaciones de prueba distinguen entre «archivo existe», «prueba ejecutada» y «sin ejecución conocida».
- No se reprodujeron credenciales, secretos, tokens ni datos personales de archivos del proyecto. Los nombres del equipo se incluyen únicamente porque forman parte de la portada solicitada.
- No se inventaron entrevistas, aprobaciones institucionales, métricas, fechas de compromiso ni resultados de prueba.
- Cuando una pantalla o ruta aislada no permitió confirmar un flujo completo, el elemento se marcó como parcial o pendiente de verificación.
- Este documento es un borrador revisable; requiere revisión del equipo y, cuando se designe, del representante institucional de UNID Campus Campeche.

