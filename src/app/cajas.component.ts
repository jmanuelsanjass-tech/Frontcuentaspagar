import { Component, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Caja, CajaRequest } from './models/caja.model';
import { CajaService } from './services/caja.service';

@Component({
  selector: 'app-cajas',
  imports: [CurrencyPipe, ReactiveFormsModule, RouterLink],
  template: `
    <main class="page">
      <header class="page-header">
        <div>
          <p class="eyebrow">Ventas</p>
          <h1>Corte de caja</h1>
          <p class="description">Administra las cajas, su sucursal y sus límites de efectivo.</p>
        </div>
        <nav class="module-links" aria-label="Secciones de corte de caja">
          <a routerLink="/cajas/conteos" class="button secondary">Conteo de denominaciones</a>
          <a routerLink="/cajas/cortes" class="button secondary">Corte diario</a>
          <a routerLink="/cajas/cortes-semanales" class="button secondary">Corte semanal</a>
          <a routerLink="/cajas/cortes-mensuales" class="button secondary">Corte mensual</a>
          <a routerLink="/cajas/turnos" class="button secondary">Turnos</a>
          <a routerLink="/cajas/movimientos" class="button secondary">Movimientos</a>
          <a routerLink="/cajas/asientos-correccion" class="button secondary">Asientos de corrección</a>
        </nav>
      </header>

      @if (mensaje()) { <p class="notice" role="status">{{ mensaje() }}</p> }
      @if (error()) { <p class="notice error" role="alert">{{ error() }}</p> }

      <section class="panel" aria-labelledby="cajas-heading">
        <div class="section-heading">
          <div>
            <h2 id="cajas-heading">Cajas registradas</h2>
            <p>Configura el fondo fijo y el límite de efectivo por caja.</p>
          </div>
          <button type="button" class="button primary" (click)="nuevaCaja()">Nueva caja</button>
        </div>

        @if (editor()) {
          <form class="form-card" [formGroup]="cajaForm" (ngSubmit)="guardar()" novalidate>
            <h3>{{ cajaEditandoId() === null ? 'Registrar caja' : 'Editar caja #' + cajaEditandoId() }}</h3>
            <div class="form-grid">
              <div class="field">
                <label for="sucursalId">ID de sucursal <span aria-hidden="true">*</span></label>
                <input id="sucursalId" type="number" min="1" step="1" formControlName="sucursalId" required />
              </div>
              <div class="field">
                <label for="nombreCaja">Nombre de caja <span aria-hidden="true">*</span></label>
                <input id="nombreCaja" maxlength="30" formControlName="nombreCaja" required />
              </div>
              <div class="field">
                <label for="fondoFijo">Fondo fijo</label>
                <input id="fondoFijo" type="number" min="0" max="9999999999.99" step="0.01" formControlName="fondoFijo" />
              </div>
              <div class="field">
                <label for="limiteEfectivo">Límite de efectivo</label>
                <input id="limiteEfectivo" type="number" min="0" max="9999999999.99" step="0.01" formControlName="limiteEfectivo" />
              </div>
              <div class="field checkbox-field">
                <label for="cajaActiva"><input id="cajaActiva" type="checkbox" formControlName="activa" /> Caja activa</label>
              </div>
            </div>
            <div class="form-actions">
              <button type="button" class="button secondary" [disabled]="guardando()" (click)="cancelar()">Cancelar</button>
              <button type="submit" class="button primary" [disabled]="cajaForm.invalid || guardando()">
                {{ guardando() ? 'Guardando…' : 'Guardar caja' }}
              </button>
            </div>
          </form>
        }

        @if (cargando()) { <p class="status" role="status">Cargando cajas…</p> }
        @else if (cajas().length === 0) { <p class="status">No hay cajas registradas.</p> }
        @else {
          <div class="table-scroll" role="region" aria-label="Cajas registradas" tabindex="0">
            <table>
              <thead>
                <tr>
                  <th scope="col">Acciones</th>
                  <th scope="col">Sucursal</th>
                  <th scope="col">Caja</th>
                  <th scope="col">Fondo fijo</th>
                  <th scope="col">Límite de efectivo</th>
                  <th scope="col">Estado</th>
                </tr>
              </thead>
              <tbody>
                @for (caja of cajas(); track caja.cajaId) {
                  <tr>
                    <td class="actions">
                      <button type="button" (click)="editar(caja)">Editar</button>
                      @if (confirmarEliminarId() === caja.cajaId) {
                        <button type="button" class="danger" [disabled]="guardando()" (click)="eliminar(caja)">Confirmar</button>
                        <button type="button" (click)="confirmarEliminarId.set(null)">Cancelar</button>
                      } @else {
                        <button type="button" class="danger" (click)="confirmarEliminarId.set(caja.cajaId)">Eliminar</button>
                      }
                    </td>
                    <td>{{ caja.sucursalId }}</td>
                    <td>{{ caja.nombreCaja }}</td>
                    <td>{{ caja.fondoFijo | currency:'MXN':'symbol':'1.2-2' }}</td>
                    <td>{{ caja.limiteEfectivo | currency:'MXN':'symbol':'1.2-2' }}</td>
                    <td><span class="status-pill" [class.inactive]="!caja.activa">{{ caja.activa ? 'Activa' : 'Inactiva' }}</span></td>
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
    .page { width:min(1100px,calc(100% - 36px)); margin:0 auto; padding:40px 0 64px; }
    .page-header,.section-heading { display:flex; align-items:center; justify-content:space-between; gap:20px; }
    .page-header { margin-bottom:22px; }
    .module-links { display:flex; flex-wrap:wrap; justify-content:flex-end; gap:8px; }
    .eyebrow { margin:0 0 6px; color:#1d4ed8; font-size:12px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; }
    h1 { margin:0; font-size:clamp(28px,4vw,36px); }
    h2 { margin:0; font-size:20px; }
    h3 { margin:0 0 16px; font-size:17px; }
    .description,.section-heading p { margin:6px 0 0; color:#52637a; line-height:1.5; }
    .panel { padding:22px; border:1px solid #dbe4f0; border-radius:12px; background:white; }
    .button { display:inline-flex; min-height:40px; align-items:center; justify-content:center; padding:0 14px; border:1px solid transparent; border-radius:6px; font:inherit; font-weight:650; cursor:pointer; }
    .primary { color:white; background:#1d4ed8; }
    .secondary { border-color:#cbd5e1; color:#172b4d; background:white; }
    .button:disabled { cursor:not-allowed; opacity:.6; }
    .form-card { margin:18px 0; padding:20px; border:1px solid #dbe4f0; border-radius:9px; background:#f8fafc; }
    .form-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:15px; }
    .field { display:grid; gap:7px; align-content:start; }
    label { font-size:14px; font-weight:650; }
    input { box-sizing:border-box; width:100%; min-height:40px; padding:9px 11px; border:1px solid #c5d0df; border-radius:6px; color:#172b4d; background:white; font:inherit; }
    .checkbox-field label { display:flex; align-items:center; gap:8px; }
    .checkbox-field input { width:auto; min-height:auto; }
    .form-actions { display:flex; justify-content:flex-end; flex-wrap:wrap; gap:9px; margin-top:18px; }
    input:focus-visible,button:focus-visible { outline:3px solid #1d4ed8; outline-offset:2px; }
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
    .status-pill.inactive { color:#5d665f; background:#f3f5f3; }
    @media(max-width:760px) { .page { padding-top:28px; } .page-header,.section-heading { align-items:flex-start; flex-direction:column; } .module-links { justify-content:flex-start; } .form-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
    @media(max-width:480px) { .form-grid { grid-template-columns:1fr; } .panel { padding:16px; } }
  `,
})
export class CajasComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly cajaService = inject(CajaService);

  readonly cajas = signal<Caja[]>([]);
  readonly cargando = signal(true);
  readonly guardando = signal(false);
  readonly editor = signal(false);
  readonly cajaEditandoId = signal<number | null>(null);
  readonly confirmarEliminarId = signal<number | null>(null);
  readonly mensaje = signal('');
  readonly error = signal('');

  readonly cajaForm = this.formBuilder.nonNullable.group({
    sucursalId: [0, [Validators.required, Validators.min(1)]],
    nombreCaja: ['', [Validators.required, Validators.maxLength(30)]],
    fondoFijo: [0, [Validators.required, Validators.min(0), Validators.max(9999999999.99)]],
    limiteEfectivo: [0, [Validators.required, Validators.min(0), Validators.max(9999999999.99)]],
    activa: [true],
  });

  ngOnInit(): void {
    this.cargar();
  }

  nuevaCaja(): void {
    this.cajaEditandoId.set(null);
    this.cajaForm.reset(this.cajaInicial());
    this.editor.set(true);
    this.limpiarMensajes();
  }

  editar(caja: Caja): void {
    this.cajaEditandoId.set(caja.cajaId);
    this.cajaForm.reset({
      sucursalId: caja.sucursalId,
      nombreCaja: caja.nombreCaja,
      fondoFijo: caja.fondoFijo,
      limiteEfectivo: caja.limiteEfectivo,
      activa: caja.activa,
    });
    this.editor.set(true);
    this.limpiarMensajes();
  }

  cancelar(): void {
    this.editor.set(false);
    this.cajaEditandoId.set(null);
    this.cajaForm.reset(this.cajaInicial());
  }

  guardar(): void {
    if (this.cajaForm.invalid || this.guardando()) {
      this.cajaForm.markAllAsTouched();
      return;
    }

    const value = this.cajaForm.getRawValue();
    const request: CajaRequest = {
      sucursalId: Number(value.sucursalId),
      nombreCaja: value.nombreCaja.trim(),
      fondoFijo: Number(value.fondoFijo),
      limiteEfectivo: Number(value.limiteEfectivo),
      activa: value.activa,
    };
    const id = this.cajaEditandoId();
    this.guardando.set(true);
    const request$ = id === null ? this.cajaService.crear(request) : this.cajaService.actualizar(id, request);
    request$.subscribe({
      next: () => {
        this.mensaje.set(id === null ? 'Caja creada correctamente.' : 'Caja actualizada correctamente.');
        this.cancelar();
        this.cargar();
        this.guardando.set(false);
      },
      error: () => {
        this.error.set('No se pudo guardar la caja. Verifica el ID de sucursal, el nombre y los importes.');
        this.guardando.set(false);
      },
    });
  }

  eliminar(caja: Caja): void {
    this.guardando.set(true);
    this.cajaService.eliminar(caja.cajaId).subscribe({
      next: () => {
        this.confirmarEliminarId.set(null);
        this.mensaje.set(`Caja ${caja.nombreCaja} eliminada.`);
        this.cargar();
        this.guardando.set(false);
      },
      error: () => {
        this.error.set('No se pudo eliminar la caja.');
        this.guardando.set(false);
      },
    });
  }

  private cargar(): void {
    this.cargando.set(true);
    this.cajaService.listar().subscribe({
      next: (items) => {
        this.cajas.set(items);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set('No se pudieron cargar las cajas.');
        this.cargando.set(false);
      },
    });
  }

  private cajaInicial() {
    return { sucursalId: 0, nombreCaja: '', fondoFijo: 0, limiteEfectivo: 0, activa: true };
  }

  private limpiarMensajes(): void {
    this.mensaje.set('');
    this.error.set('');
  }
}
