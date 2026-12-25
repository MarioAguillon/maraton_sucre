import { useState } from 'react';
import { recordado, recordar } from '../datos/tienda';

/** Solo en el ensayo: dice en cada momento qué tocar. */
export function Guia({ children }: { children: string }) {
  const [visible, setVisible] = useState(() => recordado('guia') !== 'no');
  if (!visible) return null;
  return (
    <aside className="guia" aria-live="polite">
      <p>{children}</p>
      <button onClick={() => { recordar('guia', 'no'); setVisible(false); }}>Quitar guía</button>
    </aside>
  );
}
