
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types, Schema as MongooseSchema } from 'mongoose';
import type { HydratedDocument } from 'mongoose';

import { Usuario } from './usuario.schema.js';
import { Advogado } from './advogado.schema.js';

export type ProcessoDocument = HydratedDocument<Processo>;

export enum StatusProcesso {
  EM_ANDAMENTO = 'em_andamento',
  SUSPENSO = 'suspenso',
  ENCERRADO = 'encerrado',
}

@Schema({
  collection: 'processos',
  timestamps: true,
})
export class Processo {
  @Prop({
    required: true,
    unique: true,
    trim: true,
  })
  numeroProcesso!: string;

  @Prop({
    required: true,
    trim: true,
  })
  titulo!: string;

  @Prop({
    trim: true,
  })
  descricao?: string;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: Usuario.name,
    required: true,
    index: true,
  })
  clienteId!: Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: Advogado.name,
    required: true,
    index: true,
  })
  advogadoId!: Types.ObjectId;

  @Prop({
    type: String,
    enum: StatusProcesso,
    default: StatusProcesso.EM_ANDAMENTO,
    required: true,
  })
  status!: StatusProcesso;

  @Prop({
    trim: true,
  })
  tribunal?: string;
}

export const ProcessoSchema =
  SchemaFactory.createForClass(Processo);
