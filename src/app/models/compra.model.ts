export type MetodoPagoCompra = 'CONTADO' | 'CREDITO' | 'TRANSFERENCIA' | 'TARJETA';
export type EstatusCompra = 'PENDIENTE' | 'RECIBIDA' | 'CANCELADA' | 'PAGADA';

export interface Compra {
  idCompra: number;
  folioCompra: string;
  idProveedor: number;
  fechaCompra: string;
  subtotal: number;
  iva: number;
  total: number;
  metodoPago: MetodoPagoCompra;
  estatus: EstatusCompra;
  observaciones: string | null;
  fechaAuditoria?: string | null;
  usuarioAuditoria?: string | null;
}

export type CompraRequest = Omit<
  Compra,
  'idCompra' | 'subtotal' | 'total' | 'fechaAuditoria' | 'usuarioAuditoria'
>;

export interface DetalleCompra {
  idDetalleCompra: number;
  idCompra: number;
  idProducto: number;
  cantidad: number;
  costoUnitario: number;
  subtotal: number;
  fechaAuditoria?: string | null;
}

export type DetalleCompraRequest = Omit<DetalleCompra, 'idDetalleCompra' | 'subtotal' | 'fechaAuditoria'>;