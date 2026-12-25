import { useEffect, useState } from 'react';
import { Dorsal, type Tono } from '../componentes/Dorsal';
import { Faltan } from '../componentes/Faltan';
import { Guia } from '../componentes/Guia';
import { Marco } from '../componentes/Marco';
import { Teclado } from '../componentes/Teclado';
import { vibrar } from '../componentes/aviso';
import { marcar, useTienda } from '../datos/tienda';
import { horaDelDia, tiempo } from '../reglas/formato';
import { faltantes, largadaDe, revisar } from '../reglas/registro';
import type { Puesto } from '../tipos';

interface Aviso { numero: number; tono: Tono; detalle: string; hora: number }

export function Paso({ puesto, volver }: { puesto: Puesto; volver: () => void }) {
  const { eventos, corredores } = useTienda();
  const [numero, setNumero] = useState('');
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const quien = (d: number) => corredores.find((c) => c.dorsal === d);

  useEffect(() => {
    if (aviso?.tono !== 'bien') return;
    const id = setTimeout(() => setAviso(null), 4000);
    return () => clearTimeout(id);
  }, [aviso]);

  function guardar(d: number, hora: number) {
    const c = quien(d);
    const inicio = c && largadaDe(eventos, c.modalidad)?.hora;
    marcar(puesto.id, d, hora);
    setAviso({ numero: d, tono: 'bien', hora, detalle: inicio ? tiempo(hora - inicio) : `Pasó a las ${horaDelDia(hora)}` });
    vibrar(true);
  }

  function registrar() {
    const hora = Date.now();
    const d = +numero;
    const motivo = revisar(d, puesto, corredores, eventos);
    setNumero('');
    if (!motivo) return guardar(d, hora);
    setAviso({ numero: d, tono: 'mal', detalle: motivo, hora });
    vibrar(false);
  }

  const siguiente = faltantes(puesto, corredores, eventos)[0]?.dorsal;
  const guia = numero
    ? `Ahora toca Registrar, justo cuando el ${numero} pase frente a ti.`
    : aviso?.tono === 'bien'
      ? `¡Eso es todo! El ${aviso.numero} quedó registrado con su tiempo.`
      : aviso?.tono === 'mal'
        ? 'Rojo quiere decir que algo no cuadra. Lee el motivo y escribe otro número.'
        : siguiente
          ? `Imagina que va pasando el corredor ${siguiente}. Escribe ${siguiente} en el teclado.`
          : 'Terminaste este lugar. Toca la flecha de arriba para probar otro.';

  return (
    <Marco puesto={puesto} volver={volver}>
      <Guia>{guia}</Guia>
      <Faltan puesto={puesto} />
      <section className="zona-dorsal">
        {aviso && !numero ? (
          <Dorsal key={aviso.hora} numero={String(aviso.numero)} corredor={quien(aviso.numero)} tono={aviso.tono} detalle={aviso.detalle}>
            {aviso.tono === 'mal' && <button className="texto" onClick={() => guardar(aviso.numero, aviso.hora)}>Guardar así para revisar</button>}
          </Dorsal>
        ) : (
          <Dorsal numero={numero} corredor={quien(+numero)} tono="neutro" detalle={numero ? 'Toca Registrar cuando pase' : 'Luego toca Registrar'} />
        )}
      </section>
      <Teclado valor={numero} cambiar={setNumero} accion="Registrar" alAccionar={registrar} />
    </Marco>
  );
}
