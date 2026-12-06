import { useTheme } from '../contexts/ThemeContext';
import { useLocation, useNavigate } from 'react-router-dom';
import { BarraGeneral } from '../components/layout/barra-navegacion/BarraGeneral';
import { PiePagina } from '../components/layout/PiePagina';

export default function PaginaAvisoPrivacidad() {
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
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight">Aviso de Privacidad de Clubs UNID</h1>
          <p className={`mt-2 text-sm ${oscuro ? 'text-slate-400' : 'text-slate-500'}`}>Última actualización: 29 de noviembre de 2026</p>
        </div>

        <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
          La Universidad Interamericana para el Desarrollo (UNID), Campus Campeche, en adelante "UNID", es responsable del tratamiento de los datos personales recabados a través de la plataforma Clubs UNID, conforme a la normativa aplicable en materia de protección de datos personales.
        </p>

        <div className="space-y-4">
          <h2 className="text-xl font-black">1. Datos personales que se recopilan</h2>
          <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            Dependiendo de las funciones y roles utilizados dentro de Clubs UNID, la plataforma puede recopilar y tratar las siguientes categorías de datos:
          </p>
          <ul className={`list-disc pl-6 space-y-1 ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            <li>Datos de identificación y contacto: Nombre completo, matrícula o identificador institucional, correo electrónico institucional y, cuando aplique en reportes o contacto, correo de contacto o número telefónico proporcionado voluntariamente.</li>
            <li>Datos académicos y de participación: Programa académico o licenciatura, rol asignado en la plataforma, clubes o actividades en los que participa, postulaciones, inscripciones, horarios y registros de asistencia.</li>
            <li>Datos de actividad y soporte: Reacciones en publicaciones/actividades, reportes o incidencias enviados mediante reportar problemas (incluyendo descripción, módulo, pasos, importancia y datos técnicos básicos de navegación/ruta para diagnóstico) e imágenes o fotografías cargadas voluntariamente (como evidencias de actividades o publicaciones).</li>
          </ul>
          <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            La plataforma se rige por el principio de minimización y no solicita datos personales sensibles ni información innecesaria para su operación.
          </p>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-black">2. Finalidades del tratamiento</h2>
          <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            Los datos personales recabados se utilizan exclusivamente para las siguientes finalidades:
          </p>
          <ul className={`list-disc pl-6 space-y-1 ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            <li>Autenticar y permitir el acceso seguro a Clubs UNID mediante correo institucional y códigos de verificación temporal.</li>
            <li>Identificar a los usuarios y asignarles los permisos correspondientes a su rol dentro del sistema.</li>
            <li>Gestionar la creación, administración y aprobación de clubes, convocatorias, horarios y actividades.</li>
            <li>Registrar y consultar inscripciones, participación en actividades, asistencias y expediente extracurricular.</li>
            <li>Facilitar la comunicación institucional, anuncios, noticias y difusión en el periódico mural.</li>
            <li>Generar estadísticas y tableros de participación para la gestión y toma de decisiones institucionales.</li>
            <li>Atender, clasificar y dar seguimiento a reportes, dudas o incidencias técnicas.</li>
            <li>Mantener la seguridad, estabilidad, auditoría y correcto funcionamiento de la plataforma, así como cumplir obligaciones normativas o institucionales aplicables.</li>
          </ul>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-black">3. Uso de la información, terceros y almacenamiento local</h2>
          <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            Los datos tratados en Clubs UNID se destinan únicamente a los fines académicos, formativos y de gestión extracurricular descritos en este Aviso de Privacidad. No se emplean con fines comerciales ni se transfieren a terceros no autorizados, salvo requerimiento de autoridad competente o autorización expresa prevista por la ley.
          </p>
          <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            Para la operación técnica de la plataforma se utilizan servicios de infraestructura y alojamiento en la nube bajo estándares de seguridad, así como almacenamiento local en el navegador o dispositivo del usuario (como identificadores de sesión y preferencias de interfaz) estrictamente necesarios para mantener la sesión activa y la experiencia de uso.
          </p>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-black">4. Acceso a la información y control por roles</h2>
          <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            El acceso a los datos dentro de la plataforma está restringido según el perfil y los permisos autorizados de cada usuario:
          </p>
          <ul className={`list-disc pl-6 space-y-1 ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            <li>Alumnos: Consultan su propia información, catálogo de clubes, convocatorias, actividades, horarios, asistencias y sus propios reportes.</li>
            <li>Responsables de club y Vicepresidentes: Acceden a la información y operación correspondiente a su club asignado (convocatorias, actividades, horarios, integrantes y listas de asistencia).</li>
            <li>Responsables de mural: Gestionan contenidos de difusión y noticias conforme a sus permisos.</li>
            <li>Personal administrativo, Coordinación (Área VIVE) y Rectoría: Consultan y administran información, aprobaciones, paneles estadísticos y bandeja de incidencias conforme a sus facultades institucionales.</li>
            <li>Docentes / Observadores autorizados: Acceden únicamente dentro del alcance autorizado para acompañamiento o validación académica.</li>
          </ul>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-black">5. Medidas de seguridad y protección de datos</h2>
          <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            UNID implementa medidas de seguridad administrativas, técnicas y físicas razonables para proteger los datos personales contra daño, pérdida, alteración, destrucción o el uso, acceso o divulgación no autorizados.
          </p>
          <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            Asimismo, cada usuario es responsable de resguardar sus credenciales y códigos temporales, evitar compartir su sesión o cuenta y no adjuntar información personal innecesaria o sensible en descripciones o capturas de reportes.
          </p>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-black">6. Conservación de los datos</h2>
          <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            Los datos personales se conservarán durante el tiempo necesario para cumplir las finalidades académicas, operativas y de gestión extracurricular previstas, así como los plazos de conservación institucionales o legales aplicables.
          </p>
          <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            En particular, los registros asociados a pruebas piloto o bitácoras de incidencias se conservan por el periodo necesario para su seguimiento y evaluación (con una referencia operativa sugerida de hasta 6 meses tras su cierre, salvo requerimiento distinto). Una vez cumplidas las finalidades y vencidos los plazos aplicables, la información se elimina, anonimiza o resguarda de forma restringida cuando exista obligación normativa o institucional.
          </p>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-black">7. Derechos ARCO y medios de contacto</h2>
          <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            El titular de los datos personales (o su representante acreditado) puede solicitar información sobre el tratamiento de su información o ejercer sus derechos de Acceso, Rectificación, Cancelación u Oposición (ARCO), así como revocar su consentimiento cuando proceda, mediante solicitud enviada a través de los siguientes medios:
          </p>
          <ul className={`list-disc pl-6 space-y-1 ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            {/* Datos de ejemplo: reemplazar por los datos oficiales cuando se definan. */}
            <li>Correo electrónico: correo@ejemplo.com</li>
            <li>Teléfono de contacto: +52 981 123 4567</li>
            <li>Institución responsable: Universidad Interamericana para el Desarrollo (UNID), Campus Campeche.</li>
          </ul>
          <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            La solicitud deberá incluir nombre completo del titular, medio de contacto para recibir respuesta, descripción clara del derecho que desea ejercer o del dato a corregir/atender y elementos que permitan acreditar su identidad o pertenencia institucional.
          </p>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-black">8. Cambios al Aviso de Privacidad</h2>
          <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            El presente Aviso de Privacidad puede modificarse o actualizarse cuando existan cambios en las funcionalidades de Clubs UNID, en las finalidades del tratamiento, en la operación institucional o en la normativa aplicable. La versión vigente estará disponible en todo momento dentro de la plataforma con su fecha de última actualización.
          </p>
        </div>

        <div className="space-y-4">
          <h2 className="text-xl font-black">9. Normativa aplicable y consentimiento</h2>
          <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            El tratamiento de datos personales regulado en este documento se sujeta a las disposiciones aplicables en materia de protección de datos personales en los Estados Unidos Mexicanos y a la normativa interna de la Universidad Interamericana para el Desarrollo (UNID).
          </p>
          <p className={`leading-relaxed ${oscuro ? 'text-slate-300' : 'text-slate-600'}`}>
            Al acceder o utilizar Clubs UNID, el usuario reconoce haber sido informado sobre el tratamiento de sus datos conforme a este Aviso de Privacidad; cuando se requiera consentimiento expreso en formularios o registros específicos, se presentará la casilla correspondiente (por ejemplo: "He leído y acepto el Aviso de Privacidad de Clubs UNID").
          </p>
        </div>
      </section>
      <PiePagina />
    </main>
  );
}
