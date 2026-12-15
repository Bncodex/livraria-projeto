import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-conta-conectada',
  imports: [RouterLink],
  templateUrl: './conta-conectada.html',
  styleUrl: './conta-conectada.css',
})
export class ContaConectada {
  readonly auth = inject(AuthService);

  readonly nomeExibicao = computed(() => {
    const bruto = this.auth.usuario()?.nome ?? '';
    const limpo = bruto
      .replace(/\^+/g, '')
      .replace(/\(admin\)/gi, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (!limpo) return 'Leitor';
    return limpo.split(' ')[0];
  });

  readonly ehAdmin = computed(() => this.auth.usuario()?.perfil === 'admin');

  sair(): void {
    this.auth.logout();
  }
}
