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

export function horaDelDia(ms: number): string {
  const d = new Date(ms);
  return `${dos(d.getHours())}:${dos(d.getMinutes())}:${dos(d.getSeconds())}`;
}
