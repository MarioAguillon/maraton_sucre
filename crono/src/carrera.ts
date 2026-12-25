import type { Modalidad, ModalidadId, Puesto } from './tipos';

export const MODALIDADES: Record<ModalidadId, Modalidad> = {
  '10k': { id: '10k', nombre: '10K', distanciaKm: 10.5, salidaKm: 0, lugarSalida: 'Bolívar' },
  '6k': { id: '6k', nombre: '6K', distanciaKm: 6, salidaKm: 4.5, lugarSalida: 'La Peña' },
};

export const ORDEN_MODALIDADES: ModalidadId[] = ['10k', '6k'];

/**
 * El km de la Hidratación 1 es provisional hasta que la organización lo confirme.
 * Las largadas no son un puesto: se dan desde Sucre, avisadas por teléfono.
 */
export const PUESTOS: Puesto[] = [
  { id: 'h1', nombre: 'Hidratación 1', tipo: 'paso', km: 3 },
  { id: 'h2', nombre: 'Hidratación 2', tipo: 'paso', km: 5.2 },
  { id: 'meta', nombre: 'Meta', tipo: 'meta', km: 10.5 },
];

export const puestoPorId = (id: string) => PUESTOS.find((p) => p.id === id);

/** Una carrera pasa por los puestos que están después de su salida. */
export const pasaPor = (m: ModalidadId, p: Puesto) => p.km > MODALIDADES[m].salidaKm;

export const RITMO_MINIMO_S_KM = 170; // 2:50 min/km
