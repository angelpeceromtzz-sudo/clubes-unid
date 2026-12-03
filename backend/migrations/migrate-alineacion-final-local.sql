-- Cierre de alineación de la BD local con schema.sql tras aplicar las
-- migraciones administradas. Sólo agrega objetos que faltaban; no borra nada.

BEGIN;

ALTER TABLE diapositivas_hero
    ADD COLUMN IF NOT EXISTS url_imagen_movil VARCHAR(500);

CREATE INDEX IF NOT EXISTS idx_eventos_clubes_fecha
    ON eventos_clubes (id_club, fecha_evento, hora_evento, id_evento_club);
CREATE INDEX IF NOT EXISTS idx_formularios_alumno ON formularios (id_alumno);
CREATE INDEX IF NOT EXISTS idx_inscripciones_club ON inscripciones (id_club);

COMMIT;
