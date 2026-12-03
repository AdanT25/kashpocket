import { useEffect, useRef, useState } from 'react';
import { dinero } from '../utils';

export default function AnimatedNumber({ valor, duracion = 700 }) {
  const destino = Number(valor) || 0;
  const [mostrado, setMostrado] = useState(0);
  const previo = useRef(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setMostrado(destino);
      previo.current = destino;
      return;
    }
    const inicio = previo.current;
    const t0 = performance.now();
    let raf;
    const paso = (t) => {
      const p = Math.min(1, (t - t0) / duracion);
      const suave = 1 - Math.pow(1 - p, 3);
      const actual = inicio + (destino - inicio) * suave;
      setMostrado(actual);
      previo.current = actual;
      if (p < 1) raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, [destino, duracion]);

  return <span className="num">{dinero(mostrado)}</span>;
}