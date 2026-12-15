import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { CreateLivroPayload, Livro } from '../../../core/models/livro.model';
import { Pedido } from '../../../core/models/pedido.model';
import { LivrosService } from '../../../core/services/livros.service';
import { PedidosService } from '../../../core/services/pedidos.service';

export type AbaAdmin = 'livros' | 'pedidos';

export const STATUS_PEDIDO_OPCOES = [
  { valor: 'confirmado', label: 'Confirmado' },
  { valor: 'pago', label: 'Pago' },
  { valor: 'enviado', label: 'Enviado' },
  { valor: 'entregue', label: 'Entregue' },
  { valor: 'cancelado', label: 'Cancelado' },
] as const;

@Component({
  selector: 'app-admin-livros',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './admin-livros.html',
  styleUrl: './admin-livros.css',
})
export class AdminLivros implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly livrosService = inject(LivrosService);
  private readonly pedidosService = inject(PedidosService);

  readonly livros = this.livrosService.livros;
  readonly carregando = this.livrosService.carregando;
  readonly usandoApi = this.livrosService.usandoApi;

  readonly abaAtiva = signal<AbaAdmin>('livros');
  readonly editandoId = signal<string | null>(null);
  readonly salvando = signal(false);
  readonly enviandoCapa = signal(false);
  readonly removendoId = signal<string | null>(null);
  readonly nomeArquivoCapa = signal<string | null>(null);
  readonly filtro = signal('');
  readonly mensagem = signal<string | null>(null);
  readonly erro = signal<string | null>(null);

  // Pedidos (Admin)
  readonly pedidos = signal<Pedido[]>([]);
  readonly carregandoPedidos = signal(false);
  readonly atualizandoPedidoId = signal<string | null>(null);
  readonly filtroPedido = signal('');
  readonly statusOpcoes = STATUS_PEDIDO_OPCOES;

  readonly modoEdicao = computed(() => this.editandoId() !== null);

  // KPIs do painel
  readonly totalLivrosAtivos = computed(
    () => this.livros().filter((l) => l.ativo !== false).length,
  );
  readonly livrosEstoqueBaixo = computed(
    () => this.livros().filter((l) => (l.estoque ?? 0) <= 5).length,
  );
  readonly totalPedidos = computed(() => this.pedidos().length);
  readonly receitaTotal = computed(() =>
    this.pedidos()
      .filter((p) => p.status !== 'cancelado')
      .reduce((acc, p) => acc + (p.total ?? 0), 0),
  );

  readonly livrosFiltrados = computed(() => {
    const termo = this.filtro().trim().toLowerCase();
    if (!termo) return this.livros();
    return this.livros().filter(
      (l) =>
        l.titulo.toLowerCase().includes(termo) ||
        l.autor.toLowerCase().includes(termo) ||
        l.genero.toLowerCase().includes(termo),
    );
  });

  readonly pedidosFiltrados = computed(() => {
    const termo = this.filtroPedido().trim().toLowerCase();
    if (!termo) return this.pedidos();
    return this.pedidos().filter((p) => {
      const id = String(p.id).toLowerCase();
      const nome = (p.cliente?.nome ?? '').toLowerCase();
      const email = (p.cliente?.email ?? '').toLowerCase();
      const status = (p.status ?? '').toLowerCase();
      return (
        id.includes(termo) ||
        nome.includes(termo) ||
        email.includes(termo) ||
        status.includes(termo)
      );
    });
  });

  readonly formulario = this.fb.group({
    titulo: ['', [Validators.required, Validators.maxLength(180)]],
    autor: ['', [Validators.required, Validators.maxLength(120)]],
    preco: [0, [Validators.required, Validators.min(0)]],
    imagem: ['/images/1984.jpeg', [Validators.required]],
    genero: ['', [Validators.required, Validators.maxLength(60)]],
    sinopse: ['', [Validators.required, Validators.maxLength(2000)]],
    estoque: [10, [Validators.required, Validators.min(0)]],
    ativo: [true],
  });

  ngOnInit(): void {
    this.livrosService.carregar().subscribe();
    this.carregarPedidos();
  }

  selecionarAba(aba: AbaAdmin): void {
    this.abaAtiva.set(aba);
    this.limparAvisos();
    if (aba === 'pedidos' && this.pedidos().length === 0) {
      this.carregarPedidos();
    }
  }

  carregarPedidos(): void {
    this.carregandoPedidos.set(true);
    this.pedidosService
      .carregarTodosAdmin()
      .pipe(finalize(() => this.carregandoPedidos.set(false)))
      .subscribe({
        next: (lista) => this.pedidos.set(lista),
        error: () => {
          // Silencioso no init se offline; exibe erro apenas se estiver na aba pedidos
          if (this.abaAtiva() === 'pedidos') {
            this.erro.set('Não foi possível carregar os pedidos do servidor.');
          }
        },
      });
  }

  atualizarStatusPedido(pedido: Pedido, novoStatus: string): void {
    const id = String(pedido.id);
    if (!novoStatus || pedido.status === novoStatus) return;

    this.limparAvisos();
    this.atualizandoPedidoId.set(id);
    this.pedidosService
      .atualizarStatus(id, novoStatus)
      .pipe(finalize(() => this.atualizandoPedidoId.set(null)))
      .subscribe({
        next: (pedidoAtualizado) => {
          this.pedidos.update((lista) =>
            lista.map((p) =>
              String(p.id) === id ? { ...p, status: pedidoAtualizado.status } : p,
            ),
          );
          this.mensagem.set(`Status do pedido #${id.slice(-6)} atualizado para "${novoStatus}".`);
        },
        error: (err: unknown) => {
          this.erro.set(this.extrairMensagemErro(err));
        },
      });
  }

  aoSelecionarFoto(event: Event): void {
    const input = event.target as HTMLInputElement;
    const arquivo = input.files?.[0];
    if (!arquivo) return;

    this.limparAvisos();
    const tiposPermitidos = ['image/jpeg', 'image/png', 'image/webp'];
    if (!tiposPermitidos.includes(arquivo.type)) {
      this.erro.set('Formato inválido. Envie apenas JPG, PNG ou WebP.');
      input.value = '';
      return;
    }

    const tamanhoMaximoBytes = 2 * 1024 * 1024;
    if (arquivo.size > tamanhoMaximoBytes) {
      this.erro.set('A imagem excede o limite de 2 MB.');
      input.value = '';
      return;
    }

    this.enviandoCapa.set(true);
    this.livrosService
      .uploadCapa(arquivo)
      .pipe(finalize(() => this.enviandoCapa.set(false)))
      .subscribe({
        next: (urlCapa) => {
          this.formulario.controls.imagem.setValue(urlCapa);
          this.nomeArquivoCapa.set(arquivo.name);
          this.mensagem.set('Capa enviada com sucesso! Salve o livro para aplicar.');
        },
        error: (err: unknown) => {
          this.erro.set(this.extrairMensagemErro(err));
        },
      });

    input.value = '';
  }

  atualizarFiltro(valor: string): void {
    this.filtro.set(valor);
  }

  atualizarFiltroPedido(valor: string): void {
    this.filtroPedido.set(valor);
  }

  iniciarEdicao(livro: Livro): void {
    this.limparAvisos();
    this.nomeArquivoCapa.set(null);
    this.editandoId.set(String(livro.id));
    this.formulario.setValue({
      titulo: livro.titulo,
      autor: livro.autor,
      preco: livro.preco,
      imagem: livro.imagem,
      genero: livro.genero,
      sinopse: livro.sinopse,
      estoque: livro.estoque ?? 10,
      ativo: livro.ativo ?? true,
    });
  }

  cancelarEdicao(): void {
    this.editandoId.set(null);
    this.nomeArquivoCapa.set(null);
    this.formulario.reset({
      titulo: '',
      autor: '',
      preco: 0,
      imagem: '/images/1984.jpeg',
      genero: '',
      sinopse: '',
      estoque: 10,
      ativo: true,
    });
  }

  salvar(): void {
    this.limparAvisos();
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      this.erro.set('Preencha todos os campos obrigatórios corretamente.');
      return;
    }

    const raw = this.formulario.getRawValue();
    const payload: CreateLivroPayload = {
      titulo: raw.titulo.trim(),
      autor: raw.autor.trim(),
      preco: Number(raw.preco),
      imagem: raw.imagem.trim(),
      genero: raw.genero.trim(),
      sinopse: raw.sinopse.trim(),
      estoque: Math.max(0, Math.trunc(Number(raw.estoque))),
      ativo: raw.ativo,
    };

    const idAtual = this.editandoId();
    this.salvando.set(true);

    const requisicao$ = idAtual
      ? this.livrosService.atualizar(idAtual, payload)
      : this.livrosService.criar(payload);

    requisicao$.pipe(finalize(() => this.salvando.set(false))).subscribe({
      next: (livroSalvo) => {
        this.mensagem.set(
          idAtual
            ? `Livro "${livroSalvo.titulo}" atualizado com sucesso.`
            : `Livro "${livroSalvo.titulo}" publicado no catálogo público!`,
        );
        this.cancelarEdicao();
      },
      error: (err: unknown) => {
        this.erro.set(this.extrairMensagemErro(err));
      },
    });
  }

  remover(livro: Livro): void {
    this.limparAvisos();
    const id = String(livro.id);
    if (!confirm(`Deseja realmente remover "${livro.titulo}" do catálogo?`)) {
      return;
    }

    this.removendoId.set(id);
    this.livrosService
      .remover(id)
      .pipe(finalize(() => this.removendoId.set(null)))
      .subscribe({
        next: () => {
          this.mensagem.set(`Livro "${livro.titulo}" removido com sucesso.`);
          if (this.editandoId() === id) {
            this.cancelarEdicao();
          }
        },
        error: (err: unknown) => {
          this.erro.set(this.extrairMensagemErro(err));
        },
      });
  }

  private limparAvisos(): void {
    this.mensagem.set(null);
    this.erro.set(null);
  }

  private extrairMensagemErro(err: unknown): string {
    if (err instanceof HttpErrorResponse) {
      const apiMsg = err.error?.message;
      if (Array.isArray(apiMsg)) return apiMsg.join(' ');
      if (typeof apiMsg === 'string') return apiMsg;
      if (err.status === 401) return 'Sessão expirada. Faça login novamente.';
      if (err.status === 403) return 'Acesso restrito a administradores.';
      if (err.status === 0) return 'Não foi possível conectar ao back-end.';
    }
    return 'Ocorreu um erro ao processar a operação.';
  }
}
