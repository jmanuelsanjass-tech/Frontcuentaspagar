export type TipoAlmacen =
  | 'ALMACEN'
  | 'CEDIS'
  | 'SUCURSAL'
  | 'TIENDA'
  | 'TRANSITO'
  | 'DEVOLUCIONES'
  | 'PRODUCCION';

export interface Almacen {
  idAlmacen: number;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  tipo: TipoAlmacen;
  direccion: string | null;
  ciudad: string | null;
  estado: string | null;
  codigoPostal: string | null;
  responsable: string | null;
  telefono: string | null;
  email: string | null;
  permiteVentas: boolean;
  permiteCompras: boolean;
  activo: boolean;
  creadoEn?: string;
  actualizadoEn?: string;
}

export type AlmacenRequest = Omit<Almacen, 'idAlmacen' | 'creadoEn' | 'actualizadoEn'>;

export interface InventarioAlmacen {
  idInventario: number;
  idAlmacen: number;
  idVariante: number;
  stockActual: number;
  stockMinimo: number;
  stockMaximo: number;
  stockReservado: number;
  stockTransito: number;
  ubicacion: string | null;
  creadoEn?: string;
  actualizadoEn?: string;
}

export type InventarioAlmacenRequest = Omit<InventarioAlmacen, 'idInventario' | 'creadoEn' | 'actualizadoEn'>;