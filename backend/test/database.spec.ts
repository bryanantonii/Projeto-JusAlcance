
import 'reflect-metadata';

import { describe, it, expect } from '@jest/globals';
import { model, Types } from 'mongoose';

import {
  Usuario,
  UsuarioSchema,
  PerfilUsuario,
} from '../src/schemas/usuario.schema.js';

import {
  Advogado,
  AdvogadoSchema,
} from '../src/schemas/advogado.schema.js';

import {
  Processo,
  ProcessoSchema,
  StatusProcesso,
} from '../src/schemas/processo.schema.js';

import {
  Movimentacao,
  MovimentacaoSchema,
} from '../src/schemas/movimentacao.schema.js';

import {
  Explicacao,
  ExplicacaoSchema,
} from '../src/schemas/explicacao.schema.js';

// Criacao dos modelos para os testes

const UsuarioModel = model<Usuario>(
  'Usuario',
  UsuarioSchema,
);

const AdvogadoModel = model<Advogado>(
  'Advogado',
  AdvogadoSchema,
);

const ProcessoModel = model<Processo>(
  'Processo',
  ProcessoSchema,
);

const MovimentacaoModel = model<Movimentacao>(
  'Movimentacao',
  MovimentacaoSchema,
);

const ExplicacaoModel = model<Explicacao>(
  'Explicacao',
  ExplicacaoSchema,
);

// ==========================================
// TESTES DE USUARIOS
// ==========================================

describe('Schema de usuarios', () => {
  it('deve definir cliente como perfil padrao', () => {
    const usuario = new UsuarioModel();

    expect(usuario.perfil).toBe(PerfilUsuario.CLIENTE);
  });

  it('deve criar o usuario como ativo', () => {
    const usuario = new UsuarioModel();

    expect(usuario.ativo).toBe(true);
  });

  it('deve converter o email para minusculas', () => {
    const usuario = new UsuarioModel({
      email: 'TESTE@EXAMPLE.COM',
    });

    expect(usuario.email).toBe('teste@example.com');
  });

  it('deve exigir os campos obrigatorios', async () => {
    const usuario = new UsuarioModel();

    await expect(usuario.validate()).rejects.toMatchObject({
      errors: {
        nome: expect.anything(),
        email: expect.anything(),
        senhaHash: expect.anything(),
      },
    });
  });

  it('deve rejeitar um email invalido', async () => {
    const usuario = new UsuarioModel({
      nome: 'Usuario Teste',
      email: 'email-invalido',
      senhaHash: 'hash-ficticio',
    });

    await expect(usuario.validate()).rejects.toMatchObject({
      errors: {
        email: expect.anything(),
      },
    });
  });

  it('deve rejeitar um perfil invalido', async () => {
    const usuario = new UsuarioModel({
      nome: 'Usuario Teste',
      email: 'teste@example.com',
      senhaHash: 'hash-ficticio',
      perfil: 'gerente',
    });

    await expect(usuario.validate()).rejects.toMatchObject({
      errors: {
        perfil: expect.anything(),
      },
    });
  });

  it('deve aceitar um usuario valido', async () => {
    const usuario = new UsuarioModel({
      nome: 'Usuario Teste',
      email: 'teste@example.com',
      senhaHash: 'hash-ficticio',
    });

    await expect(usuario.validate()).resolves.toBeUndefined();
  });
});

// ==========================================
// TESTES DE ADVOGADOS
// ==========================================

describe('Schema de advogados', () => {
  it('deve iniciar como nao verificado', () => {
    const advogado = new AdvogadoModel();

    expect(advogado.verificado).toBe(false);
  });

  it('deve converter a UF para maiusculas', () => {
    const advogado = new AdvogadoModel({
      uf: 'rs',
    });

    expect(advogado.uf).toBe('RS');
  });

  it('deve exigir os campos obrigatorios', async () => {
    const advogado = new AdvogadoModel();

    await expect(advogado.validate()).rejects.toMatchObject({
      errors: {
        usuarioId: expect.anything(),
        oab: expect.anything(),
        uf: expect.anything(),
        especialidades: expect.anything(),
      },
    });
  });

  it('deve rejeitar uma UF com formato invalido', async () => {
    const advogado = new AdvogadoModel({
      usuarioId: new Types.ObjectId(),
      oab: '123456',
      uf: 'RIO',
      especialidades: ['Direito Civil'],
    });

    await expect(advogado.validate()).rejects.toMatchObject({
      errors: {
        uf: expect.anything(),
      },
    });
  });

  it('deve exigir pelo menos uma especialidade', async () => {
    const advogado = new AdvogadoModel({
      usuarioId: new Types.ObjectId(),
      oab: '123456',
      uf: 'RS',
      especialidades: [],
    });

    await expect(advogado.validate()).rejects.toMatchObject({
      errors: {
        especialidades: expect.anything(),
      },
    });
  });

  it('deve aceitar um advogado valido', async () => {
    const advogado = new AdvogadoModel({
      usuarioId: new Types.ObjectId(),
      oab: '123456',
      uf: 'RS',
      especialidades: ['Direito Civil'],
    });

    await expect(advogado.validate()).resolves.toBeUndefined();
  });
});

