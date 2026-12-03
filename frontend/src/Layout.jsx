import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Wallet, Mail, ArrowLeftRight, ShieldCheck, LogOut, Plus } from 'lucide-react';
import { useAuth } from './AuthContext';
import MovimientoModal from './components/MovimientoModal';

export default function Layout() {
  const { usuario, logout } = useAuth();
  const [rapido, setRapido] = useState(false);

  const enlaces = [
    { to: '/dashboard', texto: 'Resumen', Icono: LayoutDashboard },
    { to: '/cuentas', texto: 'Cuentas', Icono: Wallet },
    { to: '/sobres', texto: 'Sobres', Icono: Mail },
    { to: '/transacciones', texto: 'Movimientos', Icono: ArrowLeftRight },
    ...(usuario?.rol === 'admin' ? [{ to: '/admin', texto: 'Admin', Icono: ShieldCheck }] : []),
  ];

  return (
    <>
      <aside className="sidebar">
        <div className="brand-tile">
          <img src="/logo-icon.png" alt="" />
          <span>KashPocket</span>
        </div>

        <nav className="nav">
          {enlaces.map(({ to, texto, Icono }) => (
            <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}>
              <Icono size={20} /> {texto}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-pie">
          <button className="btn btn-nuevo" onClick={() => setRapido(true)}>
            <Plus size={18} /> Nuevo movimiento
          </button>
          <span className="usuario">{usuario?.nombre}</span>
          <button className="btn btn-salir" onClick={logout}><LogOut size={18} /> Salir</button>
        </div>
      </aside>

      <div className="content">
        <div className="topbar-movil">
          <span>KashPocket</span>
          <button className="btn btn-salir" onClick={logout}><LogOut size={16} /> Salir</button>
        </div>
        <main className="container"><Outlet /></main>
      </div>

      <button className="fab" onClick={() => setRapido(true)} aria-label="Nuevo movimiento">
        <Plus size={26} />
      </button>

      <MovimientoModal abierto={rapido} onClose={() => setRapido(false)} />
    </>
  );
}