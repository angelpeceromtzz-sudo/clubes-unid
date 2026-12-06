-- Avisos de apertura de convocatorias de inscripción.
-- No modifica ni elimina filas existentes: solo crea dos tablas nuevas y
-- sus índices. La suscripción es por club (N:M de preferencias del alumno) y
-- el control de envíos garantiza un aviso por ciclo, usuario y tipo.

CREATE TABLE IF NOT EXISTS usuario_clubes_convocatorias (
    id_usuario INT NOT NULL REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    id_club INT NOT NULL REFERENCES clubes(id_club) ON DELETE CASCADE,
    fecha_preferencia TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id_usuario, id_club)
);

CREATE INDEX IF NOT EXISTS idx_usuario_clubes_convocatorias_club
    ON usuario_clubes_convocatorias(id_club);

ALTER TABLE usuario_clubes_convocatorias ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS convocatorias_avisos_enviados (
    id_convocatoria_inscripcion INT NOT NULL,
    id_club INT NOT NULL,
    id_usuario INT NOT NULL REFERENCES usuarios(id_usuario) ON DELETE CASCADE,
    tipo_aviso VARCHAR(20) NOT NULL,
    fecha_envio TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id_convocatoria_inscripcion, id_usuario, tipo_aviso),
    CONSTRAINT chk_aviso_convocatoria_tipo CHECK (tipo_aviso IN ('programada', 'manana', 'abierta')),
    CONSTRAINT fk_aviso_convocatoria_ciclo
      FOREIGN KEY (id_convocatoria_inscripcion, id_club)
      REFERENCES convocatorias_inscripcion(id_convocatoria_inscripcion, id_club)
      ON DELETE CASCADE
);

ALTER TABLE convocatorias_avisos_enviados ENABLE ROW LEVEL SECURITY;
