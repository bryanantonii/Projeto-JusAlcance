import 'reflect-metadata';

import {
  describe,
  it,
  expect,
  beforeEach,
  jest,
} from '@jest/globals';

import { Test } from '@nestjs/testing';

import {
  getModelToken,
  getConnectionToken,
} from '@nestjs/mongoose';

import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import { Types } from 'mongoose';

import { AdvogadosService } from './advogados.service.js';

import { Advogado } from '../schemas/advogado.schema.js';

import {
  Usuario,
  PerfilUsuario,
} from '../schemas/usuario.schema.js';

const usuarioId = new Types.ObjectId();
const advogadoId = new Types.ObjectId();

const dadosCadastro = {
  oab: '99999999',
  uf: 'RS',
  especialidades: ['Direito Civil'],
  descricao: 'Advogado ficticio.',
};

function criarMocks() {
  const session = {};

  const documento = {
    _id: advogadoId,
    usuarioId,
    ...dadosCadastro,
    verificado: false,

    save: jest.fn<() => Promise<void>>()
      .mockResolvedValue(undefined),
  };

  const executarBusca =
    jest.fn<() => Promise<unknown>>()
      .mockResolvedValue(documento);

  const executarAtualizacao =
    jest.fn<() => Promise<unknown>>()
      .mockResolvedValue(documento);

  const executarAgregacao =
    jest.fn<() => Promise<unknown[]>>()
      .mockResolvedValue([]);

  const executarUsuario =
    jest.fn<() => Promise<unknown>>()
      .mockResolvedValue({
        _id: usuarioId,
        perfil: PerfilUsuario.ADVOGADO,
        ativo: true,
      });

  const vincularSessao = jest.fn(() => ({
    exec: executarBusca,
  }));

  const advogadoModel = {
    create: jest.fn<() => Promise<unknown>>()
      .mockResolvedValue(documento),

    findOne: jest.fn(() => ({
      exec: executarBusca,
    })),

    findOneAndUpdate: jest.fn(() => ({
      exec: executarAtualizacao,
    })),

    findById: jest.fn(() => ({
      session: vincularSessao,
    })),

    aggregate: jest.fn(() => ({
      exec: executarAgregacao,
    })),
  };

  const usuarioModel = {
    findOneAndUpdate: jest.fn(() => ({
      exec: executarUsuario,
    })),
  };

  const conexao = {
    transaction: jest.fn(
      async (
        callback: (
          session: object,
        ) => Promise<unknown>,
      ) => callback(session),
    ),
  };

  return {
    documento,
    session,
    executarBusca,
    executarAtualizacao,
    executarAgregacao,
    executarUsuario,
    vincularSessao,
    advogadoModel,
    usuarioModel,
    conexao,
  };
}

