import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Empresa, EmpresaService } from './services/empresa.service';
import { AuthService } from './services/auth.service';
import { PoliticaAprobacion, PoliticaAprobacionRequest, PoliticaAprobacionService, TipoTransaccionAprobacion } from './services/politica-aprobacion.service';

@Component({
  selector: 'app-politicas-aprobacion',
  imports: [CurrencyPipe, ReactiveFormsModule, RouterLink],
  template: `
    <main class="page">
      <header class="page-header">
        <div><p class="eyebrow">Cuentas por pagar</p><h1>Políticas de aprobación</h1><p>Define umbrales y roles para aprobar facturas y pagos.</p></div>
        <a routerLink="/contabilidad/cuentas-por-pagar" class="button secondary">Volver a cuentas por pagar</a>
      </header>

      @if (mensaje()) { <p class="notice" role="status">{{ mensaje() }}</p> }
      @if (error()) { <p class="error" role="alert">{{ error() }}</p> }

      <section class="panel">
        <div class="heading">
          <h2>Políticas registradas</h2>
          <button type="button" class="button" (click)="nuevaPolitica()" [disabled]="ocupado()">Nueva política</button>
        </div>

        @if (formVisible()) {
          <form class="form" [formGroup]="form" (ngSubmit)="guardar()">
            <h3>{{ editandoId() ? 'Modificar política' : 'Registrar política' }}</h3>
            <div class="grid">
              <div class="field">
                <label for="empresaId">Empresa *</label>
                <select id="empresaId" formControlName="empresaId">
                  <option value="" disabled>Selecciona una empresa</option>
                  @for (empresa of empresas(); track empresa.id) { <option [value]="empresa.id">{{ empresa.razonSocial }}</option> }
                </select>
              </div>

              <div class="field">
                <label for="tipoTransaccion">Tipo de transacción *</label>
                <select id="tipoTransaccion" formControlName="tipoTransaccion">
                  <option value="FACTURA">Factura</option>
                  <option value="PAGO">Pago</option>
                </select>
              </div>

              <div class="field"><label for="montoMinimo">Monto mínimo *</label><input id="montoMinimo" type="number" min="0" step="0.0001" formControlName="montoMinimo" /></div>
              <div class="field"><label for="montoMaximo">Monto máximo</label><input id="montoMaximo" type="number" min="0" step="0.0001" formControlName="montoMaximo" placeholder="Vacío = sin límite" /></div>
              <div class="field"><label for="rolRequerido">Rol requerido *</label><input id="rolRequerido" formControlName="rolRequerido" maxlength="50" placeholder="Ej. CONTABILIDAD, TESORERIA, AP_MANAGER" /></div>
              <div class="field"><label for="ordenSecuencia">Orden de secuencia *</label><input id="ordenSecuencia" type="number" min="1" max="32767" step="1" formControlName="ordenSecuencia" /></div>

              <label class="checkbox"><input type="checkbox" formControlName="activo" /> Política activa</label>
            </div>

            <div class="actions"><button type="submit" class="button" [disabled]="form.invalid || ocupado()">Guardar</button><button type="button" class="button secondary" (click)="cancelar()">Cancelar</button></div>
          </form>
        }

        @if (cargando()) { <p role="status">Cargando políticas…</p> } @else if (politicas().length === 0) { <p class="empty">No hay políticas registradas.</p> } @else {
          <div class="table-scroll" role="region" aria-label="Políticas de aprobación" tabindex="0">
            <table>
              <thead><tr><th>Transacción</th><th>Monto mínimo</th><th>Monto máximo</th><th>Rol requerido</th><th>Secuencia</th><th>Estado</th><th>Acciones</th></tr></thead>
              <tbody>
                @for (politica of politicas(); track politica.id) {
                  <tr>
                    <th scope="row">{{ politica.tipoTransaccion }}</th>
                    <td>{{ politica.montoMinimo | currency:'MXN':'symbol-narrow':'1.2-4' }}</td>
                    <td>{{ politica.montoMaximo === null ? 'Sin límite' : (politica.montoMaximo | currency:'MXN':'symbol-narrow':'1.2-4') }}</td>
                    <td>{{ politica.rolRequerido }}</td>
                    <td>{{ politica.ordenSecuencia }}</td>
                    <td><span class="status" [class.inactive]="!politica.activo">{{ politica.activo ? 'Activa' : 'Inactiva' }}</span></td>
                    <td><button type="button" class="text" (click)="editar(politica)" [disabled]="ocupado()">Modificar</button><button type="button" class="text" (click)="cambiarEstado(politica)" [disabled]="ocupado()">{{ politica.activo ? 'Desactivar' : 'Activar' }}</button><button type="button" class="text danger" (click)="eliminar(politica)" [disabled]="ocupado()">Eliminar</button></td>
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
    :host{display:block;min-height:calc(100vh - 76px);color:#172b4d;background:#f4f7fb;font-family:"Segoe UI",sans-serif}.page{width:min(1180px,calc(100% - 40px));margin:auto;padding:38px 0 64px}.page-header,.heading,.actions{display:flex;align-items:center;justify-content:space-between;gap:12px}.eyebrow{margin:0 0 8px;color:#1d4ed8;font-size:12px;font-weight:700;text-transform:uppercase}h1,h2,h3{margin:0}.page-header{margin-bottom:20px}.panel{border:1px solid #dbe4f0;border-radius:12px;padding:22px;background:#fff}.form{margin:18px 0;padding:18px;border:1px solid #dbe4f0;border-radius:10px;background:#f8fafc}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin:16px 0}.field{display:grid;gap:6px}label{font-size:13px;font-weight:700}.checkbox{display:flex;align-items:center;align-self:end;min-height:42px}.checkbox input{width:18px;min-height:18px;margin:0 8px 0 0}input,select{min-height:42px;box-sizing:border-box;width:100%;border:1px solid #aab7c8;border-radius:6px;padding:8px 10px;font:inherit}.button{min-height:40px;border:1px solid #1d4ed8;border-radius:6px;padding:8px 13px;color:#fff;background:#1d4ed8;font-weight:700;text-decoration:none;cursor:pointer}.button.secondary{color:#1d4ed8;background:#fff;border-color:#c5d0df}.text{border:0;padding:4px;color:#1d4ed8;background:transparent;font-weight:700;cursor:pointer}.text.danger{color:#991b1b}.table-scroll{overflow:auto;margin-top:18px}table{width:100%;border-collapse:collapse}th,td{border-bottom:1px solid #e2e8f0;padding:11px 9px;text-align:left}th{background:#f8fafc}.status{border-radius:999px;padding:4px 8px;color:#166534;background:#dcfce7}.status.inactive{color:#991b1b;background:#fee2e2}.notice,.empty{color:#52637a}.error{color:#991b1b}button:disabled{opacity:.65;cursor:not-allowed}button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid #1d4ed8;outline-offset:2px}@media(max-width:720px){.page{width:min(100% - 24px,1180px)}.page-header,.heading{align-items:flex-start;flex-direction:column}.grid{grid-template-columns:1fr}}
  `,
})
export class PoliticasAprobacionComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(PoliticaAprobacionService);
  private readonly empresaService = inject(EmpresaService);
  private readonly authService = inject(AuthService);

  readonly politicas = signal<PoliticaAprobacion[]>([]);
  readonly empresas = signal<Empresa[]>([]);
  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly ocupado = signal(false);
  readonly formVisible = signal(false);
  readonly editandoId = signal<string | null>(null);
  readonly mensaje = signal('');
  readonly error = signal('');

  readonly form = this.fb.nonNullable.group({
    empresaId: ['', Validators.required],
    tipoTransaccion: ['FACTURA' as TipoTransaccionAprobacion, Validators.required],
    montoMinimo: [0, [Validators.required, Validators.min(0)]],
    montoMaximo: [null as number | null],
    rolRequerido: ['', [Validators.required, Validators.maxLength(50)]],
    ordenSecuencia: [1, [Validators.required, Validators.min(1), Validators.max(32767)]],
    activo: true,
  });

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
      },
      error: () => this.empresas.set([]),
    });
  }

  cargar(): void {
    this.cargando.set(true); this.error.set('');
    this.service.listar().subscribe({
      next: (items) => { this.politicas.set(items); this.cargando.set(false); },
      error: (error: unknown) => { this.error.set(this.errorMessage(error, 'No se pudieron cargar las políticas.')); this.cargando.set(false); },
    });
  }

  nuevaPolitica(): void {
    this.editandoId.set(null);
    const empresaId = this.authService.currentUser()?.empresaId ?? '';
    this.form.reset({
      empresaId: this.empresas().some((item) => item.id === empresaId) ? empresaId : '',
      tipoTransaccion: 'FACTURA', montoMinimo: 0, montoMaximo: null,
      rolRequerido: '', ordenSecuencia: 1, activo: true,
    });
    this.formVisible.set(true); this.mensaje.set('');
  }

  editar(politica: PoliticaAprobacion): void {
    this.editandoId.set(politica.id);
    this.form.reset({
      empresaId: politica.empresaId,
      tipoTransaccion: politica.tipoTransaccion,
      montoMinimo: politica.montoMinimo,
      montoMaximo: politica.montoMaximo,
      rolRequerido: politica.rolRequerido,
      ordenSecuencia: politica.ordenSecuencia,
      activo: politica.activo,
    });
    this.formVisible.set(true); this.mensaje.set('');
  }

  cancelar(): void { this.formVisible.set(false); this.editandoId.set(null); }

  guardar(): void {
    if (this.form.invalid || this.ocupado()) { this.form.markAllAsTouched(); return; }
    const v = this.form.getRawValue();

    if (!isUuid(v.empresaId)) {
      this.error.set('Selecciona una empresa válida. El identificador no tiene formato UUID.');
      return;
    }

    if (v.montoMaximo !== null && v.montoMaximo < v.montoMinimo) {
      this.error.set('El monto máximo no puede ser menor que el monto mínimo.');
      return;
    }

    const request: PoliticaAprobacionRequest = {
      empresaId: v.empresaId,
      tipoTransaccion: v.tipoTransaccion,
      montoMinimo: v.montoMinimo,
      montoMaximo: v.montoMaximo,
      rolRequerido: v.rolRequerido.trim().toUpperCase(),
      ordenSecuencia: v.ordenSecuencia,
      activo: v.activo,
    };

    this.guardando.set(true); this.ocupado.set(true); this.error.set('');
    const id = this.editandoId();
    const operation = id ? this.service.actualizar(id, request) : this.service.crear(request);
    operation.subscribe({
      next: () => { this.guardando.set(false); this.ocupado.set(false); this.cancelar(); this.mensaje.set(id ? 'Política actualizada.' : 'Política creada.'); this.cargar(); },
      error: (error: unknown) => { this.guardando.set(false); this.ocupado.set(false); this.error.set(this.errorMessage(error, 'No se pudo guardar la política.')); },
    });
  }

  cambiarEstado(politica: PoliticaAprobacion): void {
    const request: PoliticaAprobacionRequest = {
      empresaId: politica.empresaId,
      tipoTransaccion: politica.tipoTransaccion,
      montoMinimo: politica.montoMinimo,
      montoMaximo: politica.montoMaximo,
      rolRequerido: politica.rolRequerido,
      ordenSecuencia: politica.ordenSecuencia,
      activo: !politica.activo,
    };
    this.ocupado.set(true); this.error.set('');
    this.service.actualizar(politica.id, request).subscribe({
      next: () => { this.ocupado.set(false); this.mensaje.set('Estado actualizado.'); this.cargar(); },
      error: (error: unknown) => { this.ocupado.set(false); this.error.set(this.errorMessage(error, 'No se pudo cambiar el estado.')); },
    });
  }

  eliminar(politica: PoliticaAprobacion): void {
    if (!confirm(`¿Eliminar la política de ${politica.tipoTransaccion}?`)) return;
    this.ocupado.set(true); this.error.set('');
    this.service.eliminar(politica.id).subscribe({
      next: () => { this.ocupado.set(false); this.mensaje.set('Política eliminada.'); this.cargar(); },
      error: (error: unknown) => { this.ocupado.set(false); this.error.set(this.errorMessage(error, 'No se pudo eliminar la política.')); },
    });
  }

  private errorMessage(error: unknown, fallback: string): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) return 'No fue posible conectar con el servidor.';
      if (error.status === 403) return 'Tu rol no tiene permiso para realizar esta acción.';
      if (error.status === 409) return 'Ya existe una política que coincide con los datos registrados.';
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

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value.trim());
}
