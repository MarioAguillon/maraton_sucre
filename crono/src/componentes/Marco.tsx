import { useSyncExternalStore, type ReactNode } from 'react';
import { ponerSinSenal, useTienda } from '../datos/tienda';
import type { Puesto } from '../tipos';
import { Relojes } from './Reloj';

/** Dice si hay internet. En la prueba se puede tocar para quitarlo y devolverlo. */
export function Subida() {
  const { eventos, fallaGuardado, sinSenal } = useTienda();
  const conectado = useSyncExternalStore(oirRed, () => navigator.onLine);
  const n = eventos.filter((e) => !e.subida).length;
  if (fallaGuardado) return <span className="subida mal">El celular no está guardando</span>;
  const sinRed = sinSenal || !conectado;
  return (
    <button className={`subida ${sinRed ? 'espera' : ''}`} onClick={() => ponerSinSenal(!sinSenal)}>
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

export function Barra({ titulo, detalle, volver, children }: { titulo: string; detalle: string; volver: () => void; children?: ReactNode }) {
  return (
    <header className="barra">
      <button className="atras" onClick={volver} aria-label="Volver">
        <svg viewBox="0 0 24 24" aria-hidden><path d="M15 4 7 12l8 8" /></svg>
      </button>
      <div><h1>{titulo}</h1><p>{detalle}</p></div>
      {children}
    </header>
  );
}

export function Marco({ puesto, volver, children }: {
  puesto: Puesto;
  volver: () => void;
  children: ReactNode;
}) {
  const { colaborador } = useTienda();
  return (
    <main className="telefono puesto">
      <div className="noche">
        <Barra titulo={puesto.nombre} detalle={colaborador} volver={volver}>
          <Subida />
        </Barra>
        <Relojes />
      </div>
      {children}
    </main>
  );
}
