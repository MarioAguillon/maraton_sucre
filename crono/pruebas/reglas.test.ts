import { describe, expect, it } from 'vitest';
import { puestoPorId } from '../src/carrera';
import { leerHora, ritmo, tiempo } from '../src/reglas/formato';
import { duenoDe, siguienteNumero } from '../src/reglas/numeros';
import { faltantes, revisar } from '../src/reglas/registro';
import { calcularResultados } from '../src/reglas/resultados';
import type { Corredor, Evento, ModalidadId } from '../src/tipos';

const c = (dorsal: number, modalidad: ModalidadId, retirado = false): Corredor => ({ id: String(dorsal), dorsal, modalidad, retirado, nombre: `C${dorsal}`, categoria: '' });
let n = 0;
const base = () => ({ id: String(++n), colaborador: '', anulada: false, subida: true });
const min = 60_000;
const largada = (modalidad: ModalidadId, hora: number): Evento => ({ ...base(), clase: 'largada', modalidad, hora });
const marca = (puesto: string, dorsal: number | null, hora: number): Evento => ({ ...base(), clase: 'marca', puesto, dorsal, hora });
const res = (cs: Corredor[], es: Evento[], d: number) => calcularResultados(cs, es).find((r) => r.corredor.dorsal === d)!;

/** Carrera limpia de 10K a 5 min/km. */
const limpia = (d: number, t0 = 0) => [
  marca('h1', d, t0 + 15 * min), marca('h2', d, t0 + 26 * min),
  marca('meta', d, t0 + 52.5 * min),
];

describe('tiempos', () => {
  it('formato', () => {
    expect(tiempo(1_513_999)).toBe('0:25:13');
    expect(tiempo(3_600_000)).toBe('1:00:00');
    expect(ritmo(247)).toBe('4:07');
  });

  it('cada carrera usa su propia largada', () => {
    const cs = [c(1, '10k'), c(2, '6k')];
    const es = [largada('10k', 0), largada('6k', 10 * min), marca('meta', 1, 60 * min), marca('meta', 2, 60 * min)];
    expect(res(cs, es, 1).tiempoMs).toBe(60 * min);
    expect(res(cs, es, 2).tiempoMs).toBe(50 * min);
    expect(res(cs, es, 1).posicion).toBe(1);
    expect(res(cs, es, 2).posicion).toBe(1);
  });

  it('una carrera limpia no tiene alertas', () => {
    const r = res([c(1, '10k')], [largada('10k', 0), ...limpia(1)], 1);
    expect(r.alertas).toEqual([]);
    expect(r.tiempoMs).toBe(52.5 * min);
    expect(r.parciales[0].ritmo).toBe(300);
  });

  it('una largada anulada no cuenta', () => {
    const mala = { ...largada('10k', 0), anulada: true };
    expect(res([c(1, '10k')], [mala, largada('10k', 5 * min), marca('meta', 1, 55 * min)], 1).tiempoMs).toBe(50 * min);
  });

  it('ordena por tiempo y deja sin puesto a los retirados', () => {
    const cs = [c(1, '10k'), c(2, '10k'), c(3, '10k', true)];
    const es = [largada('10k', 0), ...limpia(1, 3 * min), ...limpia(2), ...limpia(3, -min)];
    expect(calcularResultados(cs, es).map((r) => [r.corredor.dorsal, r.posicion])).toEqual([[2, 1], [1, 2], [3, null]]);
  });
});

describe('alertas', () => {
  const alertas = (es: Evento[], m: ModalidadId = '10k') => res([c(1, m)], [largada(m, 0), ...es], 1).alertas.join('|');
  it('punto saltado', () => expect(alertas([...limpia(1).filter((e) => e.clase !== 'marca' || e.puesto !== 'h2'), marca('h2', 7, 26 * min)])).toBe('Sin registro en Hidratación 2'));
  it('un punto que nadie atendió no genera alertas', () => expect(alertas([marca('meta', 1, 50 * min)])).toBe(''));
  it('la 6K no necesita el punto 1', () => expect(alertas([marca('meta', 1, 40 * min), marca('h1', 7, min)], '6k')).not.toContain('Hidratación 1'));
  it('ritmo imposible', () => expect(alertas([marca('h1', 1, 5 * min)])).toContain('Demasiado rápido'));
  it('fuera de la ruta no juzga el ritmo', () => {
    const [r] = calcularResultados([c(1, '10k')], [largada('10k', 0), marca('h1', 1, min), marca('meta', 1, 3 * min)], false);
    expect([r.alertas, r.tiempoMs, r.parciales[0].ritmo]).toEqual([[], 3 * min, null]);
  });
  it('orden imposible', () => expect(alertas([marca('h1', 1, 30 * min), marca('h2', 1, 20 * min)])).toContain('antes que en Hidratación 1'));
  it('puesto equivocado', () => expect(alertas([marca('h1', 1, 20 * min)], '6k')).toContain('no es de su carrera'));
  it('doble marca', () => expect(alertas([marca('h1', 1, 15 * min), marca('h1', 1, 16 * min)])).toContain('2 veces'));
});

describe('registro', () => {
  const cs = [c(1, '10k'), c(2, '6k'), c(3, '10k', true), c(4, '10k')];
  const h1 = puestoPorId('h1')!;
  const h2 = puestoPorId('h2')!;
  it('explica por qué un número no cuadra', () => {
    const es = [marca('h1', 1, 0)];
    expect(revisar(99, h1, cs, es)).toContain('no está inscrito');
    expect(revisar(2, h1, cs, es)).toContain('no pasan por aquí');
    expect(revisar(1, h1, cs, es)).toContain('ya quedó registrado');
    expect(revisar(3, h1, cs, es)).toContain('retirado');
    expect(revisar(4, h1, cs, es)).toBeNull();
  });
  it('cuenta solo a quienes deben pasar', () => {
    expect(faltantes(h1, cs, [marca('h1', 1, 0)]).map((x) => x.dorsal)).toEqual([4]);
    expect(faltantes(h2, cs, []).map((x) => x.dorsal)).toEqual([1, 2, 4]);
  });
});

describe('entrega de números', () => {
  const gente = [c(1, '10k'), c(3, '6k'), { ...c(0, '10k'), id: 'x', dorsal: null }];
  it('propone el número libre más bajo', () => expect(siguienteNumero(gente)).toBe(2));
  it('avisa si el número es de otra persona, no si es el suyo', () => {
    expect(duenoDe(3, gente, gente[2])?.nombre).toBe('C3');
    expect(duenoDe(3, gente, gente[1])).toBeUndefined();
  });
});

describe('hora escrita a mano', () => {
  const hoy = new Date(2027, 0, 9, 8).getTime();
  it('entiende la hora con o sin dos puntos', () => {
    const esperada = new Date(2027, 0, 9, 6, 45, 3).getTime();
    expect(leerHora('6:45:03', hoy)).toBe(esperada);
    expect(leerHora('064503', hoy)).toBe(esperada);
  });
  it('rechaza lo que no es una hora', () => {
    expect(leerHora('', hoy)).toBeNull();
    expect(leerHora('6:75:00', hoy)).toBeNull();
    expect(leerHora('6:45', hoy)).toBeNull();
  });
});
