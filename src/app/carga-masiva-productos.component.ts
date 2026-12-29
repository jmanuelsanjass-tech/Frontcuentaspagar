import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ProductoImportRequest, ProductoService } from './services/producto.service';

interface RegistroProductoCsv {
  linea: number;
  codigoBarras: string;
  descripcion: string | null;
  stock: number;
  costoUnitario: number;
  precio: number;
  stockMin: number;
  utilida: number;
}

interface ErrorImportacion {
  linea: number;
  codigoBarras: string;
  mensaje: string;
}

interface ResultadoImportacion {
  total: number;
  insertados: number;
  errores: ErrorImportacion[];
}

@Component({
  selector: 'app-carga-masiva-productos',
  imports: [RouterLink],
  template: `
    <main class="page">
      <p class="eyebrow">Inventario</p>
      <h1>Carga Masiva de Productos</h1>

      <section class="upload-card" aria-labelledby="upload-title">
        <div>
          <h2 id="upload-title">Seleccionar archivo CSV o TXT</h2>
          <p>
            El archivo debe incluir codigo_barras, descripcion, stock, costo_unitario,
            precio, stock_min, usuario_auditoria, fecha_auditoria y Utilida.
            Cada fila crea un producto nuevo; id_producto lo genera la base de datos.
          </p>
        </div>

        <div class="field">
          <label for="archivoProductos">Archivo CSV o TXT</label>
          <input
            id="archivoProductos"
            type="file"
            accept=".csv,.txt,text/csv,text/plain"
            aria-describedby="csv-help"
            [disabled]="procesando()"
            (change)="seleccionarArchivo($event)"
          />
          <p id="csv-help" class="help-text">
            Los valores de las columnas de auditoría se aceptan en el archivo, pero los
            genera o administra el servidor.
          </p>
        </div>

        @if (error()) {
          <p class="error" role="alert">{{ error() }}</p>
        }
        @if (archivo(); as archivoSeleccionado) {
          <p class="selected-file" role="status">
            Archivo seleccionado: <strong>{{ archivoSeleccionado.name }}</strong>
          </p>
        }

        @if (registros().length > 0) {
          <p class="row-count">{{ registros().length }} filas listas para procesar.</p>
          <button
            class="button primary process-button"
            type="button"
            [disabled]="procesando()"
            (click)="procesarArchivo()"
          >
            {{ procesando() ? 'Procesando…' : 'Procesar archivo' }}
          </button>
        }

        @if (procesando()) {
          <p role="status">
            Insertando fila {{ progreso() }} de {{ registros().length }}…
          </p>
        }

        @if (resultado(); as resumen) {
          <div class="import-result" role="status">
            <p>
              Proceso terminado: {{ resumen.insertados }} de {{ resumen.total }}
              productos insertados.
            </p>
            @if (resumen.errores.length > 0) {
              <ul class="row-errors" aria-label="Filas que no se pudieron insertar">
                @for (fallo of resumen.errores; track fallo.linea) {
                  <li>Fila {{ fallo.linea }} ({{ fallo.codigoBarras }}): {{ fallo.mensaje }}</li>
                }
              </ul>
            }
          </div>
        }

        <a class="button secondary" routerLink="/productos">Volver a Productos</a>
      </section>
    </main>
  `,
  styles: `
    :host {
      display: block;
      color: #172b4d;
      background: #f4f7fb;
      font-family: "Segoe UI", sans-serif;
      min-height: calc(100vh - 76px);
    }

    .page {
      width: min(1100px, calc(100% - 40px));
      margin: 0 auto;
      padding: 42px 0 64px;
    }

    .eyebrow {
      margin: 0 0 8px;
      color: #1d4ed8;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }

    h1 {
      margin: 0 0 24px;
      font-size: clamp(28px, 4vw, 36px);
    }

    .upload-card {
      display: grid;
      gap: 22px;
      max-width: 720px;
      padding: 28px;
      border: 1px solid #dbe4f0;
      border-radius: 12px;
      background: #fff;
      box-shadow: 0 5px 18px rgb(30 64 175 / 4%);
    }

    h2 {
      margin: 0;
      font-size: 20px;
    }

    .upload-card > div:first-child p,
    .help-text {
      margin: 8px 0 0;
      color: #52637a;
      line-height: 1.5;
    }

    .field {
      display: grid;
      gap: 8px;
    }

    label {
      font-weight: 650;
    }

    input[type="file"] {
      width: 100%;
      padding: 12px;
      border: 1px solid #aebdd0;
      border-radius: 6px;
      color: #172b4d;
      background: #fff;
      font: inherit;
    }

    input[type="file"]:focus-visible,
    a:focus-visible {
      outline: 3px solid #1d4ed8;
      outline-offset: 3px;
    }

    .error {
      margin: 0;
      color: #a12622;
    }

    .selected-file {
      margin: 0;
      overflow-wrap: anywhere;
    }

    .row-count {
      margin: 0;
      color: #52637a;
    }

    .row-errors {
      display: grid;
      gap: 6px;
      padding-left: 22px;
      color: #8b1d19;
    }

    .button {
      justify-self: start;
      padding: 10px 14px;
      border: 1px solid #c7d5e8;
      border-radius: 5px;
      color: #1e40af;
      background: #fff;
      font-weight: 650;
      text-decoration: none;
    }

    .button:hover {
      background: #eaf1ff;
    }

    .process-button:disabled {
      cursor: wait;
      opacity: 0.65;
    }

    @media (max-width: 640px) {
      .page {
        padding: 32px 0 48px;
      }

      .upload-card {
        padding: 20px;
      }
    }
  `,
})
export class CargaMasivaProductosComponent {
  protected readonly archivo = signal<File | null>(null);
  protected readonly error = signal('');
  protected readonly registros = signal<RegistroProductoCsv[]>([]);
  protected readonly procesando = signal(false);
  protected readonly progreso = signal(0);
  protected readonly resultado = signal<ResultadoImportacion | null>(null);
  private readonly productoService = inject(ProductoService);

