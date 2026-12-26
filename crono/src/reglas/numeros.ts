import type { Inscrito } from '../tipos';

export const plano = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** El número libre más bajo, para no pensar cuál sigue. */
export function siguienteNumero(inscritos: Inscrito[]): number {
  const usados = new Set(inscritos.map((i) => i.dorsal));
  let n = 1;
  while (usados.has(n)) n++;
  return n;
}

/** Quién tiene ya ese número, si es otra persona. */
export const duenoDe = (numero: number, inscritos: Inscrito[], salvo: Inscrito) =>
  inscritos.find((i) => i.dorsal === numero && i.id !== salvo.id);
