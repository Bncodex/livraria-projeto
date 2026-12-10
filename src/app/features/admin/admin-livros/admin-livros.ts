import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { CreateLivroPayload, Livro } from '../../../core/models/livro.model';
import { LivrosService } from '../../../core/services/livros.service';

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

  readonly livros = this.livrosService.livros;
  readonly carregando = this.livrosService.carregando;
  readonly usandoApi = this.livrosService.usandoApi;

  readonly editandoId = signal<string | null>(null);
  readonly salvando = signal(false);
  readonly removendoId = signal<string | null>(null);
  readonly filtro = signal('');
  readonly mensagem = signal<string | null>(null);
  readonly erro = signal<string | null>(null);

  readonly modoEdicao = computed(() => this.editandoId() !== null);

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
  }

  atualizarFiltro(valor: string): void {
    this.filtro.set(valor);
  }

  iniciarEdicao(livro: Livro): void {
    this.limparAvisos();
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
            : `Livro "${livroSalvo.titulo}" cadastrado com sucesso.`,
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
      if (err.status === 0) return 'Não foi possível conectar ao back-end.';
    }
    return 'Ocorreu um erro ao processar a operação.';
  }
}
