import { useState } from 'react';
import { MODALIDADES } from '../carrera';
import { Dorsal } from '../componentes/Dorsal';
import { Guia } from '../componentes/Guia';
import { Hoja } from '../componentes/Hoja';
import { Barra } from '../componentes/Marco';
import { Teclado } from '../componentes/Teclado';
import { vibrar } from '../componentes/aviso';
import { entregarNumero, useTienda } from '../datos/tienda';
import { duenoDe, plano, siguienteNumero } from '../reglas/numeros';
import type { Inscrito } from '../tipos';

/** El día antes o esa mañana: buscar a la persona y entregarle su número. */
export function Numeros({ volver }: { volver: () => void }) {
  const { inscritos, eventos } = useTienda();
  const [buscar, setBuscar] = useState('');
  const [elegido, setElegido] = useState<Inscrito | null>(null);
  const [numero, setNumero] = useState('');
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
    <main className="telefono puesto numeros">
      <div className="noche">
        <Barra titulo="Entregar números" detalle={sin ? `Faltan ${sin} personas por reclamar` : 'Todos tienen su número'} volver={volver} />
      </div>
      <Guia>
        {entregado
          ? `¡Listo! ${entregado.nombre} corre con el ${entregado.dorsal}. Toca la flecha de arriba para seguir.`
          : 'Imagina que alguien viene por su número. Toca su nombre en la lista.'}
      </Guia>
      <div className="filtros">
        <input id="buscar" type="search" placeholder="Busca por nombre" aria-label="Buscar por nombre o número" value={buscar} onChange={(e) => setBuscar(e.target.value)} />
      </div>
      <ul className="tabla">
        {visibles.map((i) => (
          <li key={i.id} className={`m${i.modalidad}`}>
            <button onClick={() => abrir(i)}>
              <span className={`papel ${i.dorsal === null ? 'sin' : ''}`}>{i.dorsal ?? '?'}</span>
              <span className="nombre"><b>{i.nombre}</b>{MODALIDADES[i.modalidad].nombre}, {i.categoria}</span>
              <span className="marca-t">{i.dorsal === null ? 'Dar número' : ''}</span>
            </button>
          </li>
        ))}
        {!visibles.length && <li className="vacio">Nadie inscrito con ese nombre.</li>}
      </ul>
      {elegido && (
        <Hoja titulo={elegido.dorsal === null ? 'Entregar número' : 'Cambiar número'} cerrar={() => setElegido(null)}>
          {yaCorrio ? (
            <p>El {elegido.dorsal} ya tiene tiempos anotados, así que su número no se puede cambiar.</p>
          ) : (
            <>
              <Dorsal numero={numero} corredor={elegido} tono={otro ? 'mal' : 'neutro'}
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
    </main>
  );
}
