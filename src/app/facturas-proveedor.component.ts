import { CurrencyPipe, DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, debounceTime, distinctUntilChanged, map, of, switchMap, tap } from 'rxjs';
import { Empresa, EmpresaService } from './services/empresa.service';
import { FacturaProveedor, FacturaProveedorRequest, FacturaProveedorService } from './services/factura-proveedor.service';
import { Proveedor } from './models/proveedor.model';
import { ProveedorService } from './services/proveedor.service';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-facturas-proveedor',
  imports: [CurrencyPipe, DatePipe, ReactiveFormsModule, RouterLink],
  template: `
    <main class="page">
      <header class="page-header">
        <div><p class="eyebrow">Cuentas por pagar</p><h1>Facturas de proveedor</h1><p>Registro y seguimiento de facturas recibidas.</p></div>
        <a routerLink="/contabilidad/cuentas-por-pagar" class="button secondary">Volver a cuentas por pagar</a>
      </header>
      @if (mensaje()) { <p class="notice" role="status">{{ mensaje() }}</p> }
      @if (error()) { <p class="error" role="alert">{{ error() }}</p> }

      <section class="panel">
        <div class="heading"><h2>Facturas registradas</h2><button type="button" class="button" (click)="nuevaFactura()" [disabled]="ocupado()">Nueva factura</button></div>
        @if (formVisible()) {
          <form class="form" [formGroup]="form" (ngSubmit)="guardar()">
            <h3>{{ editandoId() ? 'Modificar factura' : 'Registrar factura' }}</h3>
            <div class="grid">
              <div class="field"><label for="empresaId">Empresa *</label><select id="empresaId" formControlName="empresaId"><option value="" disabled>Selecciona una empresa</option>@for (e of empresas(); track e.id) { <option [value]="e.id">{{ e.razonSocial }}</option> }</select></div>
              <div class="field"><label for="numeroFactura">Número de factura *</label><input id="numeroFactura" formControlName="numeroFactura" maxlength="50" /></div>
              <div class="field provider-search-field">
                <label for="busquedaProveedor">Proveedor (ID o nombre) *</label>
                <input
                  id="busquedaProveedor"
                  [formControl]="busquedaProveedor"
                  type="search"
                  role="combobox"
                  aria-autocomplete="list"
                  aria-controls="sugerencias-proveedor"
                  [attr.aria-expanded]="sugerenciasProveedorAbiertas()"
                  placeholder="Escribe el nombre o ID del proveedor"
                  autocomplete="off"
                />
                <input type="hidden" formControlName="proveedorId" />

                @if (sugerenciasProveedorAbiertas()) {
                  <ul id="sugerencias-proveedor" class="provider-suggestions" role="listbox" aria-label="Proveedores encontrados">
                    @for (proveedor of sugerenciasProveedor(); track proveedor.idProveedor) {
                      <li role="option" (click)="seleccionarProveedor(proveedor)">
                        <strong>{{ proveedor.nombre }}</strong>
                        <span>ID: {{ proveedor.idProveedor }}</span>
                      </li>
                    } @empty {
                      <li class="provider-empty" role="option" aria-disabled="true">No se encontraron proveedores.</li>
                    }
                  </ul>
                }
                @if (buscandoProveedor()) {
                  <p class="provider-status" role="status">Buscando proveedores…</p>
                }
              </div>
              <div class="field"><label for="fechaFactura">Fecha factura *</label><input id="fechaFactura" type="date" formControlName="fechaFactura" /></div>
              <div class="field"><label for="fechaVencimiento">Fecha vencimiento *</label><input id="fechaVencimiento" type="date" formControlName="fechaVencimiento" /></div>
              <div class="field"><label for="moneda">Moneda *</label><select id="moneda" formControlName="moneda"><option value="MXN">MXN</option><option value="USD">USD</option><option value="EUR">EUR</option></select></div>
              <div class="field"><label for="ordenCompraId">Orden de compra</label><input id="ordenCompraId" formControlName="ordenCompraId" /></div>
              <div class="field"><label for="recepcionId">Recepción</label><input id="recepcionId" formControlName="recepcionId" /></div>
              <div class="field"><label for="montoNeto">Monto neto *</label><input id="montoNeto" type="number" min="0" step="0.0001" formControlName="montoNeto" /></div>
              <div class="field"><label for="montoImpuestos">Impuestos *</label><input id="montoImpuestos" type="number" min="0" step="0.0001" formControlName="montoImpuestos" /></div>
              <div class="field"><label for="montoTotal">Monto total *</label><input id="montoTotal" type="number" min="0" step="0.0001" formControlName="montoTotal" /></div>
            </div>
            <div class="actions"><button type="submit" class="button" [disabled]="form.invalid || guardando()">Guardar</button><button type="button" class="button secondary" (click)="cancelar()">Cancelar</button></div>
          </form>
        }
        @if (cargando()) { <p role="status">Cargando facturas…</p> } @else if (facturas().length === 0) { <p class="empty">No hay facturas registradas.</p> } @else {
          <div class="table-scroll" role="region" aria-label="Facturas registradas" tabindex="0">
            <table><thead><tr><th>Factura</th><th>Proveedor</th><th>Emisión</th><th>Vencimiento</th><th>Total</th><th>Pagado</th><th>Saldo</th><th>Conciliación</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>
              @for (f of facturas(); track f.id) { <tr><th scope="row">{{ f.numeroFactura }}</th><td>{{ nombreProveedor(f.proveedorId) }}</td><td>{{ f.fechaFactura | date:'mediumDate' }}</td><td>{{ f.fechaVencimiento | date:'mediumDate' }}</td><td>{{ f.montoTotal | currency:f.moneda:'symbol-narrow':'1.2-4' }}</td><td>{{ f.montoPagado | currency:f.moneda:'symbol-narrow':'1.2-4' }}</td><td>{{ f.saldoPendiente | currency:f.moneda:'symbol-narrow':'1.2-4' }}</td><td>{{ f.estadoConciliacion }}</td><td>{{ f.estado }}</td><td><button type="button" class="text" (click)="editar(f)" [disabled]="ocupado()">Modificar</button><button type="button" class="text danger" (click)="eliminar(f)" [disabled]="ocupado()">Eliminar</button></td></tr> }
            </tbody></table>
          </div>
        }
      </section>
    </main>
  `,
  styles: `
    :host{display:block;min-height:calc(100vh - 76px);color:#172b4d;background:#f4f7fb;font-family:"Segoe UI",sans-serif}.page{width:min(1280px,calc(100% - 40px));margin:auto;padding:38px 0 64px}.page-header,.heading,.actions{display:flex;align-items:center;justify-content:space-between;gap:12px}.eyebrow{margin:0 0 8px;color:#1d4ed8;font-size:12px;font-weight:700;text-transform:uppercase}h1,h2,h3{margin:0}.page-header{margin-bottom:20px}.panel{border:1px solid #dbe4f0;border-radius:12px;padding:22px;background:#fff}.form{margin:18px 0;padding:18px;border:1px solid #dbe4f0;border-radius:10px;background:#f8fafc}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin:16px 0}.field{display:grid;gap:6px}label{font-size:13px;font-weight:700}input,select{min-height:42px;box-sizing:border-box;width:100%;border:1px solid #aab7c8;border-radius:6px;padding:8px 10px;font:inherit}.button{min-height:40px;border:1px solid #1d4ed8;border-radius:6px;padding:8px 13px;color:#fff;background:#1d4ed8;font-weight:700;text-decoration:none;cursor:pointer}.button.secondary{color:#1d4ed8;background:#fff;border-color:#c5d0df}.text{border:0;padding:4px;color:#1d4ed8;background:transparent;font-weight:700;cursor:pointer}.text.danger{color:#991b1b}.table-scroll{overflow:auto;margin-top:18px}table{width:100%;border-collapse:collapse}th,td{border-bottom:1px solid #e2e8f0;padding:11px 9px;text-align:left}th{background:#f8fafc}.notice,.empty{color:#52637a}.error{color:#991b1b}button:disabled{opacity:.65;cursor:not-allowed}button:focus-visible,a:focus-visible,input:focus-visible,select:focus-visible{outline:3px solid #1d4ed8;outline-offset:2px}@media(max-width:720px){.page{width:min(100% - 24px,1280px)}.page-header,.heading{align-items:flex-start;flex-direction:column}.grid{grid-template-columns:1fr}}.provider-search-field{position:relative}.provider-suggestions{position:absolute;z-index:20;top:72px;right:0;left:0;max-height:220px;margin:0;padding:4px;overflow:auto;border:1px solid #aab7c8;border-radius:6px;background:#fff;box-shadow:0 10px 24px rgb(30 64 175 / 14%);list-style:none}.provider-suggestions li{display:grid;gap:3px;padding:9px 10px;border-radius:4px;cursor:pointer}.provider-suggestions li:hover{background:#edf4ff}.provider-suggestions span,.provider-empty,.provider-status{color:#52637a;font-size:12px}.provider-status{margin:4px 0 0}
  `,
})
export class FacturasProveedorComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(FacturaProveedorService);
  private readonly empresaService = inject(EmpresaService);
  private readonly proveedorService = inject(ProveedorService);
  private readonly authService = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);

  readonly facturas = signal<FacturaProveedor[]>([]);
  readonly empresas = signal<Empresa[]>([]);
  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly ocupado = signal(false);
  readonly formVisible = signal(false);
  readonly editandoId = signal<string | null>(null);
  readonly mensaje = signal('');
  readonly error = signal('');
  readonly busquedaProveedor = new FormControl('', { nonNullable: true });
  readonly sugerenciasProveedor = signal<Proveedor[]>([]);
  readonly sugerenciasProveedorAbiertas = signal(false);
  readonly buscandoProveedor = signal(false);
  readonly proveedores = signal<Proveedor[]>([]);

  readonly form = this.fb.nonNullable.group({
    empresaId: ['', Validators.required],
    numeroFactura: ['', [Validators.required, Validators.maxLength(50)]],
    proveedorId: [0, [Validators.required, Validators.min(1)]],
    fechaFactura: ['', Validators.required],
    fechaVencimiento: ['', Validators.required],
    moneda: ['MXN', Validators.required],
    ordenCompraId: [''],
    recepcionId: [''],
    montoNeto: [0, [Validators.required, Validators.min(0)]],
    montoImpuestos: [0, [Validators.required, Validators.min(0)]],
    montoTotal: [0, [Validators.required, Validators.min(0)]],
  });

  ngOnInit(): void {
    this.cargar();
    this.empresaService.listar().subscribe({
      next: (items) => {
        const activas = items.filter((empresa) => empresa.activo);
        this.empresas.set(activas);

        const empresaId = this.authService.currentUser()?.empresaId;
        if (empresaId && activas.some((empresa) => empresa.id === empresaId)) {
          this.form.controls.empresaId.setValue(empresaId);
        }
      },
      error: () => this.empresas.set([]),
    });
    this.proveedorService.listar()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (items) => {
          this.proveedores.set(items);
          this.sugerenciasProveedor.set(items);
        },
        error: () => {
          this.proveedores.set([]);
          this.sugerenciasProveedor.set([]);
        },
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
          this.buscandoProveedor.set(false);
          return;
        }
        this.sugerenciasProveedorAbiertas.set(true);
        this.buscandoProveedor.set(true);
      }),
      switchMap((termino) => {
        if (!termino) return of([]);
        return this.proveedorService.buscarPredictivo(termino).pipe(
          catchError(() => of([])),
        );
      }),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe((proveedores) => {
      this.sugerenciasProveedor.set(proveedores);
      this.buscandoProveedor.set(false);
      this.sugerenciasProveedorAbiertas.set(this.busquedaProveedor.value.trim().length > 0);
    });
  }
  cargar(){this.cargando.set(true);this.error.set('');this.service.listar().subscribe({next:v=>{this.facturas.set(v);this.cargando.set(false)},error:e=>{this.error.set(this.errorMessage(e,'No se pudieron cargar las facturas.'));this.cargando.set(false)}})}
  nuevaFactura(): void {
    this.editandoId.set(null);
    this.busquedaProveedor.setValue('', { emitEvent: false });
    const empresaId = this.authService.currentUser()?.empresaId ?? '';
    this.form.reset({
      empresaId: this.empresas().some((empresa) => empresa.id === empresaId) ? empresaId : '',
      numeroFactura: '', proveedorId: 0, fechaFactura: '', fechaVencimiento: '',
      moneda: 'MXN', ordenCompraId: '', recepcionId: '', montoNeto: 0,
      montoImpuestos: 0, montoTotal: 0,
    });
    this.sugerenciasProveedorAbiertas.set(false);
    this.formVisible.set(true);
    this.mensaje.set('');
  }
  editar(f:FacturaProveedor){this.editandoId.set(f.id);const proveedor=this.proveedores().find((item)=>item.idProveedor===f.proveedorId);this.busquedaProveedor.setValue(proveedor?.nombre??`Proveedor #${f.proveedorId}`,{emitEvent:false});this.form.reset({empresaId:f.empresaId,numeroFactura:f.numeroFactura,proveedorId:f.proveedorId,fechaFactura:f.fechaFactura?.slice(0,10),fechaVencimiento:f.fechaVencimiento?.slice(0,10),moneda:f.moneda,ordenCompraId:f.ordenCompraId??'',recepcionId:f.recepcionId??'',montoNeto:f.montoNeto,montoImpuestos:f.montoImpuestos,montoTotal:f.montoTotal});this.sugerenciasProveedorAbiertas.set(false);this.formVisible.set(true);this.mensaje.set('')}
  cancelar(){this.formVisible.set(false);this.editandoId.set(null)}
  guardar(): void {
    if (this.form.invalid || this.guardando()) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();
    if (v.fechaVencimiento < v.fechaFactura) {
      this.error.set('La fecha de vencimiento no puede ser anterior a la fecha de la factura.');
      return;
    }

    if (!isUuid(v.empresaId)) {
      this.error.set('Selecciona una empresa válida. El identificador de la empresa no tiene formato UUID.');
      return;
    }

    if (v.ordenCompraId.trim() && !isUuid(v.ordenCompraId.trim())) {
      this.error.set('La orden de compra debe contener un UUID válido o dejarse vacía.');
      return;
    }

    if (v.recepcionId.trim() && !isUuid(v.recepcionId.trim())) {
      this.error.set('La recepción debe contener un UUID válido o dejarse vacía.');
      return;
    }

    this.guardando.set(true);
    this.ocupado.set(true);
    this.authService.refreshUserContext().subscribe({
      next: (usuario) => {
        const creadoPor = usuario?.usuarioId;
        if (!creadoPor || creadoPor < 1) {
          this.error.set('La sesión no proporciona el identificador numérico del usuario. Vuelve a iniciar sesión.');
          this.guardando.set(false);
          this.ocupado.set(false);
          return;
        }

        this.crearFactura(v, creadoPor);
      },
      error: () => {
        this.error.set('No fue posible resolver el usuario de la sesión. Vuelve a iniciar sesión.');
        this.guardando.set(false);
        this.ocupado.set(false);
      },
    });
  }
  private crearFactura(v: ReturnType<typeof this.form.getRawValue>, creadoPor: number): void {
    const r: FacturaProveedorRequest = {
      empresaId: v.empresaId,
      numeroFactura: v.numeroFactura.trim(),
      proveedorId: v.proveedorId,
      fechaFactura: v.fechaFactura,
      fechaVencimiento: v.fechaVencimiento,
      moneda: v.moneda,
      ordenCompraId: v.ordenCompraId.trim() || null,
      recepcionId: v.recepcionId.trim() || null,
      montoNeto: v.montoNeto,
      montoImpuestos: v.montoImpuestos,
      montoTotal: v.montoTotal,
      creadoPor: creadoPor,
    };

    this.guardando.set(true);
    this.ocupado.set(true);
    const id = this.editandoId();
    const op = id ? this.service.actualizar(id, r) : this.service.crear(r);
    op.subscribe({
      next: () => {
        this.guardando.set(false);
        this.ocupado.set(false);
        this.cancelar();
        this.mensaje.set(id ? 'Factura actualizada.' : 'Factura creada.');
        this.cargar();
      },
      error: (error: unknown) => {
        this.guardando.set(false);
        this.ocupado.set(false);
        this.error.set(this.errorMessage(error, 'No se pudo guardar la factura.'));
      },
    });
  }
  eliminar(f:FacturaProveedor){if(!confirm(`¿Eliminar la factura ${f.numeroFactura}?`))return;this.ocupado.set(true);this.service.eliminar(f.id).subscribe({next:()=>{this.ocupado.set(false);this.mensaje.set('Factura eliminada.');this.cargar()},error:e=>{this.ocupado.set(false);this.error.set(this.errorMessage(e,'No se pudo eliminar la factura.'))}})}
  seleccionarProveedor(proveedor: Proveedor): void {
    this.busquedaProveedor.setValue(proveedor.nombre, { emitEvent: false });
    this.form.patchValue({ proveedorId: proveedor.idProveedor });
    this.sugerenciasProveedorAbiertas.set(false);
  }

  nombreProveedor(id: number): string {
    return this.proveedores().find((proveedor) => proveedor.idProveedor === id)?.nombre
      ?? `Proveedor #${id}`;
  }
  private errorMessage(e: unknown, fallback: string): string {
    if (e instanceof HttpErrorResponse) {
      if (e.status === 0) return 'No fue posible conectar con el servidor.';
      if (e.status === 403) return 'Tu rol no tiene permiso para realizar esta acción.';
      if (e.status === 409) return 'Ya existe una factura con ese número para el proveedor y empresa.';

      const body = e.error;
      if (typeof body === 'string' && body.trim()) return body;
      if (body && typeof body === 'object') {
        const record = body as Record<string, unknown>;
        for (const key of ['message', 'error', 'detail']) {
          const value = record[key];
          if (typeof value === 'string' && value.trim()) return value;
        }
      }
      return `${fallback} (HTTP ${e.status})`;
    }
    return fallback;
  }
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value.trim());
}
