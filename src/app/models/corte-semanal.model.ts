export interface CorteSemanal {
  corteSemanalId: number;
  sucursalId: number;
  cajaId: number;
  fechaInicio: string;
  fechaFin: string;
  totalVentas: number;
  totalDiferencia: number;
  totalGastos: number;
  efectivoRetirado: number;
  efectivoDepositado: number;
  efectivoTransito: number;
  diasConDiferencia: number;
  hashIntegridad: string;
  fechaRegistro: string;
}

export type CorteSemanalRequest = Omit<CorteSemanal, 'corteSemanalId' | 'fechaRegistro'>;
