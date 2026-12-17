export type TipoCorte = 'Z' | 'S' | 'M';

export interface AsientoCorreccion {
  asientoId: number;
  tipoCorte: TipoCorte;
  corteId: number;
  monto: number;
  motivo: string;
  autorizo: string;
  fechaAsiento: string;
}

export type AsientoCorreccionRequest = Omit<AsientoCorreccion, 'asientoId' | 'fechaAsiento'>;
