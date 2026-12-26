import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { crearCola } from '../src/datos/cola';
import * as local from '../src/datos/local';
import type { Marca } from '../src/tipos';

const m = (id: string): Marca => ({ clase: 'marca', id, puesto: 'h1', dorsal: 1, hora: 1, colaborador: '', anulada: false, subida: false });

describe('sin señal', () => {
  it('la marca queda guardada en el celular', async () => {
    await local.guardarEventos([m('a')]);
    await local.guardarEventos([m('a')]);
    expect((await local.leerTodo()).eventos).toEqual([m('a')]);
  });

  it('lo pendiente sobrevive a los fallos y sube una sola vez al volver la señal', async () => {
    let senal = false;
    const servidor = new Map<string, Marca>();
    let pendientes = [m('a'), m('b')];
    const cola = crearCola({
      transporte: {
        async subir(es) {
          if (!senal) throw new Error();
          es.forEach((e) => servidor.set(e.id, e as Marca));
        },
      },
      pendientes: () => pendientes,
      alSubir: async (es) => void (pendientes = pendientes.filter((p) => !es.includes(p))),
    });
    await cola.vaciar();
    expect(pendientes).toHaveLength(2);
    senal = true;
    await Promise.all([cola.vaciar(), cola.vaciar()]);
    expect(pendientes).toHaveLength(0);
    expect(servidor.size).toBe(2);
  });
});
