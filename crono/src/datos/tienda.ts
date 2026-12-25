import { useSyncExternalStore } from 'react';
import type { Corredor, Evento, Inscrito, Largada, Marca, ModalidadId } from '../tipos';
import { crearCola } from './cola';
import { adelantar, inscritosDeEnsayo } from './ensayo';
import * as local from './local';

interface Estado {
  listo: boolean;
  /** Prueba real: sin corredores inventados, tiempo de verdad y todo en este celular. */
  real: boolean;
  eventos: Evento[];
  inscritos: Inscrito[];
  /** Los inscritos que ya tienen número. */
  corredores: Corredor[];
  colaborador: string;
  /** Solo en el ensayo: finge que el celular se quedó sin señal. */
  sinSenal: boolean;
  /** El celular no dejó guardar en disco. */
  fallaGuardado: boolean;
}

let estado: Estado = {
  listo: false,
  // Solo la muestra trae el ensayo con corredores inventados.
  real: import.meta.env.MODE !== 'muestra' || leer('real') === 'si',
  eventos: [],
  inscritos: [],
  corredores: [],
  colaborador: leer('colaborador'),
  sinSenal: false,
  fallaGuardado: false,
};
const oyentes = new Set<() => void>();

function poner(cambio: Partial<Estado>) {
  estado = { ...estado, ...cambio };
  oyentes.forEach((f) => f());
}

export const useTienda = () =>
  useSyncExternalStore(
    (f) => (oyentes.add(f), () => oyentes.delete(f)),
    () => estado,
  );

function leer(k: string) {
  try {
    return localStorage.getItem(`crono-v4:${k}`) ?? '';
  } catch {
    return '';
  }
}
export const recordar = (k: string, v: string) => {
  try {
    localStorage.setItem(`crono-v4:${k}`, v);
  } catch {
    // Navegador sin almacenamiento: se vuelve a preguntar la próxima vez.
  }
};
export const recordado = leer;

const cola = crearCola({
  // Ensayo: finge un servidor. La conexión con Supabase entra aquí.
  transporte: {
    async subir() {
      await new Promise((r) => setTimeout(r, 500));
      if (estado.sinSenal || !navigator.onLine) throw new Error('sin señal');
    },
  },
  // La prueba real todavía no tiene a dónde subir: nada se da por enviado.
  pendientes: () => (estado.real ? [] : estado.eventos.filter((e) => !e.subida)),
  async alSubir(lote) {
    // Solo se da por subido lo que no cambió mientras viajaba.
    const enviados = new Set(lote);
    const subidos: Evento[] = [];
    const eventos = estado.eventos.map((e) => {
      if (!enviados.has(e)) return e;
      const s = { ...e, subida: true };
      subidos.push(s);
      return s;
    });
    poner({ eventos });
    await persistir(subidos);
  },
});

async function persistir(eventos: Evento[]) {
  try {
    await local.guardarEventos(eventos);
    if (estado.fallaGuardado) poner({ fallaGuardado: false });
  } catch {
    poner({ fallaGuardado: true });
  }
}

/** Primero a la pantalla y al celular; la subida va después, sola. */
async function aplicar(nuevos: Evento[]) {
  const ids = new Set(nuevos.map((e) => e.id));
  poner({ eventos: [...estado.eventos.filter((e) => !ids.has(e.id)), ...nuevos] });
  await persistir(nuevos);
  void cola.vaciar();
}

const conNumero = (inscritos: Inscrito[]) => ({
  inscritos,
  corredores: inscritos.filter((i): i is Corredor => i.dorsal !== null),
});

const nuevo = (hora: number) => ({
  id: crypto.randomUUID(),
  hora,
  colaborador: estado.colaborador,
  anulada: false,
  subida: false,
});

/** Da la largada o corrige su hora: la anterior queda anulada en el historial. */
export function darLargada(modalidad: ModalidadId, hora: number) {
  const l: Largada = { ...nuevo(hora), clase: 'largada', modalidad };
  const previas = estado.eventos
    .filter((e) => e.clase === 'largada' && e.modalidad === modalidad && !e.anulada)
    .map((e) => ({ ...e, anulada: true, subida: false }));
  return aplicar([...previas, l]);
}

export function marcar(puesto: string, dorsal: number | null, hora: number): Marca {
  const m: Marca = { ...nuevo(hora), clase: 'marca', puesto, dorsal };
  void aplicar([m]);
  return m;
}

/** Corrige o asigna el número conservando la hora; la marca original queda anulada. */
export function ponerNumero(original: Marca, dorsal: number): Marca {
  const m: Marca = { ...nuevo(original.hora), clase: 'marca', puesto: original.puesto, dorsal, reemplaza: original.id };
  void aplicar([{ ...original, anulada: true, subida: false }, m]);
  return m;
}

export const anular = (e: Evento) => aplicar([{ ...e, anulada: true, subida: false }]);

async function cambiarInscrito(n: Inscrito) {
  poner(conNumero(estado.inscritos.map((x) => (x.id === n.id ? n : x))));
  await local.guardarInscrito(n).catch(() => poner({ fallaGuardado: true }));
}

export const cambiarRetiro = (c: Inscrito) => cambiarInscrito({ ...c, retirado: !c.retirado });
export const entregarNumero = (c: Inscrito, dorsal: number | null) => cambiarInscrito({ ...c, dorsal });

export function ponerColaborador(colaborador: string) {
  recordar('colaborador', colaborador);
  poner({ colaborador });
}

export function ponerSinSenal(sinSenal: boolean) {
  poner({ sinSenal });
  if (!sinSenal) void cola.vaciar();
}

const inscrito = (nombre: string, modalidad: ModalidadId, dorsal: number | null): Inscrito =>
  ({ id: crypto.randomUUID(), nombre, modalidad, dorsal, categoria: 'Prueba', retirado: false });

export async function agregarInscrito(nombre: string, modalidad: ModalidadId) {
  const i = inscrito(nombre, modalidad, null);
  poner(conNumero([...estado.inscritos, i]));
  await local.guardarInscrito(i).catch(() => poner({ fallaGuardado: true }));
  return i;
}

/** Borra todo y empieza una prueba: con corredores inventados, o real y solo con Armando. */
export async function reiniciar(real = estado.real) {
  const inscritos = real ? [inscrito('Armando', '10k', 1)] : inscritosDeEnsayo();
  recordar('real', real ? 'si' : 'no');
  poner({ ...conNumero(inscritos), eventos: [], real, sinSenal: false, listo: true });
  await local.reemplazarTodo([], inscritos).catch(() => poner({ fallaGuardado: true }));
}

export function adelantarEnsayo(puesto: string) {
  if (estado.real) return;
  const eventos = adelantar(puesto, estado.corredores, estado.eventos, Date.now());
  if (eventos === estado.eventos) return;
  poner({ eventos });
  void persistir(eventos);
}

export async function iniciar() {
  try {
    const { eventos, inscritos } = await local.leerTodo();
    if (inscritos.length) poner({ ...conNumero(inscritos), eventos, listo: true });
    else await reiniciar();
  } catch {
    await reiniciar();
  }
  // Pide que el celular no borre los tiempos aunque le falte espacio.
  void navigator.storage?.persist?.();
  const intentar = () => void cola.vaciar();
  addEventListener('online', intentar);
  document.addEventListener('visibilitychange', intentar);
  setInterval(intentar, 15_000);
  intentar();
}
