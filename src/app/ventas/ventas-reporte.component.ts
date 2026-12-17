import { CurrencyPipe, DatePipe, DecimalPipe, registerLocaleData } from '@angular/common';
import localeEsMx from '@angular/common/locales/es-MX';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Cliente } from '../models/cliente.model';
import { Proveedor } from '../models/proveedor.model';
import { VentaReporte } from '../models/venta-reporte.model';
import { ClienteService } from '../services/cliente.service';
import { ProveedorService } from '../services/proveedor.service';
import { VentaReporteService } from '../services/venta-reporte.service';
import { crearGraficaBarras, crearSegmentosPastel } from './ventas-reporte-graficas';

registerLocaleData(localeEsMx);

@Component({
  selector: 'app-ventas-reporte',
  imports: [CurrencyPipe, DatePipe, DecimalPipe, ReactiveFormsModule, RouterLink],
  template: `
    <main class="page">
      <header class="page-header">
        <div>
          <p class="eyebrow">Comercial</p>
          <h1>Reporte de ventas</h1>
          <p class="description">Consulta ventas por periodo, cliente y proveedor de los productos vendidos.</p>
        </div>
        <nav class="sales-submenu" aria-label="Opciones de ventas">
          <a routerLink="/ventas">Registro y consulta</a>
          <a routerLink="/ventas/reportes" aria-current="page">Reportes</a>
        </nav>
      </header>

      <section class="panel" aria-labelledby="filters-heading">
        <h2 id="filters-heading">Filtros</h2>
        <form [formGroup]="form" (ngSubmit)="consultar()" class="filters">
          <div class="field">
            <label for="fechaInicio">Fecha inicial</label>
            <input id="fechaInicio" type="date" formControlName="fechaInicio" required />
          </div>
          <div class="field">
            <label for="fechaFin">Fecha final</label>
            <input id="fechaFin" type="date" formControlName="fechaFin" required />
          </div>
          <div class="field">
            <label for="clienteId">Cliente</label>
            <select id="clienteId" formControlName="clienteId">
              <option value="">Todos los clientes</option>
              @for (cliente of clientes(); track cliente.idCliente) {
                <option [value]="cliente.idCliente">{{ cliente.nombre }}</option>
              }
            </select>
          </div>
          <div class="field">
            <label for="proveedorId">Proveedor del producto</label>
            <select id="proveedorId" formControlName="proveedorId">
              <option value="">Todos los proveedores</option>
              @for (proveedor of proveedores(); track proveedor.idProveedor) {
                <option [value]="proveedor.idProveedor">{{ proveedor.nombre }}</option>
              }
            </select>
          </div>
          <button type="submit" class="button" [disabled]="cargando()">
            {{ cargando() ? 'Consultando…' : 'Consultar reporte' }}
          </button>
        </form>

        @if (error()) {
          <p class="error" role="alert">{{ error() }}</p>
        }
      </section>

      <section class="panel results" aria-labelledby="results-heading">
        <div class="results-heading">
          <div>
            <h2 id="results-heading">Resultados</h2>
            <p>{{ reporte().length }} renglones de venta</p>
          </div>
          <div class="results-actions">
            <div class="view-toggle" role="group" aria-label="Vista del reporte">
              <button type="button" [class.selected]="vista() === 'tabla'" [attr.aria-pressed]="vista() === 'tabla'" (click)="vista.set('tabla')">Tabla</button>
              <button type="button" [class.selected]="vista() === 'graficas'" [attr.aria-pressed]="vista() === 'graficas'" (click)="vista.set('graficas')">Gráficas</button>
            </div>
            <p class="total">Total de renglones: {{ totalReporte() | currency:'MXN':'symbol-narrow':'1.2-2':'es-MX' }}</p>
          </div>
        </div>

        @if (vista() === 'tabla') {
          <div class="table-wrap">
            <table>
              <caption>Detalle de ventas filtrado por periodo, cliente y proveedor</caption>
              <thead>
                <tr>
                  <th scope="col">Venta</th>
                  <th scope="col">Fecha</th>
                  <th scope="col">Cliente</th>
                  <th scope="col">Proveedor</th>
                  <th scope="col">Producto</th>
                  <th scope="col">Cantidad</th>
                  <th scope="col">Precio unitario</th>
                  <th scope="col">Subtotal</th>
                  <th scope="col">Descuento</th>
                  <th scope="col">IVA</th>
                  <th scope="col">Total</th>
                  <th scope="col">Estado</th>
                </tr>
              </thead>
              <tbody>
                @for (fila of reporte(); track fila.ventaId + '-' + fila.productoId + '-' + $index) {
                  <tr>
                    <td>{{ fila.ventaId }}</td>
                    <td>{{ fila.fechaVenta | date:'dd/MM/yyyy HH:mm' }}</td>
                    <td>{{ fila.clienteNombre }}</td>
                    <td>{{ fila.proveedorNombre || 'Sin proveedor' }}</td>
                    <td>{{ fila.productoNombre }}</td>
                    <td class="numeric">{{ fila.cantidad }}</td>
                    <td class="numeric">{{ fila.precioUnitario | currency:'MXN':'symbol-narrow':'1.2-2':'es-MX' }}</td>
                    <td class="numeric">{{ (fila.subtotal ?? 0) | currency:'MXN':'symbol-narrow':'1.2-2':'es-MX' }}</td>
                    <td class="numeric">{{ (fila.descuento ?? 0) | currency:'MXN':'symbol-narrow':'1.2-2':'es-MX' }}</td>
                    <td class="numeric">{{ (fila.iva ?? 0) | currency:'MXN':'symbol-narrow':'1.2-2':'es-MX' }}</td>
                    <td class="numeric">{{ (fila.total ?? 0) | currency:'MXN':'symbol-narrow':'1.2-2':'es-MX' }}</td>
                    <td>{{ fila.estado || 'Sin estado' }}</td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="12" class="empty">
                      {{ cargando() ? 'Consultando ventas…' : 'No hay ventas para los filtros seleccionados.' }}
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        } @else {
          <div class="charts-grid">
            <section class="chart-card" aria-labelledby="bars-heading">
              <div class="chart-heading">
                <div>
                  <h3 id="bars-heading">Ventas por periodo</h3>
                  <p>{{ graficaBarras().periodo }} · importe vendido</p>
                </div>
                <span class="chart-icon bars-icon" aria-hidden="true">▥</span>
              </div>
              @if (graficaBarras().barras.length) {
                <div class="chart-scroll" tabindex="0" aria-label="Gráfica de barras desplazable horizontalmente">
                  <svg
                    class="bar-chart"
                    [attr.viewBox]="'0 0 ' + graficaBarras().ancho + ' 320'"
                    [attr.width]="graficaBarras().ancho"
                    height="320"
                    role="img"
                    aria-labelledby="bars-chart-title bars-chart-description"
                  >
                    <title id="bars-chart-title">Ventas por periodo</title>
                    <desc id="bars-chart-description">Importes de las ventas agrupados {{ graficaBarras().periodo.toLowerCase() }}.</desc>
                    @for (marca of graficaBarras().marcas; track marca.y) {
                      <line x1="78" [attr.x2]="graficaBarras().ancho - 20" [attr.y1]="marca.y" [attr.y2]="marca.y" class="grid-line" />
                      <text x="68" [attr.y]="marca.y + 4" text-anchor="end" class="axis-label">
                        {{ marca.importe | currency:'MXN':'symbol-narrow':'1.0-0':'es-MX' }}
                      </text>
                    }
                    <line x1="78" [attr.x2]="graficaBarras().ancho - 20" y1="234" y2="234" class="axis-line" />
                    @for (barra of graficaBarras().barras; track barra.etiqueta) {
                      <rect [attr.x]="barra.x" [attr.y]="barra.y" [attr.width]="barra.ancho" [attr.height]="barra.alto" rx="6" class="bar">
                        <title>{{ barra.etiqueta }}: {{ barra.importe | currency:'MXN':'symbol-narrow':'1.2-2':'es-MX' }}</title>
                      </rect>
                      <text [attr.x]="barra.x + barra.ancho / 2" y="260" text-anchor="middle" class="bar-label">{{ barra.etiqueta }}</text>
                    }
                  </svg>
                </div>
              } @else {
                <p class="chart-empty" role="status">No hay importes para graficar con estos filtros.</p>
              }
            </section>

            <section class="chart-card" aria-labelledby="pie-heading">
              <div class="chart-heading">
                <div>
                  <h3 id="pie-heading">Distribución por producto</h3>
                  <p>Participación del importe por producto</p>
                </div>
                <span class="chart-icon pie-icon" aria-hidden="true">◉</span>
              </div>
              @if (segmentosPastel().length) {
                <div class="pie-layout">
                  <div
                    class="pie-chart"
                    [style.background]="gradientePastel()"
                    role="img"
                    [attr.aria-label]="resumenPastel()"
                  ></div>
                  <ul class="pie-legend" aria-label="Leyenda de ventas por producto">
                    @for (segmento of segmentosPastel(); track segmento.producto) {
                      <li>
                        <span class="legend-swatch" [style.backgroundColor]="segmento.color" aria-hidden="true"></span>
                        <span class="legend-name">{{ segmento.producto }}</span>
                        <strong>{{ segmento.porcentaje | number:'1.0-1' }}%</strong>
                        <span class="legend-amount">{{ segmento.importe | currency:'MXN':'symbol-narrow':'1.2-2':'es-MX' }}</span>
                      </li>
                    }
                  </ul>
                </div>
              } @else {
                <p class="chart-empty" role="status">No hay importes positivos para mostrar la distribución.</p>
              }
            </section>
          </div>
        }
      </section>
    </main>
  `,
  styles: `
    :host { display: block; min-height: 100vh; color: #172b4d; background: #f4f7fb; font-family: "Segoe UI", sans-serif; }
    .page { width: min(1240px, calc(100% - 40px)); margin: 0 auto; padding: 38px 0 64px; }
    .page-header, .results-heading { display: flex; align-items: center; justify-content: space-between; gap: 20px; }
    .page-header { margin-bottom: 24px; }
    .eyebrow { margin: 0 0 6px; color: #1d4ed8; font-size: 12px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; }
    h1 { margin: 0; font-size: clamp(28px, 4vw, 36px); }
    h2 { margin: 0 0 16px; font-size: 20px; }
    .description, .results-heading p { color: #52637a; }
    .sales-submenu { display: flex; flex-wrap: wrap; gap: 14px; }
    .sales-submenu a { color: #1d4ed8; font-weight: 700; text-underline-offset: 3px; }
    .panel { margin-bottom: 20px; padding: 22px; border: 1px solid #dbe4f0; border-radius: 14px; background: #fff; box-shadow: 0 5px 18px rgb(30 64 175 / 4%); }
    .filters { display: grid; grid-template-columns: repeat(4, minmax(140px, 1fr)) auto; align-items: end; gap: 14px; }
    .field { display: grid; gap: 6px; }
    label { font-size: 13px; font-weight: 700; }
    input, select { min-width: 0; min-height: 42px; padding: 9px 10px; border: 1px solid #b8c5d6; border-radius: 8px; background: #fff; color: #172b4d; font: inherit; }
    input:focus-visible, select:focus-visible, button:focus-visible, a:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
    .button { min-height: 42px; padding: 9px 16px; border: 0; border-radius: 8px; color: #fff; background: #1d4ed8; font: inherit; font-weight: 700; cursor: pointer; }
    .button:disabled { cursor: wait; opacity: .7; }
    .error { margin: 16px 0 0; color: #b42318; }
    .results-heading { align-items: start; margin-bottom: 16px; }
    .results-heading h2, .results-heading p { margin: 0; }
    .results-heading p { margin-top: 5px; }
    .results-heading .total { color: #172b4d; font-weight: 700; }
    .results-actions { display: grid; justify-items: end; gap: 12px; }
    .view-toggle { display: inline-flex; gap: 4px; padding: 4px; border: 1px solid #dbe4f0; border-radius: 10px; background: #f4f7fb; }
    .view-toggle button { min-height: 36px; padding: 7px 14px; border: 0; border-radius: 7px; color: #52637a; background: transparent; font: inherit; font-size: 14px; font-weight: 700; cursor: pointer; }
    .view-toggle button.selected { color: #1d4ed8; background: #fff; box-shadow: 0 1px 4px rgb(23 43 77 / 12%); }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; white-space: nowrap; }
    caption { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; }
    th, td { padding: 11px 12px; border-bottom: 1px solid #e6edf5; text-align: left; }
    th { color: #52637a; background: #f8fafc; font-size: 12px; }
    .numeric { text-align: right; font-variant-numeric: tabular-nums; }
    .empty { padding: 24px; color: #52637a; text-align: center; }
    .charts-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; }
    .chart-card { min-width: 0; padding: 20px; border: 1px solid #e3eaf3; border-radius: 12px; background: linear-gradient(160deg, #fff, #fbfdff); }
    .chart-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 18px; }
    .chart-heading h3 { margin: 0; color: #172b4d; font-size: 17px; }
    .chart-heading p { margin: 5px 0 0; color: #64748b; font-size: 13px; }
    .chart-icon { display: grid; width: 38px; height: 38px; flex: 0 0 auto; place-items: center; border-radius: 10px; color: #1d4ed8; background: #eaf1ff; font-size: 20px; }
    .pie-icon { color: #0f766e; background: #e6f7f4; }
    .chart-scroll { overflow-x: auto; border-radius: 8px; }
    .chart-scroll:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 3px; }
    .bar-chart { display: block; max-width: none; }
    .grid-line { stroke: #e7edf5; stroke-dasharray: 4 5; stroke-width: 1; }
    .axis-line { stroke: #cbd5e1; stroke-width: 1.2; }
    .axis-label, .bar-label { fill: #64748b; font-family: inherit; font-size: 11px; }
    .bar { fill: #3568df; transition: fill 140ms ease; }
    .bar:hover { fill: #1745b5; }
    .chart-empty { display: grid; min-height: 240px; place-items: center; margin: 0; color: #64748b; text-align: center; }
    .pie-layout { display: grid; grid-template-columns: minmax(150px, 210px) minmax(0, 1fr); align-items: center; gap: 22px; min-height: 240px; }
    .pie-chart { width: min(210px, 100%); aspect-ratio: 1; justify-self: center; border: 6px solid #fff; border-radius: 50%; box-shadow: 0 6px 20px rgb(23 43 77 / 14%); }
    .pie-legend { display: grid; gap: 12px; margin: 0; padding: 0; list-style: none; }
    .pie-legend li { display: grid; grid-template-columns: 10px minmax(0, 1fr) auto; align-items: center; gap: 7px 9px; font-size: 13px; }
    .legend-swatch { width: 10px; height: 10px; border-radius: 3px; }
    .legend-name { overflow: hidden; color: #334155; text-overflow: ellipsis; white-space: nowrap; }
    .pie-legend strong { color: #172b4d; font-variant-numeric: tabular-nums; }
    .legend-amount { grid-column: 2 / 4; color: #64748b; font-size: 12px; font-variant-numeric: tabular-nums; }
    @media (max-width: 900px) { .filters { grid-template-columns: repeat(2, minmax(0, 1fr)); } .charts-grid { grid-template-columns: 1fr; } }
    @media (max-width: 560px) { .page { width: min(100% - 24px, 1240px); padding-top: 24px; } .page-header, .results-heading { align-items: flex-start; flex-direction: column; } .results-actions { justify-items: start; } .filters { grid-template-columns: 1fr; } .panel { padding: 16px; } .chart-card { padding: 15px; } .pie-layout { grid-template-columns: 1fr; } .pie-chart { width: min(210px, 70vw); } }
  `,
})
export class VentasReporteComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly clienteService = inject(ClienteService);
  private readonly proveedorService = inject(ProveedorService);
  private readonly reporteService = inject(VentaReporteService);

  private readonly hoy = formatDate(new Date());
  protected readonly form = this.formBuilder.nonNullable.group({
    fechaInicio: [this.hoy.slice(0, 8) + '01', Validators.required],
    fechaFin: [this.hoy, Validators.required],
    clienteId: [''],
    proveedorId: [''],
  });
  protected readonly clientes = signal<Cliente[]>([]);
  protected readonly proveedores = signal<Proveedor[]>([]);
  protected readonly reporte = signal<VentaReporte[]>([]);
  protected readonly cargando = signal(false);
  protected readonly error = signal('');
  protected readonly vista = signal<'tabla' | 'graficas'>('tabla');
  protected readonly totalReporte = computed(() =>
    this.reporte().reduce(
      (total, fila) => total + Math.round((fila.total ?? 0) * 100),
      0,
    ) / 100,
  );
  protected readonly graficaBarras = computed(() => crearGraficaBarras(this.reporte()));
  protected readonly segmentosPastel = computed(() => crearSegmentosPastel(this.reporte()));
  protected readonly gradientePastel = computed(() => {
    const segmentos = this.segmentosPastel();
    return segmentos.length
      ? `conic-gradient(${segmentos.map((segmento) =>
        `${segmento.color} ${segmento.inicio}deg ${segmento.fin}deg`).join(', ')})`
      : 'conic-gradient(#e9eef5 0deg 360deg)';
  });
  protected readonly resumenPastel = computed(() =>
    `Distribución de ventas por producto: ${this.segmentosPastel()
      .map((segmento) => `${segmento.producto}, ${segmento.porcentaje.toFixed(1)} por ciento`)
      .join('; ')}`,
  );

  ngOnInit(): void {
    forkJoin({
      clientes: this.clienteService.listar(),
      proveedores: this.proveedorService.listar(),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: ({ clientes, proveedores }) => {
          this.clientes.set(clientes);
          this.proveedores.set(proveedores);
        },
        error: (error: HttpErrorResponse) => {
          this.error.set(
            error.status
              ? 'No se pudieron cargar los filtros. Verifica tu conexión y vuelve a intentar.'
              : 'No se pudo establecer conexión para cargar los filtros.',
          );
        },
      });

    this.consultar();
  }

  protected consultar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const filtros = this.form.getRawValue();
    if (filtros.fechaInicio > filtros.fechaFin) {
      this.reporte.set([]);
      this.error.set('La fecha inicial no puede ser posterior a la fecha final.');
      return;
    }

    this.error.set('');
    this.reporte.set([]);
    this.cargando.set(true);
    this.reporteService.consultar({
      fechaInicio: filtros.fechaInicio,
      fechaFin: filtros.fechaFin,
      ...(filtros.clienteId ? { clienteId: Number(filtros.clienteId) } : {}),
      ...(filtros.proveedorId ? { proveedorId: Number(filtros.proveedorId) } : {}),
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (reporte) => {
          this.reporte.set(reporte);
          this.cargando.set(false);
        },
        error: (error: HttpErrorResponse) => {
          this.cargando.set(false);
          this.error.set(
            error.status
              ? 'No se pudo generar el reporte. Verifica los filtros e inténtalo de nuevo.'
              : 'No se pudo establecer conexión para generar el reporte.',
          );
        },
      });
  }
}

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
