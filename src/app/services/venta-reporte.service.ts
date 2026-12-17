import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { VentaReporte, VentaReporteFiltros } from '../models/venta-reporte.model';

@Injectable({ providedIn: 'root' })
export class VentaReporteService {
  private readonly apiUrl = `${environment.apiUrl}/api/ventas/reportes`;
  private readonly http = inject(HttpClient);

  consultar(filtros: VentaReporteFiltros): Observable<VentaReporte[]> {
    let params = new HttpParams()
      .set('fechaInicio', filtros.fechaInicio)
      .set('fechaFin', filtros.fechaFin);

    if (filtros.clienteId !== undefined) {
      params = params.set('clienteId', filtros.clienteId);
    }
    if (filtros.proveedorId !== undefined) {
      params = params.set('proveedorId', filtros.proveedorId);
    }

    return this.http.get<VentaReporte[]>(this.apiUrl, { params });
  }
}
