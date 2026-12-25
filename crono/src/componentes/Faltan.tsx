import { useState } from 'react';
import { MODALIDADES } from '../carrera';
import { useTienda } from '../datos/tienda';
import { faltantes } from '../reglas/registro';
import type { Puesto } from '../tipos';
import { Hoja } from './Hoja';

export function Faltan({ puesto }: { puesto: Puesto }) {
  const { corredores, eventos } = useTienda();
  const [abierta, setAbierta] = useState(false);
  const f = faltantes(puesto, corredores, eventos);
  if (!f.length) return <p className="faltan listo">Ya pasaron todos, puedes irte</p>;
  return (
    <>
      <button className="faltan" onClick={() => setAbierta(true)}>
        <b>Faltan {f.length}</b>
        <span>{f.map((c) => c.dorsal).join('  ')}</span>
      </button>
      {abierta && (
        <Hoja titulo={`Faltan ${f.length} por pasar`} cerrar={() => setAbierta(false)}>
          <ul className="lista">
            {f.map((c) => (
              <li key={c.dorsal} className={`m${c.modalidad}`}><b>{c.dorsal}</b><span>{c.nombre}</span><em>{MODALIDADES[c.modalidad].nombre}</em></li>
            ))}
          </ul>
        </Hoja>
      )}
    </>
  );
}
