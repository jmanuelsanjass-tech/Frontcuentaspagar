export interface ProveedorAlmacen {
  idProveedorAlmacen: number;
  idProveedor: number;
  nombreProveedor: string;
  idAlmacen: number;
  nombreAlmacen: string;
  proveedorPreferente: boolean;
  plazoEntregaDias: number | null;
  observaciones: string | null;
  activo: boolean;
  creadoEn: string;
}

export interface ProveedorAlmacenRequest {
  idProveedor: number;
  idAlmacen: number;
  proveedorPreferente: boolean;
  plazoEntregaDias: number | null;
  observaciones: string | null;
  activo: boolean;
}