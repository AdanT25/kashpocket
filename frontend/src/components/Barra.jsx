import { useEffect, useState } from 'react';

export default function Barra({ pct, color = '#365578' }) {
  const [ancho, setAncho] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setAncho(pct));
    return () => cancelAnimationFrame(id);
  }, [pct]);
  return (
    <div className="barra" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
      <div style={{ width: `${ancho}%`, background: color }} />
    </div>
  );
}