describe('AdvogadosService', () => {
  let service: AdvogadosService;
  let mocks: ReturnType<typeof criarMocks>;

  beforeEach(async () => {
    mocks = criarMocks();

    const module = await Test.createTestingModule({
      providers: [
        AdvogadosService,
        {
          provide: getModelToken(Advogado.name),
          useValue: mocks.advogadoModel,
        },
        {
          provide: getModelToken(Usuario.name),
          useValue: mocks.usuarioModel,
        },
        {
          provide: getConnectionToken(),
          useValue: mocks.conexao,
        },
      ],
    }).compile();

    service = module.get(AdvogadosService);
  });

  it('deve instanciar o service', () => {
    expect(service).toBeDefined();
  });

  describe('Cadastro profissional', () => {
    it('deve cadastrar um advogado valido', async () => {
      const resultado = await service.criar(
        usuarioId.toString(),
        dadosCadastro,
      );

      expect(resultado.id).toBe(
        advogadoId.toString(),
      );

      expect(resultado.oab).toBe(
        dadosCadastro.oab,
      );
    });

    it('deve vincular o perfil ao usuario autenticado', async () => {
      await service.criar(
        usuarioId.toString(),
        dadosCadastro,
      );

      expect(
        mocks.advogadoModel.create,
      ).toHaveBeenCalledWith(
        expect.objectContaining({
          usuarioId,
        }),
      );
    });

    it('deve cadastrar como nao verificado', async () => {
      const resultado = await service.criar(
        usuarioId.toString(),
        dadosCadastro,
      );

      expect(resultado.verificado).toBe(false);

      expect(
        mocks.advogadoModel.create,
      ).toHaveBeenCalledWith(
        expect.objectContaining({
          verificado: false,
        }),
      );
    });

    it('deve tratar duplicidade do MongoDB', async () => {
      mocks.advogadoModel.create.mockRejectedValue(
        { code: 11000 },
      );

      await expect(
        service.criar(
          usuarioId.toString(),
          dadosCadastro,
        ),
      ).rejects.toBeInstanceOf(ConflictException);
    });

    it('deve rejeitar identificador invalido', async () => {
      await expect(
        service.criar('invalido', dadosCadastro),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(
        mocks.advogadoModel.create,
      ).not.toHaveBeenCalled();
    });

    it('deve propagar erros inesperados do banco', async () => {
      const erro = new Error('Falha no banco');

      mocks.advogadoModel.create.mockRejectedValue(
        erro,
      );

      await expect(
        service.criar(
          usuarioId.toString(),
          dadosCadastro,
        ),
      ).rejects.toBe(erro);
    });
  });

  describe('Consultas', () => {
    it('deve listar apenas perfis verificados e ativos', async () => {
      await service.listar({});

      expect(
        mocks.advogadoModel.aggregate,
      ).toHaveBeenCalledWith(
        expect.arrayContaining([
          {
            $match: {
              verificado: true,
            },
          },
          {
            $match: {
              'usuario.ativo': true,
              'usuario.perfil':
                PerfilUsuario.ADVOGADO,
            },
          },
        ]),
      );
    });

    it('deve filtrar advogados pela UF', async () => {
      await service.listar({ uf: 'RS' });

      expect(
        mocks.advogadoModel.aggregate,
      ).toHaveBeenCalledWith(
        expect.arrayContaining([
          {
            $match: {
              verificado: true,
              uf: 'RS',
            },
          },
        ]),
      );
    });

    it('deve filtrar por especialidade', async () => {
      await service.listar({
        especialidade: 'Direito Civil',
      });

      expect(
        mocks.advogadoModel.aggregate,
      ).toHaveBeenCalledWith(
        expect.arrayContaining([
          {
            $match: {
              verificado: true,
              especialidades: {
                $regex: '^Direito Civil$',
                $options: 'i',
              },
            },
          },
        ]),
      );
    });

    it('deve listar cadastros pendentes', async () => {
      await service.listarPendentes();

      expect(
        mocks.advogadoModel.aggregate,
      ).toHaveBeenCalledWith(
        expect.arrayContaining([
          {
            $match: {
              verificado: false,
            },
          },
        ]),
      );
    });

    it('deve consultar advogado pelo identificador', async () => {
      const advogado = {
        id: advogadoId.toString(),
        nome: 'Advogado Teste',
      };

      mocks.executarAgregacao.mockResolvedValue([
        advogado,
      ]);

      const resultado = await service.buscarPorId(
        advogadoId.toString(),
      );

      expect(resultado).toEqual(advogado);

      expect(
        mocks.advogadoModel.aggregate,
      ).toHaveBeenCalledWith(
        expect.arrayContaining([
          {
            $match: {
              verificado: true,
              _id: advogadoId,
            },
          },
        ]),
      );
    });

    it('deve rejeitar advogado inexistente', async () => {
      await expect(
        service.buscarPorId(
          advogadoId.toString(),
        ),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('deve rejeitar identificador de consulta invalido', async () => {
      await expect(
        service.buscarPorId('abc'),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('deve consultar o proprio perfil', async () => {
      const resultado =
        await service.buscarMeuPerfil(
          usuarioId.toString(),
        );

      expect(resultado.usuarioId).toBe(
        usuarioId.toString(),
      );

      expect(
        mocks.advogadoModel.findOne,
      ).toHaveBeenCalledWith({
        usuarioId,
      });
    });

    it('deve rejeitar perfil profissional inexistente', async () => {
      mocks.executarBusca.mockResolvedValue(null);

      await expect(
        service.buscarMeuPerfil(
          usuarioId.toString(),
        ),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('Atualizacao profissional', () => {
    it('deve atualizar o proprio perfil', async () => {
      await service.atualizarMeuPerfil(
        usuarioId.toString(),
        {
          descricao: 'Nova descricao.',
        },
      );

      expect(
        mocks.advogadoModel.findOneAndUpdate,
      ).toHaveBeenCalledWith(
        { usuarioId },
        {
          $set: {
            descricao: 'Nova descricao.',
          },
        },
        {
          returnDocument: 'after',
          runValidators: true,
        },
      );
    });

    it('deve atualizar as especialidades', async () => {
      await service.atualizarMeuPerfil(
        usuarioId.toString(),
        {
          especialidades: ['Direito de Familia'],
        },
      );

      expect(
        mocks.advogadoModel.findOneAndUpdate,
      ).toHaveBeenCalledWith(
        { usuarioId },
        {
          $set: {
            especialidades: [
              'Direito de Familia',
            ],
          },
        },
        {
          returnDocument: 'after',
          runValidators: true,
        },
      );
    });

    it('deve rejeitar atualizacao vazia', async () => {
      await expect(
        service.atualizarMeuPerfil(
          usuarioId.toString(),
          {},
        ),
      ).rejects.toBeInstanceOf(BadRequestException);

      expect(
        mocks.advogadoModel.findOneAndUpdate,
      ).not.toHaveBeenCalled();
    });

    it('deve rejeitar atualizacao de perfil inexistente', async () => {
      mocks.executarAtualizacao
        .mockResolvedValue(null);

      await expect(
        service.atualizarMeuPerfil(
          usuarioId.toString(),
          {
            descricao: 'Nova descricao.',
          },
        ),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('Verificacao administrativa', () => {
    it('deve verificar um advogado', async () => {
      const resultado = await service.verificar(
        advogadoId.toString(),
      );

      expect(resultado.verificado).toBe(true);
    });

    it('deve executar a verificacao em uma transacao', async () => {
      await service.verificar(
        advogadoId.toString(),
      );

      expect(
        mocks.conexao.transaction,
      ).toHaveBeenCalledTimes(1);

      expect(
        mocks.vincularSessao,
      ).toHaveBeenCalledWith(mocks.session);

      expect(
        mocks.documento.save,
      ).toHaveBeenCalledWith({
        session: mocks.session,
      });
    });

    it('deve alterar o perfil do usuario para advogado', async () => {
      await service.verificar(
        advogadoId.toString(),
      );

      expect(
        mocks.usuarioModel.findOneAndUpdate,
      ).toHaveBeenCalledWith(
        {
          _id: usuarioId,
          ativo: true,
          perfil: {
            $in: [
              PerfilUsuario.CLIENTE,
              PerfilUsuario.ADVOGADO,
            ],
          },
        },
        {
          $set: {
            perfil: PerfilUsuario.ADVOGADO,
          },
        },
        {
          returnDocument: 'after',
          session: mocks.session,
        },
      );
    });

    it('deve rejeitar verificacao de advogado inexistente', async () => {
      mocks.executarBusca.mockResolvedValue(null);

      await expect(
        service.verificar(
          advogadoId.toString(),
        ),
      ).rejects.toBeInstanceOf(NotFoundException);

      expect(
        mocks.documento.save,
      ).not.toHaveBeenCalled();
    });

    it('deve rejeitar usuario vinculado indisponivel', async () => {
      mocks.executarUsuario.mockResolvedValue(null);

      await expect(
        service.verificar(
          advogadoId.toString(),
        ),
      ).rejects.toBeInstanceOf(ConflictException);

      expect(
        mocks.documento.save,
      ).not.toHaveBeenCalled();
    });
  });
});