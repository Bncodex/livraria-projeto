import { CurrencyPipe } from '@angular/common';
import { Component, HostListener, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CarrinhoFacade } from '../../../core/facades/carrinho.facade';
import { FavoritosFacade } from '../../../core/facades/favoritos.facade';
import { Livro } from '../../../core/models/livro.model';
import { LivrosService } from '../../../core/services/livros.service';
import { ContaConectada } from '../../../core/components/conta-conectada/conta-conectada';

@Component({
  selector: 'app-compras',
  imports: [RouterLink, CurrencyPipe, ContaConectada, FormsModule],
  templateUrl: './compras.html',
  styleUrl: './compras.css',
})
export class Compras implements OnInit {
  readonly carrinho = inject(CarrinhoFacade);
  readonly favoritos = inject(FavoritosFacade);
  readonly livrosService = inject(LivrosService);

  readonly livroSelecionado = signal<Livro | null>(null);
  readonly busca = signal('');
  readonly categoriaAtiva = signal('Todos');
  readonly aviso = signal('');
  readonly categorias = ['Todos', 'Romance', 'Fantasia', 'Literatura brasileira', 'Clássicos', 'Infantojuvenil'];

  get livros(): Livro[] {
    return this.livrosService.livros();
  }

  readonly livrosFiltrados = computed(() => {
    const termo = this.normalizar(this.busca());
    const categoria = this.categoriaAtiva();
    return this.livrosService.livros().filter((livro) => {
      const combinaBusca = !termo || this.normalizar(`${livro.titulo} ${livro.autor} ${livro.genero}`).includes(termo);
      const genero = livro.genero.toLowerCase();
      const combinaCategoria = categoria === 'Todos'
        || (categoria === 'Clássicos' && genero.includes('clássic'))
        || genero.includes(categoria.toLowerCase());
      return combinaBusca && combinaCategoria;
    });
  });

  ngOnInit(): void {
    this.livrosService.carregar().subscribe();
    this.favoritos.sincronizar();
  }

  adicionar(livro: Livro) {
    this.carrinho.adicionar(livro);
    this.aviso.set(`${livro.titulo} foi adicionado à sacola.`);
    setTimeout(() => this.aviso.set(''), 2600);
  }

  alternarFavorito(livro: Livro, event?: Event) {
    if (event) {
      event.stopPropagation();
      event.preventDefault();
    }
    this.favoritos.alternar(livro);
  }

  diminuir(index: number) { this.carrinho.diminuir(index); }
  remover(index: number) { this.carrinho.remover(index); }
  abrirDetalhes(livro: Livro) { this.livroSelecionado.set(livro); }
  fecharDetalhes() { this.livroSelecionado.set(null); }
  selecionarCategoria(categoria: string) { this.categoriaAtiva.set(categoria); }

  irParaCarrinho(event?: Event): void {
    event?.preventDefault();
    document.getElementById('carrinho')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  private normalizar(valor: string) {
    return valor.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }

  @HostListener('document:keydown.escape')
  aoPressionarEsc() { this.fecharDetalhes(); }
}
