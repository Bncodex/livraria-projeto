import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-alterar-senha',
  imports: [FormsModule, RouterLink],
  templateUrl: './alterar-senha.html',
  styleUrl: './alterar-senha.css',
})
export class AlterarSenha {
  private readonly auth = inject(AuthService);

  senhaAtual = '';
  novaSenha = '';
  confirmarNovaSenha = '';

  readonly enviando = signal(false);
  readonly erro = signal('');
  readonly sucesso = signal('');

  salvar(): void {
    this.erro.set('');
    this.sucesso.set('');

    if (!this.senhaAtual || !this.novaSenha || !this.confirmarNovaSenha) {
      this.erro.set('Preencha todos os campos.');
      return;
    }

    if (this.novaSenha.length < 6) {
      this.erro.set('A nova senha deve ter no mínimo 6 caracteres.');
      return;
    }

    if (this.novaSenha !== this.confirmarNovaSenha) {
      this.erro.set('A confirmação da nova senha não confere.');
      return;
    }

    if (this.senhaAtual === this.novaSenha) {
      this.erro.set('A nova senha deve ser diferente da senha atual.');
      return;
    }

    this.enviando.set(true);
    this.auth.alterarSenha(this.senhaAtual, this.novaSenha).subscribe({
      next: () => {
        this.enviando.set(false);
        this.senhaAtual = '';
        this.novaSenha = '';
        this.confirmarNovaSenha = '';
        this.sucesso.set('Senha alterada com sucesso!');
      },
      error: (err: HttpErrorResponse) => {
        this.enviando.set(false);
        const mensagem =
          (err.error as { message?: string | string[] } | null)?.message;
        this.erro.set(
          Array.isArray(mensagem)
            ? mensagem[0]
            : mensagem || 'Não foi possível alterar a senha. Verifique a senha atual.',
        );
      },
    });
  }
}
