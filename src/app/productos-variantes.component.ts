import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
<<<<<<< HEAD
import {
  InventarioProductoService,
  ProductoResponse,
} from './services/producto.service';
=======
import { ProductoService, ProductoResponse } from './services/producto.service';
>>>>>>> f2147f8e677cc8c4e622967e2e16f1f3fbd34c8a
import { ProductoVarianteService } from './services/producto-variante.service';
import {
  AtributoProducto,
  AtributoProductoRequest,
  AtributoValor,
  AtributoValorRequest,
  ProductoVariante,
  ProductoVarianteAtributo,
  ProductoVarianteRequest,
} from './models/producto-variante.model';

type SeccionInventario = 'variantes' | 'atributos' | 'asignaciones';

@Component({
  selector: 'app-productos-variantes',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <main class="page">
      <header class="page-header">
        <div>
          <p class="eyebrow">Inventario</p>
          <h1>Variantes y atributos</h1>
          <p class="description">Administra SKU, presentaciones y características de los productos.</p>
        </div>
        <a routerLink="/productos" class="button secondary">Volver a productos</a>
      </header>

      @if (mensaje()) { <p class="notice" role="status">{{ mensaje() }}</p> }
      @if (error()) { <p class="notice error" role="alert">{{ error() }}</p> }

      <section class="panel product-picker" aria-labelledby="producto-heading">
        <div>
          <h2 id="producto-heading">Producto base</h2>
          <p>Las variantes se registran para un producto existente del inventario.</p>
        </div>
        <div class="field">
          <label for="productoSeleccionado">Producto</label>
          <select id="productoSeleccionado" [value]="idProducto() ?? ''" (change)="cambiarProducto($event)">
            <option value="" disabled>Selecciona un producto</option>
            @for (producto of productos(); track producto.idProducto) {
              <option [value]="producto.idProducto">{{ producto.nombre }} · ID {{ producto.idProducto }}</option>
            }
          </select>
        </div>
      </section>

      <nav class="tabs" aria-label="Administración de variantes y atributos">
        <button type="button" [class.active]="seccion() === 'variantes'" [attr.aria-pressed]="seccion() === 'variantes'"
          (click)="cambiarSeccion('variantes')">Variantes</button>
        <button type="button" [class.active]="seccion() === 'atributos'" [attr.aria-pressed]="seccion() === 'atributos'"
          (click)="cambiarSeccion('atributos')">Atributos y valores</button>
        <button type="button" [class.active]="seccion() === 'asignaciones'" [attr.aria-pressed]="seccion() === 'asignaciones'"
          (click)="cambiarSeccion('asignaciones')">Atributos por variante</button>
      </nav>

      @if (seccion() === 'variantes') {
        <section class="panel" aria-labelledby="variantes-heading">
          <div class="section-heading">
            <div><h2 id="variantes-heading">Variantes del producto</h2><p>SKU, código de barras, costos, precio, peso y volumen.</p></div>
            <button type="button" class="button primary" [disabled]="idProducto() === null" (click)="nuevaVariante()">Nueva variante</button>
          </div>

          @if (editorVariante()) {
            <form class="form-card" [formGroup]="varianteForm" (ngSubmit)="guardarVariante()">
              <h3>{{ varianteEditandoId() === null ? 'Registrar variante' : 'Editar variante #' + varianteEditandoId() }}</h3>
              <div class="form-grid">
                <div class="field"><label for="sku">SKU <span aria-hidden="true">*</span></label><input id="sku" formControlName="sku" maxlength="100" required /></div>
                <div class="field"><label for="varianteCodigoBarras">Código de barras</label><input id="varianteCodigoBarras" formControlName="codigoBarras" maxlength="50" /></div>
                <div class="field"><label for="costo">Costo</label><input id="costo" type="number" min="0" step="0.01" formControlName="costo" /></div>
                <div class="field"><label for="precioVariante">Precio</label><input id="precioVariante" type="number" min="0" step="0.01" formControlName="precio" /></div>
                <div class="field"><label for="peso">Peso</label><input id="peso" type="number" min="0" step="0.001" formControlName="peso" /></div>
                <div class="field"><label for="volumen">Volumen</label><input id="volumen" type="number" min="0" step="0.001" formControlName="volumen" /></div>
                <div class="field full-width"><label for="descripcionVariante">Descripción</label><textarea id="descripcionVariante" rows="2" maxlength="250" formControlName="descripcion"></textarea></div>
                <div class="field checkbox-field"><label for="varianteActiva"><input id="varianteActiva" type="checkbox" formControlName="activo" /> Variante activa</label></div>
              </div>
              <div class="form-actions">
                <button class="button secondary" type="button" [disabled]="guardando()" (click)="cancelarVariante()">Cancelar</button>
                <button class="button primary" type="submit" [disabled]="varianteForm.invalid || guardando()">{{ guardando() ? 'Guardando…' : 'Guardar variante' }}</button>
              </div>
            </form>
          }

          @if (cargandoVariantes()) { <p class="status" role="status">Cargando variantes…</p> }
          @else if (idProducto() === null) { <p class="status">Selecciona un producto para consultar sus variantes.</p> }
          @else if (variantes().length === 0) { <p class="status">Este producto todavía no tiene variantes.</p> }
          @else {
            <div class="table-scroll" role="region" aria-label="Variantes del producto" tabindex="0">
              <table>
                <thead><tr><th scope="col">Acciones</th><th scope="col">SKU</th><th scope="col">Código de barras</th><th scope="col">Descripción</th><th scope="col">Costo</th><th scope="col">Precio</th><th scope="col">Peso</th><th scope="col">Volumen</th><th scope="col">Estado</th></tr></thead>
                <tbody>
                  @for (variante of variantes(); track variante.idVariante) {
                    <tr>
                      <td class="actions">
                        <button type="button" (click)="editarVariante(variante)">Editar</button>
                        @if (confirmarEliminarVariante() === variante.idVariante) {
                          <button type="button" class="danger" [disabled]="guardando()" (click)="eliminarVariante(variante)">Confirmar</button>
                          <button type="button" (click)="confirmarEliminarVariante.set(null)">Cancelar</button>
                        } @else { <button type="button" class="danger" (click)="confirmarEliminarVariante.set(variante.idVariante)">Eliminar</button> }
                      </td>
                      <td>{{ variante.sku }}</td><td>{{ variante.codigoBarras || '—' }}</td><td>{{ variante.descripcion || '—' }}</td>
                      <td>{{ moneda(variante.costo) }}</td><td>{{ moneda(variante.precio) }}</td><td>{{ variante.peso ?? '—' }}</td><td>{{ variante.volumen ?? '—' }}</td>
                      <td><span class="status-pill" [class.inactive]="!variante.activo">{{ variante.activo ? 'Activa' : 'Inactiva' }}</span></td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </section>
      } @else if (seccion() === 'atributos') {
        <section class="panel" aria-labelledby="atributos-heading">
          <div class="section-heading"><div><h2 id="atributos-heading">Catálogo de atributos</h2><p>Define atributos reutilizables, como color, talla o material, y registra sus valores.</p></div></div>
          <div class="two-columns">
            <form class="form-card" [formGroup]="atributoForm" (ngSubmit)="guardarAtributo()">
              <h3>{{ atributoEditandoId() === null ? 'Nuevo atributo' : 'Editar atributo' }}</h3>
              <div class="field"><label for="nombreAtributo">Nombre <span aria-hidden="true">*</span></label><input id="nombreAtributo" maxlength="50" formControlName="nombre" required /></div>
              <div class="field"><label for="descripcionAtributo">Descripción</label><textarea id="descripcionAtributo" rows="2" maxlength="200" formControlName="descripcion"></textarea></div>
              <div class="field checkbox-field"><label for="atributoActivo"><input id="atributoActivo" type="checkbox" formControlName="activo" /> Atributo activo</label></div>
              <div class="form-actions"><button type="button" class="button secondary" (click)="cancelarAtributo()">Limpiar</button><button type="submit" class="button primary" [disabled]="atributoForm.invalid || guardando()">Guardar atributo</button></div>
            </form>

            <form class="form-card" [formGroup]="valorForm" (ngSubmit)="guardarValor()">
              <h3>{{ valorEditandoId() === null ? 'Nuevo valor' : 'Editar valor' }}</h3>
              <div class="field"><label for="valorAtributoPadre">Atributo <span aria-hidden="true">*</span></label>
                <select id="valorAtributoPadre" formControlName="idAtributo" required><option [ngValue]="0" disabled>Selecciona un atributo</option>@for (atributo of atributos(); track atributo.idAtributo) { <option [ngValue]="atributo.idAtributo">{{ atributo.nombre }}</option> }</select>
              </div>
              <div class="field"><label for="valorAtributo">Valor <span aria-hidden="true">*</span></label><input id="valorAtributo" maxlength="100" formControlName="valor" required placeholder="Ej. Azul, M, Algodón" /></div>
              <div class="form-actions"><button type="button" class="button secondary" (click)="cancelarValor()">Limpiar</button><button type="submit" class="button primary" [disabled]="valorForm.invalid || guardando()">Guardar valor</button></div>
            </form>
          </div>

          @if (atributos().length === 0) { <p class="status">No hay atributos registrados.</p> }
          @else {
            <div class="table-scroll" role="region" aria-label="Catálogo de atributos y valores" tabindex="0">
              <table><thead><tr><th scope="col">Atributo</th><th scope="col">Descripción</th><th scope="col">Estado</th><th scope="col">Valores</th><th scope="col">Acciones</th></tr></thead><tbody>
                @for (atributo of atributos(); track atributo.idAtributo) {
                  <tr><td>{{ atributo.nombre }}</td><td>{{ atributo.descripcion || '—' }}</td><td>{{ atributo.activo ? 'Activo' : 'Inactivo' }}</td>
                    <td>{{ etiquetasValores(atributo.idAtributo) || '—' }}</td>
                    <td class="actions"><button type="button" (click)="editarAtributo(atributo)">Editar</button><button type="button" (click)="prepararValor(atributo.idAtributo)">Agregar valor</button>
                      @if (confirmarEliminarAtributo() === atributo.idAtributo) { <button type="button" class="danger" (click)="eliminarAtributo(atributo)">Confirmar eliminación</button><button type="button" (click)="confirmarEliminarAtributo.set(null)">Cancelar</button> }
                      @else { <button type="button" class="danger" (click)="confirmarEliminarAtributo.set(atributo.idAtributo)">Eliminar</button> }
                    </td>
                  </tr>
                }
              </tbody></table>
            </div>
          }
          @if (valores().length > 0) {
            <h3 class="subheading">Valores registrados</h3>
            <div class="chips">@for (valor of valores(); track valor.idValor) { <span class="chip">{{ nombreAtributo(valor.idAtributo) }}: {{ valor.valor }}
              <button type="button" [attr.aria-label]="'Editar valor ' + valor.valor" (click)="editarValor(valor)">Editar</button>
              @if (confirmarEliminarValor() === valor.idValor) { <button type="button" class="danger" (click)="eliminarValor(valor)">Confirmar</button><button type="button" (click)="confirmarEliminarValor.set(null)">Cancelar</button> }
              @else { <button type="button" class="danger" [attr.aria-label]="'Eliminar valor ' + valor.valor" (click)="confirmarEliminarValor.set(valor.idValor)">Eliminar</button> }
            </span> }</div>
          }
        </section>
      } @else {
        <section class="panel" aria-labelledby="asignaciones-heading">
          <div class="section-heading"><div><h2 id="asignaciones-heading">Atributos asignados a variantes</h2><p>Vincula valores del catálogo con la variante seleccionada.</p></div></div>
          @if (variantes().length === 0) { <p class="status">Primero registra una variante para poder asignarle atributos.</p> }
          @else {
            <div class="assignment-picker">
              <div class="field"><label for="varianteAtributos">Variante</label><select id="varianteAtributos" [value]="varianteAtributosId() ?? ''" (change)="cambiarVarianteAtributos($event)">@for (variante of variantes(); track variante.idVariante) { <option [value]="variante.idVariante">{{ variante.sku }} · #{{ variante.idVariante }}</option> }</select></div>
              <form class="assign-form" [formGroup]="asignacionForm" (ngSubmit)="asignarValor()">
                <div class="field"><label for="valorAsignar">Valor del atributo</label><select id="valorAsignar" formControlName="idValor"><option [ngValue]="0" disabled>Selecciona un valor</option>@for (valor of valores(); track valor.idValor) { <option [ngValue]="valor.idValor">{{ nombreAtributo(valor.idAtributo) }}: {{ valor.valor }}</option> }</select></div>
                <button type="submit" class="button primary" [disabled]="asignacionForm.invalid || guardando() || valores().length === 0">Asignar valor</button>
              </form>
            </div>
            @if (asignaciones().length === 0) { <p class="status">La variante no tiene atributos asignados.</p> }
            @else { <div class="table-scroll" role="region" aria-label="Atributos asignados" tabindex="0"><table><thead><tr><th scope="col">Atributo</th><th scope="col">Valor</th><th scope="col">Acciones</th></tr></thead><tbody>
              @for (asignacion of asignaciones(); track asignacion.idValor) { <tr><td>{{ asignacion.nombreAtributo || nombreAtributo(asignacion.idAtributo ?? idAtributoDeValor(asignacion.idValor)) }}</td><td>{{ asignacion.valor || textoValor(asignacion.idValor) }}</td><td class="actions"><button type="button" class="danger" (click)="quitarAsignacion(asignacion)">Quitar</button></td></tr> }
            </tbody></table></div> }
          }
        </section>
      }
    </main>
  `,
  styles: `
    :host { display:block; min-height:100vh; color:#172b4d; background:#f4f7fb; font-family:"Segoe UI",sans-serif; }
    .page { width:min(1280px,calc(100% - 36px)); margin:0 auto; padding:40px 0 64px; }
    .page-header,.section-heading { display:flex; align-items:center; justify-content:space-between; gap:20px; }
    .page-header { margin-bottom:22px; }
    .eyebrow { margin:0 0 6px; color:#1d4ed8; font-size:12px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; }
    h1 { margin:0; font-size:clamp(28px,4vw,36px); } h2 { margin:0; font-size:20px; } h3 { margin:0 0 16px; font-size:17px; }
    .description,.section-heading p,.product-picker p { margin:6px 0 0; color:#52637a; line-height:1.5; }
    .panel { margin-bottom:18px; padding:22px; border:1px solid #dbe4f0; border-radius:12px; background:#fff; }
    .product-picker { display:grid; grid-template-columns:1fr minmax(240px,420px); align-items:center; gap:20px; }
    .tabs { display:flex; flex-wrap:wrap; gap:6px; margin:18px 0; border-bottom:1px solid #cbd5e1; }
    .tabs button { padding:11px 14px; border:0; border-bottom:3px solid transparent; color:#334155; background:transparent; font:inherit; font-weight:650; cursor:pointer; }
    .tabs button.active { border-bottom-color:#1d4ed8; color:#123b8a; }
    .button { display:inline-flex; min-height:40px; align-items:center; justify-content:center; padding:0 14px; border:1px solid transparent; border-radius:6px; font:inherit; font-weight:650; text-decoration:none; cursor:pointer; }
    .primary { color:white; background:#1d4ed8; } .secondary { border-color:#cbd5e1; color:#172b4d; background:white; }
    .button:disabled { cursor:not-allowed; opacity:.6; }
    .field { display:grid; gap:7px; align-content:start; } label { font-size:14px; font-weight:650; }
    input,select,textarea { box-sizing:border-box; width:100%; min-height:40px; padding:9px 11px; border:1px solid #c5d0df; border-radius:6px; color:#172b4d; background:white; font:inherit; }
    textarea { resize:vertical; } input:focus-visible,select:focus-visible,textarea:focus-visible,button:focus-visible,a:focus-visible { outline:3px solid #1d4ed8; outline-offset:2px; }
    .form-card { margin:18px 0; padding:20px; border:1px solid #dbe4f0; border-radius:9px; background:#f8fafc; }
    .form-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:15px; } .full-width { grid-column:1/-1; }
    .checkbox-field label { display:flex; align-items:center; gap:8px; } .checkbox-field input { width:auto; min-height:auto; }
    .form-actions { display:flex; justify-content:flex-end; flex-wrap:wrap; gap:9px; margin-top:18px; }
    .section-heading { margin-bottom:18px; } .two-columns { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:16px; }
    .two-columns .form-card { margin:0; } .two-columns .field + .field { margin-top:14px; }
    .table-scroll { overflow:auto; max-height:65vh; margin-top:18px; border:1px solid #dbe4f0; border-radius:8px; }
    table { width:100%; border-collapse:collapse; text-align:left; white-space:nowrap; font-size:13px; }
    thead { position:sticky; top:0; color:#123b8a; background:#eaf1ff; } th,td { padding:11px 12px; border-bottom:1px solid #dbe4f0; }
    .actions { display:flex; flex-wrap:wrap; gap:9px; } .actions button,.chips button { padding:3px 2px; border:0; color:#1d4ed8; background:transparent; font:inherit; font-weight:600; cursor:pointer; }
    .danger,.error { color:#a12622 !important; } .status { padding:16px 0; margin:0; color:#52637a; } .notice { margin:12px 0; color:#166534; } .notice.error { color:#a12622; }
    .status-pill { padding:4px 8px; border-radius:999px; color:#166534; background:#dcfce7; font-weight:700; } .status-pill.inactive { color:#5d665f; background:#f3f5f3; }
    .subheading { margin-top:24px; } .chips { display:flex; flex-wrap:wrap; gap:10px; margin-top:12px; } .chip { display:flex; align-items:center; gap:8px; padding:7px 10px; border:1px solid #dbe4f0; border-radius:8px; background:#f8fafc; font-size:13px; }
    .assignment-picker { display:grid; grid-template-columns:minmax(220px,1fr) 2fr; align-items:end; gap:18px; }
    .assign-form { display:grid; grid-template-columns:1fr auto; align-items:end; gap:12px; }
    @media(max-width:760px) { .page { padding-top:28px; } .page-header,.section-heading { align-items:flex-start; flex-direction:column; } .product-picker,.two-columns,.assignment-picker { grid-template-columns:1fr; } .form-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
    @media(max-width:480px) { .form-grid,.assign-form { grid-template-columns:1fr; } .full-width { grid-column:auto; } .panel { padding:16px; } }
  `,
})
export class ProductosVariantesComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
<<<<<<< HEAD
  private readonly inventarioProductoService = inject(InventarioProductoService);
=======
  private readonly productoService = inject(ProductoService);
>>>>>>> f2147f8e677cc8c4e622967e2e16f1f3fbd34c8a
  private readonly variantesService = inject(ProductoVarianteService);

  readonly productos = signal<ProductoResponse[]>([]);
  readonly idProducto = signal<number | null>(null);
  readonly variantes = signal<ProductoVariante[]>([]);
  readonly atributos = signal<AtributoProducto[]>([]);
  readonly valores = signal<AtributoValor[]>([]);
  readonly asignaciones = signal<ProductoVarianteAtributo[]>([]);
  readonly seccion = signal<SeccionInventario>('variantes');
  readonly editorVariante = signal(false);
  readonly varianteEditandoId = signal<number | null>(null);
  readonly atributoEditandoId = signal<number | null>(null);
  readonly valorEditandoId = signal<number | null>(null);
  readonly varianteAtributosId = signal<number | null>(null);
  readonly confirmarEliminarVariante = signal<number | null>(null);
  readonly confirmarEliminarAtributo = signal<number | null>(null);
  readonly confirmarEliminarValor = signal<number | null>(null);
  readonly cargandoVariantes = signal(false);
  readonly guardando = signal(false);
  readonly mensaje = signal('');
  readonly error = signal('');

  readonly varianteForm = this.formBuilder.nonNullable.group({
    sku: ['', [Validators.required, Validators.maxLength(100)]],
    codigoBarras: ['', Validators.maxLength(50)],
    descripcion: ['', Validators.maxLength(250)],
    costo: [0, Validators.min(0)],
    precio: [0, Validators.min(0)],
    peso: [null as number | null, Validators.min(0)],
    volumen: [null as number | null, Validators.min(0)],
    activo: [true],
  });

  readonly atributoForm = this.formBuilder.nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(50)]],
    descripcion: ['', Validators.maxLength(200)],
    activo: [true],
  });

  readonly valorForm = this.formBuilder.nonNullable.group({
    idAtributo: [0, [Validators.required, Validators.min(1)]],
    valor: ['', [Validators.required, Validators.maxLength(100)]],
  });

  readonly asignacionForm = this.formBuilder.nonNullable.group({
    idValor: [0, [Validators.required, Validators.min(1)]],
  });

  ngOnInit(): void {
<<<<<<< HEAD
    this.inventarioProductoService.listar().subscribe({
=======
    this.productoService.listar().subscribe({
>>>>>>> f2147f8e677cc8c4e622967e2e16f1f3fbd34c8a
      next: (productos) => {
        this.productos.set(productos);
        if (productos.length) {
          this.idProducto.set(productos[0].idProducto);
          this.cargarVariantes();
        }
      },
      error: () => this.error.set('No se pudieron cargar los productos del inventario.'),
    });
    this.cargarCatalogos();
  }

  cambiarSeccion(seccion: SeccionInventario): void {
    this.seccion.set(seccion);
    this.mensaje.set('');
    this.error.set('');
  }

  cambiarProducto(event: Event): void {
    const id = Number((event.target as HTMLSelectElement).value);
    this.idProducto.set(Number.isInteger(id) && id > 0 ? id : null);
    this.varianteAtributosId.set(null);
    this.asignaciones.set([]);
    this.cancelarVariante();
    this.cargarVariantes();
  }

  nuevaVariante(): void {
    this.varianteForm.reset({ sku: '', codigoBarras: '', descripcion: '', costo: 0, precio: 0, peso: null, volumen: null, activo: true });
    this.varianteEditandoId.set(null);
    this.editorVariante.set(true);
    this.limpiarMensajes();
  }

  editarVariante(variante: ProductoVariante): void {
    this.varianteForm.reset({
      sku: variante.sku,
      codigoBarras: variante.codigoBarras ?? '',
      descripcion: variante.descripcion ?? '',
      costo: variante.costo,
      precio: variante.precio,
      peso: variante.peso,
      volumen: variante.volumen,
      activo: variante.activo,
    });
    this.varianteEditandoId.set(variante.idVariante);
    this.editorVariante.set(true);
    this.limpiarMensajes();
  }

  cancelarVariante(): void {
    this.editorVariante.set(false);
    this.varianteEditandoId.set(null);
    this.varianteForm.reset({ sku: '', codigoBarras: '', descripcion: '', costo: 0, precio: 0, peso: null, volumen: null, activo: true });
  }

  guardarVariante(): void {
    const idProducto = this.idProducto();
    if (this.varianteForm.invalid || idProducto === null || this.guardando()) {
      this.varianteForm.markAllAsTouched();
      return;
    }
    const form = this.varianteForm.getRawValue();
    const request: ProductoVarianteRequest = {
      idProducto,
      sku: form.sku.trim(),
      codigoBarras: form.codigoBarras.trim() || null,
      descripcion: form.descripcion.trim() || null,
      costo: Number(form.costo),
      precio: Number(form.precio),
      peso: form.peso === null || form.peso === 0 ? null : Number(form.peso),
      volumen: form.volumen === null || form.volumen === 0 ? null : Number(form.volumen),
      activo: form.activo,
    };
    const id = this.varianteEditandoId();
    this.guardando.set(true);
    const request$ = id === null ? this.variantesService.crearVariante(request) : this.variantesService.actualizarVariante(id, request);
    request$.subscribe({
      next: () => {
        this.mensaje.set(id === null ? 'Variante creada correctamente.' : 'Variante actualizada correctamente.');
        this.cancelarVariante();
        this.cargarVariantes();
        this.guardando.set(false);
      },
      error: () => { this.error.set('No se pudo guardar la variante. Verifica que el SKU y el código de barras no estén duplicados.'); this.guardando.set(false); },
    });
  }

  eliminarVariante(variante: ProductoVariante): void {
    this.guardando.set(true);
    this.variantesService.eliminarVariante(variante.idVariante).subscribe({
      next: () => {
        this.confirmarEliminarVariante.set(null);
        this.mensaje.set(`Variante ${variante.sku} eliminada.`);
        this.cargarVariantes();
        this.guardando.set(false);
      },
      error: () => { this.error.set('No se pudo eliminar la variante. Comprueba que no tenga relaciones asociadas.'); this.guardando.set(false); },
    });
  }

  guardarAtributo(): void {
    if (this.atributoForm.invalid || this.guardando()) { this.atributoForm.markAllAsTouched(); return; }
    const value = this.atributoForm.getRawValue();
    const request: AtributoProductoRequest = { nombre: value.nombre.trim(), descripcion: value.descripcion.trim() || null, activo: value.activo };
    const id = this.atributoEditandoId();
    this.ejecutarGuardado(id === null ? this.variantesService.crearAtributo(request) : this.variantesService.actualizarAtributo(id, request),
      id === null ? 'Atributo creado correctamente.' : 'Atributo actualizado correctamente.',
      'No se pudo guardar el atributo. El nombre debe ser único.', () => { this.cancelarAtributo(); this.cargarCatalogos(); });
  }

  editarAtributo(atributo: AtributoProducto): void {
    this.atributoEditandoId.set(atributo.idAtributo);
    this.atributoForm.reset({ nombre: atributo.nombre, descripcion: atributo.descripcion ?? '', activo: atributo.activo });
    this.limpiarMensajes();
  }

  cancelarAtributo(): void {
    this.atributoEditandoId.set(null);
    this.atributoForm.reset({ nombre: '', descripcion: '', activo: true });
  }

  eliminarAtributo(atributo: AtributoProducto): void {
    this.variantesService.eliminarAtributo(atributo.idAtributo).subscribe({
      next: () => { this.confirmarEliminarAtributo.set(null); this.mensaje.set('Atributo eliminado.'); this.cargarCatalogos(); },
      error: () => this.error.set('No se pudo eliminar el atributo; puede tener valores asociados.'),
    });
  }

  prepararValor(idAtributo: number): void {
    this.valorEditandoId.set(null);
    this.valorForm.reset({ idAtributo, valor: '' });
    this.limpiarMensajes();
  }

  guardarValor(): void {
    if (this.valorForm.invalid || this.guardando()) { this.valorForm.markAllAsTouched(); return; }
    const value = this.valorForm.getRawValue();
    const request: AtributoValorRequest = { idAtributo: Number(value.idAtributo), valor: value.valor.trim() };
    const id = this.valorEditandoId();
    this.ejecutarGuardado(id === null ? this.variantesService.crearValor(request) : this.variantesService.actualizarValor(id, request),
      id === null ? 'Valor agregado correctamente.' : 'Valor actualizado correctamente.',
      'No se pudo guardar el valor del atributo.', () => { this.cancelarValor(); this.cargarCatalogos(); });
  }

  editarValor(valor: AtributoValor): void {
    this.valorEditandoId.set(valor.idValor);
    this.valorForm.reset({ idAtributo: valor.idAtributo, valor: valor.valor });
    this.limpiarMensajes();
  }

  cancelarValor(): void {
    this.valorEditandoId.set(null);
    this.valorForm.reset({ idAtributo: 0, valor: '' });
  }

  eliminarValor(valor: AtributoValor): void {
    this.variantesService.eliminarValor(valor.idValor).subscribe({
      next: () => { this.confirmarEliminarValor.set(null); this.mensaje.set('Valor eliminado.'); this.cargarCatalogos(); this.cargarAsignaciones(); },
      error: () => this.error.set('No se pudo eliminar el valor; puede estar asignado a una variante.'),
    });
  }

  cambiarVarianteAtributos(event: Event): void {
    const id = Number((event.target as HTMLSelectElement).value);
    this.varianteAtributosId.set(id > 0 ? id : null);
    this.asignacionForm.reset({ idValor: 0 });
    this.cargarAsignaciones();
  }

  asignarValor(): void {
    const idVariante = this.varianteAtributosId();
    const idValor = this.asignacionForm.controls.idValor.value;
    if (idVariante === null || idValor < 1 || this.guardando()) return;
    this.guardando.set(true);
    this.variantesService.asignarAtributo({ idVariante, idValor }).subscribe({
      next: () => { this.mensaje.set('Atributo asignado a la variante.'); this.asignacionForm.reset({ idValor: 0 }); this.cargarAsignaciones(); this.guardando.set(false); },
      error: () => { this.error.set('No se pudo asignar el valor; quizá ya está asociado con esta variante.'); this.guardando.set(false); },
    });
  }

  quitarAsignacion(asignacion: ProductoVarianteAtributo): void {
    this.variantesService.quitarAtributo(asignacion.idVariante, asignacion.idValor).subscribe({
      next: () => { this.mensaje.set('Atributo quitado de la variante.'); this.cargarAsignaciones(); },
      error: () => this.error.set('No se pudo quitar el atributo de la variante.'),
    });
  }

  nombreAtributo(id: number | undefined): string {
    return this.atributos().find((item) => item.idAtributo === id)?.nombre ?? `Atributo ${id ?? ''}`;
  }

  textoValor(id: number): string {
    return this.valores().find((item) => item.idValor === id)?.valor ?? `Valor ${id}`;
  }

  idAtributoDeValor(idValor: number): number | undefined {
    return this.valores().find((item) => item.idValor === idValor)?.idAtributo;
  }

  etiquetasValores(idAtributo: number): string {
    return this.valores().filter((item) => item.idAtributo === idAtributo).map((item) => item.valor).join(', ');
  }

  moneda(value: number): string {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(value ?? 0);
  }

  private cargarVariantes(): void {
    const idProducto = this.idProducto();
    if (idProducto === null) { this.variantes.set([]); this.cargandoVariantes.set(false); return; }
    this.cargandoVariantes.set(true);
    this.variantesService.listarVariantes().subscribe({
      next: (items) => {
        const variantesProducto = items.filter((item) => item.idProducto === idProducto);
        this.variantes.set(variantesProducto);
        if (!variantesProducto.some((item) => item.idVariante === this.varianteAtributosId())) this.varianteAtributosId.set(variantesProducto[0]?.idVariante ?? null);
        this.cargandoVariantes.set(false);
        this.cargarAsignaciones();
      },
      error: () => { this.error.set('No se pudieron cargar las variantes.'); this.cargandoVariantes.set(false); },
    });
  }

  private cargarCatalogos(): void {
    this.variantesService.listarAtributos().subscribe({
      next: (items) => this.atributos.set(items),
      error: () => this.error.set('No se pudo cargar el catálogo de atributos.'),
    });
    this.variantesService.listarValores().subscribe({
      next: (items) => this.valores.set(items),
      error: () => this.error.set('No se pudieron cargar los valores de atributos.'),
    });
  }

  private cargarAsignaciones(): void {
    const id = this.varianteAtributosId();
    if (id === null) { this.asignaciones.set([]); return; }
    this.variantesService.listarAtributosVariante().subscribe({
      next: (items) => this.asignaciones.set(items.filter((item) => item.idVariante === id)),
      error: () => this.error.set('No se pudieron cargar los atributos de la variante.'),
    });
  }

  private ejecutarGuardado<T>(request: import('rxjs').Observable<T>, exito: string, fallo: string, despues: () => void): void {
    this.guardando.set(true);
    this.limpiarMensajes();
    request.subscribe({
      next: () => { this.mensaje.set(exito); despues(); this.guardando.set(false); },
      error: () => { this.error.set(fallo); this.guardando.set(false); },
    });
  }

  private limpiarMensajes(): void { this.mensaje.set(''); this.error.set(''); }
}