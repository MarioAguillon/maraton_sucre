import { useEffect, useState } from 'react';
import { MODALIDADES, ORDEN_MODALIDADES } from '../carrera';
import { useTienda } from '../datos/tienda';
import { tiempo } from '../reglas/formato';
import { largadaDe } from '../reglas/registro';
import type { ModalidadId } from '../tipos';

export function useAhora() {
  const [ahora, setAhora] = useState(Date.now);
  useEffect(() => {
    const id = setInterval(() => setAhora(Date.now()), 200);
    return () => clearInterval(id);
  }, []);
  return ahora;
}

/** Cada cifra ocupa el mismo ancho para que el reloj no tiemble. */
export const Cifras = ({ children }: { children: string }) => (
  <span className="cifras" role="text" aria-label={children}>
    {[...children].map((c, i) => <i key={i} aria-hidden className={c === ':' ? 'dp' : ''}>{c}</i>)}
  </span>
);

export function Relojes({ solo }: { solo?: ModalidadId }) {
  const { eventos } = useTienda();
  const ahora = useAhora();
  return (
    <div className="relojes">
      {ORDEN_MODALIDADES.filter((m) => !solo || m === solo).map((m) => {
        const l = largadaDe(eventos, m);
        return (
          <div key={m} className={`reloj m${m}`}>
            <b>{MODALIDADES[m].nombre}</b>
            {l ? <Cifras>{tiempo(ahora - l.hora)}</Cifras> : <em>Sin largada</em>}
          </div>
        );
      })}
    </div>
  );
}
