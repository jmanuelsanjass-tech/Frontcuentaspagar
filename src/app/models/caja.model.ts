export interface Caja {
  cajaId: number;
  sucursalId: number;
  nombreCaja: string;
  fondoFijo: number;
  limiteEfectivo: number;
  activa: boolean;
  creadoEn: string;
}

export type CajaRequest = Omit<Caja, 'cajaId' | 'creadoEn'>;
