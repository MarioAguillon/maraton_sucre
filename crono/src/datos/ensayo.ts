import { MODALIDADES, ORDEN_MODALIDADES, PUESTOS, pasaPor } from '../carrera';
import { largadaDe } from '../reglas/registro';
import type { Corredor, Evento, Inscrito } from '../tipos';

const NOMBRES = ['Andrés', 'Yuliana', 'Camilo', 'Marcela', 'Edwin', 'Paola', 'Jhon', 'Liliana', 'Óscar', 'Diana', 'Wilson', 'Natalia', 'Fabián', 'Sandra', 'Hernán', 'Karen'];
const APELLIDOS = ['Quiroga', 'Ariza', 'Pinzón', 'Camacho', 'Velasco', 'Téllez', 'Santamaría', 'Olarte', 'Galeano', 'Barbosa', 'Mateus', 'Cadena', 'Ruiz'];

/** Azar repetible: el ensayo siempre arranca igual. */
function azar(semilla: number) {
  let s = semilla;
  return () => ((s = (s * 48271) % 2147483647) / 2147483647);
}

export const SIN_NUMERO = 6;

/** 80 inscritos; los últimos todavía no han reclamado su número. */
export function inscritosDeEnsayo(): Inscrito[] {
  const r = azar(2027);
  return Array.from({ length: 80 }, (_, i) => {
    const modalidad = r() < 0.58 ? '10k' : '6k';
    const categoria = modalidad === '6k' ? 'Abierta' : ['Élite 18+', 'Élite 45+', 'Recreativa 18+', 'Recreativa 45+'][Math.floor(r() * 4)];
    return {
      id: `ensayo-${i + 1}`,
      dorsal: i < 80 - SIN_NUMERO ? i + 1 : null,
      nombre: `${NOMBRES[i % NOMBRES.length]} ${APELLIDOS[(i * 5) % APELLIDOS.length]}`,
      modalidad,
      categoria,
      retirado: false,
    };
  });
}

export const COMPANERO = 'Ensayo';

/** Minuto de carrera en que cada puesto está interesante para practicar. */
const MINUTO: Record<string, number> = { h1: 19.1, h2: 31, meta: 36.2 };

/**
 * Adelanta la carrera inventada hasta que haya corredores llegando al puesto,
 * y anota a los demás en los puntos por donde ya pasaron. No toca lo que la
 * persona registró, salvo correrlo junto con el reloj.
 */
export function adelantar(puesto: string, corredores: Corredor[], eventos: Evento[], ahora: number): Evento[] {
  if (!(puesto in MINUTO)) return eventos;
  // Quien abre primero la hidratación la encuentra con la carrera ya andando.
  if (puesto !== 'meta' && !eventos.some((e) => e.clase === 'largada' && !e.anulada))
    eventos = [...eventos, ...ORDEN_MODALIDADES.map((modalidad): Evento => ({ clase: 'largada', id: crypto.randomUUID(), modalidad, hora: ahora, colaborador: COMPANERO, anulada: false, subida: true }))];
  const larga = largadaDe(eventos, '10k') ?? largadaDe(eventos, '6k');
  if (!larga) return eventos;
  const salto = Math.max(0, (MINUTO[puesto]) * 60_000 - (ahora - larga.hora));
  const nuevos = eventos.map((e) => ({ ...e, hora: e.hora - salto }));
  const hechas = new Set(eventos.map((e) => (e.clase === 'marca' ? `${e.puesto}-${e.dorsal}` : '')));
  const r = azar(109);
  for (const c of corredores) {
    const al = r();
    const inicio = largadaDe(nuevos, c.modalidad)?.hora;
    if (inicio === undefined || c.retirado) continue;
    const sKm = c.modalidad === '10k' ? 205 + al * 215 : 290 + al * 240;
    for (const p of PUESTOS) {
      if (!pasaPor(c.modalidad, p) || hechas.has(`${p.id}-${c.dorsal}`)) continue;
      const hora = inicio + Math.round((p.km - MODALIDADES[c.modalidad].salidaKm) * sKm * 1000);
      if (hora >= ahora) continue;
      nuevos.push({ clase: 'marca', id: crypto.randomUUID(), puesto: p.id, dorsal: c.dorsal, hora, colaborador: COMPANERO, anulada: false, subida: true });
    }
  }
  return nuevos;
}
