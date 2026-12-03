import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Registro() {
  const { registrar } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ nombre: '', correo: '', password: '', confirmar: '' });
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password.length < 6) return setError('La contraseña debe tener al menos 6 caracteres');
    if (form.password !== form.confirmar) return setError('Las contraseñas no coinciden');

    setCargando(true);
    try {
      await registrar(form.nombre, form.correo, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo crear la cuenta');
    } finally {
      setCargando(false);
    }
  };

 return (
  <div className="auth-page">
    <img src="/logo.png" alt="KashPocket" className="auth-logo" />
    <div className="auth-card">
      <h1>Crea tu cuenta</h1>
      <form onSubmit={enviar}>
        <input name="nombre" placeholder="Nombre" value={form.nombre} onChange={cambiar} required />
        <input name="correo" type="email" placeholder="Correo" value={form.correo} onChange={cambiar} required />
        <input name="password" type="password" placeholder="Contraseña" value={form.password} onChange={cambiar} required />
        <input name="confirmar" type="password" placeholder="Confirmar contraseña" value={form.confirmar} onChange={cambiar} required />
        <button disabled={cargando}>{cargando ? 'Creando...' : 'Registrarme'}</button>
        {error && <p className="error">{error}</p>}
      </form>
      <p>¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></p>
    </div>
  </div>
);
}