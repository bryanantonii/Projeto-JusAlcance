
import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

import { UsuariosService } from '../../usuarios/usuarios.service.js';

@Injectable()
export class JwtStrategy extends PassportStrategy(
  Strategy,
  'jwt',
) {
  constructor(
    configService: ConfigService,
    private readonly usuariosService: UsuariosService,
  ) {
    super({
      jwtFromRequest:
        ExtractJwt.fromAuthHeaderAsBearerToken(),

      ignoreExpiration: false,

      secretOrKey:
        configService.getOrThrow<string>('JWT_SECRET'),

      algorithms: ['HS256'],
    });
  }

  async validate(payload: { sub: string }) {
    if (typeof payload.sub !== 'string') {
      throw new UnauthorizedException(
        'Token inválido.',
      );
    }

    const usuario =
      await this.usuariosService.buscarPorId(payload.sub);

    if (!usuario || !usuario.ativo) {
      throw new UnauthorizedException(
        'Usuário não autorizado.',
      );
    }

    return {
      id: usuario._id.toString(),
      nome: usuario.nome,
      email: usuario.email,
      perfil: usuario.perfil,
    };
  }
}
