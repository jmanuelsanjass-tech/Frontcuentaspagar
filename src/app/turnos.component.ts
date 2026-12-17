import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Caja } from './models/caja.model';
import { EstadoTurno, Turno, TurnoRequest } from './models/turno.model';
import { CajaService } from './services/caja.service';
import { TurnoService } from './services/turno.service';

@Component({
  selector: 'app-turnos',
  imports: [CurrencyPipe, DatePipe, ReactiveFormsModule, RouterLink],
  template: `
    <main class="page">
      <header class="page-header">
        <div><p class="eyebrow">Corte de caja</p><h1>Turnos</h1><p class="description">Administra la apertura y el cierre de turnos por caja.</p></div>
        <a routerLink="/cajas" class="button secondary">Volver a cajas</a>
      </header>
      @if (mensaje()) { <p class="notice" role="status">{{ mensaje() }}</p> }
      @if (error()) { <p class="notice error" role="alert">{{ error() }}</p> }
      <section class="panel" aria-labelledby="caja-heading">
        <h2 id="caja-heading">Caja</h2>
        @if (cargandoCajas()) { <p class="status" role="status">Cargando cajas…</p> }
        @else if (cajas().length === 0) { <p class="status">Registra una caja para administrar sus turnos.</p> }
        @else {
          <div class="field caja-filter"><label for="cajaTurnos">Selecciona una caja</label>
            <select id="cajaTurnos" [value]="cajaSeleccionadaId() ?? ''" (change)="seleccionarCaja($event)">
              @for (caja of cajas(); track caja.cajaId) { <option [value]="caja.cajaId">{{ caja.nombreCaja }} · Sucursal {{ caja.sucursalId }}</option> }
            </select>
          </div>
        }
      </section>
      <section class="panel" aria-labelledby="turnos-heading">
        <div class="section-heading"><div><h2 id="turnos-heading">Turnos registrados</h2></div>
          <button type="button" class="button primary" [disabled]="cajaSeleccionadaId() === null" (click)="nuevo()">Nuevo turno</button>
        </div>
        @if (editor()) {
          <form class="form-card" [formGroup]="turnoForm" (ngSubmit)="guardar()" novalidate>
            <h3>{{ turnoEditandoId() === null ? 'Abrir turno' : 'Editar turno #' + turnoEditandoId() }}</h3>
            <div class="form-grid">
              <div class="field"><label for="turnoCaja">Caja</label><select id="turnoCaja" formControlName="cajaId">@for (caja of cajas(); track caja.cajaId) { <option [ngValue]="caja.cajaId">{{ caja.nombreCaja }}</option> }</select></div>
              <div class="field"><label for="usuarioApertura">Usuario de apertura</label><input id="usuarioApertura" maxlength="20" formControlName="usuarioApertura" required /></div>
              <div class="field"><label for="usuarioCierre">Usuario de cierre</label><input id="usuarioCierre" maxlength="20" formControlName="usuarioCierre" /></div>
              <div class="field"><label for="fechaCierre">Fecha de cierre</label><input id="fechaCierre" type="datetime-local" formControlName="fechaCierre" /></div>
              <div class="field"><label for="fondoInicialTurno">Fondo inicial</label><input id="fondoInicialTurno" type="number" min="0" step="0.01" formControlName="fondoInicial" required /></div>
              <div class="field"><label for="estadoTurno">Estado</label><select id="estadoTurno" formControlName="estado">@for (estado of estados; track estado) { <option [value]="estado">{{ estado }}</option> }</select></div>
              <div class="field checkbox-field"><label for="esCorteZ"><input id="esCorteZ" type="checkbox" formControlName="esCorteZ" /> Es corte Z</label></div>
            </div>
            <div class="form-actions"><button type="button" class="button secondary" [disabled]="guardando()" (click)="cancelar()">Cancelar</button><button type="submit" class="button primary" [disabled]="turnoForm.invalid || guardando()">{{ guardando() ? 'Guardando…' : 'Guardar turno' }}</button></div>
          </form>
        }
        @if (cargandoTurnos()) { <p class="status" role="status">Cargando turnos…</p> }
        @else if (cajaSeleccionadaId() === null) { <p class="status">Selecciona una caja para consultar los turnos.</p> }
        @else if (turnos().length === 0) { <p class="status">No hay turnos registrados para esta caja.</p> }
        @else {
          <div class="table-scroll" role="region" aria-label="Turnos de la caja" tabindex="0"><table>
            <thead><tr><th scope="col">Acciones</th><th scope="col">Turno</th><th scope="col">Apertura</th><th scope="col">Cierre</th><th scope="col">Fondo inicial</th><th scope="col">Estado</th><th scope="col">Corte Z</th></tr></thead>
            <tbody>@for (turno of turnos(); track turno.turnoId) { <tr>
              <td class="actions"><button type="button" (click)="editar(turno)">Editar</button>
                @if (confirmarEliminarId() === turno.turnoId) { <button type="button" class="danger" [disabled]="guardando()" (click)="eliminar(turno)">Confirmar</button><button type="button" (click)="confirmarEliminarId.set(null)">Cancelar</button> }
                @else { <button type="button" class="danger" (click)="confirmarEliminarId.set(turno.turnoId)">Eliminar</button> }
              </td>
              <td>{{ turno.turnoId }}</td><td>{{ turno.fechaApertura | date:'short' }}</td><td>{{ turno.fechaCierre ? (turno.fechaCierre | date:'short') : '—' }}</td>
              <td>{{ turno.fondoInicial | currency:'MXN':'symbol':'1.2-2' }}</td><td>{{ turno.estado }}</td><td>{{ turno.esCorteZ ? 'Sí' : 'No' }}</td>
            </tr> }</tbody>
          </table></div>
        }
      </section>
    </main>
  `,
  styles: `
    :host { display:block; min-height:100vh; color:#172b4d; background:#f4f7fb; font-family:"Segoe UI",sans-serif; }
    .page { width:min(1200px,calc(100% - 36px)); margin:0 auto; padding:40px 0 64px; }
    .page-header,.section-heading { display:flex; align-items:center; justify-content:space-between; gap:20px; }
    .page-header { margin-bottom:22px; }.eyebrow { margin:0 0 6px; color:#1d4ed8; font-size:12px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; }
    h1 { margin:0; font-size:clamp(28px,4vw,36px); } h2 { margin:0; font-size:20px; } h3 { margin:0 0 16px; font-size:17px; }
    .description { margin:6px 0 0; color:#52637a; line-height:1.5; }.panel { margin-bottom:18px; padding:22px; border:1px solid #dbe4f0; border-radius:12px; background:white; }
    .button { display:inline-flex; min-height:40px; align-items:center; justify-content:center; padding:0 14px; border:1px solid transparent; border-radius:6px; font:inherit; font-weight:650; text-decoration:none; cursor:pointer; }
    .primary { color:white; background:#1d4ed8; }.secondary { border-color:#cbd5e1; color:#172b4d; background:white; }.button:disabled { cursor:not-allowed; opacity:.6; }
    .caja-filter { max-width:440px; margin-top:16px; }.form-card { margin:18px 0; padding:20px; border:1px solid #dbe4f0; border-radius:9px; background:#f8fafc; }
    .form-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:15px; }.field { display:grid; gap:7px; align-content:start; }
    label { font-size:14px; font-weight:650; } input,select { box-sizing:border-box; width:100%; min-height:40px; padding:9px 11px; border:1px solid #c5d0df; border-radius:6px; color:#172b4d; background:white; font:inherit; }
    .checkbox-field label { display:flex; align-items:center; gap:8px; }.checkbox-field input { width:auto; min-height:auto; }.form-actions { display:flex; justify-content:flex-end; gap:9px; margin-top:18px; }
    input:focus-visible,select:focus-visible,button:focus-visible,a:focus-visible { outline:3px solid #1d4ed8; outline-offset:2px; }
    .table-scroll { overflow:auto; max-height:65vh; margin-top:18px; border:1px solid #dbe4f0; border-radius:8px; } table { width:100%; border-collapse:collapse; text-align:left; white-space:nowrap; font-size:13px; }
    thead { position:sticky; top:0; color:#123b8a; background:#eaf1ff; } th,td { padding:11px 12px; border-bottom:1px solid #dbe4f0; }
    .actions { display:flex; flex-wrap:wrap; gap:9px; }.actions button { padding:3px 2px; border:0; color:#1d4ed8; background:transparent; font:inherit; font-weight:600; cursor:pointer; }
    .danger,.error { color:#a12622!important; }.status { padding:16px 0; margin:0; color:#52637a; }.notice { margin:12px 0; color:#166534; }.notice.error { color:#a12622; }
    @media(max-width:760px) { .page { padding-top:28px; }.page-header,.section-heading { align-items:flex-start; flex-direction:column; }.form-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
    @media(max-width:480px) { .form-grid { grid-template-columns:1fr; }.panel { padding:16px; } }
  `,
})
export class TurnosComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly cajaService = inject(CajaService);
  private readonly turnoService = inject(TurnoService);
  readonly cajas = signal<Caja[]>([]);
  readonly turnos = signal<Turno[]>([]);
  readonly estados: EstadoTurno[] = ['ABIERTO', 'CERRADO'];
  readonly cajaSeleccionadaId = signal<number | null>(null);
  readonly cargandoCajas = signal(true);
  readonly cargandoTurnos = signal(false);
  readonly guardando = signal(false);
  readonly editor = signal(false);
  readonly turnoEditandoId = signal<number | null>(null);
  readonly confirmarEliminarId = signal<number | null>(null);
  readonly mensaje = signal('');
  readonly error = signal('');
  readonly turnoForm = this.fb.nonNullable.group({
    cajaId: [0, [Validators.required, Validators.min(1)]],
    usuarioApertura: ['', [Validators.required, Validators.maxLength(20)]],
    usuarioCierre: ['', Validators.maxLength(20)],
    fechaCierre: [''],
    fondoInicial: [0, [Validators.required, Validators.min(0), Validators.max(9999999999.99)]],
    estado: ['ABIERTO' as EstadoTurno, Validators.required],
    esCorteZ: [false],
  });

  ngOnInit(): void {
    this.cajaService.listar().subscribe({
      next: (items) => {
        this.cajas.set(items);
        const id = items[0]?.cajaId ?? null;
        this.cajaSeleccionadaId.set(id);
        this.cargandoCajas.set(false);
        if (id !== null) this.cargarTurnos(id);
      },
      error: () => { this.error.set('No se pudieron cargar las cajas.'); this.cargandoCajas.set(false); },
    });
  }

  seleccionarCaja(event: Event): void {
    const id = Number((event.target as HTMLSelectElement).value);
    if (id > 0) { this.cajaSeleccionadaId.set(id); this.cargarTurnos(id); this.limpiarMensajes(); }
  }

  nuevo(): void {
    const cajaId = this.cajaSeleccionadaId();
    if (cajaId === null) return;
    this.turnoEditandoId.set(null);
    this.turnoForm.reset(this.turnoInicial(cajaId));
    this.editor.set(true);
    this.limpiarMensajes();
  }

  editar(turno: Turno): void {
    this.turnoEditandoId.set(turno.turnoId);
    this.turnoForm.reset({
      cajaId: turno.cajaId, usuarioApertura: turno.usuarioApertura, usuarioCierre: turno.usuarioCierre ?? '',
      fechaCierre: turno.fechaCierre ? this.fechaLocal(turno.fechaCierre) : '', fondoInicial: turno.fondoInicial,
      estado: turno.estado, esCorteZ: turno.esCorteZ,
    });
    this.editor.set(true);
    this.limpiarMensajes();
  }

  cancelar(): void { this.editor.set(false); this.turnoEditandoId.set(null); this.turnoForm.reset(this.turnoInicial(this.cajaSeleccionadaId() ?? 0)); }

  guardar(): void {
    if (this.turnoForm.invalid || this.guardando()) { this.turnoForm.markAllAsTouched(); return; }
    const value = this.turnoForm.getRawValue();
    const request: TurnoRequest = {
      cajaId: Number(value.cajaId), usuarioApertura: value.usuarioApertura.trim(),
      usuarioCierre: value.usuarioCierre.trim() || null,
      fechaCierre: value.fechaCierre ? new Date(value.fechaCierre).toISOString() : null,
      fondoInicial: Number(value.fondoInicial), estado: value.estado, esCorteZ: value.esCorteZ,
    };
    const id = this.turnoEditandoId();
    this.guardando.set(true);
    const request$ = id === null ? this.turnoService.crear(request) : this.turnoService.actualizar(id, request);
    request$.subscribe({
      next: () => { this.cajaSeleccionadaId.set(request.cajaId); this.mensaje.set(id === null ? 'Turno creado correctamente.' : 'Turno actualizado correctamente.'); this.cancelar(); this.cargarTurnos(request.cajaId); this.guardando.set(false); },
      error: () => { this.error.set('No se pudo guardar el turno. Verifica caja, usuario e importes.'); this.guardando.set(false); },
    });
  }

  eliminar(turno: Turno): void {
    this.guardando.set(true);
    this.turnoService.eliminar(turno.turnoId).subscribe({
      next: () => { this.confirmarEliminarId.set(null); this.mensaje.set('Turno eliminado.'); this.cargarTurnos(this.cajaSeleccionadaId() ?? turno.cajaId); this.guardando.set(false); },
      error: () => { this.error.set('No se pudo eliminar el turno; puede tener movimientos o cortes asociados.'); this.guardando.set(false); },
    });
  }

  private cargarTurnos(cajaId: number): void {
    this.cargandoTurnos.set(true); this.turnos.set([]);
    this.turnoService.listarPorCaja(cajaId).subscribe({
      next: (items) => { this.turnos.set(items); this.cargandoTurnos.set(false); },
      error: () => { this.error.set('No se pudieron cargar los turnos de la caja.'); this.cargandoTurnos.set(false); },
    });
  }

  private turnoInicial(cajaId: number) {
    return { cajaId, usuarioApertura: '', usuarioCierre: '', fechaCierre: '', fondoInicial: 0, estado: 'ABIERTO' as EstadoTurno, esCorteZ: false };
  }

  private fechaLocal(value: string): string {
    const date = new Date(value);
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  }

  private limpiarMensajes(): void { this.mensaje.set(''); this.error.set(''); }
}
