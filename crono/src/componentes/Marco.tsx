import { useState, type ReactNode } from 'react';
import { useTienda } from '../datos/tienda';
import type { Puesto } from '../tipos';
import { Marcas } from './Marcas';
import { Relojes } from './Reloj';

export function Subida() {
  const { eventos, fallaGuardado } = useTienda();
  const n = eventos.filter((e) => !e.subida).length;
  if (fallaGuardado) return <span className="subida mal">El celular no está guardando</span>;
  return <span className={`subida ${n ? 'espera' : ''}`}>{n ? `${n} por subir` : 'Todo subido'}</span>;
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
  const [marcas, setMarcas] = useState(false);
  return (
    <main className="telefono puesto">
      <div className="noche">
        <Barra titulo={puesto.nombre} detalle={colaborador} volver={volver}>
          <Subida />
          <button className="corregir" onClick={() => setMarcas(true)}>Corregir</button>
        </Barra>
        <Relojes />
      </div>
      {children}
      {marcas && <Marcas puesto={puesto} cerrar={() => setMarcas(false)} />}
    </main>
  );
}
