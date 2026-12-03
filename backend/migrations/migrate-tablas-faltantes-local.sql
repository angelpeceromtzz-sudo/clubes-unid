-- Recuperación de la BD local: crea las tablas definidas en schema.sql que
-- faltaban por no ejecutarse migraciones al arrancar el backend.
--
-- Sólo CREATE TABLE / CREATE INDEX IF NOT EXISTS. No borra ni modifica datos.
-- No incluye `schema_migrations` (ledger: se decide por separado).
-- Transaccional: si alguna sentencia falla, no queda una migración a medias.

BEGIN;

CREATE TABLE IF NOT EXISTS avisos_reacciones (
    id_aviso INT NOT NULL REFERENCES avisos_clubes(id_aviso) ON DELETE CASCADE,
    id_usuario INT NOT NULL REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    reaccion VARCHAR(10) NOT NULL CHECK (reaccion IN ('like', 'love', 'clap')),
    creado_en TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id_aviso, id_usuario)
);

CREATE TABLE IF NOT EXISTS eventos_clubes (
    id_evento_club SERIAL PRIMARY KEY,
    id_club INT NOT NULL REFERENCES clubes(id_club) ON DELETE CASCADE,
    id_autor INT NOT NULL REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    titulo VARCHAR(150) NOT NULL,
    descripcion TEXT NOT NULL,
    fecha_evento DATE NOT NULL,
    fecha_fin_evento DATE,
    hora_evento TIME,
    lugar_evento VARCHAR(200),
    fecha_creacion TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_evento_club_titulo CHECK (char_length(trim(titulo)) > 0),
    CONSTRAINT chk_evento_club_descripcion CHECK (char_length(trim(descripcion)) > 0),
    CONSTRAINT chk_evento_club_fechas CHECK (fecha_fin_evento IS NULL OR fecha_fin_evento >= fecha_evento)
);

