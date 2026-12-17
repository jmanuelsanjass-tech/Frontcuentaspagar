const FACTOR_IVA = 1.16;
const FACTOR_SIN_IVA = 0.84;

export function agregarIva(monto: number): number {
  return Number((monto * FACTOR_IVA).toFixed(2));
}

export function retirarIva(monto: number): number {
  return Number((monto * FACTOR_SIN_IVA).toFixed(2));
}
