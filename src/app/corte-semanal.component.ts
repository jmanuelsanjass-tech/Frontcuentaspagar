import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CorteSemanal, CorteSemanalRequest } from './models/corte-semanal.model';
import { CorteSemanalService } from './services/corte-semanal.service';

@Component({
  selector: 'app-corte-semanal',
  imports: [CurrencyPipe, DatePipe, ReactiveFormsModule, RouterLink],
  template: `
    <main class="page">
      <header class="page-header"><div><p class="eyebrow">Corte de caja</p><h1>Corte semanal</h1><p class="description">Consolida resultados por sucursal y periodo semanal.</p></div><a routerLink="/cajas" class="button secondary">Volver a cajas</a></header>
      @if (mensaje()) { <p class="notice" role="status">{{ mensaje() }}</p> }
      @if (error()) { <p class="notice error" role="alert">{{ error() }}</p> }
      <section class="panel" aria-labelledby="filtro-heading">
        <h2 id="filtro-heading">Sucursal</h2>
        <form class="filter-form" [formGroup]="filtroForm" (ngSubmit)="consultar()" novalidate>
          <div class="field"><label for="filtroSucursal">ID de sucursal</label><input id="filtroSucursal" type="number" min="1" step="1" formControlName="sucursalId" required /></div>
          <button type="submit" class="button primary" [disabled]="cargando()">Consultar</button>
        </form>
      </section>
      <section class="panel" aria-labelledby="semanales-heading">
        <div class="section-heading"><div><h2 id="semanales-heading">Consolidados semanales</h2><p>{{ sucursalId() === null ? 'Consulta una sucursal para ver sus cortes.' : 'Sucursal #' + sucursalId() }}</p></div><button type="button" class="button primary" [disabled]="sucursalId() === null" (click)="nuevo()">Nuevo corte</button></div>
        @if (editor()) {
          <form class="form-card" [formGroup]="corteForm" (ngSubmit)="guardar()" novalidate>
            <h3>{{ corteEditandoId() === null ? 'Registrar corte semanal' : 'Editar corte #' + corteEditandoId() }}</h3>
            <div class="form-grid">
              <div class="field"><label for="sucursalSemanal">ID de sucursal</label><input id="sucursalSemanal" type="number" min="1" step="1" formControlName="sucursalId" required /></div>
              <div class="field"><label for="cajaSemanal">ID de caja <span class="hint">(0 = consolidado de sucursal)</span></label><input id="cajaSemanal" type="number" min="0" step="1" formControlName="cajaId" required /></div>
              <div class="field"><label for="fechaInicio">Fecha inicio</label><input id="fechaInicio" type="date" formControlName="fechaInicio" required /></div>
              <div class="field"><label for="fechaFin">Fecha fin</label><input id="fechaFin" type="date" formControlName="fechaFin" required /></div>
              @for (campo of camposImporte; track campo.control) {
                <div class="field"><label [for]="campo.control">{{ campo.label }}</label><input [id]="campo.control" type="number" min="0" step="0.01" [formControlName]="campo.control" /></div>
              }
              <div class="field"><label for="diasConDiferencia">Días con diferencia</label><input id="diasConDiferencia" type="number" min="0" step="1" formControlName="diasConDiferencia" required /></div>
              <div class="field full-width"><label for="hashSemanal">Hash de integridad</label><input id="hashSemanal" maxlength="64" formControlName="hashIntegridad" required /></div>
            </div>
            @if (corteForm.hasError('rangoFechas')) { <p class="field-error" role="alert">La fecha fin no puede ser anterior a la fecha inicio.</p> }
            <div class="form-actions"><button type="button" class="button secondary" [disabled]="guardando()" (click)="cancelar()">Cancelar</button><button type="submit" class="button primary" [disabled]="corteForm.invalid || guardando()">{{ guardando() ? 'Guardando…' : 'Guardar corte' }}</button></div>
          </form>
        }
        @if (cargando()) { <p class="status" role="status">Cargando cortes semanales…</p> }
        @else if (sucursalId() === null) { <p class="status">Consulta una sucursal para continuar.</p> }
        @else if (cortes().length === 0) { <p class="status">No hay cortes semanales registrados para esta sucursal.</p> }
        @else {
          <div class="table-scroll" role="region" aria-label="Cortes semanales de la sucursal" tabindex="0"><table>
            <thead><tr><th scope="col">Acciones</th><th scope="col">Caja</th><th scope="col">Periodo</th><th scope="col">Ventas</th><th scope="col">Diferencia</th><th scope="col">Gastos</th><th scope="col">Retirado</th><th scope="col">Depositado</th><th scope="col">En tránsito</th><th scope="col">Días con diferencia</th></tr></thead>
            <tbody>@for (corte of cortes(); track corte.corteSemanalId) { <tr>
              <td class="actions"><button type="button" (click)="editar(corte)">Editar</button>
                @if (confirmarEliminarId() === corte.corteSemanalId) { <button type="button" class="danger" [disabled]="guardando()" (click)="eliminar(corte)">Confirmar</button><button type="button" (click)="confirmarEliminarId.set(null)">Cancelar</button> }
                @else { <button type="button" class="danger" (click)="confirmarEliminarId.set(corte.corteSemanalId)">Eliminar</button> }
              </td>
              <td>{{ corte.cajaId === 0 ? 'Sucursal' : corte.cajaId }}</td><td>{{ corte.fechaInicio | date:'shortDate' }} – {{ corte.fechaFin | date:'shortDate' }}</td>
              <td>{{ corte.totalVentas | currency:'MXN':'symbol':'1.2-2' }}</td><td>{{ corte.totalDiferencia | currency:'MXN':'symbol':'1.2-2' }}</td><td>{{ corte.totalGastos | currency:'MXN':'symbol':'1.2-2' }}</td>
              <td>{{ corte.efectivoRetirado | currency:'MXN':'symbol':'1.2-2' }}</td><td>{{ corte.efectivoDepositado | currency:'MXN':'symbol':'1.2-2' }}</td><td>{{ corte.efectivoTransito | currency:'MXN':'symbol':'1.2-2' }}</td><td>{{ corte.diasConDiferencia }}</td>
            </tr> }</tbody>
          </table></div>
        }
      </section>
    </main>
  `,
  styles: `
    :host { display:block; min-height:100vh; color:#172b4d; background:#f4f7fb; font-family:"Segoe UI",sans-serif; }.page { width:min(1320px,calc(100% - 36px)); margin:0 auto; padding:40px 0 64px; }
    .page-header,.section-heading { display:flex; align-items:center; justify-content:space-between; gap:20px; }.page-header { margin-bottom:22px; }.eyebrow { margin:0 0 6px; color:#1d4ed8; font-size:12px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; }
    h1 { margin:0; font-size:clamp(28px,4vw,36px); }h2 { margin:0; font-size:20px; }h3 { margin:0 0 16px; font-size:17px; }.description,.section-heading p { margin:6px 0 0; color:#52637a; line-height:1.5; }
    .panel { margin-bottom:18px; padding:22px; border:1px solid #dbe4f0; border-radius:12px; background:white; }.button { display:inline-flex; min-height:40px; align-items:center; justify-content:center; padding:0 14px; border:1px solid transparent; border-radius:6px; font:inherit; font-weight:650; text-decoration:none; cursor:pointer; }.primary { color:white; background:#1d4ed8; }.secondary { border-color:#cbd5e1; color:#172b4d; background:white; }.button:disabled { cursor:not-allowed; opacity:.6; }
    .filter-form { display:flex; align-items:flex-end; flex-wrap:wrap; gap:12px; margin-top:16px; }.filter-form .field { width:min(280px,100%); }.form-card { margin:18px 0; padding:20px; border:1px solid #dbe4f0; border-radius:9px; background:#f8fafc; }
    .form-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:15px; }.field { display:grid; gap:7px; align-content:start; }label { font-size:14px; font-weight:650; }.hint { color:#52637a; font-size:12px; font-weight:400; }
    input { box-sizing:border-box; width:100%; min-height:40px; padding:9px 11px; border:1px solid #c5d0df; border-radius:6px; color:#172b4d; background:white; font:inherit; }.full-width { grid-column:1/-1; }.form-actions { display:flex; justify-content:flex-end; gap:9px; margin-top:18px; }.field-error,.danger,.error { color:#a12622!important; }
    input:focus-visible,button:focus-visible,a:focus-visible { outline:3px solid #1d4ed8; outline-offset:2px; }.table-scroll { overflow:auto; max-height:65vh; margin-top:18px; border:1px solid #dbe4f0; border-radius:8px; }table { width:100%; border-collapse:collapse; text-align:left; white-space:nowrap; font-size:13px; }
    thead { position:sticky; top:0; color:#123b8a; background:#eaf1ff; }th,td { padding:11px 12px; border-bottom:1px solid #dbe4f0; }.actions { display:flex; flex-wrap:wrap; gap:9px; }.actions button { padding:3px 2px; border:0; color:#1d4ed8; background:transparent; font:inherit; font-weight:600; cursor:pointer; }
    .status { padding:16px 0; margin:0; color:#52637a; }.notice { margin:12px 0; color:#166534; }.notice.error { color:#a12622; }
    @media(max-width:760px) { .page { padding-top:28px; }.page-header,.section-heading { align-items:flex-start; flex-direction:column; }.form-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }@media(max-width:480px) { .form-grid { grid-template-columns:1fr; }.full-width { grid-column:auto; }.panel { padding:16px; } }
  `,
})
export class CorteSemanalComponent {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(CorteSemanalService);
  readonly cortes = signal<CorteSemanal[]>([]);
  readonly sucursalId = signal<number | null>(null);
  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly editor = signal(false);
  readonly corteEditandoId = signal<number | null>(null);
  readonly confirmarEliminarId = signal<number | null>(null);
  readonly mensaje = signal('');
  readonly error = signal('');
  readonly camposImporte = [
    { control: 'totalVentas', label: 'Total de ventas' },
    { control: 'totalDiferencia', label: 'Total de diferencias' },
    { control: 'totalGastos', label: 'Total de gastos' },
    { control: 'efectivoRetirado', label: 'Efectivo retirado' },
    { control: 'efectivoDepositado', label: 'Efectivo depositado' },
    { control: 'efectivoTransito', label: 'Efectivo en tránsito' },
  ] as const;
  readonly filtroForm = this.fb.nonNullable.group({ sucursalId: [0, [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]] });
  readonly corteForm = this.fb.nonNullable.group({
    sucursalId: [0, [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]],
    cajaId: [0, [Validators.required, Validators.min(0), Validators.pattern(/^\d+$/)]],
    fechaInicio: ['', Validators.required],
    fechaFin: ['', Validators.required],
    totalVentas: [0, [Validators.required, Validators.min(0), Validators.max(999999999999.99)]],
    totalDiferencia: [0, [Validators.required, Validators.min(-9999999999.99), Validators.max(9999999999.99)]],
    totalGastos: [0, [Validators.required, Validators.min(0), Validators.max(9999999999.99)]],
    efectivoRetirado: [0, [Validators.required, Validators.min(0), Validators.max(9999999999.99)]],
    efectivoDepositado: [0, [Validators.required, Validators.min(0), Validators.max(9999999999.99)]],
    efectivoTransito: [0, [Validators.required, Validators.min(0), Validators.max(9999999999.99)]],
    diasConDiferencia: [0, [Validators.required, Validators.min(0), Validators.max(2147483647), Validators.pattern(/^\d+$/)]],
    hashIntegridad: ['', [Validators.required, Validators.maxLength(64)]],
  }, { validators: (group) => {
    const inicio = group.get('fechaInicio')?.value;
    const fin = group.get('fechaFin')?.value;
    return inicio && fin && fin < inicio ? { rangoFechas: true } : null;
  } });

