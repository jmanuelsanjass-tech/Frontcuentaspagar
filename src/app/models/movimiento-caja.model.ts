export type TipoMovimientoCaja =
  | 'VENTA_EFECTIVO'
  | 'ENTRADA_EXTRA'
  | 'DEVOLUCION'
  | 'GASTO'
  | 'RETIRO'
  | 'PAGO_PROVEEDOR';

export interface MovimientoCaja {
  movimientoId: number;
  turnoId: number;
  cajaId: number;
  tipoMovimiento: TipoMovimientoCaja;
  monto: number;
  signo: '+' | '-';
  concepto: string | null;
  comprobante: string | null;
  usuarioRegistro: string;
  autorizo: string | null;
  fechaMovimiento: string;
}

export type MovimientoCajaRequest = Omit<MovimientoCaja, 'movimientoId' | 'fechaMovimiento'>;
