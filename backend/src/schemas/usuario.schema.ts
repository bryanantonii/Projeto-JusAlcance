
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import type { HydratedDocument } from 'mongoose';

export type UsuarioDocument = HydratedDocument<Usuario>;

export enum PerfilUsuario {
  CLIENTE = 'cliente',
  ADVOGADO = 'advogado',
  ADMIN = 'admin',
}

@Schema({
  collection: 'usuarios',
  timestamps: true,
})
export class Usuario {
  @Prop({
    required: true,
    trim: true,
  })
  nome!: string;

  @Prop({
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  })
  email!: string;

  @Prop({
    required: true,
    select: false,
  })
  senhaHash!: string;

  @Prop({
    type: String,
    enum: PerfilUsuario,
    default: PerfilUsuario.CLIENTE,
    required: true,
  })
  perfil!: PerfilUsuario;

  @Prop({
    type: Boolean,
    default: true,
    required: true,
  })
  ativo!: boolean;
}

export const UsuarioSchema =
  SchemaFactory.createForClass(Usuario);
