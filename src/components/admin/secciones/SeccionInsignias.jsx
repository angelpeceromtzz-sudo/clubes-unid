import { useEffect, useState } from 'react';
import { useTheme } from '../../../contexts/ThemeContext';
import { useAdminSecret } from '../../../contexts/AdminSecretContext';
import { request } from '../../../services/api';
import { uploadService } from '../../../services/upload.service';
import { Spinner } from '../../ui/Spinner';
import { Alerta } from '../../ui/Alerta';

export function SeccionInsignias() {
  const { modoOscuro, tema } = useTheme();
  const { solicitarAdminSecret } = useAdminSecret();
  const [insignias, setInsignias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  // Formulario de creación/edición
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [imagen, setImagen] = useState('');
  const [archivoImagen, setArchivoImagen] = useState(null);
  const [subiendoImagen, setSubiendoImagen] = useState(false);
  const [guardando, setGuardando] = useState(false);

  // Asignación individual
  const [asignarId, setAsignarId] = useState(null);
  const [seleccionadaId, setSeleccionadaId] = useState(null);
  const [usuarios, setUsuarios] = useState([]);
  const [cargandoUsuarios, setCargandoUsuarios] = useState(false);
  const [busquedaUsuario, setBusquedaUsuario] = useState('');
  const [usuarioSeleccionado, setUsuarioSeleccionado] = useState(null);
  const [asignando, setAsignando] = useState(false);

  // Asignación por edición
  const [insigniaEdicion, setInsigniaEdicion] = useState(null);
  const [ediciones, setEdiciones] = useState([]);
  const [edicionSeleccionada, setEdicionSeleccionada] = useState('');
  const [otorgandoEdicion, setOtorgandoEdicion] = useState(false);

  const borde = modoOscuro ? 'border-slate-700' : 'border-slate-200';
  const entrada = `w-full rounded-xl border px-3 py-2 text-sm ${modoOscuro ? 'border-slate-700 bg-slate-800 text-slate-100' : 'border-slate-200 bg-white text-slate-900'}`;

  const cargar = async () => {
    setCargando(true);
    setError('');
    try {
      const datos = await request('/insignias');
      setInsignias(Array.isArray(datos) ? datos : []);
    } catch (err) {
      setError(err?.message || 'No se pudieron cargar las insignias.');
    } finally {
      setCargando(false);
    }
  };

  const cargarUsuarios = async () => {
    setCargandoUsuarios(true);
    try {
      const datos = await request('/usuarios');
      setUsuarios(Array.isArray(datos) ? datos.filter((u) => u.id_rol === 1) : []);
    } catch {
      setUsuarios([]);
    } finally {
      setCargandoUsuarios(false);
    }
  };

  const cargarEdiciones = async () => {
    try {
      const datos = await request('/insignias/ediciones');
      setEdiciones(Array.isArray(datos) ? datos : []);
    } catch {
      setEdiciones([]);
    }
  };

  useEffect(() => { cargar(); cargarUsuarios(); cargarEdiciones(); }, []);

  const resetForm = () => {
    setEditandoId(null);
    setNombre('');
    setDescripcion('');
    setImagen('');
    setArchivoImagen(null);
  };

  const abrirFormulario = () => {
    resetForm();
    setMostrarFormulario(true);
  };

  const cerrarFormulario = () => {
    resetForm();
    setMostrarFormulario(false);
  };

  const guardar = async (e) => {
    e.preventDefault();
    setError('');
    setMensaje('');
    const password = await solicitarAdminSecret({
      titulo: editandoId ? 'Editar insignia' : 'Crear insignia',
      descripcion: editandoId
        ? 'Ingresa la contraseña de administrador para guardar los cambios de la insignia.'
        : 'Ingresa la contraseña de administrador para crear la insignia.',
      textoConfirmar: editandoId ? 'Guardar cambios' : 'Crear insignia',
    });
    if (!password) return;
    setGuardando(true);
    try {
      const body = { nombre, descripcion: descripcion || null, imagen: imagen || null, password };
      if (editandoId) {
        await request(`/insignias/${editandoId}`, { method: 'PUT', body: JSON.stringify(body) });
        setMensaje('Insignia actualizada.');
      } else {
        await request('/insignias', { method: 'POST', body: JSON.stringify(body) });
        setMensaje('Insignia creada.');
      }
      cerrarFormulario();
      await cargar();
    } catch (err) {
      setError(err?.message || 'No se pudo guardar la insignia.');
    } finally {
      setGuardando(false);
    }
  };

  const editar = (ins) => {
    setEditandoId(ins.id_insignia);
    setNombre(ins.nombre || '');
    setDescripcion(ins.descripcion || '');
    setImagen(ins.imagen || '');
    setArchivoImagen(null);
    setMostrarFormulario(true);
  };

  const eliminar = async (id) => {
    if (!window.confirm('¿Desactivar esta insignia? Los alumnos que ya la tienen la seguirán viendo.')) return;
    const password = await solicitarAdminSecret({
      titulo: 'Desactivar insignia',
      descripcion: 'Ingresa la contraseña de administrador para desactivar la insignia.',
      textoConfirmar: 'Desactivar',
      variante: 'danger',
    });
    if (!password) return;
    try {
      await request(`/insignias/${id}`, { method: 'DELETE', body: JSON.stringify({ password }) });
      setMensaje('Insignia desactivada.');
      await cargar();
    } catch (err) {
      setError(err?.message || 'No se pudo desactivar la insignia.');
    }
  };

  const manejarImagen = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setArchivoImagen(file);
    setSubiendoImagen(true);
    setError('');
    try {
      const res = await uploadService.uploadImagen(file);
      setImagen(res.url);
    } catch (err) {
      setError(err?.message || 'No se pudo subir la imagen.');
    } finally {
      setSubiendoImagen(false);
    }
  };

  const otorgar = async (e) => {
    e.preventDefault();
    if (!asignarId || !usuarioSeleccionado) return;
    setAsignando(true);
    setError('');
    setMensaje('');
    try {
      const res = await request(`/insignias/${asignarId}/otorgar`, {
        method: 'POST',
        body: JSON.stringify({ id_usuario: Number(usuarioSeleccionado.id_usuario), id_edicion: null }),
      });
      setMensaje(`Insignia otorgada (folio ${res.id_reconocimiento}).`);
      setUsuarioSeleccionado(null);
      setBusquedaUsuario('');
    } catch (err) {
      setError(err?.message || 'No se pudo otorgar la insignia.');
    } finally {
      setAsignando(false);
    }
  };

  const otorgarPorEdicion = async (e) => {
    e.preventDefault();
    if (!insigniaEdicion || !edicionSeleccionada) return;
    setOtorgandoEdicion(true);
    setError('');
    setMensaje('');
    try {
      const res = await request(`/insignias/${insigniaEdicion}/otorgar-por-edicion`, {
        method: 'POST',
        body: JSON.stringify({ id_edicion: Number(edicionSeleccionada) }),
      });
      setMensaje(`Se otorgaron ${res.otorgadas} de ${res.total_elegibles} insignias.`);
      setInsigniaEdicion(null);
      setEdicionSeleccionada('');
    } catch (err) {
      setError(err?.message || 'No se pudo otorgar por edición.');
    } finally {
      setOtorgandoEdicion(false);
    }
  };

  if (cargando) return <Spinner className="py-32" />;

  const usuariosFiltrados = usuarios.filter((u) => {
    const q = busquedaUsuario.trim().toLowerCase();
    if (!q) return false;
    return (u.nombre_completo || '').toLowerCase().includes(q) || (u.correo_institucional || '').toLowerCase().includes(q);
  }).slice(0, 8);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className={`text-2xl font-black ${tema.title}`}>Insignias</h2>
          <p className={`mt-1 text-sm ${modoOscuro ? 'text-slate-400' : 'text-slate-500'}`}>
            Catálogo global. Las insignias se otorgan por edición de actividad (asistentes reales) o manualmente.
          </p>
        </div>
        <button type="button" onClick={mostrarFormulario ? cerrarFormulario : abrirFormulario} className="cursor-pointer rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-black text-slate-950 transition hover:bg-amber-300">
          {mostrarFormulario ? 'Cerrar formulario' : 'Nueva insignia'}
        </button>
      </div>

      {error && <Alerta tipo="error" mensaje={error} />}
      {mensaje && <p role="status" className="text-sm font-semibold text-emerald-500">{mensaje}</p>}

      {mostrarFormulario && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={cerrarFormulario}>
          <form onSubmit={guardar} onClick={(e) => e.stopPropagation()} className={`w-full max-w-2xl space-y-4 rounded-2xl border p-6 shadow-2xl ${borde} ${modoOscuro ? 'bg-[#0e162c]' : 'bg-white'}`}>
          <h3 className={`text-lg font-black ${tema.title}`}>{editandoId ? 'Editar insignia' : 'Nueva insignia'}</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-bold sm:col-span-2">
              Nombre (máx. 60)
              <input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} className={entrada} required maxLength={60} />
            </label>
            <label className="block text-sm font-bold sm:col-span-2">
              Descripción ({descripcion.length}/500)
              <textarea value={descripcion} onChange={(e) => setDescripcion(e.target.value)} className={entrada} rows={3} maxLength={500} required />
            </label>
            <div className="block text-sm font-bold sm:col-span-2">
              Imagen
              <div className="mt-1 flex flex-wrap items-center gap-3">
                <label className="cursor-pointer rounded-xl border border-dashed px-4 py-2 text-sm font-medium transition hover:bg-amber-400/10">
                  Seleccionar imagen
                  <input type="file" accept="image/*" onChange={manejarImagen} className="hidden" />
                </label>
                {subiendoImagen && <span className="text-xs text-slate-500">Subiendo…</span>}
                {imagen && <img src={imagen} alt="preview" className="h-12 w-12 rounded-lg object-contain border" />}
              </div>
              {imagen && <p className="mt-1 text-xs text-slate-500 break-all">{imagen}</p>}
            </div>
          </div>

          {/* Vista previa perfil de prueba */}
          <div className={`rounded-2xl border p-4 ${borde}`}>
            <p className={`mb-3 text-xs font-bold uppercase tracking-wider ${modoOscuro ? 'text-slate-400' : 'text-slate-500'}`}>Vista previa (perfil de prueba)</p>
            {nombre.trim() && imagen ? (
              <div className="flex flex-col items-center text-center">
                <div className="relative mb-3 flex h-28 w-28 items-center justify-center rounded-full bg-[linear-gradient(to_bottom,#fbbf24_0%,#fbbf24_20%,#1d4ed8_50%,#1d4ed8_85%,#7c3aed_100%)] p-[4px]">
                  <div className={`flex h-full w-full items-center justify-center rounded-full ${modoOscuro ? 'bg-[#0b111e]' : 'bg-slate-50'}`}>
                    <svg aria-label="Avatar de Visualizador" role="img" viewBox="0 0 100 100" className={`h-16 w-16 ${modoOscuro ? 'text-white' : 'text-slate-700'}`}>
                      <circle cx="50" cy="31" r="18" fill="currentColor" />
                      <path d="M13 91c1-20 16-34 37-34s36 14 37 34v3H13z" fill="currentColor" />
                    </svg>
                  </div>
                  <img src="/branding/lobounid.png" alt="" aria-hidden="true" className="absolute -top-3 left-1/2 h-7 w-7 -translate-x-1/2 object-contain drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)]" />
                </div>
                <h4 className={`text-lg font-black ${tema.title}`}>{nombre}</h4>
                <p className={`mt-1 text-xs ${modoOscuro ? 'text-slate-400' : 'text-slate-500'}`}>visualizador@unid.mx</p>
                <div className="mt-3 flex items-center gap-2">
                  <img src={imagen} alt="insignia" className="h-12 w-12 object-contain" />
                  <span className={`text-xs font-bold ${modoOscuro ? 'text-slate-400' : 'text-slate-500'}`}>Insignia otorgada</span>
                </div>
              </div>
            ) : (
              <p className={`text-sm ${modoOscuro ? 'text-slate-400' : 'text-slate-500'}`}>Completa el nombre y la imagen para ver la vista previa.</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" disabled={guardando || subiendoImagen} className="cursor-pointer rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-black text-slate-950 transition hover:bg-amber-300 disabled:cursor-wait disabled:opacity-60">
              {guardando ? 'Guardando…' : (editandoId ? 'Guardar cambios' : 'Crear insignia')}
            </button>
            <button type="button" onClick={cerrarFormulario} className="cursor-pointer text-sm font-bold text-amber-600 underline underline-offset-4 dark:text-amber-400">
              Cancelar
            </button>
          </div>
        </form>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {insignias.map((ins) => {
          const seleccionada = seleccionadaId === ins.id_insignia;
          return (
            <div
              key={ins.id_insignia}
              onClick={() => setSeleccionadaId(seleccionada ? null : ins.id_insignia)}
              className={`flex flex-col items-center gap-2 rounded-2xl border p-4 text-center cursor-pointer transition hover:border-amber-400/60 hover:bg-amber-400/5 hover:shadow-md ${seleccionada ? 'ring-2 ring-amber-400/60' : ''} ${borde}`}
            >
              {ins.imagen ? (
                <img src={ins.imagen.startsWith('http') ? ins.imagen : (/\.[a-z0-9]+$/i.test(ins.imagen) ? `/images/insignias/${ins.imagen}` : `/images/insignias/${ins.imagen}.png`)} alt={ins.nombre} className="h-16 w-16 object-contain" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-lg border border-dashed text-xs text-slate-400">Sin imagen</div>
              )}
              <div className="min-w-0 w-full">
                <p className={`font-black ${tema.title}`}>{ins.nombre}</p>
                {ins.descripcion && <p className={`mt-1 text-xs ${modoOscuro ? 'text-slate-400' : 'text-slate-500'}`}>{ins.descripcion}</p>}
                <p className={`mt-1 text-xs ${ins.activa ? 'text-emerald-500' : 'text-red-500'}`}>{ins.activa ? 'Activa' : 'Inactiva'}</p>
              </div>
              {seleccionada && (
                <div className="flex flex-wrap justify-center gap-2" onClick={(e) => e.stopPropagation()}>
                  <button type="button" onClick={() => editar(ins)} className="cursor-pointer rounded-lg bg-amber-400/15 px-3 py-1.5 text-xs font-bold text-amber-700 transition hover:bg-amber-400/25 dark:text-amber-300">Editar</button>
                  <button type="button" onClick={() => { setAsignarId(ins.id_insignia); setUsuarioSeleccionado(null); setBusquedaUsuario(''); }} className="cursor-pointer rounded-lg bg-amber-400/15 px-3 py-1.5 text-xs font-bold text-amber-700 transition hover:bg-amber-400/25 dark:text-amber-300">Otorgar</button>
                  <button type="button" onClick={() => { setInsigniaEdicion(ins.id_insignia); setEdicionSeleccionada(''); }} className="cursor-pointer rounded-lg bg-amber-400/15 px-3 py-1.5 text-xs font-bold text-amber-700 transition hover:bg-amber-400/25 dark:text-amber-300">Por edición</button>
                  <button type="button" onClick={() => eliminar(ins.id_insignia)} className="cursor-pointer rounded-lg bg-red-500/15 px-3 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-500/25 dark:text-red-400">Desactivar</button>
                </div>
              )}
            </div>
          );
        })}
        {insignias.length === 0 && <p className={`text-sm ${modoOscuro ? 'text-slate-400' : 'text-slate-500'}`}>No hay insignias en el catálogo.</p>}
      </div>

      {asignarId && (
        <form onSubmit={otorgar} className={`space-y-4 rounded-2xl border p-5 ${borde}`}>
          <h3 className={`text-lg font-black ${tema.title}`}>Otorgar insignia (individual)</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="block text-sm font-bold sm:col-span-2">
              Buscar alumno
              <input type="text" value={busquedaUsuario} onChange={(e) => { setBusquedaUsuario(e.target.value); setUsuarioSeleccionado(null); }} placeholder="Nombre o correo…" className={entrada} />
              {cargandoUsuarios && <p className="mt-1 text-xs text-slate-500">Cargando alumnos…</p>}
              {busquedaUsuario.trim() && !usuarioSeleccionado && (
                <ul className={`mt-2 max-h-48 overflow-y-auto rounded-xl border ${borde}`}>
                  {usuariosFiltrados.length === 0 && <li className="px-3 py-2 text-xs text-slate-500">Sin resultados</li>}
                  {usuariosFiltrados.map((u) => (
                    <li key={u.id_usuario}>
                      <button type="button" onClick={() => { setUsuarioSeleccionado(u); setBusquedaUsuario(u.nombre_completo); }} className="flex w-full cursor-pointer flex-col items-start px-3 py-2 text-left hover:bg-amber-400/10">
                        <span className="text-sm font-bold">{u.nombre_completo}</span>
                        <span className="text-xs text-slate-500">{u.correo_institucional}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {usuarioSeleccionado && (
                <p className="mt-2 text-xs font-semibold text-emerald-500">Seleccionado: {usuarioSeleccionado.nombre_completo} ({usuarioSeleccionado.correo_institucional})</p>
              )}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" disabled={asignando || !usuarioSeleccionado} className="cursor-pointer rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-black text-slate-950 transition hover:bg-amber-300 disabled:cursor-wait disabled:opacity-60">
              {asignando ? 'Otorgando…' : 'Otorgar'}
            </button>
            <button type="button" onClick={() => setAsignarId(null)} className="cursor-pointer text-sm font-bold text-amber-600 underline underline-offset-4 dark:text-amber-400">
              Cancelar
            </button>
          </div>
        </form>
      )}

      {insigniaEdicion && (
        <div className={`space-y-4 rounded-2xl border p-5 ${borde}`}>
          <h3 className={`text-lg font-black ${tema.title}`}>Otorgar por edición</h3>
          <label className="block text-sm font-bold">
            Edición
            <select value={edicionSeleccionada} onChange={(e) => setEdicionSeleccionada(e.target.value)} className={entrada}>
              <option value="">Selecciona una edición…</option>
              {ediciones.map((e) => (
                <option key={e.id_edicion} value={e.id_edicion}>
                  {e.nombre} — {e.actividad || 'Actividad'} {e.fecha_inicio ? `(${e.fecha_inicio})` : ''}
                </option>
              ))}
            </select>
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={otorgarPorEdicion} disabled={!edicionSeleccionada || otorgandoEdicion} className="cursor-pointer rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-black text-slate-950 transition hover:bg-amber-300 disabled:cursor-wait disabled:opacity-60">
              {otorgandoEdicion ? 'Otorgando…' : 'Otorgar por edición'}
            </button>
            <button type="button" onClick={() => { setInsigniaEdicion(null); setEdicionSeleccionada(''); }} className="cursor-pointer text-sm font-bold text-amber-600 underline underline-offset-4 dark:text-amber-400">
              Cancelar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
