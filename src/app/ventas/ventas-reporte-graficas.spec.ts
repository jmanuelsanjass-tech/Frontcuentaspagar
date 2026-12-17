import { describe, expect, it } from 'vitest';
import { VentaReporte } from '../models/venta-reporte.model';
import { crearGraficaBarras, crearSegmentosPastel } from './ventas-reporte-graficas';

function filaReporte(
  ventaId: number,
  productoId: number,
  productoNombre: string,
  fechaVenta: string,
  total: number,
): VentaReporte {
  return {
    ventaId,
    fechaVenta,
    clienteId: 1,
    clienteNombre: 'Cliente',
    proveedorId: 1,
    proveedorNombre: 'Proveedor',
    productoId,
    productoNombre,
    codigoBarras: String(productoId),
    cantidad: 1,
    precioUnitario: total,
    subtotal: total,
    descuento: 0,
    iva: 0,
    total,
    estado: 'completada',
  };
}

describe('ventas report chart data', () => {
  it('groups line totals by day for short date ranges', () => {
    const chart = crearGraficaBarras([
      filaReporte(1, 10, 'Producto A', '2026-12-14T10:00:00', 10.25),
      filaReporte(2, 10, 'Producto A', '2026-12-14T12:00:00', 4.25),
      filaReporte(3, 11, 'Producto B', '2026-12-15T10:00:00', 8),
    ]);

    expect(chart.periodo).toBe('Por día');
    expect(chart.barras.map((barra) => barra.importe)).toEqual([14.5, 8]);
  });

  it('groups a product across sales and combines products beyond the top five', () => {
    const filas = [
      filaReporte(1, 10, 'Producto A', '2026-12-14T10:00:00', 50),
      ...[11, 12, 13, 14, 15, 16].map((id) =>
        filaReporte(id, id, `Producto ${id}`, '2026-12-14T11:00:00', 10)),
    ];

    const segmentos = crearSegmentosPastel(filas);

    expect(segmentos).toHaveLength(6);
    expect(segmentos[0].producto).toBe('Producto A');
    expect(segmentos.at(-1)?.producto).toBe('Otros productos');
    expect(segmentos.at(-1)?.importe).toBe(20);
    expect(segmentos.at(-1)?.fin).toBe(360);
  });
});
