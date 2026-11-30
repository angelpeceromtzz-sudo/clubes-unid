-- Agrega el cuatrimestre como dato del perfil del alumno, capturado en el onboarding.
ALTER TABLE usuarios
  ADD COLUMN IF NOT EXISTS cuatrimestre INT;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'chk_usuario_cuatrimestre'
  ) THEN
    ALTER TABLE usuarios
      ADD CONSTRAINT chk_usuario_cuatrimestre
      CHECK (cuatrimestre IS NULL OR cuatrimestre BETWEEN 1 AND 9);
  END IF;
END $$;
