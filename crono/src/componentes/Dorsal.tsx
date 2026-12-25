import type { ReactNode } from 'react';
import { MODALIDADES } from '../carrera';
import type { Inscrito } from '../tipos';

export type Tono = 'neutro' | 'bien' | 'mal';

/** El número de papel del corredor, con sus cuatro ganchos: es la respuesta a cada registro. */
export function Dorsal({ numero, corredor, tono, detalle, vacio = 'Escribe el número', children }: {
  numero: string;
  corredor?: Inscrito;
  tono: Tono;
  detalle: string;
  vacio?: string;
  children?: ReactNode;
}) {
  return (
    <div className={`dorsal ${tono} ${corredor ? `m${corredor.modalidad}` : ''}`} role="status">
      <span className="franja">{corredor ? MODALIDADES[corredor.modalidad].nombre : ' '}</span>
      <strong>{numero || '–'}</strong>
      <div>
        {tono !== 'mal' && <p className="quien">{corredor?.nombre ?? (numero ? 'No está inscrito' : vacio)}</p>}
        <p className="detalle">{detalle}</p>
        {children}
      </div>
    </div>
  );
}
