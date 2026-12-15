
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types, Schema as MongooseSchema } from 'mongoose';
import type { HydratedDocument } from 'mongoose';

import { Movimentacao } from './movimentacao.schema.js';

export type ExplicacaoDocument =
  HydratedDocument<Explicacao>;

@Schema({
  collection: 'explicacoes',
  timestamps: true,
})
export class Explicacao {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: Movimentacao.name,
    required: true,
    index: true,
  })
  movimentacaoId!: Types.ObjectId;

  @Prop({
    required: true,
    trim: true,
  })
  textoOriginal!: string;

  @Prop({
    required: true,
    trim: true,
  })
  textoSimplificado!: string;

  @Prop({
    type: Boolean,
    default: false,
    required: true,
  })
  revisado!: boolean;
}

export const ExplicacaoSchema =
  SchemaFactory.createForClass(Explicacao);
