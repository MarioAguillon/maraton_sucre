import { DIFERENCIA_META_MS, MODALIDADES, PUESTOS, RITMO_MINIMO_S_KM, pasaPor } from '../carrera';
import type { Corredor, Evento, Marca } from '../tipos';
import { largadaDe, marcasDe } from './registro';

export interface Parcial {
  nombre: string;
  /** Km recorridos desde la salida de su carrera. */
  km: number;
  tiempoMs: number | null;
  ritmo: number | null;
}

export interface Resultado {
  corredor: Corredor;
  posicion: number | null;
  tiempoMs: number | null;
  parciales: Parcial[];
  alertas: string[];
  ultimoPunto: string | null;
}

const redondear = (n: number) => Math.round(n * 10) / 10;

export function calcularResultados(corredores: Corredor[], eventos: Evento[]): Resultado[] {
  const porPuesto = new Map(PUESTOS.map((p) => [p.id, marcasDe(eventos, p.id)]));

  const lista = corredores.map((corredor): Resultado => {
    const mod = MODALIDADES[corredor.modalidad];
    const inicio = largadaDe(eventos, corredor.modalidad)?.hora;
    const alertas: string[] = [];
    const de = (id: string): Marca[] => porPuesto.get(id)!.filter((m) => m.dorsal === corredor.dorsal);

    for (const p of PUESTOS) {
      const n = de(p.id).length;
      if (n > 1) alertas.push(`Registrado ${n} veces en ${p.nombre}`);
      if (n && !pasaPor(corredor.modalidad, p)) alertas.push(`Registrado en ${p.nombre}, que no es de su carrera`);
    }

    const pasos = PUESTOS.filter((p) => p.tipo === 'paso' && pasaPor(corredor.modalidad, p)).map((p) => ({
      nombre: p.nombre,
      km: redondear(p.km - mod.salidaKm),
      hora: de(p.id)[0]?.hora as number | undefined,
    }));

    const a = de('meta1')[0]?.hora;
    const b = de('meta2')[0]?.hora;
    const llegada = a === undefined ? b : b === undefined ? a : Math.min(a, b);
    if (llegada !== undefined) {
      if (a === undefined || b === undefined) alertas.push('Solo una persona lo marcó en la meta');
      else if (Math.abs(a - b) > DIFERENCIA_META_MS)
        alertas.push(`En la meta hay ${Math.round(Math.abs(a - b) / 1000)} segundos de diferencia`);
      for (const p of pasos) if (p.hora === undefined) alertas.push(`Sin registro en ${p.nombre}`);
    }

    const parciales: Parcial[] = [];
    let previo = { nombre: 'la salida', km: 0, hora: inicio };
    for (const p of [...pasos, { nombre: 'Meta', km: mod.distanciaKm, hora: llegada }]) {
      let r: number | null = null;
      if (p.hora !== undefined && previo.hora !== undefined) {
        if (p.hora <= previo.hora) alertas.push(`Aparece en ${p.nombre} antes que en ${previo.nombre}`);
        else {
          r = (p.hora - previo.hora) / 1000 / (p.km - previo.km);
          if (r < RITMO_MINIMO_S_KM) alertas.push(`Demasiado rápido entre ${previo.nombre} y ${p.nombre}`);
        }
      }
      parciales.push({
        nombre: p.nombre,
        km: p.km,
        tiempoMs: p.hora !== undefined && inicio !== undefined ? p.hora - inicio : null,
        ritmo: r,
      });
      if (p.hora !== undefined) previo = { nombre: p.nombre, km: p.km, hora: p.hora };
    }

    return {
      corredor,
      posicion: null,
      tiempoMs: llegada !== undefined && inicio !== undefined ? llegada - inicio : null,
      parciales,
      alertas,
      ultimoPunto: parciales.findLast((p) => p.tiempoMs !== null)?.nombre ?? null,
    };
  });

  // Llegados por tiempo; después, quien va más adelante; de últimos los retirados.
  const avance = (r: Resultado) => r.parciales.findLast((p) => p.tiempoMs !== null);
  lista.sort((x, y) => {
    if (x.corredor.retirado !== y.corredor.retirado) return x.corredor.retirado ? 1 : -1;
    if (x.tiempoMs !== null || y.tiempoMs !== null) return (x.tiempoMs ?? Infinity) - (y.tiempoMs ?? Infinity);
    const px = avance(x);
    const py = avance(y);
    return (py?.km ?? 0) - (px?.km ?? 0) || (px?.tiempoMs ?? 0) - (py?.tiempoMs ?? 0) || x.corredor.dorsal - y.corredor.dorsal;
  });

  const cuenta = { '10k': 0, '6k': 0 };
  for (const r of lista)
    if (r.tiempoMs !== null && !r.corredor.retirado) r.posicion = ++cuenta[r.corredor.modalidad];
  return lista;
}

/** Texto para mandar por WhatsApp si el celular nunca logra conectarse. */
export function respaldo(puesto: string, colaborador: string, marcas: Marca[], hora: (ms: number) => string): string {
  return [
    `Respaldo ${puesto} - ${colaborador}`,
    ...marcas.map((m) => `${m.dorsal ?? 'sin número'} - ${hora(m.hora)}.${String(m.hora % 1000).padStart(3, '0')}`),
  ].join('\n');
}

