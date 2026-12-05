import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAutenticacion } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { api } from '../../services/api';
import { Alerta } from '../ui/Alerta';
import { AutocompletadoCorreo } from '../ui/AutocompletadoCorreo';
// Azure/Microsoft login deshabilitado temporalmente en frontend.
import { BotonCerrar } from '../ui/BotonCerrar';
import { Icono } from '../ui/Icono';
import { CampoTexto } from '../ui/CampoTexto';
import { EntradaCodigoOtp } from '../ui/EntradaCodigoOtp';
import { ModalBase } from '../ui/ModalBase';
import {
  LARGO_CODIGO_OTP,
  SEGUNDOS_REENVIO_OTP,
  esCodigoOtpValido,
  esOtpHabilitado,
  formatearEsperaOtp,
  mensajeErrorOtp,
  normalizarCodigoOtp,
  normalizarCorreoOtp,
  segundosDeEsperaOtp,
} from '../../utils/otpAcceso';
import {
  LARGO_MAXIMO_NOMBRE_OTP,
  normalizarNombreOtp,
  validarNombreOtp,
} from '../../utils/nombreOtp';
import { validarCorreo } from '../../utils/validacionRegistro';
import {
  guardarDocumentoLeido,
  guardarMetodoPendiente,
  leerDocumentosLeidos,
  leerMetodoPendiente,
  limpiarEstadoLegalTemporal,
  limpiarMetodoPendiente,
} from '../../utils/consentimientoLegal';

const OTP_HABILITADO = esOtpHabilitado(import.meta.env.VITE_AUTH_OTP_ENABLED);

const VISTA = Object.freeze({
  OPCIONES: 'opciones',
  LOCAL: 'local',
  OTP_CORREO: 'otp-correo',
  OTP_CODIGO: 'otp-codigo',
  OTP_NOMBRE: 'otp-nombre',
});

const MENSAJE_CODIGO_ENVIADO =
  'Si el correo es válido, enviamos un código de 6 dígitos. Revisa tu bandeja de entrada y la carpeta de spam.';

function validarCorreoOtp(valor) {
  return validarCorreo(valor, { dominiosPermitidos: ['red.unid.mx', 'unid.mx'] });
}

function validarCodigoOtp(valor) {
  return esCodigoOtpValido(valor) ? '' : `Ingresa los ${LARGO_CODIGO_OTP} dígitos del código.`;
}

