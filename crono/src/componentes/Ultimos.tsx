import { useState } from 'react';
import { useTienda } from '../datos/tienda';
import { horaDelDia, tiempo } from '../reglas/formato';
import { largadaDe, marcasDe } from '../reglas/registro';
import type { Puesto } from '../tipos';
import { Faltan } from './Faltan';
import { Marcas } from './Marcas';

/** Los que acaban de pasar. Tocar uno abre la lista para corregirlo. */
export function Ultimos({ puesto }: { puesto: Puesto }) {
  const { eventos, corredores } = useTienda();
  const [abierta, setAbierta] = useState(false);
  const ultimas = marcasDe(eventos, puesto.id).filter((m) => m.dorsal !== null).slice(-3).reverse();
  return (
    <div className="ultimos">
      <header>
        <Faltan puesto={puesto} />
        {ultimas.length > 0 && <button className="texto" onClick={() => setAbierta(true)}>Corregir</button>}
      </header>
      {ultimas.map((m) => {
        const c = corredores.find((x) => x.dorsal === m.dorsal);
        const inicio = c && largadaDe(eventos, c.modalidad)?.hora;
        return (
          <button key={m.id} className={`fila-paso ${c ? `m${c.modalidad}` : ''}`} onClick={() => setAbierta(true)}>
            <b>{m.dorsal}</b>
            <span>{c?.nombre ?? 'No está inscrito'}</span>
            <time>{horaDelDia(m.hora)}</time>
            <strong>{inicio ? tiempo(m.hora - inicio) : ''}</strong>
          </button>
        );
      })}
      {!ultimas.length && <p>Escribe el número del corredor y toca Guardar.</p>}
      {abierta && <Marcas puesto={puesto} cerrar={() => setAbierta(false)} />}
    </div>
  );
}
