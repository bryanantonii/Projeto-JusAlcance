
import {
  describe,
  it,
  expect,
} from '@jest/globals';

import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

import { LoginDto } from './login.dto.js';

describe('LoginDto', () => {
  const dadosValidos = {
    email: 'cliente@example.com',
    senha: 'SenhaFicticia123',
  };

  async function validar(dados: object) {
    const dto = plainToInstance(LoginDto, dados);

    return validate(dto, {
      whitelist: true,
      forbidNonWhitelisted: true,
    });
  }

  it('deve aceitar credenciais validas', async () => {
    const erros = await validar(dadosValidos);
    expect(erros).toHaveLength(0);
  });

  it('deve rejeitar email invalido', async () => {
    const erros = await validar({
      ...dadosValidos,
      email: 'email-invalido',
    });

    expect(erros.some(
      erro => erro.property === 'email',
    )).toBe(true);
  });

  it('deve rejeitar email vazio', async () => {
    const erros = await validar({
      ...dadosValidos,
      email: '',
    });

    expect(erros.some(
      erro => erro.property === 'email',
    )).toBe(true);
  });

  it('deve exigir o email', async () => {
    const erros = await validar({
      senha: dadosValidos.senha,
    });

    expect(erros.some(
      erro => erro.property === 'email',
    )).toBe(true);
  });

  it('deve exigir a senha', async () => {
    const erros = await validar({
      email: dadosValidos.email,
    });

    expect(erros.some(
      erro => erro.property === 'senha',
    )).toBe(true);
  });

  it('deve rejeitar senha vazia', async () => {
    const erros = await validar({
      ...dadosValidos,
      senha: '',
    });

    expect(erros.some(
      erro => erro.property === 'senha',
    )).toBe(true);
  });

  it('deve rejeitar senha numerica', async () => {
    const erros = await validar({
      ...dadosValidos,
      senha: 12345678,
    });

    expect(erros.some(
      erro => erro.property === 'senha',
    )).toBe(true);
  });

  it('deve rejeitar senha com mais de 72 caracteres', async () => {
    const erros = await validar({
      ...dadosValidos,
      senha: 'a'.repeat(73),
    });

    expect(erros.some(
      erro => erro.property === 'senha',
    )).toBe(true);
  });

  it('deve rejeitar o envio de perfil administrativo', async () => {
    const erros = await validar({
      ...dadosValidos,
      perfil: 'admin',
    });

    expect(erros.some(
      erro => erro.property === 'perfil',
    )).toBe(true);
  });

  it('deve rejeitar propriedades desconhecidas', async () => {
    const erros = await validar({
      ...dadosValidos,
      ativo: true,
    });

    expect(erros.some(
      erro => erro.property === 'ativo',
    )).toBe(true);
  });

  it('deve aceitar email em letras maiusculas', async () => {
    const erros = await validar({
      ...dadosValidos,
      email: 'CLIENTE@EXAMPLE.COM',
    });

    expect(erros).toHaveLength(0);
  });
});
