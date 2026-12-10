import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PerfilUsuario } from '../schemas/usuario.schema';
import { RolesGuard } from './roles.guard';

describe('RolesGuard', () => {
  const criarContexto = (perfil?: PerfilUsuario): ExecutionContext =>
    ({
      getHandler: jest.fn(),
      getClass: jest.fn(),
      switchToHttp: () => ({
        getRequest: () => (perfil ? { user: { perfil } } : {}),
      }),
    }) as unknown as ExecutionContext;

  it('deve liberar acesso quando a rota não define @Roles', () => {
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValue(undefined),
    } as unknown as Reflector;
    const guard = new RolesGuard(reflector);

    expect(guard.canActivate(criarContexto(PerfilUsuario.LEITOR))).toBe(true);
  });

  it('deve liberar acesso quando o usuário possui o perfil exigido', () => {
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValue([PerfilUsuario.ADMIN]),
    } as unknown as Reflector;
    const guard = new RolesGuard(reflector);

    expect(guard.canActivate(criarContexto(PerfilUsuario.ADMIN))).toBe(true);
  });

  it('deve lançar ForbiddenException (403) para perfil sem permissão', () => {
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValue([PerfilUsuario.ADMIN]),
    } as unknown as Reflector;
    const guard = new RolesGuard(reflector);

    expect(() => guard.canActivate(criarContexto(PerfilUsuario.LEITOR))).toThrow(
      ForbiddenException,
    );
  });
});
