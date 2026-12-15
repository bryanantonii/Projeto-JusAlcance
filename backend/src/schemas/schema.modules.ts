
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import {
  Usuario,
  UsuarioSchema,
} from './usuario.schema.js';

import {
  Advogado,
  AdvogadoSchema,
} from './advogado.schema.js';

import {
  Processo,
  ProcessoSchema,
} from './processo.schema.js';

import {
  Movimentacao,
  MovimentacaoSchema,
} from './movimentacao.schema.js';

import {
  Explicacao,
  ExplicacaoSchema,
} from './explicacao.schema.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Usuario.name,
        schema: UsuarioSchema,
      },
      {
        name: Advogado.name,
        schema: AdvogadoSchema,
      },
      {
        name: Processo.name,
        schema: ProcessoSchema,
      },
      {
        name: Movimentacao.name,
        schema: MovimentacaoSchema,
      },
      {
        name: Explicacao.name,
        schema: ExplicacaoSchema,
      },
    ]),
  ],
  exports: [MongooseModule],
})
export class SchemasModule {}
