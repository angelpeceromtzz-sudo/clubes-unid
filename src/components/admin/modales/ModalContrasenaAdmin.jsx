/* Modal general para acciones que requieren la contraseña administrativa
   (ADMIN_SECRET). Se usa tanto desde el proveedor AdminSecretContext como
   directamente desde el panel para los flujos que ya gestionan su propio
   estado (promover/degradar y desactivar usuario). */
import { useState } from 'react';
import { useTheme } from '../../../contexts/ThemeContext';
import { BotonAccion } from '../../ui/BotonAccion';
import { BotonCerrar } from '../../ui/BotonCerrar';
import { ModalBase } from '../../ui/ModalBase';
import { Spinner } from '../../ui/Spinner';

export function ModalContrasenaAdmin({
  show,
  titulo = 'Contraseña de administrador',
  descripcion = 'Ingresa la contraseña de administrador para confirmar.',
  textoConfirmar = 'Confirmar',
  variante = 'primary',
  enviando = false,
  error = '',
  onConfirm,
  onClose,
}) {
  const { inputCls, tema } = useTheme();
  const [password, setPassword] = useState('');

  if (!show) return null;

  function handleClose() {
    setPassword('');
    onClose();
  }

  function handleSubmit(evento) {
    evento.preventDefault();
    if (!password.trim()) return;
    const enviado = password;
    setPassword('');
    onConfirm(enviado);
  }

  return (
    <ModalBase show={show} onClose={handleClose} maxWidth="max-w-sm" closeOnBackdrop={!enviando}>
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className={`text-lg font-black uppercase tracking-wider ${tema.title}`}>{titulo}</h2>
        <BotonCerrar onClick={handleClose} disabled={enviando} />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <p className={`text-sm leading-relaxed ${tema.subtitle}`}>{descripcion}</p>
        <div>
          <label htmlFor="clave-admin-secret" className={`mb-2 block text-sm font-bold ${tema.title}`}>
            Contraseña de administrador
          </label>
          <input
            id="clave-admin-secret"
            type="password"
            value={password}
            onChange={(evento) => setPassword(evento.target.value)}
            className={inputCls}
            placeholder="Contraseña de administrador"
            autoComplete="current-password"
            autoFocus
            required
          />
        </div>

        {error && <p role="alert" className="text-xs font-medium text-red-400">{error}</p>}

        <div className="flex gap-3 pt-2">
          <BotonAccion type="button" variant="outline" onClick={handleClose} disabled={enviando} className="flex-1">
            Cancelar
          </BotonAccion>
          <BotonAccion
            type="submit"
            variant={variante}
            size="md"
            disabled={enviando || !password.trim()}
            className="flex-1"
          >
            {enviando ? (
              <>
                <Spinner size="sm" color="border-[#0e162c]" className="!py-0" />
                Procesando…
              </>
            ) : textoConfirmar}
          </BotonAccion>
        </div>
      </form>
    </ModalBase>
  );
}
