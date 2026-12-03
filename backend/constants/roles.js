export const ROL_ALUMNO = 1;
export const ROL_RESPONSABLE_CLUB = 2;
export const ROL_ADMIN = 3;
export const ROL_RECTORIA = 4;
export const ROL_VICEPRESIDENTE = 5;
export const ROL_RESPONSABLE_MURAL = 6;
export const ROL_COORDINACION = 7;

export const ROLES_CON_EXPEDIENTE = Object.freeze([ROL_ALUMNO, ROL_RESPONSABLE_CLUB, ROL_VICEPRESIDENTE, ROL_RESPONSABLE_MURAL]);
export const tieneExpedienteEstudiantil = rol => ROLES_CON_EXPEDIENTE.includes(Number(rol));
