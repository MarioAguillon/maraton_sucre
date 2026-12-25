import { useState } from 'react';
import { MODALIDADES, ORDEN_MODALIDADES, puestoPorId } from '../carrera';
import { HoraSalida } from '../componentes/HoraSalida';
import { Marco } from '../componentes/Marco';
import { Cifras, useAhora } from '../componentes/Reloj';
import { vibrar } from '../componentes/aviso';
import { darLargada, useTienda } from '../datos/tienda';
import { horaDelDia, tiempo } from '../reglas/formato';
import { largadaDe } from '../reglas/registro';
import type { ModalidadId } from '../tipos';
import { Panel } from './Panel';

/** Un solo panel que sigue la carrera: primero las dos salidas, después las llegadas. */
export function Sucre({ volver }: { volver: () => void }) {
  const { eventos, corredores } = useTienda();
  const ahora = useAhora();
  /** Hora del primer toque: esa es la que vale, no la de la confirmación. */
  const [toque, setToque] = useState<{ modalidad: ModalidadId; hora: number } | null>(null);
  const [corregir, setCorregir] = useState<ModalidadId | null>(null);
  const [aLaMeta, setALaMeta] = useState(false);
  const meta = puestoPorId('meta')!;
  const cuantos = (m: ModalidadId) => corredores.filter((c) => c.modalidad === m && !c.retirado).length;
  // Una carrera sin corredores no tiene salida que esperar.
  const conGente = ORDEN_MODALIDADES.filter((m) => cuantos(m) || largadaDe(eventos, m));
  const carreras = conGente.length ? conGente : ORDEN_MODALIDADES;
  const salieron = carreras.filter((m) => largadaDe(eventos, m));
  const hoja = corregir && <HoraSalida modalidad={corregir} cerrar={() => setCorregir(null)} />;

  if (salieron.length === carreras.length || (aLaMeta && salieron.length)) {
    return (
      <div className="rojo junto">
        <Panel puesto={meta} titulo="Sucre" volver={volver} alTocarReloj={setCorregir} />
        {hoja}
      </div>
    );
  }

  return (
    <Marco titulo="Sucre" color="rojo" volver={volver}>
      <p className="orden">Cuando te llamen y digan “¡ya salieron!”, toca su botón.</p>
      {carreras.map((m) => {
        const mod = MODALIDADES[m];
        const l = largadaDe(eventos, m);
        const n = cuantos(m);
        const tocada = toque?.modalidad === m ? toque : null;
        return (
          <section key={m} className="salida">
            <header>
              <h2>{mod.lugarSalida}</h2>
              <p>{mod.nombre}, {n === 1 ? '1 corredor' : `${n} corredores`}</p>
            </header>
            {l ? (
              <>
                <Cifras>{tiempo(ahora - l.hora)}</Cifras>
                <p>Salieron a las {horaDelDia(l.hora)} <button className="texto" onClick={() => setCorregir(m)}>Corregir</button></p>
              </>
            ) : tocada ? (
              <div className="confirmar">
                <p>¿Salieron a las {horaDelDia(tocada.hora)}?</p>
                <button className="si" onClick={() => { void darLargada(m, tocada.hora); setToque(null); vibrar(true); }}>Sí</button>
                <button className="no" onClick={() => setToque(null)}>No, me equivoqué</button>
              </div>
            ) : (
              <>
                <button className="ya" onClick={() => { setToque({ modalidad: m, hora: Date.now() }); vibrar(true); }}>¡Ya salieron!</button>
                <button className="texto" onClick={() => setCorregir(m)}>Escribir la hora a mano</button>
              </>
            )}
          </section>
        );
      })}
      {salieron.length > 0 && <button className="texto seguir-meta" onClick={() => setALaMeta(true)}>Ya está llegando gente a la meta</button>}
      {hoja}
    </Marco>
  );
}
