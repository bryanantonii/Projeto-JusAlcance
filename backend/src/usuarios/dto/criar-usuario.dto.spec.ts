import { describe, it, expect } from '@jest/globals';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';

import { CriarUsuarioDto } from './criar-usuario.dto.js';

describe('CriarUsuarioDto', () => {
  const dadosValidos = {
    nome: 'Cliente Teste',
    email: 'cliente@example.com',
    senha: 'SenhaFicticia123',
  };

  async function validar(dados: object) {
    const dto = plainToInstance(CriarUsuarioDto, dados);

    return validate(dto, {
      whitelist: true,
      forbidNonWhitelisted: true,
    });
  }

  it('deve aceitar dados validos', async () => {
    const erros = await validar(dadosValidos);

    expect(erros).toHaveLength(0);
  });

  it('deve rejeitar um nome vazio', async () => {
    const erros = await validar({
      ...dadosValidos,
      nome: '',
    });

    expect(
      erros.some((erro) => erro.property === 'nome'),
    ).toBe(true);
  });

  it('deve rejeitar um nome muito curto', async () => {
    const erros = await validar({
      ...dadosValidos,
      nome: 'AB',
    });

    expect(
      erros.some((erro) => erro.property === 'nome'),
    ).toBe(true);
  });

  it('deve rejeitar um email invalido', async () => {
    const erros = await validar({
      ...dadosValidos,
      email: 'emailinvalido',
    });

    expect(
      erros.some((erro) => erro.property === 'email'),
    ).toBe(true);
  });

  it('deve rejeitar uma senha muito curta', async () => {
    const erros = await validar({
      ...dadosValidos,
      senha: '123',
    });

    expect(
      erros.some((erro) => erro.property === 'senha'),
    ).toBe(true);
  });

  it('deve rejeitar campos obrigatorios ausentes', async () => {
    const erros = await validar({});

    expect(erros).toHaveLength(3);
  });

  it('deve rejeitar uma tentativa de definir o perfil', async () => {
    const erros = await validar({
      ...dadosValidos,
      perfil: 'admin',
    });

    expect(
      erros.some((erro) => erro.property === 'perfil'),
    ).toBe(true);
  });

  it('deve rejeitar uma tentativa de definir o status', async () => {
    const erros = await validar({
      ...dadosValidos,
      ativo: false,
    });

    expect(
      erros.some((erro) => erro.property === 'ativo'),
    ).toBe(true);
  });

  it('deve rejeitar o envio direto do hash da senha', async () => {
    const erros = await validar({
      ...dadosValidos,
      senhaHash: 'hash-ficticio',
    });

    expect(
      erros.some((erro) => erro.property === 'senhaHash'),
    ).toBe(true);
  });

  it('deve rejeitar uma senha acima do limite', async () => {
    const erros = await validar({
      ...dadosValidos,
      senha: 'a'.repeat(73),
    });

    expect(
      erros.some((erro) => erro.property === 'senha'),
    ).toBe(true);
  });
});