import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { catchError, map, of, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponseEnvelope } from '../models/api-response.model';
import { Livro } from '../models/livro.model';
import { AuthService } from '../services/auth.service';
import { StorageService } from '../services/storage.service';

interface FavoritosApiResponse {
  itens: (Omit<Livro, 'id'> & { _id: string })[];
  quantidade: number;
  total: number;
}

const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;

@Injectable({ providedIn: 'root' })
export class FavoritosFacade {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly storage = inject(StorageService);
  private readonly apiUrl = `${environment.apiUrl}/favoritos`;
  private readonly chave = 'universo-literario.favoritos';

  readonly itens = signal<Livro[]>(this.carregarFavoritos());
  readonly quantidade = computed(() => this.itens().length);
  readonly total = computed(() =>
    this.itens().reduce((acc, livro) => acc + (livro.preco || 0), 0),
  );
  readonly aberto = signal(false);
  readonly aviso = signal('');

  sincronizar(): void {
    if (!this.auth.estaLogado()) return;

    this.http
      .get<ApiResponseEnvelope<FavoritosApiResponse>>(this.apiUrl)
      .pipe(
        map((res) =>
          (res.data?.itens ?? []).map((item) => ({
            ...item,
            id: item._id,
          })),
        ),
        tap((lista) => this.atualizar(lista)),
        catchError(() => of(null)),
      )
      .subscribe();
  }

  abrir(): void {
    this.aberto.set(true);
  }

  fechar(): void {
    this.aberto.set(false);
  }

  alternarGaveta(): void {
    this.aberto.update((v) => !v);
  }

  mostrarAviso(msg: string): void {
    this.aviso.set(msg);
    setTimeout(() => {
      if (this.aviso() === msg) {
        this.aviso.set('');
      }
    }, 2800);
  }

  isFavorito(livroId: string | number): boolean {
    return this.itens().some((livro) => String(livro.id) === String(livroId));
  }

  alternar(livro: Livro): boolean {
    const jaExiste = this.isFavorito(livro.id);
    if (jaExiste) {
      this.remover(livro.id);
      this.mostrarAviso(`"${livro.titulo}" foi removido dos favoritos.`);
      return false;
    } else {
      this.adicionar(livro);
      this.mostrarAviso(`"${livro.titulo}" foi salvo nos favoritos!`);
      return true;
    }
  }

  adicionar(livro: Livro): void {
    if (!this.isFavorito(livro.id)) {
      this.atualizar([...this.itens(), livro]);
      if (this.auth.estaLogado() && OBJECT_ID_REGEX.test(String(livro.id))) {
        this.http
          .patch(`${this.apiUrl}/${livro.id}/toggle`, {})
          .pipe(catchError(() => of(null)))
          .subscribe();
      }
    }
  }

  remover(livroId: string | number): void {
    this.atualizar(this.itens().filter((livro) => String(livro.id) !== String(livroId)));
    if (this.auth.estaLogado() && OBJECT_ID_REGEX.test(String(livroId))) {
      this.http
        .delete(`${this.apiUrl}/${livroId}`)
        .pipe(catchError(() => of(null)))
        .subscribe();
    }
  }

  limpar(): void {
    this.atualizar([]);
    if (this.auth.estaLogado()) {
      this.http
        .delete(this.apiUrl)
        .pipe(catchError(() => of(null)))
        .subscribe();
    }
  }

  private atualizar(itens: Livro[]): void {
    this.itens.set(itens);
    this.storage.set(this.chave, itens);
  }

  private carregarFavoritos(): Livro[] {
    return this.storage.get<Livro[]>(this.chave) ?? [];
  }
}
