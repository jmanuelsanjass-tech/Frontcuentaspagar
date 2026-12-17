import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ConteoDenominacion, ConteoDenominacionRequest, TipoDenominacion } from './models/conteo-denominacion.model';
import { ConteoDenominacionService } from './services/conteo-denominacion.service';

@Component({
  selector: 'app-conteo-denominacion',
  imports: [CurrencyPipe, ReactiveFormsModule, RouterLink],
  template: `
    <main class="page">
      <header class="page-header">
        <div>
          <p class="eyebrow">Corte de caja</p>
          <h1>Conteo de denominaciones</h1>
          <p class="description">Registra billetes y monedas para un turno. El subtotal se calcula automáticamente.</p>
        </div>
        <a routerLink="/cajas" class="button secondary">Volver a cajas</a>
      </header>

      @if (mensaje()) { <p class="notice" role="status">{{ mensaje() }}</p> }
      @if (error()) { <p class="notice error" role="alert">{{ error() }}</p> }

      <section class="panel" aria-labelledby="turno-heading">
        <h2 id="turno-heading">Turno a consultar</h2>
        <form class="filter-form" [formGroup]="filtroForm" (ngSubmit)="consultarTurno()" novalidate>
          <div class="field">
            <label for="filtroTurnoId">ID de turno <span aria-hidden="true">*</span></label>
            <input id="filtroTurnoId" type="number" min="1" step="1" formControlName="turnoId" required />
          </div>
          <button type="submit" class="button primary" [disabled]="cargando()">Consultar turno</button>
        </form>
      </section>

      <section class="panel" aria-labelledby="conteos-heading">
        <div class="section-heading">
          <div>
            <h2 id="conteos-heading">Denominaciones registradas</h2>
            <p>{{ turnoConsultadoId() === null ? 'Consulta un turno para ver y administrar sus conteos.' : 'Turno #' + turnoConsultadoId() }}</p>
          </div>
          <button type="button" class="button primary" [disabled]="turnoConsultadoId() === null" (click)="nuevoConteo()">Agregar denominación</button>
        </div>

        @if (editor()) {
          <form class="form-card" [formGroup]="conteoForm" (ngSubmit)="guardar()" novalidate>
            <h3>{{ conteoEditandoId() === null ? 'Agregar denominación' : 'Editar denominación #' + conteoEditandoId() }}</h3>
            <div class="form-grid">
              <div class="field">
                <label for="conteoTurnoId">ID de turno <span aria-hidden="true">*</span></label>
                <input id="conteoTurnoId" type="number" min="1" step="1" formControlName="turnoId" required />
              </div>
              <div class="field">
                <label for="denominacion">Valor de denominación <span aria-hidden="true">*</span></label>
                <input id="denominacion" type="number" min="0.01" max="99999999.99" step="0.01" formControlName="denominacion" required />
              </div>
              <div class="field">
                <label for="tipoDenominacion">Tipo <span aria-hidden="true">*</span></label>
                <select id="tipoDenominacion" formControlName="tipo" required>
                  @for (tipo of tipos; track tipo) { <option [value]="tipo">{{ tipo }}</option> }
                </select>
              </div>
              <div class="field">
                <label for="piezas">Piezas <span aria-hidden="true">*</span></label>
                <input id="piezas" type="number" min="0" step="1" formControlName="piezas" required />
              </div>
              <div class="field">
                <span class="output-label">Subtotal calculado</span>
                <output class="subtotal">{{ subtotalCalculado() | currency:'MXN':'symbol':'1.2-2' }}</output>
              </div>
            </div>
            <div class="form-actions">
              <button type="button" class="button secondary" [disabled]="guardando()" (click)="cancelar()">Cancelar</button>
              <button type="submit" class="button primary" [disabled]="conteoForm.invalid || guardando()">
                {{ guardando() ? 'Guardando…' : 'Guardar conteo' }}
              </button>
            </div>
          </form>
        }

        @if (cargando()) { <p class="status" role="status">Cargando conteos…</p> }
        @else if (turnoConsultadoId() === null) { <p class="status">Selecciona un turno para consultar sus denominaciones.</p> }
        @else if (conteos().length === 0) { <p class="status">No hay denominaciones registradas para este turno.</p> }
        @else {
          <div class="table-scroll" role="region" aria-label="Conteo de denominaciones del turno" tabindex="0">
            <table>
              <thead>
                <tr>
                  <th scope="col">Acciones</th>
                  <th scope="col">Denominación</th>
                  <th scope="col">Tipo</th>
                  <th scope="col">Piezas</th>
                  <th scope="col">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                @for (conteo of conteos(); track conteo.conteoId) {
                  <tr>
                    <td class="actions">
                      <button type="button" (click)="editar(conteo)">Editar</button>
                      @if (confirmarEliminarId() === conteo.conteoId) {
                        <button type="button" class="danger" [disabled]="guardando()" (click)="eliminar(conteo)">Confirmar</button>
                        <button type="button" (click)="confirmarEliminarId.set(null)">Cancelar</button>
                      } @else {
                        <button type="button" class="danger" (click)="confirmarEliminarId.set(conteo.conteoId)">Eliminar</button>
                      }
                    </td>
                    <td>{{ conteo.denominacion | currency:'MXN':'symbol':'1.2-2' }}</td>
                    <td>{{ conteo.tipo }}</td>
                    <td>{{ conteo.piezas }}</td>
                    <td>{{ conteo.subtotal | currency:'MXN':'symbol':'1.2-2' }}</td>
                  </tr>
                }
              </tbody>
              <tfoot>
                <tr><th scope="row" colspan="4">Total del conteo</th><td>{{ totalConteo() | currency:'MXN':'symbol':'1.2-2' }}</td></tr>
              </tfoot>
            </table>
          </div>
        }
      </section>
    </main>
  `,
  styles: `
    :host { display:block; min-height:100vh; color:#172b4d; background:#f4f7fb; font-family:"Segoe UI",sans-serif; }
    .page { width:min(1100px,calc(100% - 36px)); margin:0 auto; padding:40px 0 64px; }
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
    .form-card { margin:18px 0; padding:20px; border:1px solid #dbe4f0; border-radius:9px; background:#f8fafc; }
    .form-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:15px; }
    .field { display:grid; gap:7px; align-content:start; }
    label,.output-label { font-size:14px; font-weight:650; }
    input,select { box-sizing:border-box; width:100%; min-height:40px; padding:9px 11px; border:1px solid #c5d0df; border-radius:6px; color:#172b4d; background:white; font:inherit; }
    .filter-form .field { width:min(280px,100%); }
    .subtotal { display:flex; min-height:40px; align-items:center; font-weight:700; }
    .form-actions { display:flex; justify-content:flex-end; flex-wrap:wrap; gap:9px; margin-top:18px; }
    input:focus-visible,select:focus-visible,button:focus-visible,a:focus-visible { outline:3px solid #1d4ed8; outline-offset:2px; }
    .table-scroll { overflow:auto; max-height:65vh; margin-top:18px; border:1px solid #dbe4f0; border-radius:8px; }
    table { width:100%; border-collapse:collapse; text-align:left; white-space:nowrap; font-size:13px; }
    thead,tfoot { color:#123b8a; background:#eaf1ff; }
    th,td { padding:11px 12px; border-bottom:1px solid #dbe4f0; }
    .actions { display:flex; flex-wrap:wrap; gap:9px; }
    .actions button { padding:3px 2px; border:0; color:#1d4ed8; background:transparent; font:inherit; font-weight:600; cursor:pointer; }
    .danger,.error { color:#a12622!important; }
    .status { padding:16px 0; margin:0; color:#52637a; }
    .notice { margin:12px 0; color:#166534; }
    .notice.error { color:#a12622; }
    @media(max-width:760px) { .page { padding-top:28px; } .page-header,.section-heading { align-items:flex-start; flex-direction:column; } .form-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
    @media(max-width:480px) { .form-grid { grid-template-columns:1fr; } .panel { padding:16px; } }
  `,
})
export class ConteoDenominacionComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly conteoService = inject(ConteoDenominacionService);

  readonly tipos: TipoDenominacion[] = ['BILLETE', 'MONEDA'];
  readonly conteos = signal<ConteoDenominacion[]>([]);
  readonly turnoConsultadoId = signal<number | null>(null);
  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly editor = signal(false);
  readonly conteoEditandoId = signal<number | null>(null);
  readonly confirmarEliminarId = signal<number | null>(null);
  readonly mensaje = signal('');
  readonly error = signal('');
  readonly totalConteo = computed(() => this.conteos().reduce((total, item) => total + item.subtotal, 0));

  readonly filtroForm = this.formBuilder.nonNullable.group({
    turnoId: [0, [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]],
  });

  readonly conteoForm = this.formBuilder.nonNullable.group({
    turnoId: [0, [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]],
    denominacion: [0, [Validators.required, Validators.min(0.01), Validators.max(99999999.99), Validators.pattern(/^\d{1,8}(\.\d{1,2})?$/)]],
    tipo: ['BILLETE' as TipoDenominacion, Validators.required],
    piezas: [0, [Validators.required, Validators.min(0), Validators.max(2147483647), Validators.pattern(/^\d+$/)]],
  });

  subtotalCalculado(): number {
    const value = this.conteoForm.getRawValue();
    return value.denominacion * value.piezas;
  }

  consultarTurno(): void {
    if (this.filtroForm.invalid) {
      this.filtroForm.markAllAsTouched();
      return;
    }

    const turnoId = this.filtroForm.getRawValue().turnoId;
    this.turnoConsultadoId.set(turnoId);
    this.confirmarEliminarId.set(null);
    this.limpiarMensajes();
    this.cargar(turnoId);
  }

  nuevoConteo(): void {
    const turnoId = this.turnoConsultadoId();
    if (turnoId === null) return;

    this.conteoEditandoId.set(null);
    this.conteoForm.reset(this.conteoInicial(turnoId));
    this.editor.set(true);
    this.limpiarMensajes();
  }

  editar(conteo: ConteoDenominacion): void {
    this.conteoEditandoId.set(conteo.conteoId);
    this.conteoForm.reset({
      turnoId: conteo.turnoId,
      denominacion: conteo.denominacion,
      tipo: conteo.tipo,
      piezas: conteo.piezas,
    });
    this.editor.set(true);
    this.limpiarMensajes();
  }

  cancelar(): void {
    this.editor.set(false);
    this.conteoEditandoId.set(null);
    this.conteoForm.reset(this.conteoInicial(this.turnoConsultadoId() ?? 0));
  }

  guardar(): void {
    if (this.conteoForm.invalid || this.guardando()) {
      this.conteoForm.markAllAsTouched();
      return;
    }

    const value = this.conteoForm.getRawValue();
    const request: ConteoDenominacionRequest = {
      turnoId: Number(value.turnoId),
      denominacion: Number(value.denominacion),
      tipo: value.tipo,
      piezas: Number(value.piezas),
    };
    const id = this.conteoEditandoId();
    this.guardando.set(true);
    const request$ = id === null ? this.conteoService.crear(request) : this.conteoService.actualizar(id, request);
    request$.subscribe({
      next: () => {
        this.turnoConsultadoId.set(request.turnoId);
        this.filtroForm.controls.turnoId.setValue(request.turnoId);
        this.mensaje.set(id === null ? 'Conteo de denominación creado.' : 'Conteo de denominación actualizado.');
        this.cancelar();
        this.cargar(request.turnoId);
        this.guardando.set(false);
      },
      error: () => {
        this.error.set('No se pudo guardar el conteo. Revisa que el turno exista y que no se repita la denominación y tipo.');
        this.guardando.set(false);
      },
    });
  }

  eliminar(conteo: ConteoDenominacion): void {
    this.guardando.set(true);
    this.conteoService.eliminar(conteo.conteoId).subscribe({
      next: () => {
        this.confirmarEliminarId.set(null);
        this.mensaje.set('Conteo de denominación eliminado.');
        this.cargar(this.turnoConsultadoId() ?? conteo.turnoId);
        this.guardando.set(false);
      },
      error: () => {
        this.error.set('No se pudo eliminar el conteo de denominación.');
        this.guardando.set(false);
      },
    });
  }

  private cargar(turnoId: number): void {
    this.cargando.set(true);
    this.conteoService.listarPorTurno(turnoId).subscribe({
      next: (items) => {
        this.conteos.set(items);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudieron cargar las denominaciones del turno.');
        this.cargando.set(false);
      },
    });
  }

  private conteoInicial(turnoId: number) {
    return { turnoId, denominacion: 0, tipo: 'BILLETE' as TipoDenominacion, piezas: 0 };
  }

  private limpiarMensajes(): void {
    this.mensaje.set('');
    this.error.set('');
  }
}
