export interface VentaDetalle {
  detalleId: number;
  nombreProducto?: string | null;
  codigoBarras: string;
  cantidad: number;
  precioUnitario: number;
  importe: number;
}

export type MetodoPagoVenta = 'Pesos' | 'Tarjeta de Credito';

export interface Venta {
  ventaId: number;
  clienteId: number;
  fechaVenta: string;
  subtotal: number;
  descuento: number | null;
  iva: number;
  total: number;
  montoRecibido: number;
  montoSobrante: number;
  tipoMoneda: MetodoPagoVenta;
  bancoCorto: string | null;
  estado: string | null;
  usuarioAuditoria: string | null;
  fechaAuditoria: string | null;
  qrCode: string | null;
  detalles: VentaDetalle[];
}

export interface VentaDetalleRequest {
  idProducto: number;
  codigoBarras: string;
  cantidad: number;
  precioUnitario: number;
  descuento: number;
}

export interface VentaRequest {
  clienteId: number;
  descuento: number;
  iva: number;
  montoRecibido: number;
  montoSobrante: number; // <-- ¡ESTE ERA EL QUE FALTABA!
  tipoMoneda: MetodoPagoVenta;
  bancoCorto: string | null;
  estado: string;
  detalles: VentaDetalleRequest[];
}