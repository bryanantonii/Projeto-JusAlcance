
import {
  describe,
  it,
  expect,
  beforeAll,
  afterAll,
} from '@jest/globals';

import {
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';

import { Test } from '@nestjs/testing';

import {
  MongooseModule,
  getModelToken,
  getConnectionToken,
} from '@nestjs/mongoose';

import type { Connection, Model } from 'mongoose';

import { randomUUID } from 'node:crypto';

import request from 'supertest';
import * as bcrypt from 'bcrypt';

import { UsuariosModule } from '../src/usuarios/usuarios.module.js';

import {
  Usuario,
  PerfilUsuario,
} from '../src/schemas/usuario.schema.js';

describe('Usuarios - Integracao HTTP', () => {
  let app: INestApplication;
  let conexao: Connection;
  let usuarioModel: Model<Usuario>;

  const nomeBanco =
    `jusalcance_test_${randomUUID()
      .replace(/-/g, '')
      .slice(0, 16)}`;

  const dadosValidos = {
    nome: 'Cliente Teste',
    email: 'cliente@example.com',
    senha: 'SenhaFicticia123',
  };

  beforeAll(async () => {
    const uri = process.env.MONGODB_TEST_URI;

    if (!uri) {
      throw new Error(
        'MONGODB_TEST_URI nao foi configurada.',
      );
    }

    const modulo = await Test.createTestingModule({
      imports: [
        MongooseModule.forRoot(uri, {
          dbName: nomeBanco,
          autoIndex: true,
          autoCreate: true,
          serverSelectionTimeoutMS: 10000,
          retryAttempts: 1,
        }),
        UsuariosModule,
      ],
    }).compile();

    app = modulo.createNestApplication();

    conexao = modulo.get<Connection>(
      getConnectionToken(),
    );

    if (conexao.name !== nomeBanco) {
      throw new Error(
        'O banco conectado nao corresponde ao banco de testes.',
      );
    }

    usuarioModel = modulo.get<Model<Usuario>>(
      getModelToken(Usuario.name),
    );

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await usuarioModel.init();
    await app.init();
  });

  afterAll(async () => {
    try {
      if (
        conexao &&
        conexao.readyState === 1 &&
        conexao.name === nomeBanco &&
        conexao.name.startsWith('jusalcance_test_')
      ) {
        await conexao.dropDatabase();
      }
    } finally {
      if (app) {
        await app.close();
      }
    }
  });

  it('deve cadastrar um usuario e retornar HTTP 201', async () => {
    const resposta = await request(app.getHttpServer())
      .post('/usuarios')
      .send(dadosValidos)
      .expect(201);

    expect(resposta.body).toEqual({
      id: expect.any(String),
      nome: dadosValidos.nome,
      email: dadosValidos.email,
      perfil: PerfilUsuario.CLIENTE,
      ativo: true,
    });
  });

  it('deve persistir o usuario com a senha protegida', async () => {
    const dados = {
      ...dadosValidos,
      email: 'persistencia@example.com',
    };

    const resposta = await request(app.getHttpServer())
      .post('/usuarios')
      .send(dados)
      .expect(201);

    const usuario = await usuarioModel
      .findById(resposta.body.id)
      .select('+senhaHash')
      .exec();

    expect(usuario).not.toBeNull();
    expect(usuario!.email).toBe(dados.email);
    expect(usuario!.senhaHash).not.toBe(dados.senha);

    const senhaCorreta = await bcrypt.compare(
      dados.senha,
      usuario!.senhaHash,
    );

    expect(senhaCorreta).toBe(true);
  });

  it('deve rejeitar email duplicado com HTTP 409', async () => {
    const dados = {
      ...dadosValidos,
      email: 'duplicado@example.com',
    };

    await request(app.getHttpServer())
      .post('/usuarios')
      .send(dados)
      .expect(201);

    await request(app.getHttpServer())
      .post('/usuarios')
      .send(dados)
      .expect(409);

    const quantidade = await usuarioModel
      .countDocuments({ email: dados.email });

    expect(quantidade).toBe(1);
  });

  it('deve rejeitar email invalido com HTTP 400', async () => {
    await request(app.getHttpServer())
      .post('/usuarios')
      .send({
        ...dadosValidos,
        email: 'emailinvalido',
      })
      .expect(400);
  });

  it('deve rejeitar senha muito curta com HTTP 400', async () => {
    await request(app.getHttpServer())
      .post('/usuarios')
      .send({
        ...dadosValidos,
        email: 'senhacurta@example.com',
        senha: '123',
      })
      .expect(400);
  });

  it('deve rejeitar campos obrigatorios ausentes', async () => {
    await request(app.getHttpServer())
      .post('/usuarios')
      .send({})
      .expect(400);
  });

  it('deve rejeitar a definicao de perfil administrativo', async () => {
    const email = 'perfil-teste@example.com';

    await request(app.getHttpServer())
      .post('/usuarios')
      .send({
        ...dadosValidos,
        email,
        perfil: 'admin',
      })
      .expect(400);

    const usuario = await usuarioModel
      .findOne({ email })
      .exec();

    expect(usuario).toBeNull();
  });

  it('deve normalizar o nome e o email', async () => {
    const resposta = await request(app.getHttpServer())
      .post('/usuarios')
      .send({
        ...dadosValidos,
        nome: '  Cliente Normalizado  ',
        email: 'NORMALIZADO@EXAMPLE.COM',
      })
      .expect(201);

    expect(resposta.body.nome)
      .toBe('Cliente Normalizado');

    expect(resposta.body.email)
      .toBe('normalizado@example.com');
  });

  it('nao deve retornar a senha ou o hash na resposta HTTP', async () => {
    const resposta = await request(app.getHttpServer())
      .post('/usuarios')
      .send({
        ...dadosValidos,
        email: 'seguranca@example.com',
      })
      .expect(201);

    expect(resposta.body).not.toHaveProperty('senha');
    expect(resposta.body).not.toHaveProperty('senhaHash');
  });
});
