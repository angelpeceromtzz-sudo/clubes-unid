import { useTheme } from '../contexts/ThemeContext';
import { useLocation, useNavigate } from 'react-router-dom';
import { BarraGeneral } from '../components/layout/barra-navegacion/BarraGeneral';
import { PiePagina } from '../components/layout/PiePagina';

export default function PaginaTerminosCondiciones() {
  const location = useLocation();
  const navigate = useNavigate();
  const { modoOscuro } = useTheme();
  const logoTo = location.state?.rutaOrigen || '/';
  const oscuro = modoOscuro;

  return (
    <main className={oscuro ? 'bg-[#0b111e] text-white' : 'bg-slate-50 text-slate-900'}>
      <BarraGeneral logoTo={logoTo} />
      <section className="max-w-4xl mx-auto px-6 sm:px-8 py-12 sm:py-16 space-y-8">
        {location.state?.desdeLogin && (
          <button
            type="button"
            onClick={() => navigate('/campus/campeche/portal', { state: { abrirLogin: true } })}
            className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${
              oscuro ? 'bg-amber-400/10 text-amber-300 hover:bg-amber-400/20' : 'bg-amber-600/10 text-amber-700 hover:bg-amber-600/20'
            }`}
          >
            <span aria-hidden="true">←</span> Volver al inicio de sesión
          </button>
        )}
        <div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">Términos y Condiciones de Uso de Clubs UNID</h1>
          <p className={`mt-2 text-sm ${oscuro ? 'text-slate-400' : 'text-slate-500'}`}>Última actualización: 29 de noviembre de 2026</p>
        </div>

        <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
          Bienvenido a Clubs UNID, la plataforma institucional desarrollada para facilitar la creación, organización, difusión, inscripción y seguimiento de actividades y clubes universitarios de la Universidad Interamericana para el Desarrollo (UNID), Campus Campeche.
        </p>
        <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
          El acceso, registro o utilización de esta plataforma atribuye la condición de usuario e implica la aceptación plena y vinculante de los presentes Términos y Condiciones. Si el usuario no está de acuerdo con estas disposiciones, deberá abstenerse de utilizar el sistema.
        </p>

        <div className="space-y-4">
          <h2 className="text-xl font-black">1. Objeto y uso de la plataforma</h2>
          <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            Clubs UNID tiene como finalidad gestionar la vida estudiantil y extracurricular del campus mediante herramientas digitales para la consulta del catálogo de clubes, postulación e inscripción a convocatorias, organización y registro de actividades (incluyendo galerías fotográficas y reacciones), consulta de horarios y periódico mural, registro de asistencias, seguimiento del expediente extracurricular y reporte de incidencias.
          </p>
          <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            El uso de la plataforma es para la comunidad autorizada y deberá realizarse exclusivamente con fines académicos, formativos, institucionales y de participación universitaria, quedando prohibido cualquier uso comercial, lucrativo o ajeno a los objetivos de la institución.
          </p>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-black">2. Perfiles de usuarios y seguridad de las credenciales</h2>
          <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            El acceso a la plataforma está restringido a integrantes autorizados de la comunidad universitaria mediante los siguientes roles operativos:
          </p>
          <ul className={`list-disc pl-6 space-y-1 ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            <li>Alumnos: Consulta de clubes, postulación, inscripción a actividades, visualización de calendario personal, reacciones y seguimiento de asistencias.</li>
            <li>Responsables de club y Vicepresidentes: Gestión de información del club, publicación de convocatorias, organización de actividades, configuración de bloques horarios y pase de lista de asistencia.</li>
            <li>Responsables de mural: Difusión y gestión de noticias y avisos institucionales en el periódico mural.</li>
            <li>Personal administrativo, Coordinación (Área VIVE) y Rectoría: Supervisión general, aprobación de convocatorias y publicaciones, gestión de usuarios, atención de incidencias y consulta de paneles directivos.</li>
            <li>Docentes / Observadores autorizados: Acompañamiento y validación académica conforme al alcance institucional asignado.</li>
          </ul>
          <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            El acceso se realiza mediante correo electrónico institucional y códigos de verificación temporal. Las credenciales y códigos de acceso son personales, confidenciales e intransferibles; cada usuario es responsable de resguardar su sesión, cerrarla en equipos compartidos y notificar de inmediato cualquier sospecha de acceso no autorizado.
          </p>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-black">3. Creación y administración de clubes</h2>
          <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            La creación, edición estructural, suspensión o baja de clubes es competencia exclusiva del personal administrativo y de coordinación autorizado, conforme a los lineamientos internos de la institución.
          </p>
          <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            Los responsables y vicepresidentes de cada club cuentan con permisos para administrar los datos descriptivos, convocatorias, actividades, horarios y lista de miembros de su club asignado, sin facultades para crear ni eliminar clubes dentro del sistema. Toda información registrada deberá ser verídica, clara y mantenerse actualizada.
          </p>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-black">4. Convocatorias, actividades y cupos</h2>
          <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            Los responsables de clubes deberán publicar información precisa sobre fechas, horarios, sedes, requisitos y descripción de sus convocatorias y actividades. Las publicaciones y convocatorias estarán sujetas a los flujos de revisión y aprobación establecidos por Coordinación o Rectoría antes de su difusión general.
          </p>
          <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            El cupo máximo de cada club se configurará dentro de los límites autorizados por el personal administrativo, sin admitir valores negativos, iguales a cero ni superiores al tope permitido. La inscripción de los alumnos estará sujeta a la disponibilidad de lugares vigentes, al cumplimiento de requisitos del club y a la validación correspondiente, evitando registros duplicados.
          </p>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-black">5. Conducta y obligaciones de los usuarios</h2>
          <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            Al utilizar Clubs UNID, los usuarios se comprometen a mantener una conducta ética y alineada con los valores institucionales, obligándose a:
          </p>
          <ul className={`list-disc pl-6 space-y-1 ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            <li>Tratar con respeto a todos los integrantes de la comunidad universitaria.</li>
            <li>Proporcionar datos auténticos y verificables en formularios, postulaciones y reportes.</li>
            <li>Utilizar la plataforma de manera diligente y conforme a los permisos asignados a su rol.</li>
            <li>Abstenerse de publicar, cargar o difundir contenido ofensivo, difamatorio, discriminatorio, ilegal o ajeno a la vida universitaria.</li>
            <li>No suplantar la identidad de otros usuarios ni compartir o ceder cuentas institucionales.</li>
            <li>No intentar vulnerar, eludir o comprometer los mecanismos de autenticación, control de acceso, límites de peticiones o integridad de la base de datos.</li>
          </ul>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-black">6. Contenido publicado y propiedad intelectual</h2>
          <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            Los usuarios son responsables directos de los textos, fotografías (incluyendo evidencias de actividades "Antes" y "Después"), avisos y materiales que carguen en la plataforma, garantizando que cuentan con los derechos o autorizaciones necesarios para su difusión institucional.
          </p>
          <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            La arquitectura, código fuente, diseño visual, logotipos y materiales institucionales de Clubs UNID están protegidos por la legislación aplicable en materia de derechos de autor y propiedad industrial, quedando prohibida su reproducción, modificación o distribución externa sin autorización expresa de la institución.
          </p>
          <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            La administración de la plataforma se reserva el derecho de ocultar, moderar o retirar cualquier contenido que contravenga estos Términos y Condiciones, el reglamento estudiantil o la normativa aplicable.
          </p>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-black">7. Asistencias, actividades y expediente extracurricular</h2>
          <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            Los registros de inscripción, participación en actividades y pases de lista de asistencia deberán realizarse con estricto apego a la realidad y únicamente por los perfiles facultados para ello. Cualquier alteración, falsificación o manipulación indebida de asistencias o registros de participación dará lugar a la revocación de permisos dentro de la plataforma y a las sanciones disciplinarias previstas en el reglamento institucional.
          </p>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-black">8. Disponibilidad del servicio y reporte de incidencias</h2>
          <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            La institución realizará sus mejores esfuerzos para mantener la continuidad operativa de Clubs UNID; no obstante, no garantiza la disponibilidad ininterrumpida del servicio debido a ventanas de mantenimiento programado, actualizaciones técnicas, fallos de conectividad o causas de fuerza mayor.
          </p>
          <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            En caso de detectar errores técnicos, fallos de visualización o incidencias operativas, el usuario podrá notificarlos a través del módulo Reportar Problemas, el cual asignará un folio de seguimiento para su atención y clasificación por parte del equipo de soporte.
          </p>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-black">9. Suspensión y revocación de acceso</h2>
          <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            La institución podrá restringir, suspender temporalmente o cancelar de forma definitiva el acceso de cualquier usuario cuando se acredite alguno de los siguientes supuestos:
          </p>
          <ul className={`list-disc pl-6 space-y-1 ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            <li>Incumplimiento de los presentes Términos y Condiciones.</li>
            <li>Uso indebido de credenciales o acceso no autorizado a módulos restringidos.</li>
            <li>Falsificación de información, postulaciones o registros de asistencia.</li>
            <li>Realización de acciones que comprometan la seguridad, disponibilidad o integridad de los datos del sistema.</li>
            <li>Infracción a los reglamentos académicos y disciplinarios de la Universidad Interamericana para el Desarrollo.</li>
          </ul>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-black">10. Protección de datos personales</h2>
          <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            El tratamiento de los datos personales recabados a través de Clubs UNID (tales como nombre, correo institucional, matrícula, club de adscripción y registros de participación) se rige por lo establecido en el Aviso de Privacidad de la plataforma y la normativa aplicable en materia de protección de datos personales en posesión de particulares, garantizando su uso exclusivo para fines de gestión académica y extracurricular.
          </p>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-black">11. Modificaciones a los Términos y Condiciones</h2>
          <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            Clubs UNID podrá actualizar o modificar los presentes Términos y Condiciones cuando sea necesario por cambios operativos, técnicos o normativos. La versión vigente estará siempre publicada y accesible dentro de la plataforma indicando la fecha de su última actualización. El uso continuo del sistema tras dichas modificaciones implicará la aceptación de los términos actualizados.
          </p>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-black">12. Legislación aplicable y jurisdicción</h2>
          <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            El uso de la plataforma Clubs UNID, así como la interpretación, cumplimiento y ejecución de los presentes Términos y Condiciones, se rigen por la normativa interna vigente de la Universidad Interamericana para el Desarrollo (UNID) y por las leyes federales y estatales aplicables en los Estados Unidos Mexicanos. Para cualquier controversia derivada de su aplicación, las partes se someten a las instancias institucionales correspondientes y, en su caso, a la jurisdicción de los tribunales competentes en la ciudad de San Francisco de Campeche, Campeche, renunciando a cualquier otro fuero que pudiera corresponderles por razón de sus domicilios presentes o futuros.
          </p>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-black">13. Contacto y atención a usuarios</h2>
          <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            Para dudas, aclaraciones o solicitudes relacionadas con el uso de la plataforma Clubs UNID, los usuarios pueden comunicarse a través de los siguientes medios oficiales:
          </p>
          <ul className={`list-disc pl-6 space-y-1 ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            {/* Correo de ejemplo: reemplazar por el correo oficial cuando se defina. */}
            <li>Correo electrónico: correo@ejemplo.com</li>
            {/* Teléfono de ejemplo: reemplazar por el número oficial cuando se defina. */}
            <li>Teléfono de atención: +52 981 123 4567</li>
            <li>Institución responsable: Universidad Interamericana para el Desarrollo (UNID), Campus Campeche.</li>
          </ul>
        </div>
      </section>
      <PiePagina />
    </main>
  );
}
