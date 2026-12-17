import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './services/auth.service';
import { getVisibleNavigationItems } from './navigation';
import { NotificationService } from './services/notification.service';
import { StockAlertService } from './services/stock-alert.service';

@Component({
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  selector: 'app-root',
  template: `
    <header class="app-header">
      <a class="brand" routerLink="/" aria-label="Menú principal">
<<<<<<< HEAD
        <span class="brand-mark" aria-hidden="true">POS</span>
        <span>Punto de Venta</span>
=======
        <span class="brand-mark" aria-hidden="true">ERP</span>
        <span>Zapatería León</span>
>>>>>>> f2147f8e677cc8c4e622967e2e16f1f3fbd34c8a
      </a>
      <nav class="main-nav" aria-label="Menú principal">
        @if (auth.isLoggedIn()) {
          @for (item of navigationItems(); track item.id) {
            @if (item.id === 'products') {
              <details class="nav-dropdown" routerLinkActive="active">
                <summary>{{ item.label }}</summary>
                <div class="nav-submenu" aria-label="Opciones de Inventario">
                  <a routerLink="/productos" routerLinkActive="active">Productos</a>
                  <a routerLink="/productos/carga-masiva" routerLinkActive="active">Carga Masiva de Productos</a>
                </div>
              </details>
            } @else {
              @if (item.id === 'sales') {
                <details class="nav-dropdown" routerLinkActive="active">
                  <summary>{{ item.label }}</summary>
                  <div class="nav-submenu" aria-label="Opciones de Ventas">
                    <a routerLink="/ventas" routerLinkActive="active">Punto de venta</a>
                    <a routerLink="/ventas/reportes" routerLinkActive="active">Reportes</a>
                  </div>
                </details>
              } @else {
                <a
                  [routerLink]="item.path"
                  routerLinkActive="active"
                  [routerLinkActiveOptions]="{ exact: item.id === 'home' }"
                >{{ item.label }}</a>
              }
            }
          }
          <button class="nav-action" type="button" [disabled]="cerrandoSesion()" (click)="salir()">
            {{ cerrandoSesion() ? 'Saliendo...' : 'Salir' }}
          </button>
        }
      </nav>
    </header>
    @if (errorCierre()) {
      <p class="logout-error" role="alert">{{ errorCierre() }}</p>
    }
    @if (notifications.notifications().length) {
      <section class="notification-stack" aria-label="Notificaciones">
        @for (notification of notifications.notifications(); track notification.id) {
          <article
            class="toast"
            [class.toast-error]="notification.severity === 'error'"
            [class.toast-warning]="notification.severity === 'warning'"
            [attr.role]="notification.severity === 'error' ? 'alert' : 'status'"
            [attr.aria-live]="notification.severity === 'error' ? 'assertive' : 'polite'"
            aria-atomic="true"
          >
            <div>
              <h2>{{ notification.title }}</h2>
              <p>{{ notification.message }}</p>
            </div>
            <button
              type="button"
              [attr.aria-label]="'Cerrar notificación: ' + notification.title"
              (click)="notifications.dismiss(notification.id)"
            >×</button>
          </article>
        }
      </section>
    }
    <router-outlet />
  `,
  styles: `
    .nav-action {
      display: inline-flex;
      min-height: 40px;
      align-items: center;
      border: 0;
      padding: 0 13px;
      border-radius: 5px;
      color: #52637a;
      background: transparent;
      font-family: inherit;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: color 120ms ease, background-color 120ms ease;
    }

    .nav-action:hover:not(:disabled) {
      color: #1e40af;
      background: #eaf1ff;
    }

    .nav-action:focus-visible {
      outline: 3px solid #1d4ed8;
      outline-offset: 2px;
    }

    .nav-action:disabled {
      cursor: wait;
      opacity: 0.65;
    }

    @media (max-width: 640px) {
      .nav-action {
        flex: 0 0 auto;
        padding: 0 10px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .nav-action {
        transition: none;
      }
    }

    .logout-error {
      margin: 0;
      padding: 10px 20px;
      color: #8b1d19;
      background: #fff0e9;
      text-align: center;
    }

    .notification-stack {
      position: fixed;
      z-index: 1000;
      top: 90px;
      right: 20px;
      display: grid;
      width: min(390px, calc(100vw - 32px));
      gap: 12px;
    }

    .toast {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 16px;
      padding: 16px;
      border: 1px solid #dbe4f0;
      border-left: 5px solid #b45309;
      border-radius: 10px;
      color: #172b4d;
      background: #fff;
      box-shadow: 0 10px 28px rgb(23 43 77 / 18%);
    }

    .toast-error { border-left-color: #b42318; }
    .toast-warning { border-left-color: #b45309; }
    .toast h2 { margin: 0 0 5px; font-size: 15px; }
    .toast p { margin: 0; color: #475569; font-size: 14px; line-height: 1.45; }
    .toast button {
      flex: 0 0 auto;
      border: 0;
      color: #52637a;
      background: transparent;
      font: inherit;
      font-size: 22px;
      line-height: 1;
      cursor: pointer;
    }
    .toast button:focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
  `,
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('cuentaspagar');
  protected readonly cerrandoSesion = signal(false);
  protected readonly errorCierre = signal('');
  protected readonly auth = inject(AuthService);
  protected readonly notifications = inject(NotificationService);
  private readonly stockAlertService = inject(StockAlertService);
  protected readonly navigationItems = computed(() =>
    getVisibleNavigationItems(this.auth.userRoles()),
  );
  private readonly router = inject(Router);

  salir(): void {
    if (this.cerrandoSesion()) {
      return;
    }

    this.cerrandoSesion.set(true);
    this.errorCierre.set('');
    this.auth.logout().subscribe({
      next: () => {
        this.finalizarSalida();
      },
      error: () => {
        this.auth.clearAuthentication();
        this.errorCierre.set(
          'Se cerró la sesión en este navegador, pero el servidor no confirmó el cierre. Vuelve a iniciar sesión.',
        );
        void this.router.navigate(['/login']).finally(() => this.cerrandoSesion.set(false));
      },
    });
  }

  private finalizarSalida(): void {
    this.auth.clearAuthentication();
    void this.router.navigate(['/login']).finally(() => this.cerrandoSesion.set(false));
  }
}
