import 'reflect-metadata';

import {
  describe,
  it,
  expect,
} from '@jest/globals';

import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

import { CriarAdvogadoDto } from './criar-advogado.dto.js';
import { AtualizarAdvogadoDto } from './atualizar-advogado.dto.js';
import { FiltrarAdvogadosDto } from './filtrar-advogados.dto.js';

const dadosValidos = {
  oab: '99999999',
  uf: 'RS',
  especialidades: ['Direito Civil'],
  descricao: 'Advogado ficticio para testes.',
};

async function validar(dto: object) {
  return validate(dto, {
    whitelist: true,
    forbidNonWhitelisted: true,
  });
}

describe('CriarAdvogadoDto', () => {
  it('deve aceitar dados validos', async () => {
    const dto = plainToInstance(
      CriarAdvogadoDto,
      dadosValidos,
    );

    const erros = await validar(dto);

    expect(erros).toHaveLength(0);
  });

  it('deve normalizar a UF para maiusculas', async () => {
    const dto = plainToInstance(
      CriarAdvogadoDto,
      {
        ...dadosValidos,
        uf: ' rs ',
      },
    );

    expect(await validar(dto)).toHaveLength(0);
    expect(dto.uf).toBe('RS');
  });

  it('deve remover espacos da OAB', async () => {
    const dto = plainToInstance(
      CriarAdvogadoDto,
      {
        ...dadosValidos,
        oab: ' 99999999 ',
      },
    );

    expect(await validar(dto)).toHaveLength(0);
    expect(dto.oab).toBe('99999999');
  });

  it('deve normalizar as especialidades', async () => {
    const dto = plainToInstance(
      CriarAdvogadoDto,
      {
        ...dadosValidos,
        especialidades: [' Direito Civil '],
      },
    );

    expect(await validar(dto)).toHaveLength(0);
    expect(dto.especialidades).toEqual([
      'Direito Civil',
    ]);
  });

  it('deve aceitar cadastro sem descricao', async () => {
    const dto = plainToInstance(
      CriarAdvogadoDto,
      {
        oab: dadosValidos.oab,
        uf: dadosValidos.uf,
        especialidades: dadosValidos.especialidades,
      },
    );

    expect(await validar(dto)).toHaveLength(0);
  });

  it('deve rejeitar uma OAB invalida', async () => {
    const dto = plainToInstance(
      CriarAdvogadoDto,
      {
        ...dadosValidos,
        oab: 'ABC',
      },
    );

    const erros = await validar(dto);

    expect(erros).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          property: 'oab',
        }),
      ]),
    );
  });

  it('deve rejeitar uma UF invalida', async () => {
    const dto = plainToInstance(
      CriarAdvogadoDto,
      {
        ...dadosValidos,
        uf: 'XX',
      },
    );

    expect(await validar(dto)).not.toHaveLength(0);
  });

  it('deve exigir pelo menos uma especialidade', async () => {
    const dto = plainToInstance(
      CriarAdvogadoDto,
      {
        ...dadosValidos,
        especialidades: [],
      },
    );

    expect(await validar(dto)).not.toHaveLength(0);
  });

  it('deve rejeitar especialidades duplicadas', async () => {
    const dto = plainToInstance(
      CriarAdvogadoDto,
      {
        ...dadosValidos,
        especialidades: [
          'Direito Civil',
          'Direito Civil',
        ],
      },
    );

    expect(await validar(dto)).not.toHaveLength(0);
  });

  it('deve rejeitar especialidades vazias', async () => {
    const dto = plainToInstance(
      CriarAdvogadoDto,
      {
        ...dadosValidos,
        especialidades: ['   '],
      },
    );

    expect(await validar(dto)).not.toHaveLength(0);
  });

  it('deve rejeitar campos obrigatorios ausentes', async () => {
    const dto = plainToInstance(
      CriarAdvogadoDto,
      {},
    );

    const erros = await validar(dto);

    expect(erros.map((erro) => erro.property))
      .toEqual(
        expect.arrayContaining([
          'oab',
          'uf',
          'especialidades',
        ]),
      );
  });

  it('deve rejeitar descricao acima do limite', async () => {
    const dto = plainToInstance(
      CriarAdvogadoDto,
      {
        ...dadosValidos,
        descricao: 'A'.repeat(1001),
      },
    );

    expect(await validar(dto)).not.toHaveLength(0);
  });

  it('deve rejeitar tentativa de autoverificacao', async () => {
    const dto = plainToInstance(
      CriarAdvogadoDto,
      {
        ...dadosValidos,
        verificado: true,
      },
    );

    expect(await validar(dto)).not.toHaveLength(0);
  });

  it('deve rejeitar envio manual do usuarioId', async () => {
    const dto = plainToInstance(
      CriarAdvogadoDto,
      {
        ...dadosValidos,
        usuarioId: '000000000000000000000001',
      },
    );

    expect(await validar(dto)).not.toHaveLength(0);
  });

  it('deve rejeitar definicao manual do perfil', async () => {
    const dto = plainToInstance(
      CriarAdvogadoDto,
      {
        ...dadosValidos,
        perfil: 'admin',
      },
    );

    expect(await validar(dto)).not.toHaveLength(0);
  });
});

