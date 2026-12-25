import { useState } from 'react';
import { Dorsal, type Tono } from '../componentes/Dorsal';
import { Faltan } from '../componentes/Faltan';
import { Guia } from '../componentes/Guia';
import { Marco } from '../componentes/Marco';
import { Teclado } from '../componentes/Teclado';
import { vibrar } from '../componentes/aviso';
import { marcar, ponerNumero, useTienda } from '../datos/tienda';
import { horaDelDia, tiempo } from '../reglas/formato';
import { faltantes, largadaDe, marcasDe, revisar } from '../reglas/registro';
import { calcularResultados } from '../reglas/resultados';
import type { Puesto } from '../tipos';

export function Meta({ puesto, volver }: { puesto: Puesto; volver: () => void }) {
  const { eventos, corredores } = useTienda();
  const [numero, setNumero] = useState('');
  const [aviso, setAviso] = useState<{ numero: number; tono: Tono; detalle: string } | null>(null);
  const fila = marcasDe(eventos, puesto.id).filter((m) => m.dorsal === null);
  const primera = fila[0];
  const quien = (d: number) => corredores.find((c) => c.dorsal === d);

  function asignar(d: number) {
    const inicio = largadaDe(eventos, quien(d)?.modalidad ?? '10k')?.hora;
    ponerNumero(primera, d);
    setAviso({ numero: d, tono: 'bien', detalle: quien(d) && inicio ? tiempo(primera.hora - inicio) : `Llegó a las ${horaDelDia(primera.hora)}` });
    vibrar(true);
  }

  function alTocar() {
    const d = +numero;
    if (!primera) return;
    const motivo = revisar(d, puesto, corredores, eventos);
    setNumero('');
    if (!motivo) return asignar(d);
    setAviso({ numero: d, tono: 'mal', detalle: motivo });
    vibrar(false);
  }

  const faltan = new Set(faltantes(puesto, corredores, eventos).map((c) => c.dorsal));
  const ejemplo = calcularResultados(corredores, eventos).find((r) => r.tiempoMs === null && faltan.has(r.corredor.dorsal) && r.corredor.modalidad === '10k')?.corredor.dorsal;
  const guia = numero
    ? `Toca Asignar para decir que llegó el ${numero}.`
    : aviso?.tono === 'mal'
      ? 'Algo no cuadra. Lee el motivo y escribe otro número.'
      : primera
        ? `La hora quedó guardada. Escribe quién llegó, por ejemplo ${ejemplo ?? 1}.`
        : aviso
          ? `¡Listo el ${aviso.numero}! Eso es todo. Toca la flecha de arriba para seguir.`
          : 'Imagina que alguien cruza la meta. Toca el botón rojo.';

  return (
    <Marco puesto={puesto} volver={volver}>
      <Guia>{guia}</Guia>
      <Faltan puesto={puesto} />
      <button className="llego" onPointerDown={(e) => {
        // La hora se toma al poner el dedo, no al levantarlo.
        if (e.button) return;
        marcar(puesto.id, null, Date.now());
        vibrar(true);
      }} onKeyDown={(e) => {
        if (e.repeat || (e.key !== 'Enter' && e.key !== ' ')) return;
        e.preventDefault();
        marcar(puesto.id, null, Date.now());
      }}>
        <span>Llegó</span>
      </button>
      {primera ? (
        <>
          <ol className="fila" aria-label="Llegadas esperando número">
            {fila.map((m, i) => <li key={m.id}>{i === 0 && <span>¿Quién llegó?</span>}{horaDelDia(m.hora)}</li>)}
          </ol>
          <section className="zona-dorsal">
            {aviso && !numero ? (
              <Dorsal key={aviso.numero + aviso.tono} numero={String(aviso.numero)} corredor={quien(aviso.numero)} tono={aviso.tono} detalle={aviso.detalle}>
                {aviso.tono === 'mal' && <button className="texto" onClick={() => asignar(aviso.numero)}>Guardar así para revisar</button>}
              </Dorsal>
            ) : (
              <Dorsal numero={numero} corredor={quien(+numero)} tono="neutro" detalle={`Llegada de las ${horaDelDia(primera.hora)}`} />
            )}
          </section>
          <Teclado valor={numero} cambiar={setNumero} accion="Asignar" alAccionar={alTocar} />
        </>
      ) : (
        <section className="espera-llegada">
          {aviso?.tono === 'bien' && <Dorsal key={aviso.numero} numero={String(aviso.numero)} corredor={quien(aviso.numero)} tono="bien" detalle={aviso.detalle} />}
          <p>Toca <b>Llegó</b> cada vez que alguien cruce la meta. Si llegan tres juntos, toca tres veces. Después les pones el número con calma.</p>
        </section>
      )}
    </Marco>
  );
}
