
import {
  describe,
  it,
  expect,
  beforeEach,
  jest,
} from '@jest/globals';

import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';

import {
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

import { Types } from 'mongoose';
import * as bcrypt from 'bcrypt';

import { UsuariosService } from './usuarios.service.js';

import {
  Usuario,
  PerfilUsuario,
} from '../schemas/usuario.schema.js';

import type { CriarUsuarioDto } from './dto/criar-usuario.dto.js';

describe('UsuariosService', () => {
  let service: UsuariosService;

  const dadosValidos: CriarUsuarioDto = {
    nome: 'Cliente Teste',
    email: 'cliente@example.com',
    senha: 'SenhaFicticia123',
  };

  const usuarioId = new Types.ObjectId();

  const execMock = jest.fn<
    () => Promise<object | null>
  >();

  const usuarioModelMock = {
    findOne: jest.fn(() => ({
      exec: execMock,
    })),

    create: jest.fn<
      (dados: Record<string, unknown>) => Promise<object>
    >(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    usuarioModelMock.findOne.mockImplementation(() => ({
      exec: execMock,
    }));

    execMock.mockResolvedValue(null);

    usuarioModelMock.create.mockImplementation(
      async (dados) => ({
        _id: usuarioId,
        ...dados,
      }),
    );

    const module: TestingModule =
      await Test.createTestingModule({
        providers: [
          UsuariosService,
          {
            provide: getModelToken(Usuario.name),
            useValue: usuarioModelMock,
          },
        ],
      }).compile();

    service = module.get<UsuariosService>(
      UsuariosService,
    );
  });

  it('deve instanciar o service', () => {
    expect(service).toBeDefined();
  });

  it('deve cadastrar um usuario valido', async () => {
    const resultado = await service.criar(dadosValidos);

    expect(resultado).toEqual({
      id: usuarioId.toString(),
      nome: dadosValidos.nome,
      email: dadosValidos.email,
      perfil: PerfilUsuario.CLIENTE,
      ativo: true,
    });

    expect(usuarioModelMock.create)
      .toHaveBeenCalledTimes(1);
  });

  it('deve normalizar o nome e o email', async () => {
    await service.criar({
      ...dadosValidos,
      nome: '  Cliente Teste  ',
      email: 'CLIENTE@EXAMPLE.COM',
    });

    expect(usuarioModelMock.findOne)
      .toHaveBeenCalledWith({
        email: 'cliente@example.com',
      });

    expect(usuarioModelMock.create)
      .toHaveBeenCalledWith(
        expect.objectContaining({
          nome: 'Cliente Teste',
          email: 'cliente@example.com',
        }),
      );
  });

  it('deve proteger a senha utilizando bcrypt', async () => {
    await service.criar(dadosValidos);

    const dadosSalvos =
      usuarioModelMock.create.mock.calls[0]![0];

    const senhaHash = dadosSalvos.senhaHash;

    expect(typeof senhaHash).toBe('string');
    expect(senhaHash).not.toBe(dadosValidos.senha);

    const senhaCorreta = await bcrypt.compare(
      dadosValidos.senha,
      senhaHash as string,
    );

    expect(senhaCorreta).toBe(true);
  });

  it('deve definir cliente como perfil padrao', async () => {
    const resultado = await service.criar(dadosValidos);

    expect(resultado.perfil)
      .toBe(PerfilUsuario.CLIENTE);

    expect(usuarioModelMock.create)
      .toHaveBeenCalledWith(
        expect.objectContaining({
          perfil: PerfilUsuario.CLIENTE,
        }),
      );
  });

  it('deve criar o usuario como ativo', async () => {
    const resultado = await service.criar(dadosValidos);

    expect(resultado.ativo).toBe(true);

    expect(usuarioModelMock.create)
      .toHaveBeenCalledWith(
        expect.objectContaining({
          ativo: true,
        }),
      );
  });

  it('nao deve retornar a senha ou o hash', async () => {
    const resultado = await service.criar(dadosValidos);

    expect(resultado).not.toHaveProperty('senha');
    expect(resultado).not.toHaveProperty('senhaHash');

    const dadosSalvos =
      usuarioModelMock.create.mock.calls[0]![0];

    expect(dadosSalvos).not.toHaveProperty('senha');
  });

  it('deve rejeitar um email duplicado', async () => {
    execMock.mockResolvedValue({
      _id: usuarioId,
      email: dadosValidos.email,
    });

    await expect(
      service.criar(dadosValidos),
    ).rejects.toBeInstanceOf(ConflictException);

    expect(usuarioModelMock.create)
      .not.toHaveBeenCalled();
  });

  it('deve tratar o erro 11000 do MongoDB', async () => {
    usuarioModelMock.create.mockRejectedValueOnce({
      code: 11000,
    });

    await expect(
      service.criar(dadosValidos),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('deve rejeitar um nome invalido apos normalizacao', async () => {
    await expect(
      service.criar({
        ...dadosValidos,
        nome: '   ',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(usuarioModelMock.create)
      .not.toHaveBeenCalled();
  });

  it('deve rejeitar uma senha acima de 72 bytes', async () => {
    await expect(
      service.criar({
        ...dadosValidos,
        senha: 'á'.repeat(40),
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(usuarioModelMock.create)
      .not.toHaveBeenCalled();
  });

  it('deve propagar erros inesperados do banco', async () => {
    const erro = new Error('Falha simulada no banco');

    usuarioModelMock.create.mockRejectedValueOnce(erro);

    await expect(
      service.criar(dadosValidos),
    ).rejects.toBe(erro);
  });
});
