import { useState, useEffect } from 'react';
import { useTheme } from '../../../contexts/ThemeContext';
import { ModalExito } from '../../modals/ModalExito';
import { api } from '../../../services/api';
import { useAutenticacion } from '../../../contexts/AuthContext';
import { BotonCerrar } from '../../ui/BotonCerrar';
import { Alerta } from '../../ui/Alerta';
import { CampoTexto } from '../../ui/CampoTexto';
import { CampoSelect } from '../../ui/CampoSelect';
import { ModalBase } from '../../ui/ModalBase';
import { useLicenciaturas } from '../../../hooks/useLicenciaturas';
import { validarFormularioInscripcion } from '../../../utils/inscripcion';
import { PasoConfirmacionInscripcion } from './PasoConfirmacionInscripcion';

export function FormularioInscripcion({ club, onClose }) {
  const { usuario, clubesPostulados, actualizarClubesPostulados, refrescarInscripcionActiva } = useAutenticacion();
  const [formulario, setFormulario] = useState({
    id_club: club.id_club || club.id,
    nombre_completo: usuario?.nombre_completo || '',
    matricula: usuario?.institutional_id || '',
    id_licenciatura: usuario?.id_licenciatura ? String(usuario.id_licenciatura) : '',    cuatrimestre: usuario?.cuatrimestre ? String(usuario.cuatrimestre) : '',

    telefono_contacto: '',
    motivo_ingreso: '',
  });
  const [preguntasExtra, setPreguntasExtra] = useState([]);
  const [respuestasExtra, setRespuestasExtra] = useState({});
  // La licenciatura se guarda como id del catálogo, no como texto: el backend lo
  // valida contra cat_licenciaturas y todas las lecturas lo traen con
  // LEFT JOIN ... AS carrera.
  const { licenciaturas, loading: cargandoCatalogos, error: errorCatalogos, recargar } = useLicenciaturas();
  const opcionesLicenciatura = licenciaturas.map((l) => ({
    value: String(l.id_licenciatura),
    label: l.nombre,
  }));
  const nombreLicenciatura = licenciaturas.find(
    (l) => String(l.id_licenciatura) === String(formulario.id_licenciatura),
  )?.nombre;
  const idClubActual = club.id_club || club.id;
  const yaPostulado = clubesPostulados.includes(idClubActual);
  const limiteAlcanzado = clubesPostulados.length >= 3;
  const bloqueado = yaPostulado || limiteAlcanzado;
  const datosPrecargados = !!usuario?.institutional_id;

  useEffect(() => {
    const idClub = club.id_club || club.id;
    if (!idClub) return;
    let cancelado = false;
    (async () => {
      try {
        const data = await api.get(`/clubes/${idClub}/preguntas`);
        if (cancelado) return;
        setPreguntasExtra(Array.isArray(data) ? data : []);
      } catch {
        if (!cancelado) setPreguntasExtra([]);
      }
    })();
    return () => { cancelado = true; };
  }, [club.id_club, club.id]);

  useEffect(() => {
    if (usuario?.id_licenciatura) return;
    let cancelado = false;
    (async () => {
      try {
        const data = await api.get('/auth/me');
        if (cancelado) return;
        const lic = data?.id_licenciatura;
        if (lic) {
          setFormulario((prev) => (prev.id_licenciatura ? prev : { ...prev, id_licenciatura: String(lic) }));
        }
      } catch {
        // Ignorar: el campo quedará editable.
      }
    })();
    return () => { cancelado = true; };
  }, [usuario?.id_licenciatura]);

  const [errores, setErrores] = useState({});
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [errorApi, setErrorApi] = useState('');
  const [confirmando, setConfirmando] = useState(false);
  const [confirmado, setConfirmado] = useState(false);

  function validar() {
    return validarFormularioInscripcion(formulario, datosPrecargados);
  }

  function manejarCambio(e) {
    const { name, value } = e.target;
    if (name === 'id_licenciatura' && usuario?.id_licenciatura) return;
    if (name === 'matricula' || name === 'telefono_contacto') {
      if (!/^\d*$/.test(value)) return;
    }
    setFormulario((prev) => ({ ...prev, [name]: value }));
    if (errores[name]) setErrores((prev) => ({ ...prev, [name]: '' }));
  }

  function manejarConfirmacion(e) {
    e.preventDefault();
    setErrorApi('');
    const errs = validar();
    setErrores(errs);
    if (Object.keys(errs).length > 0) return;
    setConfirmando(true);
  }

  async function manejarEnvio() {
    setEnviando(true);
    try {
      await api.createFormulario({
        ...formulario,
        id_licenciatura: Number(formulario.id_licenciatura),
        cuatrimestre: parseInt(formulario.cuatrimestre, 10),
        respuestas_extra: respuestasExtra,
      });
      await refrescarInscripcionActiva();
      actualizarClubesPostulados((prev) => [...prev, idClubActual]);
      setEnviado(true);
    } catch (err) {
      setErrorApi(err.message);
      setConfirmando(false);
    } finally {
      setEnviando(false);
    }
  }

  const { tema, modoOscuro } = useTheme();

  return (
    <>
      <ModalBase show={true} onClose={() => {}}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className={`text-xl font-black ${tema.title}`}>Formulario de Inscripción</h2>
            <p className={`text-sm mt-0.5 ${tema.subtitle}`}>{club.nombre_club}</p>
          </div>
          <BotonCerrar onClick={onClose} etiqueta="Cerrar formulario" />
        </div>

        {limiteAlcanzado && <Alerta tipo="error" mensaje="Has alcanzado el límite de 3 postulaciones. No puedes enviar más formularios." />}
        {yaPostulado && !limiteAlcanzado && <Alerta tipo="warning" mensaje="Ya te has postulado a este club en esta convocatoria." />}

        {confirmando ? (
          <PasoConfirmacionInscripcion
            formulario={formulario}
            nombreLicenciatura={nombreLicenciatura}
            errorApi={errorApi}
            confirmado={confirmado}
            setConfirmado={setConfirmado}
            enviando={enviando}
            manejarEnvio={manejarEnvio}
            onEditar={() => { setConfirmando(false); setConfirmado(false); setErrorApi(''); }}
            modoOscuro={modoOscuro}
            tema={tema}
          />
        ) : (
          <form onSubmit={manejarConfirmacion} className="space-y-4">
            <CampoTexto
              label="Nombre Completo"
              name="nombre_completo"
              value={formulario.nombre_completo}
              onChange={manejarCambio}
              placeholder="Tu nombre completo"
              readOnly={datosPrecargados}
              required
              error={errores.nombre_completo}
            />

            <CampoTexto
              label="Matrícula"
              name="matricula"
              value={formulario.matricula}
              onChange={manejarCambio}
              placeholder="Ej: 00906641"
              readOnly={datosPrecargados}
              required
              error={errores.matricula}
              maxLength={8}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <CampoSelect
                label="Licenciatura"
                name="id_licenciatura"
                value={formulario.id_licenciatura}
                onChange={manejarCambio}
                opciones={opcionesLicenciatura}
                placeholder={cargandoCatalogos ? 'Cargando...' : 'Selecciona tu licenciatura'}
                disabled={cargandoCatalogos || !!usuario?.id_licenciatura}
                required
                error={errores.id_licenciatura}
              />
              <CampoSelect label="Cuatrimestre" name="cuatrimestre" value={formulario.cuatrimestre} onChange={manejarCambio} opciones={['1','2','3','4','5','6','7','8','9']} placeholder="Selecciona" required error={errores.cuatrimestre} />
            </div>

            {errorCatalogos && (
              <Alerta tipo="error" mensaje="No se pudieron cargar las licenciaturas. Revisa tu conexión e inténtalo otra vez.">
                <button
                  type="button"
                  onClick={() => recargar()}
                  className="mt-2 underline font-bold cursor-pointer"
                >
                  Reintentar
                </button>
              </Alerta>
            )}

            <CampoTexto label="Teléfono de Contacto" name="telefono_contacto" value={formulario.telefono_contacto} onChange={manejarCambio} placeholder="+52 981 123 4567" type="tel" required error={errores.telefono_contacto} maxLength={10} />

            <CampoTexto label="¿Por qué quieres unirte?" name="motivo_ingreso" value={formulario.motivo_ingreso} onChange={manejarCambio} placeholder="Cuéntanos tus motivaciones..." type="textarea" required error={errores.motivo_ingreso} maxLength={200} />

            <CampoTexto label="Experiencia Previa" name="experiencia_previa" value={formulario.experiencia_previa} onChange={manejarCambio} placeholder="¿Has participado en algo similar antes?" type="textarea" maxLength={200} />

            {preguntasExtra.map((p) => (
              <div key={p.id_pregunta} className="space-y-1">
                <label className={`block text-sm font-bold ${tema.isDark ? 'text-slate-200' : 'text-slate-800'}`}>
                  {p.etiqueta}{p.obligatorio ? ' *' : ''}
                </label>
                {p.tipo === 'textarea' ? (
                  <textarea
                    value={respuestasExtra[p.id_pregunta] ?? ''}
                    onChange={(e) => setRespuestasExtra((prev) => ({ ...prev, [p.id_pregunta]: e.target.value }))}
                    required={p.obligatorio}
                    className={`box-border min-w-0 max-w-full w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400/50 ${tema.isDark ? 'bg-[#18223f] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                  />
                ) : p.tipo === 'seleccion' ? (
                  <select
                    value={respuestasExtra[p.id_pregunta] ?? ''}
                    onChange={(e) => setRespuestasExtra((prev) => ({ ...prev, [p.id_pregunta]: e.target.value }))}
                    required={p.obligatorio}
                    className={`box-border min-w-0 max-w-full w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400/50 ${tema.isDark ? 'bg-[#18223f] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                  >
                    <option value="">Selecciona una opción</option>
                    {(p.configuracion?.opciones || []).map((op, i) => (
                      <option key={i} value={op}>{op}</option>
                    ))}
                  </select>
                ) : p.tipo === 'numero' ? (
                  <input
                    type="number"
                    value={respuestasExtra[p.id_pregunta] ?? ''}
                    onChange={(e) => setRespuestasExtra((prev) => ({ ...prev, [p.id_pregunta]: e.target.value }))}
                    required={p.obligatorio}
                    min={p.configuracion?.min}
                    max={p.configuracion?.max}
                    className={`box-border min-w-0 max-w-full w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400/50 ${tema.isDark ? 'bg-[#18223f] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                  />
                ) : p.tipo === 'fecha' ? (
                  <input
                    type="date"
                    value={respuestasExtra[p.id_pregunta] ?? ''}
                    onChange={(e) => setRespuestasExtra((prev) => ({ ...prev, [p.id_pregunta]: e.target.value }))}
                    required={p.obligatorio}
                    className={`box-border min-w-0 max-w-full w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400/50 ${tema.isDark ? 'bg-[#18223f] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                  />
                ) : (
                  <input
                    type="text"
                    value={respuestasExtra[p.id_pregunta] ?? ''}
                    onChange={(e) => setRespuestasExtra((prev) => ({ ...prev, [p.id_pregunta]: e.target.value }))}
                    required={p.obligatorio}
                    className={`box-border min-w-0 max-w-full w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400/50 ${tema.isDark ? 'bg-[#18223f] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                  />
                )}
              </div>
            ))}

            <Alerta tipo="error" mensaje={errorApi} />

            <button
              type="submit"
              disabled={enviando || bloqueado}
              className="w-full bg-amber-400 hover:bg-amber-500 disabled:opacity-50 disabled:cursor-not-allowed text-[#0e162c] font-black text-sm uppercase tracking-widest rounded-xl py-3.5 transition-all duration-200 cursor-pointer active:scale-[0.98] mt-2"
            >
              Revisar Formulario
            </button>

            <p className={`text-xs text-center ${tema.isDark ? 'text-slate-500' : 'text-slate-400'}`}>
              No puedes cancelar tu postulación una vez enviada
            </p>
          </form>
        )}
      </ModalBase>

      {enviado && <ModalExito onClose={onClose} />}
    </>
  );
}
