export type SemaforoCorte = 'VERDE' | 'AMARILLO' | 'ROJO';

export interface CorteDiario {
  corteDiarioId: number;
  turnoId: number;
  cajaId: number;
  fechaCorte: string;
  fondoInicial: number;
  totalVentasEfectivo: number;
  totalVentasTarjeta: number;
  totalVentasTransf: number;
  totalVentasQr: number;
  totalEntradas: number;
  totalDevoluciones: number;
  totalGastos: number;
  totalRetiros: number;
  efectivoEsperado: number;
  efectivoContado: number;
  diferencia: number;
  semaforo: SemaforoCorte;
  observaciones: string | null;
  hashIntegridad: string;
  fechaRegistro: string;
}

export type CorteDiarioRequest = Omit<CorteDiario, 'corteDiarioId' | 'fechaRegistro'>;
