
import {
  describe,
  it,
  expect,
  beforeEach,
  beforeAll,
  jest,
} from '@jest/globals';

import { Test } from '@nestjs/testing';
import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

import * as bcrypt from 'bcrypt';

import { AuthService } from './auth.service.js';
import { UsuariosService } from '../usuarios/usuarios.service.js';
import { PerfilUsuario } from '../schemas/usuario.schema.js';

describe('AuthService', () => {
  let service: AuthService;
  let senhaHash: string;

  const dadosLogin = {
    email: 'cliente@example.com',
    senha: 'SenhaFicticia123',
  };

  const usuarioMock = {
    _id: '507f1f77bcf86cd799439011',
    nome: 'Cliente Teste',
    email: 'cliente@example.com',
    senhaHash: '',
    perfil: PerfilUsuario.CLIENTE,
    ativo: true,
  };

  const usuariosServiceMock = {
    buscarPorEmailParaAutenticacao:
      jest.fn<(email: string) => Promise<typeof usuarioMock | null>>(),
  };

  const jwtServiceMock = {
    signAsync:
      jest.fn<(payload: object) => Promise<string>>(),
  };

  beforeAll(async () => {
    senhaHash = await bcrypt.hash(
      dadosLogin.senha,
      4,
    );
  });

  beforeEach(async () => {
    jest.resetAllMocks();

    usuariosServiceMock
      .buscarPorEmailParaAutenticacao
      .mockResolvedValue({
        ...usuarioMock,
        senhaHash,
      });

    jwtServiceMock.signAsync
      .mockResolvedValue('token-jwt-ficticio');

    const modulo = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsuariosService,
          useValue: usuariosServiceMock,
        },
        {
          provide: JwtService,
          useValue: jwtServiceMock,
        },
      ],
    }).compile();

    service = modulo.get<AuthService>(AuthService);
  });

  it('deve criar o AuthService', () => {
    expect(service).toBeDefined();
  });

  it('deve realizar login com credenciais validas', async () => {
    const resultado = await service.login(dadosLogin);

    expect(resultado.accessToken)
      .toBe('token-jwt-ficticio');

    expect(resultado.usuario.email)
      .toBe(dadosLogin.email);
  });

  it('deve consultar o usuario pelo email', async () => {
    await service.login(dadosLogin);

    expect(
      usuariosServiceMock.buscarPorEmailParaAutenticacao,
    ).toHaveBeenCalledWith(dadosLogin.email);
  });

  it('deve rejeitar usuario inexistente', async () => {
    usuariosServiceMock
      .buscarPorEmailParaAutenticacao
      .mockResolvedValue(null);

    await expect(
      service.login(dadosLogin),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('deve rejeitar senha incorreta', async () => {
    await expect(
      service.login({
        ...dadosLogin,
        senha: 'SenhaErrada123',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('deve rejeitar usuario inativo', async () => {
    usuariosServiceMock
      .buscarPorEmailParaAutenticacao
      .mockResolvedValue({
        ...usuarioMock,
        senhaHash,
        ativo: false,
      });

    await expect(
      service.login(dadosLogin),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('deve gerar JWT com identificador e perfil', async () => {
    await service.login(dadosLogin);

    expect(jwtServiceMock.signAsync)
      .toHaveBeenCalledWith({
        sub: usuarioMock._id,
        perfil: PerfilUsuario.CLIENTE,
      });
  });

  it('nao deve retornar a senha ou senhaHash', async () => {
    const resultado = await service.login(dadosLogin);

    expect(resultado.usuario)
      .not.toHaveProperty('senha');

    expect(resultado.usuario)
      .not.toHaveProperty('senhaHash');
  });

  it('nao deve gerar token com senha incorreta', async () => {
    await expect(
      service.login({
        ...dadosLogin,
        senha: 'senha-incorreta',
      }),
    ).rejects.toThrow(UnauthorizedException);

    expect(jwtServiceMock.signAsync)
      .not.toHaveBeenCalled();
  });

  it('nao deve gerar token para usuario inativo', async () => {
    usuariosServiceMock
      .buscarPorEmailParaAutenticacao
      .mockResolvedValue({
        ...usuarioMock,
        senhaHash,
        ativo: false,
      });

    await expect(
      service.login(dadosLogin),
    ).rejects.toThrow(UnauthorizedException);

    expect(jwtServiceMock.signAsync)
      .not.toHaveBeenCalled();
  });

  it('deve rejeitar senha com mais de 72 bytes', async () => {
    await expect(
      service.login({
        ...dadosLogin,
        senha: 'á'.repeat(40),
      }),
    ).rejects.toThrow(UnauthorizedException);

    expect(
      usuariosServiceMock.buscarPorEmailParaAutenticacao,
    ).not.toHaveBeenCalled();
  });

  it('deve autenticar um administrador ficticio', async () => {
    usuariosServiceMock
      .buscarPorEmailParaAutenticacao
      .mockResolvedValue({
        ...usuarioMock,
        senhaHash,
        perfil: PerfilUsuario.ADMIN,
      });

    const resultado = await service.login(dadosLogin);

    expect(resultado.usuario.perfil)
      .toBe(PerfilUsuario.ADMIN);

    expect(jwtServiceMock.signAsync)
      .toHaveBeenCalledWith({
        sub: usuarioMock._id,
        perfil: PerfilUsuario.ADMIN,
      });
  });

  it('deve autenticar um advogado ficticio', async () => {
    usuariosServiceMock
      .buscarPorEmailParaAutenticacao
      .mockResolvedValue({
        ...usuarioMock,
        senhaHash,
        perfil: PerfilUsuario.ADVOGADO,
      });

    const resultado = await service.login(dadosLogin);

    expect(resultado.usuario.perfil)
      .toBe(PerfilUsuario.ADVOGADO);

    expect(jwtServiceMock.signAsync)
      .toHaveBeenCalledWith({
        sub: usuarioMock._id,
        perfil: PerfilUsuario.ADVOGADO,
      });
  });

  it('deve propagar erros inesperados do banco', async () => {
    usuariosServiceMock
      .buscarPorEmailParaAutenticacao
      .mockRejectedValue(
        new Error('Falha de conexao'),
      );

    await expect(
      service.login(dadosLogin),
    ).rejects.toThrow('Falha de conexao');

    expect(jwtServiceMock.signAsync)
      .not.toHaveBeenCalled();
  });
});
