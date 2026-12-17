export interface VentaReporte {
  ventaId: number;
  fechaVenta: string;
  clienteId: number;
  clienteNombre: string;
  proveedorId: number | null;
  proveedorNombre: string | null;
  productoId: number;
  productoNombre: string;
  codigoBarras: string;
  cantidad: number;
  precioUnitario: number;
  subtotal: number | null;
  descuento: number | null;
  iva: number | null;
  total: number | null;
  estado: string | null;
}

export interface VentaReporteFiltros {
  fechaInicio: string;
  fechaFin: string;
  clienteId?: number;
  proveedorId?: number;
}
