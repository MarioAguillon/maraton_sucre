import { useEffect, useState } from 'react';
import { Dorsal, type Tono } from '../componentes/Dorsal';
import { Faltan } from '../componentes/Faltan';
import { Marcas } from '../componentes/Marcas';
import { Marco } from '../componentes/Marco';
import { Relojes } from '../componentes/Reloj';
import { Teclado } from '../componentes/Teclado';
import { vibrar } from '../componentes/aviso';
import { marcar, ponerNumero, useTienda } from '../datos/tienda';
import { horaDelDia, tiempo } from '../reglas/formato';
import { largadaDe, marcasDe, revisar } from '../reglas/registro';
import type { Marca, ModalidadId, Puesto } from '../tipos';

interface Aviso { numero: number; tono: Tono; hora: number; motivo?: string; llegada?: Marca }

/**
 * Anotar corredores. En la hidratación: número y Guardar.
 * En la meta va una cosa a la vez: primero "Llegó", que toma la hora, y luego quién fue.
 */
export function Panel({ puesto, titulo, volver, alTocarReloj }: {
  puesto: Puesto;
  titulo?: string;
  volver: () => void;
  alTocarReloj?: (m: ModalidadId) => void;
}) {
  const { eventos, corredores } = useTienda();
  const [numero, setNumero] = useState('');
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [lista, setLista] = useState(false);
  /** Mientras siguen tocando "Llegó" para un grupo, el teclado no aparece bajo el dedo. */
  const [grupo, setGrupo] = useState(0);
  const esMeta = puesto.tipo === 'meta';
  const marcas = marcasDe(eventos, puesto.id);
  const esperando = marcas.filter((m) => m.dorsal === null);
  const quien = (d: number) => corredores.find((c) => c.dorsal === d);

  useEffect(() => {
    if (aviso?.tono !== 'bien') return;
    const id = setTimeout(() => setAviso(null), 3000);
    return () => clearTimeout(id);
  }, [aviso]);

  useEffect(() => {
    if (!grupo) return;
    const id = setTimeout(() => setGrupo(0), 1500);
    return () => clearTimeout(id);
  }, [grupo]);

  function guardar(d: number, hora: number, llegada?: Marca) {
    if (llegada) ponerNumero(llegada, d);
    else marcar(puesto.id, d, hora);
    setAviso({ numero: d, tono: 'bien', hora });
    vibrar(true);
  }

  function alGuardar() {
    const llegada = esperando[0];
    const hora = llegada?.hora ?? Date.now();
    const d = +numero;
    const motivo = revisar(d, puesto, corredores, eventos);
    setNumero('');
    if (!motivo) return guardar(d, hora, llegada);
    setAviso({ numero: d, tono: 'mal', hora, motivo, llegada });
    vibrar(false);
  }

  function llego() {
    if (grupo || !esperando.length) setGrupo(grupo + 1);
    setAviso(null);
    marcar(puesto.id, null, Date.now());
    vibrar(true);
  }

  const c = quien(+numero);
  let visor = <Dorsal numero="" tono="neutro" vacio={esMeta ? 'Toca cuando alguien cruce la meta' : '¿Qué número va pasando?'} />;
  if (numero) {
    visor = <Dorsal numero={numero} nombre={c?.nombre} tono="neutro" detalle={esperando.length ? `Cruzó a las ${horaDelDia(esperando[0].hora)}` : undefined} />;
  } else if (aviso) {
    const a = quien(aviso.numero);
    const inicio = a && largadaDe(eventos, a.modalidad)?.hora;
    visor = (
      <Dorsal key={`${aviso.numero}${aviso.hora}`} numero={String(aviso.numero)} nombre={a?.nombre} tono={aviso.tono}
        detalle={aviso.motivo ?? (inicio ? tiempo(aviso.hora - inicio) : 'Guardado')}>
        {aviso.tono === 'mal'
          ? <button className="texto" onClick={() => guardar(aviso.numero, aviso.hora, aviso.llegada)}>Guardar así, para revisar</button>
          : <p>a las {horaDelDia(aviso.hora)}</p>}
      </Dorsal>
    );
  } else if (grupo) {
    visor = <Dorsal numero={String(grupo)} nombre={grupo === 1 ? 'Llegó uno' : 'Llegaron juntos'} tono="neutro" detalle="Si viene otro, toca otra vez" />;
  } else if (esperando.length) {
    const otras = esperando.length - 1;
    visor = <Dorsal numero="" tono="neutro" vacio="¿Qué número llegó?" detalle={`Cruzó a las ${horaDelDia(esperando[0].hora)}${otras ? `. Luego, ${otras} más` : ''}`} />;
  }

  const botonLlego = (texto: string, clase: string) => (
    <button className={clase} onPointerDown={(e) => {
      // La hora se toma al poner el dedo, no al levantarlo.
      if (!e.button) llego();
    }} onKeyDown={(e) => {
      if (e.repeat || (e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault();
      llego();
    }}>{texto}</button>
  );

  return (
    <Marco titulo={titulo ?? puesto.nombre} color={esMeta ? 'rojo' : 'azul'} volver={volver} cabeza={<Relojes alTocar={alTocarReloj} />}>
      <nav className="cinta">
        <Faltan puesto={puesto} />
        <button className="texto" onClick={() => setLista(true)}>Ver y corregir</button>
      </nav>
      {visor}
      {esMeta && (grupo || (!esperando.length && aviso?.tono !== 'mal')) ? botonLlego('Llegó', 'llego') : (
        <>
          {esMeta && botonLlego('Llegó otro', 'llego otro')}
          <Teclado valor={numero} cambiar={setNumero} accion="Guardar" alAccionar={alGuardar} />
        </>
      )}
      {lista && <Marcas puesto={puesto} cerrar={() => setLista(false)} />}
    </Marco>
  );
}
