
import {
  Body,
  Controller,
  Get,
  Post,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';

import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';

import { UsuarioAtual } from './decorators/usuario-atual.decorator.js';

import { PerfilUsuario } from '../schemas/usuario.schema.js';

@ApiTags('Autenticacao')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
  ) { }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Realizar login no sistema',
  })
  @ApiOkResponse({
    description: 'Login realizado com sucesso.',
  })
  @ApiBadRequestResponse({
    description: 'Dados de login inválidos.',
  })
  @ApiUnauthorizedResponse({
    description: 'E-mail ou senha inválidos.',
  })
  async login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Consultar usuário autenticado',
  })
  @ApiOkResponse({
    description: 'Dados do usuário autenticado.',
  })
  @ApiUnauthorizedResponse({
    description: 'Token ausente ou inválido.',
  })
  me(
    @UsuarioAtual()
    usuario: {
      id: string;
      nome: string;
      email: string;
      perfil: PerfilUsuario;
    },
  ) {
    return usuario;
  }


}
