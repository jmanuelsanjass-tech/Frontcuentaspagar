import { CurrencyPipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Caja } from './models/caja.model';
import { CorteDiario, CorteDiarioRequest, SemaforoCorte } from './models/corte-diario.model';
import { CajaService } from './services/caja.service';
import { CorteDiarioService } from './services/corte-diario.service';

@Component({
  selector: 'app-corte-diario',
  imports: [CurrencyPipe, ReactiveFormsModule, RouterLink],
  template: `
    <main class="page">
      <header class="page-header">
        <div>
          <p class="eyebrow">Corte de caja</p>
          <h1>Corte diario</h1>
          <p class="description">Registra y consulta los importes del corte por caja y turno.</p>
        </div>
        <a routerLink="/cajas" class="button secondary">Volver a cajas</a>
      </header>

      @if (mensaje()) { <p class="notice" role="status">{{ mensaje() }}</p> }
      @if (error()) { <p class="notice error" role="alert">{{ error() }}</p> }

      <section class="panel" aria-labelledby="filtro-heading">
        <h2 id="filtro-heading">Caja</h2>
        @if (cargandoCajas()) { <p class="status" role="status">Cargando cajas…</p> }
        @else if (cajas().length === 0) { <p class="status">Registra una caja antes de capturar cortes diarios.</p> }
        @else {
          <div class="field caja-filter">
            <label for="cajaSeleccionada">Selecciona una caja</label>
            <select id="cajaSeleccionada" [value]="cajaSeleccionadaId() ?? ''" (change)="seleccionarCaja($event)">
              @for (caja of cajas(); track caja.cajaId) {
                <option [value]="caja.cajaId">{{ caja.nombreCaja }} · Sucursal {{ caja.sucursalId }}</option>
              }
            </select>
          </div>
        }
      </section>

      <section class="panel" aria-labelledby="cortes-heading">
        <div class="section-heading">
          <div>
            <h2 id="cortes-heading">Cortes registrados</h2>
            <p>Un corte por turno; los totales y el semáforo se capturan de acuerdo con la operación.</p>
          </div>
          <button type="button" class="button primary" [disabled]="cajaSeleccionadaId() === null" (click)="nuevoCorte()">Nuevo corte</button>
        </div>

        @if (editor()) {
          <form class="form-card" [formGroup]="corteForm" (ngSubmit)="guardar()" novalidate>
            <h3>{{ corteEditandoId() === null ? 'Registrar corte diario' : 'Editar corte #' + corteEditandoId() }}</h3>
            <div class="form-grid">
              <div class="field">
                <label for="turnoCorte">ID de turno <span aria-hidden="true">*</span></label>
                <input id="turnoCorte" type="number" min="1" step="1" formControlName="turnoId" required />
              </div>
              <div class="field">
                <label for="cajaCorte">Caja <span aria-hidden="true">*</span></label>
                <select id="cajaCorte" formControlName="cajaId" required>
                  @for (caja of cajas(); track caja.cajaId) {
                    <option [ngValue]="caja.cajaId">{{ caja.nombreCaja }} · Sucursal {{ caja.sucursalId }}</option>
                  }
                </select>
              </div>
              <div class="field">
                <label for="fechaCorte">Fecha del corte <span aria-hidden="true">*</span></label>
                <input id="fechaCorte" type="date" formControlName="fechaCorte" required />
              </div>
              <div class="field">
                <label for="fondoInicial">Fondo inicial <span aria-hidden="true">*</span></label>
                <input id="fondoInicial" type="number" min="0" step="0.01" formControlName="fondoInicial" required />
              </div>
              @for (campo of camposTotales; track campo.control) {
                <div class="field">
                  <label [for]="campo.control">{{ campo.label }}</label>
                  <input [id]="campo.control" type="number" min="0" step="0.01" [formControlName]="campo.control" />
                </div>
              }
              <div class="field">
                <label for="efectivoEsperado">Efectivo esperado <span aria-hidden="true">*</span></label>
                <input id="efectivoEsperado" type="number" min="0" step="0.01" formControlName="efectivoEsperado" required />
              </div>
              <div class="field">
                <label for="efectivoContado">Efectivo contado <span aria-hidden="true">*</span></label>
                <input id="efectivoContado" type="number" min="0" step="0.01" formControlName="efectivoContado" required />
              </div>
              <div class="field">
                <label for="diferencia">Diferencia <span aria-hidden="true">*</span></label>
                <input id="diferencia" type="number" step="0.01" formControlName="diferencia" required />
              </div>
              <div class="field">
                <label for="semaforo">Semáforo <span aria-hidden="true">*</span></label>
                <select id="semaforo" formControlName="semaforo" required>
                  @for (estado of semaforos; track estado) { <option [value]="estado">{{ estado }}</option> }
                </select>
              </div>
              <div class="field full-width">
                <label for="observaciones">Observaciones</label>
                <textarea id="observaciones" rows="2" maxlength="200" formControlName="observaciones"></textarea>
              </div>
              <div class="field full-width">
                <label for="hashIntegridad">Hash de integridad <span aria-hidden="true">*</span></label>
                <input id="hashIntegridad" maxlength="64" formControlName="hashIntegridad" required />
              </div>
            </div>
            <div class="form-actions">
              <button type="button" class="button secondary" [disabled]="guardando()" (click)="cancelar()">Cancelar</button>
              <button type="submit" class="button primary" [disabled]="corteForm.invalid || guardando()">
                {{ guardando() ? 'Guardando…' : 'Guardar corte' }}
              </button>
            </div>
          </form>
        }

        @if (cargandoCortes()) { <p class="status" role="status">Cargando cortes…</p> }
        @else if (cajaSeleccionadaId() === null) { <p class="status">Selecciona una caja para consultar los cortes.</p> }
        @else if (cortes().length === 0) { <p class="status">No hay cortes registrados para esta caja.</p> }
        @else {
          <div class="table-scroll" role="region" aria-label="Cortes diarios de la caja" tabindex="0">
            <table>
              <thead>
                <tr>
                  <th scope="col">Acciones</th>
                  <th scope="col">Fecha</th>
                  <th scope="col">Turno</th>
                  <th scope="col">Fondo inicial</th>
                  <th scope="col">Efectivo esperado</th>
                  <th scope="col">Efectivo contado</th>
                  <th scope="col">Diferencia</th>
                  <th scope="col">Semáforo</th>
                </tr>
              </thead>
              <tbody>
                @for (corte of cortes(); track corte.corteDiarioId) {
                  <tr>
                    <td class="actions">
                      <button type="button" (click)="editar(corte)">Editar</button>
                      @if (confirmarEliminarId() === corte.corteDiarioId) {
                        <button type="button" class="danger" [disabled]="guardando()" (click)="eliminar(corte)">Confirmar</button>
                        <button type="button" (click)="confirmarEliminarId.set(null)">Cancelar</button>
                      } @else {
                        <button type="button" class="danger" (click)="confirmarEliminarId.set(corte.corteDiarioId)">Eliminar</button>
                      }
                    </td>
                    <td>{{ corte.fechaCorte }}</td>
                    <td>{{ corte.turnoId }}</td>
                    <td>{{ corte.fondoInicial | currency:'MXN':'symbol':'1.2-2' }}</td>
                    <td>{{ corte.efectivoEsperado | currency:'MXN':'symbol':'1.2-2' }}</td>
                    <td>{{ corte.efectivoContado | currency:'MXN':'symbol':'1.2-2' }}</td>
                    <td>{{ corte.diferencia | currency:'MXN':'symbol':'1.2-2' }}</td>
                    <td><span class="status-pill" [class.warning]="corte.semaforo === 'AMARILLO'" [class.danger-pill]="corte.semaforo === 'ROJO'">{{ corte.semaforo }}</span></td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </section>
    </main>
  `,
  styles: `
    :host { display:block; min-height:100vh; color:#172b4d; background:#f4f7fb; font-family:"Segoe UI",sans-serif; }
    .page { width:min(1320px,calc(100% - 36px)); margin:0 auto; padding:40px 0 64px; }
    .page-header,.section-heading { display:flex; align-items:center; justify-content:space-between; gap:20px; }
    .page-header { margin-bottom:22px; }
    .eyebrow { margin:0 0 6px; color:#1d4ed8; font-size:12px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; }
    h1 { margin:0; font-size:clamp(28px,4vw,36px); }
    h2 { margin:0; font-size:20px; }
    h3 { margin:0 0 16px; font-size:17px; }
    .description,.section-heading p { margin:6px 0 0; color:#52637a; line-height:1.5; }
    .panel { margin-bottom:18px; padding:22px; border:1px solid #dbe4f0; border-radius:12px; background:white; }
    .button { display:inline-flex; min-height:40px; align-items:center; justify-content:center; padding:0 14px; border:1px solid transparent; border-radius:6px; font:inherit; font-weight:650; text-decoration:none; cursor:pointer; }
    .primary { color:white; background:#1d4ed8; }
    .secondary { border-color:#cbd5e1; color:#172b4d; background:white; }
    .button:disabled { cursor:not-allowed; opacity:.6; }
    .caja-filter { max-width:440px; margin-top:16px; }
    .form-card { margin:18px 0; padding:20px; border:1px solid #dbe4f0; border-radius:9px; background:#f8fafc; }
    .form-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:15px; }
    .field { display:grid; gap:7px; align-content:start; }
    label { font-size:14px; font-weight:650; }
    input,select,textarea { box-sizing:border-box; width:100%; min-height:40px; padding:9px 11px; border:1px solid #c5d0df; border-radius:6px; color:#172b4d; background:white; font:inherit; }
    textarea { resize:vertical; }
    .full-width { grid-column:1/-1; }
    .form-actions { display:flex; justify-content:flex-end; flex-wrap:wrap; gap:9px; margin-top:18px; }
    input:focus-visible,select:focus-visible,textarea:focus-visible,button:focus-visible,a:focus-visible { outline:3px solid #1d4ed8; outline-offset:2px; }
    .table-scroll { overflow:auto; max-height:65vh; margin-top:18px; border:1px solid #dbe4f0; border-radius:8px; }
    table { width:100%; border-collapse:collapse; text-align:left; white-space:nowrap; font-size:13px; }
    thead { position:sticky; top:0; color:#123b8a; background:#eaf1ff; }
    th,td { padding:11px 12px; border-bottom:1px solid #dbe4f0; }
    .actions { display:flex; flex-wrap:wrap; gap:9px; }
    .actions button { padding:3px 2px; border:0; color:#1d4ed8; background:transparent; font:inherit; font-weight:600; cursor:pointer; }
    .danger,.error { color:#a12622!important; }
    .status { padding:16px 0; margin:0; color:#52637a; }
    .notice { margin:12px 0; color:#166534; }
    .notice.error { color:#a12622; }
    .status-pill { padding:4px 8px; border-radius:999px; color:#166534; background:#dcfce7; font-weight:700; }
    .status-pill.warning { color:#713f12; background:#fef3c7; }
    .status-pill.danger-pill { color:#991b1b; background:#fee2e2; }
    @media(max-width:760px) { .page { padding-top:28px; } .page-header,.section-heading { align-items:flex-start; flex-direction:column; } .form-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
    @media(max-width:480px) { .form-grid { grid-template-columns:1fr; } .full-width { grid-column:auto; } .panel { padding:16px; } }
  `,
})
export class CorteDiarioComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly cajaService = inject(CajaService);
  private readonly corteService = inject(CorteDiarioService);
  private readonly importeValidators = [
    Validators.required,
    Validators.min(0),
    Validators.max(9999999999.99),
    Validators.pattern(/^\d{1,10}(\.\d{1,2})?$/),
  ];

  readonly cajas = signal<Caja[]>([]);
  readonly cortes = signal<CorteDiario[]>([]);
  readonly semaforos: SemaforoCorte[] = ['VERDE', 'AMARILLO', 'ROJO'];
  readonly cajaSeleccionadaId = signal<number | null>(null);
  readonly cargandoCajas = signal(true);
  readonly cargandoCortes = signal(false);
  readonly guardando = signal(false);
  readonly editor = signal(false);
  readonly corteEditandoId = signal<number | null>(null);
  readonly confirmarEliminarId = signal<number | null>(null);
  readonly mensaje = signal('');
  readonly error = signal('');

  readonly camposTotales = [
    { control: 'totalVentasEfectivo', label: 'Ventas en efectivo' },
    { control: 'totalVentasTarjeta', label: 'Ventas con tarjeta' },
    { control: 'totalVentasTransf', label: 'Ventas por transferencia' },
    { control: 'totalVentasQr', label: 'Ventas por QR' },
    { control: 'totalEntradas', label: 'Entradas' },
    { control: 'totalDevoluciones', label: 'Devoluciones' },
    { control: 'totalGastos', label: 'Gastos' },
    { control: 'totalRetiros', label: 'Retiros' },
  ] as const;

  readonly corteForm = this.formBuilder.nonNullable.group({
    turnoId: [0, [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]],
    cajaId: [0, [Validators.required, Validators.min(1)]],
    fechaCorte: ['', Validators.required],
    fondoInicial: [0, this.importeValidators],
    totalVentasEfectivo: [0, this.importeValidators],
    totalVentasTarjeta: [0, this.importeValidators],
    totalVentasTransf: [0, this.importeValidators],
    totalVentasQr: [0, this.importeValidators],
    totalEntradas: [0, this.importeValidators],
    totalDevoluciones: [0, this.importeValidators],
    totalGastos: [0, this.importeValidators],
    totalRetiros: [0, this.importeValidators],
    efectivoEsperado: [0, this.importeValidators],
    efectivoContado: [0, this.importeValidators],
    diferencia: [0, [Validators.required, Validators.min(-9999999999.99), Validators.max(9999999999.99), Validators.pattern(/^-?\d{1,10}(\.\d{1,2})?$/)]],
    semaforo: ['VERDE' as SemaforoCorte, Validators.required],
    observaciones: ['', Validators.maxLength(200)],
    hashIntegridad: ['', [Validators.required, Validators.maxLength(64)]],
  });

  ngOnInit(): void {
    this.cargarCajas();
  }

  seleccionarCaja(event: Event): void {
    const cajaId = Number((event.target as HTMLSelectElement).value);
    if (cajaId <= 0) return;
    this.cajaSeleccionadaId.set(cajaId);
    this.confirmarEliminarId.set(null);
    this.limpiarMensajes();
    this.cargarCortes(cajaId);
  }

  nuevoCorte(): void {
    const cajaId = this.cajaSeleccionadaId();
    if (cajaId === null) return;
    this.corteEditandoId.set(null);
    this.corteForm.reset(this.corteInicial(cajaId));
    this.editor.set(true);
    this.limpiarMensajes();
  }

  editar(corte: CorteDiario): void {
    this.corteEditandoId.set(corte.corteDiarioId);
    this.corteForm.reset({
      turnoId: corte.turnoId,
      cajaId: corte.cajaId,
      fechaCorte: corte.fechaCorte,
      fondoInicial: corte.fondoInicial,
      totalVentasEfectivo: corte.totalVentasEfectivo,
      totalVentasTarjeta: corte.totalVentasTarjeta,
      totalVentasTransf: corte.totalVentasTransf,
      totalVentasQr: corte.totalVentasQr,
      totalEntradas: corte.totalEntradas,
      totalDevoluciones: corte.totalDevoluciones,
      totalGastos: corte.totalGastos,
      totalRetiros: corte.totalRetiros,
      efectivoEsperado: corte.efectivoEsperado,
      efectivoContado: corte.efectivoContado,
      diferencia: corte.diferencia,
      semaforo: corte.semaforo,
      observaciones: corte.observaciones ?? '',
      hashIntegridad: corte.hashIntegridad,
    });
    this.editor.set(true);
    this.limpiarMensajes();
  }

  cancelar(): void {
    this.editor.set(false);
    this.corteEditandoId.set(null);
    this.corteForm.reset(this.corteInicial(this.cajaSeleccionadaId() ?? 0));
  }

  guardar(): void {
    if (this.corteForm.invalid || this.guardando()) {
      this.corteForm.markAllAsTouched();
      return;
    }

    const value = this.corteForm.getRawValue();
    const request: CorteDiarioRequest = {
      turnoId: Number(value.turnoId),
      cajaId: Number(value.cajaId),
      fechaCorte: value.fechaCorte,
      fondoInicial: Number(value.fondoInicial),
      totalVentasEfectivo: Number(value.totalVentasEfectivo),
      totalVentasTarjeta: Number(value.totalVentasTarjeta),
      totalVentasTransf: Number(value.totalVentasTransf),
      totalVentasQr: Number(value.totalVentasQr),
      totalEntradas: Number(value.totalEntradas),
      totalDevoluciones: Number(value.totalDevoluciones),
      totalGastos: Number(value.totalGastos),
      totalRetiros: Number(value.totalRetiros),
      efectivoEsperado: Number(value.efectivoEsperado),
      efectivoContado: Number(value.efectivoContado),
      diferencia: Number(value.diferencia),
      semaforo: value.semaforo,
      observaciones: value.observaciones.trim() || null,
      hashIntegridad: value.hashIntegridad.trim(),
    };
    const id = this.corteEditandoId();
    this.guardando.set(true);
    const request$ = id === null ? this.corteService.crear(request) : this.corteService.actualizar(id, request);
    request$.subscribe({
      next: () => {
        this.cajaSeleccionadaId.set(request.cajaId);
        this.mensaje.set(id === null ? 'Corte diario creado correctamente.' : 'Corte diario actualizado correctamente.');
        this.cancelar();
        this.cargarCortes(request.cajaId);
        this.guardando.set(false);
      },
      error: () => {
        this.error.set('No se pudo guardar el corte. Verifica turno, caja, fecha, importes y hash de integridad.');
        this.guardando.set(false);
      },
    });
  }

  eliminar(corte: CorteDiario): void {
    this.guardando.set(true);
    this.corteService.eliminar(corte.corteDiarioId).subscribe({
      next: () => {
        this.confirmarEliminarId.set(null);
        this.mensaje.set('Corte diario eliminado.');
        this.cargarCortes(this.cajaSeleccionadaId() ?? corte.cajaId);
        this.guardando.set(false);
      },
      error: () => {
        this.error.set('No se pudo eliminar el corte diario.');
        this.guardando.set(false);
      },
    });
  }

  private cargarCajas(): void {
    this.cargandoCajas.set(true);
    this.cajaService.listar().subscribe({
      next: (items) => {
        this.cajas.set(items);
        const selected = items[0]?.cajaId ?? null;
        this.cajaSeleccionadaId.set(selected);
        this.cargandoCajas.set(false);
        if (selected !== null) this.cargarCortes(selected);
      },
      error: () => {
        this.error.set('No se pudieron cargar las cajas.');
        this.cargandoCajas.set(false);
      },
    });
  }

  private cargarCortes(cajaId: number): void {
    this.cargandoCortes.set(true);
    this.cortes.set([]);
    this.corteService.listarPorCaja(cajaId).subscribe({
      next: (items) => {
        this.cortes.set(items);
        this.cargandoCortes.set(false);
      },
      error: () => {
        this.error.set('No se pudieron cargar los cortes de la caja.');
        this.cargandoCortes.set(false);
      },
    });
  }

  private corteInicial(cajaId: number) {
    return {
      turnoId: 0,
      cajaId,
      fechaCorte: '',
      fondoInicial: 0,
      totalVentasEfectivo: 0,
      totalVentasTarjeta: 0,
      totalVentasTransf: 0,
      totalVentasQr: 0,
      totalEntradas: 0,
      totalDevoluciones: 0,
      totalGastos: 0,
      totalRetiros: 0,
      efectivoEsperado: 0,
      efectivoContado: 0,
      diferencia: 0,
      semaforo: 'VERDE' as SemaforoCorte,
      observaciones: '',
      hashIntegridad: '',
    };
  }

  private limpiarMensajes(): void {
    this.mensaje.set('');
    this.error.set('');
  }
}
