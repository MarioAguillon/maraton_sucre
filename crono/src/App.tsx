import { useState } from 'react';
import { puestoPorId } from './carrera';
import { adelantarEnsayo, ponerColaborador, recordado, recordar, useTienda } from './datos/tienda';
import { Clasificacion } from './pantallas/Clasificacion';
import { Inicio } from './pantallas/Inicio';
import { Numeros } from './pantallas/Numeros';
import { Panel } from './pantallas/Panel';
import { Sucre } from './pantallas/Sucre';

export function App() {
  const { listo } = useTienda();
  const [vista, setVista] = useState(() => recordado('vista'));
  const ir = (v: string) => {
    if (v) adelantarEnsayo(v === 'sucre' ? 'meta' : v);
    const lugar = v === 'sucre' ? 'Sucre' : puestoPorId(v)?.nombre;
    if (lugar) ponerColaborador(lugar);
    recordar('vista', v);
    setVista(v);
    scrollTo(0, 0);
  };
  if (!listo) return <main className="telefono" aria-busy="true" />;

  const volver = () => ir('');
  if (vista === 'sucre') return <Sucre volver={volver} />;
  if (vista === 'clasificacion') return <Clasificacion volver={volver} />;
  if (vista === 'numeros') return <Numeros volver={volver} />;
  const puesto = puestoPorId(vista);
  if (puesto?.tipo === 'paso') return <Panel key={puesto.id} puesto={puesto} volver={volver} />;
  return <Inicio entrar={ir} />;
}
