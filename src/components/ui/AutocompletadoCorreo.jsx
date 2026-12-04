import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTheme } from '../../contexts/ThemeContext';
import { DOMINIOS_OTP } from '../../utils/otpAcceso';
import { obtenerSugerenciasCorreo } from '../../utils/autocompletadoCorreo';
import { CampoTexto } from './CampoTexto';
import { Icono } from './Icono';

/**
 * Campo de correo con sugerencias de dominios institucionales.
 * El valor solo cambia cuando el usuario elige explícitamente una opción.
 * La lista se monta en un portal: así no aumenta el scroll del modal que lo
 * contiene (antes aparecía un scrollbar ámbar solo al escribir).
 */
export function AutocompletadoCorreo({
  name,
  value,
  onChange,
  onBlur,
  onSeleccionar,
  dominios = DOMINIOS_OTP,
  ...propsCampo
}) {
  const { modoOscuro } = useTheme();
  const inputInternoRef = useRef(null);
  const envoltorioRef = useRef(null);
  const listaRef = useRef(null);
  const [abierto, setAbierto] = useState(false);
  const [indiceActivo, setIndiceActivo] = useState(-1);
  const [posicion, setPosicion] = useState(null);
  const esOscuro = modoOscuro;

  const sugerencias = obtenerSugerenciasCorreo(value, dominios);
  const mostrar = abierto && sugerencias.length > 0;
  const idLista = `${name || 'correo'}-sugerencias`;
  const idEtiqueta = `${idLista}-etiqueta`;

  const calcularPosicion = useCallback(() => {
    const entrada = inputInternoRef.current || envoltorioRef.current;
    if (!entrada) return;
    const rect = entrada.getBoundingClientRect();
    const alturaEstimada = Math.min(208, sugerencias.length * 45 + 44);
    const espacioAbajo = window.innerHeight - rect.bottom;
    const abrirAbajo = espacioAbajo >= alturaEstimada || espacioAbajo >= rect.top;
    setPosicion(abrirAbajo
      ? { left: rect.left, top: rect.bottom + 6, width: rect.width }
      : { left: rect.left, bottom: window.innerHeight - rect.top + 6, width: rect.width });
  }, [sugerencias.length]);

  useEffect(() => {
    if (!mostrar) return undefined;
    const cerrarFuera = (evento) => {
      if (envoltorioRef.current?.contains(evento.target) || listaRef.current?.contains(evento.target)) return;
      setAbierto(false);
      setPosicion(null);
      setIndiceActivo(-1);
    };
    const recolocar = () => calcularPosicion();
    document.addEventListener('pointerdown', cerrarFuera);
    window.addEventListener('resize', recolocar);
    window.addEventListener('scroll', recolocar, true);
    return () => {
      document.removeEventListener('pointerdown', cerrarFuera);
      window.removeEventListener('resize', recolocar);
      window.removeEventListener('scroll', recolocar, true);
    };
  }, [mostrar, calcularPosicion]);

  function seleccionar(sugerencia) {
    setAbierto(false);
    setPosicion(null);
    setIndiceActivo(-1);
    onSeleccionar?.(sugerencia);
    inputInternoRef.current?.focus();
  }

  function manejarCambio(e) {
    onChange?.(e);
    setAbierto(true);
    setIndiceActivo(-1);
    calcularPosicion();
  }

  function manejarFoco() {
    setAbierto(true);
    calcularPosicion();
  }

  function manejarBlur(e) {
    setAbierto(false);
    setPosicion(null);
    setIndiceActivo(-1);
    onBlur?.(e);
  }

  function manejarTeclado(e) {
    if (!mostrar) {
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setIndiceActivo((indice) => (indice + 1) % sugerencias.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setIndiceActivo((indice) => (indice <= 0 ? sugerencias.length - 1 : indice - 1));
    } else if (e.key === 'Enter' && indiceActivo >= 0) {
      e.preventDefault();
      seleccionar(sugerencias[indiceActivo]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setAbierto(false);
      setPosicion(null);
      setIndiceActivo(-1);
    } else if (e.key === 'Tab') {
      setAbierto(false);
      setPosicion(null);
      setIndiceActivo(-1);
    }
  }

  const lista = mostrar && posicion ? (
    <div
      ref={listaRef}
      role="presentation"
      style={{
        left: posicion.left,
        width: posicion.width,
        ...(posicion.top != null ? { top: posicion.top } : { bottom: posicion.bottom }),
      }}
      className={`fixed z-[200] overflow-hidden rounded-xl border shadow-xl ${
        esOscuro
          ? 'border-amber-400/30 bg-[#0e162c] shadow-black/50'
          : 'border-amber-500/30 bg-white shadow-slate-300/70'
      }`}
    >
      <p
        id={idEtiqueta}
        className={`border-b px-3 py-2 text-[10px] font-black uppercase tracking-widest ${
          esOscuro
            ? 'border-slate-700/60 text-amber-400/80'
            : 'border-slate-200 text-amber-700'
        }`}
      >
        Dominios institucionales
      </p>
      <div
        id={idLista}
        role="listbox"
        aria-labelledby={idEtiqueta}
        className="max-h-52 overflow-y-auto py-1 scrollbar-amber"
      >
        {sugerencias.map((sugerencia, indice) => {
          const activo = indice === indiceActivo;

          return (
            <button
              key={sugerencia}
              type="button"
              id={`${idLista}-opcion-${indice}`}
              role="option"
              aria-selected={activo}
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => setIndiceActivo(indice)}
              onClick={() => seleccionar(sugerencia)}
              className={`flex w-full cursor-pointer items-center gap-2 px-3 py-2.5 text-left text-sm transition-colors ${
                activo
                  ? esOscuro
                    ? 'bg-amber-400/15 text-amber-300'
                    : 'bg-amber-100 text-amber-800'
                  : esOscuro
                    ? 'text-slate-200 hover:bg-amber-400/10'
                    : 'text-slate-700 hover:bg-amber-50'
              }`}
            >
              <Icono nombre="mail" className="h-4 w-4 shrink-0 text-amber-400" />
              <span className="break-all">{sugerencia}</span>
            </button>
          );
        })}
      </div>
    </div>
  ) : null;

  return (
    <div className="relative" ref={envoltorioRef}>
      <CampoTexto
        {...propsCampo}
        name={name}
        value={value}
        onChange={manejarCambio}
        onBlur={manejarBlur}
        inputRef={inputInternoRef}
        inputProps={{
          onKeyDown: manejarTeclado,
          onFocus: manejarFoco,
          role: 'combobox',
          'aria-autocomplete': 'list',
          'aria-expanded': mostrar,
          'aria-controls': idLista,
          'aria-activedescendant': indiceActivo >= 0 ? `${idLista}-opcion-${indiceActivo}` : undefined,
        }}
      />
      {lista && createPortal(lista, document.body)}
    </div>
  );
}
