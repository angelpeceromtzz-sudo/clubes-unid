import { useMemo } from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import { formatearTelefonoEntrada, normalizarTelefono, validarTelefono } from '../../utils/validacionRegistro';

export function PasoTelefono({ valor, onCambiar, error: errorExterno, requerido = true }) {
  const { modoOscuro } = useTheme();
  const textoSecundario = modoOscuro ? 'text-slate-400' : 'text-slate-600';
  const digitos = normalizarTelefono(valor);
  const valorMostrar = useMemo(() => formatearTelefonoEntrada(digitos), [digitos]);
  const error = errorExterno ?? (digitos ? validarTelefono(digitos, { requerido }) : '');

  return (
    <div>
      <h2 id="titulo-paso" tabIndex={-1} className={`text-2xl font-black tracking-tight outline-none sm:text-3xl ${modoOscuro ? 'text-white' : 'text-slate-900'}`}>
        ¿Cuál es tu número de teléfono?
      </h2>
      <p className={`mt-2 text-sm ${textoSecundario}`}>
        Escribe un número de contacto de 10 dígitos. Puedes usar espacios, guiones o paréntesis; se normalizarán automáticamente.
      </p>

      <div className="mt-6">
        <label htmlFor="onboarding-telefono" className={`mb-1 block text-xs font-bold uppercase tracking-wider ${textoSecundario}`}>
          Teléfono (10 dígitos){requerido && <span className="text-red-500" aria-hidden="true"> *</span>}
        </label>
        <input
          id="onboarding-telefono"
          name="telefono"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          value={valorMostrar}
          onChange={(e) => {
            const normalizado = normalizarTelefono(e.target.value);
            onCambiar(normalizado || null);
          }}
          required={requerido}
          maxLength={14}
          placeholder="Ej: (981) 123-4567"
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? 'onboarding-telefono-error' : 'onboarding-telefono-ayuda'}
          className={`box-border block min-h-[44px] w-full max-w-full min-w-0 rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400/50 ${
            error
              ? 'border-red-400 focus:ring-red-400/40'
              : modoOscuro ? 'bg-[#18223f] border-slate-700 text-white' : 'bg-white border-slate-300 text-slate-900'
          }`}
        />
        {error ? (
          <p id="onboarding-telefono-error" role="alert" className="mt-2 text-xs font-medium text-red-400">
            {error}
          </p>
        ) : (
          <p id="onboarding-telefono-ayuda" className={`mt-2 text-xs ${textoSecundario}`}>
            Solo se guardarán 10 dígitos.
          </p>
        )}
      </div>
    </div>
  );
}
