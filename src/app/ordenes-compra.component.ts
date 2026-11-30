import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, debounceTime, distinctUntilChanged, map, of, switchMap, tap } from 'rxjs';
import { Empresa, EmpresaService } from './services/empresa.service';
import { Proveedor } from './models/proveedor.model';
import { ProveedorService } from './services/proveedor.service';
import { AuthService } from './services/auth.service';
import { OrdenCompra, OrdenCompraRequest, OrdenCompraService } from './services/orden-compra.service';

@Component({
  selector: 'app-ordenes-compra',
  imports: [CurrencyPipe, DatePipe, ReactiveFormsModule, RouterLink],
  template: `
    <main class="page">
      <header class="page-header">
        <div><p class="eyebrow">Cuentas por pagar</p><h1>Órdenes de compra</h1><p>Compromisos formales registrados antes de recepciones y facturas.</p></div>
        <a routerLink="/contabilidad/cuentas-por-pagar" class="button secondary">Volver a cuentas por pagar</a>
      </header>

      @if (mensaje()) { <p class="notice" role="status">{{ mensaje() }}</p> }
      @if (error()) { <p class="error" role="alert">{{ error() }}</p> }

      <section class="panel">
        <div class="heading">
          <h2>Órdenes registradas</h2>
          <button type="button" class="button" (click)="nuevaOrden()" [disabled]="ocupado()">Nueva orden</button>
        </div>

        @if (formVisible()) {
          <form class="form" [formGroup]="form" (ngSubmit)="guardar()">
            <h3>{{ editandoId() ? 'Modificar orden' : 'Registrar orden' }}</h3>
            <div class="grid">
              <div class="field">
                <label for="empresaId">Empresa *</label>
                <select id="empresaId" formControlName="empresaId">
                  <option value="" disabled>Selecciona una empresa</option>
                  @for (empresa of empresas(); track empresa.id) { <option [value]="empresa.id">{{ empresa.razonSocial }}</option> }
                </select>
              </div>

              <div class="field"><label for="numeroOc">Número de orden *</label><input id="numeroOc" formControlName="numeroOc" maxlength="50" /></div>

              <div class="field provider-search-field">
                <label for="busquedaProveedor">Proveedor (ID o nombre) *</label>
                <input id="busquedaProveedor" [formControl]="busquedaProveedor" type="search" role="combobox"
                  aria-autocomplete="list" aria-controls="sugerencias-proveedor"
                  [attr.aria-expanded]="sugerenciasProveedorAbiertas()"
                  placeholder="Escribe el nombre o ID del proveedor" autocomplete="off" />
                <input type="hidden" formControlName="proveedorId" />
                @if (sugerenciasProveedorAbiertas()) {
                  <ul id="sugerencias-proveedor" class="provider-suggestions" role="listbox">
                    @for (proveedor of sugerenciasProveedor(); track proveedor.idProveedor) {
                      <li role="option" (click)="seleccionarProveedor(proveedor)">
                        <strong>{{ proveedor.nombre }}</strong><span>ID: {{ proveedor.idProveedor }}</span>
                      </li>
                    } @empty { <li class="provider-empty" role="option">No se encontraron proveedores.</li> }
                  </ul>
                }
              </div>

              <div class="field"><label for="fechaOrden">Fecha de orden *</label><input id="fechaOrden" type="date" formControlName="fechaOrden" /></div>
              <div class="field"><label for="estado">Estado *</label><select id="estado" formControlName="estado"><option value="BORRADOR">Borrador</option><option value="APROBADA">Aprobada</option><option value="CERRADA">Cerrada</option><option value="CANCELADA">Cancelada</option></select></div>
              <div class="field"><label for="moneda">Moneda *</label><select id="moneda" formControlName="moneda"><option value="MXN">MXN</option><option value="USD">USD</option><option value="EUR">EUR</option></select></div>
              <div class="field"><label for="montoTotal">Monto total *</label><input id="montoTotal" type="number" min="0" step="0.0001" formControlName="montoTotal" /></div>
              <div class="field"><label for="solicitadoPor">Solicitado por (UUID) *</label><input id="solicitadoPor" formControlName="solicitadoPor" maxlength="36" autocomplete="off" placeholder="UUID del usuario solicitante" /></div>
              <div class="field"><label for="aprobadoPor">Aprobado por (UUID)</label><input id="aprobadoPor" formControlName="aprobadoPor" maxlength="36" autocomplete="off" placeholder="UUID de otro usuario" /></div>
            </div>
            <p class="field-help">El aprobador debe ser distinto del solicitante.</p>
            <div class="actions"><button type="submit" class="button" [disabled]="form.invalid || ocupado()">Guardar</button><button type="button" class="button secondary" (click)="cancelar()">Cancelar</button></div>
          </form>
        }

        @if (cargando()) { <p role="status">Cargando órdenes…</p> } @else if (ordenes().length === 0) { <p class="empty">No hay órdenes registradas.</p> } @else {
          <div class="table-scroll" role="region" aria-label="Órdenes de compra" tabindex="0">
            <table>
              <thead><tr><th>Orden</th><th>Proveedor</th><th>Fecha</th><th>Estado</th><th>Moneda</th><th>Total</th><th>Solicitante</th><th>Aprobador</th><th>Acciones</th></tr></thead>
              <tbody>
                @for (orden of ordenes(); track orden.id) {
                  <tr>
                    <th scope="row">{{ orden.numeroOc }}</th>
                    <td>{{ nombreProveedor(orden.proveedorId) }}</td>
                    <td>{{ orden.fechaOrden | date:'mediumDate' }}</td>
                    <td>{{ orden.estado }}</td>
                    <td>{{ orden.moneda }}</td>
                    <td>{{ orden.montoTotal | currency:orden.moneda:'symbol-narrow':'1.2-4' }}</td>
                    <td class="uuid">{{ orden.solicitadoPor }}</td>
                    <td class="uuid">{{ orden.aprobadoPor || '—' }}</td>
                    <td><button type="button" class="text" (click)="editar(orden)" [disabled]="ocupado()">Modificar</button><button type="button" class="text danger" (click)="eliminar(orden)" [disabled]="ocupado()">Eliminar</button></td>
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
    :host{display:block;min-height:calc(100vh - 76px);color:#172b4d;background:#f4f7fb;font-family:"Segoe UI",sans-serif}.page{width:min(1280px,calc(100% - 40px));margin:auto;padding:38px 0 64px}.page-header,.heading,.actions{display:flex;align-items:center;justify-content:space-between;gap:12px}.eyebrow{margin:0 0 8px;color:#1d4ed8;font-size:12px;font-weight:700;text-transform:uppercase}h1,h2,h3{margin:0}.page-header{margin-bottom:20px}.panel{border:1px solid #dbe4f0;border-radius:12px;padding:22px;background:#fff}.form{margin:18px 0;padding:18px;border:1px solid #dbe4f0;border-radius:10px;background:#f8fafc}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin:16px 0}.field{display:grid;gap:6px}label{font-size:13px;font-weight:700}input,select{min-height:42px;box-sizing:border-box;width:100%;border:1px solid #aab7c8;border-radius:6px;padding:8px 10px;font:inherit}.button{min-height:40px;border:1px solid #1d4ed8;border-radius:6px;padding:8px 13px;color:#fff;background:#1d4ed8;font-weight:700;text-decoration:none;cursor:pointer}.button.secondary{color:#1d4ed8;background:#fff;border-color:#c5d0df}.text{border:0;padding:4px;color:#1d4ed8;background:transparent;font-weight:700;cursor:pointer}.text.danger{color:#991b1b}.table-scroll{overflow:auto;margin-top:18px}table{width:100%;border-collapse:collapse}th,td{border-bottom:1px solid #e2e8f0;padding:11px 9px;text-align:left}th{background:#f8fafc}.uuid{max-width:180px;font-family:Consolas,"Courier New",monospace;font-size:11px;overflow-wrap:anywhere}.notice,.empty,.field-help{color:#52637a}.error{color:#991b1b}.provider-search-field{position:relative}.provider-suggestions{position:absolute;z-index:20;top:72px;right:0;left:0;max-height:220px;margin:0;padding:4px;overflow:auto;border:1px solid #aab7c8;border-radius:6px;background:#fff;box-shadow:0 10px 24px rgb(30 64 175 / 14%);list-style:none}.provider-suggestions li{display:grid;gap:3px;padding:9px 10px;border-radius:4px;cursor:pointer}.provider-suggestions li:hover{background:#edf4ff}.provider-suggestions span,.provider-empty{color:#52637a;font-size:12px}button:disabled{opacity:.65;cursor:not-allowed}button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid #1d4ed8;outline-offset:2px}@media(max-width:720px){.page{width:min(100% - 24px,1280px)}.page-header,.heading{align-items:flex-start;flex-direction:column}.grid{grid-template-columns:1fr}}
  `,
})
export class OrdenesCompraComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(OrdenCompraService);
  private readonly empresaService = inject(EmpresaService);
  private readonly proveedorService = inject(ProveedorService);
  private readonly authService = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);

  readonly ordenes = signal<OrdenCompra[]>([]);
  readonly empresas = signal<Empresa[]>([]);
  readonly proveedores = signal<Proveedor[]>([]);
  readonly sugerenciasProveedor = signal<Proveedor[]>([]);
  readonly sugerenciasProveedorAbiertas = signal(false);
  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly ocupado = signal(false);
  readonly formVisible = signal(false);
  readonly editandoId = signal<string | null>(null);
  readonly mensaje = signal('');
  readonly error = signal('');
  readonly busquedaProveedor = new FormControl('', { nonNullable: true });

  readonly form = this.fb.nonNullable.group({
    empresaId: ['', Validators.required],
    numeroOc: ['', [Validators.required, Validators.maxLength(50)]],
    proveedorId: [0, [Validators.required, Validators.min(1)]],
    fechaOrden: ['', Validators.required],
    estado: ['BORRADOR' as OrdenCompra['estado'], Validators.required],
    moneda: ['MXN', [Validators.required, Validators.maxLength(3)]],
    montoTotal: [0, [Validators.required, Validators.min(0)]],
    solicitadoPor: ['', [Validators.required, Validators.pattern(UUID_PATTERN)]],
    aprobadoPor: ['', Validators.pattern(UUID_PATTERN)],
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
    this.proveedorService.listar().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (items) => { this.proveedores.set(items); this.sugerenciasProveedor.set(items); },
      error: () => this.proveedores.set([]),
    });

    this.busquedaProveedor.valueChanges.pipe(
      map((termino) => termino.trim()),
      debounceTime(300),
      distinctUntilChanged(),
      tap((termino) => {
        if (!termino) {
          this.form.controls.proveedorId.setValue(0);
          this.sugerenciasProveedorAbiertas.set(false);
          this.sugerenciasProveedor.set([]);
          return;
        }
        this.sugerenciasProveedorAbiertas.set(true);
      }),
      switchMap((termino) => termino
        ? this.proveedorService.buscarPredictivo(termino).pipe(catchError(() => of([])))
        : of([])),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe((proveedores) => {
      this.sugerenciasProveedor.set(proveedores);
      this.sugerenciasProveedorAbiertas.set(this.busquedaProveedor.value.trim().length > 0);
    });
  }

  cargar(): void {
    this.cargando.set(true); this.error.set('');
    this.service.listar().subscribe({
      next: (items) => { this.ordenes.set(items); this.cargando.set(false); },
      error: (error: unknown) => { this.error.set(this.errorMessage(error, 'No se pudieron cargar las órdenes.')); this.cargando.set(false); },
    });
  }

  nuevaOrden(): void {
    this.editandoId.set(null);
    this.busquedaProveedor.setValue('', { emitEvent: false });
    const empresaId = this.authService.currentUser()?.empresaId ?? '';
    const solicitadoPor = this.authService.currentUser()?.usuarioUuid ?? '';
    this.form.reset({
      empresaId: this.empresas().some((item) => item.id === empresaId) ? empresaId : '',
      numeroOc: '', proveedorId: 0, fechaOrden: '', estado: 'BORRADOR', moneda: 'MXN',
      montoTotal: 0, solicitadoPor, aprobadoPor: '',
    });
    this.sugerenciasProveedorAbiertas.set(false);
    this.formVisible.set(true); this.mensaje.set('');
  }

  editar(orden: OrdenCompra): void {
    this.editandoId.set(orden.id);
    const proveedor = this.proveedores().find((item) => item.idProveedor === orden.proveedorId);
    this.busquedaProveedor.setValue(proveedor?.nombre ?? `Proveedor #${orden.proveedorId}`, { emitEvent: false });
    this.form.reset({
      empresaId: orden.empresaId, numeroOc: orden.numeroOc, proveedorId: orden.proveedorId,
      fechaOrden: orden.fechaOrden?.slice(0, 10), estado: orden.estado, moneda: orden.moneda,
      montoTotal: orden.montoTotal, solicitadoPor: orden.solicitadoPor, aprobadoPor: orden.aprobadoPor ?? '',
    });
    this.sugerenciasProveedorAbiertas.set(false); this.formVisible.set(true); this.mensaje.set('');
  }

  cancelar(): void { this.formVisible.set(false); this.editandoId.set(null); }

  guardar(): void {
    if (this.form.invalid || this.ocupado()) { this.form.markAllAsTouched(); return; }
    const v = this.form.getRawValue();
    const aprobadoPor = v.aprobadoPor.trim() || null;
    if (aprobadoPor && aprobadoPor === v.solicitadoPor.trim()) {
      this.error.set('El aprobador debe ser distinto del usuario solicitante.');
      return;
    }

    const request: OrdenCompraRequest = {
      empresaId: v.empresaId,
      numeroOc: v.numeroOc.trim(),
      proveedorId: v.proveedorId,
      fechaOrden: v.fechaOrden,
      estado: v.estado,
      moneda: v.moneda,
      montoTotal: v.montoTotal,
      solicitadoPor: v.solicitadoPor.trim(),
      aprobadoPor,
    };

    this.guardando.set(true); this.ocupado.set(true); this.error.set('');
    const id = this.editandoId();
    const operation = id ? this.service.actualizar(id, request) : this.service.crear(request);
    operation.subscribe({
      next: () => { this.guardando.set(false); this.ocupado.set(false); this.cancelar(); this.mensaje.set(id ? 'Orden actualizada.' : 'Orden creada.'); this.cargar(); },
      error: (error: unknown) => { this.guardando.set(false); this.ocupado.set(false); this.error.set(this.errorMessage(error, 'No se pudo guardar la orden.')); },
    });
  }

  eliminar(orden: OrdenCompra): void {
    if (!confirm(`¿Eliminar la orden ${orden.numeroOc}?`)) return;
    this.ocupado.set(true); this.error.set('');
    this.service.eliminar(orden.id).subscribe({
      next: () => { this.ocupado.set(false); this.mensaje.set('Orden eliminada.'); this.cargar(); },
      error: (error: unknown) => { this.ocupado.set(false); this.error.set(this.errorMessage(error, 'No se pudo eliminar la orden.')); },
    });
  }

  seleccionarProveedor(proveedor: Proveedor): void {
    this.busquedaProveedor.setValue(proveedor.nombre, { emitEvent: false });
    this.form.patchValue({ proveedorId: proveedor.idProveedor });
    this.sugerenciasProveedorAbiertas.set(false);
  }

  nombreProveedor(id: number): string {
    return this.proveedores().find((proveedor) => proveedor.idProveedor === id)?.nombre ?? `Proveedor #${id}`;
  }

  private errorMessage(error: unknown, fallback: string): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) return 'No fue posible conectar con el servidor.';
      if (error.status === 403) return 'Tu rol no tiene permiso para realizar esta acción.';
      if (error.status === 409) return 'El número de orden ya existe en la empresa.';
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
