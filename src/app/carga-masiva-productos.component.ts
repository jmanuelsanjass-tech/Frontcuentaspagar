import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { UniversoActualizarRequest } from './models/universo.model';
import { UniversoService } from './services/universo.service';

interface RegistroUniversoCsv {
  linea: number;
  request: UniversoActualizarRequest;
}

interface ErrorImportacion {
  linea: number;
  r1: number;
  mensaje: string;
}

interface ResultadoImportacion {
  total: number;
  actualizados: number;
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
          <h2 id="upload-title">Seleccionar archivo CSV</h2>
          <p>
            El archivo debe incluir NPRODUCTO, CONCURSO, R1–R7, BOLSA y FECHA.
            Cada fila actualiza el registro de Universo correspondiente.
          </p>
        </div>

        <div class="field">
          <label for="archivoProductos">Archivo CSV</label>
          <input
            id="archivoProductos"
            type="file"
            accept=".csv,text/csv"
            aria-describedby="csv-help"
            [disabled]="procesando()"
            (change)="seleccionarArchivo($event)"
          />
          <p id="csv-help" class="help-text">
            Se usan R1–R6, BOLSA y FECHA (dd/MM/yyyy); R7 y las otras columnas se ignoran.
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
            Actualizando fila {{ progreso() }} de {{ registros().length }}…
          </p>
        }

        @if (resultado(); as resumen) {
          <div class="import-result" role="status">
            <p>
              Proceso terminado: {{ resumen.actualizados }} de {{ resumen.total }}
              registros actualizados.
            </p>
            @if (resumen.errores.length > 0) {
              <ul class="row-errors" aria-label="Filas que no se pudieron actualizar">
                @for (fallo of resumen.errores; track fallo.linea) {
                  <li>Fila {{ fallo.linea }} (R1 {{ fallo.r1 }}): {{ fallo.mensaje }}</li>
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
  protected readonly registros = signal<RegistroUniversoCsv[]>([]);
  protected readonly procesando = signal(false);
  protected readonly progreso = signal(0);
  protected readonly resultado = signal<ResultadoImportacion | null>(null);
  private readonly universoService = inject(UniversoService);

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

    if (archivo && !archivo.name.toLowerCase().endsWith('.csv')) {
      this.archivo.set(null);
      this.error.set('Selecciona un archivo con extensión .csv.');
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
    let actualizados = 0;
    const errores: ErrorImportacion[] = [];

    for (const registro of registros) {
      try {
        await firstValueFrom(
          this.universoService.actualizarPorNumeros(registro.request),
        );
        actualizados += 1;
      } catch (error) {
        errores.push({
          linea: registro.linea,
          r1: registro.request.R1,
          mensaje: this.mensajeError(error),
        });
      }
      this.progreso.update((progreso) => progreso + 1);
    }

    this.resultado.set({
      total: registros.length,
      actualizados,
      errores,
    });
    this.procesando.set(false);
  }

  private parseCsv(content: string): RegistroUniversoCsv[] {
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
      value.trim().toUpperCase(),
    );
    const numberIndexes = Array.from({ length: 6 }, (_, index) =>
      columnNames.indexOf(`R${index + 1}`),
    );
    const fechaIndex = columnNames.indexOf('FECHA');
    const bolsaIndex = columnNames.indexOf('BOLSA');

    if (numberIndexes.some((index) => index < 0) || fechaIndex < 0 || bolsaIndex < 0) {
      throw new Error('El encabezado debe incluir R1, R2, R3, R4, R5, R6, BOLSA y FECHA.');
    }

    const records: RegistroUniversoCsv[] = [];
    for (let index = headerIndex + 1; index < lines.length; index += 1) {
      if (lines[index].trim().length === 0) {
        continue;
      }

      const values = this.parseCsvLine(lines[index], delimiter);
      if (values.length <= Math.max(...numberIndexes, fechaIndex, bolsaIndex)) {
        throw new Error(`La fila ${index + 1} no contiene todas las columnas requeridas.`);
      }

      const numeros = numberIndexes.map((columnIndex, numeroIndex) =>
        this.parseInteger(values[columnIndex], `R${numeroIndex + 1}`, index + 1),
      );
      const fecha = values[fechaIndex].trim();
      const bolsa = this.parseInteger(values[bolsaIndex], 'BOLSA', index + 1);

      const partesFecha = fecha.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
      const fechaIso = partesFecha
        ? `${partesFecha[3]}-${partesFecha[2]}-${partesFecha[1]}`
        : '';
      const fechaDate = new Date(`${fechaIso}T00:00:00Z`);
      if (
        !partesFecha ||
        Number.isNaN(fechaDate.valueOf()) ||
        fechaDate.toISOString().slice(0, 10) !== fechaIso
      ) {
        throw new Error(`La FECHA de la fila ${index + 1} debe ser una fecha válida en formato dd/MM/yyyy.`);
      }

      const [R1, R2, R3, R4, R5, R6] = numeros;
      records.push({
        linea: index + 1,
        request: { R1, R2, R3, R4, R5, R6, FECHA: fecha, BOLSE: bolsa },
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

  private mensajeError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      if (error.status === 404) {
        return 'No existe en Universo la combinación de números para este R1.';
      }
      if (error.status === 0) {
        return 'No fue posible conectar con el servidor.';
      }
      return `El servidor rechazó la actualización (HTTP ${error.status}).`;
    }

    return 'Ocurrió un error inesperado al actualizar el registro.';
  }
}
