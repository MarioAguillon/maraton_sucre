import { useState, type ReactNode } from 'react';
import { useTienda } from '../datos/tienda';
import type { ModalidadId, Puesto } from '../tipos';
import { Marcas } from './Marcas';
import { Relojes } from './Reloj';

export function Subida() {
  const { eventos, fallaGuardado } = useTienda();
  const n = eventos.filter((e) => !e.subida).length;
  if (fallaGuardado) return <span className="subida mal">El celular no está guardando</span>;
  return <span className={`subida ${n ? 'espera' : ''}`}>{n ? `${n} por subir` : 'Todo subido'}</span>;
}

export function Marco({ puesto, volver, solo, children }: {
  puesto: Puesto;
  volver: () => void;
  solo?: ModalidadId;
  children: ReactNode;
}) {
  const { colaborador } = useTienda();
  const [marcas, setMarcas] = useState(false);
  return (
    <main className="telefono puesto">
      <div className="noche">
        <header className="barra">
          <button className="atras" onClick={volver} aria-label="Cambiar de puesto">
            <svg viewBox="0 0 24 24" aria-hidden><path d="M15 4 7 12l8 8" /></svg>
          </button>
          <div><h1>{puesto.nombre}</h1><p>{colaborador}</p></div>
          <Subida />
        </header>
        <Relojes solo={solo} />
      </div>
      {children}
      {puesto.tipo !== 'salida' && <button className="ver-marcas" onClick={() => setMarcas(true)}>Ver y corregir registros</button>}
      {marcas && <Marcas puesto={puesto} cerrar={() => setMarcas(false)} />}
    </main>
  );
}
