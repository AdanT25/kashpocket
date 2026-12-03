import { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import api from '../api';
import { dinero } from '../utils';
import AnimatedNumber from '../components/AnimatedNumber';
import Barra from '../components/Barra';

const COLORES = ['#365578', '#5b7fa6', '#8faac8', '#10b981', '#f59e0b', '#94a3b8', '#6366f1', '#14b8a6'];
const SEMAFORO = { verde: '#10b981', amarillo: '#f59e0b', rojo: '#ef4444' };
const lista = (d, k) => (Array.isArray(d) ? d : d[k] ?? []);

function Tarjeta({ titulo, valor, color }) {
  return (
    <div className="card resumen">
      <span>{titulo}</span>
      <strong style={{ color }}><AnimatedNumber valor={valor} /></strong>
    </div>
  );
}

export default function Dashboard() {
  const [datos, setDatos] = useState(null);
  const [cuentas, setCuentas] = useState([]);
  const [movs, setMovs] = useState([]);
  const [error, setError] = useState('');

  const cargar = () => {
    Promise.all([api.get('/dashboard'), api.get('/cuentas'), api.get('/transacciones')])
      .then(([d, c, t]) => {
        setDatos(d.data);
        setCuentas(lista(c.data, 'cuentas'));
        setMovs(lista(t.data, 'transacciones'));
      })
      .catch((err) => setError(err.response?.data?.error || 'No se pudo cargar el resumen'));
  };

  useEffect(() => {
    cargar();
    window.addEventListener('kp:actualizar', cargar);
    return () => window.removeEventListener('kp:actualizar', cargar);
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!datos) return <p className="vacio">Cargando...</p>;

  const { resumen, gastos_por_categoria = [], sobres = [], alertas = [] } = datos;

  const pastel = gastos_por_categoria.map((g) => ({
    nombre: g.categoria ?? g.nombre ?? 'Sin categoría',
    valor: Number(g.total ?? g.monto ?? 0),
  }));

  const ultimos = [...movs]
    .sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)))
    .slice(0, 5);

  const mes = new Date(`${datos.mes}-01T00:00:00`).toLocaleDateString('es-MX', { month: 'long', year: 'numeric' });

  return (
    <>
      <h2 style={{ textTransform: 'capitalize' }}>Resumen de {mes}</h2>

      <div className="grid-resumen">
        <Tarjeta titulo="Saldo total" valor={resumen.saldo_total} />
        <Tarjeta titulo="Ingresos del mes" valor={resumen.ingresos} color="#10b981" />
        <Tarjeta titulo="Gastos del mes" valor={resumen.gastos} color="#ef4444" />
        <Tarjeta titulo="Balance del mes" valor={resumen.balance_mes} />
        <Tarjeta titulo="Ahorrado en sobres" valor={resumen.ahorrado_en_sobres} color="#365578" />
      </div>

      {cuentas.length > 0 && (
        <>
          <h3 className="subtitulo">Mis cuentas</h3>
          <div className="fila-cuentas">
            {cuentas.map((c) => (
              <div key={c.id_cuenta ?? c.id} className="card chip-cuenta">
                <span>{c.nombre}</span>
                <strong className="num">{dinero(c.saldo ?? c.saldo_actual ?? c.saldo_inicial)}</strong>
              </div>
            ))}
          </div>
        </>
      )}

      {alertas.length > 0 && (
        <div className="card alertas" style={{ marginTop: 24 }}>
          <h3>Alertas</h3>
          <ul>
            {alertas.map((a, i) => (
              <li key={i}>{typeof a === 'string' ? a : a.mensaje ?? JSON.stringify(a)}</li>
            ))}
          </ul>
        </div>
      )}

      <h3 className="subtitulo">Mis sobres</h3>
      {sobres.length === 0 ? (
        <p className="vacio">Aún no tienes sobres. Crea el primero en la sección Sobres.</p>
      ) : (
        <div className="grid-sobres">
          {sobres.map((s) => {
            const actual = Number(s.balance_actual ?? 0);
            const meta = Number(s.monto_objetivo ?? 0);
            const pct = Math.min(100, meta > 0 ? (actual / meta) * 100 : 0);
            const luz = SEMAFORO[s.semaforo];
            return (
              <div key={s.id_sobre ?? s.id ?? s.nombre} className="card"
                style={{ borderLeft: `5px solid ${luz || s.color_etiqueta || '#365578'}` }}>
                <div className="sobre-top">
                  <strong>{s.nombre}</strong>
                  {luz && <i className="luz" style={{ background: luz, margin: 0 }} title={`Semáforo: ${s.semaforo}`} />}
                </div>
                <div className="num"><strong>{dinero(actual)}</strong> <small style={{ color: '#64748b' }}>de {dinero(meta)}</small></div>
                <Barra pct={pct} color={s.color_etiqueta || '#365578'} />
                <small style={{ color: '#64748b' }}>{pct.toFixed(0)}% de la meta</small>
              </div>
            );
          })}
        </div>
      )}

      <div className="grid-dos">
        <div className="card">
          <h3>Gastos por categoría</h3>
          {pastel.length === 0 ? (
            <p className="vacio">Aún no hay gastos este mes.</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={pastel} dataKey="valor" nameKey="nombre" innerRadius={60} outerRadius={100} paddingAngle={2}>
                  {pastel.map((_, i) => <Cell key={i} fill={COLORES[i % COLORES.length]} />)}
                </Pie>
                <Tooltip formatter={(v) => dinero(v)} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <h3>Últimos movimientos</h3>
          {ultimos.length === 0 ? (
            <p className="vacio">Registra tu primer ingreso o gasto con el botón “Nuevo movimiento”.</p>
          ) : (
            <ul className="mov-lista">
              {ultimos.map((m) => (
                <li key={m.id_transaccion ?? m.id}>
                  <div>
                    {m.descripcion || m.categoria || m.tipo}
                    <small>{String(m.fecha).slice(0, 10)}{m.categoria ? ` · ${m.categoria}` : ''}</small>
                  </div>
                  <span className={`mov-monto ${m.tipo === 'Ingreso' ? 'ingreso' : 'gasto'}`}>
                    {m.tipo === 'Ingreso' ? '+' : '−'}{dinero(m.monto)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}