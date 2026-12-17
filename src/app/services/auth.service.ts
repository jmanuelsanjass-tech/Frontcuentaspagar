import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { map, Observable, of } from 'rxjs';
import { environment } from '../../environments/environment';

export interface AuthenticatedUser {
  username: string;
  roles: string[];
  empresaId?: string;
  usuarioId?: number;
  usuarioUuid?: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly apiUrl = `${environment.apiUrl}/api/auth`;
  private readonly http = inject(HttpClient);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly currentUserState = signal(
    this.isBrowser ? this.readStoredUser() : null,
  );
  private readonly authenticated = signal(
    this.isBrowser && localStorage.getItem('authenticated') === 'true',
  );
  
  readonly currentUser = this.currentUserState.asReadonly();
  readonly userRoles = computed(() => this.currentUserState()?.roles ?? []);

  login(username: string, password: string): Observable<unknown> {
    return this.http.post<unknown>(`${this.apiUrl}/login`, { username, password }, { 
      withCredentials: true 
    });
  }

  register(username: string, password: string, rol: string): Observable<string> {
    return this.http.post(`${this.apiUrl}/register`, { username, password, rol }, {
      responseType: 'text',
      withCredentials: true
    });
  }

  logout(): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/logout`, {}, { 
      withCredentials: true 
    });
  }

  startSession(response: unknown): boolean {
    if (!isAuthenticatedUser(response)) {
      return false;
    }

    const user: AuthenticatedUser = {
      username: response.username.trim(),
      roles: response.roles.map((role) => role.trim().toUpperCase()),
      empresaId: readOptionalString(response, ['empresaId', 'empresa_id']),
      usuarioId: readOptionalNumber(response, ['idUsuario', 'id_usuario', 'usuarioId']),
      usuarioUuid: readOptionalString(response, ['usuarioUuid', 'usuario_uuid', 'usuarioIdUuid', 'idUsuarioUuid']),
    };

    if (this.isBrowser) {
      localStorage.setItem('authenticatedUser', JSON.stringify(user));
      localStorage.setItem('authenticated', 'true');
    }
    this.currentUserState.set(user);
    this.authenticated.set(true);
    return true;
  }

  clearAuthentication(): void {
    if (this.isBrowser) {
      localStorage.removeItem('token');
      localStorage.removeItem('authenticatedUser');
      localStorage.removeItem('authenticated');
    }
    this.currentUserState.set(null);
    this.authenticated.set(false);
  }

  isLoggedIn(): boolean {
    return this.authenticated();
  }

  getAccessToken(): string | null {
    return this.isBrowser ? localStorage.getItem('token') : null;
  }

  tieneRol(rol: string): boolean {
    return this.userRoles().includes(rol.trim().toUpperCase());
  }

  refreshUserContext(): Observable<AuthenticatedUser | null> {
    const current = this.currentUserState();
    if (!current) return of(null);
    if (current.usuarioId && current.empresaId) return of(current);

    return this.http.get<unknown[]>(`${environment.apiUrl}/api/usuarios`).pipe(
      map((usuarios) => {
        const record = usuarios.find((usuario) => {
          if (typeof usuario !== 'object' || usuario === null) return false;
          const value = usuario as Record<string, unknown>;
          return typeof value['username'] === 'string'
            && value['username'].trim().toLowerCase() === current.username.trim().toLowerCase();
        });
        if (typeof record !== 'object' || record === null) return current;

        const value = record as Record<string, unknown>;
        const resolved: AuthenticatedUser = {
          ...current,
          usuarioId: readOptionalNumber(value, ['idUsuario', 'id_usuario', 'usuarioId']) ?? current.usuarioId,
          empresaId: readOptionalString(value, ['empresaId', 'empresa_id']) ?? current.empresaId,
        };

        if (this.isBrowser) {
          localStorage.setItem('authenticatedUser', JSON.stringify(resolved));
        }
        this.currentUserState.set(resolved);
        return resolved;
      }),
    );
  }

  private readStoredUser(): AuthenticatedUser | null {
    const storedUser = localStorage.getItem('authenticatedUser');
    if (!storedUser) {
      return null;
    }

    try {
      const user: unknown = JSON.parse(storedUser);
      if (!isAuthenticatedUser(user)) {
        console.warn('La sesión guardada no contiene un usuario válido.');
        return null;
      }
      return {
        username: user.username.trim(),
        roles: user.roles.map((role) => role.trim().toUpperCase()),
        empresaId: readOptionalString(user, ['empresaId', 'empresa_id']),
        usuarioId: readOptionalNumber(user, ['idUsuario', 'id_usuario', 'usuarioId']),
        usuarioUuid: readOptionalString(user, ['usuarioUuid', 'usuario_uuid', 'usuarioIdUuid', 'idUsuarioUuid']),
      };
    } catch (error) {
      console.warn('No se pudo leer el usuario guardado de la sesión.', error);
      return null;
    }
  }
}

function isAuthenticatedUser(value: unknown): value is AuthenticatedUser {
  return (
    typeof value === 'object' &&
    value !== null &&
    'username' in value &&
    typeof value.username === 'string' &&
    value.username.trim().length > 0 &&
    'roles' in value &&
    Array.isArray(value.roles) &&
    value.roles.every((role) => typeof role === 'string' && role.trim().length > 0)
  );
}

function readOptionalString(response: unknown, keys: string[]): string | undefined {
  if (typeof response !== 'object' || response === null) return undefined;
  const record = response as Record<string, unknown>;
  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return undefined;
}

function readOptionalNumber(response: unknown, keys: string[]): number | undefined {
  if (typeof response !== 'object' || response === null) return undefined;
  const record = response as Record<string, unknown>;
  for (const key of keys) {
    const value = record[key];
    if (typeof value === 'number' && Number.isFinite(value)) return value;
    if (typeof value === 'string' && /^\d+$/.test(value.trim())) {
      const parsed = Number(value.trim());
      if (Number.isSafeInteger(parsed)) return parsed;
    }
  }
  return undefined;
}