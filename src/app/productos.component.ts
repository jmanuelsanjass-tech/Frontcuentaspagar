import { Component, computed, DestroyRef, inject, OnInit, signal, WritableSignal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProductoResponse, ProductoRequest, ProductoService } from './services/producto.service';
import { ProductoBusqueda, ProductoBusquedaService } from './services/producto-busqueda.service';
import { ProveedorService } from './services/proveedor.service';
<<<<<<< HEAD
import { agregarIva, retirarIva } from './utils/iva';
=======
>>>>>>> f2147f8e677cc8c4e622967e2e16f1f3fbd34c8a
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, debounceTime, distinctUntilChanged, map, of, switchMap, tap } from 'rxjs';

// Adaptamos la interfaz al backend
interface Producto {
  id: number;
  codigoProducto: string;
  codigoBarras: string;
  nombre: string;
  descripcion: string;
<<<<<<< HEAD
  peso: number | null;
  precio: number;
  stock: number;
  stockMin: number;
  costoUnitario: number;
  unidadMedida: string;
  idProductoVariant: number | null;
=======
  marca: string;
  precio: number;
  stock: number;
  unidadMedida: string;
>>>>>>> f2147f8e677cc8c4e622967e2e16f1f3fbd34c8a
  estado: string;
  activo: boolean;
  fechaAlta: string;

  idProveedor: number | null;
  nombreProveedor: string;
}

  interface ProveedorBusqueda {
  idProveedor: number;
  nombre: string;
  telefono?: string;
  correo?: string;
}

