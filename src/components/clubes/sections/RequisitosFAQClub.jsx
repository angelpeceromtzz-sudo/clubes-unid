import { Link, useLocation } from 'react-router-dom';
import { Icono } from '../../ui/Icono';

const requisitos = [
  'Ser alumno regular de UNID',
  'Disponibilidad de horario',
  'Ganas de participar y aprender',
  'Respetar las reglas del club',
];

export function RequisitosFAQClub({ modoOscuro }) {
  const ubicacion = useLocation();
  const rutaOrigen = `${ubicacion.pathname}${ubicacion.search}`;
  const c = {
    bg: modoOscuro ? "bg-[#0e162c] border-slate-800" : "bg-white border-slate-200",
    text: modoOscuro ? "text-slate-300" : "text-slate-600",
    title: modoOscuro ? "text-white" : "text-slate-900",
  };

  return (
    <section className={`rounded-2xl border p-6 md:p-8 ${c.bg}`}>
      <div className="flex items-center gap-3 mb-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${modoOscuro ? 'bg-amber-500/10' : 'bg-amber-100'}`}>
          <Icono nombre="alert-triangle" strokeWidth={2} className={`h-5 w-5 ${modoOscuro ? 'text-amber-400' : 'text-amber-600'}`} />
        </div>
        <h2 className={`text-xl font-black tracking-tight ${c.title}`}>Requisitos</h2>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {requisitos.map((req, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${modoOscuro ? 'bg-green-500/20' : 'bg-green-100'}`}>
              <Icono nombre="check" strokeWidth={3} className={`h-3.5 w-3.5 ${modoOscuro ? 'text-green-400' : 'text-green-600'}`} />
            </div>
            <span className={`text-sm font-medium ${c.text}`}>{req}</span>
          </div>
        ))}
      </div>
      <div className={`mt-5 pt-5 border-t flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${modoOscuro ? 'border-slate-800' : 'border-slate-200'}`}>
        <p className={`text-sm ${c.text}`}>¿Tienes más dudas sobre los clubes?</p>
        <Link
          to="/preguntas-frecuentes"
          state={{ rutaOrigen }}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-amber-400 text-[#0e162c] font-bold text-sm hover:bg-amber-300 transition"
        >
          Ver preguntas frecuentes
          <Icono nombre="arrow-right" strokeWidth={2} className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
