import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { environment } from '../../environments/environment';
import { UniversoService } from './universo.service';

describe('UniversoService', () => {
  let service: UniversoService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        UniversoService,
      ],
    });
    service = TestBed.inject(UniversoService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('envía los seis números al endpoint de actualización del backend', () => {
    const requestBody = {
      R1: 42,
      R2: 43,
      R3: 44,
      R4: 45,
      R5: 46,
      R6: 47,
      FECHA: '09/12/2026',
      BOLSE: 7,
    };
    service.actualizarPorNumeros(requestBody).subscribe();

    const request = http.expectOne(
      `${environment.apiUrl}/api/universo/actualizar-por-numeros`,
    );
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual(requestBody);
    expect(request.request.withCredentials).toBe(true);
    request.flush({
      id: 1,
      numero1: 42,
      numero2: 43,
      numero3: 44,
      numero4: 45,
      numero5: 46,
      numero6: 47,
      indicador: true,
      fecha: '09/12/2026',
      cantidad: 7,
    });
  });
});
