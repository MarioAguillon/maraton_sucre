import { MODALIDADES, pasaPor } from '../carrera';
import type { Corredor, Evento, Largada, Marca, ModalidadId, Puesto } from '../tipos';

export const marcasDe = (eventos: Evento[], puesto: string) =>
  eventos
    .filter((e): e is Marca => e.clase === 'marca' && e.puesto === puesto && !e.anulada)
    .sort((a, b) => a.hora - b.hora);

export const largadaDe = (eventos: Evento[], m: ModalidadId) =>
  eventos
    .filter((e): e is Largada => e.clase === 'largada' && e.modalidad === m && !e.anulada)
    .sort((a, b) => a.hora - b.hora)[0];

/** Motivo por el que un número no cuadra en este puesto, o null si todo está bien. */
export function revisar(
  dorsal: number,
  puesto: Puesto,
  corredores: Corredor[],
  eventos: Evento[],
): string | null {
  const c = corredores.find((x) => x.dorsal === dorsal);
  if (!c) return `El ${dorsal} no está inscrito`;
  if (!pasaPor(c.modalidad, puesto)) return `Los de ${MODALIDADES[c.modalidad].nombre} no pasan por aquí`;
  if (marcasDe(eventos, puesto.id).some((m) => m.dorsal === dorsal)) return `El ${dorsal} ya quedó registrado aquí`;
  if (c.retirado) return `El ${dorsal} figura como retirado`;
  return null;
}

/** Corredores que deben pasar por el puesto y todavía no tienen marca. */
export function faltantes(puesto: Puesto, corredores: Corredor[], eventos: Evento[]): Corredor[] {
  const vistos = new Set(marcasDe(eventos, puesto.id).map((m) => m.dorsal));
  return corredores
    .filter((c) => !c.retirado && pasaPor(c.modalidad, puesto) && !vistos.has(c.dorsal))
    .sort((a, b) => a.dorsal - b.dorsal);
}
