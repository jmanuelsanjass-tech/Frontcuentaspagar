import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Caja } from './models/caja.model';
import { MovimientoCaja, MovimientoCajaRequest, TipoMovimientoCaja } from './models/movimiento-caja.model';
import { Turno } from './models/turno.model';
import { CajaService } from './services/caja.service';
import { MovimientoCajaService } from './services/movimiento-caja.service';
import { TurnoService } from './services/turno.service';

@Component({
  selector: 'app-movimientos-caja',
  imports: [CurrencyPipe, DatePipe, ReactiveFormsModule, RouterLink],
  template: `
    <main class="page">
      <header class="page-header"><div><p class="eyebrow">Corte de caja</p><h1>Movimientos de caja</h1><p class="description">Registra entradas, retiros y otros movimientos asociados al turno.</p></div><a routerLink="/cajas" class="button secondary">Volver a cajas</a></header>
      @if (mensaje()) { <p class="notice" role="status">{{ mensaje() }}</p> }
      @if (error()) { <p class="notice error" role="alert">{{ error() }}</p> }
      <section class="panel" aria-labelledby="filtros-heading">
        <h2 id="filtros-heading">Caja y turno</h2>
        @if (cargandoCajas()) { <p class="status" role="status">Cargando cajas…</p> }
        @else if (cajas().length === 0) { <p class="status">Registra una caja para consultar movimientos.</p> }
        @else {
          <div class="filter-grid">
            <div class="field"><label for="cajaMovimiento">Caja</label><select id="cajaMovimiento" [value]="cajaId() ?? ''" (change)="seleccionarCaja($event)">@for (caja of cajas(); track caja.cajaId) { <option [value]="caja.cajaId">{{ caja.nombreCaja }} · Sucursal {{ caja.sucursalId }}</option> }</select></div>
            <div class="field"><label for="turnoMovimiento">Turno</label><select id="turnoMovimiento" [value]="turnoId() ?? ''" (change)="seleccionarTurno($event)"><option value="" disabled>Selecciona un turno</option>@for (turno of turnos(); track turno.turnoId) { <option [value]="turno.turnoId">#{{ turno.turnoId }} · {{ turno.estado }}</option> }</select></div>
          </div>
        }
      </section>
      <section class="panel" aria-labelledby="movimientos-heading">
        <div class="section-heading"><h2 id="movimientos-heading">Movimientos registrados</h2><button type="button" class="button primary" [disabled]="turnoId() === null" (click)="nuevo()">Nuevo movimiento</button></div>
        @if (editor()) {
          <form class="form-card" [formGroup]="movimientoForm" (ngSubmit)="guardar()" novalidate>
            <h3>{{ movimientoEditandoId() === null ? 'Registrar movimiento' : 'Editar movimiento #' + movimientoEditandoId() }}</h3>
            <div class="form-grid">
              <div class="field"><label for="tipoMovimiento">Tipo</label><select id="tipoMovimiento" formControlName="tipoMovimiento">@for (tipo of tipos; track tipo) { <option [value]="tipo">{{ tipo }}</option> }</select></div>
              <div class="field"><label for="montoMovimiento">Monto</label><input id="montoMovimiento" type="number" min="0.01" max="9999999999.99" step="0.01" formControlName="monto" required /></div>
              <div class="field"><label for="signoMovimiento">Signo</label><select id="signoMovimiento" formControlName="signo"><option value="+">Entrada (+)</option><option value="-">Salida (-)</option></select></div>
              <div class="field"><label for="conceptoMovimiento">Concepto</label><input id="conceptoMovimiento" maxlength="100" formControlName="concepto" /></div>
              <div class="field"><label for="comprobanteMovimiento">Comprobante</label><input id="comprobanteMovimiento" maxlength="50" formControlName="comprobante" /></div>
              <div class="field"><label for="usuarioRegistro">Usuario que registra</label><input id="usuarioRegistro" maxlength="20" formControlName="usuarioRegistro" required /></div>
              <div class="field"><label for="autorizoMovimiento">Autorizó</label><input id="autorizoMovimiento" maxlength="20" formControlName="autorizo" /></div>
            </div>
            <div class="form-actions"><button type="button" class="button secondary" [disabled]="guardando()" (click)="cancelar()">Cancelar</button><button type="submit" class="button primary" [disabled]="movimientoForm.invalid || guardando()">{{ guardando() ? 'Guardando…' : 'Guardar movimiento' }}</button></div>
          </form>
        }
        @if (cargandoMovimientos()) { <p class="status" role="status">Cargando movimientos…</p> }
        @else if (turnoId() === null) { <p class="status">Selecciona un turno para consultar sus movimientos.</p> }
        @else if (movimientos().length === 0) { <p class="status">No hay movimientos registrados para este turno.</p> }
        @else {
          <div class="table-scroll" role="region" aria-label="Movimientos del turno" tabindex="0"><table>
            <thead><tr><th scope="col">Acciones</th><th scope="col">Fecha</th><th scope="col">Tipo</th><th scope="col">Monto</th><th scope="col">Signo</th><th scope="col">Concepto</th><th scope="col">Comprobante</th><th scope="col">Usuario</th><th scope="col">Autorizó</th></tr></thead>
            <tbody>@for (movimiento of movimientos(); track movimiento.movimientoId) { <tr>
              <td class="actions"><button type="button" (click)="editar(movimiento)">Editar</button>
                @if (confirmarEliminarId() === movimiento.movimientoId) { <button type="button" class="danger" [disabled]="guardando()" (click)="eliminar(movimiento)">Confirmar</button><button type="button" (click)="confirmarEliminarId.set(null)">Cancelar</button> }
                @else { <button type="button" class="danger" (click)="confirmarEliminarId.set(movimiento.movimientoId)">Eliminar</button> }
              </td>
              <td>{{ movimiento.fechaMovimiento | date:'short' }}</td><td>{{ movimiento.tipoMovimiento }}</td><td>{{ movimiento.monto | currency:'MXN':'symbol':'1.2-2' }}</td><td>{{ movimiento.signo }}</td><td>{{ movimiento.concepto || '—' }}</td><td>{{ movimiento.comprobante || '—' }}</td><td>{{ movimiento.usuarioRegistro }}</td><td>{{ movimiento.autorizo || '—' }}</td>
            </tr> }</tbody>
          </table></div>
        }
      </section>
    </main>
  `,
  styles: `
    :host { display:block; min-height:100vh; color:#172b4d; background:#f4f7fb; font-family:"Segoe UI",sans-serif; }.page { width:min(1320px,calc(100% - 36px)); margin:0 auto; padding:40px 0 64px; }
    .page-header,.section-heading { display:flex; align-items:center; justify-content:space-between; gap:20px; }.page-header { margin-bottom:22px; }.eyebrow { margin:0 0 6px; color:#1d4ed8; font-size:12px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; }
    h1 { margin:0; font-size:clamp(28px,4vw,36px); }h2 { margin:0; font-size:20px; }h3 { margin:0 0 16px; font-size:17px; }.description { margin:6px 0 0; color:#52637a; line-height:1.5; }
    .panel { margin-bottom:18px; padding:22px; border:1px solid #dbe4f0; border-radius:12px; background:white; }.button { display:inline-flex; min-height:40px; align-items:center; justify-content:center; padding:0 14px; border:1px solid transparent; border-radius:6px; font:inherit; font-weight:650; text-decoration:none; cursor:pointer; }.primary { color:white; background:#1d4ed8; }.secondary { border-color:#cbd5e1; color:#172b4d; background:white; }.button:disabled { cursor:not-allowed; opacity:.6; }
    .filter-grid,.form-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:15px; }.filter-grid { max-width:900px; margin-top:16px; }.field { display:grid; gap:7px; align-content:start; }.form-card { margin:18px 0; padding:20px; border:1px solid #dbe4f0; border-radius:9px; background:#f8fafc; }
    label { font-size:14px; font-weight:650; }input,select { box-sizing:border-box; width:100%; min-height:40px; padding:9px 11px; border:1px solid #c5d0df; border-radius:6px; color:#172b4d; background:white; font:inherit; }.form-actions { display:flex; justify-content:flex-end; gap:9px; margin-top:18px; }
    input:focus-visible,select:focus-visible,button:focus-visible,a:focus-visible { outline:3px solid #1d4ed8; outline-offset:2px; }.table-scroll { overflow:auto; max-height:65vh; margin-top:18px; border:1px solid #dbe4f0; border-radius:8px; }table { width:100%; border-collapse:collapse; text-align:left; white-space:nowrap; font-size:13px; }
    thead { position:sticky; top:0; color:#123b8a; background:#eaf1ff; }th,td { padding:11px 12px; border-bottom:1px solid #dbe4f0; }.actions { display:flex; flex-wrap:wrap; gap:9px; }.actions button { padding:3px 2px; border:0; color:#1d4ed8; background:transparent; font:inherit; font-weight:600; cursor:pointer; }
    .danger,.error { color:#a12622!important; }.status { padding:16px 0; margin:0; color:#52637a; }.notice { margin:12px 0; color:#166534; }.notice.error { color:#a12622; }
    @media(max-width:760px) { .page { padding-top:28px; }.page-header,.section-heading { align-items:flex-start; flex-direction:column; }.filter-grid,.form-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }@media(max-width:480px) { .filter-grid,.form-grid { grid-template-columns:1fr; }.panel { padding:16px; } }
  `,
})
export class MovimientosCajaComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly cajaService = inject(CajaService);
  private readonly turnoService = inject(TurnoService);
  private readonly movimientoService = inject(MovimientoCajaService);
  readonly cajas = signal<Caja[]>([]);
  readonly turnos = signal<Turno[]>([]);
  readonly movimientos = signal<MovimientoCaja[]>([]);
  readonly tipos: TipoMovimientoCaja[] = ['VENTA_EFECTIVO', 'ENTRADA_EXTRA', 'DEVOLUCION', 'GASTO', 'RETIRO', 'PAGO_PROVEEDOR'];
  readonly cajaId = signal<number | null>(null);
  readonly turnoId = signal<number | null>(null);
  readonly cargandoCajas = signal(true);
  readonly cargandoMovimientos = signal(false);
  readonly guardando = signal(false);
  readonly editor = signal(false);
  readonly movimientoEditandoId = signal<number | null>(null);
  readonly confirmarEliminarId = signal<number | null>(null);
  readonly mensaje = signal('');
  readonly error = signal('');
  readonly movimientoForm = this.fb.nonNullable.group({
    tipoMovimiento: ['ENTRADA_EXTRA' as TipoMovimientoCaja, Validators.required],
    monto: [0, [Validators.required, Validators.min(0.01), Validators.max(9999999999.99)]],
    signo: ['+' as '+' | '-', Validators.required],
    concepto: ['', Validators.maxLength(100)],
    comprobante: ['', Validators.maxLength(50)],
    usuarioRegistro: ['', [Validators.required, Validators.maxLength(20)]],
    autorizo: ['', Validators.maxLength(20)],
  });

  ngOnInit(): void {
    this.cajaService.listar().subscribe({
      next: (items) => { this.cajas.set(items); this.cargandoCajas.set(false); const id = items[0]?.cajaId ?? null; this.cajaId.set(id); if (id !== null) this.cargarTurnos(id); },
      error: () => { this.error.set('No se pudieron cargar las cajas.'); this.cargandoCajas.set(false); },
    });
  }

  seleccionarCaja(event: Event): void {
    const id = Number((event.target as HTMLSelectElement).value);
    if (id > 0) { this.cajaId.set(id); this.turnoId.set(null); this.turnos.set([]); this.movimientos.set([]); this.cargarTurnos(id); this.limpiarMensajes(); }
  }

  seleccionarTurno(event: Event): void {
    const id = Number((event.target as HTMLSelectElement).value);
    if (id > 0) { this.turnoId.set(id); this.confirmarEliminarId.set(null); this.cargarMovimientos(id); this.limpiarMensajes(); }
  }

  nuevo(): void { if (this.turnoId() === null) return; this.movimientoEditandoId.set(null); this.movimientoForm.reset(this.movimientoInicial()); this.editor.set(true); this.limpiarMensajes(); }

  editar(item: MovimientoCaja): void {
    this.movimientoEditandoId.set(item.movimientoId);
    this.movimientoForm.reset({ tipoMovimiento: item.tipoMovimiento, monto: item.monto, signo: item.signo, concepto: item.concepto ?? '', comprobante: item.comprobante ?? '', usuarioRegistro: item.usuarioRegistro, autorizo: item.autorizo ?? '' });
    this.editor.set(true); this.limpiarMensajes();
  }

  cancelar(): void { this.editor.set(false); this.movimientoEditandoId.set(null); this.movimientoForm.reset(this.movimientoInicial()); }

  guardar(): void {
    if (this.movimientoForm.invalid || this.guardando()) { this.movimientoForm.markAllAsTouched(); return; }
    const turnoId = this.turnoId(); const cajaId = this.cajaId(); if (turnoId === null || cajaId === null) return;
    const v = this.movimientoForm.getRawValue();
    const request: MovimientoCajaRequest = { turnoId, cajaId, tipoMovimiento: v.tipoMovimiento, monto: Number(v.monto), signo: v.signo, concepto: v.concepto.trim() || null, comprobante: v.comprobante.trim() || null, usuarioRegistro: v.usuarioRegistro.trim(), autorizo: v.autorizo.trim() || null };
    const id = this.movimientoEditandoId(); this.guardando.set(true);
    const request$ = id === null ? this.movimientoService.crear(request) : this.movimientoService.actualizar(id, request);
    request$.subscribe({
      next: () => { this.mensaje.set(id === null ? 'Movimiento creado correctamente.' : 'Movimiento actualizado correctamente.'); this.cancelar(); this.cargarMovimientos(turnoId); this.guardando.set(false); },
      error: () => { this.error.set('No se pudo guardar el movimiento. Revisa monto, turno, tipo y usuario.'); this.guardando.set(false); },
    });
  }

  eliminar(item: MovimientoCaja): void {
    this.guardando.set(true);
    this.movimientoService.eliminar(item.movimientoId).subscribe({
      next: () => {
        this.confirmarEliminarId.set(null);
        this.mensaje.set('Movimiento eliminado.');
        const turnoId = this.turnoId();
        if (turnoId !== null) this.cargarMovimientos(turnoId);
        this.guardando.set(false);
      },
      error: () => { this.error.set('No se pudo eliminar el movimiento.'); this.guardando.set(false); },
    });
  }

  private cargarTurnos(cajaId: number): void {
    this.turnoService.listarPorCaja(cajaId).subscribe({
      next: (items) => { this.turnos.set(items); const id = items[0]?.turnoId ?? null; this.turnoId.set(id); if (id !== null) this.cargarMovimientos(id); },
      error: () => this.error.set('No se pudieron cargar los turnos de la caja.'),
    });
  }

  private cargarMovimientos(turnoId: number): void {
    this.cargandoMovimientos.set(true); this.movimientos.set([]);
    this.movimientoService.listarPorTurno(turnoId).subscribe({
      next: (items) => { this.movimientos.set(items); this.cargandoMovimientos.set(false); },
      error: () => { this.error.set('No se pudieron cargar los movimientos del turno.'); this.cargandoMovimientos.set(false); },
    });
  }

  private movimientoInicial() { return { tipoMovimiento: 'ENTRADA_EXTRA' as TipoMovimientoCaja, monto: 0, signo: '+' as '+' | '-', concepto: '', comprobante: '', usuarioRegistro: '', autorizo: '' }; }
  private limpiarMensajes(): void { this.mensaje.set(''); this.error.set(''); }
}
