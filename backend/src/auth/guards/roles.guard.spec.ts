
import {
  describe,
  it,
  expect,
  beforeEach,
  jest,
} from '@jest/globals';

import {
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';

import type { ExecutionContext } from '@nestjs/common';

import { Reflector } from '@nestjs/core';

import { RolesGuard } from './roles.guard.js';

import { PerfilUsuario } from '../../schemas/usuario.schema.js';

describe('RolesGuard', () => {
  let guard: RolesGuard;
  let reflector: Reflector;

  beforeEach(() => {
    reflector = new Reflector();
    guard = new RolesGuard(reflector);
  });

  function criarContexto(perfil?: PerfilUsuario) {
    return {
      getHandler: jest.fn(),
      getClass: jest.fn(),

      switchToHttp: () => ({
        getRequest: () => ({
          user: perfil ? { perfil } : undefined,
        }),
      }),
    } as unknown as ExecutionContext;
  }

  it('deve criar o guard', () => {
    expect(guard).toBeDefined();
  });

  it('deve permitir acesso quando nao existem roles obrigatorias', () => {
    jest
      .spyOn(reflector, 'getAllAndOverride')
      .mockReturnValue(undefined);

    expect(
      guard.canActivate(criarContexto()),
    ).toBe(true);
  });

  it('deve permitir acesso ao administrador', () => {
    jest
      .spyOn(reflector, 'getAllAndOverride')
      .mockReturnValue([PerfilUsuario.ADMIN]);

    expect(
      guard.canActivate(
        criarContexto(PerfilUsuario.ADMIN),
      ),
    ).toBe(true);
  });

  it('deve impedir acesso administrativo ao cliente', () => {
    jest
      .spyOn(reflector, 'getAllAndOverride')
      .mockReturnValue([PerfilUsuario.ADMIN]);

    expect(() =>
      guard.canActivate(
        criarContexto(PerfilUsuario.CLIENTE),
      ),
    ).toThrow(ForbiddenException);
  });

  it('deve impedir acesso administrativo ao advogado', () => {
    jest
      .spyOn(reflector, 'getAllAndOverride')
      .mockReturnValue([PerfilUsuario.ADMIN]);

    expect(() =>
      guard.canActivate(
        criarContexto(PerfilUsuario.ADVOGADO),
      ),
    ).toThrow(ForbiddenException);
  });

  it('deve impedir acesso de usuario nao autenticado', () => {
    jest
      .spyOn(reflector, 'getAllAndOverride')
      .mockReturnValue([PerfilUsuario.ADMIN]);

    expect(() =>
      guard.canActivate(criarContexto()),
    ).toThrow(UnauthorizedException);
  });

  it('deve permitir acesso ao advogado em rota autorizada', () => {
    jest
      .spyOn(reflector, 'getAllAndOverride')
      .mockReturnValue([
        PerfilUsuario.ADVOGADO,
        PerfilUsuario.ADMIN,
      ]);

    expect(
      guard.canActivate(
        criarContexto(PerfilUsuario.ADVOGADO),
      ),
    ).toBe(true);
  });

  it('deve permitir acesso ao cliente em rota autorizada', () => {
    jest
      .spyOn(reflector, 'getAllAndOverride')
      .mockReturnValue([PerfilUsuario.CLIENTE]);

    expect(
      guard.canActivate(
        criarContexto(PerfilUsuario.CLIENTE),
      ),
    ).toBe(true);
  });
});
