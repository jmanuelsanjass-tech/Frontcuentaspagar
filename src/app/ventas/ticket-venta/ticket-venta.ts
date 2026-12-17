
import {
  Component, Input, Output, EventEmitter,
  OnChanges, SimpleChanges, ElementRef, ViewChild
} from '@angular/core';
import { CommonModule, DatePipe, CurrencyPipe } from '@angular/common';
import { Venta } from '../../models/venta.model';
import * as QRCode from 'qrcode';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

@Component({
  selector: 'app-ticket-venta',
  standalone: true,
  imports: [CommonModule, DatePipe, CurrencyPipe],
  template: `
    <div class="ticket-overlay" *ngIf="visible" (click)="onOverlayClick($event)">
      <div class="ticket-container">

        <!-- ===== BOTONES DE ACCIÓN ===== -->
        <div class="actions no-print">
          <button class="btn-close" (click)="cerrar.emit()">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 6L6 18M6 6l12 12"/>
            </svg>
            Cerrar
          </button>
          <div class="actions-right">
            <button class="btn-pdf" (click)="descargarPDF()" [disabled]="generandoPdf">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/>
              </svg>
              {{ generandoPdf ? 'Generando...' : 'Descargar PDF' }}
            </button>
            <button class="btn-print" (click)="imprimir()">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2M6 14h12v8H6z"/>
              </svg>
              Imprimir
            </button>
          </div>
        </div>

        <!-- ===== TICKET FÍSICO ===== -->
        <div class="ticket" id="ticket-print-area" #ticketRef>

          <!-- HEADER CON LOGO -->
          <div class="header">
            <div class="logo-wrapper">
              <img *ngIf="logoUrl" [src]="logoUrl" alt="Logo" class="logo" crossorigin="anonymous" />
              <div *ngIf="!logoUrl" class="logo-fallback">{{ inicialesEmpresa }}</div>
            </div>
            <h1 class="company-name">{{ nombreEmpresa }}</h1>
            <p class="company-slogan" *ngIf="eslogan">{{ eslogan }}</p>
            <div class="company-info">
              <p *ngIf="direccion">{{ direccion }}</p>
              <p *ngIf="telefono">Tel: {{ telefono }}</p>
              <p *ngIf="rfc">RFC: {{ rfc }}</p>
            </div>
            <div class="ticket-type">TICKET DE VENTA</div>
          </div>

          <!-- INFO DE LA VENTA -->
          <div class="info-grid">
            <div class="info-item">
              <span class="label">Ticket #</span>
              <span class="value">{{ venta?.ventaId }}</span>
            </div>
            <div class="info-item">
              <span class="label">Fecha</span>
              <span class="value">{{ venta?.fechaVenta | date:'dd/MM/yyyy' }}</span>
            </div>
            <div class="info-item">
              <span class="label">Hora</span>
              <span class="value">{{ venta?.fechaVenta | date:'HH:mm:ss' }}</span>
            </div>
            <div class="info-item">
              <span class="label">Cliente</span>
              <span class="value">#{{ venta?.clienteId }}</span>
            </div>
            <div class="info-item full">
              <span class="label">Atendido por</span>
              <span class="value">{{ venta?.usuarioAuditoria || 'admin' }}</span>
            </div>
          </div>

          <div class="divider-dashed"></div>

          <!-- TABLA PRODUCTOS -->
          <table class="items">
            <thead>
              <tr>
                <th class="col-cant">Cant</th>
                <th class="col-desc">Descripción</th>
                <th class="col-importe right">Importe</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let item of venta?.detalles">
                <td class="col-cant">{{ item.cantidad }}</td>
                <td class="col-desc">
                  <div class="product-name">{{ item.nombreProducto || item.codigoBarras }}</div>
                  <div class="product-price" *ngIf="item.precioUnitario">
                    {{ item.precioUnitario | currency:'MXN':'symbol-narrow':'1.2-2' }} c/u
                  </div>
                </td>
                <td class="col-importe right">
                  {{ (item.cantidad * item.precioUnitario) | currency:'MXN':'symbol-narrow':'1.2-2' }}
                </td>
              </tr>
            </tbody>
          </table>

          <div class="divider-dashed"></div>

          <!-- TOTALES -->
          <div class="totals">
            <div class="row">
              <span>Subtotal</span>
              <span>{{ venta?.subtotal | currency:'MXN':'symbol-narrow':'1.2-2' }}</span>
            </div>
            <div class="row" *ngIf="(venta?.descuento || 0) > 0">
              <span>Descuento</span>
              <span class="discount">-{{ (venta?.descuento || 0) | currency:'MXN':'symbol-narrow':'1.2-2' }}</span>
            </div>
            <div class="row">
              <span>IVA</span>
              <span>{{ venta?.iva | currency:'MXN':'symbol-narrow':'1.2-2' }}</span>
            </div>
            <div class="row total">
              <span>TOTAL</span>
              <span>{{ venta?.total | currency:'MXN':'symbol-narrow':'1.2-2' }}</span>
            </div>
          </div>

          <!-- PAGO -->
          <div class="payment-section">
            <ng-container *ngIf="venta?.tipoMoneda === 'Pesos'">
              <div class="row">
                <span>Recibido</span>
                <span>{{ venta?.montoRecibido | currency:'MXN':'symbol-narrow':'1.2-2' }}</span>
              </div>
              <div class="row change">
                <span>Cambio</span>
                <span>{{ venta?.montoSobrante | currency:'MXN':'symbol-narrow':'1.2-2' }}</span>
              </div>
            </ng-container>
            <ng-container *ngIf="venta?.tipoMoneda !== 'Pesos'">
              <div class="row">
                <span>Forma de pago</span>
                <span>{{ venta?.tipoMoneda }} {{ venta?.bancoCorto ? '(' + venta?.bancoCorto + ')' : '' }}</span>
              </div>
            </ng-container>
          </div>

          <div class="divider-dashed"></div>

          <!-- FOOTER CON QR -->
          <div class="footer">
            <p class="thanks">¡Gracias por su compra!</p>
            <p class="note">Conserve este ticket para cualquier aclaración.</p>

            <div class="qr-wrapper" *ngIf="qrDataUrl">
              <img [src]="qrDataUrl" alt="QR de la venta" class="qr-img" />
            </div>
            <p class="qr-hint" *ngIf="qrDataUrl">Escanee para verificar su ticket</p>

            <p class="ticket-id">Ticket #{{ venta?.ventaId }}</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    /* ====== OVERLAY ====== */
    .ticket-overlay {
      position: fixed; inset: 0;
      background: rgba(15, 23, 42, 0.85);
      backdrop-filter: blur(4px);
      display: flex; justify-content: center; align-items: center;
      z-index: 999999; padding: 20px;
      animation: fadeIn 0.2s ease-out;
    }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes slideUp {
      from { opacity: 0; transform: translateY(20px) scale(0.98); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    /* ====== CONTENEDOR ====== */
    .ticket-container {
      background: #fff; border-radius: 12px;
      max-height: 95vh; overflow-y: auto;
      box-shadow: 0 25px 50px -12px rgba(0,0,0,0.6);
      position: relative;
      animation: slideUp 0.3s ease-out;
    }
    .ticket-container::-webkit-scrollbar { width: 6px; }
    .ticket-container::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 3px; }

    /* ====== BOTONES ====== */
    .actions {
      display: flex; justify-content: space-between; align-items: center;
      padding: 14px 20px; background: #f8fafc;
      border-bottom: 1px solid #e2e8f0;
      border-radius: 12px 12px 0 0; gap: 10px;
    }
    .actions-right { display: flex; gap: 8px; }

    .btn-close, .btn-print, .btn-pdf {
      display: inline-flex; align-items: center; gap: 6px;
      font-size: 13px; font-weight: 600;
      padding: 9px 16px; border-radius: 8px; border: none;
      cursor: pointer; transition: all 0.2s ease; font-family: inherit;
    }
    .btn-close { background: #f1f5f9; color: #475569; border: 1px solid #e2e8f0; }
    .btn-close:hover { background: #e2e8f0; color: #1e293b; }

    .btn-pdf {
      background: linear-gradient(135deg, #ef4444, #dc2626);
      color: #fff; box-shadow: 0 2px 8px rgba(239,68,68,0.35);
    }
    .btn-pdf:hover:not(:disabled) {
      background: linear-gradient(135deg, #dc2626, #b91c1c);
      transform: translateY(-1px);
    }
    .btn-pdf:disabled { opacity: 0.7; cursor: wait; }

    .btn-print {
      background: linear-gradient(135deg, #3b82f6, #2563eb);
      color: #fff; box-shadow: 0 2px 8px rgba(59,130,246,0.35);
    }
    .btn-print:hover {
      background: linear-gradient(135deg, #2563eb, #1d4ed8);
      transform: translateY(-1px);
    }

    /* ====== TICKET ====== */
    .ticket {
      font-family: 'Courier New', 'Consolas', monospace;
      width: 360px; margin: 0 auto;
      padding: 24px 20px;
      color: #0f172a; background: #fff; line-height: 1.4;
    }

    /* HEADER */
    .header { text-align: center; margin-bottom: 16px; }
    .logo-wrapper { display: flex; justify-content: center; margin-bottom: 10px; }
    .logo { max-width: 80px; max-height: 80px; object-fit: contain; }
    .logo-fallback {
      width: 64px; height: 64px; border-radius: 50%;
      background: linear-gradient(135deg, #3b82f6, #2563eb);
      color: #fff; display: flex; align-items: center; justify-content: center;
      font-size: 22px; font-weight: 700; letter-spacing: 1px;
      box-shadow: 0 4px 12px rgba(37,99,235,0.3);
    }
    .company-name {
      margin: 6px 0 2px; font-size: 17px; font-weight: 700;
      text-transform: uppercase; letter-spacing: 1.5px; color: #0f172a;
    }
    .company-slogan { margin: 0 0 6px; font-size: 11px; font-style: italic; color: #64748b; }
    .company-info p { margin: 1px 0; font-size: 10.5px; color: #475569; }
    .ticket-type {
      display: inline-block; margin-top: 10px;
      padding: 4px 14px; background: #0f172a; color: #fff;
      font-size: 10px; font-weight: 700;
      letter-spacing: 2px; border-radius: 4px;
    }

    /* INFO GRID */
    .info-grid {
      display: grid; grid-template-columns: 1fr 1fr;
      gap: 6px 12px; margin: 14px 0; padding: 12px;
      background: #f8fafc; border-radius: 8px; border: 1px solid #e2e8f0;
    }
    .info-item { display: flex; flex-direction: column; font-size: 11px; }
    .info-item.full { grid-column: 1 / -1; }
    .info-item .label {
      color: #64748b; font-size: 9.5px;
      text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 1px;
    }
    .info-item .value { color: #0f172a; font-weight: 600; font-size: 11.5px; }

    .divider-dashed { border-top: 1px dashed #cbd5e1; margin: 12px 0; }

    /* ITEMS */
    .items { width: 100%; border-collapse: collapse; font-size: 11.5px; margin: 8px 0; }
    .items thead th {
      font-size: 9.5px; text-transform: uppercase; letter-spacing: 0.5px;
      color: #64748b; font-weight: 700; padding: 6px 0;
      border-bottom: 1.5px solid #0f172a; text-align: left;
    }
    .items tbody td {
      padding: 7px 0; vertical-align: top;
      border-bottom: 1px solid #f1f5f9;
    }
    .items .right { text-align: right; }
    .col-cant { width: 40px; }
    .col-importe { width: 80px; }
    .product-name { font-weight: 600; color: #0f172a; }
    .product-price { font-size: 9.5px; color: #64748b; margin-top: 1px; }

    /* TOTALS */
    .totals { margin-top: 10px; font-size: 12px; }
    .totals .row {
      display: flex; justify-content: space-between;
      margin-bottom: 5px; color: #334155;
    }
    .totals .row.total {
      font-weight: 800; font-size: 15px; color: #0f172a;
      margin-top: 8px; padding-top: 8px;
      border-top: 2px solid #0f172a; letter-spacing: 0.5px;
    }
    .discount { color: #dc2626; }

    /* PAYMENT */
    .payment-section {
      margin-top: 12px; padding: 10px 12px;
      background: #eff6ff; border-radius: 6px;
      border-left: 3px solid #3b82f6; font-size: 11.5px;
    }
    .payment-section .row {
      display: flex; justify-content: space-between; margin-bottom: 4px;
    }
    .payment-section .row:last-child { margin-bottom: 0; }
    .payment-section .change { font-weight: 700; color: #059669; }

    /* FOOTER */
    .footer { text-align: center; margin-top: 16px; }
    .thanks { font-size: 13px; font-weight: 700; color: #0f172a; margin: 0 0 4px; }
    .note { font-size: 10px; color: #64748b; margin: 0 0 10px; }

    .qr-wrapper {
      display: flex; justify-content: center;
      margin: 10px 0 4px;
    }
    .qr-img {
      width: 110px; height: 110px;
      border: 3px solid #f1f5f9; border-radius: 6px;
      padding: 4px; background: #fff;
    }
    .qr-hint {
      font-size: 9.5px; color: #64748b;
      margin: 0 0 8px; letter-spacing: 0.3px;
    }

    .ticket-id {
      font-size: 10px; color: #94a3b8;
      letter-spacing: 1px; margin: 0;
    }

    /* ====== IMPRESIÓN ====== */
    @media print {
      @page { margin: 0; size: auto; }
      body * { visibility: hidden; background: transparent !important; }
      .ticket-container, #ticket-print-area, #ticket-print-area * { visibility: visible; }
      .ticket-container {
        position: absolute; left: 0; top: 0;
        margin: 0; padding: 0; box-shadow: none;
        max-height: none; overflow: visible;
        border-radius: 0; animation: none; background: #fff;
      }
      .ticket { width: 100%; max-width: 80mm; margin: 0; padding: 10px; }
      .no-print { display: none !important; }
      .logo-fallback {
        box-shadow: none; background: #0f172a !important;
        -webkit-print-color-adjust: exact; print-color-adjust: exact;
      }
      .ticket-type, .payment-section, .info-grid, .qr-img {
        -webkit-print-color-adjust: exact; print-color-adjust: exact;
      }
    }
  `]
})
export class TicketVentaComponent implements OnChanges {

