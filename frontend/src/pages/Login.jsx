import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ correo: '', password: '' });
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);
    try {
      await login(form.correo, form.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'No se pudo iniciar sesión');
    } finally {
      setCargando(false);
    }
  };

  return (
  <div className="auth-page">
    <img src="/logo.png" alt="KashPocket" className="auth-logo" />
    <div className="auth-card">
      <h1>Inicia sesión</h1>
      <form onSubmit={enviar}>
        <input name="correo" type="email" placeholder="Correo" value={form.correo} onChange={cambiar} required />
        <input name="password" type="password" placeholder="Contraseña" value={form.password} onChange={cambiar} required />
        <button disabled={cargando}>{cargando ? 'Entrando...' : 'Entrar'}</button>
        {error && <p className="error">{error}</p>}
      </form>
      <p>¿No tienes cuenta? <Link to="/registro">Regístrate</Link></p>
    </div>
  </div>
);
}