CREATE TABLE IF NOT EXISTS insignias (
  id_insignia    BIGSERIAL PRIMARY KEY,
  nombre         VARCHAR(60)  NOT NULL,
  descripcion    VARCHAR(500),
  imagen         VARCHAR(255),
  activa         BOOLEAN      NOT NULL DEFAULT TRUE,
  creada_en      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  actualizada_en TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS expediente_reconocimientos (
    id_reconocimiento BIGSERIAL PRIMARY KEY,
    id_usuario INT NOT NULL REFERENCES usuarios(id_usuario) ON DELETE RESTRICT,
    id_edicion INT REFERENCES actividades_ediciones(id_edicion) ON DELETE SET NULL,
    tipo_actividad VARCHAR(20) NOT NULL,
    nombre_actividad VARCHAR(160) NOT NULL,
    nombre_edicion VARCHAR(160) NOT NULL,
    anio SMALLINT NOT NULL,
    insignia_key VARCHAR(120),
    id_insignia BIGINT REFERENCES insignias(id_insignia) ON DELETE SET NULL,
    oculta BOOLEAN NOT NULL DEFAULT FALSE,
    otorgada_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Chat de clubes (el orden importa: los demás referencian club_chat_mensajes).
CREATE TABLE IF NOT EXISTS club_chat_mensajes (
    id_mensaje BIGSERIAL PRIMARY KEY,
    id_club INT NOT NULL REFERENCES clubes(id_club) ON DELETE CASCADE,
    id_autor INT NOT NULL REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    contenido VARCHAR(400) NOT NULL,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    editado_en TIMESTAMPTZ,
    eliminado BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX IF NOT EXISTS idx_club_chat_mensajes_lista ON club_chat_mensajes(id_club, id_mensaje DESC);
CREATE INDEX IF NOT EXISTS idx_club_chat_mensajes_autor ON club_chat_mensajes(id_club, id_autor, creado_en DESC);

CREATE TABLE IF NOT EXISTS club_chat_reacciones (
    id_mensaje BIGINT NOT NULL REFERENCES club_chat_mensajes(id_mensaje) ON DELETE CASCADE,
    id_usuario INT NOT NULL REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    emoji VARCHAR(8) NOT NULL,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (id_mensaje, id_usuario, emoji),
    CONSTRAINT chk_club_chat_reaccion_emoji CHECK (emoji IN ('👍', '❤️', '😂', '🎉', '👏', '😮', '😢', '🔥', '🐺', '✨', '💙', '🙌'))
);

CREATE INDEX IF NOT EXISTS idx_club_chat_reacciones_mensaje ON club_chat_reacciones(id_mensaje);

CREATE TABLE IF NOT EXISTS club_chat_menciones (
    id_mensaje BIGINT NOT NULL REFERENCES club_chat_mensajes(id_mensaje) ON DELETE CASCADE,
    id_usuario INT NOT NULL REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    PRIMARY KEY (id_mensaje, id_usuario)
);

CREATE TABLE IF NOT EXISTS club_chat_fijados (
    id_mensaje BIGINT PRIMARY KEY REFERENCES club_chat_mensajes(id_mensaje) ON DELETE CASCADE,
    id_fijado_por INT NOT NULL REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS club_chat_silencios (
    id_club INT NOT NULL REFERENCES clubes(id_club) ON DELETE CASCADE,
    id_usuario INT NOT NULL REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    id_moderador INT NOT NULL REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    silenciado_hasta TIMESTAMPTZ,
    PRIMARY KEY (id_club, id_usuario)
);

CREATE TABLE IF NOT EXISTS club_chat_presencia (
    id_club INT NOT NULL REFERENCES clubes(id_club) ON DELETE CASCADE,
    id_usuario INT NOT NULL REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    ultima_actividad TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    escribiendo_hasta TIMESTAMPTZ,
    PRIMARY KEY (id_club, id_usuario)
);

CREATE TABLE IF NOT EXISTS club_chat_lecturas (
    id_club INT NOT NULL REFERENCES clubes(id_club) ON DELETE CASCADE,
    id_usuario INT NOT NULL REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    ultimo_mensaje_id BIGINT NOT NULL DEFAULT 0,
    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (id_club, id_usuario)
);

CREATE TABLE IF NOT EXISTS club_chat_notificaciones (
    id_notificacion INT PRIMARY KEY REFERENCES notificaciones(id_notificacion) ON DELETE CASCADE,
    id_mensaje BIGINT NOT NULL REFERENCES club_chat_mensajes(id_mensaje) ON DELETE CASCADE,
    id_destinatario INT NOT NULL REFERENCES usuarios(id_usuario) ON DELETE CASCADE
);

-- Claves compuestas que exigen las FK de formulario_respuestas_extra.
CREATE UNIQUE INDEX IF NOT EXISTS uq_formularios_formulario_club
    ON formularios (id_formulario, id_club);
CREATE UNIQUE INDEX IF NOT EXISTS uq_club_preguntas_pregunta_club
    ON club_formulario_preguntas(id_pregunta, id_club);

CREATE TABLE IF NOT EXISTS formulario_respuestas_extra (
    id_formulario INT NOT NULL,
    id_pregunta INT NOT NULL,
    id_club INT NOT NULL,
    etiqueta_snapshot VARCHAR(200) NOT NULL,
    tipo_snapshot VARCHAR(30) NOT NULL
        CONSTRAINT chk_formulario_respuesta_tipo_snapshot CHECK (tipo_snapshot IN ('texto', 'textarea', 'numero', 'seleccion', 'fecha')),
    configuracion_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
    respuesta JSONB NOT NULL,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id_formulario, id_pregunta),
    CONSTRAINT fk_respuesta_extra_formulario_club
        FOREIGN KEY (id_formulario, id_club)
        REFERENCES formularios(id_formulario, id_club) ON DELETE RESTRICT,
    CONSTRAINT fk_respuesta_extra_pregunta_club
        FOREIGN KEY (id_pregunta, id_club)
        REFERENCES club_formulario_preguntas(id_pregunta, id_club) ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS reportes (
    id_reporte SERIAL PRIMARY KEY,
    folio VARCHAR(32) UNIQUE NOT NULL,
    tipo VARCHAR(80) NOT NULL,
    modulo VARCHAR(160) NOT NULL,
    descripcion TEXT NOT NULL,
    pasos TEXT,
    importancia VARCHAR(20) NOT NULL,
    correo_contacto VARCHAR(160) NOT NULL,
    captura_url TEXT,
    estado VARCHAR(30) NOT NULL DEFAULT 'Pendiente',
    id_usuario INT REFERENCES usuarios(id_usuario) ON DELETE SET NULL,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    notas_admin TEXT,
    resuelto_en TIMESTAMPTZ,
    CONSTRAINT chk_reportes_importancia CHECK (importancia IN ('Bajo', 'Medio', 'Alto', 'Crítico')),
    CONSTRAINT chk_reportes_estado CHECK (estado IN ('Pendiente', 'En revisión', 'Resuelto', 'Cerrado'))
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_reportes_folio ON reportes(folio);
CREATE INDEX IF NOT EXISTS idx_reportes_estado ON reportes(estado);
CREATE INDEX IF NOT EXISTS idx_reportes_creado_en ON reportes(creado_en DESC);

COMMIT;
