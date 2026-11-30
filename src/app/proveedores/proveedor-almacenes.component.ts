import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Almacen } from '../models/almacen.model';
import { Proveedor } from '../models/proveedor.model';
import { ProveedorAlmacen, ProveedorAlmacenRequest } from '../models/proveedor-almacen.model';
import { AlmacenService } from '../services/almacen.service';
import { ProveedorAlmacenService } from '../services/proveedor-almacen.service';
import { ProveedorService } from '../services/proveedor.service';

@Component({
  selector: 'app-proveedor-almacenes',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <main class="page">
      <header class="page-header">
        <div>
          <p class="eyebrow">Proveedores</p>
          <h1>Proveedores por almacén</h1>
          <p class="description">Asocia proveedores con almacenes y define preferencia y plazo de entrega.</p>
        </div>
        <a routerLink="/proveedores" class="button secondary">Volver a proveedores</a>
      </header>

      @if (mensaje()) { <p class="message success" role="status">{{ mensaje() }}</p> }
      @if (error()) { <p class="message error" role="alert">{{ error() }}</p> }

      <section class="panel" aria-labelledby="relaciones-heading">
        <div class="section-heading">
          <div><h2 id="relaciones-heading">Relaciones proveedor–almacén</h2><p>La combinación proveedor y almacén debe ser única.</p></div>
          <button type="button" class="button primary" (click)="nuevo()" [disabled]="proveedores().length === 0 || almacenes().length === 0">Nueva relación</button>
        </div>

        <div class="filter field">
          <label for="filtroProveedor">Filtrar por proveedor</label>
          <select id="filtroProveedor" [value]="filtroProveedorId() ?? ''" (change)="cambiarFiltro($event)">
            <option value="">Todos los proveedores</option>
            @for (proveedor of proveedores(); track proveedor.idProveedor) {
              <option [value]="proveedor.idProveedor">{{ proveedor.nombre }}</option>
            }
          </select>
        </div>

        @if (editor()) {
          <form class="form-card" [formGroup]="form" (ngSubmit)="guardar()" novalidate>
            <h3>{{ editandoId() === null ? 'Nueva relación' : 'Editar relación' }}</h3>
            <div class="form-grid">
              <div class="field">
                <label for="proveedor">Proveedor <span aria-hidden="true">*</span></label>
                <select id="proveedor" formControlName="idProveedor" required>
                  <option [ngValue]="0" disabled>Selecciona proveedor</option>
                  @for (proveedor of proveedores(); track proveedor.idProveedor) {
                    <option [ngValue]="proveedor.idProveedor">{{ proveedor.nombre }}</option>
                  }
                </select>
              </div>
              <div class="field">
                <label for="almacen">Almacén <span aria-hidden="true">*</span></label>
                <select id="almacen" formControlName="idAlmacen" required>
                  <option [ngValue]="0" disabled>Selecciona almacén</option>
                  @for (almacen of almacenes(); track almacen.idAlmacen) {
                    <option [ngValue]="almacen.idAlmacen">{{ almacen.codigo }} · {{ almacen.nombre }}</option>
                  }
                </select>
              </div>
              <div class="field">
                <label for="plazoEntrega">Plazo de entrega (días)</label>
                <input id="plazoEntrega" type="number" min="0" step="1" formControlName="plazoEntregaDias" />
              </div>
              <div class="field full-width">
                <label for="observaciones">Observaciones</label>
                <textarea id="observaciones" maxlength="250" rows="3" formControlName="observaciones"></textarea>
              </div>
              <div class="field checkbox-field"><label for="preferente"><input id="preferente" type="checkbox" formControlName="proveedorPreferente" /> Proveedor preferente para este almacén</label></div>
              <div class="field checkbox-field"><label for="activo"><input id="activo" type="checkbox" formControlName="activo" /> Relación activa</label></div>
            </div>
            <div class="form-actions">
              <button type="button" class="button secondary" [disabled]="guardando()" (click)="cancelar()">Cancelar</button>
              <button type="submit" class="button primary" [disabled]="form.invalid || guardando()">{{ guardando() ? 'Guardando…' : 'Guardar relación' }}</button>
            </div>
          </form>
        }

        @if (cargando()) { <p class="message" role="status">Cargando relaciones…</p> }
        @else if (relacionesVisibles().length === 0) { <p class="message">No hay relaciones para mostrar.</p> }
        @else {
          <div class="table-wrap" role="region" aria-label="Relaciones entre proveedores y almacenes" tabindex="0">
            <table>
              <thead><tr><th scope="col">Proveedor</th><th scope="col">Almacén</th><th scope="col">Preferente</th><th scope="col">Entrega</th><th scope="col">Observaciones</th><th scope="col">Estado</th><th scope="col">Acciones</th></tr></thead>
              <tbody>
                @for (relacion of relacionesVisibles(); track relacion.idProveedorAlmacen) {
                  <tr>
                    <td>{{ relacion.nombreProveedor }}</td><td>{{ relacion.nombreAlmacen }}</td>
                    <td>{{ relacion.proveedorPreferente ? 'Sí' : 'No' }}</td>
                    <td>{{ relacion.plazoEntregaDias === null ? '—' : relacion.plazoEntregaDias + ' días' }}</td>
                    <td>{{ relacion.observaciones || '—' }}</td>
                    <td><span class="badge" [class.inactive]="!relacion.activo">{{ relacion.activo ? 'Activa' : 'Inactiva' }}</span></td>
                    <td class="actions">
                      <button type="button" (click)="editar(relacion)">Editar</button>
                      @if (confirmarEliminarId() === relacion.idProveedorAlmacen) {
                        <button type="button" class="danger" [disabled]="guardando()" (click)="eliminar(relacion)">Confirmar</button>
                        <button type="button" [disabled]="guardando()" (click)="confirmarEliminarId.set(null)">Cancelar</button>
                      } @else {
                        <button type="button" class="danger" (click)="confirmarEliminarId.set(relacion.idProveedorAlmacen)">Eliminar</button>
                      }
                    </td>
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
    .page { width:min(1160px,calc(100% - 36px)); margin:0 auto; padding:42px 0 64px; }
    .page-header,.section-heading { display:flex; align-items:center; justify-content:space-between; gap:20px; }
    .page-header { margin-bottom:22px; } .eyebrow { margin:0 0 6px; color:#1d4ed8; font-size:12px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; }
    h1 { margin:0; font-size:clamp(28px,4vw,36px); } h2 { margin:0; font-size:20px; } h3 { margin:0 0 16px; font-size:17px; }
    .description,.section-heading p { margin:6px 0 0; color:#52637a; line-height:1.5; }
    .panel { padding:22px; border:1px solid #dbe4f0; border-radius:12px; background:#fff; }
    .section-heading { margin-bottom:18px; } .button { display:inline-flex; min-height:40px; align-items:center; justify-content:center; padding:0 14px; border:1px solid transparent; border-radius:6px; font:inherit; font-weight:650; text-decoration:none; cursor:pointer; }
    .primary { color:#fff; background:#1d4ed8; } .secondary { border-color:#cbd5e1; color:#172b4d; background:#fff; } .button:disabled { cursor:not-allowed; opacity:.6; }
    .field { display:grid; gap:7px; align-content:start; } label { font-size:14px; font-weight:650; }
    input,select,textarea { box-sizing:border-box; width:100%; min-height:40px; padding:9px 11px; border:1px solid #c5d0df; border-radius:6px; color:#172b4d; background:#fff; font:inherit; }
    textarea { resize:vertical; } input:focus-visible,select:focus-visible,textarea:focus-visible,button:focus-visible,a:focus-visible { outline:3px solid #1d4ed8; outline-offset:2px; }
    .filter { max-width:440px; margin:16px 0; } .form-card { margin:18px 0; padding:20px; border:1px solid #dbe4f0; border-radius:9px; background:#f8fafc; }
    .form-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:15px; } .full-width { grid-column:1/-1; }
    .checkbox-field label { display:flex; align-items:center; gap:8px; } .checkbox-field input { width:auto; min-height:auto; }
    .form-actions { display:flex; justify-content:flex-end; flex-wrap:wrap; gap:10px; margin-top:18px; }
    .table-wrap { overflow:auto; max-height:65vh; margin-top:16px; border:1px solid #dbe4f0; border-radius:8px; } table { width:100%; border-collapse:collapse; text-align:left; white-space:nowrap; font-size:13px; }
    thead { position:sticky; top:0; color:#123b8a; background:#eaf1ff; } th,td { padding:12px; border-bottom:1px solid #dbe4f0; }
    .actions { display:flex; flex-wrap:wrap; gap:10px; } .actions button { padding:3px 2px; border:0; color:#1d4ed8; background:transparent; font:inherit; font-weight:600; cursor:pointer; }
    .danger,.error { color:#a12622!important; } .message { margin:14px 0; color:#52637a; } .message.success { color:#166534; } .message.error { color:#a12622; }
    .badge { padding:4px 8px; border-radius:999px; color:#166534; background:#dcfce7; font-weight:700; } .badge.inactive { color:#5d665f; background:#f3f5f3; }
    @media(max-width:680px) { .page { padding-top:30px; } .page-header,.section-heading { align-items:flex-start; flex-direction:column; } .form-grid { grid-template-columns:1fr; } .full-width { grid-column:auto; } .panel { padding:16px; } }
  `,
})
export class ProveedorAlmacenesComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly proveedorService = inject(ProveedorService);
  private readonly almacenService = inject(AlmacenService);
  private readonly proveedorAlmacenService = inject(ProveedorAlmacenService);

  readonly proveedores = signal<Proveedor[]>([]);
  readonly almacenes = signal<Almacen[]>([]);
  readonly relaciones = signal<ProveedorAlmacen[]>([]);
  readonly filtroProveedorId = signal<number | null>(null);
  readonly editandoId = signal<number | null>(null);
  readonly confirmarEliminarId = signal<number | null>(null);
  readonly editor = signal(false);
  readonly cargando = signal(true);
  readonly guardando = signal(false);
  readonly mensaje = signal('');
  readonly error = signal('');

  readonly form = this.formBuilder.nonNullable.group({
    idProveedor: [0, [Validators.required, Validators.min(1)]],
    idAlmacen: [0, [Validators.required, Validators.min(1)]],
    proveedorPreferente: [false],
    plazoEntregaDias: [null as number | null, Validators.min(0)],
    observaciones: ['', Validators.maxLength(250)],
    activo: [true],
  });

  ngOnInit(): void {
    this.proveedorService.listar().subscribe({
      next: (items) => this.proveedores.set(items),
      error: () => this.error.set('No se pudieron cargar los proveedores.'),
    });
    this.almacenService.listarAlmacenes().subscribe({
      next: (items) => this.almacenes.set(items),
      error: () => this.error.set('No se pudieron cargar los almacenes.'),
    });
    this.cargar();
  }

  relacionesVisibles(): ProveedorAlmacen[] {
    const proveedorId = this.filtroProveedorId();
    return proveedorId === null ? this.relaciones() : this.relaciones().filter((item) => item.idProveedor === proveedorId);
  }

  cambiarFiltro(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.filtroProveedorId.set(value ? Number(value) : null);
  }

  nuevo(): void {
    this.editandoId.set(null);
    this.form.reset({ idProveedor: 0, idAlmacen: 0, proveedorPreferente: false, plazoEntregaDias: null, observaciones: '', activo: true });
    this.editor.set(true);
    this.limpiarMensajes();
  }

  editar(relacion: ProveedorAlmacen): void {
    this.editandoId.set(relacion.idProveedorAlmacen);
    this.form.reset({
      idProveedor: relacion.idProveedor,
      idAlmacen: relacion.idAlmacen,
      proveedorPreferente: relacion.proveedorPreferente,
      plazoEntregaDias: relacion.plazoEntregaDias,
      observaciones: relacion.observaciones ?? '',
      activo: relacion.activo,
    });
    this.editor.set(true);
    this.limpiarMensajes();
  }

  cancelar(): void {
    this.editor.set(false);
    this.editandoId.set(null);
    this.form.reset({ idProveedor: 0, idAlmacen: 0, proveedorPreferente: false, plazoEntregaDias: null, observaciones: '', activo: true });
  }

  guardar(): void {
    if (this.form.invalid || this.guardando()) { this.form.markAllAsTouched(); return; }
    const value = this.form.getRawValue();
    const request: ProveedorAlmacenRequest = {
      idProveedor: Number(value.idProveedor),
      idAlmacen: Number(value.idAlmacen),
      proveedorPreferente: value.proveedorPreferente,
      plazoEntregaDias: value.plazoEntregaDias === null ? null : Number(value.plazoEntregaDias),
      observaciones: value.observaciones.trim() || null,
      activo: value.activo,
    };
    const id = this.editandoId();
    this.guardando.set(true);
    const request$ = id === null ? this.proveedorAlmacenService.crear(request) : this.proveedorAlmacenService.actualizar(id, request);
    request$.subscribe({
      next: (relacion) => {
        this.mensaje.set(id === null ? 'Relación proveedor–almacén creada.' : 'Relación proveedor–almacén actualizada.');
        this.relaciones.update((items) => id === null
          ? [...items, relacion]
          : items.map((item) => item.idProveedorAlmacen === id ? relacion : item));
        this.cancelar();
        this.guardando.set(false);
      },
      error: (response: { status?: number }) => {
        this.error.set(response.status === 409
          ? 'Ya existe una relación para ese proveedor y almacén.'
          : 'No se pudo guardar la relación. Verifica que el proveedor y el almacén existan.');
        this.guardando.set(false);
      },
    });
  }

  eliminar(relacion: ProveedorAlmacen): void {
    if (this.confirmarEliminarId() !== relacion.idProveedorAlmacen || this.guardando()) return;
    this.guardando.set(true);
    this.proveedorAlmacenService.eliminar(relacion.idProveedorAlmacen).subscribe({
      next: () => {
        this.relaciones.update((items) => items.filter((item) => item.idProveedorAlmacen !== relacion.idProveedorAlmacen));
        this.confirmarEliminarId.set(null);
        this.mensaje.set('Relación eliminada.');
        this.guardando.set(false);
      },
      error: () => { this.error.set('No se pudo eliminar la relación.'); this.guardando.set(false); },
    });
  }

  private cargar(): void {
    this.cargando.set(true);
    this.proveedorAlmacenService.listar().subscribe({
      next: (items) => { this.relaciones.set(items); this.cargando.set(false); },
      error: () => { this.error.set('No se pudieron cargar las relaciones proveedor–almacén.'); this.cargando.set(false); },
    });
  }

  private limpiarMensajes(): void { this.mensaje.set(''); this.error.set(''); }
}
