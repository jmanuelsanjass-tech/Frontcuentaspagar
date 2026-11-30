import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Almacen, AlmacenRequest, InventarioAlmacen, InventarioAlmacenRequest, TipoAlmacen } from './models/almacen.model';
import { ProductoVariante } from './models/producto-variante.model';
import { AlmacenService } from './services/almacen.service';
import { ProductoVarianteService } from './services/producto-variante.service';

type SeccionAlmacen = 'almacenes' | 'existencias';

@Component({
  selector: 'app-almacenes',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <main class="page">
      <header class="page-header">
        <div>
          <p class="eyebrow">Inventario</p>
          <h1>Almacenes y existencias</h1>
          <p class="description">Administra ubicaciones y controla el stock por variante.</p>
        </div>
        <a routerLink="/proveedores" class="button secondary">Volver a proveedores</a>
      </header>

      @if (mensaje()) { <p class="notice" role="status">{{ mensaje() }}</p> }
      @if (error()) { <p class="notice error" role="alert">{{ error() }}</p> }

      <nav class="tabs" aria-label="Secciones de almacenes">
        <button type="button" [class.active]="seccion() === 'almacenes'" [attr.aria-pressed]="seccion() === 'almacenes'" (click)="cambiarSeccion('almacenes')">Almacenes</button>
        <button type="button" [class.active]="seccion() === 'existencias'" [attr.aria-pressed]="seccion() === 'existencias'" (click)="cambiarSeccion('existencias')">Inventario por almacén</button>
      </nav>

      @if (seccion() === 'almacenes') {
        <section class="panel" aria-labelledby="almacenes-heading">
          <div class="section-heading">
            <div><h2 id="almacenes-heading">Catálogo de almacenes</h2><p>Crea almacenes, CEDIS, sucursales, tiendas y otras ubicaciones.</p></div>
            <button type="button" class="button primary" (click)="nuevoAlmacen()">Nuevo almacén</button>
          </div>

          @if (editorAlmacen()) {
            <form class="form-card" [formGroup]="almacenForm" (ngSubmit)="guardarAlmacen()" novalidate>
              <h3>{{ almacenEditandoId() === null ? 'Registrar almacén' : 'Editar almacén #' + almacenEditandoId() }}</h3>
              <div class="form-grid">
                <div class="field"><label for="codigoAlmacen">Código <span aria-hidden="true">*</span></label><input id="codigoAlmacen" maxlength="20" formControlName="codigo" required /></div>
                <div class="field"><label for="nombreAlmacen">Nombre <span aria-hidden="true">*</span></label><input id="nombreAlmacen" maxlength="100" formControlName="nombre" required /></div>
                <div class="field"><label for="tipoAlmacen">Tipo <span aria-hidden="true">*</span></label><select id="tipoAlmacen" formControlName="tipo" required>@for (tipo of tiposAlmacen; track tipo) { <option [value]="tipo">{{ tipo }}</option> }</select></div>
                <div class="field full-width"><label for="descripcionAlmacen">Descripción</label><textarea id="descripcionAlmacen" rows="2" maxlength="250" formControlName="descripcion"></textarea></div>
                <div class="field full-width"><label for="direccionAlmacen">Dirección</label><input id="direccionAlmacen" maxlength="250" formControlName="direccion" /></div>
                <div class="field"><label for="ciudadAlmacen">Ciudad</label><input id="ciudadAlmacen" maxlength="100" formControlName="ciudad" /></div>
                <div class="field"><label for="estadoAlmacen">Estado</label><input id="estadoAlmacen" maxlength="100" formControlName="estado" /></div>
                <div class="field"><label for="codigoPostalAlmacen">Código postal</label><input id="codigoPostalAlmacen" maxlength="10" formControlName="codigoPostal" /></div>
                <div class="field"><label for="responsableAlmacen">Responsable</label><input id="responsableAlmacen" maxlength="100" formControlName="responsable" /></div>
                <div class="field"><label for="telefonoAlmacen">Teléfono</label><input id="telefonoAlmacen" type="tel" maxlength="20" formControlName="telefono" /></div>
                <div class="field"><label for="emailAlmacen">Correo electrónico</label><input id="emailAlmacen" type="email" maxlength="150" formControlName="email" /></div>
                <div class="field checkbox-field"><label for="permiteVentas"><input id="permiteVentas" type="checkbox" formControlName="permiteVentas" /> Permite ventas</label></div>
                <div class="field checkbox-field"><label for="permiteCompras"><input id="permiteCompras" type="checkbox" formControlName="permiteCompras" /> Permite compras</label></div>
                <div class="field checkbox-field"><label for="almacenActivo"><input id="almacenActivo" type="checkbox" formControlName="activo" /> Almacén activo</label></div>
              </div>
              <div class="form-actions">
                <button type="button" class="button secondary" [disabled]="guardando()" (click)="cancelarAlmacen()">Cancelar</button>
                <button type="submit" class="button primary" [disabled]="almacenForm.invalid || guardando()">{{ guardando() ? 'Guardando…' : 'Guardar almacén' }}</button>
              </div>
            </form>
          }

          @if (cargandoAlmacenes()) { <p class="status" role="status">Cargando almacenes…</p> }
          @else if (almacenes().length === 0) { <p class="status">No hay almacenes registrados.</p> }
          @else {
            <div class="table-scroll" role="region" aria-label="Catálogo de almacenes" tabindex="0">
              <table>
                <thead><tr><th scope="col">Acciones</th><th scope="col">Código</th><th scope="col">Nombre</th><th scope="col">Tipo</th><th scope="col">Ubicación</th><th scope="col">Responsable</th><th scope="col">Teléfono</th><th scope="col">Correo</th><th scope="col">Ventas</th><th scope="col">Compras</th><th scope="col">Estado</th></tr></thead>
                <tbody>@for (almacen of almacenes(); track almacen.idAlmacen) {
                  <tr>
                    <td class="actions"><button type="button" (click)="editarAlmacen(almacen)">Editar</button>
                      @if (confirmarEliminarAlmacen() === almacen.idAlmacen) { <button type="button" class="danger" [disabled]="guardando()" (click)="eliminarAlmacen(almacen)">Confirmar</button><button type="button" (click)="confirmarEliminarAlmacen.set(null)">Cancelar</button> }
                      @else { <button type="button" class="danger" (click)="confirmarEliminarAlmacen.set(almacen.idAlmacen)">Eliminar</button> }
                    </td>
                    <td>{{ almacen.codigo }}</td><td>{{ almacen.nombre }}</td><td>{{ almacen.tipo }}</td>
                    <td>{{ ubicacionAlmacen(almacen) }}</td><td>{{ almacen.responsable || '—' }}</td><td>{{ almacen.telefono || '—' }}</td><td>{{ almacen.email || '—' }}</td>
                    <td>{{ almacen.permiteVentas ? 'Sí' : 'No' }}</td><td>{{ almacen.permiteCompras ? 'Sí' : 'No' }}</td><td><span class="status-pill" [class.inactive]="!almacen.activo">{{ almacen.activo ? 'Activo' : 'Inactivo' }}</span></td>
                  </tr>
                }</tbody>
              </table>
            </div>
          }
        </section>
      } @else {
        <section class="panel" aria-labelledby="existencias-heading">
          <div class="section-heading">
            <div><h2 id="existencias-heading">Inventario por almacén</h2><p>Registra cantidades, niveles y ubicación de cada variante en un almacén.</p></div>
            <button type="button" class="button primary" [disabled]="almacenes().length === 0 || variantes().length === 0" (click)="nuevoInventario()">Registrar existencia</button>
          </div>

          <div class="field warehouse-filter"><label for="filtroAlmacen">Almacén seleccionado</label>
            <select id="filtroAlmacen" [value]="almacenSeleccionadoId() ?? ''" (change)="cambiarAlmacen($event)">
              <option value="" disabled>Selecciona un almacén</option>
              @for (almacen of almacenes(); track almacen.idAlmacen) { <option [value]="almacen.idAlmacen">{{ almacen.codigo }} · {{ almacen.nombre }}</option> }
            </select>
          </div>

          @if (editorInventario()) {
            <form class="form-card" [formGroup]="inventarioForm" (ngSubmit)="guardarInventario()" novalidate>
              <h3>{{ inventarioEditandoId() === null ? 'Registrar existencia' : 'Editar existencia #' + inventarioEditandoId() }}</h3>
              <div class="form-grid">
                <div class="field"><label for="inventarioAlmacen">Almacén <span aria-hidden="true">*</span></label><select id="inventarioAlmacen" formControlName="idAlmacen" required>@for (almacen of almacenes(); track almacen.idAlmacen) { <option [ngValue]="almacen.idAlmacen">{{ almacen.codigo }} · {{ almacen.nombre }}</option> }</select></div>
                <div class="field"><label for="inventarioVariante">Variante <span aria-hidden="true">*</span></label><select id="inventarioVariante" formControlName="idVariante" required><option [ngValue]="0" disabled>Selecciona variante</option>@for (variante of variantes(); track variante.idVariante) { <option [ngValue]="variante.idVariante">{{ variante.sku }} · {{ variante.descripcion || ('Variante #' + variante.idVariante) }}</option> }</select></div>
                <div class="field"><label for="stockActual">Stock actual</label><input id="stockActual" type="number" min="0" step="1" formControlName="stockActual" /></div>
                <div class="field"><label for="stockMinimo">Stock mínimo</label><input id="stockMinimo" type="number" min="0" step="1" formControlName="stockMinimo" /></div>
                <div class="field"><label for="stockMaximo">Stock máximo</label><input id="stockMaximo" type="number" min="0" step="1" formControlName="stockMaximo" /></div>
                <div class="field"><label for="stockReservado">Stock reservado</label><input id="stockReservado" type="number" min="0" step="1" formControlName="stockReservado" /></div>
                <div class="field"><label for="stockTransito">Stock en tránsito</label><input id="stockTransito" type="number" min="0" step="1" formControlName="stockTransito" /></div>
                <div class="field"><label for="ubicacionInventario">Ubicación interna</label><input id="ubicacionInventario" maxlength="100" formControlName="ubicacion" placeholder="Ej. Pasillo A · Rack 03" /></div>
              </div>
              <div class="form-actions"><button type="button" class="button secondary" [disabled]="guardando()" (click)="cancelarInventario()">Cancelar</button><button type="submit" class="button primary" [disabled]="inventarioForm.invalid || guardando()">{{ guardando() ? 'Guardando…' : 'Guardar existencia' }}</button></div>
            </form>
          }

          @if (cargandoInventario()) { <p class="status" role="status">Cargando existencias…</p> }
          @else if (almacenSeleccionadoId() === null) { <p class="status">Selecciona un almacén para consultar sus existencias.</p> }
          @else if (inventarioVisible().length === 0) { <p class="status">No hay existencias registradas en este almacén.</p> }
          @else {
            <div class="table-scroll" role="region" aria-label="Existencias del almacén seleccionado" tabindex="0">
              <table><thead><tr><th scope="col">Acciones</th><th scope="col">Variante</th><th scope="col">SKU</th><th scope="col">Stock actual</th><th scope="col">Mínimo</th><th scope="col">Máximo</th><th scope="col">Reservado</th><th scope="col">En tránsito</th><th scope="col">Disponible</th><th scope="col">Ubicación</th></tr></thead><tbody>
                @for (registro of inventarioVisible(); track registro.idInventario) { <tr>
                  <td class="actions"><button type="button" (click)="editarInventario(registro)">Editar</button>
                    @if (confirmarEliminarInventario() === registro.idInventario) { <button type="button" class="danger" [disabled]="guardando()" (click)="eliminarInventario(registro)">Confirmar</button><button type="button" (click)="confirmarEliminarInventario.set(null)">Cancelar</button> }
                    @else { <button type="button" class="danger" (click)="confirmarEliminarInventario.set(registro.idInventario)">Eliminar</button> }
                  </td>
                  <td>{{ descripcionVariante(registro.idVariante) }}</td><td>{{ skuVariante(registro.idVariante) }}</td><td>{{ registro.stockActual }}</td><td>{{ registro.stockMinimo }}</td><td>{{ registro.stockMaximo }}</td><td>{{ registro.stockReservado }}</td><td>{{ registro.stockTransito }}</td><td>{{ registro.stockActual - registro.stockReservado }}</td><td>{{ registro.ubicacion || '—' }}</td>
                </tr> }
              </tbody></table>
            </div>
          }
        </section>
      }
    </main>
  `,
  styles: `
    :host { display:block; min-height:100vh; color:#172b4d; background:#f4f7fb; font-family:"Segoe UI",sans-serif; }
    .page { width:min(1320px,calc(100% - 36px)); margin:0 auto; padding:40px 0 64px; }
    .page-header,.section-heading { display:flex; align-items:center; justify-content:space-between; gap:20px; }
    .page-header { margin-bottom:22px; } .eyebrow { margin:0 0 6px; color:#1d4ed8; font-size:12px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; }
    h1 { margin:0; font-size:clamp(28px,4vw,36px); } h2 { margin:0; font-size:20px; } h3 { margin:0 0 16px; font-size:17px; }
    .description,.section-heading p { margin:6px 0 0; color:#52637a; line-height:1.5; } .panel { padding:22px; border:1px solid #dbe4f0; border-radius:12px; background:white; }
    .tabs { display:flex; flex-wrap:wrap; gap:6px; margin:18px 0; border-bottom:1px solid #cbd5e1; } .tabs button { padding:11px 14px; border:0; border-bottom:3px solid transparent; color:#334155; background:transparent; font:inherit; font-weight:650; cursor:pointer; }
    .tabs button.active { border-bottom-color:#1d4ed8; color:#123b8a; } .button { display:inline-flex; min-height:40px; align-items:center; justify-content:center; padding:0 14px; border:1px solid transparent; border-radius:6px; font:inherit; font-weight:650; text-decoration:none; cursor:pointer; }
    .primary { color:white; background:#1d4ed8; } .secondary { border-color:#cbd5e1; color:#172b4d; background:white; } .button:disabled { cursor:not-allowed; opacity:.6; }
    .form-card { margin:18px 0; padding:20px; border:1px solid #dbe4f0; border-radius:9px; background:#f8fafc; } .form-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:15px; }
    .field { display:grid; gap:7px; align-content:start; } label { font-size:14px; font-weight:650; } input,select,textarea { box-sizing:border-box; width:100%; min-height:40px; padding:9px 11px; border:1px solid #c5d0df; border-radius:6px; color:#172b4d; background:white; font:inherit; }
    textarea { resize:vertical; } input:focus-visible,select:focus-visible,textarea:focus-visible,button:focus-visible,a:focus-visible { outline:3px solid #1d4ed8; outline-offset:2px; }
    .full-width { grid-column:1/-1; } .checkbox-field label { display:flex; align-items:center; gap:8px; } .checkbox-field input { width:auto; min-height:auto; }
    .form-actions { display:flex; justify-content:flex-end; flex-wrap:wrap; gap:9px; margin-top:18px; } .warehouse-filter { max-width:440px; margin:16px 0; }
    .table-scroll { overflow:auto; max-height:65vh; margin-top:18px; border:1px solid #dbe4f0; border-radius:8px; } table { width:100%; border-collapse:collapse; text-align:left; white-space:nowrap; font-size:13px; }
    thead { position:sticky; top:0; color:#123b8a; background:#eaf1ff; } th,td { padding:11px 12px; border-bottom:1px solid #dbe4f0; } .actions { display:flex; flex-wrap:wrap; gap:9px; }
    .actions button { padding:3px 2px; border:0; color:#1d4ed8; background:transparent; font:inherit; font-weight:600; cursor:pointer; } .danger,.error { color:#a12622!important; }
    .status { padding:16px 0; margin:0; color:#52637a; } .notice { margin:12px 0; color:#166534; } .notice.error { color:#a12622; }
    .status-pill { padding:4px 8px; border-radius:999px; color:#166534; background:#dcfce7; font-weight:700; } .status-pill.inactive { color:#5d665f; background:#f3f5f3; }
    @media(max-width:760px) { .page { padding-top:28px; } .page-header,.section-heading { align-items:flex-start; flex-direction:column; } .form-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
    @media(max-width:480px) { .form-grid { grid-template-columns:1fr; } .full-width { grid-column:auto; } .panel { padding:16px; } }
  `,
})
export class AlmacenesComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly almacenService = inject(AlmacenService);
  private readonly varianteService = inject(ProductoVarianteService);

  readonly tiposAlmacen: TipoAlmacen[] = ['ALMACEN', 'CEDIS', 'SUCURSAL', 'TIENDA', 'TRANSITO', 'DEVOLUCIONES', 'PRODUCCION'];
  readonly seccion = signal<SeccionAlmacen>('almacenes');
  readonly almacenes = signal<Almacen[]>([]);
  readonly variantes = signal<ProductoVariante[]>([]);
  readonly inventarios = signal<InventarioAlmacen[]>([]);
  readonly cargandoAlmacenes = signal(true);
  readonly cargandoInventario = signal(true);
  readonly guardando = signal(false);
  readonly editorAlmacen = signal(false);
  readonly almacenEditandoId = signal<number | null>(null);
  readonly editorInventario = signal(false);
  readonly inventarioEditandoId = signal<number | null>(null);
  readonly almacenSeleccionadoId = signal<number | null>(null);
  readonly confirmarEliminarAlmacen = signal<number | null>(null);
  readonly confirmarEliminarInventario = signal<number | null>(null);
  readonly mensaje = signal('');
  readonly error = signal('');

  readonly almacenForm = this.formBuilder.nonNullable.group({
    codigo: ['', [Validators.required, Validators.maxLength(20)]],
    nombre: ['', [Validators.required, Validators.maxLength(100)]],
    descripcion: ['', Validators.maxLength(250)],
    tipo: ['ALMACEN' as TipoAlmacen, Validators.required],
    direccion: ['', Validators.maxLength(250)],
    ciudad: ['', Validators.maxLength(100)],
    estado: ['', Validators.maxLength(100)],
    codigoPostal: ['', Validators.maxLength(10)],
    responsable: ['', Validators.maxLength(100)],
    telefono: ['', Validators.maxLength(20)],
    email: ['', [Validators.email, Validators.maxLength(150)]],
    permiteVentas: [true],
    permiteCompras: [true],
    activo: [true],
  });

  readonly inventarioForm = this.formBuilder.nonNullable.group({
    idAlmacen: [0, [Validators.required, Validators.min(1)]],
    idVariante: [0, [Validators.required, Validators.min(1)]],
    stockActual: [0, [Validators.required, Validators.min(0)]],
    stockMinimo: [0, [Validators.required, Validators.min(0)]],
    stockMaximo: [0, [Validators.required, Validators.min(0)]],
    stockReservado: [0, [Validators.required, Validators.min(0)]],
    stockTransito: [0, [Validators.required, Validators.min(0)]],
    ubicacion: ['', Validators.maxLength(100)],
  });

  ngOnInit(): void {
    this.cargarAlmacenes();
    this.cargarInventarios();
    this.varianteService.listarVariantes().subscribe({
      next: (variantes) => this.variantes.set(variantes),
      error: () => this.error.set('No se pudieron cargar las variantes. Registra las variantes antes de crear existencias.'),
    });
  }

  cambiarSeccion(seccion: SeccionAlmacen): void {
    this.seccion.set(seccion);
    this.limpiarMensajes();
  }

  nuevoAlmacen(): void {
    this.almacenEditandoId.set(null);
    this.almacenForm.reset(this.almacenInicial());
    this.editorAlmacen.set(true);
    this.limpiarMensajes();
  }

  editarAlmacen(almacen: Almacen): void {
    this.almacenEditandoId.set(almacen.idAlmacen);
    this.almacenForm.reset({
      codigo: almacen.codigo, nombre: almacen.nombre, descripcion: almacen.descripcion ?? '', tipo: almacen.tipo,
      direccion: almacen.direccion ?? '', ciudad: almacen.ciudad ?? '', estado: almacen.estado ?? '', codigoPostal: almacen.codigoPostal ?? '',
      responsable: almacen.responsable ?? '', telefono: almacen.telefono ?? '', email: almacen.email ?? '',
      permiteVentas: almacen.permiteVentas, permiteCompras: almacen.permiteCompras, activo: almacen.activo,
    });
    this.editorAlmacen.set(true);
    this.limpiarMensajes();
  }

  cancelarAlmacen(): void {
    this.editorAlmacen.set(false);
    this.almacenEditandoId.set(null);
    this.almacenForm.reset(this.almacenInicial());
  }

  guardarAlmacen(): void {
    if (this.almacenForm.invalid || this.guardando()) { this.almacenForm.markAllAsTouched(); return; }
    const value = this.almacenForm.getRawValue();
    const request: AlmacenRequest = {
      codigo: value.codigo.trim(), nombre: value.nombre.trim(), descripcion: this.nullable(value.descripcion), tipo: value.tipo,
      direccion: this.nullable(value.direccion), ciudad: this.nullable(value.ciudad), estado: this.nullable(value.estado), codigoPostal: this.nullable(value.codigoPostal),
      responsable: this.nullable(value.responsable), telefono: this.nullable(value.telefono), email: this.nullable(value.email),
      permiteVentas: value.permiteVentas, permiteCompras: value.permiteCompras, activo: value.activo,
    };
    const id = this.almacenEditandoId();
    this.guardando.set(true);
    const request$ = id === null ? this.almacenService.crearAlmacen(request) : this.almacenService.actualizarAlmacen(id, request);
    request$.subscribe({
      next: () => { this.mensaje.set(id === null ? 'Almacén creado correctamente.' : 'Almacén actualizado correctamente.'); this.cancelarAlmacen(); this.cargarAlmacenes(); this.guardando.set(false); },
      error: () => { this.error.set('No se pudo guardar el almacén. Revisa que el código sea único, el tipo válido y el correo correcto.'); this.guardando.set(false); },
    });
  }

  eliminarAlmacen(almacen: Almacen): void {
    this.guardando.set(true);
    this.almacenService.eliminarAlmacen(almacen.idAlmacen).subscribe({
      next: () => { this.confirmarEliminarAlmacen.set(null); this.mensaje.set(`Almacén ${almacen.codigo} eliminado.`); this.cargarAlmacenes(); this.cargarInventarios(); this.guardando.set(false); },
      error: () => { this.error.set('No se pudo eliminar el almacén; puede tener inventario asociado.'); this.guardando.set(false); },
    });
  }

  cambiarAlmacen(event: Event): void {
    const id = Number((event.target as HTMLSelectElement).value);
    this.almacenSeleccionadoId.set(id > 0 ? id : null);
  }

  inventarioVisible(): InventarioAlmacen[] {
    const id = this.almacenSeleccionadoId();
    return id === null ? [] : this.inventarios().filter((item) => item.idAlmacen === id);
  }

  nuevoInventario(): void {
    const idAlmacen = this.almacenSeleccionadoId() ?? this.almacenes()[0]?.idAlmacen ?? 0;
    this.inventarioEditandoId.set(null);
    this.inventarioForm.reset({ idAlmacen, idVariante: 0, stockActual: 0, stockMinimo: 0, stockMaximo: 0, stockReservado: 0, stockTransito: 0, ubicacion: '' });
    this.editorInventario.set(true);
    this.limpiarMensajes();
  }

  editarInventario(item: InventarioAlmacen): void {
    this.inventarioEditandoId.set(item.idInventario);
    this.inventarioForm.reset({
      idAlmacen: item.idAlmacen, idVariante: item.idVariante, stockActual: item.stockActual,
      stockMinimo: item.stockMinimo, stockMaximo: item.stockMaximo, stockReservado: item.stockReservado,
      stockTransito: item.stockTransito, ubicacion: item.ubicacion ?? '',
    });
    this.editorInventario.set(true);
    this.limpiarMensajes();
  }

  cancelarInventario(): void {
    this.editorInventario.set(false);
    this.inventarioEditandoId.set(null);
    this.inventarioForm.reset({ idAlmacen: this.almacenSeleccionadoId() ?? 0, idVariante: 0, stockActual: 0, stockMinimo: 0, stockMaximo: 0, stockReservado: 0, stockTransito: 0, ubicacion: '' });
  }

  guardarInventario(): void {
    if (this.inventarioForm.invalid || this.guardando()) { this.inventarioForm.markAllAsTouched(); return; }
    const value = this.inventarioForm.getRawValue();
    const request: InventarioAlmacenRequest = {
      idAlmacen: Number(value.idAlmacen), idVariante: Number(value.idVariante), stockActual: Number(value.stockActual),
      stockMinimo: Number(value.stockMinimo), stockMaximo: Number(value.stockMaximo), stockReservado: Number(value.stockReservado),
      stockTransito: Number(value.stockTransito), ubicacion: this.nullable(value.ubicacion),
    };
    const id = this.inventarioEditandoId();
    this.guardando.set(true);
    const request$ = id === null ? this.almacenService.crearInventario(request) : this.almacenService.actualizarInventario(id, request);
    request$.subscribe({
      next: () => { this.mensaje.set(id === null ? 'Existencia registrada correctamente.' : 'Existencia actualizada correctamente.'); this.almacenSeleccionadoId.set(request.idAlmacen); this.cancelarInventario(); this.cargarInventarios(); this.guardando.set(false); },
      error: () => { this.error.set('No se pudo guardar la existencia. Verifica las referencias, que no exista ya esa variante en el almacén y que las cantidades sean válidas.'); this.guardando.set(false); },
    });
  }

  eliminarInventario(item: InventarioAlmacen): void {
    this.guardando.set(true);
    this.almacenService.eliminarInventario(item.idInventario).subscribe({
      next: () => { this.confirmarEliminarInventario.set(null); this.mensaje.set('Registro de inventario eliminado.'); this.cargarInventarios(); this.guardando.set(false); },
      error: () => { this.error.set('No se pudo eliminar el registro de inventario.'); this.guardando.set(false); },
    });
  }

  nombreAlmacen(id: number): string { return this.almacenes().find((item) => item.idAlmacen === id)?.nombre ?? `Almacén ${id}`; }
  ubicacionAlmacen(almacen: Almacen): string { return [almacen.ciudad, almacen.estado].filter((value): value is string => Boolean(value)).join(', ') || '—'; }
  skuVariante(id: number): string { return this.variantes().find((item) => item.idVariante === id)?.sku ?? `Variante ${id}`; }
  descripcionVariante(id: number): string { return this.variantes().find((item) => item.idVariante === id)?.descripcion || this.skuVariante(id); }

  private cargarAlmacenes(): void {
    this.cargandoAlmacenes.set(true);
    this.almacenService.listarAlmacenes().subscribe({
      next: (items) => {
        this.almacenes.set(items);
        if (!items.some((item) => item.idAlmacen === this.almacenSeleccionadoId())) this.almacenSeleccionadoId.set(items[0]?.idAlmacen ?? null);
        this.cargandoAlmacenes.set(false);
      },
      error: () => { this.error.set('No se pudieron cargar los almacenes.'); this.cargandoAlmacenes.set(false); },
    });
  }

  private cargarInventarios(): void {
    this.cargandoInventario.set(true);
    this.almacenService.listarInventario().subscribe({
      next: (items) => { this.inventarios.set(items); this.cargandoInventario.set(false); },
      error: () => { this.error.set('No se pudo cargar el inventario por almacén.'); this.cargandoInventario.set(false); },
    });
  }

  private almacenInicial() {
    return { codigo: '', nombre: '', descripcion: '', tipo: 'ALMACEN' as TipoAlmacen, direccion: '', ciudad: '', estado: '', codigoPostal: '', responsable: '', telefono: '', email: '', permiteVentas: true, permiteCompras: true, activo: true };
  }

  private nullable(value: string): string | null { return value.trim() || null; }
  private limpiarMensajes(): void { this.mensaje.set(''); this.error.set(''); }
}
