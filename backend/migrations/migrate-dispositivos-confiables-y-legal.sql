-- Recuperación para bases locales creadas antes del acceso OTP / consentimiento
-- legal. `schema.sql` documenta estas tablas pero NO se ejecuta al arrancar el
-- backend (migrate.js es manual), por lo que una BD antigua se queda sin ellas.
--
-- `revocarConfianzaDeDispositivo()` consulta `dispositivos_confiables` en cada
-- login con cabecera X-Client-Device; si la tabla no existe, el login responde
-- 500. Esta migración sólo CREA tablas (no borra ni altera datos existentes),
-- es idempotente y se ejecuta en una transacción.
--
-- Aplicar:
--   node --input-type=module -e "import fs from 'node:fs'; import pool from './db.js'; await pool.query(fs.readFileSync('./migrations/migrate-dispositivos-confiables-y-legal.sql','utf8')); await pool.end();"

BEGIN;

CREATE TABLE IF NOT EXISTS dispositivos_confiables (
    id_dispositivo BIGSERIAL PRIMARY KEY,
    id_usuario INT NOT NULL REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    hash_dispositivo VARCHAR(64) NOT NULL UNIQUE,
    token_hash VARCHAR(64) NOT NULL,
    generacion VARCHAR(64),
    creado_en TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ultimo_uso TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expira_en TIMESTAMPTZ NOT NULL,
    revocado_en TIMESTAMPTZ,
    token_hash_anterior VARCHAR(64),
    token_anterior_expira_en TIMESTAMPTZ,
    CONSTRAINT chk_dispositivo_hash CHECK (hash_dispositivo ~ '^[a-f0-9]{64}$'),
    CONSTRAINT chk_dispositivo_token_hash CHECK (token_hash ~ '^[a-f0-9]{64}$'),
    CONSTRAINT chk_dispositivo_generacion
        CHECK (generacion IS NULL OR generacion ~ '^[a-f0-9]{64}$'),
    CONSTRAINT chk_dispositivo_token_hash_anterior
        CHECK (token_hash_anterior IS NULL OR token_hash_anterior ~ '^[a-f0-9]{64}$'),
    CONSTRAINT chk_dispositivo_gracia_token_anterior CHECK (
        (token_hash_anterior IS NULL AND token_anterior_expira_en IS NULL)
        OR
        (token_hash_anterior IS NOT NULL AND token_anterior_expira_en IS NOT NULL)
    )
);

ALTER TABLE dispositivos_confiables
    ADD COLUMN IF NOT EXISTS generacion VARCHAR(64),
    ADD COLUMN IF NOT EXISTS token_hash_anterior VARCHAR(64),
    ADD COLUMN IF NOT EXISTS token_anterior_expira_en TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_dispositivos_confiables_usuario
    ON dispositivos_confiables (id_usuario, expira_en);

CREATE TABLE IF NOT EXISTS aceptaciones_legales (
    id_usuario INT NOT NULL REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    documento VARCHAR(20) NOT NULL,
    version VARCHAR(20) NOT NULL,
    aceptado_en TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id_usuario, documento),
    CONSTRAINT chk_legal_documento CHECK (documento IN ('terminos', 'privacidad'))
);

COMMIT;
