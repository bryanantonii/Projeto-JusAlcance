
import {
    describe,
    it,
    expect,
    beforeAll,
    afterAll,
} from '@jest/globals';

import {
    Controller,
    Get,
    UseGuards,
} from '@nestjs/common';

import { JwtAuthGuard } from '../src/auth/guards/jwt-auth.guard.js';

import { RolesGuard } from '../src/auth/guards/roles.guard.js';

import { Roles } from '../src/auth/decorators/roles.decorator.js';

import { randomUUID, randomBytes } from 'node:crypto';

import { ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';

import { Test } from '@nestjs/testing';
import type { TestingModule } from '@nestjs/testing';

import { ConfigModule } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

import {
    MongooseModule,
    getModelToken,
    getConnectionToken,
} from '@nestjs/mongoose';

import type { Connection, Model } from 'mongoose';

import * as bcrypt from 'bcrypt';
import request from 'supertest';

import { AuthModule } from '../src/auth/auth.module.js';

import {
    Usuario,
    PerfilUsuario,
} from '../src/schemas/usuario.schema.js';


@Controller('auth')
class TesteAdminController {
    @Get('teste-admin')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(PerfilUsuario.ADMIN)
    testeAdmin() {
        return {
            mensagem: 'Acesso administrativo autorizado.',
        };
    }
}


describe('Autenticacao E2E', () => {
    let app: INestApplication;
    let modulo: TestingModule | undefined;
    let connection: Connection;
    let usuarioModel: Model<Usuario>;
    let jwtService: JwtService;

    const nomeBanco =
        `jusalcance_test_${randomUUID()
            .replace(/-/g, '')
            .slice(0, 16)}`;

    const chaveTeste =
        randomBytes(64).toString('hex');

    const senhaTeste = 'SenhaTeste123';

    const cliente = {
        nome: 'Cliente Teste',
        email: 'cliente@example.com',
        perfil: PerfilUsuario.CLIENTE,
        ativo: true,
    };

    const admin = {
        nome: 'Administrador Teste',
        email: 'admin@example.com',
        perfil: PerfilUsuario.ADMIN,
        ativo: true,
    };

    const advogado = {
        nome: 'Advogado Teste',
        email: 'advogado@example.com',
        perfil: PerfilUsuario.ADVOGADO,
        ativo: true,
    };

    const inativo = {
        nome: 'Usuario Inativo',
        email: 'inativo@example.com',
        perfil: PerfilUsuario.CLIENTE,
        ativo: false,
    };

    beforeAll(async () => {
        const uri = process.env.MONGODB_TEST_URI;

        if (!uri) {
            throw new Error(
                'MONGODB_TEST_URI nao configurada.',
            );
        }

        modulo = await Test.createTestingModule({
            controllers: [TesteAdminController],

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
            ],
        }).compile();

        connection = modulo.get<Connection>(
            getConnectionToken(),
        );

        if (
            connection.name !== nomeBanco ||
            !nomeBanco.startsWith('jusalcance_test_')
        ) {
            throw new Error(
                'Banco de testes incorreto.',
            );
        }

        usuarioModel = modulo.get<Model<Usuario>>(
            getModelToken(Usuario.name),
        );

        jwtService = modulo.get<JwtService>(
            JwtService,
            { strict: false },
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

        const senhaHash = await bcrypt.hash(
            senhaTeste,
            4,
        );

        await usuarioModel.create(
            [cliente, admin, advogado, inativo].map(
                usuario => ({
                    ...usuario,
                    senhaHash,
                }),
            ),
        );
    }, 60000);

    afterAll(async () => {
        try {
            if (
                connection &&
                connection.readyState === 1 &&
                connection.name === nomeBanco &&
                nomeBanco.startsWith('jusalcance_test_')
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

    async function realizarLogin(email: string) {
        const resposta = await request(
            app.getHttpServer(),
        )
            .post('/auth/login')
            .send({
                email,
                senha: senhaTeste,
            })
            .expect(200);

        return resposta.body.accessToken as string;
    }

    // LOGIN E VALIDACAO

    it('deve realizar login com sucesso', async () => {
        const resposta = await request(
            app.getHttpServer(),
        )
            .post('/auth/login')
            .send({
                email: cliente.email,
                senha: senhaTeste,
            })
            .expect(200);

        expect(resposta.body.accessToken)
            .toEqual(expect.any(String));

        expect(resposta.body.usuario.perfil)
            .toBe(PerfilUsuario.CLIENTE);

        expect(resposta.body.usuario)
            .not.toHaveProperty('senhaHash');

        expect(resposta.body.usuario)
            .not.toHaveProperty('senha');
    });

    it('deve rejeitar senha incorreta', async () => {
        await request(app.getHttpServer())
            .post('/auth/login')
            .send({
                email: cliente.email,
                senha: 'SenhaErrada123',
            })
            .expect(401);
    });

    it('deve rejeitar email inexistente', async () => {
        await request(app.getHttpServer())
            .post('/auth/login')
            .send({
                email: 'inexistente@example.com',
                senha: senhaTeste,
            })
            .expect(401);
    });

    it('deve rejeitar conta inativa', async () => {
        await request(app.getHttpServer())
            .post('/auth/login')
            .send({
                email: inativo.email,
                senha: senhaTeste,
            })
            .expect(401);
    });

    it('deve rejeitar email invalido', async () => {
        await request(app.getHttpServer())
            .post('/auth/login')
            .send({
                email: 'email-invalido',
                senha: senhaTeste,
            })
            .expect(400);
    });

    it('deve exigir a senha', async () => {
        await request(app.getHttpServer())
            .post('/auth/login')
            .send({
                email: cliente.email,
            })
            .expect(400);
    });

    it('deve exigir o email', async () => {
        await request(app.getHttpServer())
            .post('/auth/login')
            .send({
                senha: senhaTeste,
            })
            .expect(400);
    });

    it('deve rejeitar envio indevido de perfil', async () => {
        await request(app.getHttpServer())
            .post('/auth/login')
            .send({
                email: cliente.email,
                senha: senhaTeste,
                perfil: 'admin',
            })
            .expect(400);
    });

    it('deve aceitar email em maiusculas', async () => {
        await request(app.getHttpServer())
            .post('/auth/login')
            .send({
                email: cliente.email.toUpperCase(),
                senha: senhaTeste,
            })
            .expect(200);
    });

    // PROTECAO JWT

    it('deve permitir acesso com token valido', async () => {
        const token = await realizarLogin(
            cliente.email,
        );

        const resposta = await request(
            app.getHttpServer(),
        )
            .get('/auth/me')
            .set('Authorization', `Bearer ${token}`)
            .expect(200);

        expect(resposta.body.email)
            .toBe(cliente.email);

        expect(resposta.body.perfil)
            .toBe(PerfilUsuario.CLIENTE);

        expect(resposta.body)
            .not.toHaveProperty('senhaHash');
    });

    it('deve rejeitar acesso sem token', async () => {
        await request(app.getHttpServer())
            .get('/auth/me')
            .expect(401);
    });

    it('deve rejeitar token invalido', async () => {
        await request(app.getHttpServer())
            .get('/auth/me')
            .set(
                'Authorization',
                'Bearer token-invalido',
            )
            .expect(401);
    });

    it('deve rejeitar token expirado', async () => {
        const usuario = await usuarioModel
            .findOne({ email: cliente.email })
            .orFail();

        const token = await jwtService.signAsync(
            {
                sub: usuario._id.toString(),
                perfil: usuario.perfil,
            },
            {
                expiresIn: -60,
            },
        );

        await request(app.getHttpServer())
            .get('/auth/me')
            .set('Authorization', `Bearer ${token}`)
            .expect(401);
    });

    it('deve rejeitar assinatura incorreta', async () => {
        const usuario = await usuarioModel
            .findOne({ email: cliente.email })
            .orFail();

        const token = await jwtService.signAsync(
            {
                sub: usuario._id.toString(),
                perfil: usuario.perfil,
            },
            {
                secret: randomBytes(64).toString('hex'),
            },
        );

        await request(app.getHttpServer())
            .get('/auth/me')
            .set('Authorization', `Bearer ${token}`)
            .expect(401);
    });

    it('deve rejeitar conta desativada apos login', async () => {
        const token = await realizarLogin(
            cliente.email,
        );

        await usuarioModel.updateOne(
            { email: cliente.email },
            { ativo: false },
        );

        try {
            await request(app.getHttpServer())
                .get('/auth/me')
                .set('Authorization', `Bearer ${token}`)
                .expect(401);
        } finally {
            await usuarioModel.updateOne(
                { email: cliente.email },
                { ativo: true },
            );
        }
    });

    it('deve rejeitar conta excluida apos login', async () => {
        const senhaHash = await bcrypt.hash(
            senhaTeste,
            4,
        );

        const usuario = await usuarioModel.create({
            nome: 'Usuario Temporario',
            email: 'temporario@example.com',
            senhaHash,
            perfil: PerfilUsuario.CLIENTE,
            ativo: true,
        });

        const token = await realizarLogin(
            usuario.email,
        );

        await usuarioModel.deleteOne({
            _id: usuario._id,
        });

        await request(app.getHttpServer())
            .get('/auth/me')
            .set('Authorization', `Bearer ${token}`)
            .expect(401);
    });

    // AUTORIZACAO POR PERFIL

    it('deve impedir acesso administrativo ao cliente', async () => {
        const token = await realizarLogin(
            cliente.email,
        );

        await request(app.getHttpServer())
            .get('/auth/teste-admin')
            .set('Authorization', `Bearer ${token}`)
            .expect(403);
    });

    it('deve impedir acesso administrativo ao advogado', async () => {
        const token = await realizarLogin(
            advogado.email,
        );

        await request(app.getHttpServer())
            .get('/auth/teste-admin')
            .set('Authorization', `Bearer ${token}`)
            .expect(403);
    });

    it('deve permitir acesso ao administrador', async () => {
        const token = await realizarLogin(
            admin.email,
        );

        const resposta = await request(
            app.getHttpServer(),
        )
            .get('/auth/teste-admin')
            .set('Authorization', `Bearer ${token}`)
            .expect(200);

        expect(resposta.body.mensagem)
            .toBe('Acesso administrativo autorizado.');
    });

    it('deve rejeitar acesso administrativo sem autenticacao', async () => {
        await request(app.getHttpServer())
            .get('/auth/teste-admin')
            .expect(401);
    });
});
