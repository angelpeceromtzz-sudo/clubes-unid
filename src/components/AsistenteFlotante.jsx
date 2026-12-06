import { useEffect, useRef, useState } from 'react';
import { X, Send } from 'lucide-react';
import { request } from '../services/api-core';
import { ExpedienteChat } from './ExpedienteChat';
import { UrielAvatar } from './UrielAvatar';
import { ResultadoVisualChat, FuentesChat } from './ResultadoVisualChat';
import './AsistenteFlotante.css';

const ejemplos = [
  { pregunta: '¿Cuántos clubes activos hay?', etiqueta: 'Clubes activos' },
  { pregunta: '¿Qué club tiene más miembros?', etiqueta: 'Más miembros' },
  { pregunta: '¿Cuántos alumnos hay?', etiqueta: 'Total alumnos' },
];

function expresionDeRespuesta(resultado) {
  if (resultado.expediente) return 'orgullo';
  if (resultado.persona) return 'curiosidad';
  if (/^(no encontr[eé]|no hay|no tengo|faltan datos|para consultar)/i.test(resultado.respuesta || '')) return 'confusion';
  return 'feliz';
}

export function AsistenteFlotante() {
  const [abierto, setAbierto] = useState(false);
  const [pregunta, setPregunta] = useState('');
  const [mensajes, setMensajes] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [expresion, setExpresion] = useState('saludo');
  const [ratonEncima, setRatonEncima] = useState(false);
  const [enfocado, setEnfocado] = useState(false);
  const [contexto, setContexto] = useState(null);
  const listaRef = useRef(null);
  const launcherRef = useRef(null);
  const inputRef = useRef(null);
  const dialogoRef = useRef(null);
  const estabaAbiertoRef = useRef(false);
  const frameViewportRef = useRef(null);
  const altoSinTecladoRef = useRef(typeof window === 'undefined' ? 0 : window.visualViewport?.height || window.innerHeight);
  const [tecladoVisible, setTecladoVisible] = useState(false);
  const [metricasViewport, setMetricasViewport] = useState(() => ({
    alto: typeof window === 'undefined' ? 0 : window.visualViewport?.height || window.innerHeight,
    desplazamientoSuperior: typeof window === 'undefined' ? 0 : window.visualViewport?.offsetTop || 0,
  }));
  const [esViewportMovil, setEsViewportMovil] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 639px)').matches);

  useEffect(() => {
    const actualizarViewport = () => {
      if (frameViewportRef.current !== null) return;
      frameViewportRef.current = window.requestAnimationFrame(() => {
        frameViewportRef.current = null;
        const viewport = window.visualViewport;
        const alto = viewport?.height || window.innerHeight;
        const desplazamientoSuperior = viewport?.offsetTop || 0;
        setMetricasViewport((actual) => (
          Math.abs(actual.alto - alto) < 1
            && Math.abs(actual.desplazamientoSuperior - desplazamientoSuperior) < 1
            ? actual
            : { alto, desplazamientoSuperior }
        ));
        if (document.activeElement === inputRef.current) {
          setTecladoVisible(altoSinTecladoRef.current - alto > 120);
        } else {
          altoSinTecladoRef.current = alto;
          setTecladoVisible(false);
        }
      });
    };
    actualizarViewport();
    window.visualViewport?.addEventListener('resize', actualizarViewport);
    window.visualViewport?.addEventListener('scroll', actualizarViewport);
    window.addEventListener('resize', actualizarViewport);
    return () => {
      if (frameViewportRef.current !== null) window.cancelAnimationFrame(frameViewportRef.current);
      window.visualViewport?.removeEventListener('resize', actualizarViewport);
      window.visualViewport?.removeEventListener('scroll', actualizarViewport);
      window.removeEventListener('resize', actualizarViewport);
    };
  }, []);

  useEffect(() => {
    const consulta = window.matchMedia('(max-width: 639px)');
    const actualizar = () => setEsViewportMovil(consulta.matches);
    actualizar();
    consulta.addEventListener('change', actualizar);
    return () => consulta.removeEventListener('change', actualizar);
  }, []);

  useEffect(() => {
    if (!abierto) return undefined;
    const overflowAnterior = document.body.style.overflow;
    if (esViewportMovil) document.body.style.overflow = 'hidden';
    if (esViewportMovil) dialogoRef.current?.querySelector('button')?.focus();
    else inputRef.current?.focus();

    const manejarTeclado = (evento) => {
      if (evento.key === 'Escape') {
        evento.preventDefault();
        setAbierto(false);
        return;
      }
      if (evento.key !== 'Tab' || !dialogoRef.current) return;
      const enfocables = [...dialogoRef.current.querySelectorAll('button:not(:disabled), input:not(:disabled), [href], [tabindex]:not([tabindex="-1"])')]
        .filter((elemento) => elemento.getClientRects().length > 0);
      if (!enfocables.length) return;
      const primero = enfocables[0];
      const ultimo = enfocables[enfocables.length - 1];
      if (evento.shiftKey && document.activeElement === primero) {
        evento.preventDefault();
        ultimo.focus();
      } else if (!evento.shiftKey && document.activeElement === ultimo) {
        evento.preventDefault();
        primero.focus();
      }
    };
    document.addEventListener('keydown', manejarTeclado);
    return () => {
      document.body.style.overflow = overflowAnterior;
      document.removeEventListener('keydown', manejarTeclado);
    };
  }, [abierto, esViewportMovil]);

  useEffect(() => {
    if (abierto) estabaAbiertoRef.current = true;
    else if (estabaAbiertoRef.current) {
      launcherRef.current?.focus();
      estabaAbiertoRef.current = false;
    }
  }, [abierto]);

  useEffect(() => {
    if (abierto && listaRef.current) listaRef.current.scrollTo({ top: listaRef.current.scrollHeight, behavior: 'smooth' });
  }, [abierto, mensajes.length, cargando]);

  useEffect(() => {
    if (abierto && listaRef.current) {
      listaRef.current.scrollTo({ top: listaRef.current.scrollHeight, behavior: 'auto' });
    }
  }, [abierto, metricasViewport.alto]);

  async function enviarTexto(texto) {
    const contenido = texto.trim();
    if (!contenido || cargando) return;
    setPregunta('');
    setMensajes(actual => [...actual, { rol: 'usuario', texto: contenido }]);
    setCargando(true);
    setExpresion('pensando');
    try {
      const historial = mensajes.slice(-6).map(({ rol, texto: anterior }) => ({ rol, texto: anterior }));
      const resultado = await request('/asistente/consultar', { method: 'POST', body: JSON.stringify({ pregunta: contenido, historial, contexto }) });
      const gesto = expresionDeRespuesta(resultado);
      setMensajes(actual => [...actual, { rol: 'asistente', texto: resultado.respuesta, expediente: resultado.expediente, persona: resultado.persona, visualizacion: resultado.visualizacion, fuentes: resultado.fuentes, gesto }]);
      setContexto(resultado.contexto || null);
      setExpresion(gesto);
    } catch (error) {
      setMensajes(actual => [...actual, { rol: 'asistente', texto: error.message || 'No pude responder en este momento.', gesto: 'preocupacion' }]);
      setExpresion('preocupacion');
    } finally {
      setCargando(false);
    }
  }

  function enviar(event) {
    event.preventDefault();
    void enviarTexto(pregunta);
  }

  async function abrirExpediente(persona) {
    if (cargando) return;
    setMensajes(actual => actual.map(mensaje => mensaje.persona?.id === persona.id ? { ...mensaje, persona: null } : mensaje));
    setCargando(true);
    setExpresion('pensando');
    try {
      const resultado = await request('/asistente/consultar', { method: 'POST', body: JSON.stringify({ accion: 'ver_expediente', idUsuario: persona.id }) });
      setMensajes(actual => [...actual, { rol: 'asistente', texto: resultado.respuesta, expediente: resultado.expediente, fuentes: resultado.fuentes, gesto: 'orgullo' }]);
      setContexto(resultado.contexto || null);
      setExpresion('orgullo');
    } catch (error) {
      setMensajes(actual => [...actual, { rol: 'asistente', texto: error.message || 'No pude abrir el expediente.', gesto: 'preocupacion' }]);
      setExpresion('preocupacion');
    } finally {
      setCargando(false);
    }
  }

  function descartarExpediente(mensaje) {
    setMensajes(actual => [...actual.map(item => item === mensaje ? { ...item, persona: null } : item), { rol: 'asistente', texto: 'Claro. Dime qué más te gustaría consultar.', gesto: 'saludo' }]);
    setExpresion('saludo');
  }

  return <div
    className="asistente-flotante"
    data-abierto={abierto}
    style={{
      '--uriel-vv': `${metricasViewport.alto}px`,
      '--uriel-vv-offset': `${metricasViewport.desplazamientoSuperior}px`,
    }}
  >
    {abierto && <>
      <button type="button" className="asistente-flotante__backdrop" onClick={() => setAbierto(false)} aria-label="Cerrar chat con Uriel" tabIndex={-1} />
      <section ref={dialogoRef} role="dialog" aria-modal={esViewportMovil ? 'true' : undefined} aria-labelledby="uriel-chat-titulo" className="asistente-flotante__panel flex flex-col overflow-hidden border border-amber-400/30 bg-white shadow-2xl dark:bg-[#0e162c]">
      <header className="flex items-center gap-3 border-b border-amber-400/20 bg-amber-50/60 px-4 py-3 dark:bg-[#0a1128]">
        <UrielAvatar expresion={cargando ? 'pensando' : expresion} tamano="header" />
        <div className="min-w-0 flex-1"><h2 id="uriel-chat-titulo" className="font-black text-[#0e162c] dark:text-white">Uriel <span className="text-amber-600 dark:text-amber-400">· ClubsUNID</span></h2><p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />Tu asistente de consulta</p></div>
        <button type="button" onClick={() => setAbierto(false)} aria-label="Cerrar chat con Uriel" className="rounded-lg p-1 text-slate-600 hover:bg-amber-400/15 hover:text-amber-700 focus-visible:outline-2 focus-visible:outline-amber-400 dark:text-slate-300 dark:hover:text-amber-300"><X size={20} /></button>
      </header>
      <div ref={listaRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain p-4" aria-live="polite">
        {mensajes.length === 0 && <div className="rounded-2xl border border-amber-400/20 bg-amber-50/50 p-4 dark:bg-[#18223f]">
          <div className="flex items-center gap-3"><UrielAvatar expresion="saludo" tamano="bienvenida" decorativo={false} /><div><p className="font-black text-[#0e162c] dark:text-white">¡Hola! Soy Uriel.</p><p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">Puedo ayudarte a consultar clubes, actividades y expedientes. ¿Qué te gustaría saber?</p></div></div>
          {!(esViewportMovil && tecladoVisible) && <div className="mt-4 flex flex-wrap gap-2">{ejemplos.map(({ pregunta: sugerencia }) => <button key={sugerencia} type="button" onClick={() => void enviarTexto(sugerencia)} className="rounded-full border border-amber-400/40 bg-white px-3 py-1.5 text-left text-xs font-medium text-[#0e162c] transition hover:border-amber-500 hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-amber-400 dark:bg-[#0e162c] dark:text-slate-200 dark:hover:bg-amber-400/10">{sugerencia}</button>)}</div>}
        </div>}
        {mensajes.map((mensaje, indice) => mensaje.rol === 'usuario' ? <div key={indice} className="ml-10 rounded-2xl rounded-br-md bg-blue-600 p-3 text-sm text-white whitespace-pre-wrap">{mensaje.texto}</div> : <div key={indice} className="flex items-start gap-2.5">
          <UrielAvatar expresion={mensaje.gesto || 'feliz'} />
          <div className={`min-w-0 flex-1 rounded-2xl rounded-tl-md text-sm whitespace-pre-wrap ${mensaje.expediente ? 'text-slate-900 dark:text-white' : 'border border-amber-400/15 bg-amber-50/60 p-3 text-slate-900 dark:bg-[#18223f] dark:text-white'}`}>
            <span className="mb-1 block text-[10px] font-black uppercase tracking-wider text-amber-700 dark:text-amber-300">Uriel</span>
            {mensaje.texto}
            <ResultadoVisualChat visualizacion={mensaje.visualizacion} />
            {mensaje.persona && <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" disabled={cargando} onClick={() => void abrirExpediente(mensaje.persona)} className="rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-black text-[#0e162c] hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-amber-600 disabled:opacity-50">Ver expediente</button>
              <button type="button" onClick={() => descartarExpediente(mensaje)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs hover:border-amber-400 dark:border-slate-600">Ahora no</button>
            </div>}
            {mensaje.expediente && <ExpedienteChat ficha={mensaje.expediente} />}
            <FuentesChat fuentes={mensaje.fuentes} />
          </div>
        </div>)}
        {cargando && <div className="flex items-center gap-2.5" role="status"><UrielAvatar expresion="pensando" /><div className="rounded-2xl rounded-tl-md border border-amber-400/15 bg-amber-50/60 px-3 py-2 text-xs text-slate-600 dark:bg-[#18223f] dark:text-slate-300">Uriel está pensando<span className="uriel-puntos" aria-hidden="true">…</span></div></div>}
      </div>
      {mensajes.length > 0 && !(esViewportMovil && tecladoVisible) && <div className="shrink-0 border-t border-amber-400/20 bg-white px-3 pt-2 dark:bg-[#0e162c]">
        <p className="mb-1.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">Preguntas sugeridas</p>
        <div role="group" aria-label="Preguntas sugeridas para Uriel" className="flex flex-wrap gap-2 pb-2">
          {ejemplos.map(({ pregunta: sugerencia, etiqueta }) => <button key={sugerencia} type="button" disabled={cargando} aria-label={sugerencia} onClick={() => void enviarTexto(sugerencia)} className="max-w-full rounded-full border border-amber-400/40 bg-amber-50 px-3 py-1.5 text-left text-xs font-medium text-[#0e162c] transition hover:border-amber-500 hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-amber-400 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#18223f] dark:text-slate-200 dark:hover:bg-amber-400/10">{etiqueta}</button>)}
        </div>
      </div>}
      <form onSubmit={enviar} className="flex shrink-0 gap-2 border-t border-amber-400/20 p-3">
        <input ref={inputRef} aria-label="Escribe tu pregunta para Uriel" value={pregunta} onChange={event => setPregunta(event.target.value)} onBlur={() => setTecladoVisible(false)} maxLength={600} placeholder="Pregúntale a Uriel…" className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-base text-slate-900 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/25 dark:border-slate-700 dark:bg-[#18223f] dark:text-white sm:text-sm" />
        <button type="submit" disabled={cargando || !pregunta.trim()} aria-label="Enviar pregunta a Uriel" className="rounded-lg bg-amber-400 px-3 text-[#0e162c] hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-amber-600 disabled:opacity-50"><Send size={18} /></button>
      </form>
      </section>
    </>}
    <button ref={launcherRef} type="button" onClick={() => setAbierto(valor => !valor)} onMouseEnter={() => setRatonEncima(true)} onMouseLeave={() => setRatonEncima(false)} onFocus={() => setEnfocado(true)} onBlur={() => setEnfocado(false)} aria-expanded={abierto} aria-label={abierto ? 'Cerrar chat con Uriel' : 'Abrir chat con Uriel'} className="asistente-flotante__launcher relative ml-auto flex h-16 w-16 cursor-pointer items-center justify-center rounded-full border border-amber-300/50 bg-[#0e162c] shadow-lg shadow-slate-900/20 transition hover:scale-105 hover:bg-[#18223f] hover:ring-4 hover:ring-amber-400/30 active:scale-95 focus-visible:outline-2 focus-visible:outline-amber-400 dark:bg-amber-400 dark:hover:bg-amber-300"><UrielAvatar expresion={cargando ? 'pensando' : ratonEncima || enfocado ? 'feliz' : expresion} tamano="boton" /><span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-emerald-500 dark:border-[#0e162c]" aria-hidden="true" /></button>
  </div>;
}
