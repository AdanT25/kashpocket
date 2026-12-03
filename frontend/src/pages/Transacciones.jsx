import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import api from '../api';
import { dinero } from '../utils';
import MovimientoModal from '../components/MovimientoModal';

const lista = (d, k) => (Array.isArray(d) ? d : d[k] ?? []);

export default function Transacciones() {
  const [movs, setMovs] = useState([]);
  const [cuentas, setCuentas] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [sobres, setSobres] = useState([]);
  const [modal, setModal] = useState({ abierto: false, mov: null });
  const [error, setError] = useState('');

  const cargar = async () => {
    try {
      const [t, c, k, s] = await Promise.all([
        api.get('/transacciones'), api.get('/cuentas'), api.get('/categorias'), api.get('/sobres'),
      ]);
      setMovs(lista(t.data, 'transacciones'));
      setCuentas(lista(c.data, 'cuentas'));
      setCategorias(lista(k.data, 'categorias'));
      setSobres(lista(s.data, 'sobres'));
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudieron cargar los datos');
    }
  };

  useEffect(() => {
    cargar();
    window.addEventListener('kp:actualizar', cargar);
    return () => window.removeEventListener('kp:actualizar', cargar);
  }, []);

  const eliminar = async (m) => {
    if (!window.confirm('¿Eliminar este movimiento?')) return;
    try {
      await api.delete(`/transacciones/${m.id_transaccion ?? m.id}`);
      cargar();
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo eliminar');
    }
  };

  const nombre = (arr, id, campo) =>
    arr.find((x) => (x[`id_${campo}`] ?? x.id) === id)?.nombre ?? '—';

  return (
    <>
      <div className="encabezado">
        <h2>Movimientos</h2>
        <button className="btn" onClick={() => setModal({ abierto: true, mov: null })}>
          <Plus size={18} /> Nuevo movimiento
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      <div className="card tabla-wrap">
        {movs.length === 0 ? (
          <p className="vacio">Aún no hay movimientos. Registra tu primer ingreso o gasto.</p>
        ) : (
          <table className="tabla">
            <thead>
              <tr><th>Fecha</th><th>Tipo</th><th>Monto</th><th>Categoría</th><th>Cuenta</th><th>Sobre</th><th>Descripción</th><th></th></tr>
            </thead>
            <tbody>
              {movs.map((m) => (
                <tr key={m.id_transaccion ?? m.id}>
                  <td>{String(m.fecha).slice(0, 10)}</td>
                  <td className={m.tipo === 'Ingreso' ? 'ingreso' : 'gasto'}>{m.tipo}</td>
                  <td>{dinero(m.monto)}</td>
                  <td>{m.categoria ?? nombre(categorias, m.id_categoria, 'categoria')}</td>
                  <td>{m.cuenta ?? nombre(cuentas, m.id_cuenta, 'cuenta')}</td>
                  <td>{m.sobre ?? (m.id_sobre ? nombre(sobres, m.id_sobre, 'sobre') : '—')}</td>
                  <td>{m.descripcion}</td>
                  <td className="acciones">
                    <button className="btn btn-sec" onClick={() => setModal({ abierto: true, mov: m })}>Editar</button>
                    <button className="btn btn-peligro" onClick={() => eliminar(m)}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <MovimientoModal
        abierto={modal.abierto}
        movimiento={modal.mov}
        onClose={() => setModal({ abierto: false, mov: null })}
      />
    </>
  );
}