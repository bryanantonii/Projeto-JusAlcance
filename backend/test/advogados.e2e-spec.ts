import 'reflect-metadata';

import {
  describe,
  it,
  expect,
  beforeAll,
  beforeEach,
  afterAll,
  jest,
} from '@jest/globals';

import { randomUUID, randomBytes } from 'node:crypto';

import { ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';

import { Test } from '@nestjs/testing';
import type { TestingModule } from '@nestjs/testing';

import { ConfigModule } from '@nestjs/config';

import {
  MongooseModule,
  getModelToken,
  getConnectionToken,
} from '@nestjs/mongoose';

import { Types } from 'mongoose';
import type { Connection, Model } from 'mongoose';

import * as bcrypt from 'bcrypt';
import request from 'supertest';

import { AuthModule } from '../src/auth/auth.module.js';
import { AdvogadosModule } from '../src/advogados/advogados.module.js';

import {
  Usuario,
  PerfilUsuario,
} from '../src/schemas/usuario.schema.js';

import {
  Advogado,
} from '../src/schemas/advogado.schema.js';

jest.setTimeout(20000);

describe('Advogados E2E', () => {
  let app: INestApplication;
  let modulo: TestingModule | undefined;
  let connection: Connection;

  let usuarioModel: Model<Usuario>;
  let advogadoModel: Model<Advogado>;

  let tokenCliente: string;
  let tokenOutroCliente: string;
  let tokenAdmin: string;

  const nomeBanco =
    `jusalcance_test_${randomUUID()
      .replace(/-/g, '')
      .slice(0, 16)}`;

  const chaveTeste =
    randomBytes(64).toString('hex');

  const senhaTeste = 'SenhaTeste123';

  const clienteId = new Types.ObjectId();
  const outroClienteId = new Types.ObjectId();
  const adminId = new Types.ObjectId();

  const dadosCadastro = {
    oab: '99999999',
    uf: 'RS',
    especialidades: ['Direito Civil'],
    descricao: 'Advogado ficticio para testes.',
  };

  beforeAll(async () => {
    const uri = process.env.MONGODB_TEST_URI;

    if (!uri) {
      throw new Error(
        'MONGODB_TEST_URI nao configurada.',
      );
    }

    modulo = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          ignoreEnvFile: true,
          ignoreEnvVars: true,
          skipProcessEnv: true,
          load: [
            () => ({
              JWT_SECRET: chaveTeste,
              JWT_EXPIRES_IN: '3600',
            }),
          ],
        }),

        MongooseModule.forRoot(uri, {
          dbName: nomeBanco,
          autoIndex: true,
          autoCreate: true,
          serverSelectionTimeoutMS: 10000,
          retryAttempts: 1,
        }),

        AuthModule,
        AdvogadosModule,
      ],
    }).compile();

    connection = modulo.get<Connection>(
      getConnectionToken(),
    );

    if (
      connection.name !== nomeBanco ||
      !/^jusalcance_test_[a-f0-9]{16}$/.test(nomeBanco)
    ) {
      throw new Error(
        'Banco de testes incorreto.',
      );
    }

    usuarioModel = modulo.get<Model<Usuario>>(
      getModelToken(Usuario.name),
    );

    advogadoModel = modulo.get<Model<Advogado>>(
      getModelToken(Advogado.name),
    );

    app = modulo.createNestApplication();

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();

    await usuarioModel.init();
    await advogadoModel.init();

    const senhaHash = await bcrypt.hash(
      senhaTeste,
      4,
    );

    await usuarioModel.create([
      {
        _id: clienteId,
        nome: 'Cliente Teste',
        email: 'cliente@example.com',
        senhaHash,
        perfil: PerfilUsuario.CLIENTE,
        ativo: true,
      },
      {
        _id: outroClienteId,
        nome: 'Outro Cliente Teste',
        email: 'outro@example.com',
        senhaHash,
        perfil: PerfilUsuario.CLIENTE,
        ativo: true,
      },
      {
        _id: adminId,
        nome: 'Administrador Teste',
        email: 'admin@example.com',
        senhaHash,
        perfil: PerfilUsuario.ADMIN,
        ativo: true,
      },
    ]);

    tokenCliente = await realizarLogin(
      'cliente@example.com',
    );

    tokenOutroCliente = await realizarLogin(
      'outro@example.com',
    );

    tokenAdmin = await realizarLogin(
      'admin@example.com',
    );
  }, 60000);

  beforeEach(async () => {
    if (connection.name !== nomeBanco) {
      throw new Error(
        'Operacao fora do banco de testes.',
      );
    }

    await advogadoModel.deleteMany({});

    await usuarioModel.updateMany(
      {
        _id: {
          $in: [clienteId, outroClienteId],
        },
      },
      {
        $set: {
          perfil: PerfilUsuario.CLIENTE,
          ativo: true,
        },
      },
    );
  });

  afterAll(async () => {
    try {
      if (
        connection &&
        connection.readyState === 1 &&
        connection.name === nomeBanco &&
        /^jusalcance_test_[a-f0-9]{16}$/.test(nomeBanco)
      ) {
        await connection.dropDatabase();
      }
    } finally {
      if (app) {
        await app.close();
      } else if (modulo) {
        await modulo.close();
      }
    }
  });

  async function realizarLogin(
    email: string,
  ): Promise<string> {
    const resposta = await request(
      app.getHttpServer(),
    )
      .post('/auth/login')
      .send({
        email,
        senha: senhaTeste,
      })
      .expect(200);

    return resposta.body.accessToken;
  }

  function solicitar(
    token: string,
    dados: object = dadosCadastro,
  ) {
    return request(app.getHttpServer())
      .post('/advogados')
      .set('Authorization', `Bearer ${token}`)
      .send(dados);
  }

  async function criarPerfil() {
    const resposta = await solicitar(
      tokenCliente,
    ).expect(201);

    return resposta.body.id as string;
  }

  async function aprovarPerfil(id: string) {
    return request(app.getHttpServer())
      .patch(`/advogados/${id}/verificar`)
      .set('Authorization', `Bearer ${tokenAdmin}`)
      .expect(200);
  }

  describe('Cadastro profissional', () => {
    it('deve cadastrar e persistir um advogado', async () => {
      const resposta = await solicitar(
        tokenCliente,
      ).expect(201);

      expect(resposta.body.verificado).toBe(false);

      expect(resposta.body.usuarioId).toBe(
        clienteId.toString(),
      );

      const documento = await advogadoModel
        .findById(resposta.body.id)
        .exec();

      expect(documento).not.toBeNull();
      expect(documento?.oab).toBe(dadosCadastro.oab);
      expect(documento?.verificado).toBe(false);
    });

    it('deve rejeitar cadastro sem autenticacao', async () => {
      await request(app.getHttpServer())
        .post('/advogados')
        .send(dadosCadastro)
        .expect(401);
    });

    it('deve impedir cadastro profissional pelo administrador', async () => {
      await solicitar(tokenAdmin).expect(403);
    });

    it('deve impedir duplicidade de OAB e UF', async () => {
      await criarPerfil();

      await solicitar(
        tokenOutroCliente,
      ).expect(409);
    });

    it('deve impedir dois perfis para o mesmo usuario', async () => {
      await criarPerfil();

      await solicitar(
        tokenCliente,
        {
          ...dadosCadastro,
          oab: '99999998',
        },
      ).expect(409);
    });

    it.each([
      {
        nome: 'UF invalida',
        dados: { uf: 'XX' },
      },
      {
        nome: 'OAB invalida',
        dados: { oab: 'ABC' },
      },
      {
        nome: 'especialidades vazias',
        dados: { especialidades: [] },
      },
      {
        nome: 'tentativa de autoverificacao',
        dados: { verificado: true },
      },
      {
        nome: 'envio manual do usuarioId',
        dados: {
          usuarioId: outroClienteId.toString(),
        },
      },
    ])('deve rejeitar $nome', async ({ dados }) => {
      await solicitar(
        tokenCliente,
        {
          ...dadosCadastro,
          ...dados,
        },
      ).expect(400);

      expect(
        await advogadoModel.countDocuments({}),
      ).toBe(0);
    });
  });

  describe('Consultas e atualizacoes', () => {
    it('deve ocultar perfis pendentes das consultas publicas', async () => {
      const id = await criarPerfil();

      const lista = await request(
        app.getHttpServer(),
      )
        .get('/advogados')
        .expect(200);

      expect(lista.body).toEqual([]);

      await request(app.getHttpServer())
        .get(`/advogados/${id}`)
        .expect(404);
    });

    it('deve permitir somente a consulta do proprio perfil', async () => {
      const id = await criarPerfil();

      const resposta = await request(
        app.getHttpServer(),
      )
        .get('/advogados/me')
        .set('Authorization', `Bearer ${tokenCliente}`)
        .expect(200);

      expect(resposta.body.id).toBe(id);

      await request(app.getHttpServer())
        .get('/advogados/me')
        .set(
          'Authorization',
          `Bearer ${tokenOutroCliente}`,
        )
        .expect(404);

      await request(app.getHttpServer())
        .get('/advogados/me')
        .expect(401);
    });

    it('deve atualizar o proprio perfil profissional', async () => {
      const id = await criarPerfil();

      const resposta = await request(
        app.getHttpServer(),
      )
        .patch('/advogados/me')
        .set('Authorization', `Bearer ${tokenCliente}`)
        .send({
          especialidades: ['Direito de Familia'],
          descricao: 'Descricao atualizada.',
        })
        .expect(200);

      expect(resposta.body.especialidades).toEqual([
        'Direito de Familia',
      ]);

      const documento = await advogadoModel
        .findById(id)
        .exec();

      expect(documento?.descricao).toBe(
        'Descricao atualizada.',
      );
    });

    it('deve impedir alteracao de campos protegidos', async () => {
      const id = await criarPerfil();

      await request(app.getHttpServer())
        .patch('/advogados/me')
        .set('Authorization', `Bearer ${tokenCliente}`)
        .send({
          verificado: true,
          oab: '123456',
          uf: 'SP',
        })
        .expect(400);

      const documento = await advogadoModel
        .findById(id)
        .exec();

      expect(documento?.verificado).toBe(false);
      expect(documento?.oab).toBe(dadosCadastro.oab);
      expect(documento?.uf).toBe('RS');
    });

    it('deve rejeitar atualizacao vazia', async () => {
      await criarPerfil();

      await request(app.getHttpServer())
        .patch('/advogados/me')
        .set('Authorization', `Bearer ${tokenCliente}`)
        .send({})
        .expect(400);
    });

    it('deve restringir a listagem de pendentes ao administrador', async () => {
      const id = await criarPerfil();

      const resposta = await request(
        app.getHttpServer(),
      )
        .get('/advogados/pendentes')
        .set('Authorization', `Bearer ${tokenAdmin}`)
        .expect(200);

      expect(resposta.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            id,
            verificado: false,
          }),
        ]),
      );

      await request(app.getHttpServer())
        .get('/advogados/pendentes')
        .set('Authorization', `Bearer ${tokenCliente}`)
        .expect(403);

      await request(app.getHttpServer())
        .get('/advogados/pendentes')
        .expect(401);
    });
  });

  describe('Verificacao administrativa', () => {
    it('deve aprovar advogado e atualizar o perfil do usuario', async () => {
      const id = await criarPerfil();

      const resposta = await aprovarPerfil(id);

      expect(resposta.body.verificado).toBe(true);

      const documento = await advogadoModel
        .findById(id)
        .exec();

      const usuario = await usuarioModel
        .findById(clienteId)
        .exec();

      expect(documento?.verificado).toBe(true);

      expect(usuario?.perfil).toBe(
        PerfilUsuario.ADVOGADO,
      );

      const novoToken = await realizarLogin(
        'cliente@example.com',
      );

      const autenticado = await request(
        app.getHttpServer(),
      )
        .get('/auth/me')
        .set('Authorization', `Bearer ${novoToken}`)
        .expect(200);

      expect(autenticado.body.perfil).toBe(
        PerfilUsuario.ADVOGADO,
      );

      const pendentes = await request(
        app.getHttpServer(),
      )
        .get('/advogados/pendentes')
        .set('Authorization', `Bearer ${tokenAdmin}`)
        .expect(200);

      expect(pendentes.body).toEqual([]);
    });

    it('deve impedir que um cliente aprove o proprio cadastro', async () => {
      const id = await criarPerfil();

      await request(app.getHttpServer())
        .patch(`/advogados/${id}/verificar`)
        .set('Authorization', `Bearer ${tokenCliente}`)
        .expect(403);

      const documento = await advogadoModel
        .findById(id)
        .exec();

      expect(documento?.verificado).toBe(false);
    });

    it('deve listar advogados verificados com filtros', async () => {
      const id = await criarPerfil();

      await aprovarPerfil(id);

      const outro = await solicitar(
        tokenOutroCliente,
        {
          oab: '99999998',
          uf: 'SP',
          especialidades: ['Direito Trabalhista'],
        },
      ).expect(201);

      await aprovarPerfil(outro.body.id);

      const lista = await request(
        app.getHttpServer(),
      )
        .get('/advogados')
        .expect(200);

      expect(lista.body).toHaveLength(2);

      const porUf = await request(
        app.getHttpServer(),
      )
        .get('/advogados')
        .query({ uf: 'RS' })
        .expect(200);

      expect(porUf.body).toHaveLength(1);
      expect(porUf.body[0].id).toBe(id);

      const porEspecialidade = await request(
        app.getHttpServer(),
      )
        .get('/advogados')
        .query({
          especialidade: 'direito civil',
        })
        .expect(200);

      expect(porEspecialidade.body).toHaveLength(1);
      expect(porEspecialidade.body[0].id).toBe(id);

      const perfil = await request(
        app.getHttpServer(),
      )
        .get(`/advogados/${id}`)
        .expect(200);

      expect(perfil.body.nome).toBe('Cliente Teste');
      expect(perfil.body.verificado).toBe(true);

      expect(perfil.body).not.toHaveProperty('email');
      expect(perfil.body).not.toHaveProperty('senha');
      expect(perfil.body).not.toHaveProperty('senhaHash');
    });

    it('deve ocultar advogados vinculados a usuarios inativos', async () => {
      const id = await criarPerfil();

      await aprovarPerfil(id);

      await usuarioModel.updateOne(
        { _id: clienteId },
        {
          $set: {
            ativo: false,
          },
        },
      );

      const resposta = await request(
        app.getHttpServer(),
      )
        .get('/advogados')
        .expect(200);

      expect(resposta.body).toEqual([]);

      await request(app.getHttpServer())
        .get(`/advogados/${id}`)
        .expect(404);
    });

    it('deve rejeitar identificador invalido', async () => {
      await request(app.getHttpServer())
        .get('/advogados/abc123')
        .expect(400);
    });

    it('deve rejeitar advogado inexistente', async () => {
      const id = new Types.ObjectId();

      await request(app.getHttpServer())
        .get(`/advogados/${id}`)
        .expect(404);
    });

    it('deve impedir verificacao de usuario inativo', async () => {
      const id = await criarPerfil();

      await usuarioModel.updateOne(
        { _id: clienteId },
        {
          $set: {
            ativo: false,
          },
        },
      );

      await request(app.getHttpServer())
        .patch(`/advogados/${id}/verificar`)
        .set('Authorization', `Bearer ${tokenAdmin}`)
        .expect(409);

      const documento = await advogadoModel
        .findById(id)
        .exec();

      const usuario = await usuarioModel
        .findById(clienteId)
        .exec();

      expect(documento?.verificado).toBe(false);
      expect(usuario?.perfil).toBe(PerfilUsuario.CLIENTE);
    });

    it('deve desfazer a aprovacao quando ocorrer uma falha', async () => {
      const id = await criarPerfil();

      const falha = jest.spyOn(
        advogadoModel.prototype,
        'save',
      ).mockImplementationOnce(async () => {
        throw new Error('Falha simulada na aprovacao.');
      });

      try {
        await request(app.getHttpServer())
          .patch(`/advogados/${id}/verificar`)
          .set('Authorization', `Bearer ${tokenAdmin}`)
          .expect(500);

        expect(falha).toHaveBeenCalledTimes(1);

        const usuario = await usuarioModel
          .findById(clienteId)
          .exec();

        const documento = await advogadoModel
          .findById(id)
          .exec();

        expect(usuario?.perfil).toBe(
          PerfilUsuario.CLIENTE,
        );

        expect(documento?.verificado).toBe(false);
      } finally {
        falha.mockRestore();
      }
    });
  });
});