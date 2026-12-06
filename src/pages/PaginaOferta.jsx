import { useTheme } from '../contexts/ThemeContext';
import { BarraGeneral } from '../components/layout/barra-navegacion/BarraGeneral';
import { PiePagina } from '../components/layout/PiePagina';
import { CatalogoActividades } from '../components/actividades/ActividadUI';

export default function PaginaOferta() {
  const { modoOscuro } = useTheme();
  const oscuro = modoOscuro;

  return (
    <main className={oscuro ? 'bg-[#0b111e] text-white overflow-x-hidden' : 'bg-slate-50 text-slate-900 overflow-x-hidden'}>
      <section className="relative min-h-[84vh] overflow-hidden flex items-center" aria-labelledby="hero-oferta">
        <BarraGeneral flotante />
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/actividades/interunid.jpeg')" }}
          aria-hidden="true"
        />
<div className={`absolute inset-0 bg-gradient-to-r ${oscuro ? 'from-[#0b111e] via-[#0b111e]/88 to-[#0b111e]/45' : 'from-white/60 via-white/20 to-transparent'}`} aria-hidden="true" />
        <div className={`absolute inset-0 bg-gradient-to-t ${oscuro ? 'from-[#0b111e] via-transparent to-transparent' : 'from-slate-50 via-transparent to-transparent'}`} aria-hidden="true" />

        <div className="relative w-full px-6 sm:px-8 lg:px-12 xl:px-16 py-20">
          <div className="max-w-3xl space-y-6">
            <p className="text-xs sm:text-sm uppercase tracking-[0.3em] font-black text-amber-400">
              Oferta universitaria
            </p>
            <h1 id="hero-oferta" className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight leading-[0.92] text-balance">
              InterUNID
            </h1>
            <p className="text-sm uppercase tracking-[0.25em] font-bold text-amber-300">
              Deporte · Arte · Convivencia entre campus
            </p>
            <p className={`text-base sm:text-lg leading-relaxed max-w-2xl ${oscuro ? 'text-slate-300' : 'text-black'}`}>
              InterUNID reúne a la comunidad UNID en competencias deportivas y actividades artísticas que fomentan convivencia, disciplina, creatividad y trabajo en equipo.
            </p>
            <p className={`text-sm sm:text-base leading-relaxed max-w-2xl ${oscuro ? 'text-slate-400' : 'text-black'}`}>
              Incluye fútbol, voleibol, básquetbol, atletismo, tochito bandera, fotografía, dibujo y canto. Los torneos se desarrollan en distintas regiones y campus.
            </p>
          </div>
        </div>
      </section>

      <section className="px-6 sm:px-8 lg:px-12 xl:px-16 pb-16 sm:pb-24">
        <div className="max-w-6xl mx-auto">
          <div className="space-y-10">
            <CatalogoActividades enOferta soloInscripcionesAbiertas invitarParticipar />
            <section className="space-y-6"><h2 className="text-2xl font-black">Clubes y actividades</h2><p className={oscuro ? 'text-slate-400' : 'text-slate-600'}>Conoce nuestra oferta y consulta las opciones para participar.</p><CatalogoActividades enOferta excluirConInscripcionAbierta /></section>
          </div>
        </div>
      </section>

      <PiePagina />
    </main>
  );
}