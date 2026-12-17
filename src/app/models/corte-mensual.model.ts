export interface CorteMensual {
  corteMensualId: number;
  sucursalId: number;
  anio: number;
  mes: number;
  totalVentas: number;
  totalDiferencia: number;
  totalGastos: number;
  baseFiscal: number;
  facturado: number;
  cobrado: number;
  hashIntegridad: string;
  fechaRegistro: string;
}

export type CorteMensualRequest = Omit<CorteMensual, 'corteMensualId' | 'fechaRegistro'>;
