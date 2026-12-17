import { isPlatformBrowser } from '@angular/common';
import { effect, inject, Injectable, PLATFORM_ID } from '@angular/core';
import type { Client } from '@stomp/stompjs';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';
import { NotificationService } from './notification.service';

interface StockAlert {
  severity: 'critical' | 'warning';
  nombre: string;
  codigo_producto: string;
  stock_actual: number;
  stock_min: number;
}

@Injectable({ providedIn: 'root' })
export class StockAlertService {
  private readonly auth = inject(AuthService);
  private readonly notify = inject(NotificationService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private client: Client | null = null;
  private connectionGeneration = 0;

  constructor() {
    effect(() => {
      const canReceiveAlerts = this.auth.isLoggedIn()
        && this.auth.userRoles().some((role) =>
          ['ADMIN', 'ROLE_ADMIN', 'INVENTARIOS', 'ROLE_INVENTARIOS'].includes(role),
        );
      const token = this.auth.getAccessToken();

      if (!this.isBrowser || !canReceiveAlerts || !token) {
        this.disconnect();
        return;
      }

      const generation = ++this.connectionGeneration;
      void this.connect(token, generation);
    });
  }

  private async connect(token: string, generation: number): Promise<void> {
    if (this.client?.active) {
      return;
    }

    try {
      const { Client } = await import('@stomp/stompjs');
      if (generation !== this.connectionGeneration || !this.auth.isLoggedIn()) {
        return;
      }

      const websocketUrl = `${environment.apiUrl.replace(/^http/, 'ws').replace(/\/+$/, '')}/ws-native`;
      const client = new Client({
        webSocketFactory: () => new WebSocket(websocketUrl),
        connectHeaders: { Authorization: `Bearer ${token}` },
        reconnectDelay: 5_000,
        onConnect: () => {
          client.subscribe('/topic/stock-alerts', (message) => this.receive(message.body));
          console.info('Suscripción a alertas de stock establecida.');
        },
        onStompError: (frame) => {
          console.error(
            'El servidor rechazó la conexión de alertas de stock.',
            frame.headers['message'] ?? frame.body,
          );
        },
        onWebSocketError: (error) => {
          console.error('No se pudo conectar al servicio de alertas de stock.', error);
        },
        onWebSocketClose: (event) => {
          console.error(
            'Se cerró la conexión de alertas de stock.',
            event.code,
            event.reason,
          );
        },
      });

      this.client = client;
      client.activate();
    } catch (error) {
      console.error('No se pudo iniciar la conexión de alertas de stock.', error);
    }
  }

  private disconnect(): void {
    this.connectionGeneration += 1;
    const client = this.client;
    this.client = null;
    if (client?.active) {
      void client.deactivate().catch((error: unknown) => {
        console.error('No se pudo cerrar la conexión de alertas de stock.', error);
      });
    }
  }

  private receive(payload: string): void {
    let value: unknown;
    try {
      value = JSON.parse(payload);
    } catch (error) {
      console.error('El servidor envió una alerta de stock con JSON inválido.', error);
      return;
    }

    const alert = parseStockAlert(value);
    if (!alert) {
      console.error('El servidor envió una alerta de stock con formato no válido.');
      return;
    }

    if (alert.severity === 'critical') {
      this.notify.error(
        `${alert.nombre} (${alert.codigo_producto}): stock ${alert.stock_actual} / mín ${alert.stock_min}`,
        'Stock agotado',
        10_000,
      );
    } else {
      this.notify.warning(
        `${alert.nombre} (${alert.codigo_producto}): stock ${alert.stock_actual} / mín ${alert.stock_min}`,
        'Stock bajo',
        6_000,
      );
    }
  }
}

function parseStockAlert(value: unknown): StockAlert | null {
  if (typeof value !== 'object' || value === null) {
    return null;
  }
  const alert = value as Record<string, unknown>;
  const nombre = readString(alert, 'nombre', 'producto');
  const codigoProducto = readString(alert, 'codigo_producto', 'codigoProducto');
  const stockActual = readNumber(alert, 'stock_actual', 'stockActual');
  const stockMinimo = readNumber(alert, 'stock_min', 'stockMinimo');

  if (nombre === null || codigoProducto === null || stockActual === null || stockMinimo === null) {
    return null;
  }

  return {
    nombre,
    codigo_producto: codigoProducto,
    stock_actual: stockActual,
    stock_min: stockMinimo,
    severity:
      stockActual <= 0 || alert['severity'] === 'critical'
        ? 'critical'
        : 'warning',
  };
}

function readString(
  record: Record<string, unknown>,
  currentKey: string,
  legacyKey: string,
): string | null {
  const value = record[currentKey] ?? record[legacyKey];
  return typeof value === 'string' ? value : null;
}

function readNumber(
  record: Record<string, unknown>,
  currentKey: string,
  legacyKey: string,
): number | null {
  const value = record[currentKey] ?? record[legacyKey];
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}
