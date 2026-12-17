
import {
  describe,
  it,
  expect,
  beforeEach,
  jest,
} from '@jest/globals';

import { Test } from '@nestjs/testing';

import {
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';

import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';

import { PerfilUsuario } from '../schemas/usuario.schema.js';

import type { LoginDto } from './dto/login.dto.js';

describe('AuthController', () => {
  let controller: AuthController;

  const dadosLogin = {
    email: 'cliente@example.com',
    senha: 'SenhaFicticia123',
  };

  const usuarioMock = {
    id: '507f1f77bcf86cd799439011',
    nome: 'Cliente Teste',
    email: 'cliente@example.com',
    perfil: PerfilUsuario.CLIENTE,
  };

  const respostaLogin = {
    accessToken: 'token-jwt-ficticio',
    usuario: usuarioMock,
  };

  const authServiceMock = {
    login: jest.fn<
      (dto: LoginDto) => Promise<typeof respostaLogin>
    >(),
  };

  beforeEach(async () => {
    jest.resetAllMocks();

    authServiceMock.login
      .mockResolvedValue(respostaLogin);

    const modulo = await Test.createTestingModule({
      controllers: [AuthController],

      providers: [
        {
          provide: AuthService,
          useValue: authServiceMock,
        },
      ],
    }).compile();

    controller =
      modulo.get<AuthController>(AuthController);
  });

  it('deve criar o AuthController', () => {
    expect(controller).toBeDefined();
  });

  it('deve realizar login com sucesso', async () => {
    const resultado =
      await controller.login(dadosLogin);

    expect(resultado).toEqual(respostaLogin);
  });

  it('deve encaminhar os dados ao AuthService', async () => {
    await controller.login(dadosLogin);

    expect(authServiceMock.login)
      .toHaveBeenCalledWith(dadosLogin);

    expect(authServiceMock.login)
      .toHaveBeenCalledTimes(1);
  });

  it('deve retornar o token de acesso', async () => {
    const resultado =
      await controller.login(dadosLogin);

    expect(resultado.accessToken)
      .toBe('token-jwt-ficticio');
  });

  it('deve retornar os dados do usuario', async () => {
    const resultado =
      await controller.login(dadosLogin);

    expect(resultado.usuario)
      .toEqual(usuarioMock);
  });

  it('nao deve retornar senha ou senhaHash', async () => {
    const resultado =
      await controller.login(dadosLogin);

    expect(resultado.usuario)
      .not.toHaveProperty('senha');

    expect(resultado.usuario)
      .not.toHaveProperty('senhaHash');
  });

  it('deve propagar erro de credenciais invalidas', async () => {
    authServiceMock.login.mockRejectedValue(
      new UnauthorizedException(
        'E-mail ou senha inválidos.',
      ),
    );

    await expect(
      controller.login(dadosLogin),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('deve propagar erro de requisicao invalida', async () => {
    authServiceMock.login.mockRejectedValue(
      new BadRequestException('Dados inválidos.'),
    );

    await expect(
      controller.login(dadosLogin),
    ).rejects.toThrow(BadRequestException);
  });

  it('deve propagar erros inesperados', async () => {
    authServiceMock.login.mockRejectedValue(
      new Error('Erro inesperado'),
    );

    await expect(
      controller.login(dadosLogin),
    ).rejects.toThrow('Erro inesperado');
  });

  it('deve retornar o usuario autenticado na rota me', () => {
    const resultado = controller.me(usuarioMock);

    expect(resultado).toEqual(usuarioMock);
  });

  it('deve retornar os dados de um administrador ficticio', () => {
    const administrador = {
      ...usuarioMock,
      nome: 'Administrador Teste',
      perfil: PerfilUsuario.ADMIN,
    };

    const resultado =
      controller.me(administrador);

    expect(resultado.perfil)
      .toBe(PerfilUsuario.ADMIN);
  });
});
