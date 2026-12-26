import { useState } from 'react';
import { MODALIDADES, ORDEN_MODALIDADES } from '../carrera';
import { Dorsal } from '../componentes/Dorsal';
import { Hoja } from '../componentes/Hoja';
import { Marco } from '../componentes/Marco';
import { Teclado } from '../componentes/Teclado';
import { vibrar } from '../componentes/aviso';
import { agregarInscrito, entregarNumero, useTienda } from '../datos/tienda';
import { duenoDe, plano, siguienteNumero } from '../reglas/numeros';
import type { Inscrito, ModalidadId } from '../tipos';

/** El día antes o esa mañana: buscar a la persona y entregarle su número. */
export function Numeros({ volver }: { volver: () => void }) {
  const { inscritos, eventos, real } = useTienda();
  const [buscar, setBuscar] = useState('');
  const [elegido, setElegido] = useState<Inscrito | null>(null);
  const [numero, setNumero] = useState('');
  const [agregando, setAgregando] = useState(false);
  const [entregado, setEntregado] = useState<Inscrito | null>(null);
  const q = plano(buscar.trim());
  const sin = inscritos.filter((i) => i.dorsal === null).length;
  const visibles = inscritos
    .filter((i) => !q || String(i.dorsal) === q || plano(i.nombre).includes(q))
    .sort((a, b) => Number(a.dorsal !== null) - Number(b.dorsal !== null) || a.nombre.localeCompare(b.nombre, 'es'));

  const otro = elegido && duenoDe(+numero, inscritos, elegido);
  const yaCorrio = elegido?.dorsal != null && eventos.some((e) => e.clase === 'marca' && !e.anulada && e.dorsal === elegido.dorsal);

  function abrir(i: Inscrito) {
    setElegido(i);
    setNumero(String(i.dorsal ?? siguienteNumero(inscritos)));
  }

  return (
    <Marco largo titulo="Entregar números" detalle={sin ? `Faltan ${sin} personas` : 'Todos tienen el suyo'} color="morado" volver={volver}>
      {entregado && <p className="entregado" role="status">{entregado.nombre} corre con el {entregado.dorsal}</p>}
      <div className="filtros">
        <input id="buscar" type="search" placeholder="Busca por nombre" aria-label="Buscar por nombre o número" value={buscar} onChange={(e) => setBuscar(e.target.value)} />
        {real && <button className="agrega" onClick={() => setAgregando(true)}>Agregar</button>}
      </div>
      <ul className="tabla">
        {visibles.map((i) => (
          <li key={i.id} className={`m${i.modalidad}`}>
            <button onClick={() => abrir(i)}>
              <span className={`papel ${i.dorsal === null ? 'sin' : ''}`}>{i.dorsal ?? '?'}</span>
              <span className="nombre"><b>{i.nombre}</b>{MODALIDADES[i.modalidad].nombre}, {i.categoria}</span>
              <span className="marca-t">{i.dorsal === null ? 'Entregar' : ''}</span>
            </button>
          </li>
        ))}
        {!visibles.length && <li className="vacio">Nadie inscrito con ese nombre.</li>}
      </ul>
      {agregando && <Agregar cerrar={() => setAgregando(false)} listo={(i) => { setAgregando(false); abrir(i); }} />}
      {elegido && (
        <Hoja titulo={elegido.dorsal === null ? 'Entregar número' : 'Cambiar número'} cerrar={() => setElegido(null)}>
          {yaCorrio ? (
            <p>El {elegido.dorsal} ya tiene tiempos anotados, así que su número no se puede cambiar.</p>
          ) : (
            <>
              <Dorsal numero={numero} nombre={elegido.nombre} vacio={elegido.nombre} tono={otro ? 'mal' : 'neutro'}
                detalle={otro ? `El ${numero} ya lo tiene ${otro.nombre}` : `Corre ${MODALIDADES[elegido.modalidad].nombre}, ${elegido.categoria}`} />
              <p>{elegido.dorsal === null ? 'Este es el número que sigue. Si le das otro, bórralo y escríbelo.' : 'Borra el número y escribe el nuevo.'}</p>
              <Teclado valor={numero} cambiar={setNumero} accion="Entregar" alAccionar={() => {
                if (otro) return vibrar(false);
                void entregarNumero(elegido, +numero);
                setEntregado({ ...elegido, dorsal: +numero });
                setElegido(null);
                setBuscar('');
                vibrar(true);
              }} />
              {elegido.dorsal !== null && <button className="borde peligro" onClick={() => { void entregarNumero(elegido, null); setElegido(null); }}>Quitarle el número</button>}
            </>
          )}
        </Hoja>
      )}
    </Marco>
  );
}

/** Para la prueba real, que no usa los inscritos de la web. */
function Agregar({ cerrar, listo }: { cerrar: () => void; listo: (i: Inscrito) => void }) {
  const [nombre, setNombre] = useState('');
  const [modalidad, setModalidad] = useState<ModalidadId>('10k');
  return (
    <Hoja titulo="Agregar corredor" cerrar={cerrar}>
      <form className="agregar" onSubmit={(e) => {
        e.preventDefault();
        if (nombre.trim()) void agregarInscrito(nombre.trim(), modalidad).then(listo);
      }}>
        <label htmlFor="nombre">Nombre</label>
        <input id="nombre" autoComplete="off" maxLength={40} value={nombre} onChange={(e) => setNombre(e.target.value)} />
        <div className="par">
          {ORDEN_MODALIDADES.map((m) => (
            <button key={m} type="button" aria-pressed={m === modalidad} onClick={() => setModalidad(m)}>
              <b>{MODALIDADES[m].nombre}</b>desde {MODALIDADES[m].lugarSalida}
            </button>
          ))}
        </div>
        <button className="principal" disabled={!nombre.trim()}>Seguir</button>
      </form>
    </Hoja>
  );
}
