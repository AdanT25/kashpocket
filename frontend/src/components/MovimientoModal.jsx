import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import api from '../api';

const hoy = () => new Date().toISOString().slice(0, 10);
const vacio = () => ({
  tipo: 'Gasto', monto: '', fecha: hoy(), descripcion: '',
  id_categoria: '', id_cuenta: '', id_sobre: '',
});
const lista = (d, k) => (Array.isArray(d) ? d : d[k] ?? []);

export default function MovimientoModal({ abierto, onClose, movimiento = null }) {
  const [form, setForm] = useState(vacio());
  const [cuentas, setCuentas] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [sobres, setSobres] = useState([]);
  const [error, setError] = useState('');
  const [sacudir, setSacudir] = useState(false);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (!abierto) return;
    setError('');
    setForm(
      movimiento
        ? {
            tipo: movimiento.tipo,
            monto: movimiento.monto,
            fecha: String(movimiento.fecha).slice(0, 10),
            descripcion: movimiento.descripcion ?? '',
            id_categoria: movimiento.id_categoria ?? '',
            id_cuenta: movimiento.id_cuenta ?? '',
            id_sobre: movimiento.id_sobre ?? '',
          }
        : vacio()
    );
    Promise.all([api.get('/cuentas'), api.get('/categorias'), api.get('/sobres')])
      .then(([c, k, s]) => {
        const cu = lista(c.data, 'cuentas');
        setCuentas(cu);
        setCategorias(lista(k.data, 'categorias'));
        setSobres(lista(s.data, 'sobres'));
        if (!movimiento && cu.length === 1) {
          setForm((f) => ({ ...f, id_cuenta: String(cu[0].id_cuenta ?? cu[0].id) }));
        }
      })
      .catch(() => setError('No se pudieron cargar cuentas, categorías o sobres'));
  }, [abierto, movimiento]);

  useEffect(() => {
    if (!abierto) return;
    const tecla = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [abierto, onClose]);

  if (!abierto) return null;

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const cambiarTipo = (tipo) => setForm({ ...form, tipo, id_categoria: '' });
  const categoriasDelTipo = categorias.filter((c) => c.tipo === form.tipo);

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    setGuardando(true);
    const cuerpo = {
      ...form,
      monto: Number(form.monto),
      id_categoria: Number(form.id_categoria),
      id_cuenta: form.id_cuenta ? Number(form.id_cuenta) : null,
      id_sobre: form.id_sobre ? Number(form.id_sobre) : null,
    };
    try {
      if (movimiento) await api.put(`/transacciones/${movimiento.id_transaccion ?? movimiento.id}`, cuerpo);
      else await api.post('/transacciones', cuerpo);
      window.dispatchEvent(new Event('kp:actualizar'));
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo guardar el movimiento');
      setSacudir(true);
      setTimeout(() => setSacudir(false), 450);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="modal-fondo" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label="Movimiento">
        <div className="modal-cabecera">
          <h3>{movimiento ? 'Editar movimiento' : 'Nuevo movimiento'}</h3>
          <button className="icon-btn" onClick={onClose} aria-label="Cerrar"><X size={22} /></button>
        </div>

        <form onSubmit={enviar}>
          <div className="tipo-toggle">
            <button type="button" className={form.tipo === 'Gasto' ? 'activo-gasto' : ''} onClick={() => cambiarTipo('Gasto')}>Gasto</button>
            <button type="button" className={form.tipo === 'Ingreso' ? 'activo-ingreso' : ''} onClick={() => cambiarTipo('Ingreso')}>Ingreso</button>
          </div>

          <div className="fila-2">
            <label>Monto
              <input name="monto" type="number" min="0.01" step="0.01" placeholder="0.00"
                value={form.monto} onChange={cambiar} required autoFocus
                className={sacudir ? 'shake' : ''} />
            </label>
            <label>Fecha
              <input name="fecha" type="date" value={form.fecha} onChange={cambiar} required />
            </label>
          </div>

          <label>Categoría
            <select name="id_categoria" value={form.id_categoria} onChange={cambiar} required>
              <option value="">Elige una categoría</option>
              {categoriasDelTipo.map((c) => (
                <option key={c.id_categoria ?? c.id} value={c.id_categoria ?? c.id}>{c.nombre}</option>
              ))}
            </select>
          </label>

          <div className="fila-2">
            <label>Cuenta
              <select name="id_cuenta" value={form.id_cuenta} onChange={cambiar} required>
                <option value="">Elige una cuenta</option>
                {cuentas.map((c) => (
                  <option key={c.id_cuenta ?? c.id} value={c.id_cuenta ?? c.id}>{c.nombre}</option>
                ))}
              </select>
            </label>
            <label>Sobre (opcional)
              <select name="id_sobre" value={form.id_sobre} onChange={cambiar}>
                <option value="">Sin sobre</option>
                {sobres.map((s) => (
                  <option key={s.id_sobre ?? s.id} value={s.id_sobre ?? s.id}>{s.nombre}</option>
                ))}
              </select>
            </label>
          </div>

          <label>Descripción (opcional)
            <input name="descripcion" value={form.descripcion} onChange={cambiar} placeholder="Ej. Comida con amigos" />
          </label>

          {error && <div className="caja-error">{error}</div>}

          <button className="btn" disabled={guardando}>
            {guardando ? 'Guardando...' : movimiento ? 'Guardar cambios' : 'Guardar movimiento'}
          </button>
        </form>
      </div>
    </div>
  );
}