  consultar(): void {
    if (this.filtroForm.invalid) { this.filtroForm.markAllAsTouched(); return; }
    const id = this.filtroForm.getRawValue().sucursalId;
    this.sucursalId.set(id); this.limpiarMensajes(); this.cargar(id);
  }
  nuevo(): void {
    const id = this.sucursalId(); if (id === null) return;
    this.corteEditandoId.set(null); this.corteForm.reset(this.corteInicial(id)); this.editor.set(true); this.limpiarMensajes();
  }
  editar(c: CorteSemanal): void {
    this.corteEditandoId.set(c.corteSemanalId);
    this.corteForm.reset({ sucursalId:c.sucursalId,cajaId:c.cajaId,fechaInicio:c.fechaInicio,fechaFin:c.fechaFin,totalVentas:c.totalVentas,totalDiferencia:c.totalDiferencia,totalGastos:c.totalGastos,efectivoRetirado:c.efectivoRetirado,efectivoDepositado:c.efectivoDepositado,efectivoTransito:c.efectivoTransito,diasConDiferencia:c.diasConDiferencia,hashIntegridad:c.hashIntegridad });
    this.editor.set(true); this.limpiarMensajes();
  }
  cancelar(): void { this.editor.set(false); this.corteEditandoId.set(null); this.corteForm.reset(this.corteInicial(this.sucursalId() ?? 0)); }
  guardar(): void {
    if (this.corteForm.invalid || this.guardando()) { this.corteForm.markAllAsTouched(); return; }
    const v=this.corteForm.getRawValue();
    const request:CorteSemanalRequest={sucursalId:Number(v.sucursalId),cajaId:Number(v.cajaId),fechaInicio:v.fechaInicio,fechaFin:v.fechaFin,totalVentas:Number(v.totalVentas),totalDiferencia:Number(v.totalDiferencia),totalGastos:Number(v.totalGastos),efectivoRetirado:Number(v.efectivoRetirado),efectivoDepositado:Number(v.efectivoDepositado),efectivoTransito:Number(v.efectivoTransito),diasConDiferencia:Number(v.diasConDiferencia),hashIntegridad:v.hashIntegridad.trim()};
    const id=this.corteEditandoId(); this.guardando.set(true);
    const request$=id===null?this.service.crear(request):this.service.actualizar(id,request);
    request$.subscribe({next:()=>{this.sucursalId.set(request.sucursalId);this.filtroForm.controls.sucursalId.setValue(request.sucursalId);this.mensaje.set(id===null?'Corte semanal creado correctamente.':'Corte semanal actualizado correctamente.');this.cancelar();this.cargar(request.sucursalId);this.guardando.set(false);},error:()=>{this.error.set('No se pudo guardar el corte. Revisa las fechas, los importes y el hash.');this.guardando.set(false);}});
  }
  eliminar(c:CorteSemanal):void {
    this.guardando.set(true);
    this.service.eliminar(c.corteSemanalId).subscribe({next:()=>{this.confirmarEliminarId.set(null);this.mensaje.set('Corte semanal eliminado.');this.cargar(this.sucursalId()??c.sucursalId);this.guardando.set(false);},error:()=>{this.error.set('No se pudo eliminar el corte semanal.');this.guardando.set(false);}});
  }
  private cargar(id:number):void { this.cargando.set(true);this.cortes.set([]);this.service.listarPorSucursal(id).subscribe({next:items=>{this.cortes.set(items);this.cargando.set(false);},error:()=>{this.error.set('No se pudieron cargar los cortes semanales.');this.cargando.set(false);}}); }
  private corteInicial(id:number) { return {sucursalId:id,cajaId:0,fechaInicio:'',fechaFin:'',totalVentas:0,totalDiferencia:0,totalGastos:0,efectivoRetirado:0,efectivoDepositado:0,efectivoTransito:0,diasConDiferencia:0,hashIntegridad:''}; }
  private limpiarMensajes():void { this.mensaje.set('');this.error.set(''); }
}
