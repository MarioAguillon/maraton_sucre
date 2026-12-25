import type { Modalidad, ModalidadId, Puesto } from './tipos';

export const MODALIDADES: Record<ModalidadId, Modalidad> = {
  '10k': { id: '10k', nombre: '10K', distanciaKm: 10.5, salidaKm: 0, lugarSalida: 'Bolívar' },
  '6k': { id: '6k', nombre: '6K', distanciaKm: 6, salidaKm: 4.5, lugarSalida: 'La Peña' },
};

export const ORDEN_MODALIDADES: ModalidadId[] = ['10k', '6k'];

/** Los km de los puntos 1 y 3 son provisionales hasta que la organización los confirme. */
export const PUESTOS: Puesto[] = [
  { id: 'bolivar', nombre: 'Salida Bolívar', tipo: 'salida', km: 0, modalidad: '10k' },
  { id: 'h1', nombre: 'Punto 1', tipo: 'paso', km: 3 },
  { id: 'pena', nombre: 'Salida La Peña', tipo: 'salida', km: 4.5, modalidad: '6k' },
  { id: 'h2', nombre: 'Punto 2', tipo: 'paso', km: 5.2 },
  { id: 'h3', nombre: 'Punto 3', tipo: 'paso', km: 8 },
  { id: 'meta1', nombre: 'Meta Sucre 1', tipo: 'meta', km: 10.5 },
  { id: 'meta2', nombre: 'Meta Sucre 2', tipo: 'meta', km: 10.5 },
];

export const puestoPorId = (id: string) => PUESTOS.find((p) => p.id === id);

/** Una carrera pasa por los puestos que están después de su salida. */
export const pasaPor = (m: ModalidadId, p: Puesto) =>
  p.tipo !== 'salida' && p.km > MODALIDADES[m].salidaKm;

export const RITMO_MINIMO_S_KM = 170; // 2:50 min/km
export const DIFERENCIA_META_MS = 5000;