  @ViewChild('ticketRef', { static: false }) ticketRef!: ElementRef<HTMLDivElement>;

  @Input() venta: Venta | null = null;
  @Input() visible = false;

  // ===== Datos de la empresa =====
<<<<<<< HEAD
  @Input() nombreEmpresa = 'Punto de Venta.';
  @Input() eslogan = 'Calidad y servicio';
  @Input() direccion = 'Av. Aztecas ';
  @Input() telefono = '';
=======
  @Input() nombreEmpresa = 'Zapatería León.';
  @Input() eslogan = 'Calidad y servicio';
  @Input() direccion = 'Av. Aztecas #168, Col. La Candelaria';
  @Input() telefono = '555-123-0000';
>>>>>>> f2147f8e677cc8c4e622967e2e16f1f3fbd34c8a
  @Input() rfc = 'XAXX010101000';
  @Input() logoUrl = 'assets/ico.png';

  // ===== Datos del QR (opcional) =====
  /** URL base para verificar el ticket (ej: https://miapp.com/verificar) */
  @Input() urlVerificacion = '';

  @Output() cerrar = new EventEmitter<void>();

  qrDataUrl = '';
  generandoPdf = false;

  get inicialesEmpresa(): string {
    return this.nombreEmpresa
      .split(' ')
      .filter(w => /[A-Za-zÁÉÍÓÚÑ]/.test(w))
      .slice(0, 2)
      .map(w => w[0])
      .join('')
      .toUpperCase() || 'EM';
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ((changes['venta'] || changes['visible']) && this.visible && this.venta) {
      this.generarQR();
    }
  }

