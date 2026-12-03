import { useEffect, useState } from 'react';
import api from '../api';
import { dinero } from '../utils';
import Barra from '../components/Barra';

const VACIO = { nombre: '', monto_objetivo: '', color_etiqueta: '#1b7f5c' };

export default function Sobres() {
  const [sobres, setSobres] = useState([]);
  const [form, setForm] = useState(VACIO);
  const [editando, setEditando] = useState(null); // id del sobre en edición
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(true);

  const cargar = async () => {
    try {
      const { data } = await api.get('/sobres');
      setSobres(Array.isArray(data) ? data : data.sobres ?? []);
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudieron cargar los sobres');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => { cargar(); }, []);

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const cancelar = () => { setForm(VACIO); setEditando(null); setError(''); };

  const guardar = async (e) => {
    e.preventDefault();
    setError('');
    const cuerpo = { ...form, monto_objetivo: Number(form.monto_objetivo) };
    try {
      if (editando) await api.put(`/sobres/${editando}`, cuerpo);
      else await api.post('/sobres', cuerpo);
      cancelar();
      cargar();
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo guardar el sobre');
    }
  };

  const editar = (s) => {
    setEditando(s.id_sobre ?? s.id);
    setForm({
      nombre: s.nombre,
      monto_objetivo: s.monto_objetivo,
      color_etiqueta: s.color_etiqueta || '#1b7f5c',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const eliminar = async (s) => {
    if (!window.confirm(`¿Eliminar el sobre "${s.nombre}"?`)) return;
    try {
      await api.delete(`/sobres/${s.id_sobre ?? s.id}`);
      cargar();
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo eliminar el sobre');
    }
  };

  return (
    <>
      <h2>Sobres</h2>

      <form className="card form-inline" onSubmit={guardar}>
        <h3>{editando ? 'Editar sobre' : 'Nuevo sobre'}</h3>
        <input name="nombre" placeholder="Nombre (ej. Vacaciones)" value={form.nombre} onChange={cambiar} required />
        <input name="monto_objetivo" type="number" min="1" step="0.01" placeholder="Meta" value={form.monto_objetivo} onChange={cambiar} required />
        <label className="color-label">
          Color
          <input name="color_etiqueta" type="color" value={form.color_etiqueta} onChange={cambiar} />
        </label>
        <div className="acciones">
          <button className="btn">{editando ? 'Guardar cambios' : 'Crear sobre'}</button>
          {editando && <button type="button" className="btn btn-sec" onClick={cancelar}>Cancelar</button>}
        </div>
        {error && <p className="error">{error}</p>}
      </form>

      {cargando ? <p>Cargando...</p> : sobres.length === 0 ? (
        <p className="vacio">Aún no tienes sobres. Crea el primero arriba.</p>
      ) : (
        <div className="grid-sobres">
          {sobres.map((s) => {
            const actual = Number(s.balance_actual ?? 0);
            const meta = Number(s.monto_objetivo ?? 0);
            const pct = Math.min(100, meta > 0 ? (actual / meta) * 100 : 0);
            return (
              <div key={s.id_sobre ?? s.id} className="card sobre-card" style={{ borderTop: `5px solid ${s.color_etiqueta || '#1b7f5c'}` }}>
                <div className="sobre-top">
                  <strong>{s.nombre}</strong>
                  {s.estado && <small className={`estado ${s.estado}`}>{s.estado}</small>}
                </div>
                <p className="monto">{dinero(actual)} <small>de {dinero(meta)}</small></p>
                <Barra pct={pct} color={s.color_etiqueta || '#365578'} />
                <small>{pct.toFixed(0)}% de la meta</small>
                <div className="acciones">
                  <button className="btn btn-sec" onClick={() => editar(s)}>Editar</button>
                  <button className="btn btn-peligro" onClick={() => eliminar(s)}>Eliminar</button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}