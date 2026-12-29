// @vitest-environment jsdom
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { CargaMasivaProductosComponent } from './carga-masiva-productos.component';
import { ProductoImportRequest, ProductoService } from './services/producto.service';

describe('CargaMasivaProductosComponent', () => {
  const crearMasivo = vi.fn(
    (_request: ProductoImportRequest) => of(void 0),
  );

  beforeEach(async () => {
    vi.clearAllMocks();
    crearMasivo.mockReturnValue(of(void 0));

    await TestBed.configureTestingModule({
      imports: [CargaMasivaProductosComponent],
      providers: [
        provideRouter([]),
        {
          provide: ProductoService,
          useValue: { crearMasivo },
        },
      ],
    }).compileComponents();
  });

  it('muestra el nombre del archivo seleccionado', async () => {
    const fixture = TestBed.createComponent(CargaMasivaProductosComponent);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    Object.defineProperty(input, 'files', {
      configurable: true,
      value: [
        new File(
          [csvHeader],
          'productos.csv',
          { type: 'text/csv' },
        ),
      ],
    });

    input.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('productos.csv');
    expect(fixture.nativeElement.textContent).toContain('no contiene filas');
  });

  it('rechaza archivos que no tienen extensión CSV ni TXT', () => {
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
      .toContain('Selecciona un archivo con extensión .csv o .txt.');
  });

  it('rechaza un layout sin las columnas de inventario requeridas', async () => {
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
            'codigo_barras,descripcion,stock,costo_unitario,precio,stock_min,usuario_auditoria,fecha_auditoria',
          ],
          'inventario.csv',
          { type: 'text/csv' },
        ),
      ],
    });

    input.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent)
      .toContain('Utilida');
  });

  it('inserta los campos del layout y deja la auditoría al servidor', async () => {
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
            `${csvHeader}\n` +
              '7501234567890,"Nueva, descripción",7,5.25,24.50,3,otro,2026-12-28,-1.25',
          ],
          'inventario.csv',
          { type: 'text/csv' },
        ),
      ],
    });

    input.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    fixture.detectChanges();

    (fixture.nativeElement.querySelector('.process-button') as HTMLButtonElement).click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(crearMasivo).toHaveBeenCalledWith({
      codigoBarras: '7501234567890',
      descripcion: 'Nueva, descripción',
      stock: 7,
      costoUnitario: 5.25,
      precio: 24.5,
      stockMin: 3,
      Utilida: -1.25,
    });
    expect(crearMasivo.mock.calls[0][0]).not.toHaveProperty('usuarioAuditoria');
    expect(crearMasivo.mock.calls[0][0]).not.toHaveProperty('fechaAuditoria');
    expect(fixture.nativeElement.textContent).toContain(
      '1 de 1 productos insertados',
    );
  });

  it('acepta archivos TXT delimitados por tabuladores', async () => {
    const fixture = TestBed.createComponent(CargaMasivaProductosComponent);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    const header = csvHeader.replaceAll(',', '\t');
    Object.defineProperty(input, 'files', {
      configurable: true,
      value: [
        new File(
          [`${header}\n7501234567890\tDescripción\t4\t2.5\t10\t1\t\t\t-0.50`],
          'inventario.txt',
          { type: 'text/plain' },
        ),
      ],
    });

    input.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('.process-button') as HTMLButtonElement).click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(crearMasivo).toHaveBeenCalledWith({
      codigoBarras: '7501234567890',
      descripcion: 'Descripción',
      stock: 4,
      costoUnitario: 2.5,
      precio: 10,
      stockMin: 1,
      Utilida: -0.5,
    });
    expect(fixture.nativeElement.textContent).toContain('1 de 1 productos insertados');
  });

  it('rechaza stocks negativos antes de enviarlos al servidor', async () => {
    const fixture = TestBed.createComponent(CargaMasivaProductosComponent);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector(
      'input[type="file"]',
    ) as HTMLInputElement;
    Object.defineProperty(input, 'files', {
      configurable: true,
      value: [
        new File(
          [`${csvHeader}\n7500000000000,Descripción,-1,5,24,3,usuario,2026-12-28,1.25`],
          'inventario.csv',
          { type: 'text/csv' },
        ),
      ],
    });

    input.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(crearMasivo).not.toHaveBeenCalled();
    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent)
      .toContain('stock y stock_min en la fila 2 no pueden ser negativos.');
  });
});

const csvHeader =
  'codigo_barras,descripcion,stock,costo_unitario,precio,stock_min,usuario_auditoria,fecha_auditoria,Utilida';
