
import {
  describe,
  it,
  expect,
  beforeEach,
  jest,
} from '@jest/globals';

import { Test, TestingModule } from '@nestjs/testing';

import {
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

import { UsuariosController } from './usuarios.controller.js';
import { UsuariosService } from './usuarios.service.js';

import { PerfilUsuario } from '../schemas/usuario.schema.js';

import type { CriarUsuarioDto } from './dto/criar-usuario.dto.js';

describe('UsuariosController', () => {
  let controller: UsuariosController;

  const dadosValidos: CriarUsuarioDto = {
    nome: 'Cliente Teste',
    email: 'cliente@example.com',
    senha: 'SenhaFicticia123',
  };

  const respostaEsperada = {
    id: '507f1f77bcf86cd799439011',
    nome: 'Cliente Teste',
    email: 'cliente@example.com',
    perfil: PerfilUsuario.CLIENTE,
    ativo: true,
  };

  const usuariosServiceMock = {
    criar: jest.fn<
      (dto: CriarUsuarioDto) =>
        Promise<typeof respostaEsperada>
    >(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    usuariosServiceMock.criar.mockResolvedValue(
      respostaEsperada,
    );

    const module: TestingModule =
      await Test.createTestingModule({
        controllers: [UsuariosController],
        providers: [
          {
            provide: UsuariosService,
            useValue: usuariosServiceMock,
          },
        ],
      }).compile();

    controller = module.get<UsuariosController>(
      UsuariosController,
    );
  });

  it('deve instanciar o controller', () => {
    expect(controller).toBeDefined();
  });

  it('deve encaminhar os dados ao service', async () => {
    await controller.criar(dadosValidos);

    expect(usuariosServiceMock.criar)
      .toHaveBeenCalledWith(dadosValidos);

    expect(usuariosServiceMock.criar)
      .toHaveBeenCalledTimes(1);
  });

  it('deve retornar a resposta do service', async () => {
    const resultado = await controller.criar(
      dadosValidos,
    );

    expect(resultado).toEqual(respostaEsperada);
  });

  it('nao deve retornar a senha ou o hash', async () => {
    const resultado = await controller.criar(
      dadosValidos,
    );

    expect(resultado).not.toHaveProperty('senha');
    expect(resultado).not.toHaveProperty('senhaHash');
  });

  it('deve propagar o erro de email duplicado', async () => {
    usuariosServiceMock.criar.mockRejectedValueOnce(
      new ConflictException(
        'Este e-mail ja esta cadastrado.',
      ),
    );

    await expect(
      controller.criar(dadosValidos),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('deve propagar erros de dados invalidos', async () => {
    usuariosServiceMock.criar.mockRejectedValueOnce(
      new BadRequestException(
        'Dados de cadastro invalidos.',
      ),
    );

    await expect(
      controller.criar(dadosValidos),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('deve propagar erros inesperados', async () => {
    const erro = new Error('Erro interno simulado');

    usuariosServiceMock.criar.mockRejectedValueOnce(
      erro,
    );

    await expect(
      controller.criar(dadosValidos),
    ).rejects.toBe(erro);
  });
});
