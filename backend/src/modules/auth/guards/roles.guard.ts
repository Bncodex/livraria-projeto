import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { PerfilUsuario } from '../schemas/usuario.schema';
import { JwtPayload } from '../strategies/jwt.strategy';

interface RequestWithUser {
  user?: JwtPayload;
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const perfisPermitidos = this.reflector.getAllAndOverride<PerfilUsuario[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!perfisPermitidos || perfisPermitidos.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<RequestWithUser>();
    const perfilUsuario = request.user?.perfil as PerfilUsuario | undefined;

    if (!perfilUsuario || !perfisPermitidos.includes(perfilUsuario)) {
      throw new ForbiddenException('Acesso restrito a administradores.');
    }

    return true;
  }
}