  protected async seleccionarArchivo(event: Event): Promise<void> {
    if (!(event.target instanceof HTMLInputElement)) {
      return;
    }

    const input = event.target;
    const archivo = input.files?.[0] ?? null;
    this.error.set('');
    this.registros.set([]);
    this.resultado.set(null);
    this.progreso.set(0);

    if (archivo && !/\.(csv|txt)$/i.test(archivo.name)) {
      this.archivo.set(null);
      this.error.set('Selecciona un archivo con extensión .csv o .txt.');
      input.value = '';
      return;
    }

    this.archivo.set(archivo);
    if (!archivo) {
      return;
    }

    try {
      this.registros.set(this.parseCsv(await archivo.text()));
      if (this.registros().length === 0) {
        this.error.set('El archivo no contiene filas para procesar.');
      }
    } catch (error) {
      this.registros.set([]);
      this.error.set(
        error instanceof Error ? error.message : 'No se pudo leer el archivo CSV.',
      );
    } finally {
      input.value = '';
    }
  }

  protected async procesarArchivo(): Promise<void> {
    const registros = this.registros();
    if (this.procesando() || registros.length === 0) {
      return;
    }

    this.procesando.set(true);
    this.progreso.set(0);
    this.resultado.set(null);
    let insertados = 0;
    const errores: ErrorImportacion[] = [];

    for (const registro of registros) {
      try {
        await firstValueFrom(
          this.productoService.crearMasivo(this.crearSolicitudImportacion(registro)),
        );
        insertados += 1;
      } catch (error) {
        errores.push({
          linea: registro.linea,
          codigoBarras: registro.codigoBarras,
          mensaje: this.mensajeError(error),
        });
      }
      this.progreso.update((progreso) => progreso + 1);
    }

    this.resultado.set({
      total: registros.length,
      insertados,
      errores,
    });
    this.procesando.set(false);
  }

  private crearSolicitudImportacion(
    registro: RegistroProductoCsv,
  ): ProductoImportRequest {
    return {
      codigoBarras: registro.codigoBarras,
      descripcion: registro.descripcion,
      stock: registro.stock,
      stockMin: registro.stockMin,
      costoUnitario: registro.costoUnitario,
      precio: registro.precio,
      Utilida: registro.utilida,
    };
  }

