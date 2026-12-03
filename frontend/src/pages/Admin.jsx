import { useEffect, useState } from 'react';
import api from '../api';

export default function Admin() {
  const [usuarios, setUsuarios] = useState([]);
  const [error, setError] = useState('');

  const cargar = async () => {
    try {
      const { data } = await api.get('/admin/usuarios');
      setUsuarios(Array.isArray(data) ? data : data.usuarios ?? []);
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo cargar la lista de usuarios');
    }
  };

  useEffect(() => { cargar(); }, []);

  const suspendido = (u) => u.activo === 0 || u.activo === false;

  const alternar = async (u) => {
  try {
    await api.patch(`/admin/usuarios/${u.id_usuario}/estado`, {
      activo: suspendido(u),   // si está suspendido → lo activa; si no → lo suspende
    });
    cargar();
  } catch (err) {
    setError(err.response?.data?.error || 'No se pudo cambiar el estado');
  }
};

  const eliminar = async (u) => {
    if (!window.confirm(`¿Eliminar al usuario "${u.nombre}"?`)) return;
    try {
      await api.delete(`/admin/usuarios/${u.id_usuario ?? u.id}`);
      cargar();
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo eliminar el usuario');
    }
  };

  return (
    <>
      <h2>Administración de usuarios</h2>
      {error && <p className="error">{error}</p>}
      <div className="card tabla-wrap">
        <table className="tabla">
          <thead>
            <tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>Estado</th><th></th></tr>
          </thead>
          <tbody>
            {usuarios.map((u) => (
              <tr key={u.id_usuario ?? u.id}>
                <td>{u.nombre}</td>
                <td>{u.correo}</td>
                <td>{u.rol}</td>
                <td>{suspendido(u) ? 'Suspendido' : 'Activo'}</td>
                <td className="acciones">
                  <button className="btn btn-sec" onClick={() => alternar(u)}>
                    {suspendido(u) ? 'Activar' : 'Suspender'}
                  </button>
                  <button className="btn btn-peligro" onClick={() => eliminar(u)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}