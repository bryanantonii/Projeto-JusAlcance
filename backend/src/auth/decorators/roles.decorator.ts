
import { SetMetadata } from '@nestjs/common';

import { PerfilUsuario } from '../../schemas/usuario.schema.js';

export const ROLES_KEY = 'roles';

export const Roles = (...roles: PerfilUsuario[]) =>
  SetMetadata(ROLES_KEY, roles);
