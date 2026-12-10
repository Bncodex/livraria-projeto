import { SetMetadata } from '@nestjs/common';
import { PerfilUsuario } from '../schemas/usuario.schema';

export const ROLES_KEY = 'roles';

/**
 * Restringe o acesso de uma rota aos perfis de usuário informados.
 */
export const Roles = (...perfis: PerfilUsuario[]) => SetMetadata(ROLES_KEY, perfis);
