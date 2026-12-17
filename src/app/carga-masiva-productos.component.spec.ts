// @vitest-environment jsdom
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { CargaMasivaProductosComponent } from './carga-masiva-productos.component';
import { Universo } from './models/universo.model';
import { UniversoService } from './services/universo.service';

describe('CargaMasivaProductosComponent', () => {
  const universo = {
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
  } satisfies Universo;
  const actualizarPorNumeros = vi.fn(() => of(universo));

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CargaMasivaProductosComponent],
      providers: [
        provideRouter([]),
        {
          provide: UniversoService,
          useValue: { actualizarPorNumeros },
        },
      ],
    }).compileComponents();
  });

  it('muestra el nombre del archivo CSV seleccionado', () => {
    const fixture = TestBed.createComponent(CargaMasivaProductosComponent);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    Object.defineProperty(input, 'files', {
      configurable: true,
      value: [new File(['codigo,nombre'], 'productos.csv', { type: 'text/csv' })],
    });

    input.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('productos.csv');
  });

  it('rechaza archivos que no tienen extensión CSV', () => {
    const fixture = TestBed.createComponent(CargaMasivaProductosComponent);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    Object.defineProperty(input, 'files', {
      configurable: true,
      value: [new File(['contenido'], 'productos.xlsx')],
    });

    input.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent)
      .toContain('Selecciona un archivo con extensión .csv.');
  });

  it('rechaza fechas que no existen o no usan dd/MM/yyyy', async () => {
    const fixture = TestBed.createComponent(CargaMasivaProductosComponent);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    Object.defineProperty(input, 'files', {
      configurable: true,
      value: [
        new File(
          [
            'NPRODUCTO,CONCURSO,R1,R2,R3,R4,R5,R6,R7,BOLSA,FECHA\n' +
              '1001,250,42,43,44,45,46,47,48,7,31/02/2026',
          ],
          'actualizacion.csv',
          { type: 'text/csv' },
        ),
      ],
    });

    input.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent)
      .toContain('La FECHA de la fila 2 debe ser una fecha válida en formato dd/MM/yyyy.');
  });

  it('envía las filas del CSV al servicio de actualización', async () => {
    const fixture = TestBed.createComponent(CargaMasivaProductosComponent);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    Object.defineProperty(input, 'files', {
      configurable: true,
      value: [
        new File(
          [
            'NPRODUCTO,CONCURSO,R1,R2,R3,R4,R5,R6,R7,BOLSA,FECHA\n' +
              '1001,250,42,43,44,45,46,47,48,7,09/12/2026',
          ],
          'actualizacion.csv',
          { type: 'text/csv' },
        ),
      ],
    });

    input.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector(
      '.process-button',
    ) as HTMLButtonElement;
    button.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(actualizarPorNumeros).toHaveBeenCalledWith({
      R1: 42,
      R2: 43,
      R3: 44,
      R4: 45,
      R5: 46,
      R6: 47,
      FECHA: '09/12/2026',
      BOLSE: 7,
    });
    expect(fixture.nativeElement.textContent).toContain(
      '1 de 1 registros actualizados',
    );
  });
});