@Component({
  selector: 'app-productos',
  imports: [CurrencyPipe, ReactiveFormsModule, RouterLink],
  template: `
    <main class="page">
      <p class="eyebrow">Inventario</p>
      <h1>Productos</h1>

      <section class="product-list" aria-labelledby="productos-title">
        <div class="section-heading">
          <div>
            <h2 id="productos-title">Catálogo de productos</h2>
            <p>Administra el inventario, precios y disponibilidad.</p>
          </div>
          <div class="heading-actions">
<<<<<<< HEAD
            <!-- <a routerLink="/productos/variantes" class="button secondary">Variantes y atributos</a> -->
             <button class="button" type="button" [disabled]="guardando()" (click)="iniciarNuevo()"> 
=======
            <a routerLink="/productos/variantes" class="button secondary">Variantes y atributos</a>
            <button class="button" type="button" [disabled]="guardando()" (click)="iniciarNuevo()">
>>>>>>> f2147f8e677cc8c4e622967e2e16f1f3fbd34c8a
              Nuevo producto
            </button>
            <a routerLink="/" class="button secondary">Volver al menú principal</a>
          </div>
        </div>

<<<<<<< HEAD

        
=======
>>>>>>> f2147f8e677cc8c4e622967e2e16f1f3fbd34c8a
        @if (errorBusquedaCatalogo()) { <p class="error search-error" role="alert">{{ errorBusquedaCatalogo() }}</p> }
        <div class="catalog-search" aria-label="Búsqueda predictiva de productos">
          <div class="field predictive-field">
            <label for="buscarCodigoProducto">Código de producto (SKU)</label>
            <input id="buscarCodigoProducto" [formControl]="busquedaCodigoProducto" type="search"
              role="combobox" aria-autocomplete="list" aria-controls="sugerencias-codigo-producto"
              [attr.aria-expanded]="sugerenciasCodigoProductoAbiertas()"
              placeholder="Escribe un código de producto" autocomplete="off" />
            @if (sugerenciasCodigoProductoAbiertas()) {
              <ul id="sugerencias-codigo-producto" class="suggestions" role="listbox" aria-label="Coincidencias por código de producto">
                @for (producto of sugerenciasCodigoProducto(); track producto.idProducto) {
                  <li><button type="button" role="option" class="suggestion-option" (click)="seleccionarBusqueda(producto)">
                    <strong>{{ producto.codigoProducto }}</strong><span>{{ producto.nombre }} · {{ producto.codigoBarras }}</span>
                  </button></li>
                } @empty {
                  @if (!cargandoCodigoProducto()) { <li class="suggestion-empty" role="option" aria-disabled="true">Sin coincidencias para este código.</li> }
                }
              </ul>
            }
            @if (cargandoCodigoProducto()) { <p class="search-status" role="status">Buscando…</p> }
          </div>

          <div class="field predictive-field">
            <label for="buscarCodigoBarras">Código de barras</label>
            <input id="buscarCodigoBarras" [formControl]="busquedaCodigoBarras" type="search"
              role="combobox" aria-autocomplete="list" aria-controls="sugerencias-codigo-barras"
              [attr.aria-expanded]="sugerenciasCodigoBarrasAbiertas()"
              placeholder="Escribe un código de barras" autocomplete="off" />
            @if (sugerenciasCodigoBarrasAbiertas()) {
              <ul id="sugerencias-codigo-barras" class="suggestions" role="listbox" aria-label="Coincidencias por código de barras">
                @for (producto of sugerenciasCodigoBarras(); track producto.idProducto) {
                  <li><button type="button" role="option" class="suggestion-option" (click)="seleccionarBusqueda(producto)">
                    <strong>{{ producto.codigoBarras }}</strong><span>{{ producto.nombre }} · SKU {{ producto.codigoProducto }}</span>
                  </button></li>
                } @empty {
                  @if (!cargandoCodigoBarras()) { <li class="suggestion-empty" role="option" aria-disabled="true">Sin coincidencias para este código.</li> }
                }
              </ul>
            }
            @if (cargandoCodigoBarras()) { <p class="search-status" role="status">Buscando…</p> }
          </div>
          <button type="button" class="button secondary clear-search" (click)="limpiarBusqueda()"
            [disabled]="!busquedaCodigoProducto.value && !busquedaCodigoBarras.value">Limpiar búsqueda</button>
        </div>

<<<<<<< HEAD



        

=======
>>>>>>> f2147f8e677cc8c4e622967e2e16f1f3fbd34c8a
        @if (creando() || editandoId() !== null) {
          <form class="edit-form" [formGroup]="form" (ngSubmit)="guardarProducto()">
            <div class="edit-heading">
              @if (creando()) {
                <h3>Nuevo producto</h3>
                <p>Registra un nuevo artículo para tu inventario.</p>
              } @else {
                <h3>Editar producto #{{ editandoId() }}</h3>
                <p>Actualiza la información del producto y guarda los cambios.</p>
              }
            </div>

            <div class="edit-fields">
              <div class="field">
                <label for="codigoProducto">Código de producto</label>
                <input id="codigoProducto" formControlName="codigoProducto" maxlength="50" placeholder="Si se deja vacío, se usará el código de barras" />
              </div>

              <div class="field">
                <label for="codigoBarras">Código de barras <span aria-hidden="true">*</span></label>
                <input id="codigoBarras" formControlName="codigoBarras" required maxlength="20" placeholder="Ej. 7501234567890" />
              </div>

              <div class="field">
                <label for="nombre">Nombre <span aria-hidden="true">*</span></label>
                <input id="nombre" formControlName="nombre" maxlength="150" required />
              </div>
<<<<<<< HEAD
                            <div class="field provider-field">
=======

              <div class="field">
                <label for="marca">Marca</label>
                <input id="marca" formControlName="marca" maxlength="100" />
              </div>

              <div class="field provider-field">
>>>>>>> f2147f8e677cc8c4e622967e2e16f1f3fbd34c8a
                <label for="proveedor">Proveedor</label>
                <select id="proveedor" formControlName="idProveedor">
                  <option [ngValue]="null">Sin proveedor</option>
                  @for (proveedor of proveedores(); track proveedor.idProveedor) {
                    <option [ngValue]="proveedor.idProveedor">{{ proveedor.nombre }}</option>
                  }
                </select>
<<<<<<< HEAD

=======
              </div>

              <div class="field">
                <label for="unidadMedida">Unidad de medida <span aria-hidden="true">*</span></label>
                <input id="unidadMedida" formControlName="unidadMedida" maxlength="20" required placeholder="Ej. PIEZA, KG, LITRO" />
>>>>>>> f2147f8e677cc8c4e622967e2e16f1f3fbd34c8a
              </div>
              <!-- <div class="field">
                <label for="idProductoVariant">ID de variante</label>
                <input id="idProductoVariant" type="number" min="1" step="1" formControlName="idProductoVariant" />
              </div>
              <div class="field">
                <label for="peso">Peso</label>
                <input id="peso" type="number" min="0" step="0.001" formControlName="peso" />
              </div> -->

<<<<<<< HEAD


              <!-- <div class="field">
                <label for="unidadMedida">Unidad de medida <span aria-hidden="true">*</span></label>
                <input id="unidadMedida" formControlName="unidadMedida" maxlength="20" required placeholder="Ej. PIEZA, KG, LITRO" />
              </div> -->

               <div class="field">
                <label for="costoUnitario">Costo unitario <span aria-hidden="true">*</span></label>
                <input id="costoUnitario" type="number" min="0" step="1" formControlName="costoUnitario" required />
              </div>

              <div class="field">
                <label for="precio">Precio <span aria-hidden="true">*</span></label>
                <input id="precio" type="number" min="0" step="1" formControlName="precio" required />
=======
              <div class="field">
                <label for="precio">Precio <span aria-hidden="true">*</span></label>
                <input id="precio" type="number" min="0.01" step="0.01" formControlName="precio" required />
>>>>>>> f2147f8e677cc8c4e622967e2e16f1f3fbd34c8a
              </div>

              <div class="field">
                <label for="stock">Stock <span aria-hidden="true">*</span></label>
                <input id="stock" type="number" min="0" step="1" formControlName="stock" required />
              </div>

              <div class="field">
                <label for="stockMin">Stock mínimo <span aria-hidden="true">*</span></label>
                <input id="stockMin" type="number" min="0" step="1" formControlName="stockMin" required />
              </div>





              <div class="field field-wide">
                <label for="descripcion">Descripción</label>
                <textarea id="descripcion" rows="4" formControlName="descripcion"></textarea>
              </div>

              <div class="field">
                <label for="estado">Estado</label>
                <select id="estado" formControlName="estado" (change)="sincronizarActivoDesdeEstado()">
                  <option value="activo">Activo</option>
                  <option value="inactivo">Inactivo</option>
                </select>
              </div>

              <div class="field checkbox-field">
                <label for="activo">
                  <input id="activo" type="checkbox" formControlName="activo" (change)="sincronizarEstadoDesdeActivo()" />
                  Activo para operaciones
                </label>
              </div>
            </div>

            @if (errorEdicion()) {
              <p class="error edit-error" role="alert">{{ errorEdicion() }}</p>
            }

            <div class="edit-actions">
              <button class="button" type="submit" [disabled]="form.invalid || guardando()">
                {{ guardando() ? 'Guardando...' : creando() ? 'Crear producto' : 'Guardar cambios' }}
              </button>
              <button class="button secondary" type="button" [disabled]="guardando()" (click)="cancelarEdicion()">
                Cancelar
              </button>
            </div>
          </form>
        }

        @if (productos().length === 0) {
          <p class="status">No hay productos registrados o cargando...</p>
        } @else if (catalogoVisible().length === 0) {
          <p class="status">No se encontraron productos con esos códigos.</p>
        } @else {
          <div class="table-scroll" role="region" aria-label="Grid de productos" tabindex="0">
            <table>
              <thead>
                <tr>
                  <th scope="col">Acciones</th>
                  <th scope="col">Código producto</th>
                  <th scope="col">Código de barras</th>
                  <th scope="col">ID</th>
                  <th scope="col">Nombre</th>
<<<<<<< HEAD
                  <th scope="col">Peso</th>
=======
                  <th scope="col">Marca</th>
>>>>>>> f2147f8e677cc8c4e622967e2e16f1f3fbd34c8a
                  <th scope="col">Descripción</th>
                  <th scope="col">Costo unitario</th>
                  <th scope="col">Precio</th>
                  <th scope="col">Stock</th>
<<<<<<< HEAD
                  <th scope="col">Stock mínimo</th>
                  <th scope="col">ID de variante</th>
=======
>>>>>>> f2147f8e677cc8c4e622967e2e16f1f3fbd34c8a
                  <th scope="col">Unidad</th>
                  <th scope="col">Estado</th>
                  <th scope="col">Activo</th>
                  <th scope="col">Fecha de alta</th>
                </tr>
              </thead>
              <tbody>
                @for (producto of catalogoVisible(); track producto.id) {
                  <tr>
                    <td>
                      <button
                        class="edit-button"
                        type="button"
                        [disabled]="guardando()"
                        [attr.aria-label]="'Editar producto ' + producto.nombre"
                        (click)="iniciarEdicion(producto)"
                      >
                        Editar
                      </button>
                    </td>
                    <td>{{ producto.codigoProducto }}</td>
                    <td>{{ producto.codigoBarras }}</td>
                    <td>{{ producto.id }}</td>
                    <td>{{ producto.nombre }}</td>
<<<<<<< HEAD
                    <td>{{ producto.peso ?? '—' }}</td>
=======
                    <td>{{ producto.marca || '—' }}</td>
>>>>>>> f2147f8e677cc8c4e622967e2e16f1f3fbd34c8a
                    <td>{{ producto.descripcion || '—' }}</td>
                   <td>{{ producto.costoUnitario | currency:'MXN':'symbol-narrow':'1.2-2' }}</td>
                   <td>{{ producto.precio | currency:'MXN':'symbol-narrow':'1.2-2' }}</td> 
                    <td>{{ producto.stock }}</td>
<<<<<<< HEAD
                    <td>{{ producto.stockMin }}</td>
                    
                    <td>{{ producto.idProductoVariant ?? '—' }}</td>
=======
>>>>>>> f2147f8e677cc8c4e622967e2e16f1f3fbd34c8a
                    <td>{{ producto.unidadMedida }}</td>
                    <td>
                      <span class="status-pill" [class.inactive]="producto.estado !== 'activo'">
                        {{ producto.estado }}
                      </span>
                    </td>
                    <td>{{ producto.activo ? 'Sí' : 'No' }}</td>
                    <td>{{ producto.fechaAlta }}</td>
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
    :host { display: block; min-height: calc(100vh - 76px); padding: 32px 0 48px; color: #172b4d; background: #f4f7fb; font-family: 'Segoe UI', sans-serif; }
    .page { width: min(1180px, calc(100% - 40px)); margin: 0 auto; }
    .eyebrow { margin: 0 0 10px; color: #1d4ed8; font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; }
    h1 { margin: 0; font-size: clamp(30px, 4vw, 40px); font-weight: 650; }
    .product-list { margin-top: 24px; border: 1px solid #dbe4f0; border-radius: 14px; background: #ffffff; overflow: hidden; box-shadow: 0 10px 30px rgb(30 64 175 / 6%); }
    .section-heading { display: flex; align-items: center; justify-content: space-between; gap: 20px; padding: 20px 24px; border-bottom: 1px solid #dbe4f0; }
    .section-heading p, .status, .error { margin: 0; color: #52637a; line-height: 1.5; }
    .section-heading p { margin-top: 4px; font-size: 14px; }
    h2 { margin: 0; font-size: 19px; }
    .heading-actions { display: flex; flex-wrap: wrap; gap: 10px; }
    .catalog-search { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)) auto; align-items:end; gap:14px; padding:18px 24px; border-bottom:1px solid #dbe4f0; background:#f8fafc; }
    .predictive-field { position:relative; }
    .suggestions { position:absolute; top:calc(100% + 2px); left:0; right:0; z-index:20; max-height:260px; overflow:auto; margin:0; padding:4px; border:1px solid #c5d0df; border-radius:6px; background:#fff; box-shadow:0 8px 18px rgb(23 43 77 / 12%); list-style:none; }
    .suggestion-option { display:grid; width:100%; gap:4px; padding:10px; border:0; border-radius:4px; color:#172b4d; background:#fff; text-align:left; font:inherit; cursor:pointer; }
    .suggestion-option:hover,.suggestion-option:focus-visible { background:#eaf1ff; }
    .suggestion-option span,.suggestion-empty,.search-status { color:#52637a; font-size:12px; }
    .suggestion-empty { padding:10px; }
    .search-status { margin:5px 0 0; }
    .search-error { margin:12px 24px 0; }
    .clear-search { white-space:nowrap; }
    .button { display: inline-flex; min-height: 42px; align-items: center; justify-content: center; padding: 0 16px; border: 0; border-radius: 4px; color: #fff; background: #1d4ed8; font-weight: 650; text-decoration: none; cursor: pointer; }
    .button.secondary { color: #172b4d; background: #eaf1ff; }
    .button:disabled { cursor: not-allowed; opacity: 0.65; }
    .button:focus-visible { outline: 3px solid #123b8a; outline-offset: 3px; }
    .edit-form { padding: 24px; border-bottom: 1px solid #dbe4f0; background: #f7f9fc; }
    .edit-heading h3 { margin: 0; font-size: 20px; }
    .edit-heading p { margin: 6px 0 20px; color: #52637a; }
    .edit-fields { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
    .field { display: flex; flex-direction: column; gap: 8px; }
    .field-wide { grid-column: 1 / -1; }
    .checkbox-field { justify-content: flex-end; }
    .checkbox-field label { display: inline-flex; align-items: center; gap: 10px; font-weight: 600; }
    label { font-size: 14px; font-weight: 600; }
    input, textarea, select { width: 100%; box-sizing: border-box; padding: 10px 12px; border: 1px solid #c5d0df; border-radius: 4px; color: #172b4d; background: #ffffff; font: inherit; }
    textarea { resize: vertical; min-height: 110px; }
    input:focus-visible, textarea:focus-visible, select:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
    .edit-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 20px; }
    .error { color: #a12622; }
    .edit-error { margin-top: 16px; }
    .table-scroll { overflow: auto; max-height: min(70vh, 720px); }
    .table-scroll:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
    table { width: 100%; border-collapse: collapse; text-align: left; white-space: nowrap; font-size: 13px; }
    thead { position: sticky; top: 0; z-index: 1; color: #123b8a; background: #eaf1ff; }
    th, td { padding: 12px 14px; border-bottom: 1px solid #dbe4f0; }
    th { font-weight: 700; }
    tbody tr:hover { background: #f7f9fc; }
    .edit-button { padding: 6px 10px; border: 1px solid #1d4ed8; border-radius: 4px; color: #1d4ed8; background: #fff; font: inherit; font-weight: 650; cursor: pointer; }
    .edit-button:hover:not(:disabled) { background: #eff6ff; }
    .edit-button:focus-visible { outline: 3px solid #123b8a; outline-offset: 3px; }
    .status-pill { display: inline-flex; align-items: center; padding: 4px 8px; border-radius: 999px; background: #eaf1ff; color: #1d4ed8; font-size: 12px; font-weight: 700; }
    .status-pill.inactive { background: #f3f5f3; color: #5d665f; }
    .status { padding: 24px; }
    @media (max-width: 760px) { .catalog-search { grid-template-columns:1fr; padding:18px; } .clear-search { justify-self:start; } }
    @media (max-width: 640px) { .section-heading { flex-direction: column; align-items: flex-start; padding: 18px; } .edit-fields { grid-template-columns: 1fr; } }
  .provider-field {
  position: relative;
}

.provider-results {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: #fff;
  border: 1px solid #dbe4f0;
  border-radius: 4px;
  max-height: 250px;
  overflow-y: auto;
  z-index: 1000;
  box-shadow: 0 4px 10px rgba(0,0,0,.12);
}

.provider-item {
  width: 100%;
  border: none;
  background: white;
  text-align: left;
  padding: 10px;
  cursor: pointer;
}

.provider-item:hover {
  background: #eff6ff;
}`
  ,

  
})
export class ProductosComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly productoService = inject(ProductoService);
  private readonly productoBusquedaService = inject(ProductoBusquedaService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly productos = signal<Producto[]>([]);
  protected readonly catalogoVisible = computed(() => {
    const codigoProducto = this.filtroCodigoProducto().toLowerCase();
    const codigoBarras = this.filtroCodigoBarras().toLowerCase();
    return this.productos().filter((producto) =>
      (!codigoProducto || producto.codigoProducto.toLowerCase().includes(codigoProducto)) &&
      (!codigoBarras || producto.codigoBarras.toLowerCase().includes(codigoBarras)),
    );
  });
  protected readonly editandoId = signal<number | null>(null);
  protected readonly creando = signal(false);
  protected readonly guardando = signal(false);
  protected readonly errorEdicion = signal('');
  protected readonly proveedores = signal<ProveedorBusqueda[]>([]);
  protected readonly sugerenciasCodigoProducto = signal<ProductoBusqueda[]>([]);
  protected readonly sugerenciasCodigoBarras = signal<ProductoBusqueda[]>([]);
  protected readonly sugerenciasCodigoProductoAbiertas = signal(false);
  protected readonly sugerenciasCodigoBarrasAbiertas = signal(false);
  protected readonly cargandoCodigoProducto = signal(false);
  protected readonly cargandoCodigoBarras = signal(false);
  protected readonly errorBusquedaCatalogo = signal('');
  private readonly filtroCodigoProducto = signal('');
  private readonly filtroCodigoBarras = signal('');
  protected readonly busquedaCodigoProducto = new FormControl('', { nonNullable: true });
  protected readonly busquedaCodigoBarras = new FormControl('', { nonNullable: true });
  private readonly proveedorService = inject(ProveedorService);

protected readonly form = this.formBuilder.group({

  codigoProducto: ['', [Validators.maxLength(50)]],

  codigoBarras: [
    '',
    [Validators.required, Validators.maxLength(20)]
  ],

  nombre: [
    '',
    [Validators.required, Validators.maxLength(150)]
  ],

  descripcion: [
    ''
  ],

<<<<<<< HEAD
  peso: [null as number | null, Validators.min(0)],
=======
  marca: ['', Validators.maxLength(100)],
>>>>>>> f2147f8e677cc8c4e622967e2e16f1f3fbd34c8a

  precio: [
    0.01,
    [Validators.required, Validators.min(0.01)]
  ],

  stock: [
    0,
    [Validators.required, Validators.min(0)]
  ],

<<<<<<< HEAD
  stockMin: [0, [Validators.required, Validators.min(0)]],
  costoUnitario: [0, [Validators.required, Validators.min(0)]],
  idProductoVariant: [null as number | null, Validators.min(1)],

=======
>>>>>>> f2147f8e677cc8c4e622967e2e16f1f3fbd34c8a
  unidadMedida: ['PIEZA', [Validators.required, Validators.maxLength(20)]],
  idProveedor: [null as number | null],
  estado: ['activo', Validators.required],

  activo: [true]

});


  ngOnInit(): void {

  this.cargarProductos();
  this.configurarBusquedaPredictiva(
    this.busquedaCodigoProducto,
    this.sugerenciasCodigoProducto,
    this.sugerenciasCodigoProductoAbiertas,
    this.cargandoCodigoProducto,
    (termino) => this.filtroCodigoProducto.set(termino),
  );
  this.configurarBusquedaPredictiva(
    this.busquedaCodigoBarras,
    this.sugerenciasCodigoBarras,
    this.sugerenciasCodigoBarrasAbiertas,
    this.cargandoCodigoBarras,
    (termino) => this.filtroCodigoBarras.set(termino),
  );
  this.proveedorService.listar().subscribe({
    next: (items) => this.proveedores.set(items),
    error: () => this.errorEdicion.set('No se pudieron cargar los proveedores.'),
  });

}

  seleccionarBusqueda(producto: ProductoBusqueda): void {
    const codigoProducto = producto.codigoProducto ?? '';
    this.busquedaCodigoProducto.setValue(codigoProducto, { emitEvent: false });
    this.busquedaCodigoBarras.setValue(producto.codigoBarras, { emitEvent: false });
    this.filtroCodigoProducto.set(codigoProducto);
    this.filtroCodigoBarras.set(producto.codigoBarras);
    this.sugerenciasCodigoProducto.set([]);
    this.sugerenciasCodigoBarras.set([]);
    this.sugerenciasCodigoProductoAbiertas.set(false);
    this.sugerenciasCodigoBarrasAbiertas.set(false);
    this.errorBusquedaCatalogo.set('');
  }

  limpiarBusqueda(): void {
    this.busquedaCodigoProducto.setValue('', { emitEvent: false });
    this.busquedaCodigoBarras.setValue('', { emitEvent: false });
    this.filtroCodigoProducto.set('');
    this.filtroCodigoBarras.set('');
    this.sugerenciasCodigoProducto.set([]);
    this.sugerenciasCodigoBarras.set([]);
    this.sugerenciasCodigoProductoAbiertas.set(false);
    this.sugerenciasCodigoBarrasAbiertas.set(false);
    this.errorBusquedaCatalogo.set('');
  }

  private configurarBusquedaPredictiva(
    control: FormControl<string>,
    resultados: WritableSignal<ProductoBusqueda[]>,
    abiertas: WritableSignal<boolean>,
    cargando: WritableSignal<boolean>,
    actualizarFiltro: (termino: string) => void,
  ): void {
    control.valueChanges.pipe(
      map((termino) => termino.trim()),
      tap((termino) => {
        actualizarFiltro(termino);
        resultados.set([]);
        this.errorBusquedaCatalogo.set('');
        cargando.set(termino.length >= 2);
        abiertas.set(termino.length >= 2);
      }),
      debounceTime(250),
      distinctUntilChanged(),
      switchMap((termino) => {
        if (termino.length < 2) return of([]);
        return this.productoBusquedaService.buscar(termino).pipe(
          catchError(() => {
            this.errorBusquedaCatalogo.set('No fue posible buscar por código de producto o de barras.');
            return of([]);
          }),
        );
      }),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe((productos) => {
      resultados.set(productos);
      cargando.set(false);
      abiertas.set(control.value.trim().length >= 2);
    });
  }


  iniciarNuevo(): void {
   this.form.reset({
  codigoProducto: '',
  codigoBarras: '',
  nombre: '',
  descripcion: '',
<<<<<<< HEAD
  peso: null,
  precio: 0.01,
  stock: 0,
  stockMin: 0,
  costoUnitario: 0,
  idProductoVariant: null,
=======
  marca: '',
  precio: 0.01,
  stock: 0,
>>>>>>> f2147f8e677cc8c4e622967e2e16f1f3fbd34c8a
  unidadMedida: 'PIEZA',
  idProveedor: null,
  estado: 'activo',
  activo: true,
});
    this.errorEdicion.set('');
    this.editandoId.set(null);
    this.creando.set(true);
  }

  iniciarEdicion(producto: Producto): void {
    this.creando.set(false);
    this.form.patchValue({
      codigoProducto: producto.codigoProducto,
      codigoBarras: producto.codigoBarras,
      nombre: producto.nombre,
      descripcion: producto.descripcion,
<<<<<<< HEAD
      peso: producto.peso,
      precio: producto.precio,
      stock: producto.stock,
      stockMin: producto.stockMin,
      costoUnitario: producto.costoUnitario,
      idProductoVariant: producto.idProductoVariant,
=======
      marca: producto.marca,
      precio: producto.precio,
      stock: producto.stock,
>>>>>>> f2147f8e677cc8c4e622967e2e16f1f3fbd34c8a
      unidadMedida: producto.unidadMedida,
      estado: producto.estado,
      activo: producto.activo,
      idProveedor: producto.idProveedor,
    });
    this.errorEdicion.set('');
    this.editandoId.set(producto.id);
  }

  cancelarEdicion(): void {
    this.editandoId.set(null);
    this.creando.set(false);
    this.errorEdicion.set('');
    this.form.reset();
  }

  sincronizarActivoDesdeEstado(): void {
    this.form.controls.activo.setValue(this.form.controls.estado.value === 'activo');
  }

  sincronizarEstadoDesdeActivo(): void {
    this.form.controls.estado.setValue(this.form.controls.activo.value ? 'activo' : 'inactivo');
  }

cargarProductos(): void {
  this.productoService.listar().subscribe({

    next: (data) => {

      const mappedData: Producto[] = data.map(p => ({

        id: p.idProducto,
        codigoProducto: p.codigoProducto,
        codigoBarras: p.codigoBarras,
        nombre: p.nombre,
        descripcion: p.descripcion || '',
<<<<<<< HEAD
        peso: p.peso === null ? null : Number(p.peso),
        precio: agregarIva(Number(p.precio)),
        stock: p.stock,
        stockMin: p.stockMin ?? 0,
        costoUnitario: agregarIva(Number(p.costoUnitario ?? 0)),
        idProductoVariant: p.idProductoVariant ?? null,
=======
        marca: p.marca || '',
        precio: p.precio,
        stock: p.stock,
>>>>>>> f2147f8e677cc8c4e622967e2e16f1f3fbd34c8a
        unidadMedida: p.unidadMedida,
        estado: p.estado ?? (p.activo ? 'activo' : 'inactivo'),
        activo: p.activo,
        fechaAlta: (p.fechaRegistro ?? p.creadoEn ?? '').slice(0, 10),

        idProveedor: p.idProveedor ?? p.proveedor?.idProveedor ?? null,
        nombreProveedor: p.nombreProveedor ?? p.proveedor?.nombre ?? ''

      }));

      this.productos.set(mappedData);

    },

    error: err => {

      console.error(err);

      this.errorEdicion.set(
        'No se pudieron cargar los productos.'
      );

    }

  });

}
    guardarProducto(): void {

  const id = this.editandoId();
  const esNuevo = this.creando();

  if (
    this.form.invalid ||
    this.guardando() ||
    (!esNuevo && id === null)
  ) {

    this.form.markAllAsTouched();
    return;

  }

  this.guardando.set(true);
  this.errorEdicion.set('');

  const value = this.form.getRawValue();

  const request: ProductoRequest = {

    codigoProducto:
      value.codigoProducto?.trim() || value.codigoBarras?.trim() || '',

    codigoBarras:
      value.codigoBarras?.trim() ?? '',

    nombre:
      value.nombre?.trim() ?? '',

    descripcion:
      value.descripcion?.trim() || null,

<<<<<<< HEAD
    peso:
      value.peso === null ? null : Number(value.peso),
=======
    marca:
      value.marca?.trim() || null,
>>>>>>> f2147f8e677cc8c4e622967e2e16f1f3fbd34c8a

    precio:
      retirarIva(Number(value.precio)),

    stock:
      Number(value.stock),

<<<<<<< HEAD
    stockMin:
      Number(value.stockMin),

    costoUnitario:
      retirarIva(Number(value.costoUnitario)),

=======
>>>>>>> f2147f8e677cc8c4e622967e2e16f1f3fbd34c8a
    unidadMedida:
      value.unidadMedida?.trim() ?? 'PIEZA',

    idProveedor:
      value.idProveedor === null ? null : Number(value.idProveedor),
<<<<<<< HEAD

    idProductoVariant:
      value.idProductoVariant === null ? null : Number(value.idProductoVariant),
=======
>>>>>>> f2147f8e677cc8c4e622967e2e16f1f3fbd34c8a

    estado:
      value.estado ?? 'activo',

    activo: Boolean(value.activo),

  };

  if (esNuevo) {

    this.productoService
      .crear(request)
      .subscribe({

        next: () => {

          this.cargarProductos();

          this.guardando.set(false);

          this.cancelarEdicion();

        },

        error: (err: unknown) => {

          console.error(err);

          this.errorEdicion.set(
            'Error al guardar el producto.'
          );

          this.guardando.set(false);

        }

      });

  } else if (id !== null) {

    this.productoService
      .actualizar(id, request)
      .subscribe({

        next: () => {

          this.cargarProductos();

          this.guardando.set(false);

          this.cancelarEdicion();

        },

        error: (err: unknown) => {

          console.error(err);

          this.errorEdicion.set(
            'Error al actualizar el producto.'
          );

          this.guardando.set(false);

        }

      });

    }

  }
  
}
