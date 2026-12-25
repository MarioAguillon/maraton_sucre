import { useEffect, useState } from 'react';
import { Dorsal, type Tono } from '../componentes/Dorsal';
import { Guia } from '../componentes/Guia';
import { Marco } from '../componentes/Marco';
import { Teclado } from '../componentes/Teclado';
import { Ultimos } from '../componentes/Ultimos';
import { vibrar } from '../componentes/aviso';
import { marcar, ponerNumero, useTienda } from '../datos/tienda';
import { horaDelDia, tiempo } from '../reglas/formato';
import { faltantes, largadaDe, marcasDe, revisar } from '../reglas/registro';
import { calcularResultados } from '../reglas/resultados';
import type { Marca, Puesto } from '../tipos';

interface Aviso { numero: number; tono: Tono; hora: number; motivo?: string; llegada?: Marca }

/**
 * El mismo panel en los puntos y en la meta: número y Guardar.
 * La meta suma "Llegó", que toma la hora antes de saber quién es.
 */
export function Panel({ puesto, volver }: { puesto: Puesto; volver: () => void }) {
  const { eventos, corredores, colaborador, sinSenal } = useTienda();
  const [numero, setNumero] = useState('');
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [probo, setProbo] = useState(false);
  const esMeta = puesto.tipo === 'meta';
  const marcas = marcasDe(eventos, puesto.id);
  const esperando = marcas.filter((m) => m.dorsal === null);
  const quien = (d: number) => corredores.find((c) => c.dorsal === d);

  useEffect(() => {
    if (aviso?.tono !== 'bien') return;
    const id = setTimeout(() => setAviso(null), 2500);
    return () => clearTimeout(id);
  }, [aviso]);

  function guardar(d: number, hora: number, llegada?: Marca) {
    if (llegada) ponerNumero(llegada, d);
    else marcar(puesto.id, d, hora);
    if (sinSenal) setProbo(true);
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
    marcar(puesto.id, null, Date.now());
    if (aviso?.tono === 'bien') setAviso(null);
    vibrar(true);
  }

  const propias = marcas.filter((m) => m.dorsal !== null && m.colaborador === colaborador).length;
  const pendientes = eventos.some((e) => !e.subida);
  const faltan = new Set(faltantes(puesto, corredores, eventos).map((c) => c.dorsal));
  // En la meta, el ejemplo es quien va más adelante en la carrera inventada.
  const ejemplo = (esMeta ? calcularResultados(corredores, eventos).map((r) => r.corredor.dorsal).find((d) => faltan.has(d)) : [...faltan][0]) ?? 1;
  let guia: string;
  if (numero) guia = esperando.length || !esMeta ? 'Ahora toca Guardar.' : 'Toca Guardar justo cuando cruce la meta.';
  else if (esperando.length) guia = `La hora ya quedó. Escribe quién llegó, por ejemplo ${ejemplo}.`;
  else if (!propias) guia = esMeta ? 'Imagina que alguien cruza la meta. Toca Llegó.' : `Imagina que pasa el corredor ${ejemplo}. Escribe su número.`;
  else if (esMeta) guia = '¡Listo! Eso es todo. Toca la flecha de arriba para seguir.';
  else if (sinSenal) guia = probo ? 'Quedó guardado con su hora. Toca Sin internet para que vuelva.' : `Se fue el internet. Registra el ${ejemplo} igual que antes.`;
  else if (probo) guia = pendientes ? 'Volvió el internet. Se está actualizando sola.' : '¡Se actualizó sola! Toca la flecha de arriba para seguir.';
  else guia = '¡Listo! Ahora quítale el internet: toca Con internet, arriba.';

  let centro = <Ultimos puesto={puesto} />;
  if (numero || (esperando.length && aviso?.tono !== 'mal')) {
    const otras = esperando.length - 1;
    centro = (
      <Dorsal numero={numero} corredor={quien(+numero)} tono="neutro" vacio="¿Quién llegó?"
        detalle={esperando.length ? `Llegó a las ${horaDelDia(esperando[0].hora)}${otras ? ` y ${otras === 1 ? 'espera otro' : `esperan otros ${otras}`}` : ''}` : 'Toca Guardar cuando pase'} />
    );
  } else if (aviso) {
    const c = quien(aviso.numero);
    const inicio = c && largadaDe(eventos, c.modalidad)?.hora;
    const alas = `a las ${horaDelDia(aviso.hora)}`;
    centro = (
      <Dorsal key={`${aviso.numero}${aviso.hora}`} numero={String(aviso.numero)} corredor={c} tono={aviso.tono}
        detalle={aviso.motivo ?? (inicio ? tiempo(aviso.hora - inicio) : 'Guardado')}>
        {aviso.tono === 'mal'
          ? <button className="texto" onClick={() => guardar(aviso.numero, aviso.hora, aviso.llegada)}>Guardar así para revisar</button>
          : <p>{alas}</p>}
      </Dorsal>
    );
  }

  return (
    <Marco puesto={puesto} volver={volver}>
      <Guia>{guia}</Guia>
      <section className="centro">{centro}</section>
      {esMeta && (
        <button className="llego" onPointerDown={(e) => {
          // La hora se toma al poner el dedo, no al levantarlo.
          if (!e.button) llego();
        }} onKeyDown={(e) => {
          if (e.repeat || (e.key !== 'Enter' && e.key !== ' ')) return;
          e.preventDefault();
          llego();
        }}>
          <span>Llegó</span>
        </button>
      )}
      <Teclado valor={numero} cambiar={setNumero} accion="Guardar" alAccionar={alGuardar} />
    </Marco>
  );
}
