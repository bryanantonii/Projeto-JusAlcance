import {
  Body,
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';

import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiConflictResponse,
} from '@nestjs/swagger';

import { AdvogadosService } from './advogados.service.js';

import { CriarAdvogadoDto } from './dto/criar-advogado.dto.js';
import { AtualizarAdvogadoDto } from './dto/atualizar-advogado.dto.js';
import { FiltrarAdvogadosDto } from './dto/filtrar-advogados.dto.js';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';

import { Roles } from '../auth/decorators/roles.decorator.js';
import { UsuarioAtual } from '../auth/decorators/usuario-atual.decorator.js';

import { PerfilUsuario } from '../schemas/usuario.schema.js';

@ApiTags('Advogados')
@Controller('advogados')
export class AdvogadosController {
  constructor(
    private readonly advogadosService: AdvogadosService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(PerfilUsuario.CLIENTE)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Solicitar cadastro profissional',
  })
  @ApiCreatedResponse({
    description: 'Perfil profissional cadastrado.',
  })
  @ApiBadRequestResponse({
    description: 'Dados invalidos.',
  })
  @ApiUnauthorizedResponse()
  @ApiForbiddenResponse()
  @ApiConflictResponse({
    description: 'Usuario ou OAB ja cadastrada.',
  })
  criar(
    @UsuarioAtual() usuario: { id: string },
    @Body() dto: CriarAdvogadoDto,
  ) {
    return this.advogadosService.criar(
      usuario.id,
      dto,
    );
  }

  @Get()
  @ApiOperation({
    summary: 'Listar advogados verificados',
  })
  @ApiOkResponse({
    description: 'Lista de advogados.',
  })
  listar(@Query() filtros: FiltrarAdvogadosDto) {
    return this.advogadosService.listar(filtros);
  }

  @Get('pendentes')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(PerfilUsuario.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Listar cadastros aguardando verificacao',
  })
  @ApiOkResponse()
  @ApiUnauthorizedResponse()
  @ApiForbiddenResponse()
  listarPendentes() {
    return this.advogadosService.listarPendentes();
  }

  @Get('me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(
    PerfilUsuario.CLIENTE,
    PerfilUsuario.ADVOGADO,
  )
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Consultar meu perfil profissional',
  })
  @ApiOkResponse()
  @ApiUnauthorizedResponse()
  @ApiForbiddenResponse()
  @ApiNotFoundResponse()
  buscarMeuPerfil(
    @UsuarioAtual() usuario: { id: string },
  ) {
    return this.advogadosService.buscarMeuPerfil(
      usuario.id,
    );
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Consultar advogado verificado',
  })
  @ApiOkResponse()
  @ApiBadRequestResponse()
  @ApiNotFoundResponse()
  buscarPorId(@Param('id') id: string) {
    return this.advogadosService.buscarPorId(id);
  }

  @Patch('me')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(
    PerfilUsuario.CLIENTE,
    PerfilUsuario.ADVOGADO,
  )
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Atualizar meu perfil profissional',
  })
  @ApiOkResponse()
  @ApiBadRequestResponse()
  @ApiUnauthorizedResponse()
  @ApiForbiddenResponse()
  @ApiNotFoundResponse()
  atualizarMeuPerfil(
    @UsuarioAtual() usuario: { id: string },
    @Body() dto: AtualizarAdvogadoDto,
  ) {
    return this.advogadosService.atualizarMeuPerfil(
      usuario.id,
      dto,
    );
  }

  @Patch(':id/verificar')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(PerfilUsuario.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Verificar cadastro profissional',
  })
  @ApiOkResponse({
    description: 'Advogado verificado com sucesso.',
  })
  @ApiBadRequestResponse()
  @ApiUnauthorizedResponse()
  @ApiForbiddenResponse()
  @ApiNotFoundResponse()
  @ApiConflictResponse()
  verificar(@Param('id') id: string) {
    return this.advogadosService.verificar(id);
  }
}