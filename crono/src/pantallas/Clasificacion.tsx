import { useMemo, useState } from 'react';
import { MODALIDADES, ORDEN_MODALIDADES } from '../carrera';
import { Hoja } from '../componentes/Hoja';
import { Marco } from '../componentes/Marco';
import { Cifras, Relojes } from '../componentes/Reloj';
import { cambiarRetiro, useTienda } from '../datos/tienda';
import { ritmo, tiempo } from '../reglas/formato';
import { plano } from '../reglas/numeros';
import { largadaDe } from '../reglas/registro';
import { calcularResultados } from '../reglas/resultados';
import type { ModalidadId } from '../tipos';

export function Clasificacion({ volver }: { volver: () => void }) {
  const { eventos, corredores, real } = useTienda();
  const [mod, setMod] = useState<ModalidadId>('10k');
  const [buscar, setBuscar] = useState('');
  const [soloAlertas, setSoloAlertas] = useState(false);
  const [abierto, setAbierto] = useState<number | null>(null);
  const resultados = useMemo(() => calcularResultados(corredores, eventos, !real), [corredores, eventos, real]);
  const deCarrera = resultados.filter((r) => r.corredor.modalidad === mod);
  const conAlertas = deCarrera.filter((r) => r.alertas.length).length;
  const q = plano(buscar.trim());
  const visibles = deCarrera.filter(
    (r) => (!soloAlertas || r.alertas.length) && (!q || String(r.corredor.dorsal) === q || (!/^\d+$/.test(q) && plano(r.corredor.nombre).includes(q))),
  );
  const ficha = resultados.find((r) => r.corredor.dorsal === abierto);
  const largada = largadaDe(eventos, mod);
  const llegaron = deCarrera.filter((r) => r.tiempoMs !== null).length;

  return (
    <Marco largo titulo="Tiempos" detalle={`Llegaron ${llegaron} de ${deCarrera.length}`} color="morado" volver={volver} cabeza={<Relojes />}>
      <div className="pestanas" role="tablist">
        {ORDEN_MODALIDADES.map((m) => (
          <button key={m} role="tab" aria-selected={m === mod} className={`m${m}`} onClick={() => { setMod(m); }}>
            {MODALIDADES[m].nombre} <small>desde {MODALIDADES[m].lugarSalida}</small>
          </button>
        ))}
      </div>
      <div className="filtros">
        <input id="buscar" type="search" placeholder="Número o nombre" aria-label="Buscar corredor" value={buscar} onChange={(e) => setBuscar(e.target.value)} />
        <button aria-pressed={soloAlertas} onClick={() => setSoloAlertas(!soloAlertas)}>{conAlertas} por revisar</button>
      </div>
      <ol className={`tabla m${mod}`}>
        {visibles.map((r) => (
          <li key={r.corredor.dorsal}>
            <button onClick={() => setAbierto(r.corredor.dorsal)}>
              <span className="pos">{r.posicion ?? ''}</span>
              <span className="papel">{r.corredor.dorsal}</span>
              <span className="nombre"><b>{r.corredor.nombre}</b>{r.alertas.length ? <em>Por revisar</em> : r.corredor.categoria}</span>
              <span className="marca-t">
                {r.corredor.retirado ? 'Retirado' : r.tiempoMs !== null ? <Cifras>{tiempo(r.tiempoMs)}</Cifras> : r.ultimoPunto ?? (largada ? 'En ruta' : 'En la salida')}
              </span>
            </button>
          </li>
        ))}
        {!visibles.length && <li className="vacio">Nadie coincide con esa búsqueda.</li>}
      </ol>
      {ficha && (
        <Hoja titulo={`${ficha.corredor.dorsal} · ${ficha.corredor.nombre}`} cerrar={() => setAbierto(null)}>
          <p>{MODALIDADES[ficha.corredor.modalidad].nombre}, {ficha.corredor.categoria}{ficha.posicion ? `. Puesto ${ficha.posicion}` : ''}</p>
          {ficha.tiempoMs !== null && <p className="tiempo-final"><Cifras>{tiempo(ficha.tiempoMs)}</Cifras></p>}
          {!!ficha.alertas.length && <ul className="alertas">{ficha.alertas.map((a) => <li key={a}>{a}</li>)}</ul>}
          <table>
            <thead><tr><th>Punto</th>{!real && <th>Km</th>}<th>Tiempo</th>{!real && <th>Min/km</th>}</tr></thead>
            <tbody>
              {ficha.parciales.map((p) => (
                <tr key={p.nombre}><td>{p.nombre}</td>{!real && <td>{String(p.km).replace('.', ',')}</td>}<td>{p.tiempoMs === null ? 'Falta' : tiempo(p.tiempoMs)}</td>{!real && <td>{p.ritmo === null ? '' : ritmo(p.ritmo)}</td>}</tr>
              ))}
            </tbody>
          </table>
          <button className={`borde ${ficha.corredor.retirado ? '' : 'peligro'}`} onClick={() => void cambiarRetiro(ficha.corredor)}>
            {ficha.corredor.retirado ? 'Volver a ponerlo en carrera' : 'Marcar como retirado'}
          </button>
        </Hoja>
      )}
    </Marco>
  );
}
