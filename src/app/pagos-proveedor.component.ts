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
import { FacturaProveedor, FacturaProveedorService } from './services/factura-proveedor.service';
import { AuthService } from './services/auth.service';
import { EstadoPago, MetodoPagoProveedor, PagoProveedor, PagoProveedorRequest, PagoService } from './services/pago.service';

@Component({
  selector: 'app-pagos-proveedor',
  imports: [CurrencyPipe, DatePipe, ReactiveFormsModule, RouterLink],
  template: `
    <main class="page">
      <header class="page-header">
        <div><p class="eyebrow">Cuentas por pagar</p><h1>Pagos a proveedores</h1><p>Autoriza y registra la salida de efectivo con segregación de funciones.</p></div>
        <a routerLink="/contabilidad/cuentas-por-pagar" class="button secondary">Volver a cuentas por pagar</a>
      </header>

      @if (mensaje()) { <p class="notice" role="status">{{ mensaje() }}</p> }
      @if (error()) { <p class="error" role="alert">{{ error() }}</p> }

      <section class="panel">
        <div class="heading"><h2>Pagos registrados</h2><button type="button" class="button" (click)="nuevoPago()" [disabled]="ocupado()">Nuevo pago</button></div>

        @if (formVisible()) {
          <form class="form" [formGroup]="form" (ngSubmit)="guardar()">
            <h3>{{ editandoId() ? 'Modificar pago' : 'Registrar pago' }}</h3>
            <div class="grid">
              <div class="field">
                <label for="empresaId">Empresa *</label>
                <select id="empresaId" formControlName="empresaId" (change)="filtrarFacturas()">
                  <option value="" disabled>Selecciona una empresa</option>
                  @for (empresa of empresas(); track empresa.id) { <option [value]="empresa.id">{{ empresa.razonSocial }}</option> }
                </select>
              </div>

              <div class="field"><label for="numeroPago">Número de pago *</label><input id="numeroPago" formControlName="numeroPago" maxlength="50" /></div>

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
                      <li role="option" (click)="seleccionarProveedor(proveedor)"><strong>{{ proveedor.nombre }}</strong><span>ID: {{ proveedor.idProveedor }}</span></li>
                    } @empty { <li class="provider-empty" role="option">No se encontraron proveedores.</li> }
                  </ul>
                }
              </div>

              <div class="field">
                <label for="facturaId">Factura</label>
                <select id="facturaId" formControlName="facturaId">
                  <option value="">Sin factura asociada</option>
                  @for (factura of facturasFiltradas(); track factura.id) { <option [value]="factura.id">{{ factura.numeroFactura }} — Saldo {{ factura.saldoPendiente }} {{ factura.moneda }}</option> }
                </select>
              </div>

              <div class="field"><label for="fechaPago">Fecha de pago *</label><input id="fechaPago" type="date" formControlName="fechaPago" /></div>
              <div class="field"><label for="monto">Monto *</label><input id="monto" type="number" min="0.0001" step="0.0001" formControlName="monto" /></div>
              <div class="field"><label for="moneda">Moneda *</label><select id="moneda" formControlName="moneda"><option value="MXN">MXN</option><option value="USD">USD</option><option value="EUR">EUR</option></select></div>
              <div class="field"><label for="metodoPago">Método de pago *</label><select id="metodoPago" formControlName="metodoPago"><option value="TRANSFERENCIA">Transferencia</option><option value="CHEQUE">Cheque</option><option value="EFECTIVO">Efectivo</option><option value="TARJETA">Tarjeta</option><option value="COMPENSACION">Compensación</option></select></div>
              <div class="field"><label for="referencia">Referencia</label><input id="referencia" formControlName="referencia" maxlength="100" /></div>
              <div class="field"><label for="estado">Estado *</label><select id="estado" formControlName="estado"><option value="PENDIENTE">Pendiente</option><option value="APROBADO">Aprobado</option><option value="ENVIADO">Enviado</option><option value="CONFIRMADO">Confirmado</option><option value="FALLIDO">Fallido</option><option value="CANCELADO">Cancelado</option></select></div>
              <div class="field"><label for="aprobadoPor">Aprobado por (UUID) *</label><input id="aprobadoPor" formControlName="aprobadoPor" maxlength="36" autocomplete="off" /></div>
              <div class="field"><label for="ejecutadoPor">Ejecutado por (UUID)</label><input id="ejecutadoPor" formControlName="ejecutadoPor" maxlength="36" autocomplete="off" /></div>
            </div>
            <p class="field-help">El usuario que ejecuta el pago debe ser distinto del usuario que lo aprobó.</p>
            <div class="actions"><button type="submit" class="button" [disabled]="form.invalid || ocupado()">Guardar</button><button type="button" class="button secondary" (click)="cancelar()">Cancelar</button></div>
          </form>
        }

        @if (cargando()) { <p role="status">Cargando pagos…</p> } @else if (pagos().length === 0) { <p class="empty">No hay pagos registrados.</p> } @else {
          <div class="table-scroll" role="region" aria-label="Pagos a proveedores" tabindex="0">
            <table>
              <thead><tr><th>Pago</th><th>Proveedor</th><th>Factura</th><th>Fecha</th><th>Monto</th><th>Método</th><th>Estado</th><th>Aprobado por</th><th>Ejecutado por</th><th>Acciones</th></tr></thead>
              <tbody>
                @for (pago of pagos(); track pago.id) {
                  <tr>
                    <th scope="row">{{ pago.numeroPago }}</th>
                    <td>{{ nombreProveedor(pago.proveedorId) }}</td>
                    <td>{{ numeroFactura(pago.facturaId) }}</td>
                    <td>{{ pago.fechaPago | date:'mediumDate' }}</td>
                    <td>{{ pago.monto | currency:pago.moneda:'symbol-narrow':'1.2-4' }}</td>
                    <td>{{ pago.metodoPago }}</td>
                    <td>{{ pago.estado }}</td>
                    <td class="uuid">{{ pago.aprobadoPor }}</td>
                    <td class="uuid">{{ pago.ejecutadoPor || '—' }}</td>
                    <td><button type="button" class="text" (click)="editar(pago)" [disabled]="ocupado()">Modificar</button><button type="button" class="text danger" (click)="eliminar(pago)" [disabled]="ocupado()">Eliminar</button></td>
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
    :host{display:block;min-height:calc(100vh - 76px);color:#172b4d;background:#f4f7fb;font-family:"Segoe UI",sans-serif}.page{width:min(1280px,calc(100% - 40px));margin:auto;padding:38px 0 64px}.page-header,.heading,.actions{display:flex;align-items:center;justify-content:space-between;gap:12px}.eyebrow{margin:0 0 8px;color:#1d4ed8;font-size:12px;font-weight:700;text-transform:uppercase}h1,h2,h3{margin:0}.page-header{margin-bottom:20px}.panel{border:1px solid #dbe4f0;border-radius:12px;padding:22px;background:#fff}.form{margin:18px 0;padding:18px;border:1px solid #dbe4f0;border-radius:10px;background:#f8fafc}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin:16px 0}.field{display:grid;gap:6px}.field-help{color:#52637a;font-size:12px}label{font-size:13px;font-weight:700}input,select{min-height:42px;box-sizing:border-box;width:100%;border:1px solid #aab7c8;border-radius:6px;padding:8px 10px;font:inherit}.button{min-height:40px;border:1px solid #1d4ed8;border-radius:6px;padding:8px 13px;color:#fff;background:#1d4ed8;font-weight:700;text-decoration:none;cursor:pointer}.button.secondary{color:#1d4ed8;background:#fff;border-color:#c5d0df}.text{border:0;padding:4px;color:#1d4ed8;background:transparent;font-weight:700;cursor:pointer}.text.danger{color:#991b1b}.table-scroll{overflow:auto;margin-top:18px}table{width:100%;border-collapse:collapse}th,td{border-bottom:1px solid #e2e8f0;padding:11px 9px;text-align:left}th{background:#f8fafc}.uuid{max-width:180px;font-family:Consolas,"Courier New",monospace;font-size:11px;overflow-wrap:anywhere}.notice,.empty{color:#52637a}.error{color:#991b1b}.provider-search-field{position:relative}.provider-suggestions{position:absolute;z-index:20;top:72px;right:0;left:0;max-height:220px;margin:0;padding:4px;overflow:auto;border:1px solid #aab7c8;border-radius:6px;background:#fff;box-shadow:0 10px 24px rgb(30 64 175 / 14%);list-style:none}.provider-suggestions li{display:grid;gap:3px;padding:9px 10px;border-radius:4px;cursor:pointer}.provider-suggestions li:hover{background:#edf4ff}.provider-suggestions span,.provider-empty{color:#52637a;font-size:12px}button:disabled{opacity:.65;cursor:not-allowed}button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid #1d4ed8;outline-offset:2px}@media(max-width:720px){.page{width:min(100% - 24px,1280px)}.page-header,.heading{align-items:flex-start;flex-direction:column}.grid{grid-template-columns:1fr}}
  `,
})
export class PagosProveedorComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(PagoService);
  private readonly empresaService = inject(EmpresaService);
  private readonly proveedorService = inject(ProveedorService);
  private readonly facturaService = inject(FacturaProveedorService);
  private readonly authService = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);

  readonly pagos = signal<PagoProveedor[]>([]);
  readonly empresas = signal<Empresa[]>([]);
  readonly proveedores = signal<Proveedor[]>([]);
  readonly facturas = signal<FacturaProveedor[]>([]);
  readonly facturasFiltradas = signal<FacturaProveedor[]>([]);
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
    numeroPago: ['', [Validators.required, Validators.maxLength(50)]],
    proveedorId: [0, [Validators.required, Validators.min(1)]],
    facturaId: [''],
    fechaPago: ['', Validators.required],
    monto: [0.0001, [Validators.required, Validators.min(0.0001)]],
    moneda: ['MXN', Validators.required],
    metodoPago: ['TRANSFERENCIA' as MetodoPagoProveedor, Validators.required],
    referencia: ['', Validators.maxLength(100)],
    estado: ['PENDIENTE' as EstadoPago, Validators.required],
    aprobadoPor: ['', [Validators.required, Validators.pattern(UUID_PATTERN)]],
    ejecutadoPor: ['', Validators.pattern(UUID_PATTERN)],
  });

  ngOnInit(): void {
    this.cargar();
    this.empresaService.listar().subscribe({
      next: (items) => {
        const activas = items.filter((item) => item.activo);
        this.empresas.set(activas);
        const empresaId = this.authService.currentUser()?.empresaId;
        if (empresaId && activas.some((item) => item.id === empresaId)) this.form.controls.empresaId.setValue(empresaId);
        this.filtrarFacturas();
      },
      error: () => this.empresas.set([]),
    });
    this.proveedorService.listar().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (items) => { this.proveedores.set(items); this.sugerenciasProveedor.set(items); },
      error: () => this.proveedores.set([]),
    });
    this.facturaService.listar().subscribe({
      next: (items) => { this.facturas.set(items); this.filtrarFacturas(); },
      error: () => this.facturas.set([]),
    });

    this.busquedaProveedor.valueChanges.pipe(
      map((termino) => termino.trim()), debounceTime(300), distinctUntilChanged(),
      tap((termino) => {
        if (!termino) { this.form.controls.proveedorId.setValue(0); this.sugerenciasProveedorAbiertas.set(false); this.sugerenciasProveedor.set([]); return; }
        this.sugerenciasProveedorAbiertas.set(true);
      }),
      switchMap((termino) => termino ? this.proveedorService.buscarPredictivo(termino).pipe(catchError(() => of([]))) : of([])),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe((items) => { this.sugerenciasProveedor.set(items); this.sugerenciasProveedorAbiertas.set(this.busquedaProveedor.value.trim().length > 0); });
  }

  cargar(): void {
    this.cargando.set(true); this.error.set('');
    this.service.listar().subscribe({
      next: (items) => { this.pagos.set(items); this.cargando.set(false); },
      error: (error: unknown) => { this.error.set(this.errorMessage(error, 'No se pudieron cargar los pagos.')); this.cargando.set(false); },
    });
  }

  nuevoPago(): void {
    this.editandoId.set(null); this.busquedaProveedor.setValue('', { emitEvent: false });
    const empresaId = this.authService.currentUser()?.empresaId ?? '';
    const aprobadoPor = this.authService.currentUser()?.usuarioUuid ?? '';
    this.form.reset({
      empresaId: this.empresas().some((item) => item.id === empresaId) ? empresaId : '',
      numeroPago: '', proveedorId: 0, facturaId: '', fechaPago: '', monto: 0.0001,
      moneda: 'MXN', metodoPago: 'TRANSFERENCIA', referencia: '', estado: 'PENDIENTE', aprobadoPor, ejecutadoPor: '',
    });
    this.filtrarFacturas(); this.sugerenciasProveedorAbiertas.set(false); this.formVisible.set(true); this.mensaje.set('');
  }

  editar(pago: PagoProveedor): void {
    this.editandoId.set(pago.id);
    const proveedor = this.proveedores().find((item) => item.idProveedor === pago.proveedorId);
    this.busquedaProveedor.setValue(proveedor?.nombre ?? `Proveedor #${pago.proveedorId}`, { emitEvent: false });
    this.form.reset({
      empresaId: pago.empresaId, numeroPago: pago.numeroPago, proveedorId: pago.proveedorId, facturaId: pago.facturaId ?? '',
      fechaPago: pago.fechaPago?.slice(0, 10), monto: pago.monto, moneda: pago.moneda, metodoPago: pago.metodoPago,
      referencia: pago.referencia ?? '', estado: pago.estado, aprobadoPor: pago.aprobadoPor, ejecutadoPor: pago.ejecutadoPor ?? '',
    });
    this.filtrarFacturas(); this.sugerenciasProveedorAbiertas.set(false); this.formVisible.set(true); this.mensaje.set('');
  }

  cancelar(): void { this.formVisible.set(false); this.editandoId.set(null); }

  guardar(): void {
    if (this.form.invalid || this.ocupado()) { this.form.markAllAsTouched(); return; }
    const v = this.form.getRawValue();
    const ejecutadoPor = v.ejecutadoPor.trim() || null;
    if (ejecutadoPor && ejecutadoPor === v.aprobadoPor.trim()) {
      this.error.set('El usuario que ejecuta el pago debe ser distinto del usuario que lo aprobó.');
      return;
    }

    const request: PagoProveedorRequest = {
      empresaId: v.empresaId,
      numeroPago: v.numeroPago.trim(),
      proveedorId: v.proveedorId,
      facturaId: v.facturaId || null,
      fechaPago: v.fechaPago,
      monto: v.monto,
      moneda: v.moneda,
      metodoPago: v.metodoPago,
      referencia: v.referencia.trim() || null,
      estado: v.estado,
      aprobadoPor: v.aprobadoPor.trim(),
      ejecutadoPor,
    };

    this.guardando.set(true); this.ocupado.set(true); this.error.set('');
    const id = this.editandoId();
    const operation = id ? this.service.actualizar(id, request) : this.service.crear(request);
    operation.subscribe({
      next: () => { this.guardando.set(false); this.ocupado.set(false); this.cancelar(); this.mensaje.set(id ? 'Pago actualizado.' : 'Pago creado.'); this.cargar(); },
      error: (error: unknown) => { this.guardando.set(false); this.ocupado.set(false); this.error.set(this.errorMessage(error, 'No se pudo guardar el pago.')); },
    });
  }

  eliminar(pago: PagoProveedor): void {
    if (!confirm(`¿Eliminar el pago ${pago.numeroPago}?`)) return;
    this.ocupado.set(true); this.error.set('');
    this.service.eliminar(pago.id).subscribe({
      next: () => { this.ocupado.set(false); this.mensaje.set('Pago eliminado.'); this.cargar(); },
      error: (error: unknown) => { this.ocupado.set(false); this.error.set(this.errorMessage(error, 'No se pudo eliminar el pago.')); },
    });
  }

  filtrarFacturas(): void {
    const empresaId = this.form.controls.empresaId.value;
    const proveedorId = this.form.controls.proveedorId.value;
    this.facturasFiltradas.set(this.facturas().filter((factura) =>
      factura.empresaId === empresaId && (!proveedorId || factura.proveedorId === proveedorId)));
  }

  seleccionarProveedor(proveedor: Proveedor): void {
    this.busquedaProveedor.setValue(proveedor.nombre, { emitEvent: false });
    this.form.patchValue({ proveedorId: proveedor.idProveedor, facturaId: '' });
    this.sugerenciasProveedorAbiertas.set(false); this.filtrarFacturas();
  }

  nombreProveedor(id: number): string {
    return this.proveedores().find((proveedor) => proveedor.idProveedor === id)?.nombre ?? `Proveedor #${id}`;
  }

  numeroFactura(id: string | null): string {
    return id ? this.facturas().find((factura) => factura.id === id)?.numeroFactura ?? `Factura #${id}` : 'Sin factura';
  }

  private errorMessage(error: unknown, fallback: string): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) return 'No fue posible conectar con el servidor.';
      if (error.status === 403) return 'Tu rol no tiene permiso para realizar esta acción.';
      if (error.status === 409) return 'El número de pago ya existe en la empresa.';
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
