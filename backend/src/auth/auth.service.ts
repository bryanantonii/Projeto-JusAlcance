
import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

import { UsuariosService } from '../usuarios/usuarios.service.js';
import { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly jwtService: JwtService,
  ) {}

  async login(dto: LoginDto) {
    if (Buffer.byteLength(dto.senha, 'utf8') > 72) {
      throw new UnauthorizedException(
        'E-mail ou senha inválidos.',
      );
    }

    const usuario =
      await this.usuariosService
        .buscarPorEmailParaAutenticacao(dto.email);

    if (!usuario || !usuario.ativo) {
      throw new UnauthorizedException(
        'E-mail ou senha inválidos.',
      );
    }

    const senhaValida = await bcrypt.compare(
      dto.senha,
      usuario.senhaHash,
    );

    if (!senhaValida) {
      throw new UnauthorizedException(
        'E-mail ou senha inválidos.',
      );
    }

    const payload = {
      sub: usuario._id.toString(),
      perfil: usuario.perfil,
    };

    const accessToken =
      await this.jwtService.signAsync(payload);

    return {
      accessToken,

      usuario: {
        id: usuario._id.toString(),
        nome: usuario.nome,
        email: usuario.email,
        perfil: usuario.perfil,
      },
    };
  }
}
