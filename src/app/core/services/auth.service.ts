import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, map, of, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponseEnvelope } from '../models/api-response.model';
import { StorageService } from './storage.service';

export type PerfilUsuario = 'leitor' | 'admin';

export interface Usuario {
  id?: string;
  nome: string;
  email: string;
  perfil?: PerfilUsuario;
}

interface Sessao extends Usuario {
  token: string;
}

interface AuthResponseData {
  usuario: Usuario;
  token: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly storage = inject(StorageService);
  private readonly apiUrl = `${environment.apiUrl}/auth`;
  private readonly chave = 'universo-literario.sessao';

  private readonly sessao = signal<Sessao | null>(this.storage.get<Sessao>(this.chave));
  readonly usuario = computed(() => this.sessao());
  readonly estaLogado = computed(() => this.tokenValido(this.sessao()?.token));
  readonly ehAdmin = computed(() => this.estaLogado() && this.sessao()?.perfil === 'admin');

  constructor() {
    if (this.sessao() && !this.estaLogado()) {
      this.limparSessaoLocal();
    }
  }

  login(email: string, senha: string): Observable<Usuario> {
    return this.http
      .post<ApiResponseEnvelope<AuthResponseData>>(`${this.apiUrl}/login`, {
        email: email.trim().toLowerCase(),
        senha,
      })
      .pipe(
        map((res) => res.data),
        tap((data) => this.salvarSessao(data)),
        map((data) => data.usuario),
      );
  }

  register(nome: string, email: string, senha: string): Observable<Usuario> {
    return this.http
      .post<ApiResponseEnvelope<AuthResponseData>>(`${this.apiUrl}/register`, {
        nome: nome.trim(),
        email: email.trim().toLowerCase(),
        senha,
      })
      .pipe(
        map((res) => res.data),
        tap((data) => this.salvarSessao(data)),
        map((data) => data.usuario),
      );
  }

  verificarSessao(): Observable<Usuario | null> {
    return this.http
      .get<ApiResponseEnvelope<Usuario>>(`${this.apiUrl}/me`)
      .pipe(
        map((res) => res.data),
        tap((usuario) => {
          const atual = this.sessao();
          if (atual) {
            const atualizada: Sessao = { ...atual, ...usuario };
            this.sessao.set(atualizada);
            this.storage.set(this.chave, atualizada);
          }
        }),
        catchError(() => {
          this.limparSessaoLocal();
          return of(null);
        }),
      );
  }

  alterarSenha(senhaAtual: string, novaSenha: string): Observable<Usuario> {
    return this.http
      .patch<ApiResponseEnvelope<AuthResponseData>>(`${this.apiUrl}/alterar-senha`, {
        senhaAtual,
        novaSenha,
      })
      .pipe(
        map((res) => res.data),
        tap((data) => this.salvarSessao(data)),
        map((data) => data.usuario),
      );
  }

  logout(): void {
    this.limparSessaoLocal();
    this.http
      .post(`${this.apiUrl}/logout`, {})
      .pipe(catchError(() => of(null)))
      .subscribe();
  }

  private salvarSessao(data: AuthResponseData): void {
    const sessao: Sessao = {
      ...data.usuario,
      token: data.token,
    };
    this.sessao.set(sessao);
    this.storage.set(this.chave, sessao);
  }

  private limparSessaoLocal(): void {
    this.sessao.set(null);
    this.storage.remove(this.chave);
  }

  private tokenValido(token?: string): boolean {
    if (!token) return false;
    try {
      const payload = token.split('.')[1];
      if (!payload) return false;
      const base64 = payload.replaceAll('-', '+').replaceAll('_', '/');
      const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
      const decoded = JSON.parse(new TextDecoder().decode(bytes)) as { exp?: number };
      return typeof decoded.exp === 'number' && decoded.exp > Math.floor(Date.now() / 1000);
    } catch {
      return false;
    }
  }
}
