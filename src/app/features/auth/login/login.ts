import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { FavoritosFacade } from '../../../core/facades/favoritos.facade';
import { AuthService } from '../../../core/services/auth.service';
import { PedidosService } from '../../../core/services/pedidos.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly formBuilder = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly favoritos = inject(FavoritosFacade);
  private readonly pedidos = inject(PedidosService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly modoCadastro = signal(false);
  readonly carregando = signal(false);
  readonly erro = signal('');

  readonly formulario = this.formBuilder.nonNullable.group({
    nome: [''],
    email: ['', [Validators.required, Validators.email]],
    senha: ['', [Validators.required, Validators.minLength(6)]],
  });

  alternarModo(): void {
    const proximo = !this.modoCadastro();
    this.modoCadastro.set(proximo);
    this.erro.set('');

    const nomeControl = this.formulario.controls.nome;
    if (proximo) {
      nomeControl.setValidators([Validators.required, Validators.minLength(2)]);
    } else {
      nomeControl.clearValidators();
    }
    nomeControl.updateValueAndValidity();
  }

  entrar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const { nome, email, senha } = this.formulario.getRawValue();
    this.erro.set('');
    this.carregando.set(true);

    const requisicao$ = this.modoCadastro()
      ? this.auth.register(nome, email, senha)
      : this.auth.login(email, senha);

    requisicao$
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: () => {
          this.favoritos.sincronizar();
          this.pedidos.carregar();
          this.router.navigateByUrl(this.route.snapshot.queryParamMap.get('returnUrl') || '/');
        },
        error: (err: HttpErrorResponse) => {
          const msg = err?.error?.message;
          if (Array.isArray(msg)) {
            this.erro.set(msg.join(' '));
          } else if (typeof msg === 'string') {
            this.erro.set(msg);
          } else {
            this.erro.set('Não foi possível conectar ao servidor. Verifique se o back-end está rodando.');
          }
        },
      });
  }
}