// ==========================================
// TESTES DE PROCESSOS
// ==========================================

describe('Schema de processos', () => {
  it('deve iniciar com status em andamento', () => {
    const processo = new ProcessoModel();

    expect(processo.status).toBe(
      StatusProcesso.EM_ANDAMENTO,
    );
  });

  it('deve exigir os campos obrigatorios', async () => {
    const processo = new ProcessoModel();

    await expect(processo.validate()).rejects.toMatchObject({
      errors: {
        numeroProcesso: expect.anything(),
        titulo: expect.anything(),
        clienteId: expect.anything(),
        advogadoId: expect.anything(),
      },
    });
  });

  it('deve rejeitar um status invalido', async () => {
    const processo = new ProcessoModel({
      numeroProcesso: 'DEMO-001',
      titulo: 'Processo ficticio',
      clienteId: new Types.ObjectId(),
      advogadoId: new Types.ObjectId(),
      status: 'desconhecido',
    });

    await expect(processo.validate()).rejects.toMatchObject({
      errors: {
        status: expect.anything(),
      },
    });
  });

  it('deve rejeitar um identificador de cliente invalido', async () => {
    const processo = new ProcessoModel({
      numeroProcesso: 'DEMO-001',
      titulo: 'Processo ficticio',
      clienteId: 'id-invalido',
      advogadoId: new Types.ObjectId(),
    });

    await expect(processo.validate()).rejects.toMatchObject({
      errors: {
        clienteId: expect.anything(),
      },
    });
  });

  it('deve aceitar um processo valido', async () => {
    const processo = new ProcessoModel({
      numeroProcesso: 'DEMO-001',
      titulo: 'Processo ficticio',
      clienteId: new Types.ObjectId(),
      advogadoId: new Types.ObjectId(),
    });

    await expect(processo.validate()).resolves.toBeUndefined();
  });
});

// ==========================================
// TESTES DE MOVIMENTACOES
// ==========================================

describe('Schema de movimentacoes', () => {
  it('deve exigir os campos obrigatorios', async () => {
    const movimentacao = new MovimentacaoModel();

    await expect(
      movimentacao.validate(),
    ).rejects.toMatchObject({
      errors: {
        processoId: expect.anything(),
        titulo: expect.anything(),
        descricao: expect.anything(),
        dataMovimentacao: expect.anything(),
      },
    });
  });

  it('deve rejeitar uma data invalida', async () => {
    const movimentacao = new MovimentacaoModel({
      processoId: new Types.ObjectId(),
      titulo: 'Documento recebido',
      descricao: 'Movimentacao ficticia',
      dataMovimentacao: 'data-invalida',
    });

    await expect(
      movimentacao.validate(),
    ).rejects.toMatchObject({
      errors: {
        dataMovimentacao: expect.anything(),
      },
    });
  });

  it('deve aceitar uma movimentacao valida', async () => {
    const movimentacao = new MovimentacaoModel({
      processoId: new Types.ObjectId(),
      titulo: 'Documento recebido',
      descricao: 'Movimentacao ficticia',
      dataMovimentacao: new Date(),
    });

    await expect(
      movimentacao.validate(),
    ).resolves.toBeUndefined();
  });
});

// ==========================================
// TESTES DE EXPLICACOES
// ==========================================

describe('Schema de explicacoes', () => {
  it('deve iniciar como nao revisada', () => {
    const explicacao = new ExplicacaoModel();

    expect(explicacao.revisado).toBe(false);
  });

  it('deve exigir os campos obrigatorios', async () => {
    const explicacao = new ExplicacaoModel();

    await expect(explicacao.validate()).rejects.toMatchObject({
      errors: {
        movimentacaoId: expect.anything(),
        textoOriginal: expect.anything(),
        textoSimplificado: expect.anything(),
      },
    });
  });

  it('deve aceitar uma explicacao valida', async () => {
    const explicacao = new ExplicacaoModel({
      movimentacaoId: new Types.ObjectId(),
      textoOriginal: 'Conclusos para decisao',
      textoSimplificado: 'O processo aguarda uma decisao.',
    });

    await expect(explicacao.validate()).resolves.toBeUndefined();
  });
});
