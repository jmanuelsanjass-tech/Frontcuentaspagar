import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AsientoCorreccion, AsientoCorreccionRequest, TipoCorte } from './models/asiento-correccion.model';
import { AsientoCorreccionService } from './services/asiento-correccion.service';

@Component({
  selector: 'app-asientos-correccion',
  imports: [CurrencyPipe, DatePipe, ReactiveFormsModule, RouterLink],
  template: `
    <main class="page">
      <header class="page-header"><div><p class="eyebrow">Corte de caja</p><h1>Asientos de corrección</h1><p class="description">Registra ajustes vinculados a un corte Z, semanal o mensual.</p></div><a routerLink="/cajas" class="button secondary">Volver a cajas</a></header>
      @if (mensaje()) { <p class="notice" role="status">{{ mensaje() }}</p> }
      @if (error()) { <p class="notice error" role="alert">{{ error() }}</p> }
      <section class="panel" aria-labelledby="filtro-heading">
        <h2 id="filtro-heading">Corte relacionado</h2>
        <form class="filter-form" [formGroup]="filtroForm" (ngSubmit)="consultar()" novalidate>
          <div class="field"><label for="tipoCorteFiltro">Tipo de corte</label><select id="tipoCorteFiltro" formControlName="tipoCorte">@for (tipo of tipos; track tipo) { <option [value]="tipo">{{ nombreTipo(tipo) }}</option> }</select></div>
          <div class="field"><label for="corteIdFiltro">ID de corte</label><input id="corteIdFiltro" type="number" min="1" step="1" formControlName="corteId" required /></div>
          <button type="submit" class="button primary" [disabled]="cargando()">Consultar</button>
        </form>
      </section>
      <section class="panel" aria-labelledby="asientos-heading">
        <div class="section-heading"><div><h2 id="asientos-heading">Correcciones registradas</h2><p>{{ corteConsultadoId() === null ? 'Consulta el corte para administrar sus asientos.' : nombreTipo(tipoConsultado()) + ' #' + corteConsultadoId() }}</p></div><button type="button" class="button primary" [disabled]="corteConsultadoId() === null" (click)="nuevo()">Nuevo asiento</button></div>
        @if (editor()) {
          <form class="form-card" [formGroup]="asientoForm" (ngSubmit)="guardar()" novalidate>
            <h3>{{ asientoEditandoId() === null ? 'Registrar asiento' : 'Editar asiento #' + asientoEditandoId() }}</h3>
            <div class="form-grid">
              <div class="field"><label for="tipoCorte">Tipo de corte</label><select id="tipoCorte" formControlName="tipoCorte">@for (tipo of tipos; track tipo) { <option [value]="tipo">{{ nombreTipo(tipo) }}</option> }</select></div>
              <div class="field"><label for="corteId">ID de corte</label><input id="corteId" type="number" min="1" step="1" formControlName="corteId" required /></div>
              <div class="field"><label for="montoAsiento">Monto</label><input id="montoAsiento" type="number" min="-9999999999.99" max="9999999999.99" step="0.01" formControlName="monto" required /></div>
              <div class="field"><label for="motivoAsiento">Motivo</label><input id="motivoAsiento" maxlength="200" formControlName="motivo" required /></div>
              <div class="field"><label for="autorizoAsiento">Autorizó</label><input id="autorizoAsiento" maxlength="20" formControlName="autorizo" required /></div>
            </div>
            <div class="form-actions"><button type="button" class="button secondary" [disabled]="guardando()" (click)="cancelar()">Cancelar</button><button type="submit" class="button primary" [disabled]="asientoForm.invalid || guardando()">{{ guardando() ? 'Guardando…' : 'Guardar asiento' }}</button></div>
          </form>
        }
        @if (cargando()) { <p class="status" role="status">Cargando asientos…</p> }
        @else if (corteConsultadoId() === null) { <p class="status">Consulta un corte para ver sus asientos de corrección.</p> }
        @else if (asientos().length === 0) { <p class="status">No hay asientos para este corte.</p> }
        @else {
          <div class="table-scroll" role="region" aria-label="Asientos de corrección del corte" tabindex="0"><table>
            <thead><tr><th scope="col">Acciones</th><th scope="col">Tipo</th><th scope="col">Corte</th><th scope="col">Monto</th><th scope="col">Motivo</th><th scope="col">Autorizó</th><th scope="col">Fecha</th></tr></thead>
            <tbody>@for (asiento of asientos(); track asiento.asientoId) { <tr>
              <td class="actions"><button type="button" (click)="editar(asiento)">Editar</button>
                @if (confirmarEliminarId() === asiento.asientoId) { <button type="button" class="danger" [disabled]="guardando()" (click)="eliminar(asiento)">Confirmar</button><button type="button" (click)="confirmarEliminarId.set(null)">Cancelar</button> }
                @else { <button type="button" class="danger" (click)="confirmarEliminarId.set(asiento.asientoId)">Eliminar</button> }
              </td>
              <td>{{ nombreTipo(asiento.tipoCorte) }}</td><td>{{ asiento.corteId }}</td><td>{{ asiento.monto | currency:'MXN':'symbol':'1.2-2' }}</td><td>{{ asiento.motivo }}</td><td>{{ asiento.autorizo }}</td><td>{{ asiento.fechaAsiento | date:'short' }}</td>
            </tr> }</tbody>
          </table></div>
        }
      </section>
    </main>
  `,
  styles: `
    :host { display:block; min-height:100vh; color:#172b4d; background:#f4f7fb; font-family:"Segoe UI",sans-serif; }.page { width:min(1200px,calc(100% - 36px)); margin:0 auto; padding:40px 0 64px; }
    .page-header,.section-heading { display:flex; align-items:center; justify-content:space-between; gap:20px; }.page-header { margin-bottom:22px; }.eyebrow { margin:0 0 6px; color:#1d4ed8; font-size:12px; font-weight:700; letter-spacing:.08em; text-transform:uppercase; }
    h1 { margin:0; font-size:clamp(28px,4vw,36px); }h2 { margin:0; font-size:20px; }h3 { margin:0 0 16px; font-size:17px; }.description,.section-heading p { margin:6px 0 0; color:#52637a; line-height:1.5; }
    .panel { margin-bottom:18px; padding:22px; border:1px solid #dbe4f0; border-radius:12px; background:white; }.button { display:inline-flex; min-height:40px; align-items:center; justify-content:center; padding:0 14px; border:1px solid transparent; border-radius:6px; font:inherit; font-weight:650; text-decoration:none; cursor:pointer; }.primary { color:white; background:#1d4ed8; }.secondary { border-color:#cbd5e1; color:#172b4d; background:white; }.button:disabled { cursor:not-allowed; opacity:.6; }
    .filter-form,.form-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:15px; }.filter-form { align-items:end; margin-top:16px; }.field { display:grid; gap:7px; align-content:start; }.form-card { margin:18px 0; padding:20px; border:1px solid #dbe4f0; border-radius:9px; background:#f8fafc; }
    label { font-size:14px; font-weight:650; }input,select { box-sizing:border-box; width:100%; min-height:40px; padding:9px 11px; border:1px solid #c5d0df; border-radius:6px; color:#172b4d; background:white; font:inherit; }.form-actions { display:flex; justify-content:flex-end; gap:9px; margin-top:18px; }
    input:focus-visible,select:focus-visible,button:focus-visible,a:focus-visible { outline:3px solid #1d4ed8; outline-offset:2px; }.table-scroll { overflow:auto; max-height:65vh; margin-top:18px; border:1px solid #dbe4f0; border-radius:8px; }table { width:100%; border-collapse:collapse; text-align:left; white-space:nowrap; font-size:13px; }
    thead { position:sticky; top:0; color:#123b8a; background:#eaf1ff; }th,td { padding:11px 12px; border-bottom:1px solid #dbe4f0; }.actions { display:flex; flex-wrap:wrap; gap:9px; }.actions button { padding:3px 2px; border:0; color:#1d4ed8; background:transparent; font:inherit; font-weight:600; cursor:pointer; }
    .danger,.error { color:#a12622!important; }.status { padding:16px 0; margin:0; color:#52637a; }.notice { margin:12px 0; color:#166534; }.notice.error { color:#a12622; }
    @media(max-width:760px) { .page { padding-top:28px; }.page-header,.section-heading { align-items:flex-start; flex-direction:column; }.filter-form,.form-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }@media(max-width:480px) { .filter-form,.form-grid { grid-template-columns:1fr; }.panel { padding:16px; } }
  `,
})
export class AsientosCorreccionComponent {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(AsientoCorreccionService);
  readonly tipos: TipoCorte[] = ['Z', 'S', 'M'];
  readonly asientos = signal<AsientoCorreccion[]>([]);
  readonly tipoConsultado = signal<TipoCorte>('Z');
  readonly corteConsultadoId = signal<number | null>(null);
  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly editor = signal(false);
  readonly asientoEditandoId = signal<number | null>(null);
  readonly confirmarEliminarId = signal<number | null>(null);
  readonly mensaje = signal('');
  readonly error = signal('');
  readonly filtroForm = this.fb.nonNullable.group({ tipoCorte: ['Z' as TipoCorte, Validators.required], corteId: [0, [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]] });
  readonly asientoForm = this.fb.nonNullable.group({
    tipoCorte: ['Z' as TipoCorte, Validators.required], corteId: [0, [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)]],
    monto: [0, [Validators.required, Validators.min(-9999999999.99), Validators.max(9999999999.99)]],
    motivo: ['', [Validators.required, Validators.maxLength(200)]], autorizo: ['', [Validators.required, Validators.maxLength(20)]],
  });

  nombreTipo(tipo: TipoCorte): string { return tipo === 'Z' ? 'Diario (Z)' : tipo === 'S' ? 'Semanal (S)' : 'Mensual (M)'; }
  consultar(): void {
    if (this.filtroForm.invalid) { this.filtroForm.markAllAsTouched(); return; }
    const v=this.filtroForm.getRawValue();this.tipoConsultado.set(v.tipoCorte);this.corteConsultadoId.set(v.corteId);this.confirmarEliminarId.set(null);this.limpiarMensajes();this.cargar(v.tipoCorte,v.corteId);
  }
  nuevo(): void {
    const id=this.corteConsultadoId();if(id===null)return;
    this.asientoEditandoId.set(null);this.asientoForm.reset({tipoCorte:this.tipoConsultado(),corteId:id,monto:0,motivo:'',autorizo:''});this.editor.set(true);this.limpiarMensajes();
  }
  editar(a:AsientoCorreccion):void {
    this.asientoEditandoId.set(a.asientoId);this.asientoForm.reset({tipoCorte:a.tipoCorte,corteId:a.corteId,monto:a.monto,motivo:a.motivo,autorizo:a.autorizo});this.editor.set(true);this.limpiarMensajes();
  }
  cancelar():void { this.editor.set(false);this.asientoEditandoId.set(null);this.asientoForm.reset({tipoCorte:this.tipoConsultado(),corteId:this.corteConsultadoId()??0,monto:0,motivo:'',autorizo:''}); }
  guardar():void {
    if(this.asientoForm.invalid||this.guardando()){this.asientoForm.markAllAsTouched();return;}
    const v=this.asientoForm.getRawValue();const request:AsientoCorreccionRequest={tipoCorte:v.tipoCorte,corteId:Number(v.corteId),monto:Number(v.monto),motivo:v.motivo.trim(),autorizo:v.autorizo.trim()};
    const id=this.asientoEditandoId();this.guardando.set(true);const request$=id===null?this.service.crear(request):this.service.actualizar(id,request);
    request$.subscribe({next:()=>{this.tipoConsultado.set(request.tipoCorte);this.corteConsultadoId.set(request.corteId);this.mensaje.set(id===null?'Asiento de corrección creado.':'Asiento de corrección actualizado.');this.cancelar();this.cargar(request.tipoCorte,request.corteId);this.guardando.set(false);},error:()=>{this.error.set('No se pudo guardar el asiento. Revisa que el corte, motivo y usuario sean correctos.');this.guardando.set(false);}});
  }
  eliminar(a:AsientoCorreccion):void {
    this.guardando.set(true);this.service.eliminar(a.asientoId).subscribe({next:()=>{this.confirmarEliminarId.set(null);this.mensaje.set('Asiento de corrección eliminado.');const id=this.corteConsultadoId();if(id!==null)this.cargar(this.tipoConsultado(),id);this.guardando.set(false);},error:()=>{this.error.set('No se pudo eliminar el asiento de corrección.');this.guardando.set(false);}});
  }
  private cargar(tipo:TipoCorte,id:number):void { this.cargando.set(true);this.asientos.set([]);this.service.listarPorCorte(tipo,id).subscribe({next:items=>{this.asientos.set(items);this.cargando.set(false);},error:()=>{this.error.set('No se pudieron cargar los asientos del corte.');this.cargando.set(false);}}); }
  private limpiarMensajes():void { this.mensaje.set('');this.error.set(''); }
}
