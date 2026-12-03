import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { fireEvent, render, screen } from '@testing-library/angular';
import { environment } from '../../../../environments/environment';
import { AuthService } from '../../../core/services/auth.service';
import { Login } from './login';

function criarJwtValido(): string {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(
    JSON.stringify({
      sub: '6745a1b2c3d4e5f6a7b8c9d0',
      nome: 'Leitor(a) do Universo',
      email: 'leitor@universoliterario.com',
      exp: Math.floor(Date.now() / 1000) + 3600,
    }),
  );
  return `${header}.${payload}.assinatura-teste`;
}

describe('Login', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('autentica via API e direciona para a página inicial', async () => {
    await render(Login, {
      routes: [{ path: '', component: Login }],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });

    const httpMock = TestBed.inject(HttpTestingController);

    fireEvent.input(screen.getByLabelText(/e-mail/i), {
      target: { value: 'leitor@universoliterario.com' },
    });
    fireEvent.input(screen.getByLabelText(/senha/i), {
      target: { value: 'senha123' },
    });
    fireEvent.click(screen.getByRole('button', { name: /entrar/i }));

    const req = httpMock.expectOne(`${environment.apiUrl}/auth/login`);
    expect(req.request.method).toBe('POST');
    req.flush({
      statusCode: 200,
      timestamp: new Date().toISOString(),
      path: '/api/v1/auth/login',
      data: {
        usuario: {
          id: '6745a1b2c3d4e5f6a7b8c9d0',
          nome: 'Leitor(a) do Universo',
          email: 'leitor@universoliterario.com',
          perfil: 'leitor',
        },
        token: criarJwtValido(),
      },
    });

    // Requisições de sincronização pós-login (favoritos e pedidos)
    httpMock.match(`${environment.apiUrl}/favoritos`).forEach((r) => r.flush({ data: { itens: [] } }));
    httpMock.match(`${environment.apiUrl}/pedidos`).forEach((r) => r.flush({ data: [] }));

    const auth = TestBed.inject(AuthService);
    const router = TestBed.inject(Router);

    expect(auth.estaLogado()).toBe(true);
    expect(router.url).toBe('/');
  });
});
