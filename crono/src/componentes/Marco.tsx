import { useSyncExternalStore, type ReactNode } from 'react';
import { ponerSinSenal, useTienda } from '../datos/tienda';

export type Color = 'rojo' | 'azul' | 'morado';

/** Dice si hay internet. En la prueba se puede tocar para quitarlo y devolverlo. */
function Internet() {
  const { eventos, fallaGuardado, sinSenal, real } = useTienda();
  const conectado = useSyncExternalStore(oirRed, () => navigator.onLine);
  const n = eventos.filter((e) => !e.subida).length;
  if (fallaGuardado) return <span className="internet mal">No está guardando</span>;
  if (real) return <span className="internet fijo-aqui">Guarda en este<br />celular</span>;
  const sinRed = sinSenal || !conectado;
  return (
    <button className={`internet ${sinRed ? 'sin' : ''}`} onClick={() => ponerSinSenal(!sinSenal)}>
      {sinRed ? 'Sin internet' : n ? 'Actualizando' : 'Con internet'}
      {sinRed && n > 0 && <small>{n === 1 ? '1 guardado' : `${n} guardados`} aquí</small>}
    </button>
  );
}

function oirRed(f: () => void) {
  addEventListener('online', f);
  addEventListener('offline', f);
  return () => {
    removeEventListener('online', f);
    removeEventListener('offline', f);
  };
}

/** El color de arriba dice de quién es el panel: rojo Sucre, azul hidratación, morado organización. */
export function Marco({ titulo, detalle, color, volver, cabeza, largo, children }: {
  titulo: string;
  detalle?: string;
  color: Color;
  volver: () => void;
  cabeza?: ReactNode;
  /** La pantalla crece con su lista en vez de caber completa. */
  largo?: boolean;
  children: ReactNode;
}) {
  return (
    <main className={`telefono ${color} ${largo ? 'largo' : 'fijo'}`}>
      <div className="cabeza">
        <header>
          <button className="atras" onClick={volver} aria-label="Cambiar de lugar">
            <svg viewBox="0 0 24 24" aria-hidden><path d="M15 4 7 12l8 8" /></svg>
          </button>
          <div><h1>{titulo}</h1>{detalle && <p>{detalle}</p>}</div>
          <Internet />
        </header>
        {cabeza}
      </div>
      {children}
    </main>
  );
}
