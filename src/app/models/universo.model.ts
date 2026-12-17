export interface Universo {
  id: number;
  numero1: number;
  numero2: number;
  numero3: number;
  numero4: number;
  numero5: number;
  numero6: number;
  indicador: boolean | null;
  fecha: string | null;
  cantidad: number | null;
}

export type UniversoRequest = Omit<Universo, 'id'>;

export interface UniversoActualizarRequest {
  R1: number;
  R2: number;
  R3: number;
  R4: number;
  R5: number;
  R6: number;
  FECHA: string;
  BOLSE: number;
}
