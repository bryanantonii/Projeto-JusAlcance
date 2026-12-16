import {
  Body,
  Controller,
  Post,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiCreatedResponse,
  ApiBadRequestResponse,
  ApiConflictResponse,
} from '@nestjs/swagger';

import { UsuariosService } from './usuarios.service.js';

import { CriarUsuarioDto } from './dto/criar-usuario.dto.js';

@ApiTags('Usuarios')
@Controller('usuarios')
export class UsuariosController {
  constructor(
    private readonly usuariosService: UsuariosService,
  ) {}

  @Post()
  @ApiOperation({
    summary: 'Cadastrar um novo usuário',
  })
  @ApiCreatedResponse({
    description: 'Usuário cadastrado com sucesso.',
  })
  @ApiBadRequestResponse({
    description: 'Dados de cadastro inválidos.',
  })
  @ApiConflictResponse({
    description: 'E-mail já cadastrado.',
  })
  async criar(@Body() dto: CriarUsuarioDto) {
    return this.usuariosService.criar(dto);
  }
}