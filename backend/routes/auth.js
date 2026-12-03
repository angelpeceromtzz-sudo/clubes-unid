import { Router } from 'express';
import bcrypt from 'bcryptjs';
import axios from 'axios';
import pool from '../db.js';
import { authenticate, requireRole } from '../middleware/auth.js';
import { ROL_ALUMNO, ROL_ADMIN, ROL_COORDINACION, ROL_RESPONSABLE_CLUB, ROL_RECTORIA, ROL_RESPONSABLE_MURAL } from '../constants/roles.js';
import { generarToken } from '../lib/jwt.js';
import { idDispositivoDesdeReq, revocarConfianzaDeDispositivo } from '../lib/dispositivosConfiables.js';
import {
  limitadorLoginLocalIp,
  limitadorLoginLocalCuenta,
  limitadorLoginMicrosoft,
  limitadorRegistro,
} from '../lib/rateLimits.js';
import otpRouter from './otp.js';

const router = Router();

// Acceso alternativo por código OTP. No reemplaza ni modifica los flujos
// existentes de Microsoft ni de correo/contraseña.
router.use('/otp', otpRouter);

// Doble límite (H5a): por IP (protege contra fuerza bruta distribuida desde
// una máquina) y por cuenta (correo del body, normalizado; evita el ataque a
// una cuenta concreta sin castigar al resto del NAT del campus).
router.post('/login-local', limitadorLoginLocalIp, limitadorLoginLocalCuenta, async (req, res) => {
  try {
    const { correo, contrasena } = req.body;

    if (!correo || !contrasena) {
      return res.status(400).json({ error: 'Correo y contraseña son obligatorios' });
    }
    // T-034: evita hashes costosos (bcrypt) con entradas enormes.
    if (typeof contrasena !== 'string' || contrasena.length > 128) {
      return res.status(400).json({ error: 'Credenciales inválidas' });
    }

    // El correo se normaliza antes de comparar: en la base está en minúsculas
    // y el alumno lo escribe como le da la gana.
    const correoLimpio = correo.toLowerCase().trim();

    const result = await pool.query(
      `SELECT u.id_usuario, u.nombre_completo, u.correo_institucional,
              u.institutional_id, u.password_hash, u.id_rol, u.deleted_at,
              u.id_licenciatura, r.nombre_rol as rol
       FROM usuarios u
       JOIN cat_roles r ON r.id_rol = u.id_rol
       WHERE lower(btrim(u.correo_institucional)) = $1`,
      [correoLimpio],
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const user = result.rows[0];

    // Cuenta desactivada (soft-delete): no se emite token. Mismo mensaje que
    // una contraseña incorrecta para no revelar el estado de la cuenta.
    if (user.deleted_at) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    if (!user.password_hash) {
      return res.status(401).json({ error: 'Esta cuenta usa inicio de sesión con Microsoft' });
    }

    const passwordMatch = await bcrypt.compare(contrasena, user.password_hash);
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    const dispositivoConfiableRevocado = await revocarConfianzaDeDispositivo(idDispositivoDesdeReq(req));
    const token = generarToken(user);

    res.json({
      token,
      user: {
        id_usuario: user.id_usuario,
        nombre_completo: user.nombre_completo,
        correo_institucional: user.correo_institucional,
        institutional_id: user.institutional_id,
        id_rol: user.id_rol,
        id_licenciatura: user.id_licenciatura ?? null,
        rol: user.rol,
      },
      dispositivo_confiable_revocado: dispositivoConfiableRevocado,
    });
  } catch (err) {
    console.error('Error en login-local:', err);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Cada intento dispara una llamada saliente a Microsoft Graph: el límite por
// IP frena la amplificación de coste (H5a).
router.post('/login-microsoft', limitadorLoginMicrosoft, async (req, res) => {
  try {
    const { accessToken } = req.body;

    if (!accessToken) {
      return res.status(400).json({ error: 'Access token de Microsoft es obligatorio' });
    }

    let graphData;
    try {
      const response = await axios.get('https://graph.microsoft.com/v1.0/me', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      graphData = response.data;
    } catch {
      return res.status(401).json({ error: 'Token de Microsoft inválido o expirado' });
    }

    const microsoftId = graphData.id;
    const nombre = graphData.displayName || 'Usuario Microsoft';
    const correo = (graphData.mail || graphData.userPrincipalName || '').toLowerCase().trim();
    const userPrincipalName = graphData.userPrincipalName || '';

    if (!correo) {
      return res.status(400).json({ error: 'No se pudo obtener el correo desde Microsoft' });
    }

    // El ID institucional es la parte local del UPN (ej: "00906641" de
    // "00906641@red.unid.mx"). Uso userPrincipalName en vez de mail porque
    // mail puede venir null o ser distinto del UPN. Si el UPN no tiene @
    // (caso raro) devuelvo null para no guardar basura — dos strings vacíos
    // sí chocan en el UNIQUE constraint, dos null no.
    const institutionalId = (userPrincipalName && userPrincipalName.includes('@'))
      ? userPrincipalName.split('@')[0]
      : null;

    const ADMIN_CORREO = process.env.ADMIN_CORREO;
    // Permite varios correos separados por coma: "a@x.com,b@x.com"
    const correosCoordinacion = (process.env.COORDINACION_CORREO || '')
      .split(',')
      .map((c) => c.trim().toLowerCase())
      .filter(Boolean);
    let idRol = 1;

    const esAdmin = correo === ADMIN_CORREO;
    const esCoordinacion = correosCoordinacion.includes(correo);

    if (esAdmin) {
      const adminResult = await pool.query(
        `SELECT id_rol FROM cat_roles WHERE nombre_rol = 'admin'`,
      );
      idRol = adminResult.rows.length > 0 ? adminResult.rows[0].id_rol : 3;
    } else if (esCoordinacion) {
      const coordResult = await pool.query(
        `SELECT id_rol FROM cat_roles WHERE nombre_rol = 'coordinacion'`,
      );
      idRol = coordResult.rows.length > 0 ? coordResult.rows[0].id_rol : 7;
    }

    // Busco primero por microsoft_id (el GUID de Entra no cambia nunca).
    // Si no lo encuentro, busco por correo_institucional para cubrir el
    // caso de un usuario local que inició sesión con Microsoft por primera
    // vez — en ese escenario el microsoft_id aún es null en la DB.
    let existing = await pool.query(
      `SELECT u.id_usuario, u.nombre_completo, u.correo_institucional,
              u.id_rol, r.nombre_rol as rol, u.institutional_id, u.deleted_at, u.id_licenciatura
       FROM usuarios u
       JOIN cat_roles r ON r.id_rol = u.id_rol
       WHERE u.microsoft_id = $1`,
      [microsoftId],
    );

    if (existing.rows.length === 0) {
      existing = await pool.query(
        `SELECT u.id_usuario, u.nombre_completo, u.correo_institucional,
                u.id_rol, r.nombre_rol as rol, u.institutional_id, u.deleted_at, u.id_licenciatura
         FROM usuarios u
         JOIN cat_roles r ON r.id_rol = u.id_rol
         WHERE lower(btrim(u.correo_institucional)) = $1`,
        [correo],
      );
    }

    let user;

    if (existing.rows.length === 0) {
      const insertResult = await pool.query(
        `INSERT INTO usuarios (nombre_completo, correo_institucional, microsoft_id, institutional_id, id_rol, last_login)
         VALUES ($1, $2, $3, $4, $5, NOW())
         RETURNING id_usuario, nombre_completo, correo_institucional, id_rol, institutional_id`,
        [nombre, correo, microsoftId, institutionalId, idRol],
      );

      const rolResult = await pool.query(
        `SELECT nombre_rol FROM cat_roles WHERE id_rol = $1`,
        [idRol],
      );

      user = {
        ...insertResult.rows[0],
        rol: rolResult.rows[0]?.nombre_rol || 'alumno',
      };
    } else {
      const row = existing.rows[0];

      // Si la cuenta está desactivada, no la reactivo automáticamente.
      // Prefiero que el admin decida cuándo reactivar manualmente con
      // el endpoint PATCH /:id/reactivar, así evitamos que alguien que
      // fue eliminado por una razón específica vuelva a entrar solo
      // porque Microsoft lo autentica.
      if (row.deleted_at) {
        return res.status(403).json({
          error: 'Cuenta desactivada. Contacta al administrador.',
        });
      }

      // Actualizo los datos que Microsoft me dio. Uso COALESCE en
      // microsoft_id para no pisarlo si ya existe (en usuarios que
      // encontré por correo pero aún no tenían microsoft_id asignado).
      // En institutional_id usé COALESCE al revés: si Microsoft no
      // devuelve UPN (institutionalId = null), conservo el que ya
      // tenía guardado en la DB para no borrarlo accidentalmente.
      await pool.query(
        `UPDATE usuarios SET
           nombre_completo = $1,
           microsoft_id = COALESCE(microsoft_id, $2),
           institutional_id = COALESCE($3, institutional_id),
           last_login = NOW()
         WHERE id_usuario = $4`,
        [nombre, microsoftId, institutionalId, row.id_usuario],
      );

      const esCorreoEspecial = esAdmin || esCoordinacion;
      if (esCorreoEspecial && row.id_rol !== idRol) {
        await pool.query(
          `UPDATE usuarios SET id_rol = $1 WHERE id_usuario = $2`,
          [idRol, row.id_usuario],
        );

        row.id_rol = idRol;
        const rolResult = await pool.query(
          `SELECT nombre_rol FROM cat_roles WHERE id_rol = $1`,
          [idRol],
        );
        row.rol = rolResult.rows[0]?.nombre_rol || row.rol;
      } else if (!row.rol) {
        const rolResult = await pool.query(
          `SELECT nombre_rol FROM cat_roles WHERE id_rol = $1`,
          [row.id_rol],
        );
        row.rol = rolResult.rows[0]?.nombre_rol || 'alumno';
      }

      // Si Microsoft no envió UPN (institutionalId = null), me quedo
      // con el que ya tenía la fila en la DB.
      user = {
        id_usuario: row.id_usuario,
        nombre_completo: nombre,
        correo_institucional: row.correo_institucional,
        institutional_id: institutionalId || row.institutional_id,
        id_rol: row.id_rol,
        id_licenciatura: row.id_licenciatura ?? null,
        rol: row.rol,
      };
    }

    const dispositivoConfiableRevocado = await revocarConfianzaDeDispositivo(idDispositivoDesdeReq(req));
    const token = generarToken(user);

    res.json({
      token,
      user: {
        id_usuario: user.id_usuario,
        nombre_completo: user.nombre_completo,
        correo_institucional: user.correo_institucional,
        institutional_id: user.institutional_id,
        id_rol: user.id_rol,
        id_licenciatura: user.id_licenciatura ?? null,
        rol: user.rol,
      },
      dispositivo_confiable_revocado: dispositivoConfiableRevocado,
    });
  } catch (err) {
    console.error('Error en login-microsoft:', err);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Crear usuario (solo admin)
// El límite por IP va antes de authenticate: también frena inundaciones de
// peticiones sin sesión válida contra esta ruta.
router.post('/register', limitadorRegistro, authenticate, requireRole(ROL_ADMIN, ROL_COORDINACION), async (req, res) => {
  try {
    const { nombre_completo, correo_institucional, contrasena, id_rol, password } = req.body;

    if (!nombre_completo || !correo_institucional || !contrasena) {
      return res.status(400).json({ error: 'nombre_completo, correo_institucional y contrasena son obligatorios' });
    }

    const ADMIN_SECRET = process.env.ADMIN_SECRET;
    if (!ADMIN_SECRET || password !== ADMIN_SECRET) {
      return res.status(403).json({ error: 'Contraseña de administrador incorrecta' });
    }

    // Validaciones de longitud y caracteres
    if (nombre_completo.trim().length > 60) {
      return res.status(400).json({ error: 'El nombre no puede exceder 60 caracteres' });
    }
    if (!/^[\p{L}\s]+$/u.test(nombre_completo.trim())) {
      return res.status(400).json({ error: 'El nombre solo permite letras y espacios' });
    }

    const correoLimpio = correo_institucional.toLowerCase().trim();
    if (correoLimpio.length > 30) {
      return res.status(400).json({ error: 'El correo no puede exceder 30 caracteres' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correoLimpio)) {
      return res.status(400).json({ error: 'Correo institucional inválido' });
    }

    if (contrasena.length > 64) {
      return res.status(400).json({ error: 'La contraseña no puede exceder 64 caracteres' });
    }
    if (!/^[A-Za-z0-9]+$/.test(contrasena)) {
      return res.status(400).json({ error: 'La contraseña solo permite letras y números' });
    }

    if (id_rol != null && ![ROL_ALUMNO, ROL_RESPONSABLE_CLUB, ROL_RECTORIA, ROL_RESPONSABLE_MURAL, ROL_COORDINACION].includes(id_rol)) {
      return res.status(400).json({ error: 'Rol inválido' });
    }

    const existe = await pool.query(
      'SELECT id_usuario FROM usuarios WHERE lower(btrim(correo_institucional)) = $1',
      [correoLimpio],
    );
    if (existe.rows.length > 0) {
      return res.status(409).json({ error: 'El correo ya está registrado' });
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(contrasena, salt);
    const rolFinal = id_rol || 1;

    const result = await pool.query(
      `INSERT INTO usuarios (nombre_completo, correo_institucional, password_hash, id_rol)
       VALUES ($1, $2, $3, $4)
       RETURNING id_usuario, nombre_completo, correo_institucional, id_rol`,
      [nombre_completo.trim(), correoLimpio, password_hash, rolFinal],
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505' && err.constraint === 'uq_usuarios_correo_normalizado') {
      return res.status(409).json({ error: 'El correo ya está registrado' });
    }
    console.error('Error al registrar usuario:', err);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Devuelve el perfil del usuario autenticado con su club actual
router.get('/me', authenticate, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT u.id_usuario, u.nombre_completo, u.correo_institucional,
              u.institutional_id, u.id_rol, r.nombre_rol as rol,
              u.id_licenciatura, u.cuatrimestre, u.fecha_nacimiento, u.biografia,
              u.fecha_nacimiento_publica, u.telefono_celular, u.telefono_publico,
              u.facebook_url, u.x_url, u.instagram_url, u.sitio_web_url, u.intereses_publicos,
              (SELECT l.nombre FROM cat_licenciaturas l WHERE l.id_licenciatura = u.id_licenciatura) AS licenciatura,
              COALESCE(cp.id_club, cv.id_club, i.id_club) AS id_club,
              COALESCE(cp.nombre_club, cv.nombre_club, c.nombre_club) AS nombre_club,
              COALESCE(cp.categoria, cv.categoria, c.categoria) AS categoria,
              COALESCE(cp.cupo_maximo, cv.cupo_maximo, c.cupo_maximo) AS cupo_maximo,
              cp.id_responsable_club,
              cv.id_vicepresidente
       FROM usuarios u
       JOIN cat_roles r ON r.id_rol = u.id_rol
       LEFT JOIN clubes_operativos cp ON cp.id_responsable_club = u.id_usuario AND cp.id_estatus_club<>3 AND cp.estado_publicacion<>'archivada'
       LEFT JOIN clubes_operativos cv ON cv.id_vicepresidente = u.id_usuario AND cp.id_club IS NULL
       LEFT JOIN inscripciones i ON i.id_usuario = u.id_usuario AND i.id_estatus_inscripcion = 1
       LEFT JOIN clubes_operativos c ON c.id_club = i.id_club
       WHERE u.id_usuario = $1`,
      [req.user.id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error al obtener perfil:', err);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Actualiza la licenciatura y/o fecha de nacimiento del usuario autenticado
// (usado por el onboarding y el perfil). Solo el propio usuario puede modificarlos.
router.patch('/me/perfil-academico', authenticate, async (req, res) => {
  try {
    const idUsuario = req.user.id;
    const { id_licenciatura, fecha_nacimiento } = req.body || {};

    const campos = [];
    const valores = [];
    let idx = 1;

    if (id_licenciatura !== undefined) {
      if (id_licenciatura === null) {
        campos.push(`id_licenciatura = NULL`);
      } else {
        const lic = await pool.query(
          'SELECT 1 FROM cat_licenciaturas WHERE id_licenciatura = $1',
          [id_licenciatura],
        );
        if (lic.rows.length === 0) {
          return res.status(400).json({ error: 'Licenciatura inválida' });
        }
        campos.push(`id_licenciatura = $${idx++}`);
        valores.push(id_licenciatura);
      }
    }

    if (fecha_nacimiento !== undefined) {
      if (fecha_nacimiento === null) {
        campos.push('fecha_nacimiento = NULL', 'fecha_nacimiento_publica = FALSE');
      } else {
        const fecha = String(fecha_nacimiento).trim();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
          return res.status(400).json({ error: 'Fecha de nacimiento inválida' });
        }
        const [anio, mes, dia] = fecha.split('-').map(Number);
        const fechaUtc = new Date(Date.UTC(anio, mes - 1, dia));
        const esReal = fechaUtc.getUTCFullYear() === anio && fechaUtc.getUTCMonth() === mes - 1 && fechaUtc.getUTCDate() === dia;
        if (!esReal) {
          return res.status(400).json({ error: 'Fecha de nacimiento inválida' });
        }
        const hoyIso = new Date().toISOString().slice(0, 10);
        if (fecha > hoyIso) {
          return res.status(400).json({ error: 'La fecha de nacimiento no puede ser futura.' });
        }
        const edadAnio = new Date().getFullYear() - anio;
        if (edadAnio < 11 || edadAnio > 100) {
          return res.status(400).json({ error: 'La fecha de nacimiento debe corresponder a una edad entre 11 y 100 años.' });
        }
        campos.push(`fecha_nacimiento = $${idx++}`);
        valores.push(fecha);
      }
    }

    if (campos.length === 0) {
      return res.status(400).json({ error: 'Nada que actualizar' });
    }

    valores.push(idUsuario);
    await pool.query(
      `UPDATE usuarios SET ${campos.join(', ')} WHERE id_usuario = $${idx}`,
      valores,
    );

    res.json({ ok: true });
  } catch (err) {
    console.error('Error al actualizar perfil académico:', err);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

const CAMPOS_PERFIL = new Set([
  'biografia', 'fecha_nacimiento', 'fecha_nacimiento_publica', 'telefono_celular', 'telefono_publico',
  'facebook_url', 'x_url', 'instagram_url', 'intereses_publicos',
]);

function normalizarTextoPerfil(valor, maximo) {
  if (valor == null) return { ok: true, valor: null };
  if (typeof valor !== 'string') return { ok: false };
  const limpio = valor.trim();
  if (limpio.length > maximo) return { ok: false };
  return { ok: true, valor: limpio || null };
}

function normalizarEnlacePerfil(valor, dominioEsperado) {
  const texto = normalizarTextoPerfil(valor, 2048);
  if (!texto.ok || !texto.valor) return texto;
  try {
    const url = new URL(texto.valor);
    if (
      url.protocol !== 'https:'
      || url.hostname.toLowerCase() !== dominioEsperado
      || !url.pathname.startsWith('/')
      || url.username
      || url.password
    ) {
      return { ok: false };
    }
    return { ok: true, valor: url.toString() };
  } catch {
    return { ok: false };
  }
}

// Edita únicamente los campos permitidos del perfil del usuario autenticado.
// Nombre y correo quedan fuera de este contrato. La fecha de nacimiento solo
// admite edades entre 3 y 90 años cuando se modifica desde el perfil.
router.patch('/me/perfil', authenticate, async (req, res) => {
  try {
    const cuerpo = req.body;
    if (!cuerpo || typeof cuerpo !== 'object' || Array.isArray(cuerpo)) {
      return res.status(400).json({ error: 'Revisa los datos del perfil e intenta de nuevo.' });
    }
    const claves = Object.keys(cuerpo);
    if (!claves.length || claves.some((clave) => !CAMPOS_PERFIL.has(clave))) {
      return res.status(400).json({ error: 'El perfil contiene un campo no permitido.' });
    }

    const actual = (await pool.query(
      `SELECT fecha_nacimiento, fecha_nacimiento_publica, biografia,
              telefono_celular, telefono_publico, facebook_url, x_url, instagram_url, sitio_web_url,
              intereses_publicos
       FROM usuarios WHERE id_usuario = $1`,
      [req.user.id],
    )).rows[0];
    if (!actual) return res.status(404).json({ error: 'No encontramos tu cuenta.' });

    const nuevos = { ...actual };
    if (Object.hasOwn(cuerpo, 'biografia')) {
      const campo = normalizarTextoPerfil(cuerpo.biografia, 500);
      if (!campo.ok) return res.status(400).json({ error: 'La biografía debe tener máximo 500 caracteres.' });
      nuevos.biografia = campo.valor;
    }
    if (Object.hasOwn(cuerpo, 'fecha_nacimiento')) {
      if (cuerpo.fecha_nacimiento === null || String(cuerpo.fecha_nacimiento).trim() === '') {
        nuevos.fecha_nacimiento = null;
        nuevos.fecha_nacimiento_publica = false;
      } else {
        const fecha = String(cuerpo.fecha_nacimiento).trim();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
          return res.status(400).json({ error: 'La fecha de nacimiento no es válida.' });
        }
        const [anio, mes, dia] = fecha.split('-').map(Number);
        const fechaUtc = new Date(Date.UTC(anio, mes - 1, dia));
        const esReal = fechaUtc.getUTCFullYear() === anio
          && fechaUtc.getUTCMonth() === mes - 1
          && fechaUtc.getUTCDate() === dia;
        const hoy = new Date();
        const fechaMinima = new Date(Date.UTC(hoy.getUTCFullYear() - 90, hoy.getUTCMonth(), hoy.getUTCDate()));
        const fechaMaxima = new Date(Date.UTC(hoy.getUTCFullYear() - 3, hoy.getUTCMonth(), hoy.getUTCDate()));
        if (!esReal || fechaUtc < fechaMinima || fechaUtc > fechaMaxima) {
          return res.status(400).json({ error: 'La fecha de nacimiento debe corresponder a una edad entre 3 y 90 años.' });
        }
        nuevos.fecha_nacimiento = fecha;
      }
    }
    for (const campo of ['fecha_nacimiento_publica', 'telefono_publico', 'intereses_publicos']) {
      if (Object.hasOwn(cuerpo, campo)) {
        if (typeof cuerpo[campo] !== 'boolean') {
          return res.status(400).json({ error: 'Selecciona si quieres mostrar u ocultar esos datos.' });
        }
        nuevos[campo] = cuerpo[campo];
      }
    }
    if (Object.hasOwn(cuerpo, 'fecha_nacimiento_publica') && nuevos.fecha_nacimiento_publica && !actual.fecha_nacimiento) {
      return res.status(400).json({ error: 'No hay una fecha de nacimiento registrada para mostrar.' });
    }
    if (Object.hasOwn(cuerpo, 'telefono_celular')) {
      const campo = normalizarTextoPerfil(cuerpo.telefono_celular, 15);
      if (!campo.ok || (campo.valor && (!/^\+?[0-9\s().-]+$/.test(campo.valor) || (campo.valor.match(/[0-9]/g) || []).length < 7 || (campo.valor.match(/[0-9]/g) || []).length > 15))) {
        return res.status(400).json({ error: 'Escribe un teléfono válido, con entre 7 y 15 dígitos.' });
      }
      nuevos.telefono_celular = campo.valor;
    }
    if (Object.hasOwn(cuerpo, 'telefono_publico') && nuevos.telefono_publico && !nuevos.telefono_celular) {
      return res.status(400).json({ error: 'Agrega un teléfono antes de hacerlo público.' });
    }

    const dominiosRedes = {
      facebook_url: 'www.facebook.com',
      x_url: 'x.com',
      instagram_url: 'www.instagram.com',
    };
    for (const campo of Object.keys(dominiosRedes)) {
      if (!Object.hasOwn(cuerpo, campo)) continue;
      const enlace = normalizarEnlacePerfil(cuerpo[campo], dominiosRedes[campo]);
      if (!enlace.ok) {
        const nombres = { facebook_url: 'Facebook', x_url: 'X', instagram_url: 'Instagram' };
        return res.status(400).json({ error: `El enlace de ${nombres[campo]} debe comenzar con https://${dominiosRedes[campo]}/` });
      }
      nuevos[campo] = enlace.valor;
    }

    const actualizado = await pool.query(
      `UPDATE usuarios SET
         biografia = $2,
         fecha_nacimiento = $3,
         fecha_nacimiento_publica = $4,
         telefono_celular = $5,
         telefono_publico = $6,
         facebook_url = $7,
         x_url = $8,
         instagram_url = $9,
         intereses_publicos = $10
       WHERE id_usuario = $1
       RETURNING biografia, fecha_nacimiento_publica, telefono_celular, telefono_publico,
                 fecha_nacimiento, facebook_url, x_url, instagram_url, intereses_publicos`,
      [
        req.user.id, nuevos.biografia ?? null, nuevos.fecha_nacimiento ?? null,
        nuevos.fecha_nacimiento_publica ?? false, nuevos.telefono_celular ?? null,
        nuevos.telefono_publico ?? false, nuevos.facebook_url ?? null,
        nuevos.x_url ?? null, nuevos.instagram_url ?? null, nuevos.intereses_publicos ?? false,
      ],
    );
    return res.json(actualizado.rows[0]);
  } catch (err) {
    console.error('Error al actualizar el perfil:', err);
    return res.status(500).json({ error: 'No se pudo guardar tu perfil. Intenta de nuevo.' });
  }
});

export default router;
