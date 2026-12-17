import {
  Injectable,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

import { isValidObjectId } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import type { Model } from 'mongoose';

import * as bcrypt from 'bcrypt';

import {
  Usuario,
  PerfilUsuario,
} from '../schemas/usuario.schema.js';

import { CriarUsuarioDto } from './dto/criar-usuario.dto.js';

@Injectable()
export class UsuariosService {
  constructor(
    @InjectModel(Usuario.name)
    private readonly usuarioModel: Model<Usuario>,
  ) { }

  async criar(dto: CriarUsuarioDto) {
    const nome = dto.nome.trim();
    const email = dto.email.trim().toLowerCase();

    if (nome.length < 3) {
      throw new BadRequestException(
        'O nome deve possuir pelo menos 3 caracteres.',
      );
    }

    if (Buffer.byteLength(dto.senha, 'utf8') > 72) {
      throw new BadRequestException(
        'A senha não pode ultrapassar 72 bytes.',
      );
    }

    const usuarioExistente = await this.usuarioModel
      .findOne({ email })
      .exec();

    if (usuarioExistente) {
      throw new ConflictException(
        'Este e-mail já está cadastrado.',
      );
    }

    const senhaHash = await bcrypt.hash(dto.senha, 12);

    try {
      const usuario = await this.usuarioModel.create({
        nome,
        email,
        senhaHash,
        perfil: PerfilUsuario.CLIENTE,
        ativo: true,
      });

      return {
        id: usuario._id.toString(),
        nome: usuario.nome,
        email: usuario.email,
        perfil: usuario.perfil,
        ativo: usuario.ativo,
      };
    } catch (erro: unknown) {
      if (
        typeof erro === 'object' &&
        erro !== null &&
        'code' in erro &&
        erro.code === 11000
      ) {
        throw new ConflictException(
          'Este e-mail já está cadastrado.',
        );
      }

      throw erro;
    }
  }
  async buscarPorEmailParaAutenticacao(email: string) {
    return this.usuarioModel
      .findOne({
        email: email.trim().toLowerCase(),
      })
      .select('+senhaHash')
      .exec();
  }

  async buscarPorId(id: string) {
    if (!isValidObjectId(id)) {
      return null;
    }

    return this.usuarioModel
      .findById(id)
      .select('nome email perfil ativo')
      .exec();
  }

}