import 'reflect-metadata';

import {
  describe,
  it,
  expect,
  beforeAll,
  afterAll,
} from '@jest/globals';

import { createConnection } from 'mongoose';
import type { Connection } from 'mongoose';
import { randomUUID } from 'node:crypto';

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

function criarUsuarioModel(conexao: Connection) {
  return conexao.model(Usuario.name, UsuarioSchema);
}

function criarAdvogadoModel(conexao: Connection) {
  return conexao.model(Advogado.name, AdvogadoSchema);
}

function criarProcessoModel(conexao: Connection) {
  return conexao.model(Processo.name, ProcessoSchema);
}

function criarMovimentacaoModel(conexao: Connection) {
  return conexao.model(Movimentacao.name, MovimentacaoSchema);
}

function criarExplicacaoModel(conexao: Connection) {
  return conexao.model(Explicacao.name, ExplicacaoSchema);
}

describe('Integracao com MongoDB', () => {
  const nomeBanco =
  `jusalcance_test_${randomUUID().replace(/-/g, '').slice(0, 16)}`;
  
  let conexao: Connection;

let UsuarioModel: ReturnType<typeof criarUsuarioModel>;
let AdvogadoModel: ReturnType<typeof criarAdvogadoModel>;
let ProcessoModel: ReturnType<typeof criarProcessoModel>;
let MovimentacaoModel: ReturnType<typeof criarMovimentacaoModel>;
let ExplicacaoModel: ReturnType<typeof criarExplicacaoModel>;

  // ==========================================
  // CONFIGURACAO DO AMBIENTE DE TESTES
  // ==========================================

  beforeAll(async () => {
    const uri = process.env.MONGODB_TEST_URI;

    if (!uri) {
      throw new Error(
        'MONGODB_TEST_URI nao foi configurada.',
      );
    }

    conexao = createConnection(uri, {
      dbName: nomeBanco,
      autoIndex: true,
      autoCreate: true,
      serverSelectionTimeoutMS: 10000,
    });

    await conexao.asPromise();

    if (conexao.name !== nomeBanco) {
      throw new Error('Banco de testes incorreto.');
    }

    UsuarioModel = conexao.model(
      Usuario.name,
      UsuarioSchema,
    );

    AdvogadoModel = conexao.model(
      Advogado.name,
      AdvogadoSchema,
    );

    ProcessoModel = conexao.model(
      Processo.name,
      ProcessoSchema,
    );

    MovimentacaoModel = conexao.model(
      Movimentacao.name,
      MovimentacaoSchema,
    );

    ExplicacaoModel = conexao.model(
      Explicacao.name,
      ExplicacaoSchema,
    );

    // Aguarda a criacao das colecoes e indices.

    await Promise.all([
      UsuarioModel.init(),
      AdvogadoModel.init(),
      ProcessoModel.init(),
      MovimentacaoModel.init(),
      ExplicacaoModel.init(),
    ]);
  }, 60000);

  // ==========================================
  // LIMPEZA DO AMBIENTE DE TESTES
  // ==========================================

  afterAll(async () => {
    if (!conexao) {
      return;
    }

    try {
      if (
        conexao.readyState === 1 &&
        conexao.name === nomeBanco &&
        nomeBanco.startsWith('jusalcance_test_')
      ) {
        await conexao.dropDatabase();
      }
    } finally {
      await conexao.close();
    }
  }, 60000);

  // ==========================================
  // TESTE 1 - CONEXAO
  // ==========================================

  it('deve conectar ao banco isolado de testes', () => {
    expect(conexao.readyState).toBe(1);

    expect(conexao.name).toBe(nomeBanco);

    expect(conexao.name).not.toBe('jusalcance');
  });

  // ==========================================
  // TESTE 2 - PERSISTENCIA DE USUARIO
  // ==========================================

  it('deve salvar e recuperar um usuario', async () => {
    const usuario = await UsuarioModel.create({
      nome: 'Cliente Teste',
      email: 'cliente@example.com',
      senhaHash: 'hash-ficticio',
    });

    const encontrado = await UsuarioModel
      .findById(usuario._id)
      .exec();

    expect(encontrado).not.toBeNull();

    expect(encontrado?.nome).toBe('Cliente Teste');

    expect(encontrado?.perfil).toBe(
      PerfilUsuario.CLIENTE,
    );

    expect(encontrado?.ativo).toBe(true);
  });

  // ==========================================
  // TESTE 3 - EMAIL DUPLICADO
  // ==========================================

  it('deve impedir emails duplicados', async () => {
    const dados = {
      nome: 'Usuario Duplicado',
      email: 'duplicado@example.com',
      senhaHash: 'hash-ficticio',
    };

    await UsuarioModel.create(dados);

    await expect(
      UsuarioModel.create(dados),
    ).rejects.toMatchObject({
      code: 11000,
    });
  });

  // ==========================================
  // TESTE 4 - CAMPOS OBRIGATORIOS
  // ==========================================

  it('deve impedir o cadastro incompleto', async () => {
    await expect(
      UsuarioModel.create({
        nome: 'Usuario Incompleto',
      }),
    ).rejects.toMatchObject({
      name: 'ValidationError',
    });
  });

  // ==========================================
  // TESTE 5 - PROTECAO DO HASH
  // ==========================================

  it('deve ocultar o hash nas consultas comuns', async () => {
    const usuario = await UsuarioModel.create({
      nome: 'Usuario Seguranca',
      email: 'seguranca@example.com',
      senhaHash: 'hash-ficticio',
    });

    const encontrado = await UsuarioModel
      .findById(usuario._id)
      .exec();

    expect(encontrado).not.toBeNull();

    expect(encontrado?.senhaHash).toBeUndefined();
  });

  // ==========================================
  // TESTE 6 - PERFIL PROFISSIONAL
  // ==========================================

  it('deve impedir dois perfis para o mesmo usuario', async () => {
    const usuario = await UsuarioModel.create({
      nome: 'Advogado Teste',
      email: 'profissional@example.com',
      senhaHash: 'hash-ficticio',
      perfil: PerfilUsuario.ADVOGADO,
    });

    await AdvogadoModel.create({
      usuarioId: usuario._id,
      oab: 'DEMO-001',
      uf: 'RS',
      especialidades: ['Direito Civil'],
    });

    await expect(
      AdvogadoModel.create({
        usuarioId: usuario._id,
        oab: 'DEMO-002',
        uf: 'RS',
        especialidades: ['Direito Civil'],
      }),
    ).rejects.toMatchObject({
      code: 11000,
    });
  });

  // ==========================================
  // TESTE 7 - INDICE COMPOSTO DA OAB
  // ==========================================

  it('deve impedir a duplicacao de OAB e UF', async () => {
    const usuario1 = await UsuarioModel.create({
      nome: 'Advogado Um',
      email: 'advogado1@example.com',
      senhaHash: 'hash-ficticio',
      perfil: PerfilUsuario.ADVOGADO,
    });

    const usuario2 = await UsuarioModel.create({
      nome: 'Advogado Dois',
      email: 'advogado2@example.com',
      senhaHash: 'hash-ficticio',
      perfil: PerfilUsuario.ADVOGADO,
    });

    await AdvogadoModel.create({
      usuarioId: usuario1._id,
      oab: 'DEMO-003',
      uf: 'RS',
      especialidades: ['Direito Civil'],
    });

    await expect(
      AdvogadoModel.create({
        usuarioId: usuario2._id,
        oab: 'DEMO-003',
        uf: 'RS',
        especialidades: ['Direito Civil'],
      }),
    ).rejects.toMatchObject({
      code: 11000,
    });
  });

  // ==========================================
  // TESTE 8 - RELACIONAMENTO COMPLETO
  // ==========================================

  it('deve persistir e relacionar as cinco colecoes', async () => {
    const cliente = await UsuarioModel.create({
      nome: 'Cliente Integracao',
      email: 'cliente.integracao@example.com',
      senhaHash: 'hash-ficticio',
    });

    const usuarioAdvogado = await UsuarioModel.create({
      nome: 'Advogado Integracao',
      email: 'advogado.integracao@example.com',
      senhaHash: 'hash-ficticio',
      perfil: PerfilUsuario.ADVOGADO,
    });

    const advogado = await AdvogadoModel.create({
      usuarioId: usuarioAdvogado._id,
      oab: 'DEMO-004',
      uf: 'RS',
      especialidades: ['Direito Civil'],
    });

    const processo = await ProcessoModel.create({
      numeroProcesso: 'PROCESSO-DEMO-001',
      titulo: 'Processo ficticio de integracao',
      clienteId: cliente._id,
      advogadoId: advogado._id,
    });

    const movimentacao = await MovimentacaoModel.create({
      processoId: processo._id,
      titulo: 'Conclusos para decisao',
      descricao: 'Movimentacao ficticia',
      dataMovimentacao: new Date(),
    });

    const explicacao = await ExplicacaoModel.create({
      movimentacaoId: movimentacao._id,
      textoOriginal: 'Conclusos para decisao',
      textoSimplificado: 'O processo aguarda uma decisao.',
    });

    // Recupera os documentos relacionados.

    const advogadoEncontrado = await AdvogadoModel
      .findById(advogado._id)
      .populate('usuarioId')
      .exec();

    const processoEncontrado = await ProcessoModel
      .findById(processo._id)
      .populate('clienteId')
      .populate('advogadoId')
      .exec();

    const movimentacaoEncontrada = await MovimentacaoModel
      .findById(movimentacao._id)
      .populate('processoId')
      .exec();

    const explicacaoEncontrada = await ExplicacaoModel
      .findById(explicacao._id)
      .populate('movimentacaoId')
      .exec();

    expect(advogadoEncontrado?.usuarioId).toMatchObject({
      _id: usuarioAdvogado._id,
    });

    expect(processoEncontrado?.clienteId).toMatchObject({
      _id: cliente._id,
    });

    expect(processoEncontrado?.advogadoId).toMatchObject({
      _id: advogado._id,
    });

    expect(processoEncontrado?.status).toBe(
      StatusProcesso.EM_ANDAMENTO,
    );

    expect(movimentacaoEncontrada?.processoId).toMatchObject({
      _id: processo._id,
    });

    expect(explicacaoEncontrada?.movimentacaoId).toMatchObject({
      _id: movimentacao._id,
    });

    expect(explicacaoEncontrada?.revisado).toBe(false);
  });

  // ==========================================
  // TESTE 9 - NUMERO DE PROCESSO DUPLICADO
  // ==========================================

  it('deve impedir numeros de processos duplicados', async () => {
    const cliente = await UsuarioModel.create({
      nome: 'Cliente Processo',
      email: 'cliente.processo@example.com',
      senhaHash: 'hash-ficticio',
    });

    const usuarioAdvogado = await UsuarioModel.create({
      nome: 'Advogado Processo',
      email: 'advogado.processo@example.com',
      senhaHash: 'hash-ficticio',
      perfil: PerfilUsuario.ADVOGADO,
    });

    const advogado = await AdvogadoModel.create({
      usuarioId: usuarioAdvogado._id,
      oab: 'DEMO-005',
      uf: 'RS',
      especialidades: ['Direito Civil'],
    });

    const dados = {
      numeroProcesso: 'PROCESSO-DEMO-002',
      titulo: 'Processo duplicado',
      clienteId: cliente._id,
      advogadoId: advogado._id,
    };

    await ProcessoModel.create(dados);

    await expect(
      ProcessoModel.create(dados),
    ).rejects.toMatchObject({
      code: 11000,
    });
  });
});
