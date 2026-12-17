import { describe, expect, it } from 'vitest';
import { agregarIva, retirarIva } from './iva';

describe('conversión de IVA', () => {
  it('agrega 16% al monto neto y redondea a centavos', () => {
    expect(agregarIva(100)).toBe(116);
    expect(agregarIva(89.5)).toBe(103.82);
  });

  it('descuenta 16% del monto y redondea a centavos', () => {
    expect(retirarIva(11.5)).toBe(9.66);
    expect(retirarIva(58)).toBe(48.72);
  });
});