describe('AtualizarAdvogadoDto', () => {
  it('deve aceitar atualizacao da descricao', async () => {
    const dto = plainToInstance(
      AtualizarAdvogadoDto,
      {
        descricao: 'Nova descricao profissional.',
      },
    );

    expect(await validar(dto)).toHaveLength(0);
  });

  it('deve aceitar atualizacao das especialidades', async () => {
    const dto = plainToInstance(
      AtualizarAdvogadoDto,
      {
        especialidades: ['Direito de Familia'],
      },
    );

    expect(await validar(dto)).toHaveLength(0);
  });

  it('deve rejeitar especialidades vazias', async () => {
    const dto = plainToInstance(
      AtualizarAdvogadoDto,
      {
        especialidades: [],
      },
    );

    expect(await validar(dto)).not.toHaveLength(0);
  });

  it('deve rejeitar descricao nula', async () => {
    const dto = plainToInstance(
      AtualizarAdvogadoDto,
      {
        descricao: null,
      },
    );

    expect(await validar(dto)).not.toHaveLength(0);
  });

  it('deve rejeitar alteracao da OAB', async () => {
    const dto = plainToInstance(
      AtualizarAdvogadoDto,
      {
        oab: '123456',
      },
    );

    expect(await validar(dto)).not.toHaveLength(0);
  });

  it('deve rejeitar alteracao da UF', async () => {
    const dto = plainToInstance(
      AtualizarAdvogadoDto,
      {
        uf: 'SP',
      },
    );

    expect(await validar(dto)).not.toHaveLength(0);
  });

  it('deve rejeitar alteracao da verificacao', async () => {
    const dto = plainToInstance(
      AtualizarAdvogadoDto,
      {
        verificado: true,
      },
    );

    expect(await validar(dto)).not.toHaveLength(0);
  });
});

describe('FiltrarAdvogadosDto', () => {
  it('deve permitir consultas sem filtros', async () => {
    const dto = plainToInstance(
      FiltrarAdvogadosDto,
      {},
    );

    expect(await validar(dto)).toHaveLength(0);
  });

  it('deve aceitar uma UF valida', async () => {
    const dto = plainToInstance(
      FiltrarAdvogadosDto,
      {
        uf: 'RS',
      },
    );

    expect(await validar(dto)).toHaveLength(0);
  });

  it('deve normalizar a UF', async () => {
    const dto = plainToInstance(
      FiltrarAdvogadosDto,
      {
        uf: ' rs ',
      },
    );

    expect(await validar(dto)).toHaveLength(0);
    expect(dto.uf).toBe('RS');
  });

  it('deve rejeitar uma UF invalida', async () => {
    const dto = plainToInstance(
      FiltrarAdvogadosDto,
      {
        uf: 'XX',
      },
    );

    expect(await validar(dto)).not.toHaveLength(0);
  });

  it('deve aceitar filtro por especialidade', async () => {
    const dto = plainToInstance(
      FiltrarAdvogadosDto,
      {
        especialidade: 'Direito Civil',
      },
    );

    expect(await validar(dto)).toHaveLength(0);
  });

  it('deve rejeitar especialidade vazia', async () => {
    const dto = plainToInstance(
      FiltrarAdvogadosDto,
      {
        especialidade: '   ',
      },
    );

    expect(await validar(dto)).not.toHaveLength(0);
  });

  it('deve rejeitar filtros desconhecidos', async () => {
    const dto = plainToInstance(
      FiltrarAdvogadosDto,
      {
        verificado: false,
      },
    );

    expect(await validar(dto)).not.toHaveLength(0);
  });
});