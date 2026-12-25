import { MODALIDADES, PUESTOS, pasaPor } from '../carrera';
import type { Corredor, Evento } from '../tipos';

const NOMBRES = ['Andrés', 'Yuliana', 'Camilo', 'Marcela', 'Edwin', 'Paola', 'Jhon', 'Liliana', 'Óscar', 'Diana', 'Wilson', 'Natalia', 'Fabián', 'Sandra', 'Hernán', 'Karen'];
const APELLIDOS = ['Quiroga', 'Ariza', 'Pinzón', 'Camacho', 'Velasco', 'Téllez', 'Santamaría', 'Olarte', 'Galeano', 'Barbosa', 'Mateus', 'Cadena', 'Ruiz'];

/** Azar repetible: el ensayo siempre arranca igual. */
function azar(semilla: number) {
  let s = semilla;
  return () => ((s = (s * 48271) % 2147483647) / 2147483647);
}

export function corredoresDeEnsayo(): Corredor[] {
  const r = azar(2027);
  return Array.from({ length: 80 }, (_, i) => {
    const modalidad = r() < 0.58 ? '10k' : '6k';
    const categoria = modalidad === '6k' ? 'Abierta' : ['Élite 18+', 'Élite 45+', 'Recreativa 18+', 'Recreativa 45+'][Math.floor(r() * 4)];
    return {
      dorsal: i + 1,
      nombre: `${NOMBRES[i % NOMBRES.length]} ${APELLIDOS[(i * 5) % APELLIDOS.length]}`,
      modalidad,
      categoria,
      retirado: false,
    };
  });
}

/** Carrera a medio camino: la 10K salió hace 19 minutos y la 6K está por salir. */
export function eventosDeEnsayo(corredores: Corredor[], ahora: number): Evento[] {
  const r = azar(109);
  const inicio = ahora - 19 * 60_000 - 8_000;
  const base = { colaborador: 'Ensayo', anulada: false, subida: true };
  const eventos: Evento[] = [{ ...base, clase: 'largada', id: 'ensayo-10k', modalidad: '10k', hora: inicio }];
  for (const c of corredores.filter((x) => x.modalidad === '10k')) {
    const sKm = 205 + r() * 215;
    for (const p of PUESTOS) {
      if (p.tipo !== 'paso' || !pasaPor('10k', p)) continue;
      const hora = inicio + Math.round((p.km - MODALIDADES['10k'].salidaKm) * sKm * 1000);
      if (hora < ahora) eventos.push({ ...base, clase: 'marca', id: `ensayo-${p.id}-${c.dorsal}`, puesto: p.id, dorsal: c.dorsal, hora });
    }
  }
  return eventos;
}
