import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, map, of, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CarrinhoFacade } from '../facades/carrinho.facade';
import { ApiResponseEnvelope } from '../models/api-response.model';
import { EnderecoEntrega, Pedido } from '../models/pedido.model';
import { AuthService } from './auth.service';
import { StorageService } from './storage.service';

interface ItemPedidoApi {
  livroId: string;
  titulo: string;
  precoUnitario: number;
  quantidade: number;
}

interface PedidoApi {
  _id: string;
  createdAt?: string;
  itens: ItemPedidoApi[];
  total: number;
  status?: string;
  enderecoEntrega?: EnderecoEntrega;
  usuarioId?: string | { _id?: string; nome?: string; email?: string };
}

const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;

@Injectable({ providedIn: 'root' })
export class PedidosService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly storage = inject(StorageService);
  private readonly carrinho = inject(CarrinhoFacade);
  private readonly apiUrl = `${environment.apiUrl}/pedidos`;
  private readonly chave = 'universo-literario.pedidos';

  readonly pedidos = signal<Pedido[]>(this.storage.get<Pedido[]>(this.chave) ?? []);
  readonly quantidade = computed(() => this.pedidos().length);
  readonly carregando = signal(false);

  carregar(): void {
    if (!this.auth.estaLogado()) return;

    this.carregando.set(true);
    this.http
      .get<ApiResponseEnvelope<PedidoApi[]>>(this.apiUrl)
      .pipe(
        map((res) => (res.data ?? []).map((p) => this.mapearPedidoApi(p))),
        tap((lista) => {
          this.pedidos.set(lista);
          this.storage.set(this.chave, lista);
          this.carregando.set(false);
        }),
        catchError(() => {
          this.carregando.set(false);
          return of(this.pedidos());
        }),
      )
      .subscribe();
  }

  confirmar(enderecoEntrega?: EnderecoEntrega): Observable<Pedido | null> {
    if (this.carrinho.quantidade() === 0) return of(null);

    const itensCarrinho = this.carrinho.itens().map((item) => ({ ...item }));
    const total = this.carrinho.total();
    const todosObjectIds = itensCarrinho.every((item) =>
      OBJECT_ID_REGEX.test(String(item.livro.id)),
    );

    if (this.auth.estaLogado() && todosObjectIds && enderecoEntrega) {
      const payload = {
        itens: itensCarrinho.map((item) => ({
          livroId: String(item.livro.id),
          quantidade: item.quantidade,
        })),
        enderecoEntrega,
      };

      return this.http
        .post<ApiResponseEnvelope<PedidoApi>>(this.apiUrl, payload)
        .pipe(
          map((res) => this.mapearPedidoApi(res.data)),
          tap((pedido) => this.registrarLocalmente(pedido)),
          catchError(() => of(this.criarPedidoLocal(itensCarrinho, total, enderecoEntrega))),
        );
    }

    return of(this.criarPedidoLocal(itensCarrinho, total, enderecoEntrega));
  }

  carregarTodosAdmin(): Observable<Pedido[]> {
    return this.http
      .get<ApiResponseEnvelope<PedidoApi[]>>(`${this.apiUrl}/admin/todos`)
      .pipe(map((res) => (res.data ?? []).map((p) => this.mapearPedidoApi(p))));
  }

  atualizarStatus(id: string, status: string): Observable<Pedido> {
    return this.http
      .patch<ApiResponseEnvelope<PedidoApi>>(`${this.apiUrl}/${id}/status`, { status })
      .pipe(map((res) => this.mapearPedidoApi(res.data)));
  }

  private criarPedidoLocal(
    itens: Pedido['itens'],
    total: number,
    enderecoEntrega?: EnderecoEntrega,
  ): Pedido {
    const pedido: Pedido = {
      id: Date.now(),
      criadoEm: new Date().toISOString(),
      itens,
      total,
      status: 'confirmado',
      enderecoEntrega,
    };
    this.registrarLocalmente(pedido);
    return pedido;
  }

  private registrarLocalmente(pedido: Pedido): void {
    this.pedidos.update((pedidos) => [pedido, ...pedidos]);
    this.storage.set(this.chave, this.pedidos());
    this.carrinho.limpar();
  }

  private mapearPedidoApi(api: PedidoApi): Pedido {
    const cliente =
      api.usuarioId && typeof api.usuarioId === 'object'
        ? {
            nome: api.usuarioId.nome ?? 'Cliente',
            email: api.usuarioId.email ?? '',
          }
        : undefined;

    return {
      id: api._id,
      criadoEm: api.createdAt ?? new Date().toISOString(),
      total: api.total,
      status: api.status,
      enderecoEntrega: api.enderecoEntrega,
      cliente,
      itens: (api.itens ?? []).map((item) => ({
        quantidade: item.quantidade,
        livro: {
          id: item.livroId,
          titulo: item.titulo,
          autor: '',
          preco: item.precoUnitario,
          imagem: '',
          sinopse: '',
          genero: '',
        },
      })),
    };
  }
}
