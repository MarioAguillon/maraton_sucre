export type ModalidadId = '10k' | '6k';
export type TipoPuesto = 'salida' | 'paso' | 'meta';

export interface Modalidad {
  id: ModalidadId;
  nombre: string;
  distanciaKm: number;
  /** Kilómetro de la vía (medido desde Bolívar) donde arranca. */
  salidaKm: number;
  lugarSalida: string;
}

export interface Puesto {
  id: string;
  nombre: string;
  tipo: TipoPuesto;
  /** Kilómetro de la vía, medido desde Bolívar. */
  km: number;
  /** Solo en las salidas: la carrera que arranca allí. */
  modalidad?: ModalidadId;
}

export interface Corredor {
  dorsal: number;
  nombre: string;
  modalidad: ModalidadId;
  categoria: string;
  retirado: boolean;
}

interface Registro {
  /** Se crea en el celular: reintentar la subida nunca duplica. */
  id: string;
  /** Hora del toque, en milisegundos. */
  hora: number;
  colaborador: string;
  anulada: boolean;
  /** true cuando el servidor ya tiene la última versión. */
  subida: boolean;
}

export interface Largada extends Registro {
  clase: 'largada';
  modalidad: ModalidadId;
}

export interface Marca extends Registro {
  clase: 'marca';
  puesto: string;
  /** null: llegada a la meta que todavía espera número. */
  dorsal: number | null;
  /** Marca que esta corrige. La original queda anulada, nunca borrada. */
  reemplaza?: string;
}

export type Evento = Largada | Marca;
