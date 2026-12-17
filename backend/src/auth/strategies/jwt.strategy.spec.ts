
import {
  describe,
  it,
  expect,
  beforeEach,
  jest,
} from '@jest/globals';

import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';

import { JwtStrategy } from './jwt.strategy.js';

import { UsuariosService } from '../../usuarios/usuarios.service.js';

import { PerfilUsuario } from '../../schemas/usuario.schema.js';

describe('JwtStrategy', () => {
  let strategy: JwtStrategy;

  const usuarioMock = {
    _id: '507f1f77bcf86cd799439011',
    nome: 'Cliente Teste',
    email: 'cliente@example.com',
    perfil: PerfilUsuario.CLIENTE,
    ativo: true,
  };

  const usuariosServiceMock = {
    buscarPorId: jest.fn<
      (id: string) => Promise<typeof usuarioMock | null>
    >(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    usuariosServiceMock.buscarPorId
      .mockResolvedValue(usuarioMock);

    const modulo = await Test.createTestingModule({
      providers: [
        JwtStrategy,
        {
          provide: UsuariosService,
          useValue: usuariosServiceMock,
        },
        {
          provide: ConfigService,
          useValue: new ConfigService({
            JWT_SECRET: 'chave-ficticia-exclusiva-para-testes',
          }),
        },
      ],
    }).compile();

    strategy = modulo.get<JwtStrategy>(JwtStrategy);
  });

  it('deve criar a JWT Strategy', () => {
    expect(strategy).toBeDefined();
  });

  it('deve validar um usuario ativo', async () => {
    const resultado = await strategy.validate({
      sub: usuarioMock._id,
    });

    expect(resultado).toEqual({
      id: usuarioMock._id,
      nome: usuarioMock.nome,
      email: usuarioMock.email,
      perfil: PerfilUsuario.CLIENTE,
    });
  });

  it('deve consultar o usuario pelo identificador', async () => {
    await strategy.validate({
      sub: usuarioMock._id,
    });

    expect(
      usuariosServiceMock.buscarPorId,
    ).toHaveBeenCalledWith(usuarioMock._id);
  });

  it('deve rejeitar usuario inexistente', async () => {
    usuariosServiceMock.buscarPorId
      .mockResolvedValue(null);

    await expect(
      strategy.validate({
        sub: usuarioMock._id,
      }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('deve rejeitar usuario inativo', async () => {
    usuariosServiceMock.buscarPorId
      .mockResolvedValue({
        ...usuarioMock,
        ativo: false,
      });

    await expect(
      strategy.validate({
        sub: usuarioMock._id,
      }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('deve rejeitar payload sem identificador valido', async () => {
    await expect(
      strategy.validate({
        sub: undefined,
      } as unknown as { sub: string }),
    ).rejects.toThrow(UnauthorizedException);

    expect(
      usuariosServiceMock.buscarPorId,
    ).not.toHaveBeenCalled();
  });

  it('deve retornar o perfil atual de administrador', async () => {
    usuariosServiceMock.buscarPorId
      .mockResolvedValue({
        ...usuarioMock,
        perfil: PerfilUsuario.ADMIN,
      });

    const resultado = await strategy.validate({
      sub: usuarioMock._id,
    });

    expect(resultado.perfil)
      .toBe(PerfilUsuario.ADMIN);
  });

  it('deve retornar o perfil atual de advogado', async () => {
    usuariosServiceMock.buscarPorId
      .mockResolvedValue({
        ...usuarioMock,
        perfil: PerfilUsuario.ADVOGADO,
      });

    const resultado = await strategy.validate({
      sub: usuarioMock._id,
    });

    expect(resultado.perfil)
      .toBe(PerfilUsuario.ADVOGADO);
  });

  it('nao deve retornar informacoes sensiveis', async () => {
    const resultado = await strategy.validate({
      sub: usuarioMock._id,
    });

    expect(resultado).not.toHaveProperty('senha');
    expect(resultado).not.toHaveProperty('senhaHash');
  });

  it('deve propagar erros inesperados do banco', async () => {
    usuariosServiceMock.buscarPorId
      .mockRejectedValue(
        new Error('Falha de conexao'),
      );

    await expect(
      strategy.validate({
        sub: usuarioMock._id,
      }),
    ).rejects.toThrow('Falha de conexao');
  });
});
