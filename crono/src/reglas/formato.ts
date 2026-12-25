const dos = (n: number) => String(n).padStart(2, '0');

/** 1513000 → "0:25:13" */
export function tiempo(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 3600)}:${dos(Math.floor(s / 60) % 60)}:${dos(s % 60)}`;
}

/** Segundos por km → "4:07" */
export function ritmo(sKm: number): string {
  const s = Math.round(sKm);
  return `${Math.floor(s / 60)}:${dos(s % 60)}`;
}

/** "6:45:03" o "064503" → milisegundos de hoy a esa hora, o null si no es una hora. */
export function leerHora(texto: string, hoy: number): number | null {
  const digitos = texto.replace(/\D/g, '');
  if (digitos.length < 5) return null; // Sin segundos no sirve para cronometrar.
  const n = digitos.padStart(6, '0');
  const [h, m, s] = [+n.slice(0, 2), +n.slice(2, 4), +n.slice(4)];
  if (n.length !== 6 || h > 23 || m > 59 || s > 59) return null;
  return new Date(hoy).setHours(h, m, s, 0);
}

export function horaDelDia(ms: number): string {
  const d = new Date(ms);
  return `${dos(d.getHours())}:${dos(d.getMinutes())}:${dos(d.getSeconds())}`;
}
