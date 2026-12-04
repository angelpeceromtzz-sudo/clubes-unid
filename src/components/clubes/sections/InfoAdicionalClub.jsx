import { Icono } from '../../ui/Icono';

export function InfoAdicionalClub({ club, modoOscuro }) {
  const c = {
    bg: modoOscuro ? 'bg-[#0e162c] border-slate-800' : 'bg-white border-slate-200',
    text: modoOscuro ? 'text-slate-300' : 'text-slate-600',
    title: modoOscuro ? 'text-white' : 'text-slate-900',
    fila: modoOscuro ? 'bg-slate-800/50' : 'bg-slate-50',
  };

  const cupoMaximo = Number(club.cupo_maximo) || 0;
  const cupoActual = Number(club.cupo_actual) || 0;
  const disponibles = Math.max(0, cupoMaximo - cupoActual);
  const porcentaje = cupoMaximo > 0
    ? Math.min(100, Math.max(0, Math.round((cupoActual / cupoMaximo) * 100)))
    : 0;

  const datos = [
    { icono: 'users', etiqueta: 'Cupo máximo', valor: cupoMaximo || '—' },
    { icono: 'check-circle', etiqueta: 'Registrados', valor: cupoActual },
    { icono: 'plus', etiqueta: 'Disponibles', valor: cupoMaximo ? disponibles : '—' },
    { icono: 'trophy', etiqueta: 'Categoría', valor: club.categoria || 'General' },
  ];

  return (
    <section className={`rounded-2xl border p-6 md:p-8 ${c.bg}`}>
      <div className="flex items-center gap-3 mb-5">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${modoOscuro ? 'bg-amber-500/10' : 'bg-amber-100'}`}>
          <Icono nombre="info" strokeWidth={2} className={`h-5 w-5 ${modoOscuro ? 'text-amber-400' : 'text-amber-600'}`} />
        </div>
        <div>
          <h2 className={`text-xl font-black tracking-tight ${c.title}`}>Información adicional</h2>
          <p className={`text-xs ${c.text}`}>Cupo, modalidad y lugar de las actividades del club.</p>
        </div>
      </div>

      <div className={`rounded-xl p-4 ${c.fila}`}>
        <div className="flex items-center justify-between gap-3">
          <p className={`text-xs font-bold uppercase tracking-wider ${c.title}`}>Ocupación del cupo</p>
          <span className={`text-sm font-black ${c.title}`}>
            {cupoActual} / {cupoMaximo || '—'}
          </span>
        </div>
        <div className={`mt-3 h-2 rounded-full overflow-hidden ${modoOscuro ? 'bg-slate-700' : 'bg-slate-200'}`}>
          <div
            className={`h-full rounded-full transition-all duration-300 ${porcentaje >= 100 ? 'bg-red-500' : 'bg-amber-500'}`}
            style={{ width: `${porcentaje}%` }}
          />
        </div>
        <p className={`mt-2 text-xs ${c.text}`}>
          {cupoMaximo
            ? `${porcentaje}% ocupado · ${disponibles} ${disponibles === 1 ? 'lugar disponible' : 'lugares disponibles'}`
            : 'Este club no tiene un cupo máximo definido.'}
        </p>
      </div>

      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
        {datos.map((dato) => (
          <div key={dato.etiqueta} className={`p-4 rounded-xl ${c.fila}`}>
            <div className="flex items-center gap-2">
              <Icono nombre={dato.icono} strokeWidth={2} className={`h-4 w-4 shrink-0 ${modoOscuro ? 'text-amber-400' : 'text-amber-600'}`} />
              <p className={`text-xs font-medium ${c.text}`}>{dato.etiqueta}</p>
            </div>
            <p className={`mt-2 text-xl font-black break-words ${c.title}`}>{dato.valor}</p>
          </div>
        ))}
      </div>

      {(club.participacion || club.lugar_actividades) && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {club.participacion && (
            <div className={`flex items-center gap-3 p-4 rounded-xl ${c.fila}`}>
              <Icono nombre="clipboard" strokeWidth={2} className={`h-5 w-5 shrink-0 ${modoOscuro ? 'text-amber-400' : 'text-amber-600'}`} />
              <div>
                <p className={`text-xs font-medium ${c.text}`}>Modalidad</p>
                <p className={`text-sm font-bold capitalize ${c.title}`}>{club.participacion}</p>
              </div>
            </div>
          )}
          {club.lugar_actividades && (
            <div className={`flex items-center gap-3 p-4 rounded-xl ${c.fila}`}>
              <Icono nombre="location" strokeWidth={2} className={`h-5 w-5 shrink-0 ${modoOscuro ? 'text-amber-400' : 'text-amber-600'}`} />
              <div>
                <p className={`text-xs font-medium ${c.text}`}>Lugar de actividades</p>
                <p className={`text-sm font-bold ${c.title}`}>{club.lugar_actividades}</p>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
