
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types, Schema as MongooseSchema } from 'mongoose';
import type { HydratedDocument } from 'mongoose';

import { Usuario } from './usuario.schema.js';

export type AdvogadoDocument = HydratedDocument<Advogado>;

@Schema({
  collection: 'advogados',
  timestamps: true,
})
export class Advogado {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: Usuario.name,
    required: true,
    unique: true,
  })
  usuarioId!: Types.ObjectId;

  @Prop({
    required: true,
    trim: true,
  })
  oab!: string;

  @Prop({
    required: true,
    uppercase: true,
    trim: true,
    match: /^[A-Z]{2}$/,
  })
  uf!: string;

  @Prop({
    type: [String],
    required: true,
    validate: {
      validator: (valor: string[]) => valor.length > 0,
      message: 'Informe pelo menos uma especialidade.',
    },
  })
  especialidades!: string[];

  @Prop({
    trim: true,
  })
  descricao?: string;

  @Prop({
    type: Boolean,
    default: false,
    required: true,
  })
  verificado!: boolean;
}

export const AdvogadoSchema =
  SchemaFactory.createForClass(Advogado);

AdvogadoSchema.index(
  { oab: 1, uf: 1 },
  { unique: true },
);
