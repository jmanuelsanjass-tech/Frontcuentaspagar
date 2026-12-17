import { VentaReporte } from '../models/venta-reporte.model';

export interface BarraReporte {
  etiqueta: string;
  importe: number;
  x: number;
  y: number;
  ancho: number;
  alto: number;
}

export interface TickGrafica {
  importe: number;
  y: number;
}

export interface GraficaBarras {
  ancho: number;
  periodo: string;
  barras: BarraReporte[];
  marcas: TickGrafica[];
}

export interface SegmentoPastel {
  producto: string;
  importe: number;
  porcentaje: number;
  color: string;
  inicio: number;
  fin: number;
}

const PIE_COLORS = ['#2457d6', '#0f9f8f', '#f59e0b', '#8b5cf6', '#e45757', '#64748b'];

export function crearGraficaBarras(filas: readonly VentaReporte[]): GraficaBarras {
  const importesPorPeriodo = new Map<string, number>();
  const clavesFecha = filas.map((fila) => fila.fechaVenta.slice(0, 10)).sort();
  const primeraFecha = clavesFecha[0];
  const ultimaFecha = clavesFecha[clavesFecha.length - 1];
  const diasEnRango = primeraFecha && ultimaFecha
    ? (Date.parse(`${ultimaFecha}T00:00:00Z`) - Date.parse(`${primeraFecha}T00:00:00Z`))
      / 86_400_000 + 1
    : 0;
  const tipoPeriodo = diasEnRango > 365 ? 'anio' : diasEnRango > 31 ? 'mes' : 'dia';

  for (const fila of filas) {
    const clave = fila.fechaVenta.slice(0, 10);
    const [anio, mes, dia] = clave.split('-');
    const periodo = tipoPeriodo === 'anio'
      ? anio
      : tipoPeriodo === 'mes'
        ? `${anio}-${mes}`
        : clave;
    const centavos = Math.round((fila.total ?? 0) * 100);
    importesPorPeriodo.set(periodo, (importesPorPeriodo.get(periodo) ?? 0) + centavos);
  }

  const entradas = [...importesPorPeriodo.entries()].sort(([a], [b]) => a.localeCompare(b));
  const altoGrafica = 210;
  const arriba = 24;
  const izquierda = 78;
  const derecha = 28;
  const abajo = 56;
  const espacioBarra = 68;
  const ancho = Math.max(680, izquierda + derecha + entradas.length * espacioBarra);
  const anchoDisponible = ancho - izquierda - derecha;
  const espacioPorBarra = entradas.length ? anchoDisponible / entradas.length : espacioBarra;
  const maximoCentavos = Math.max(1, ...entradas.map(([, centavos]) => centavos));
  const marcas = Array.from({ length: 5 }, (_, indice) => {
    const proporcion = indice / 4;
    return {
      importe: (maximoCentavos * proporcion) / 100,
      y: arriba + altoGrafica - altoGrafica * proporcion,
    };
  });
  const barras = entradas.map(([periodo, centavos], indice) => {
    const alto = altoGrafica * centavos / maximoCentavos;
    const partes = periodo.split('-');
    const etiqueta = tipoPeriodo === 'dia'
      ? `${partes[2]}/${partes[1]}`
      : tipoPeriodo === 'mes'
        ? new Intl.DateTimeFormat('es-MX', { month: 'short', year: '2-digit', timeZone: 'UTC' })
          .format(new Date(Date.UTC(Number(partes[0]), Number(partes[1]) - 1, 1)))
        : periodo;

    return {
      etiqueta,
      importe: centavos / 100,
      x: izquierda + indice * espacioPorBarra + (espacioPorBarra - 36) / 2,
      y: arriba + altoGrafica - alto,
      ancho: 36,
      alto,
    };
  });

  const periodo = tipoPeriodo === 'dia'
    ? 'Por día'
    : tipoPeriodo === 'mes'
      ? 'Por mes'
      : 'Por año';

  return { ancho, periodo, barras, marcas };
}

export function crearSegmentosPastel(filas: readonly VentaReporte[]): SegmentoPastel[] {
  const importesPorProducto = new Map<number, { nombre: string; centavos: number }>();
  for (const fila of filas) {
    const centavos = Math.round((fila.total ?? 0) * 100);
    if (centavos <= 0) {
      continue;
    }

    const producto = importesPorProducto.get(fila.productoId);
    importesPorProducto.set(fila.productoId, {
      nombre: producto?.nombre ?? fila.productoNombre,
      centavos: (producto?.centavos ?? 0) + centavos,
    });
  }

  const productos = [...importesPorProducto.entries()]
    .map(([id, producto]) => ({ id, ...producto }))
    .sort((a, b) => b.centavos - a.centavos || a.nombre.localeCompare(b.nombre));
  const principales = productos.slice(0, 5);
  if (productos.length > 5) {
    principales.push({
      id: -1,
      nombre: 'Otros productos',
      centavos: productos.slice(5).reduce((total, producto) => total + producto.centavos, 0),
    });
  }

  const totalCentavos = productos.reduce((total, producto) => total + producto.centavos, 0);
  let inicio = 0;
  return principales.map((producto, indice) => {
    const porcentaje = producto.centavos / totalCentavos * 100;
    const fin = indice === principales.length - 1 ? 360 : inicio + porcentaje * 3.6;
    const segmento: SegmentoPastel = {
      producto: producto.nombre,
      importe: producto.centavos / 100,
      porcentaje,
      color: PIE_COLORS[indice % PIE_COLORS.length],
      inicio,
      fin,
    };
    inicio = fin;
    return segmento;
  });
}
