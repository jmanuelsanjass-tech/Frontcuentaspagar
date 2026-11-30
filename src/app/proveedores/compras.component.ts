import { Component, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Compra, CompraRequest, DetalleCompra, DetalleCompraRequest, EstatusCompra, MetodoPagoCompra } from '../models/compra.model';
import { ProductoResponse, ProductoService } from '../services/producto.service';
import { Proveedor } from '../models/proveedor.model';
import { ProveedorService } from '../services/proveedor.service';
import { CompraService } from '../services/compra.service';

@Component({
  selector: 'app-compras',
  imports: [CurrencyPipe, ReactiveFormsModule, RouterLink],
  template: `
    <main class="page">
      <header class="page-header">
        <div><p class="eyebrow">Proveedores</p><h1>Compras</h1><p class="description">Registra compras y administra sus partidas de productos.</p></div>
        <div class="header-actions">
          <button type="button" class="button primary" (click)="nuevaCompra()">Nueva compra</button>
          <a routerLink="/proveedores" class="button secondary">Volver a proveedores</a>
        </div>
      </header>

      @if (mensaje()) { <p class="notice" role="status">{{ mensaje() }}</p> }
      @if (error()) { <p class="notice error" role="alert">{{ error() }}</p> }

      @if (editorCompra()) {
        <section class="panel" aria-labelledby="form-compra-heading">
          <h2 id="form-compra-heading">{{ compraEditandoId() === null ? 'Registrar compra' : 'Editar compra ' + folioEditando() }}</h2>
          <form [formGroup]="compraForm" (ngSubmit)="guardarCompra()" novalidate>
            <div class="form-grid">
              <div class="field"><label for="folioCompra">Folio <span aria-hidden="true">*</span></label><input id="folioCompra" maxlength="30" formControlName="folioCompra" required /></div>
              <div class="field"><label for="proveedorCompra">Proveedor <span aria-hidden="true">*</span></label><select id="proveedorCompra" formControlName="idProveedor" required><option [ngValue]="0" disabled>Selecciona proveedor</option>@for (proveedor of proveedores(); track proveedor.idProveedor) { <option [ngValue]="proveedor.idProveedor">{{ proveedor.nombre }}</option> }</select></div>
              <div class="field"><label for="fechaCompra">Fecha de compra <span aria-hidden="true">*</span></label><input id="fechaCompra" type="date" formControlName="fechaCompra" required /></div>
              <div class="field"><label for="metodoPago">Método de pago</label><select id="metodoPago" formControlName="metodoPago">@for (metodo of metodosPago; track metodo) { <option [value]="metodo">{{ metodo }}</option> }</select></div>
              <div class="field"><label for="estatusCompra">Estatus</label><select id="estatusCompra" formControlName="estatus">@for (estatus of estatuses; track estatus) { <option [value]="estatus">{{ estatus }}</option> }</select></div>
              <div class="field"><label for="subtotalCompra">Subtotal</label><input id="subtotalCompra" type="number" formControlName="subtotal" readonly /></div>
              <div class="field"><label for="ivaCompra">IVA</label><input id="ivaCompra" type="number" min="0" step="0.01" formControlName="iva" (input)="recalcularTotal()" /></div>
              <div class="field"><label for="totalCompra">Total</label><input id="totalCompra" type="number" formControlName="total" readonly /></div>
              <div class="field full-width"><label for="observacionesCompra">Observaciones</label><textarea id="observacionesCompra" rows="3" formControlName="observaciones"></textarea></div>
            </div>
            @if (compraForm.invalid && compraForm.touched) { <p class="field-error" role="alert">Revisa folio, proveedor y fecha de compra.</p> }
            <div class="form-actions">
              <button type="button" class="button secondary" [disabled]="guardando()" (click)="cancelarEdicion()">Cancelar</button>
              <button type="submit" class="button primary" [disabled]="guardando()">{{ guardando() ? 'Guardando…' : 'Guardar compra' }}</button>
            </div>
          </form>

          @if (compraSeleccionada(); as compra) {
            <section class="details" aria-labelledby="detalle-heading">
              <div class="section-heading"><div><h3 id="detalle-heading">Partidas de {{ compra.folioCompra }}</h3><p>Agrega los productos comprados y su costo unitario.</p></div><strong>Total: {{ compra.total | currency:'MXN':'symbol-narrow':'1.2-2' }}</strong></div>
              <form class="line-form" [formGroup]="detalleForm" (ngSubmit)="guardarDetalle()" novalidate>
                <div class="field"><label for="productoDetalle">Producto <span aria-hidden="true">*</span></label><select id="productoDetalle" formControlName="idProducto" required><option [ngValue]="0" disabled>Selecciona producto</option>@for (producto of productos(); track producto.idProducto) { <option [ngValue]="producto.idProducto">{{ producto.nombre }} · #{{ producto.idProducto }}</option> }</select></div>
                <div class="field"><label for="cantidadDetalle">Cantidad</label><input id="cantidadDetalle" type="number" min="1" step="1" formControlName="cantidad" /></div>
                <div class="field"><label for="costoDetalle">Costo unitario</label><input id="costoDetalle" type="number" min="0.01" step="0.01" formControlName="costoUnitario" /></div>
                <div class="field"><label for="subtotalDetalle">Subtotal partida</label><input id="subtotalDetalle" type="text" [value]="subtotalDetalle() | currency:'MXN':'symbol-narrow':'1.2-2'" readonly /></div>
                <div class="line-actions"><button class="button primary" type="submit" [disabled]="detalleForm.invalid || guardando()">{{ detalleEditandoId() === null ? 'Agregar partida' : 'Guardar partida' }}</button>@if (detalleEditandoId() !== null) { <button type="button" class="button secondary" (click)="cancelarDetalle()">Cancelar edición</button> }</div>
              </form>
              @if (detalles().length === 0) { <p class="empty">Aún no hay partidas agregadas.</p> }
              @else { <div class="table-wrap"><table><thead><tr><th scope="col">Producto</th><th scope="col">Cantidad</th><th scope="col">Costo unitario</th><th scope="col">Subtotal</th><th scope="col">Acciones</th></tr></thead><tbody>@for (detalle of detalles(); track detalle.idDetalleCompra) { <tr><td>{{ nombreProducto(detalle.idProducto) }}</td><td>{{ detalle.cantidad }}</td><td>{{ detalle.costoUnitario | currency:'MXN':'symbol-narrow':'1.2-2' }}</td><td>{{ detalle.subtotal | currency:'MXN':'symbol-narrow':'1.2-2' }}</td><td class="actions"><button type="button" (click)="editarDetalle(detalle)">Editar</button>@if (confirmarEliminarDetalle() === detalle.idDetalleCompra) { <button type="button" class="danger" [disabled]="guardando()" (click)="eliminarDetalle(detalle)">Confirmar</button><button type="button" (click)="confirmarEliminarDetalle.set(null)">Cancelar</button> } @else { <button type="button" class="danger" (click)="confirmarEliminarDetalle.set(detalle.idDetalleCompra)">Eliminar</button> }</td></tr> }</tbody></table></div> }
            </section>
          }
        </section>
      }

      <section class="panel" aria-labelledby="compras-heading">
        <div class="section-heading"><div><h2 id="compras-heading">Compras registradas</h2><p>Consulta, edita y administra las compras a proveedores.</p></div></div>
        @if (cargando()) { <p class="empty" role="status">Cargando compras…</p> }
        @else if (compras().length === 0) { <p class="empty">No hay compras registradas.</p> }
        @else { <div class="table-wrap"><table><thead><tr><th scope="col">Acciones</th><th scope="col">Folio</th><th scope="col">Proveedor</th><th scope="col">Fecha</th><th scope="col">Subtotal</th><th scope="col">IVA</th><th scope="col">Total</th><th scope="col">Método</th><th scope="col">Estatus</th></tr></thead><tbody>@for (compra of compras(); track compra.idCompra) { <tr><td class="actions"><button type="button" (click)="verDetalle(compra)">Partidas</button><button type="button" (click)="editarCompra(compra)">Editar</button>@if (confirmarEliminarCompra() === compra.idCompra) { <button type="button" class="danger" [disabled]="guardando()" (click)="eliminarCompra(compra)">Confirmar</button><button type="button" (click)="confirmarEliminarCompra.set(null)">Cancelar</button> } @else { <button type="button" class="danger" (click)="confirmarEliminarCompra.set(compra.idCompra)">Eliminar</button> }</td><td>{{ compra.folioCompra }}</td><td>{{ nombreProveedor(compra.idProveedor) }}</td><td>{{ compra.fechaCompra }}</td><td>{{ compra.subtotal | currency:'MXN':'symbol-narrow':'1.2-2' }}</td><td>{{ compra.iva | currency:'MXN':'symbol-narrow':'1.2-2' }}</td><td><strong>{{ compra.total | currency:'MXN':'symbol-narrow':'1.2-2' }}</strong></td><td>{{ compra.metodoPago }}</td><td><span class="badge" [class.cancelled]="compra.estatus === 'CANCELADA'">{{ compra.estatus }}</span></td></tr> }</tbody></table></div> }
      </section>
    </main>
  `,
  styles: `
    :host { display:block; min-height:100vh; color:#172b4d; background:#f4f7fb; font-family:"Segoe UI",sans-serif; }
    .page { width:min(1280px,calc(100% - 36px)); margin:0 auto; padding:40px 0 64px; }
    .page-header,.section-heading { display:flex; align-items:center; justify-content:space-between; gap:18px; }
    .page-header { margin-bottom:22px; } .header-actions { display:flex; flex-wrap:wrap; gap:10px; }
    .eyebrow { margin:0 0 6px; color:#1d4ed8; font-size:12px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; }
    h1 { margin:0; font-size:clamp(28px,4vw,36px); } h2 { margin:0; font-size:20px; } h3 { margin:0; font-size:17px; }
    .description,.section-heading p { margin:6px 0 0; color:#52637a; line-height:1.5; }
    .panel { margin-bottom:18px; padding:22px; border:1px solid #dbe4f0; border-radius:12px; background:#fff; }
    .section-heading { margin-bottom:18px; } .button { display:inline-flex; min-height:40px; align-items:center; justify-content:center; padding:0 13px; border:1px solid transparent; border-radius:6px; font:inherit; font-weight:650; text-decoration:none; cursor:pointer; }
    .primary { color:white; background:#1d4ed8; } .secondary { border-color:#cbd5e1; color:#172b4d; background:white; } .button:disabled { cursor:not-allowed; opacity:.6; }
    .form-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:15px; } .field { display:grid; gap:7px; align-content:start; }
    label { font-size:14px; font-weight:650; } input,select,textarea { box-sizing:border-box; width:100%; min-height:40px; padding:9px 11px; border:1px solid #c5d0df; border-radius:6px; color:#172b4d; background:#fff; font:inherit; }
    textarea { resize:vertical; } input:focus-visible,select:focus-visible,textarea:focus-visible,button:focus-visible,a:focus-visible { outline:3px solid #1d4ed8; outline-offset:2px; }
    .full-width { grid-column:1/-1; } .form-actions { display:flex; justify-content:flex-end; gap:10px; margin-top:18px; }
    .details { margin-top:24px; padding-top:20px; border-top:1px solid #dbe4f0; } .line-form { display:grid; grid-template-columns:2fr .7fr 1fr 1fr auto; align-items:end; gap:12px; margin:16px 0; }
    .line-actions { display:flex; flex-wrap:wrap; gap:8px; } .table-wrap { overflow:auto; max-height:60vh; border:1px solid #dbe4f0; border-radius:8px; }
    table { width:100%; border-collapse:collapse; text-align:left; white-space:nowrap; font-size:13px; } thead { position:sticky; top:0; color:#123b8a; background:#eaf1ff; }
    th,td { padding:11px 12px; border-bottom:1px solid #dbe4f0; } .actions { display:flex; flex-wrap:wrap; gap:9px; }
    .actions button { padding:3px 2px; border:0; color:#1d4ed8; background:transparent; font:inherit; font-weight:600; cursor:pointer; } .danger,.error { color:#a12622!important; }
    .badge { padding:4px 8px; border-radius:999px; color:#166534; background:#dcfce7; font-weight:700; } .badge.cancelled { color:#991b1b; background:#fee2e2; }
    .empty { margin:14px 0; color:#52637a; } .notice { margin:12px 0; color:#166534; } .notice.error,.field-error { color:#a12622; }
    @media(max-width:850px) { .page-header,.section-heading { align-items:flex-start; flex-direction:column; } .line-form { grid-template-columns:repeat(2,minmax(0,1fr)); } .form-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
    @media(max-width:520px) { .page { padding-top:28px; } .form-grid,.line-form { grid-template-columns:1fr; } .full-width { grid-column:auto; } .panel { padding:16px; } }
  `,
})
export class ComprasComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly compraService = inject(CompraService);
  private readonly proveedorService = inject(ProveedorService);
  private readonly productoService = inject(ProductoService);

  readonly metodosPago: MetodoPagoCompra[] = ['CONTADO', 'CREDITO', 'TRANSFERENCIA', 'TARJETA'];
  readonly estatuses: EstatusCompra[] = ['PENDIENTE', 'RECIBIDA', 'CANCELADA', 'PAGADA'];
  readonly compras = signal<Compra[]>([]);
  readonly proveedores = signal<Proveedor[]>([]);
  readonly productos = signal<ProductoResponse[]>([]);
  readonly detalles = signal<DetalleCompra[]>([]);
  readonly compraSeleccionada = signal<Compra | null>(null);
  readonly editorCompra = signal(false);
  readonly compraEditandoId = signal<number | null>(null);
  readonly folioEditando = signal('');
  readonly detalleEditandoId = signal<number | null>(null);
  readonly confirmarEliminarCompra = signal<number | null>(null);
  readonly confirmarEliminarDetalle = signal<number | null>(null);
  readonly cargando = signal(true);
  readonly guardando = signal(false);
  readonly mensaje = signal('');
  readonly error = signal('');

  readonly compraForm = this.formBuilder.nonNullable.group({
    folioCompra: ['', [Validators.required, Validators.maxLength(30)]],
    idProveedor: [0, [Validators.required, Validators.min(1)]],
    fechaCompra: [this.fechaHoy(), Validators.required],
    subtotal: [0, [Validators.required, Validators.min(0)]],
    iva: [0, [Validators.required, Validators.min(0)]],
    total: [0, [Validators.required, Validators.min(0)]],
    metodoPago: ['CREDITO' as MetodoPagoCompra, Validators.required],
    estatus: ['PENDIENTE' as EstatusCompra, Validators.required],
    observaciones: [''],
  });

  readonly detalleForm = this.formBuilder.nonNullable.group({
    idProducto: [0, [Validators.required, Validators.min(1)]],
    cantidad: [1, [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]],
    costoUnitario: [0, [Validators.required, Validators.min(0.01)]],
  });

  ngOnInit(): void {
    this.cargarCompras();
    this.proveedorService.listar().subscribe({
      next: (items) => this.proveedores.set(items),
      error: () => this.error.set('No se pudieron cargar los proveedores.'),
    });
    this.productoService.listar().subscribe({
      next: (items) => this.productos.set(items),
      error: () => this.error.set('No se pudieron cargar los productos.'),
    });
  }

  nuevaCompra(): void {
    this.compraSeleccionada.set(null);
    this.detalles.set([]);
    this.compraEditandoId.set(null);
    this.folioEditando.set('');
    this.detalleEditandoId.set(null);
    this.compraForm.reset({ folioCompra: '', idProveedor: 0, fechaCompra: this.fechaHoy(), subtotal: 0, iva: 0, total: 0, metodoPago: 'CREDITO', estatus: 'PENDIENTE', observaciones: '' });
    this.detalleForm.reset({ idProducto: 0, cantidad: 1, costoUnitario: 0 });
    this.editorCompra.set(true);
    this.limpiarMensajes();
  }

  editarCompra(compra: Compra): void {
    this.compraSeleccionada.set(null);
    this.detalles.set([]);
    this.compraEditandoId.set(compra.idCompra);
    this.folioEditando.set(compra.folioCompra);
    this.compraForm.reset({ ...compra, observaciones: compra.observaciones ?? '' });
    this.editorCompra.set(true);
    this.limpiarMensajes();
  }

  guardarCompra(): void {
    if (this.compraForm.invalid || this.guardando()) { this.compraForm.markAllAsTouched(); return; }
    const value = this.compraForm.getRawValue();
    const request: CompraRequest = {
      folioCompra: value.folioCompra.trim(), idProveedor: Number(value.idProveedor), fechaCompra: value.fechaCompra,
      iva: Number(value.iva), metodoPago: value.metodoPago,
      estatus: value.estatus, observaciones: value.observaciones.trim() || null,
    };
    const id = this.compraEditandoId();
    this.guardando.set(true);
    const call$ = id === null ? this.compraService.crearCompra(request) : this.compraService.actualizarCompra(id, request);
    call$.subscribe({
      next: (compra) => {
        this.compraSeleccionada.set(compra);
        this.compras.update((items) => id === null
          ? [...items, compra]
          : items.map((item) => item.idCompra === id ? compra : item));
        this.compraEditandoId.set(compra.idCompra);
        this.folioEditando.set(compra.folioCompra);
        this.compraForm.patchValue({ subtotal: compra.subtotal, iva: compra.iva, total: compra.total });
        this.editorCompra.set(true);
        this.mensaje.set(id === null ? 'Compra creada. Ahora agrega sus partidas.' : 'Compra actualizada correctamente.');
        this.cargarDetalles(compra.idCompra, true);
        this.guardando.set(false);
      },
      error: (response: { status?: number }) => { this.error.set(response.status === 409 ? 'El folio de compra ya está registrado.' : 'No se pudo guardar la compra. Verifica el proveedor, folio y montos.'); this.guardando.set(false); },
    });
  }

  verDetalle(compra: Compra): void {
    this.compraSeleccionada.set(compra);
    this.compraEditandoId.set(compra.idCompra);
    this.folioEditando.set(compra.folioCompra);
    this.compraForm.reset({ ...compra, observaciones: compra.observaciones ?? '' });
    this.editorCompra.set(true);
    this.cargarDetalles(compra.idCompra);
    this.limpiarMensajes();
  }

  eliminarCompra(compra: Compra): void {
    this.guardando.set(true);
    this.compraService.eliminarCompra(compra.idCompra).subscribe({
      next: () => {
        this.confirmarEliminarCompra.set(null);
        if (this.compraSeleccionada()?.idCompra === compra.idCompra) this.cancelarEdicion();
        this.mensaje.set(`Compra ${compra.folioCompra} eliminada.`);
        this.cargarCompras();
        this.guardando.set(false);
      },
      error: () => { this.error.set('No se pudo eliminar la compra.'); this.guardando.set(false); },
    });
  }

  guardarDetalle(): void {
    const compra = this.compraSeleccionada();
    if (!compra || this.detalleForm.invalid || this.guardando()) { this.detalleForm.markAllAsTouched(); return; }
    const value = this.detalleForm.getRawValue();
    const cantidad = Number(value.cantidad);
    const costoUnitario = Number(value.costoUnitario);
    const request: DetalleCompraRequest = { idCompra: compra.idCompra, idProducto: Number(value.idProducto), cantidad, costoUnitario };
    const id = this.detalleEditandoId();
    this.guardando.set(true);
    const call$ = id === null ? this.compraService.crearDetalle(request) : this.compraService.actualizarDetalle(id, request);
    call$.subscribe({
      next: () => {
        this.detalleForm.reset({ idProducto: 0, cantidad: 1, costoUnitario: 0 });
        this.detalleEditandoId.set(null);
        this.mensaje.set(id === null ? 'Partida agregada.' : 'Partida actualizada.');
        this.cargarDetalles(compra.idCompra, true);
        this.guardando.set(false);
      },
      error: () => { this.error.set('No se pudo guardar la partida. Verifica producto, cantidad y costo unitario.'); this.guardando.set(false); },
    });
  }

  editarDetalle(detalle: DetalleCompra): void {
    this.detalleEditandoId.set(detalle.idDetalleCompra);
    this.detalleForm.reset({ idProducto: detalle.idProducto, cantidad: detalle.cantidad, costoUnitario: detalle.costoUnitario });
  }

  cancelarDetalle(): void {
    this.detalleEditandoId.set(null);
    this.detalleForm.reset({ idProducto: 0, cantidad: 1, costoUnitario: 0 });
  }

  eliminarDetalle(detalle: DetalleCompra): void {
    this.guardando.set(true);
    this.compraService.eliminarDetalle(detalle.idDetalleCompra).subscribe({
      next: () => { this.confirmarEliminarDetalle.set(null); this.mensaje.set('Partida eliminada.'); this.cargarDetalles(detalle.idCompra, true); this.guardando.set(false); },
      error: () => { this.error.set('No se pudo eliminar la partida.'); this.guardando.set(false); },
    });
  }

  subtotalDetalle(): number {
    return this.redondear(Number(this.detalleForm.controls.cantidad.value || 0) * Number(this.detalleForm.controls.costoUnitario.value || 0));
  }

  nombreProveedor(id: number): string { return this.proveedores().find((item) => item.idProveedor === id)?.nombre ?? `Proveedor ${id}`; }
  nombreProducto(id: number): string { return this.productos().find((item) => item.idProducto === id)?.nombre ?? `Producto ${id}`; }

  cancelarEdicion(): void {
    this.editorCompra.set(false);
    this.compraSeleccionada.set(null);
    this.compraEditandoId.set(null);
    this.detalles.set([]);
    this.cancelarDetalle();
  }

  recalcularTotal(): void {
    const subtotal = Number(this.compraForm.controls.subtotal.value || 0);
    const iva = Number(this.compraForm.controls.iva.value || 0);
    this.compraForm.controls.total.setValue(this.redondear(subtotal + iva));
  }

  private cargarCompras(): void {
    this.cargando.set(true);
    this.compraService.listarCompras().subscribe({
      next: (items) => { this.compras.set(items); this.cargando.set(false); },
      error: () => { this.error.set('No se pudieron cargar las compras. Verifica que el endpoint de compras esté disponible.'); this.cargando.set(false); },
    });
  }

  private cargarDetalles(idCompra: number, refrescarCompra = false): void {
    this.compraService.listarDetalles(idCompra).subscribe({
      next: (items) => {
        this.detalles.set(items);
        if (refrescarCompra) this.refrescarCompra(idCompra);
      },
      error: () => this.error.set('No se pudieron cargar las partidas de compra.'),
    });
  }

  private refrescarCompra(idCompra: number): void {
    this.compraService.obtenerCompra(idCompra).subscribe({
      next: (actualizada) => {
        this.compraSeleccionada.set(actualizada);
        this.compraForm.patchValue({ subtotal: actualizada.subtotal, iva: actualizada.iva, total: actualizada.total });
        this.compras.update((items) => items.map((item) => item.idCompra === idCompra ? actualizada : item));
      },
      error: () => this.error.set('La partida se guardó, pero no se pudieron consultar los totales actualizados.'),
    });
  }

  private limpiarMensajes(): void { this.mensaje.set(''); this.error.set(''); }
  private fechaHoy(): string { return new Date().toISOString().slice(0, 10); }
  private redondear(value: number): number { return Math.round((value + Number.EPSILON) * 100) / 100; }
}
