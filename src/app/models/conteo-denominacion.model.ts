export type TipoDenominacion = 'BILLETE' | 'MONEDA';

export interface ConteoDenominacion {
  conteoId: number;
  turnoId: number;
  denominacion: number;
  tipo: TipoDenominacion;
  piezas: number;
  subtotal: number;
}

export type ConteoDenominacionRequest = Omit<ConteoDenominacion, 'conteoId' | 'subtotal'>;
