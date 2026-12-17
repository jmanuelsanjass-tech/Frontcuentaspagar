import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CorteMensual, CorteMensualRequest } from './models/corte-mensual.model';
import { CorteMensualService } from './services/corte-mensual.service';

@Component({
  selector: 'app-corte-mensual',
  imports: [CurrencyPipe, ReactiveFormsModule, RouterLink],
  template: `
    <main class="page">
      <header class="page-header">
        <div>
          <p class="eyebrow">Corte de caja</p>
          <h1>Corte mensual</h1>
          <p class="description">Administra los acumulados mensuales por sucursal.</p>
        </div>
        <a routerLink="/cajas" class="button secondary">Volver a cajas</a>
      </header>

      @if (mensaje()) { <p class="notice" role="status">{{ mensaje() }}</p> }
      @if (error()) { <p class="notice error" role="alert">{{ error() }}</p> }

      <section class="panel" aria-labelledby="filtro-heading">
        <h2 id="filtro-heading">Sucursal</h2>
        <form class="filter-form" [formGroup]="filtroForm" (ngSubmit)="consultarSucursal()" novalidate>
          <div class="field">
            <label for="filtroSucursalId">ID de sucursal <span aria-hidden="true">*</span></label>
            <input id="filtroSucursalId" type="number" min="1" step="1" formControlName="sucursalId" required />
          </div>
          <button type="submit" class="button primary" [disabled]="cargando()">Consultar</button>
        </form>
      </section>

      <section class="panel" aria-labelledby="cortes-heading">
        <div class="section-heading">
          <div>
            <h2 id="cortes-heading">Cortes mensuales</h2>
            <p>{{ sucursalConsultadaId() === null ? 'Consulta una sucursal para administrar sus cortes.' : 'Sucursal #' + sucursalConsultadaId() }}</p>
          </div>
          <button type="button" class="button primary" [disabled]="sucursalConsultadaId() === null" (click)="nuevoCorte()">Nuevo corte</button>
        </div>

        @if (editor()) {
          <form class="form-card" [formGroup]="corteForm" (ngSubmit)="guardar()" novalidate>
            <h3>{{ corteEditandoId() === null ? 'Registrar corte mensual' : 'Editar corte #' + corteEditandoId() }}</h3>
            <div class="form-grid">
              <div class="field">
                <label for="sucursalId">ID de sucursal <span aria-hidden="true">*</span></label>
                <input id="sucursalId" type="number" min="1" step="1" formControlName="sucursalId" required />
              </div>
              <div class="field">
                <label for="anio">Año <span aria-hidden="true">*</span></label>
                <input id="anio" type="number" min="2000" step="1" formControlName="anio" required />
              </div>
              <div class="field">
                <label for="mes">Mes <span aria-hidden="true">*</span></label>
                <input id="mes" type="number" min="1" max="12" step="1" formControlName="mes" required />
              </div>
              @for (campo of camposImporte; track campo.control) {
                <div class="field">
                  <label [for]="campo.control">{{ campo.label }}</label>
                  <input [id]="campo.control" type="number" min="0" step="0.01" [formControlName]="campo.control" />
                </div>
              }
              <div class="field">
                <label for="totalDiferencia">Diferencia total</label>
                <input id="totalDiferencia" type="number" step="0.01" formControlName="totalDiferencia" />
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

        @if (cargando()) { <p class="status" role="status">Cargando cortes mensuales…</p> }
        @else if (sucursalConsultadaId() === null) { <p class="status">Consulta una sucursal para ver los cortes.</p> }
        @else if (cortes().length === 0) { <p class="status">No hay cortes mensuales registrados para esta sucursal.</p> }
        @else {
          <div class="table-scroll" role="region" aria-label="Cortes mensuales de la sucursal" tabindex="0">
            <table>
              <thead>
                <tr>
                  <th scope="col">Acciones</th>
                  <th scope="col">Periodo</th>
                  <th scope="col">Ventas</th>
                  <th scope="col">Diferencia</th>
                  <th scope="col">Gastos</th>
                  <th scope="col">Base fiscal</th>
                  <th scope="col">Facturado</th>
                  <th scope="col">Cobrado</th>
                </tr>
              </thead>
              <tbody>
                @for (corte of cortes(); track corte.corteMensualId) {
                  <tr>
                    <td class="actions">
                      <button type="button" (click)="editar(corte)">Editar</button>
                      @if (confirmarEliminarId() === corte.corteMensualId) {
                        <button type="button" class="danger" [disabled]="guardando()" (click)="eliminar(corte)">Confirmar</button>
                        <button type="button" (click)="confirmarEliminarId.set(null)">Cancelar</button>
                      } @else {
                        <button type="button" class="danger" (click)="confirmarEliminarId.set(corte.corteMensualId)">Eliminar</button>
                      }
                    </td>
                    <td>{{ corte.mes }}/{{ corte.anio }}</td>
                    <td>{{ corte.totalVentas | currency:'MXN':'symbol':'1.2-2' }}</td>
                    <td>{{ corte.totalDiferencia | currency:'MXN':'symbol':'1.2-2' }}</td>
                    <td>{{ corte.totalGastos | currency:'MXN':'symbol':'1.2-2' }}</td>
                    <td>{{ corte.baseFiscal | currency:'MXN':'symbol':'1.2-2' }}</td>
                    <td>{{ corte.facturado | currency:'MXN':'symbol':'1.2-2' }}</td>
                    <td>{{ corte.cobrado | currency:'MXN':'symbol':'1.2-2' }}</td>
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
    .page { width:min(1200px,calc(100% - 36px)); margin:0 auto; padding:40px 0 64px; }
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
    .filter-form { display:flex; align-items:flex-end; flex-wrap:wrap; gap:12px; margin-top:16px; }
    .filter-form .field { width:min(280px,100%); }
    .form-card { margin:18px 0; padding:20px; border:1px solid #dbe4f0; border-radius:9px; background:#f8fafc; }
    .form-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:15px; }
    .field { display:grid; gap:7px; align-content:start; }
    label { font-size:14px; font-weight:650; }
    input { box-sizing:border-box; width:100%; min-height:40px; padding:9px 11px; border:1px solid #c5d0df; border-radius:6px; color:#172b4d; background:white; font:inherit; }
    .full-width { grid-column:1/-1; }
    .form-actions { display:flex; justify-content:flex-end; flex-wrap:wrap; gap:9px; margin-top:18px; }
    input:focus-visible,button:focus-visible,a:focus-visible { outline:3px solid #1d4ed8; outline-offset:2px; }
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
    @media(max-width:760px) { .page { padding-top:28px; } .page-header,.section-heading { align-items:flex-start; flex-direction:column; } .form-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
    @media(max-width:480px) { .form-grid { grid-template-columns:1fr; } .full-width { grid-column:auto; } .panel { padding:16px; } }
  `,
})
export class CorteMensualComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly corteService = inject(CorteMensualService);
  private readonly importeValidators = [
    Validators.required,
    Validators.min(0),
    Validators.max(999999999999.99),
    Validators.pattern(/^\d{1,12}(\.\d{1,2})?$/),
  ];

  readonly cortes = signal<CorteMensual[]>([]);
  readonly sucursalConsultadaId = signal<number | null>(null);
  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly editor = signal(false);
  readonly corteEditandoId = signal<number | null>(null);
  readonly confirmarEliminarId = signal<number | null>(null);
  readonly mensaje = signal('');
  readonly error = signal('');

  readonly camposImporte = [
    { control: 'totalVentas', label: 'Total de ventas' },
    { control: 'totalGastos', label: 'Total de gastos' },
    { control: 'baseFiscal', label: 'Base fiscal' },
    { control: 'facturado', label: 'Facturado' },
    { control: 'cobrado', label: 'Cobrado' },
  ] as const;

  readonly filtroForm = this.formBuilder.nonNullable.group({
    sucursalId: [0, [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]],
  });

  readonly corteForm = this.formBuilder.nonNullable.group({
    sucursalId: [0, [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]],
    anio: [new Date().getFullYear(), [Validators.required, Validators.min(2000), Validators.max(2147483647), Validators.pattern(/^\d+$/)]],
    mes: [new Date().getMonth() + 1, [Validators.required, Validators.min(1), Validators.max(12), Validators.pattern(/^\d+$/)]],
    totalVentas: [0, this.importeValidators],
    totalDiferencia: [0, [Validators.required, Validators.min(-9999999999.99), Validators.max(9999999999.99), Validators.pattern(/^-?\d{1,10}(\.\d{1,2})?$/)]],
    totalGastos: [0, this.importeValidators],
    baseFiscal: [0, this.importeValidators],
    facturado: [0, this.importeValidators],
    cobrado: [0, this.importeValidators],
    hashIntegridad: ['', [Validators.required, Validators.maxLength(64)]],
  });

  consultarSucursal(): void {
    if (this.filtroForm.invalid) {
      this.filtroForm.markAllAsTouched();
      return;
    }

    const sucursalId = this.filtroForm.getRawValue().sucursalId;
    this.sucursalConsultadaId.set(sucursalId);
    this.confirmarEliminarId.set(null);
    this.limpiarMensajes();
    this.cargar(sucursalId);
  }

  nuevoCorte(): void {
    const sucursalId = this.sucursalConsultadaId();
    if (sucursalId === null) return;
    this.corteEditandoId.set(null);
    this.corteForm.reset(this.corteInicial(sucursalId));
    this.editor.set(true);
    this.limpiarMensajes();
  }

  editar(corte: CorteMensual): void {
    this.corteEditandoId.set(corte.corteMensualId);
    this.corteForm.reset({
      sucursalId: corte.sucursalId,
      anio: corte.anio,
      mes: corte.mes,
      totalVentas: corte.totalVentas,
      totalDiferencia: corte.totalDiferencia,
      totalGastos: corte.totalGastos,
      baseFiscal: corte.baseFiscal,
      facturado: corte.facturado,
      cobrado: corte.cobrado,
      hashIntegridad: corte.hashIntegridad,
    });
    this.editor.set(true);
    this.limpiarMensajes();
  }

  cancelar(): void {
    this.editor.set(false);
    this.corteEditandoId.set(null);
    this.corteForm.reset(this.corteInicial(this.sucursalConsultadaId() ?? 0));
  }

  guardar(): void {
    if (this.corteForm.invalid || this.guardando()) {
      this.corteForm.markAllAsTouched();
      return;
    }

    const value = this.corteForm.getRawValue();
    const request: CorteMensualRequest = {
      sucursalId: Number(value.sucursalId),
      anio: Number(value.anio),
      mes: Number(value.mes),
      totalVentas: Number(value.totalVentas),
      totalDiferencia: Number(value.totalDiferencia),
      totalGastos: Number(value.totalGastos),
      baseFiscal: Number(value.baseFiscal),
      facturado: Number(value.facturado),
      cobrado: Number(value.cobrado),
      hashIntegridad: value.hashIntegridad.trim(),
    };
    const id = this.corteEditandoId();
    this.guardando.set(true);
    const request$ = id === null ? this.corteService.crear(request) : this.corteService.actualizar(id, request);
    request$.subscribe({
      next: () => {
        this.sucursalConsultadaId.set(request.sucursalId);
        this.filtroForm.controls.sucursalId.setValue(request.sucursalId);
        this.mensaje.set(id === null ? 'Corte mensual creado correctamente.' : 'Corte mensual actualizado correctamente.');
        this.cancelar();
        this.cargar(request.sucursalId);
        this.guardando.set(false);
      },
      error: () => {
        this.error.set('No se pudo guardar el corte. Verifica la sucursal, el periodo y los importes.');
        this.guardando.set(false);
      },
    });
  }

  eliminar(corte: CorteMensual): void {
    this.guardando.set(true);
    this.corteService.eliminar(corte.corteMensualId).subscribe({
      next: () => {
        this.confirmarEliminarId.set(null);
        this.mensaje.set('Corte mensual eliminado.');
        this.cargar(this.sucursalConsultadaId() ?? corte.sucursalId);
        this.guardando.set(false);
      },
      error: () => {
        this.error.set('No se pudo eliminar el corte mensual.');
        this.guardando.set(false);
      },
    });
  }

  private cargar(sucursalId: number): void {
    this.cargando.set(true);
    this.cortes.set([]);
    this.corteService.listarPorSucursal(sucursalId).subscribe({
      next: (items) => {
        this.cortes.set(items);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudieron cargar los cortes de la sucursal.');
        this.cargando.set(false);
      },
    });
  }

  private corteInicial(sucursalId: number) {
    return {
      sucursalId,
      anio: new Date().getFullYear(),
      mes: new Date().getMonth() + 1,
      totalVentas: 0,
      totalDiferencia: 0,
      totalGastos: 0,
      baseFiscal: 0,
      facturado: 0,
      cobrado: 0,
      hashIntegridad: '',
    };
  }

  private limpiarMensajes(): void {
    this.mensaje.set('');
    this.error.set('');
  }
}