function BotonVolver({ onClick, esOscuro }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold uppercase tracking-widest transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/80 ${
        esOscuro
          ? 'bg-amber-400/10 text-amber-400 hover:bg-amber-400/20'
          : 'bg-amber-600/10 text-amber-600 hover:bg-amber-600/20'
      }`}
    >
      <Icono nombre="arrow-left" strokeWidth={2.5} className="h-4 w-4" />
      Volver
    </button>
  );
}

function IndicadorEspera({ segundos, prefijo = 'Podrás solicitar otro código en' }) {
  if (segundos <= 0) {
    return null;
  }

  return (
    <p className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
      <Icono nombre="clock" strokeWidth={2} className="h-3.5 w-3.5" />
      {prefijo} {formatearEsperaOtp(segundos)}
    </p>
  );
}

function CheckboxesLegales({ esOscuro, terminos, privacidad, rutaOrigen, onTerminos, onPrivacidad, onLeido }) {
  const estadoDocumento = { desdeLogin: true, rutaOrigen };
  return (
    <div className={`space-y-1.5 rounded-xl border p-2.5 ${esOscuro ? 'border-slate-700/70 bg-slate-800/30' : 'border-slate-200 bg-slate-50'}`}>
      <label className={`flex cursor-pointer items-start gap-2 text-xs leading-snug ${esOscuro ? 'text-slate-300' : 'text-slate-600'}`}>
        <input type="checkbox" checked={terminos} onChange={(evento) => onTerminos(evento.target.checked)} className="mt-0.5 cursor-pointer accent-amber-400" />
        <span>Acepto los <Link to="/terminos" state={estadoDocumento} onClick={(evento) => { evento.stopPropagation(); onLeido('terminos'); }} className="cursor-pointer font-bold text-amber-500 underline">Términos y condiciones</Link>.</span>
      </label>
      <label className={`flex cursor-pointer items-start gap-2 text-xs leading-snug ${esOscuro ? 'text-slate-300' : 'text-slate-600'}`}>
        <input type="checkbox" checked={privacidad} onChange={(evento) => onPrivacidad(evento.target.checked)} className="mt-0.5 cursor-pointer accent-amber-400" />
        <span>He leído y acepto el <Link to="/privacidad" state={estadoDocumento} onClick={(evento) => { evento.stopPropagation(); onLeido('privacidad'); }} className="cursor-pointer font-bold text-amber-500 underline">Aviso de privacidad</Link>.</span>
      </label>
    </div>
  );
}

function CheckboxRecordarCuenta({ esOscuro, checked, onChange }) {
  return (
    <label className={`flex cursor-pointer items-start gap-2 rounded-xl border p-2.5 text-xs leading-snug ${
      esOscuro ? 'border-slate-700/70 bg-slate-800/30 text-slate-300' : 'border-slate-200 bg-slate-50 text-slate-600'
    }`}>
      <input type="checkbox" checked={checked} onChange={(evento) => onChange(evento.target.checked)} className="mt-0.5 accent-amber-400" />
      <span>
        <span className={`block font-bold ${esOscuro ? 'text-white' : 'text-slate-900'}`}>Recordar esta cuenta por 30 días</span>
        No se pedirá otro código en este navegador. Solo se recuerda una cuenta; al entrar con otra, se reemplaza.
      </span>
    </label>
  );
}

export function ModalInicioSesion({ onClose, onAceptarLegal }) {
  const { modoOscuro } = useTheme();
  const location = useLocation();
  const { iniciarSesion, iniciarSesionOtp } = useAutenticacion();
  const [vista, setVista] = useState(VISTA.OPCIONES);
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [codigo, setCodigo] = useState('');
  const [nombre, setNombre] = useState('');
  const [error, setError] = useState('');
  const [errorCorreo, setErrorCorreo] = useState('');
  const [errorCodigo, setErrorCodigo] = useState('');
  const [errorNombre, setErrorNombre] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [correoTocado, setCorreoTocado] = useState(false);
  const [nombreTocado, setNombreTocado] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [cargandoOtp, setCargandoOtp] = useState(false);
  const [cooldownReenvio, setCooldownReenvio] = useState(0);
  const [cooldownVerificacion, setCooldownVerificacion] = useState(0);
  const [terminosOtp, setTerminosOtp] = useState(() => leerDocumentosLeidos().terminos);
  const [privacidadOtp, setPrivacidadOtp] = useState(() => leerDocumentosLeidos().privacidad);
  const [recordarCuenta, setRecordarCuenta] = useState(false);
  const [metodoPendiente, setMetodoPendiente] = useState(() => leerMetodoPendiente());
  const [solicitoAceptarLegal, setSolicitoAceptarLegal] = useState(() => Boolean(leerMetodoPendiente()));
  const [autenticadoPendienteLegal, setAutenticadoPendienteLegal] = useState(false);
  const [guardandoLegal, setGuardandoLegal] = useState(false);
  const peticionOtpRef = useRef(false);
  const esOscuro = modoOscuro;
  const autoFocusEscritorio = typeof window !== 'undefined'
    && window.matchMedia('(min-width: 640px)').matches;
  const rutaOrigen = `${location.pathname}${location.search}`;
  const documentosAceptados = terminosOtp && privacidadOtp;
  const hayCuentaAtras = cooldownReenvio > 0 || cooldownVerificacion > 0;

  useEffect(() => {
    if (!hayCuentaAtras) {
      return undefined;
    }

    const intervalo = window.setInterval(() => {
      setCooldownReenvio((segundos) => (segundos > 0 ? segundos - 1 : 0));
      setCooldownVerificacion((segundos) => (segundos > 0 ? segundos - 1 : 0));
    }, 1000);

    return () => window.clearInterval(intervalo);
  }, [hayCuentaAtras]);

  function cerrarModal() {
    setVista(VISTA.OPCIONES);
    setCorreo('');
    setPassword('');
    setCodigo('');
    setNombre('');
    setError('');
    setErrorCorreo('');
    setErrorCodigo('');
    setErrorNombre('');
    setMensaje('');
    setCorreoTocado(false);
    setNombreTocado(false);
    setCargando(false);
    setCargandoOtp(false);
    setCooldownReenvio(0);
    setCooldownVerificacion(0);
    setTerminosOtp(false);
    setPrivacidadOtp(false);
    setRecordarCuenta(false);
    setMetodoPendiente('');
    setSolicitoAceptarLegal(false);
    setAutenticadoPendienteLegal(false);
    setGuardandoLegal(false);
    limpiarEstadoLegalTemporal();
    onClose();
  }

  function irAOpciones() {
    setVista(VISTA.OPCIONES);
    setPassword('');
    setNombre('');
    setError('');
    setErrorCorreo('');
    setErrorCodigo('');
    setErrorNombre('');
    setMensaje('');
    setNombreTocado(false);
  }

  function irAOtpCorreo() {
    setVista(VISTA.OTP_CORREO);
    setCodigo('');
    setNombre('');
    setError('');
    setErrorCorreo('');
    setErrorCodigo('');
    setErrorNombre('');
    setMensaje('');
    setCorreoTocado(false);
    setNombreTocado(false);
    setRecordarCuenta(false);
  }

  function elegirMetodo(metodo) {
    if (!documentosAceptados) {
      setMetodoPendiente(metodo);
      guardarMetodoPendiente(metodo);
      setSolicitoAceptarLegal(true);
      setError('');
      document.getElementById('login-legal-consent')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
    }

    setMetodoPendiente('');
    limpiarMetodoPendiente();
    setSolicitoAceptarLegal(false);
    setError('');
    if (metodo === 'otp') irAOtpCorreo();
    else setVista(VISTA.LOCAL);
  }

  // Marca el documento como leído al abrirlo desde el enlace. No avanza de
  // vista: eso lo hace aceptarDocumento cuando ambos están marcados.
  function marcarDocumentoLeido(campo) {
    if (campo === 'terminos') setTerminosOtp(true);
    else setPrivacidadOtp(true);
    guardarDocumentoLeido(campo, true);
  }

  function aceptarDocumento(campo, valor) {
    guardarDocumentoLeido(campo, valor);
    if (campo === 'terminos') setTerminosOtp(valor);
    else setPrivacidadOtp(valor);

    const ambosAceptados = campo === 'terminos'
      ? valor && privacidadOtp
      : terminosOtp && valor;
    if (!ambosAceptados || !metodoPendiente) return;

    setVista(metodoPendiente === 'otp' ? VISTA.OTP_CORREO : VISTA.LOCAL);
    setMetodoPendiente('');
    limpiarMetodoPendiente();
    setSolicitoAceptarLegal(false);
    setError('');
    setCodigo('');
    setNombre('');
    setErrorCorreo('');
    setErrorCodigo('');
    setErrorNombre('');
    setMensaje('');
  }

  function volverAtras() {
    if (vista === VISTA.OTP_NOMBRE) {
      setVista(VISTA.OTP_CODIGO);
      setError('');
      setErrorNombre('');
      setNombreTocado(false);
      return;
    }

    if (vista === VISTA.OTP_CODIGO) {
      irAOtpCorreo();
      return;
    }

    irAOpciones();
  }

  async function manejarEnvio(e) {
    e.preventDefault();
    setError('');

    if (cargando) {
      return;
    }

    if (!documentosAceptados) {
      setError('Acepta los Términos y condiciones y la Política de privacidad antes de iniciar sesión.');
      return;
    }

    if (!correo.trim() || !password.trim()) {
      setError('Todos los campos son obligatorios');
      return;
    }

    setCargando(true);
    const result = await iniciarSesion(correo.trim(), password);

    if (!result.ok) {
      setCargando(false);
      setError(result.error);
      return;
    }

    setCargando(false);
    setAutenticadoPendienteLegal(true);
    await completarInicioSesion();
  }

  async function solicitarCodigo({ reenvio = false } = {}) {
    if (peticionOtpRef.current || cargandoOtp || cooldownReenvio > 0) {
      return;
    }

    if (!documentosAceptados) {
      setError('Acepta ambos documentos antes de solicitar el código.');
      return;
    }

    const correoNormalizado = normalizarCorreoOtp(correo);
    const errorValidacion = validarCorreoOtp(correoNormalizado);

    setError('');
    if (!reenvio) {
      setCorreoTocado(true);
    }
    setErrorCorreo(errorValidacion);

    if (errorValidacion) {
      return;
    }

    peticionOtpRef.current = true;
    setCargandoOtp(true);

    try {
      await api.solicitarOtp(correoNormalizado);
      setCorreo(correoNormalizado);
      setCodigo('');
      setErrorCorreo('');
      setErrorCodigo('');
      setMensaje(MENSAJE_CODIGO_ENVIADO);
      setCooldownReenvio(SEGUNDOS_REENVIO_OTP);
      setVista(VISTA.OTP_CODIGO);
    } catch (err) {
      setError(mensajeErrorOtp(err, 'solicitar'));

      if (Number(err?.status) === 429) {
        setCooldownReenvio(segundosDeEsperaOtp(err) || SEGUNDOS_REENVIO_OTP);
      }
    } finally {
      peticionOtpRef.current = false;
      setCargandoOtp(false);
    }
  }

  function manejarSolicitar(e) {
    e.preventDefault();
    void solicitarCodigo();
  }

  function manejarReenviar() {
    void solicitarCodigo({ reenvio: true });
  }

  function manejarCambioCorreo(e) {
    const valor = e.target.value;
    setCorreo(valor);
    setError('');
    setMensaje('');

    if (correoTocado) {
      setErrorCorreo(validarCorreoOtp(valor));
    }
  }

  function manejarBlurCorreo() {
    setCorreoTocado(true);
    setErrorCorreo(validarCorreoOtp(correo));
  }

  function manejarSeleccionCorreo(valor) {
    setCorreo(valor);
    setError('');
    setErrorCorreo('');
    setMensaje('');
  }

  function manejarCambioCodigo(valor) {
    setCodigo(normalizarCodigoOtp(valor));
    setError('');
    setErrorCodigo('');
  }

  function manejarCambioNombre(e) {
    const valor = e.target.value;
    setNombre(valor);
    setError('');
    setErrorNombre('');

    if (nombreTocado) {
      setErrorNombre(validarNombreOtp(valor, correo));
    }
  }

  function manejarBlurNombre() {
    setNombreTocado(true);
    setErrorNombre(validarNombreOtp(nombre, correo));
  }

  async function completarInicioSesion() {
    if (!documentosAceptados) {
      setError('Acepta ambos documentos antes de iniciar sesión.');
      return;
    }
    setGuardandoLegal(true);
    setError('');
    if (onAceptarLegal) {
      try {
        await onAceptarLegal();
      } catch {
        setError('No pudimos guardar tu aceptación. Intenta de nuevo para continuar.');
        setGuardandoLegal(false);
        return;
      }
    }
    setGuardandoLegal(false);
    cerrarModal();
  }

  async function manejarVerificar(e) {
    e.preventDefault();

    if (peticionOtpRef.current || cargandoOtp || cooldownVerificacion > 0) {
      return;
    }

    const errorValidacion = validarCodigoOtp(codigo);
    setError('');
    setErrorCodigo(errorValidacion);

    if (errorValidacion) {
      return;
    }

    peticionOtpRef.current = true;
    setMensaje('');
    setCargandoOtp(true);
    const result = await iniciarSesionOtp(normalizarCorreoOtp(correo), codigo, undefined, recordarCuenta);
    peticionOtpRef.current = false;
    setCargandoOtp(false);

    if (result.ok) {
      setCodigo('');
      setAutenticadoPendienteLegal(true);
      await completarInicioSesion();
      return;
    }

    if (result.requiereNombre) {
      setVista(VISTA.OTP_NOMBRE);
      setNombre('');
      setError('');
      setErrorNombre('');
      setNombreTocado(false);
      setMensaje('');
      return;
    }

    setError(mensajeErrorOtp(result, 'verificar'));

    if (Number(result.status) === 429) {
      setCooldownVerificacion(segundosDeEsperaOtp(result) || SEGUNDOS_REENVIO_OTP);
    }
  }

  async function manejarRegistrarNombre(e) {
    e.preventDefault();

    if (peticionOtpRef.current || cargandoOtp || cooldownVerificacion > 0) {
      return;
    }

    const nombreNormalizado = normalizarNombreOtp(nombre);
    const errorValidacion = validarNombreOtp(nombreNormalizado, correo);

    setError('');
    setNombreTocado(true);
    setErrorNombre(errorValidacion);

    if (errorValidacion) {
      return;
    }

    peticionOtpRef.current = true;
    setCargandoOtp(true);
    const result = await iniciarSesionOtp(
      normalizarCorreoOtp(correo),
      codigo,
      nombreNormalizado,
      recordarCuenta,
    );
    peticionOtpRef.current = false;
    setCargandoOtp(false);

    if (result.ok) {
      setNombre('');
      setCodigo('');
      setAutenticadoPendienteLegal(true);
      await completarInicioSesion();
      return;
    }

    if (result.requiereNombre) {
      setErrorNombre(result.error || 'Escribe tu nombre completo.');
      return;
    }

    setError(mensajeErrorOtp(result, 'verificar'));

    if (Number(result.status) === 429) {
      setCooldownVerificacion(segundosDeEsperaOtp(result) || SEGUNDOS_REENVIO_OTP);
    }
  }

  const titulo = vista === VISTA.OTP_CORREO
    ? 'Acceso con código'
    : vista === VISTA.OTP_CODIGO
      ? 'Revisa tu correo'
      : vista === VISTA.OTP_NOMBRE
        ? 'Completa tu registro'
        : 'Iniciar Sesión';

  return (
    <ModalBase
      show={true}
      onClose={cerrarModal}
      maxWidth="max-w-lg"
      panelClassName={`${
        esOscuro ? 'bg-[#0e162c] border border-slate-700/30' : 'bg-white border border-slate-200/70 shadow-sm'
      }`}
      innerClassName={`max-h-[92vh] overflow-y-auto overscroll-contain p-4 sm:p-6 scrollbar-amber ${
        vista === VISTA.OTP_CORREO ? 'min-h-[70vh]' : ''
      }`}
      innerStyle={{
        maxHeight: '92dvh',
        minHeight: vista === VISTA.OTP_CORREO ? '70dvh' : undefined,
      }}
    >
      {vista === VISTA.OPCIONES ? (
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="min-w-0 pt-1">
            <h2 className={`text-2xl font-black ${esOscuro ? 'text-white' : 'text-slate-900'}`}>{titulo}</h2>
            <p className={`mt-1 text-sm ${esOscuro ? 'text-slate-400' : 'text-slate-600'}`}>
              Acepta los documentos para continuar
            </p>
          </div>
          <BotonCerrar onClick={cerrarModal} />
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between mb-5">
            <BotonVolver onClick={volverAtras} esOscuro={esOscuro} />
            <BotonCerrar onClick={cerrarModal} />
          </div>
          <div className="mb-6">
            <h2 className={`text-2xl font-black ${esOscuro ? 'text-white' : 'text-slate-900'}`}>{titulo}</h2>
          </div>
        </>
      )}

      {autenticadoPendienteLegal ? (
        <div className="space-y-4">
          {error ? (
            <Alerta tipo="error" mensaje={error} />
          ) : (
            <p className={`text-sm ${esOscuro ? 'text-slate-300' : 'text-slate-600'}`}>
              Estamos guardando tu aceptación para continuar.
            </p>
          )}
          <button
            type="button"
            onClick={completarInicioSesion}
            disabled={guardandoLegal}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 py-3.5 text-sm font-black uppercase tracking-widest text-[#0e162c] transition-colors hover:bg-amber-300 disabled:cursor-wait disabled:opacity-60 cursor-pointer"
          >
            {guardandoLegal && <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />}
            {guardandoLegal ? 'Guardando...' : 'Reintentar y continuar'}
          </button>
        </div>
      ) : (
        <>
      {vista === VISTA.OPCIONES && (
        <div className="space-y-3">
          <div className="space-y-3">
            {OTP_HABILITADO && (
              <button
                type="button"
                onClick={() => elegirMetodo('otp')}
                className={`group flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition-all duration-200 cursor-pointer active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/80 focus-visible:ring-offset-2 ${
                  esOscuro
                    ? 'border-amber-400/40 bg-amber-400/[0.04] hover:border-amber-400/70 hover:bg-amber-400/[0.08] focus-visible:ring-offset-[#0e162c]'
                    : 'border-amber-500/40 bg-amber-50/50 hover:border-amber-500/70 hover:bg-amber-50 focus-visible:ring-offset-white'
                }`}
              >
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                  esOscuro ? 'bg-amber-400/10 text-amber-400' : 'bg-amber-100 text-amber-700'
                }`}>
                  <svg
                    viewBox="0 0 32 32"
                    className="h-7 w-7"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                  >
                    <path d="M15 8h14a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H15z" fill="#0078d4" />
                    <path d="M15 8h14a1 1 0 0 1 1 1v2l-8 6-8-6V9a1 1 0 0 1 1-1z" fill="#28a8ea" />
                    <path d="m15 11 8 6 8-6v13a1 1 0 0 1-1 1H15z" fill="#0078d4" />
                    <path d="M3 11.5 14 9v19L3 25.5z" fill="#005a9e" />
                    <path
                      d="M8.5 14c-2 0-3.4 1.6-3.4 4s1.4 4 3.4 4 3.4-1.6 3.4-4-1.4-4-3.4-4zm0 1.8c.9 0 1.5.8 1.5 2.2s-.6 2.2-1.5 2.2S7 19.4 7 18s.6-2.2 1.5-2.2z"
                      fill="#fff"
                    />
                  </svg>
                </span>
                <span className="min-w-0 flex-1">
                  <span className={`block text-sm font-bold leading-snug ${esOscuro ? 'text-white' : 'text-slate-900'}`}>
                    Entrar con código por correo
                  </span>
                  <span className={`mt-1 block text-xs leading-relaxed sm:text-sm ${esOscuro ? 'text-slate-400' : 'text-slate-600'}`}>
                    Recibe un código de 6 dígitos en tu correo institucional.
                  </span>
                </span>
                <Icono
                  nombre="chevron-right"
                  strokeWidth={2.5}
                  className={`h-5 w-5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 ${
                    esOscuro ? 'text-amber-400/80' : 'text-amber-600'
                  }`}
                />
              </button>
            )}
          </div>

          <div className="flex items-center gap-3" aria-hidden="true">
            <span className={`h-px flex-1 ${esOscuro ? 'bg-slate-700/70' : 'bg-slate-200'}`} />
            <span className={`shrink-0 text-[11px] font-semibold ${esOscuro ? 'text-slate-500' : 'text-slate-500'}`}>
              o también puedes
            </span>
            <span className={`h-px flex-1 ${esOscuro ? 'bg-slate-700/70' : 'bg-slate-200'}`} />
          </div>

          <button
            type="button"
            onClick={() => elegirMetodo('local')}
            className={`group flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all duration-200 cursor-pointer active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/80 focus-visible:ring-offset-2 ${
              esOscuro
                ? 'border-slate-700/60 text-slate-400 hover:border-slate-600 hover:bg-slate-800/40 hover:text-slate-200 focus-visible:ring-offset-[#0e162c]'
                : 'border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:ring-offset-white'
            }`}
          >
            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
              esOscuro ? 'bg-slate-800 text-slate-400 group-hover:text-slate-200' : 'bg-slate-100 text-slate-500 group-hover:text-slate-700'
            }`}>
              <Icono nombre="lock" strokeWidth={2} className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold leading-snug">Iniciar sesión con cuenta de administrador</span>
            </span>
          </button>

          <div id="login-legal-consent" className={`space-y-1.5 rounded-xl transition-colors ${solicitoAceptarLegal && !documentosAceptados ? 'ring-1 ring-amber-400/60 p-2' : ''}`}>
            <CheckboxesLegales
              esOscuro={esOscuro}
              terminos={terminosOtp}
              privacidad={privacidadOtp}
              rutaOrigen={rutaOrigen}
              onTerminos={(valor) => aceptarDocumento('terminos', valor)}
              onPrivacidad={(valor) => aceptarDocumento('privacidad', valor)}
              onLeido={marcarDocumentoLeido}
            />
            {solicitoAceptarLegal && !documentosAceptados && (
              <p role="status" className={`text-xs font-medium ${esOscuro ? 'text-amber-300' : 'text-amber-700'}`}>
                Acepta ambos documentos para continuar; después seguiremos con la opción que elegiste.
              </p>
            )}
          </div>
        </div>
      )}

      {vista === VISTA.LOCAL && (
        <form onSubmit={manejarEnvio} className="space-y-5">
          <AutocompletadoCorreo
            label="Correo"
            name="correo"
            type="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            onSeleccionar={manejarSeleccionCorreo}
            placeholder="correo@ejemplo.com"
            autoComplete="email"
          />

          <CampoTexto
            label="Contraseña"
            name="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••"
            autoComplete="current-password"
          />

          {error && (
            <div aria-live="polite">
              <Alerta tipo="error" mensaje={error} />
            </div>
          )}

          <button
            type="submit"
            disabled={cargando}
            aria-busy={cargando}
            className={`flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 py-3.5 text-sm font-black uppercase tracking-widest text-[#0e162c] transition-all duration-200 cursor-pointer hover:bg-amber-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/80 focus-visible:ring-offset-2 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 ${
              esOscuro ? 'focus-visible:ring-offset-[#0e162c]' : 'focus-visible:ring-offset-white'
            }`}
          >
            {cargando && (
              <span
                aria-hidden="true"
                className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
              />
            )}
            {cargando ? 'Ingresando...' : 'Ingresar'}
          </button>
        </form>
      )}

      {vista === VISTA.OTP_CORREO && (
        <form onSubmit={manejarSolicitar} noValidate className="space-y-4">
          <p className={`text-sm ${esOscuro ? 'text-slate-400' : 'text-slate-600'}`}>
            Te enviaremos un código de 6 dígitos a tu correo institucional.
          </p>

          <AutocompletadoCorreo
            label="Correo institucional"
            name="otp-correo"
            type="email"
            value={correo}
            onChange={manejarCambioCorreo}
            onBlur={manejarBlurCorreo}
            onSeleccionar={manejarSeleccionCorreo}
            placeholder="usuario@red.unid.mx"
            autoComplete="email"
            autoFocus={autoFocusEscritorio}
            error={errorCorreo}
          />

          {correoTocado && !errorCorreo && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-400">
              <Icono nombre="check-circle" strokeWidth={2} className="h-3.5 w-3.5" />
              Dominio institucional válido.
            </p>
          )}

          {error && (
            <div aria-live="polite">
              <Alerta tipo="error" mensaje={error} />
            </div>
          )}

          <IndicadorEspera segundos={cooldownReenvio} />

          <button
            type="submit"
            disabled={cargandoOtp || cooldownReenvio > 0}
            aria-busy={cargandoOtp}
            className={`flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 py-3.5 text-sm font-black uppercase tracking-widest text-[#0e162c] transition-all duration-200 cursor-pointer hover:bg-amber-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/80 focus-visible:ring-offset-2 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 ${
              esOscuro ? 'focus-visible:ring-offset-[#0e162c]' : 'focus-visible:ring-offset-white'
            }`}
          >
            {cargandoOtp && (
              <span
                aria-hidden="true"
                className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
              />
            )}
            {cargandoOtp ? 'Enviando...' : 'Enviar código'}
          </button>

        </form>
      )}

      {vista === VISTA.OTP_CODIGO && (
        <form onSubmit={manejarVerificar} noValidate className="space-y-4">
          <p className={`text-sm ${esOscuro ? 'text-slate-400' : 'text-slate-600'}`}>
            Ingresa el código de 6 dígitos enviado a <span className="font-semibold break-all">{correo}</span>.
          </p>

          {mensaje && (
            <div aria-live="polite">
              <Alerta tipo="success" mensaje={mensaje} />
            </div>
          )}

          <EntradaCodigoOtp
            label="Código de verificación"
            name="otp-codigo"
            value={codigo}
            onChange={manejarCambioCodigo}
            length={LARGO_CODIGO_OTP}
            disabled={cargandoOtp}
            autoFocus={autoFocusEscritorio}
            error={errorCodigo}
          />

          <CheckboxRecordarCuenta esOscuro={esOscuro} checked={recordarCuenta} onChange={setRecordarCuenta} />

          {error && (
            <div aria-live="polite">
              <Alerta tipo="error" mensaje={error} />
            </div>
          )}

          <IndicadorEspera
            segundos={cooldownVerificacion}
            prefijo="Podrás verificar de nuevo en"
          />

          <button
            type="submit"
            disabled={cargandoOtp || cooldownVerificacion > 0}
            aria-busy={cargandoOtp}
            className={`flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 py-3.5 text-sm font-black uppercase tracking-widest text-[#0e162c] transition-all duration-200 cursor-pointer hover:bg-amber-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/80 focus-visible:ring-offset-2 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 ${
              esOscuro ? 'focus-visible:ring-offset-[#0e162c]' : 'focus-visible:ring-offset-white'
            }`}
          >
            {cargandoOtp && (
              <span
                aria-hidden="true"
                className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
              />
            )}
            {cargandoOtp ? 'Verificando...' : 'Verificar código'}
          </button>

          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={irAOtpCorreo}
              disabled={cargandoOtp}
              className={`rounded-md text-xs font-bold underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/80 focus-visible:ring-offset-2 disabled:no-underline disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${
                esOscuro ? 'focus-visible:ring-offset-[#0e162c]' : 'focus-visible:ring-offset-white'
              } ${
                esOscuro ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Cambiar correo
            </button>

            <button
              type="button"
              onClick={manejarReenviar}
              disabled={cargandoOtp || cooldownReenvio > 0}
              className={`rounded-md text-xs font-bold underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/80 focus-visible:ring-offset-2 disabled:no-underline disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${
                esOscuro ? 'focus-visible:ring-offset-[#0e162c]' : 'focus-visible:ring-offset-white'
              } ${
                esOscuro ? 'text-amber-400 hover:text-amber-300' : 'text-amber-700 hover:text-amber-800'
              }`}
            >
              Solicitar otro código
            </button>
          </div>

          <IndicadorEspera segundos={cooldownReenvio} />
        </form>
      )}

      {vista === VISTA.OTP_NOMBRE && (
        <form onSubmit={manejarRegistrarNombre} noValidate className="space-y-4">
          <p className={`text-sm ${esOscuro ? 'text-slate-400' : 'text-slate-600'}`}>
            Es tu primer acceso con <span className="font-semibold break-all">{correo}</span>.
            Escribe tu nombre completo para crear tu cuenta.
          </p>

          <CheckboxRecordarCuenta esOscuro={esOscuro} checked={recordarCuenta} onChange={setRecordarCuenta} />

          <CampoTexto
            label="Nombre completo"
            name="otp-nombre"
            type="text"
            value={nombre}
            onChange={manejarCambioNombre}
            onBlur={manejarBlurNombre}
            placeholder="Nombre(s) y apellidos"
            autoComplete="name"
            maxLength={LARGO_MAXIMO_NOMBRE_OTP}
            autoFocus={autoFocusEscritorio}
            required
            error={errorNombre}
          />

          {error && (
            <div aria-live="polite">
              <Alerta tipo="error" mensaje={error} />
            </div>
          )}

          <IndicadorEspera
            segundos={cooldownVerificacion}
            prefijo="Podrás intentarlo de nuevo en"
          />

          <button
            type="submit"
            disabled={cargandoOtp || cooldownVerificacion > 0}
            aria-busy={cargandoOtp}
            className={`flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 py-3.5 text-sm font-black uppercase tracking-widest text-[#0e162c] transition-all duration-200 cursor-pointer hover:bg-amber-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/80 focus-visible:ring-offset-2 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 ${
              esOscuro ? 'focus-visible:ring-offset-[#0e162c]' : 'focus-visible:ring-offset-white'
            }`}
          >
            {cargandoOtp && (
              <span
                aria-hidden="true"
                className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
              />
            )}
            {cargandoOtp ? 'Guardando...' : 'Crear cuenta e ingresar'}
          </button>

          <div className="flex items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={irAOtpCorreo}
              disabled={cargandoOtp}
              className={`rounded-md text-xs font-bold underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/80 focus-visible:ring-offset-2 disabled:no-underline disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${
                esOscuro ? 'focus-visible:ring-offset-[#0e162c]' : 'focus-visible:ring-offset-white'
              } ${
                esOscuro ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Cambiar correo
            </button>

            <button
              type="button"
              onClick={manejarReenviar}
              disabled={cargandoOtp || cooldownReenvio > 0}
              className={`rounded-md text-xs font-bold underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/80 focus-visible:ring-offset-2 disabled:no-underline disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${
                esOscuro ? 'focus-visible:ring-offset-[#0e162c]' : 'focus-visible:ring-offset-white'
              } ${
                esOscuro ? 'text-amber-400 hover:text-amber-300' : 'text-amber-700 hover:text-amber-800'
              }`}
            >
              Solicitar otro código
            </button>
          </div>

          <IndicadorEspera segundos={cooldownReenvio} />
        </form>
      )}

        </>
      )}
    </ModalBase>
  );
}
