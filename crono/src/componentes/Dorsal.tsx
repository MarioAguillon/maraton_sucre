import type { ReactNode } from 'react';

export type Tono = 'neutro' | 'bien' | 'mal';

/** El visor del panel: el número en grande y de quién es. */
export function Dorsal({ numero, nombre, tono, detalle, vacio, children }: {
  numero: string;
  nombre?: string;
  tono: Tono;
  detalle?: string;
  /** Lo que se pregunta mientras no hay número. */
  vacio?: string;
  children?: ReactNode;
}) {
  return (
    <div className={`visor ${tono}`} role="status">
      {numero && <strong>{numero}</strong>}
      <div>
        {numero ? tono !== 'mal' && <p className="quien">{nombre ?? 'No está inscrito'}</p> : <p className="pregunta">{vacio}</p>}
        {detalle && <p className="detalle">{detalle}</p>}
        {children}
      </div>
    </div>
  );
}
