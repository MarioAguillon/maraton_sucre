import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Corredor, Evento } from '../tipos';

interface Esquema extends DBSchema {
  eventos: { key: string; value: Evento };
  corredores: { key: number; value: Corredor };
}

let db: Promise<IDBPDatabase<Esquema>> | undefined;

const abrir = () =>
  (db ??= openDB<Esquema>('crono-v2', 1, {
    upgrade(d) {
      d.createObjectStore('eventos', { keyPath: 'id' });
      d.createObjectStore('corredores', { keyPath: 'dorsal' });
    },
  }));

export async function leerTodo() {
  const d = await abrir();
  const [eventos, corredores] = await Promise.all([d.getAll('eventos'), d.getAll('corredores')]);
  return { eventos, corredores };
}

/** Guarda varios registros en una sola operación: o quedan todos, o ninguno. */
export async function guardarEventos(eventos: Evento[]) {
  const tx = (await abrir()).transaction('eventos', 'readwrite', { durability: 'strict' });
  for (const e of eventos) tx.store.put(e);
  await tx.done;
}

export async function guardarCorredor(c: Corredor) {
  await (await abrir()).put('corredores', c);
}

export async function reemplazarTodo(eventos: Evento[], corredores: Corredor[]) {
  const tx = (await abrir()).transaction(['eventos', 'corredores'], 'readwrite');
  await Promise.all([tx.objectStore('eventos').clear(), tx.objectStore('corredores').clear()]);
  for (const e of eventos) tx.objectStore('eventos').put(e);
  for (const c of corredores) tx.objectStore('corredores').put(c);
  await tx.done;
}
