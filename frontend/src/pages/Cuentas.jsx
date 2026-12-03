import { useEffect, useState } from 'react';
import api from '../api';
import { dinero } from '../utils';

const VACIO = { nombre: '', saldo_inicial: '' };

export default function Cuentas() {
  const [cuentas, setCuentas] = useState([]);
  const [form, setForm] = useState(VACIO);
  const [editando, setEditando] = useState(null);
  const [error, setError] = useState('');

  const cargar = async () => {
    try {
      const { data } = await api.get('/cuentas');
      setCuentas(Array.isArray(data) ? data : data.cuentas ?? []);
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudieron cargar las cuentas');
    }
  };

  useEffect(() => { cargar(); }, []);

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const cancelar = () => { setForm(VACIO); setEditando(null); setError(''); };

  const guardar = async (e) => {
    e.preventDefault();
    setError('');
    const cuerpo = { ...form, saldo_inicial: Number(form.saldo_inicial || 0) };
    try {
      if (editando) await api.put(`/cuentas/${editando}`, cuerpo);
      else await api.post('/cuentas', cuerpo);
      cancelar();
      cargar();
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo guardar la cuenta');
    }
  };

  const editar = (c) => {
    setEditando(c.id_cuenta ?? c.id);
    setForm({ nombre: c.nombre, saldo_inicial: c.saldo_inicial ?? c.saldo ?? 0 });
  };

  const eliminar = async (c) => {
    if (!window.confirm(`¿Eliminar la cuenta "${c.nombre}"?`)) return;
    try {
      await api.delete(`/cuentas/${c.id_cuenta ?? c.id}`);
      cargar();
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo eliminar la cuenta');
    }
  };

  return (
    <>
      <h2>Cuentas</h2>

      <form className="card form-inline" onSubmit={guardar}>
        <h3>{editando ? 'Editar cuenta' : 'Nueva cuenta'}</h3>
        <input name="nombre" placeholder="Nombre (ej. Efectivo, Banco)" value={form.nombre} onChange={cambiar} required />
        <input name="saldo_inicial" type="number" step="0.01" min="0" placeholder="Saldo inicial" value={form.saldo_inicial} onChange={cambiar} />
        <div className="acciones">
          <button className="btn">{editando ? 'Guardar cambios' : 'Crear cuenta'}</button>
          {editando && <button type="button" className="btn btn-sec" onClick={cancelar}>Cancelar</button>}
        </div>
        {error && <p className="error">{error}</p>}
      </form>

      {cuentas.length === 0 ? (
        <p className="vacio">Aún no tienes cuentas.</p>
      ) : (
        <div className="grid-sobres">
          {cuentas.map((c) => (
            <div key={c.id_cuenta ?? c.id} className="card sobre-card">
              <strong>{c.nombre}</strong>
              <p className="monto">{dinero(c.saldo ?? c.saldo_actual ?? c.saldo_inicial)}</p>
              <div className="acciones">
                <button className="btn btn-sec" onClick={() => editar(c)}>Editar</button>
                <button className="btn btn-peligro" onClick={() => eliminar(c)}>Eliminar</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}