  /** Genera el QR con los datos de la venta */
  private async generarQR(): Promise<void> {
    if (!this.venta?.ventaId) {
      this.qrDataUrl = '';
      return;
    }

    // Contenido del QR: URL de verificación si existe, si no, datos en JSON
    const contenido = this.urlVerificacion
      ? `${this.urlVerificacion}/${this.venta.ventaId}`
      : JSON.stringify({
          id: this.venta.ventaId,
          fecha: this.venta.fechaVenta,
          total: this.venta.total,
          empresa: this.nombreEmpresa
        });

    try {
      this.qrDataUrl = await QRCode.toDataURL(contenido, {
        width: 220,
        margin: 1,
        errorCorrectionLevel: 'M',
        color: { dark: '#0f172a', light: '#ffffff' }
      });
    } catch (err) {
      console.error('Error generando QR:', err);
      this.qrDataUrl = '';
    }
  }

  /** Imprime el ticket usando el diálogo del navegador */
  imprimir(): void {
    window.print();
  }

  /** Descarga el ticket como PDF */
  async descargarPDF(): Promise<void> {
    if (!this.ticketRef?.nativeElement || this.generandoPdf) return;

    this.generandoPdf = true;
    try {
      const canvas = await html2canvas(this.ticketRef.nativeElement, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: [80, 200] // Formato ticket térmico 80mm
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
      pdf.save(`ticket-${this.venta?.ventaId || 'venta'}.pdf`);
    } catch (err) {
      console.error('Error generando PDF:', err);
    } finally {
      this.generandoPdf = false;
    }
  }

  /** Cierra al hacer clic fuera del ticket */
  onOverlayClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('ticket-overlay')) {
      this.cerrar.emit();
    }
  }
}