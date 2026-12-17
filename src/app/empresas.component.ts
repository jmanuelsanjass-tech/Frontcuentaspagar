import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Empresa, EmpresaRequest, EmpresaService } from './services/empresa.service';

@Component({
  selector: 'app-empresas',
  imports: [DatePipe, ReactiveFormsModule, RouterLink],
  template: `
    <main class="page">
      <header class="page-header">
        <div>
          <p class="eyebrow">Administración</p>
          <h1>Empresas</h1>
          <p>Administra las entidades fiscales disponibles en el sistema.</p>
        </div>
        <a routerLink="/" class="secondary-button">Volver al menú</a>
      </header>

      @if (mensaje()) { <p class="notice" role="status">{{ mensaje() }}</p> }
      @if (error()) { <p class="error" role="alert">{{ error() }}</p> }

      <section class="panel">
        <div class="section-heading">
          <h2>Directorio empresarial</h2>
          <button type="button" class="primary-button" (click)="nuevaEmpresa()" [disabled]="ocupado()">
            Nueva empresa
          </button>
        </div>

        @if (formVisible()) {
          <form class="form" [formGroup]="form" (ngSubmit)="guardar()">
            <h3>{{ editandoId() ? 'Modificar empresa' : 'Registrar empresa' }}</h3>
            <div class="form-grid">
              <div class="field"><label for="rfc">RFC *</label><input id="rfc" formControlName="rfc" maxlength="13" autocomplete="off" /></div>
              <div class="field"><label for="razonSocial">Razón social *</label><input id="razonSocial" formControlName="razonSocial" maxlength="255" /></div>
              <div class="field"><label for="nombreComercial">Nombre comercial</label><input id="nombreComercial" formControlName="nombreComercial" maxlength="255" /></div>
              <div class="field"><label for="telefono">Teléfono</label><input id="telefono" type="tel" formControlName="telefono" maxlength="20" /></div>
              <div class="field"><label for="correo">Correo</label><input id="correo" type="email" formControlName="correo" maxlength="100" /></div>
              <label class="checkbox"><input type="checkbox" formControlName="activo" /> Empresa activa</label>
              <div class="field full"><label for="direccion">Dirección</label><input id="direccion" formControlName="direccion" maxlength="255" /></div>
              <div class="field full">
                <label for="empresaUuid">UUID de la empresa</label>
                <div class="uuid-field">
                  <input
                    id="empresaUuid"
                    [value]="editandoId() ?? 'Se generará al crear la empresa'"
                    readonly
                    aria-describedby="uuid-help"
                  />
                  @if (editandoId()) {
                    <button type="button" class="secondary-button" (click)="copiarUuid(editandoId()!)">
                      Copiar UUID
                    </button>
                  }
                </div>
                <p id="uuid-help" class="field-help">Identificador único usado por facturas y movimientos contables.</p>
              </div>
            </div>
            <div class="actions">
              <button type="submit" class="primary-button" [disabled]="form.invalid || ocupado()">Guardar</button>
              <button type="button" class="secondary-button" (click)="cancelar()">Cancelar</button>
            </div>
          </form>
        }

        @if (cargando()) {
          <p role="status">Cargando empresas…</p>
        } @else if (empresas().length === 0) {
          <p class="empty">No hay empresas registradas.</p>
        } @else {
          <div class="table-scroll" role="region" aria-label="Empresas registradas" tabindex="0">
            <table>
              <thead><tr><th>UUID</th><th>RFC</th><th>Razón social</th><th>Nombre comercial</th><th>Contacto</th><th>Estado</th><th>Alta</th><th>Acciones</th></tr></thead>
              <tbody>
                @for (empresa of empresas(); track empresa.id) {
                  <tr>
                    <td><button type="button" class="uuid-button" [attr.aria-label]="'Copiar UUID de ' + empresa.razonSocial" (click)="copiarUuid(empresa.id)">{{ empresa.id }}</button></td>
                    <td>{{ empresa.rfc }}</td>
                    <td>{{ empresa.razonSocial }}</td>
                    <td>{{ empresa.nombreComercial || '—' }}</td>
                    <td>{{ empresa.telefono || empresa.correo || '—' }}</td>
                    <td><span class="status" [class.inactive]="!empresa.activo">{{ empresa.activo ? 'Activa' : 'Inactiva' }}</span></td>
                    <td>{{ empresa.creadoEn ? (empresa.creadoEn | date:'mediumDate') : '—' }}</td>
                    <td>
                      <div class="row-actions">
                        <button type="button" class="text-button" [disabled]="ocupado()" (click)="editar(empresa)">Modificar</button>
                        <button type="button" class="text-button" [disabled]="ocupado()" (click)="cambiarEstado(empresa)">{{ empresa.activo ? 'Desactivar' : 'Activar' }}</button>
                        <button type="button" class="text-button danger" [disabled]="ocupado()" (click)="eliminar(empresa)">Eliminar</button>
                      </div>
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
    :host { display:block; min-height:calc(100vh - 76px); color:#172b4d; background:#f4f7fb; font-family:"Segoe UI",sans-serif; }
    .page { width:min(1180px,calc(100% - 40px)); margin:auto; padding:38px 0 64px; }
    .page-header,.section-heading,.actions,.row-actions { display:flex; align-items:center; gap:12px; }
    .page-header,.section-heading { justify-content:space-between; }
    .page-header { margin-bottom:20px; } h1,h2,h3 { margin:0; } .eyebrow { color:#1d4ed8; font-size:12px; font-weight:700; text-transform:uppercase; }
    .panel { border:1px solid #dbe4f0; border-radius:12px; padding:22px; background:#fff; }
    .form { margin:18px 0 24px; padding:18px; border:1px solid #dbe4f0; border-radius:10px; background:#f8fafc; }
    .form-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:14px; margin:16px 0; }
    .field { display:grid; gap:6px; } .field.full { grid-column:1/-1; } label { font-size:13px; font-weight:700; }
    input { min-height:42px; box-sizing:border-box; width:100%; border:1px solid #aab7c8; border-radius:6px; padding:8px 10px; font:inherit; }
    .checkbox { display:flex; align-items:center; align-self:end; min-height:42px; } .checkbox input { width:18px; min-height:18px; margin:0 8px 0 0; }
    .primary-button,.secondary-button { min-height:40px; border-radius:6px; padding:8px 13px; font-weight:700; text-decoration:none; cursor:pointer; }
    .primary-button { border:1px solid #1d4ed8; color:#fff; background:#1d4ed8; } .secondary-button { border:1px solid #c5d0df; color:#1d4ed8; background:#fff; }
    .text-button { border:0; padding:4px; color:#1d4ed8; background:transparent; font-weight:700; cursor:pointer; } .text-button.danger { color:#991b1b; }
    .table-scroll { overflow:auto; margin-top:18px; } table { width:100%; border-collapse:collapse; } th,td { border-bottom:1px solid #e2e8f0; padding:11px 9px; text-align:left; }
    th { background:#f8fafc; } .status { border-radius:999px; padding:4px 8px; color:#166534; background:#dcfce7; } .status.inactive { color:#991b1b; background:#fee2e2; }
    .notice,.empty { color:#52637a; } .error { color:#991b1b; }
    .uuid-field { display:flex; align-items:center; gap:8px; }
    .uuid-field input { font-family:Consolas,"Courier New",monospace; }
    .field-help { margin:0; color:#52637a; font-size:12px; }
    .uuid-button { max-width:210px; border:0; padding:4px; overflow:hidden; color:#1d4ed8; background:transparent; font-family:Consolas,"Courier New",monospace; font-size:12px; text-overflow:ellipsis; cursor:pointer; }
    button:disabled { cursor:not-allowed; opacity:.65; } button:focus-visible,a:focus-visible,input:focus-visible { outline:3px solid #1d4ed8; outline-offset:2px; }
    @media(max-width:720px) { .page { width:min(100% - 24px,1180px); } .page-header,.section-heading { align-items:flex-start; flex-direction:column; } .form-grid { grid-template-columns:1fr; } .field.full { grid-column:auto; } }
  `,
})
export class EmpresasComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(EmpresaService);
  readonly empresas = signal<Empresa[]>([]);
  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly eliminando = signal(false);
  readonly ocupado = signal(false);
  readonly formVisible = signal(false);
  readonly editandoId = signal<string | null>(null);
  readonly mensaje = signal('');
  readonly error = signal('');

  readonly form = this.fb.nonNullable.group({
    rfc: ['', [Validators.required, Validators.maxLength(13)]],
    razonSocial: ['', [Validators.required, Validators.maxLength(255)]],
    nombreComercial: ['', Validators.maxLength(255)],
    direccion: ['', Validators.maxLength(255)],
    telefono: ['', Validators.maxLength(20)],
    correo: ['', [Validators.email, Validators.maxLength(100)]],
    activo: true,
  });

  ngOnInit(): void { this.cargar(); }

  cargar(): void {
    this.cargando.set(true); this.error.set('');
    this.service.listar().subscribe({
      next: items => { this.empresas.set(items); this.cargando.set(false); },
      error: error => { this.error.set(this.errorMessage(error, 'No se pudieron cargar las empresas.')); this.cargando.set(false); },
    });
  }

  nuevaEmpresa(): void {
    this.editandoId.set(null);
    this.form.reset({ rfc:'', razonSocial:'', nombreComercial:'', direccion:'', telefono:'', correo:'', activo:true });
    this.formVisible.set(true); this.mensaje.set('');
  }

  editar(empresa: Empresa): void {
    this.editandoId.set(empresa.id);
    this.form.reset({ rfc:empresa.rfc, razonSocial:empresa.razonSocial, nombreComercial:empresa.nombreComercial ?? '', direccion:empresa.direccion ?? '', telefono:empresa.telefono ?? '', correo:empresa.correo ?? '', activo:empresa.activo });
    this.formVisible.set(true); this.mensaje.set('');
  }

  cancelar(): void { this.formVisible.set(false); this.editandoId.set(null); }

  guardar(): void {
    if (this.form.invalid || this.guardando()) { this.form.markAllAsTouched(); return; }
    this.guardando.set(true); this.error.set('');
    const value = this.form.getRawValue();
    const request: EmpresaRequest = {
      rfc: value.rfc.trim().toUpperCase(), razonSocial:value.razonSocial.trim(),
      nombreComercial: value.nombreComercial.trim() || null, direccion:value.direccion.trim() || null,
      telefono:value.telefono.trim() || null, correo:value.correo.trim() || null, activo:value.activo,
    };
    const id = this.editandoId();
    const operation = id ? this.service.actualizar(id, request) : this.service.crear(request);
    operation.subscribe({
      next: () => { this.guardando.set(false); this.ocupado.set(false); this.formVisible.set(false); this.editandoId.set(null); this.mensaje.set(id ? 'Empresa actualizada.' : 'Empresa creada.'); this.cargar(); },
      error: error => { this.guardando.set(false); this.ocupado.set(false); this.error.set(this.errorMessage(error, 'No se pudo guardar la empresa.')); },
    });
  }

  cambiarEstado(empresa: Empresa): void {
    this.ocupado.set(true); this.error.set('');
    this.service.cambiarEstado(empresa.id, !empresa.activo).subscribe({
      next: () => { this.ocupado.set(false); this.mensaje.set('Estado actualizado.'); this.cargar(); },
      error: error => { this.ocupado.set(false); this.error.set(this.errorMessage(error, 'No se pudo cambiar el estado.')); },
    });
  }

  eliminar(empresa: Empresa): void {
    if (!confirm(`¿Eliminar la empresa ${empresa.razonSocial}?`)) return;
    this.eliminando.set(true); this.error.set('');
    this.service.eliminar(empresa.id).subscribe({
      next: () => { this.eliminando.set(false); this.mensaje.set('Empresa eliminada.'); this.cargar(); },
      error: error => { this.eliminando.set(false); this.error.set(this.errorMessage(error, 'No se pudo eliminar la empresa.')); },
    });
  }

  async copiarUuid(uuid: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(uuid);
      this.mensaje.set(`UUID copiado: ${uuid}`);
    } catch {
      this.error.set('No se pudo copiar el UUID al portapapeles.');
    }
  }

  private errorMessage(error: unknown, fallback: string): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 0) return 'No fue posible conectar con el servidor.';
      if (error.status === 403) return 'Tu rol no tiene permiso para realizar esta acción.';
      if (error.status === 409) return 'El RFC ya está registrado.';
      return `${fallback} (HTTP ${error.status})`;
    }
    return fallback;
  }
}
