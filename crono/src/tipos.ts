export type ModalidadId = '10k' | '6k';
export type TipoPuesto = 'paso' | 'meta';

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
}

/** Persona inscrita en la web. Sin dorsal mientras no reclame su número. */
export interface Inscrito {
  id: string;
  dorsal: number | null;
  nombre: string;
  modalidad: ModalidadId;
  categoria: string;
  retirado: boolean;
}

/** Inscrito que ya tiene número y por eso se espera en la vía. */
export type Corredor = Inscrito & { dorsal: number };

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
