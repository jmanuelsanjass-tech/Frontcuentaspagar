export interface ProductoVariante {
  idVariante: number;
  idProducto: number;
  sku: string;
  codigoBarras: string | null;
  descripcion: string | null;
  costo: number;
  precio: number;
  peso: number | null;
  volumen: number | null;
  activo: boolean;
  creadoEn?: string;
  actualizadoEn?: string;
}

export type ProductoVarianteRequest = Omit<
  ProductoVariante,
  'idVariante' | 'creadoEn' | 'actualizadoEn'
>;

export interface AtributoProducto {
  idAtributo: number;
  nombre: string;
  descripcion: string | null;
  activo: boolean;
  creadoEn?: string;
}

export type AtributoProductoRequest = Omit<AtributoProducto, 'idAtributo' | 'creadoEn'>;

export interface AtributoValor {
  idValor: number;
  idAtributo: number;
  valor: string;
}

export type AtributoValorRequest = Omit<AtributoValor, 'idValor'>;

export interface ProductoVarianteAtributo {
  idVariante: number;
  idValor: number;
  idAtributo?: number;
  nombreAtributo?: string;
  valor?: string;
}

export type ProductoVarianteAtributoRequest = Pick<
  ProductoVarianteAtributo,
  'idVariante' | 'idValor'
>;