  private parseCsv(content: string): RegistroProductoCsv[] {
    const lines = content.replace(/^\uFEFF/, '').split(/\r\n|\n|\r/);
    const headerIndex = lines.findIndex((line) => line.trim().length > 0);
    if (headerIndex < 0) {
      throw new Error('El archivo CSV está vacío.');
    }

    const header = lines[headerIndex];
    const delimiters = [',', ';', '\t'];
    const countDelimiter = (value: string, candidate: string) =>
      value.split(candidate).length - 1;
    const delimiter = delimiters.reduce(
      (selected, candidate) =>
        countDelimiter(header, candidate) > countDelimiter(header, selected)
          ? candidate
          : selected,
      ',',
    );
    const columnNames = this.parseCsvLine(header, delimiter).map((value) =>
      value.trim().toLowerCase(),
    );
    const requiredColumns = [
      'codigo_barras',
      'descripcion',
      'stock',
      'costo_unitario',
      'precio',
      'stock_min',
      'usuario_auditoria',
      'fecha_auditoria',
      'Utilida',
    ];
    const indexes = {
      codigoBarras: columnNames.indexOf('codigo_barras'),
      descripcion: columnNames.indexOf('descripcion'),
      stock: columnNames.indexOf('stock'),
      costoUnitario: columnNames.indexOf('costo_unitario'),
      precio: columnNames.indexOf('precio'),
      stockMin: columnNames.indexOf('stock_min'),
      usuarioAuditoria: columnNames.indexOf('usuario_auditoria'),
      fechaAuditoria: columnNames.indexOf('fecha_auditoria'),
      utilida: columnNames.indexOf('utilida'),
    };
    const columnIndexes = Object.values(indexes);

    if (columnIndexes.some((columnIndex) => columnIndex < 0)) {
      throw new Error(
        `El encabezado debe incluir: ${requiredColumns.join(', ')}.`,
      );
    }

    const records: RegistroProductoCsv[] = [];
    const maxColumnIndex = Math.max(...columnIndexes);
    for (let index = headerIndex + 1; index < lines.length; index += 1) {
      if (lines[index].trim().length === 0) {
        continue;
      }

      const values = this.parseCsvLine(lines[index], delimiter);
      if (values.length <= maxColumnIndex) {
        throw new Error(`La fila ${index + 1} no contiene todas las columnas requeridas.`);
      }

      const codigoBarras = values[indexes.codigoBarras].trim();
      if (!codigoBarras || codigoBarras.length > 20) {
        throw new Error(
          `codigo_barras en la fila ${index + 1} es obligatorio y admite hasta 20 caracteres.`,
        );
      }

      const stock = this.parseInteger(
        values[indexes.stock],
        'stock',
        index + 1,
      );
      const stockMin = this.parseInteger(
        values[indexes.stockMin],
        'stock_min',
        index + 1,
      );
      if (stock < 0 || stockMin < 0) {
        throw new Error(`stock y stock_min en la fila ${index + 1} no pueden ser negativos.`);
      }

      const costoUnitario = this.parseDecimal(
        values[indexes.costoUnitario],
        'costo_unitario',
        index + 1,
        false,
      );
      const precio = this.parseDecimal(
        values[indexes.precio],
        'precio',
        index + 1,
        true,
      );
      const utilida = this.parseDecimal(
        values[indexes.utilida],
        'Utilida',
        index + 1,
        false,
        true,
      );

      records.push({
        linea: index + 1,
        codigoBarras,
        descripcion: values[indexes.descripcion].trim() || null,
        stock,
        costoUnitario,
        precio,
        stockMin,
        utilida,
      });
    }

    return records;
  }

  private parseCsvLine(line: string, delimiter: string): string[] {
    const values: string[] = [];
    let value = '';
    let insideQuotes = false;

    for (let index = 0; index < line.length; index += 1) {
      const character = line[index];
      if (character === '"') {
        if (insideQuotes && line[index + 1] === '"') {
          value += '"';
          index += 1;
        } else {
          insideQuotes = !insideQuotes;
        }
      } else if (character === delimiter && !insideQuotes) {
        values.push(value);
        value = '';
      } else {
        value += character;
      }
    }

    if (insideQuotes) {
      throw new Error('Hay comillas sin cerrar en el archivo CSV.');
    }

    values.push(value);
    return values;
  }

  private parseInteger(value: string, column: string, line: number): number {
    const normalized = value.trim();
    if (!/^[+-]?\d+$/.test(normalized)) {
      throw new Error(`${column} en la fila ${line} debe ser un número entero.`);
    }

    const parsed = Number(normalized);
    if (!Number.isSafeInteger(parsed)) {
      throw new Error(`${column} en la fila ${line} está fuera del rango seguro.`);
    }

    return parsed;
  }

  private parseDecimal(
    value: string,
    column: string,
    line: number,
    mustBePositive: boolean,
    allowNegative = false,
  ): number {
    const normalized = value.trim().replace(',', '.');
    const pattern = allowNegative
      ? /^-?\d+(?:\.\d+)?$/
      : /^[+]?\d+(?:\.\d+)?$/;
    if (!pattern.test(normalized)) {
      throw new Error(`${column} en la fila ${line} debe ser un número decimal válido.`);
    }

    const parsed = Number(normalized);
    if (
      !Number.isFinite(parsed) ||
      (mustBePositive ? parsed <= 0 : !allowNegative && parsed < 0)
    ) {
      throw new Error(
        `${column} en la fila ${line} debe ser ${mustBePositive ? 'mayor que cero' : 'no negativo'}.`,
      );
    }

    return parsed;
  }

  private mensajeError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 404) {
        return 'El producto no existe.';
      }
      if (error.status === 409) {
        return 'El producto entra en conflicto con otro registro.';
      }
      if (error.status === 0) {
        return 'No fue posible conectar con el servidor.';
      }
      return `El servidor rechazó la actualización (HTTP ${error.status}).`;
    }

    return 'Ocurrió un error inesperado al actualizar el registro.';
  }
}
