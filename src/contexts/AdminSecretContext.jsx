/* Proveedor global del modal de contraseña administrativa. Permite sustituir
   los window.prompt por una petición asíncrona: la acción espera a que el
   usuario escriba ADMIN_SECRET y recibe null si cancela. */
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { ModalContrasenaAdmin } from '../components/admin/modales/ModalContrasenaAdmin';

const AdminSecretContext = createContext(null);

export function AdminSecretProvider({ children }) {
  const [solicitud, setSolicitud] = useState(null);
  const resolverRef = useRef(null);

  const resolver = useCallback((valor) => {
    const pendiente = resolverRef.current;
    resolverRef.current = null;
    setSolicitud(null);
    pendiente?.(valor);
  }, []);

  const solicitarAdminSecret = useCallback((opciones = {}) => {
    if (resolverRef.current) resolverRef.current(null);
    return new Promise((resolverPromesa) => {
      resolverRef.current = resolverPromesa;
      setSolicitud(opciones);
    });
  }, []);

  const valor = useMemo(() => ({ solicitarAdminSecret }), [solicitarAdminSecret]);

  return (
    <AdminSecretContext.Provider value={valor}>
      {children}
      <ModalContrasenaAdmin
        show={Boolean(solicitud)}
        titulo={solicitud?.titulo}
        descripcion={solicitud?.descripcion}
        textoConfirmar={solicitud?.textoConfirmar}
        variante={solicitud?.variante}
        onConfirm={(password) => resolver(password)}
        onClose={() => resolver(null)}
      />
    </AdminSecretContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAdminSecret() {
  const contexto = useContext(AdminSecretContext);
  if (!contexto) {
    throw new Error('useAdminSecret debe usarse dentro de AdminSecretProvider');
  }
  return contexto;
}
