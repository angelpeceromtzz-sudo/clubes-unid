/* Acceso con contraseña para cuentas de administración y de prueba.
   Se monta como ruta standalone: no comparte el modal OTP ni la navbar. */
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAutenticacion } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { CampoTexto } from '../components/ui/CampoTexto';
import { CheckboxesLegales } from '../components/ui/CheckboxesLegales';
import { Icono } from '../components/ui/Icono';
import { Logotipo } from '../components/layout/barra-navegacion/Logotipo';
import {
  guardarDocumentoLeido,
  leerDocumentosLeidos,
  limpiarEstadoLegalTemporal,
} from '../utils/consentimientoLegal';

export function PaginaInicioSesionAdmin({ onSuccess, onAceptarLegal }) {
  const { modoOscuro } = useTheme();
  const { iniciarSesion } = useAutenticacion();
  const location = useLocation();
  const documentosLeidos = leerDocumentosLeidos();
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [terminos, setTerminos] = useState(documentosLeidos.terminos);
  const [privacidad, setPrivacidad] = useState(documentosLeidos.privacidad);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const esOscuro = modoOscuro;
  const rutaOrigen = `${location.pathname}${location.search}`;

  function cambiarDocumento(campo, valor) {
    guardarDocumentoLeido(campo, valor);
    if (campo === 'terminos') setTerminos(valor);
    else setPrivacidad(valor);
  }

  async function manejarEnvio(evento) {
    evento.preventDefault();
    setError('');

    if (!terminos || !privacidad) {
      setError('Acepta los Términos y condiciones y el Aviso de privacidad para continuar.');
      return;
    }
    if (!correo.trim() || !password.trim()) {
      setError('Ingresa tu correo y tu contraseña.');
      return;
    }

    setCargando(true);
    const resultado = await iniciarSesion(correo.trim(), password);
    if (!resultado.ok) {
      setCargando(false);
      setError(resultado.error || 'No se pudo iniciar sesión. Revisa tus datos e intenta de nuevo.');
      return;
    }

    try {
      await onAceptarLegal?.();
    } catch {
      // La sesión ya quedó iniciada; App vuelve a pedir la aceptación si falta.
    }
    limpiarEstadoLegalTemporal();
    setCargando(false);
    setCorreo('');
    setPassword('');
    onSuccess?.();
  }

  return (
    <main className={`min-h-dvh flex items-center justify-center px-4 py-10 ${esOscuro ? 'bg-[#0b111e] text-slate-200' : 'bg-slate-50 text-slate-800'}`}>
      <div className={`w-full max-w-md rounded-2xl border p-6 sm:p-8 ${esOscuro ? 'border-slate-700/60 bg-[#0e162c]' : 'border-slate-200 bg-white shadow-sm'}`}>
        <div className="flex justify-center">
          <Logotipo />
        </div>

        <div className="mt-6 text-center">
          <h1 className={`text-xl font-black uppercase tracking-wider ${esOscuro ? 'text-white' : 'text-slate-900'}`}>
            Acceso de administración
          </h1>
          <p className={`mt-2 text-sm leading-relaxed ${esOscuro ? 'text-slate-400' : 'text-slate-600'}`}>
            Ingresa con tu cuenta de administrador o de prueba. Para el resto de cuentas usa el acceso con código desde el portal.
          </p>
        </div>

        <form onSubmit={manejarEnvio} className="mt-6 space-y-4">
          <CampoTexto
            label="Correo"
            name="correo-admin"
            type="email"
            value={correo}
            onChange={(evento) => setCorreo(evento.target.value)}
            placeholder="usuario@unid.mx"
            autoComplete="username"
            autoFocus
          />
          <CampoTexto
            label="Contraseña"
            name="password-admin"
            type="password"
            value={password}
            onChange={(evento) => setPassword(evento.target.value)}
            placeholder="••••••"
            autoComplete="current-password"
          />

          <div id="admin-legal-consent">
            <CheckboxesLegales
              esOscuro={esOscuro}
              terminos={terminos}
              privacidad={privacidad}
              rutaOrigen={rutaOrigen}
              onTerminos={(valor) => cambiarDocumento('terminos', valor)}
              onPrivacidad={(valor) => cambiarDocumento('privacidad', valor)}
              onLeido={(campo) => cambiarDocumento(campo, true)}
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-red-400">{error}</p>
          )}

          <button
            type="submit"
            disabled={cargando}
            aria-busy={cargando}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 py-3.5 text-sm font-black uppercase tracking-widest text-[#0e162c] transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
          >
            {cargando && (
              <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            )}
            {cargando ? 'Ingresando...' : 'Ingresar'}
          </button>
        </form>

        <Link
          to="/campus/campeche/portal"
          className={`mt-6 inline-flex w-full items-center justify-center gap-1.5 text-xs font-bold underline-offset-4 hover:underline ${esOscuro ? 'text-slate-400 hover:text-amber-300' : 'text-slate-600 hover:text-amber-700'}`}
        >
          <Icono nombre="arrow-left" className="h-4 w-4" strokeWidth={2} />
          Volver al portal
        </Link>
      </div>
    </main>
  );
}
