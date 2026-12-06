import { BotonAccion } from '../ui/BotonAccion';
import { GaleriaFotosActividad } from './GaleriaFotosActividad';
import { ReaccionesCatalogo } from './ReaccionesCatalogo';

// Reacciones y galería vienen del mismo hook que usa la fila de pills (mobile),
// así que el detalle del club solo hace una lectura de cada recurso.
export function ComunidadClub({ club, reacciones }) {
  if (reacciones.cargandoGaleria) return <p>Cargando comunidad…</p>;
  if (reacciones.errorGaleria) {
    return (
      <div role="alert">
        <p>{reacciones.errorGaleria}</p>
        <BotonAccion onClick={reacciones.recargarGaleria}>Volver a intentar</BotonAccion>
      </div>
    );
  }
  return (
    <div className="space-y-8">
      <div className="hidden md:block">
        <ReaccionesCatalogo {...reacciones} />
      </div>
      <GaleriaFotosActividad fotos={reacciones.fotos} titulo={club.nombre_club} />
    </div>
  );
}
