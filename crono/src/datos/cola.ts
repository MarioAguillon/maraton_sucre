import type { Evento } from '../tipos';

export interface Transporte {
  /** Debe ser idempotente: subir dos veces el mismo id deja un solo registro. */
  subir(eventos: Evento[]): Promise<void>;
}

/**
 * Sube lo pendiente sin que nadie toque nada. Si falla, lo pendiente se queda
 * en el celular y se reintenta: al volver la señal, al reabrir la app y cada 15 s.
 */
export function crearCola(o: {
  transporte: Transporte;
  pendientes: () => Evento[];
  alSubir: (subidos: Evento[]) => Promise<void>;
}) {
  let ocupada = false;
  let otraVez = false;

  async function vaciar(): Promise<void> {
    if (ocupada) {
      otraVez = true;
      return;
    }
    const lote = o.pendientes();
    if (!lote.length) return;
    ocupada = true;
    let bien = false;
    try {
      await o.transporte.subir(lote);
      await o.alSubir(lote);
      bien = true;
    } catch {
      // Sin señal: queda pendiente para el próximo intento.
    } finally {
      ocupada = false;
    }
    if (bien && otraVez) {
      otraVez = false;
      return vaciar();
    }
    otraVez = false;
  }

  return { vaciar };
}
