import { useMemo } from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import { obtenerRangoFechaNacimiento, validarFechaNacimientoNuevoUsuario } from '../../utils/validacionRegistro';

export function PasoFechaNacimiento({ valor, onCambiar, error: errorExterno }) {
  const { modoOscuro } = useTheme();
  const textoSecundario = modoOscuro ? 'text-slate-400' : 'text-slate-600';
  const rango = useMemo(() => obtenerRangoFechaNacimiento(), []);
  const error = errorExterno ?? (valor ? validarFechaNacimientoNuevoUsuario(valor) : '');

  return (
    <div>
      <h2 id="titulo-paso" tabIndex={-1} className={`text-2xl font-black tracking-tight outline-none sm:text-3xl ${modoOscuro ? 'text-white' : 'text-slate-900'}`}>
        ¿Cuál es tu fecha de nacimiento?
      </h2>
      <p className={`mt-2 text-sm ${textoSecundario}`}>
        La usamos para calcular tu edad y personalizar tu experiencia. Edad permitida: 11 a 100 años. Se acepta si cumples la edad en este año.
      </p>

      <div className="mt-6">
        <label htmlFor="onboarding-fecha-nacimiento" className={`mb-1 block text-xs font-bold uppercase tracking-wider ${textoSecundario}`}>
          Fecha de nacimiento <span className="text-red-500" aria-hidden="true">*</span>
        </label>
        <input
          id="onboarding-fecha-nacimiento"
          name="fecha_nacimiento"
          type="date"
          required
          value={valor ?? ''}
          onChange={(e) => onCambiar(e.target.value || null)}
          min={rango.min}
          max={rango.max}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? 'onboarding-fecha-nacimiento-error' : 'onboarding-fecha-nacimiento-ayuda'}
          className={`box-border block min-h-[44px] w-full max-w-full min-w-0 rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400/50 ${
            error
              ? 'border-red-400 focus:ring-red-400/40'
              : modoOscuro ? 'bg-[#18223f] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
          } ${modoOscuro && !error ? '' : ''}`}
        />
        {error ? (
          <p id="onboarding-fecha-nacimiento-error" role="alert" className="mt-2 text-xs font-medium text-red-400">
            {error}
          </p>
        ) : (
          <p id="onboarding-fecha-nacimiento-ayuda" className={`mt-2 text-xs ${textoSecundario}`}>
            Debe corresponder a una edad entre 11 y 100 años.
          </p>
        )}
      </div>
    </div>
  );
}
