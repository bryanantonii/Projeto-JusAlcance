
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types, Schema as MongooseSchema } from 'mongoose';
import type { HydratedDocument } from 'mongoose';

import { Processo } from './processo.schema.js';

export type MovimentacaoDocument =
  HydratedDocument<Movimentacao>;

@Schema({
  collection: 'movimentacoes',
  timestamps: true,
})
export class Movimentacao {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: Processo.name,
    required: true,
  })
  processoId!: Types.ObjectId;

  @Prop({
    required: true,
    trim: true,
  })
  titulo!: string;

  @Prop({
    required: true,
    trim: true,
  })
  descricao!: string;

  @Prop({
    type: Date,
    required: true,
  })
  dataMovimentacao!: Date;
}

export const MovimentacaoSchema =
  SchemaFactory.createForClass(Movimentacao);

MovimentacaoSchema.index({
  processoId: 1,
  dataMovimentacao: -1,
});
