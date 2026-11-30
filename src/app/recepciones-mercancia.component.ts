import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Empresa, EmpresaService } from './services/empresa.service';
import { OrdenCompra, OrdenCompraService } from './services/orden-compra.service';
import { AuthService } from './services/auth.service';
import { RecepcionMercancia, RecepcionMercanciaRequest, RecepcionMercanciaService } from './services/recepcion-mercancia.service';

@Component({
  selector: 'app-recepciones-mercancia',
  imports: [DatePipe, ReactiveFormsModule, RouterLink],
  template: `
    <main class="page">
      <header class="page-header">
        <div><p class="eyebrow">Cuentas por pagar</p><h1>Recepciones de mercancía</h1><p>Registra el ingreso real de bienes o servicios vinculados a una orden de compra.</p></div>
        <a routerLink="/contabilidad/cuentas-por-pagar" class="button secondary">Volver a cuentas por pagar</a>
      </header>

      @if (mensaje()) { <p class="notice" role="status">{{ mensaje() }}</p> }
      @if (error()) { <p class="error" role="alert">{{ error() }}</p> }

      <section class="panel">
        <div class="heading">
          <h2>Recepciones registradas</h2>
          <button type="button" class="button" (click)="nuevaRecepcion()" [disabled]="ocupado()">Nueva recepción</button>
        </div>

        @if (formVisible()) {
          <form class="form" [formGroup]="form" (ngSubmit)="guardar()">
            <h3>{{ editandoId() ? 'Modificar recepción' : 'Registrar recepción' }}</h3>
            <div class="grid">
              <div class="field">
                <label for="empresaId">Empresa *</label>
                <select id="empresaId" formControlName="empresaId">
                  <option value="" disabled>Selecciona una empresa</option>
                  @for (empresa of empresas(); track empresa.id) { <option [value]="empresa.id">{{ empresa.razonSocial }}</option> }
                </select>
              </div>

              <div class="field"><label for="numeroRecepcion">Número de recepción *</label><input id="numeroRecepcion" formControlName="numeroRecepcion" maxlength="50" /></div>

              <div class="field">
                <label for="ordenCompraId">Orden de compra *</label>
                <select id="ordenCompraId" formControlName="ordenCompraId">
                  <option value="" disabled>Selecciona una orden</option>
                  @for (orden of ordenesFiltradas(); track orden.id) { <option [value]="orden.id">{{ orden.numeroOc }} — {{ orden.estado }}</option> }
                </select>
              </div>

              <div class="field"><label for="fechaRecepcion">Fecha de recepción *</label><input id="fechaRecepcion" type="date" formControlName="fechaRecepcion" /></div>
              <div class="field"><label for="recibidoPor">Recibido por (UUID) *</label><input id="recibidoPor" formControlName="recibidoPor" maxlength="36" autocomplete="off" placeholder="UUID del usuario receptor" /></div>
            </div>

            <div class="actions"><button type="submit" class="button" [disabled]="form.invalid || ocupado()">Guardar</button><button type="button" class="button secondary" (click)="cancelar()">Cancelar</button></div>
          </form>
        }

        @if (cargando()) { <p role="status">Cargando recepciones…</p> } @else if (recepciones().length === 0) { <p class="empty">No hay recepciones registradas.</p> } @else {
          <div class="table-scroll" role="region" aria-label="Recepciones de mercancía" tabindex="0">
            <table>
              <thead><tr><th>Recepción</th><th>Orden de compra</th><th>Fecha</th><th>Recibido por</th><th>Creada</th><th>Acciones</th></tr></thead>
              <tbody>
                @for (recepcion of recepciones(); track recepcion.id) {
                  <tr>
                    <th scope="row">{{ recepcion.numeroRecepcion }}</th>
                    <td>{{ numeroOrden(recepcion.ordenCompraId) }}</td>
                    <td>{{ recepcion.fechaRecepcion | date:'mediumDate' }}</td>
                    <td class="uuid">{{ recepcion.recibidoPor }}</td>
                    <td>{{ recepcion.creadoEn | date:'medium' }}</td>
                    <td><button type="button" class="text" (click)="editar(recepcion)" [disabled]="ocupado()">Modificar</button><button type="button" class="text danger" (click)="eliminar(recepcion)" [disabled]="ocupado()">Eliminar</button></td>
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
    :host{display:block;min-height:calc(100vh - 76px);color:#172b4d;background:#f4f7fb;font-family:"Segoe UI",sans-serif}.page{width:min(1180px,calc(100% - 40px));margin:auto;padding:38px 0 64px}.page-header,.heading,.actions{display:flex;align-items:center;justify-content:space-between;gap:12px}.eyebrow{margin:0 0 8px;color:#1d4ed8;font-size:12px;font-weight:700;text-transform:uppercase}h1,h2,h3{margin:0}.page-header{margin-bottom:20px}.panel{border:1px solid #dbe4f0;border-radius:12px;padding:22px;background:#fff}.form{margin:18px 0;padding:18px;border:1px solid #dbe4f0;border-radius:10px;background:#f8fafc}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:16px 0}.field{display:grid;gap:6px}label{font-size:13px;font-weight:700}input,select{min-height:42px;box-sizing:border-box;width:100%;border:1px solid #aab7c8;border-radius:6px;padding:8px 10px;font:inherit}.button{min-height:40px;border:1px solid #1d4ed8;border-radius:6px;padding:8px 13px;color:#fff;background:#1d4ed8;font-weight:700;text-decoration:none;cursor:pointer}.button.secondary{color:#1d4ed8;background:#fff;border-color:#c5d0df}.text{border:0;padding:4px;color:#1d4ed8;background:transparent;font-weight:700;cursor:pointer}.text.danger{color:#991b1b}.table-scroll{overflow:auto;margin-top:18px}table{width:100%;border-collapse:collapse}th,td{border-bottom:1px solid #e2e8f0;padding:11px 9px;text-align:left}th{background:#f8fafc}.uuid{max-width:220px;font-family:Consolas,"Courier New",monospace;font-size:11px;overflow-wrap:anywhere}.notice,.empty{color:#52637a}.error{color:#991b1b}button:disabled{opacity:.65;cursor:not-allowed}button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid #1d4ed8;outline-offset:2px}@media(max-width:720px){.page{width:min(100% - 24px,1180px)}.page-header,.heading{align-items:flex-start;flex-direction:column}.grid{grid-template-columns:1fr}}
  `,
})
export class RecepcionesMercanciaComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(RecepcionMercanciaService);
  private readonly empresaService = inject(EmpresaService);
  private readonly ordenService = inject(OrdenCompraService);
  private readonly authService = inject(AuthService);

  readonly recepciones = signal<RecepcionMercancia[]>([]);
  readonly empresas = signal<Empresa[]>([]);
  readonly ordenes = signal<OrdenCompra[]>([]);
  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly ocupado = signal(false);
  readonly formVisible = signal(false);
  readonly editandoId = signal<string | null>(null);
  readonly mensaje = signal('');
  readonly error = signal('');

  readonly form = this.fb.nonNullable.group({
    empresaId: ['', Validators.required],
    numeroRecepcion: ['', [Validators.required, Validators.maxLength(50)]],
    ordenCompraId: ['', [Validators.required, Validators.pattern(UUID_PATTERN)]],
    fechaRecepcion: ['', Validators.required],
    recibidoPor: ['', [Validators.required, Validators.pattern(UUID_PATTERN)]],
  });

  readonly ordenesFiltradas = signal<OrdenCompra[]>([]);

  ngOnInit(): void {
    this.cargar();
    this.empresaService.listar().subscribe({
      next: (items) => {
        const activas = items.filter((item) => item.activo);
        this.empresas.set(activas);
        const empresaId = this.authService.currentUser()?.empresaId;
        if (empresaId && activas.some((item) => item.id === empresaId)) {
          this.form.controls.empresaId.setValue(empresaId);
        }
        this.actualizarOrdenesFiltradas();
      },
      error: () => this.empresas.set([]),
    });
    this.ordenService.listar().subscribe({
      next: (items) => { this.ordenes.set(items); this.actualizarOrdenesFiltradas(); },
      error: () => this.ordenes.set([]),
    });
    this.form.controls.empresaId.valueChanges.subscribe(() => this.actualizarOrdenesFiltradas());
  }

  cargar(): void {
    this.cargando.set(true); this.error.set('');
    this.service.listar().subscribe({
      next: (items) => { this.recepciones.set(items); this.cargando.set(false); },
      error: (error: unknown) => { this.error.set(this.errorMessage(error, 'No se pudieron cargar las recepciones.')); this.cargando.set(false); },
    });
  }

  nuevaRecepcion(): void {
    this.editandoId.set(null);
    const empresaId = this.authService.currentUser()?.empresaId ?? '';
    const recibidoPor = this.authService.currentUser()?.usuarioUuid ?? '';
    this.form.reset({
      empresaId: this.empresas().some((item) => item.id === empresaId) ? empresaId : '',
      numeroRecepcion: '', ordenCompraId: '', fechaRecepcion: '', recibidoPor,
    });
    this.actualizarOrdenesFiltradas();
    this.formVisible.set(true); this.mensaje.set('');
  }

  editar(recepcion: RecepcionMercancia): void {
    this.editandoId.set(recepcion.id);
    this.form.reset({
      empresaId: recepcion.empresaId,
      numeroRecepcion: recepcion.numeroRecepcion,
      ordenCompraId: recepcion.ordenCompraId,
      fechaRecepcion: recepcion.fechaRecepcion?.slice(0, 10),
      recibidoPor: recepcion.recibidoPor,
    });
    this.actualizarOrdenesFiltradas();
    this.formVisible.set(true); this.mensaje.set('');
  }

  cancelar(): void { this.formVisible.set(false); this.editandoId.set(null); }

  guardar(): void {
    if (this.form.invalid || this.ocupado()) { this.form.markAllAsTouched(); return; }
    const v = this.form.getRawValue();
    const request: RecepcionMercanciaRequest = {
      empresaId: v.empresaId,
      numeroRecepcion: v.numeroRecepcion.trim(),
      ordenCompraId: v.ordenCompraId,
      fechaRecepcion: v.fechaRecepcion,
      recibidoPor: v.recibidoPor.trim(),
    };

    this.guardando.set(true); this.ocupado.set(true); this.error.set('');
    const id = this.editandoId();
    const operation = id ? this.service.actualizar(id, request) : this.service.crear(request);
    operation.subscribe({
      next: () => { this.guardando.set(false); this.ocupado.set(false); this.cancelar(); this.mensaje.set(id ? 'Recepción actualizada.' : 'Recepción creada.'); this.cargar(); },
      error: (error: unknown) => { this.guardando.set(false); this.ocupado.set(false); this.error.set(this.errorMessage(error, 'No se pudo guardar la recepción.')); },
    });
  }

  eliminar(recepcion: RecepcionMercancia): void {
    if (!confirm(`¿Eliminar la recepción ${recepcion.numeroRecepcion}?`)) return;
    this.ocupado.set(true); this.error.set('');
    this.service.eliminar(recepcion.id).subscribe({
      next: () => { this.ocupado.set(false); this.mensaje.set('Recepción eliminada.'); this.cargar(); },
      error: (error: unknown) => { this.ocupado.set(false); this.error.set(this.errorMessage(error, 'No se pudo eliminar la recepción.')); },
    });
  }

  actualizarOrdenesFiltradas(): void {
    const empresaId = this.form.controls.empresaId.value;
    this.ordenesFiltradas.set(empresaId
      ? this.ordenes().filter((orden) => orden.empresaId === empresaId)
      : []);
  }

  numeroOrden(id: string): string {
    return this.ordenes().find((orden) => orden.id === id)?.numeroOc ?? `Orden #${id}`;
  }

  private errorMessage(error: unknown, fallback: string): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) return 'No fue posible conectar con el servidor.';
      if (error.status === 403) return 'Tu rol no tiene permiso para realizar esta acción.';
      if (error.status === 409) return 'El número de recepción ya existe en la empresa.';
      if (typeof error.error === 'string' && error.error.trim()) return error.error;
      if (error.error && typeof error.error === 'object') {
        const body = error.error as Record<string, unknown>;
        for (const key of ['message', 'error', 'detail']) {
          if (typeof body[key] === 'string' && body[key].trim()) return body[key] as string;
        }
      }
      return `${fallback} (HTTP ${error.status})`;
    }
    return fallback;
  }
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
