
import {
  Injectable,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';

import type {
  CanActivate,
  ExecutionContext,
} from '@nestjs/common';

import { Reflector } from '@nestjs/core';

import { ROLES_KEY } from '../decorators/roles.decorator.js';

import type { PerfilUsuario } from '../../schemas/usuario.schema.js';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const rolesPermitidos =
      this.reflector.getAllAndOverride<PerfilUsuario[]>(
        ROLES_KEY,
        [
          context.getHandler(),
          context.getClass(),
        ],
      );

    if (!rolesPermitidos?.length) {
      return true;
    }

    const request = context
      .switchToHttp()
      .getRequest();

    const usuario = request.user;

    if (!usuario) {
      throw new UnauthorizedException(
        'Usuário não autenticado.',
      );
    }

    if (!rolesPermitidos.includes(usuario.perfil)) {
      throw new ForbiddenException(
        'Você não possui permissão para acessar este recurso.',
      );
    }

    return true;
  }
}
