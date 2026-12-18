import 'reflect-metadata';

import {
  describe,
  it,
  expect,
  beforeEach,
  afterEach,
  jest,
} from '@jest/globals';

import { Test } from '@nestjs/testing';
import type { TestingModule } from '@nestjs/testing';

import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import { AdvogadosController } from './advogados.controller.js';
import { AdvogadosService } from './advogados.service.js';

const usuario = {
  id: '000000000000000000000001',
};

const advogado = {
  id: '000000000000000000000002',
  usuarioId: usuario.id,
  oab: '99999999',
  uf: 'RS',
  especialidades: ['Direito Civil'],
  descricao: 'Advogado ficticio.',
  verificado: false,
};

const dadosCadastro = {
  oab: advogado.oab,
  uf: advogado.uf,
  especialidades: advogado.especialidades,
  descricao: advogado.descricao,
};

const perfilPublico = {
  id: advogado.id,
  nome: 'Advogado Teste',
  oab: advogado.oab,
  uf: advogado.uf,
  especialidades: advogado.especialidades,
  descricao: advogado.descricao,
  verificado: true,
};

function criarMocks() {
  return {
    criar: jest.fn<() => Promise<unknown>>()
      .mockResolvedValue(advogado),

    listar: jest.fn<() => Promise<unknown>>()
      .mockResolvedValue([perfilPublico]),

    listarPendentes: jest.fn<() => Promise<unknown>>()
      .mockResolvedValue([advogado]),

    buscarPorId: jest.fn<() => Promise<unknown>>()
      .mockResolvedValue(perfilPublico),

    buscarMeuPerfil: jest.fn<() => Promise<unknown>>()
      .mockResolvedValue(advogado),

    atualizarMeuPerfil: jest.fn<() => Promise<unknown>>()
      .mockResolvedValue({
        ...advogado,
        descricao: 'Descricao atualizada.',
      }),

    verificar: jest.fn<() => Promise<unknown>>()
      .mockResolvedValue({
        ...advogado,
        verificado: true,
      }),
  };
}

describe('AdvogadosController', () => {
  let controller: AdvogadosController;
  let module: TestingModule;
  let mocks: ReturnType<typeof criarMocks>;

  beforeEach(async () => {
    mocks = criarMocks();

    module = await Test.createTestingModule({
      controllers: [
        AdvogadosController,
      ],
      providers: [
        {
          provide: AdvogadosService,
          useValue: mocks,
        },
      ],
    }).compile();

    controller = module.get(AdvogadosController);
  });

  afterEach(async () => {
    await module.close();
  });

  it('deve instanciar o controller', () => {
    expect(controller).toBeDefined();
  });

  describe('Cadastro profissional', () => {
    it('deve encaminhar o cadastro ao service', async () => {
      const resultado = await controller.criar(
        usuario,
        dadosCadastro,
      );

      expect(mocks.criar).toHaveBeenCalledWith(
        usuario.id,
        dadosCadastro,
      );

      expect(resultado).toEqual(advogado);
    });

    it('deve propagar erro de cadastro duplicado', async () => {
      mocks.criar.mockRejectedValue(
        new ConflictException('Cadastro duplicado.'),
      );

      await expect(
        controller.criar(usuario, dadosCadastro),
      ).rejects.toBeInstanceOf(ConflictException);
    });

    it('deve propagar erros inesperados', async () => {
      const erro = new Error('Falha inesperada.');

      mocks.criar.mockRejectedValue(erro);

      await expect(
        controller.criar(usuario, dadosCadastro),
      ).rejects.toBe(erro);
    });
  });

  describe('Consultas', () => {
    it('deve listar advogados verificados', async () => {
      const filtros = {
        uf: 'RS',
        especialidade: 'Direito Civil',
      };

      const resultado = await controller.listar(
        filtros,
      );

      expect(mocks.listar).toHaveBeenCalledWith(
        filtros,
      );

      expect(resultado).toEqual([
        perfilPublico,
      ]);
    });

    it('deve listar cadastros pendentes', async () => {
      const resultado =
        await controller.listarPendentes();

      expect(
        mocks.listarPendentes,
      ).toHaveBeenCalledTimes(1);

      expect(resultado).toEqual([advogado]);
    });

    it('deve buscar advogado pelo identificador', async () => {
      const resultado = await controller.buscarPorId(
        advogado.id,
      );

      expect(
        mocks.buscarPorId,
      ).toHaveBeenCalledWith(advogado.id);

      expect(resultado).toEqual(perfilPublico);
    });

    it('deve propagar erro de advogado inexistente', async () => {
      mocks.buscarPorId.mockRejectedValue(
        new NotFoundException(
          'Advogado nao encontrado.',
        ),
      );

      await expect(
        controller.buscarPorId(advogado.id),
      ).rejects.toBeInstanceOf(NotFoundException);
    });

    it('deve propagar erro de identificador invalido', async () => {
      mocks.buscarPorId.mockRejectedValue(
        new BadRequestException(
          'Identificador invalido.',
        ),
      );

      await expect(
        controller.buscarPorId('abc'),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('deve consultar o proprio perfil profissional', async () => {
      const resultado =
        await controller.buscarMeuPerfil(usuario);

      expect(
        mocks.buscarMeuPerfil,
      ).toHaveBeenCalledWith(usuario.id);

      expect(resultado).toEqual(advogado);
    });
  });

  describe('Atualizacao profissional', () => {
    it('deve encaminhar a atualizacao ao service', async () => {
      const dto = {
        descricao: 'Descricao atualizada.',
      };

      const resultado =
        await controller.atualizarMeuPerfil(
          usuario,
          dto,
        );

      expect(
        mocks.atualizarMeuPerfil,
      ).toHaveBeenCalledWith(
        usuario.id,
        dto,
      );

      expect(resultado).toEqual({
        ...advogado,
        descricao: 'Descricao atualizada.',
      });
    });

    it('deve propagar erro de perfil inexistente', async () => {
      mocks.atualizarMeuPerfil.mockRejectedValue(
        new NotFoundException(
          'Perfil nao encontrado.',
        ),
      );

      await expect(
        controller.atualizarMeuPerfil(
          usuario,
          {
            descricao: 'Nova descricao.',
          },
        ),
      ).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('Verificacao administrativa', () => {
    it('deve encaminhar a verificacao ao service', async () => {
      const resultado = await controller.verificar(
        advogado.id,
      );

      expect(
        mocks.verificar,
      ).toHaveBeenCalledWith(advogado.id);

      expect(resultado).toEqual({
        ...advogado,
        verificado: true,
      });
    });

    it('deve propagar erro de usuario indisponivel', async () => {
      mocks.verificar.mockRejectedValue(
        new ConflictException(
          'Usuario vinculado indisponivel.',
        ),
      );

      await expect(
        controller.verificar(advogado.id),
      ).rejects.toBeInstanceOf(ConflictException);
    });
  });
});