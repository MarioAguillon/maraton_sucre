import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Evento, Inscrito } from '../tipos';

interface Esquema extends DBSchema {
  eventos: { key: string; value: Evento };
  inscritos: { key: string; value: Inscrito };
}

let db: Promise<IDBPDatabase<Esquema>> | undefined;

const abrir = () =>
  (db ??= openDB<Esquema>('crono-v3', 1, {
    upgrade(d) {
      d.createObjectStore('eventos', { keyPath: 'id' });
      d.createObjectStore('inscritos', { keyPath: 'id' });
    },
  }));

export async function leerTodo() {
  const d = await abrir();
  const [eventos, inscritos] = await Promise.all([d.getAll('eventos'), d.getAll('inscritos')]);
  return { eventos, inscritos };
}

/** Guarda varios registros en una sola operación: o quedan todos, o ninguno. */
export async function guardarEventos(eventos: Evento[]) {
  const tx = (await abrir()).transaction('eventos', 'readwrite', { durability: 'strict' });
  for (const e of eventos) tx.store.put(e);
  await tx.done;
}

export async function guardarInscrito(i: Inscrito) {
  await (await abrir()).put('inscritos', i);
}

export async function reemplazarTodo(eventos: Evento[], inscritos: Inscrito[]) {
  const tx = (await abrir()).transaction(['eventos', 'inscritos'], 'readwrite');
  await Promise.all([tx.objectStore('eventos').clear(), tx.objectStore('inscritos').clear()]);
  for (const e of eventos) tx.objectStore('eventos').put(e);
  for (const c of inscritos) tx.objectStore('inscritos').put(c);
  await tx.done;
}
