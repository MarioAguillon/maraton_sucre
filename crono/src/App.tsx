import { useState } from 'react';
import { puestoPorId } from './carrera';
import { adelantarEnsayo, recordado, recordar, useTienda } from './datos/tienda';
import { Clasificacion } from './pantallas/Clasificacion';
import { Entrar } from './pantallas/Entrar';
import { Meta } from './pantallas/Meta';
import { Paso } from './pantallas/Paso';
import { Salida } from './pantallas/Salida';

const CLASIFICACION = 'clasificacion';

export function App() {
  const { listo, colaborador } = useTienda();
  const [vista, setVista] = useState(() => recordado('vista'));
  const ir = (v: string) => {
    const p = puestoPorId(v);
    if (p && p.tipo !== 'salida') adelantarEnsayo(v);
    recordar('vista', v);
    setVista(v);
    scrollTo(0, 0);
  };
  if (!listo) return <main className="telefono noche" aria-busy="true" />;

  const volver = () => ir('');
  if (vista === CLASIFICACION) return <Clasificacion volver={volver} />;
  const puesto = colaborador ? puestoPorId(vista) : undefined;
  if (puesto?.tipo === 'salida') return <Salida key={puesto.id} puesto={puesto} volver={volver} />;
  if (puesto?.tipo === 'paso') return <Paso key={puesto.id} puesto={puesto} volver={volver} />;
  if (puesto?.tipo === 'meta') return <Meta key={puesto.id} puesto={puesto} volver={volver} />;
  return <Entrar entrar={ir} verClasificacion={() => ir(CLASIFICACION)} />;
}
