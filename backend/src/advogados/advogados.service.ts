import {
  Injectable,
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import {
  InjectModel,
  InjectConnection,
} from '@nestjs/mongoose';

import { Model, Types } from 'mongoose';

import type { Connection } from 'mongoose';

import {
  Advogado,
} from '../schemas/advogado.schema.js';

import type {
  AdvogadoDocument,
} from '../schemas/advogado.schema.js';

import {
  Usuario,
  PerfilUsuario,
} from '../schemas/usuario.schema.js';

import { CriarAdvogadoDto } from './dto/criar-advogado.dto.js';
import { AtualizarAdvogadoDto } from './dto/atualizar-advogado.dto.js';
import { FiltrarAdvogadosDto } from './dto/filtrar-advogados.dto.js';

@Injectable()
export class AdvogadosService {
  constructor(
    @InjectModel(Advogado.name)
    private readonly advogadoModel: Model<Advogado>,

    @InjectModel(Usuario.name)
    private readonly usuarioModel: Model<Usuario>,

    @InjectConnection()
    private readonly conexao: Connection,
  ) {}

  async criar(
    usuarioId: string,
    dto: CriarAdvogadoDto,
  ) {
    this.validarId(usuarioId);

    try {
      const advogado =
        await this.advogadoModel.create({
          usuarioId: new Types.ObjectId(usuarioId),
          oab: dto.oab,
          uf: dto.uf,
          especialidades: dto.especialidades,
          descricao: dto.descricao,
          verificado: false,
        });

      return this.formatarPerfil(advogado);
    } catch (erro: unknown) {
      if (
        typeof erro === 'object' &&
        erro !== null &&
        'code' in erro &&
        erro.code === 11000
      ) {
        throw new ConflictException(
          'Usuario ou inscricao profissional ja cadastrada.',
        );
      }

      throw erro;
    }
  }

  async listar(filtros: FiltrarAdvogadosDto) {
    return this.consultarPerfis(true, filtros);
  }

  async listarPendentes() {
    return this.consultarPerfis(false, {});
  }

  async buscarPorId(id: string) {
    this.validarId(id);

    const perfis = await this.consultarPerfis(
      true,
      {},
      id,
    );

    if (!perfis.length) {
      throw new NotFoundException(
        'Advogado nao encontrado.',
      );
    }

    return perfis[0];
  }

  async buscarMeuPerfil(usuarioId: string) {
    this.validarId(usuarioId);

    const advogado =
      await this.advogadoModel.findOne({
        usuarioId: new Types.ObjectId(usuarioId),
      }).exec();

    if (!advogado) {
      throw new NotFoundException(
        'Perfil profissional nao encontrado.',
      );
    }

    return this.formatarPerfil(advogado);
  }

  async atualizarMeuPerfil(
    usuarioId: string,
    dto: AtualizarAdvogadoDto,
  ) {
    this.validarId(usuarioId);

    const alteracoes: AtualizarAdvogadoDto = {};

    if (dto.especialidades !== undefined) {
      alteracoes.especialidades = dto.especialidades;
    }

    if (dto.descricao !== undefined) {
      alteracoes.descricao = dto.descricao;
    }

    if (!Object.keys(alteracoes).length) {
      throw new BadRequestException(
        'Informe os dados que deseja atualizar.',
      );
    }

    const advogado =
      await this.advogadoModel.findOneAndUpdate(
        {
          usuarioId: new Types.ObjectId(usuarioId),
        },
        {
          $set: alteracoes,
        },
        {
          returnDocument: 'after',
          runValidators: true,
        },
      ).exec();

    if (!advogado) {
      throw new NotFoundException(
        'Perfil profissional nao encontrado.',
      );
    }

    return this.formatarPerfil(advogado);
  }

  async verificar(id: string) {
    this.validarId(id);

    return this.conexao.transaction(
      async (session) => {
        const advogado =
          await this.advogadoModel
            .findById(id)
            .session(session)
            .exec();

        if (!advogado) {
          throw new NotFoundException(
            'Advogado nao encontrado.',
          );
        }

        const usuario =
          await this.usuarioModel.findOneAndUpdate(
            {
              _id: advogado.usuarioId,
              ativo: true,
              perfil: {
                $in: [
                  PerfilUsuario.CLIENTE,
                  PerfilUsuario.ADVOGADO,
                ],
              },
            },
            {
              $set: {
                perfil: PerfilUsuario.ADVOGADO,
              },
            },
            {
              returnDocument: 'after',
              session,
            },
          ).exec();

        if (!usuario) {
          throw new ConflictException(
            'Usuario vinculado inativo ou indisponivel.',
          );
        }

        advogado.verificado = true;

        await advogado.save({ session });

        return this.formatarPerfil(advogado);
      },
    );
  }

  private async consultarPerfis(
    verificado: boolean,
    filtros: FiltrarAdvogadosDto,
    id?: string,
  ) {
    const especialidade = filtros.especialidade
      ?.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

    return this.advogadoModel.aggregate([
      {
        $match: {
          verificado,

          ...(id
            ? { _id: new Types.ObjectId(id) }
            : {}),

          ...(filtros.uf
            ? { uf: filtros.uf }
            : {}),

          ...(especialidade
            ? {
                especialidades: {
                  $regex: `^${especialidade}$`,
                  $options: 'i',
                },
              }
            : {}),
        },
      },
      {
        $lookup: {
          from: 'usuarios',
          localField: 'usuarioId',
          foreignField: '_id',
          as: 'usuario',
        },
      },
      {
        $unwind: '$usuario',
      },
      {
        $match: {
          'usuario.ativo': true,

          'usuario.perfil': verificado
            ? PerfilUsuario.ADVOGADO
            : {
                $in: [
                  PerfilUsuario.CLIENTE,
                  PerfilUsuario.ADVOGADO,
                ],
              },
        },
      },
      {
        $sort: {
          'usuario.nome': 1,
          _id: 1,
        },
      },
      {
        $limit: 100,
      },
      {
        $project: {
          _id: 0,
          id: { $toString: '$_id' },
          nome: '$usuario.nome',
          oab: 1,
          uf: 1,
          especialidades: 1,
          descricao: 1,
          verificado: 1,
        },
      },
    ]).exec();
  }

  private validarId(id: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException(
        'Identificador invalido.',
      );
    }
  }

  private formatarPerfil(
    advogado: AdvogadoDocument,
  ) {
    return {
      id: advogado._id.toString(),
      usuarioId: advogado.usuarioId.toString(),
      oab: advogado.oab,
      uf: advogado.uf,
      especialidades: advogado.especialidades,
      descricao: advogado.descricao,
      verificado: advogado.verificado,
    };
  }
}