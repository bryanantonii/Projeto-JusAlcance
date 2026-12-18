import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AdvogadosController } from './advogados.controller.js';
import { AdvogadosService } from './advogados.service.js';

import {
  Advogado,
  AdvogadoSchema,
} from '../schemas/advogado.schema.js';

import {
  Usuario,
  UsuarioSchema,
} from '../schemas/usuario.schema.js';

import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Advogado.name,
        schema: AdvogadoSchema,
      },
      {
        name: Usuario.name,
        schema: UsuarioSchema,
      },
    ]),
    AuthModule,
  ],

  controllers: [
    AdvogadosController,
  ],

  providers: [
    AdvogadosService,
  ],

  exports: [
    AdvogadosService,
  ],
})
export class AdvogadosModule {}