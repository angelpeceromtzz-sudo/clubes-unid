import pool from '../db.js';
import { obtenerDatosAlumno } from './asistenteExpediente.js';
import { tieneExpedienteEstudiantil } from '../constants/roles.js';

export async function obtenerFichaUsuario(usuario) {
  const base = {
    id: usuario.id_usuario,
    nombre: usuario.nombre_completo,
    rol: usuario.rol,
    cuenta_activa: usuario.cuenta_activa,
    correo: usuario.correo_institucional,
  };
  const expediente = tieneExpedienteEstudiantil(usuario.id_rol) ? await obtenerDatosAlumno(usuario.id_usuario) : null;
  if (usuario.id_rol === 1) return { ...base, expediente };
  const clubes = await pool.query(`SELECT nombre_club, CASE WHEN id_responsable_club = $1 THEN 'responsable' ELSE 'vicepresidente' END AS relacion FROM clubes WHERE id_responsable_club = $1 OR id_vicepresidente = $1 ORDER BY nombre_club LIMIT 30`, [usuario.id_usuario]);
  return { ...base, ...(expediente ? { expediente } : {}), clubes_a_cargo: clubes.rows };
}
