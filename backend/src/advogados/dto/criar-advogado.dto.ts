import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import {
  IsString,
  IsArray,
  IsIn,
  Matches,
  MinLength,
  MaxLength,
  ArrayMinSize,
  ArrayMaxSize,
  ArrayUnique,
  ValidateIf,
} from 'class-validator';

import { Transform } from 'class-transformer';

export const UFS_BRASIL = [
  'AC', 'AL', 'AP', 'AM', 'BA',
  'CE', 'DF', 'ES', 'GO', 'MA',
  'MT', 'MS', 'MG', 'PA', 'PB',
  'PR', 'PE', 'PI', 'RJ', 'RN',
  'RS', 'RO', 'RR', 'SC', 'SP',
  'SE', 'TO',
];

export class CriarAdvogadoDto {
  @ApiProperty({
    example: '123456',
    description: 'Numero de inscricao profissional na OAB',
  })
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.trim().toUpperCase()
      : value,
  )
  @IsString()
  @MinLength(1)
  @MaxLength(20)
  @Matches(/^[0-9]+[A-Z]?$/, {
    message: 'Informe um numero de OAB valido.',
  })
  oab!: string;

  @ApiProperty({
    example: 'RS',
    enum: UFS_BRASIL,
  })
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.trim().toUpperCase()
      : value,
  )
  @IsIn(UFS_BRASIL, {
    message: 'Informe uma UF valida.',
  })
  uf!: string;

  @ApiProperty({
    example: [
      'Direito Civil',
      'Direito Trabalhista',
    ],
    type: [String],
  })
  @Transform(({ value }) =>
    Array.isArray(value)
      ? value.map((item) =>
          typeof item === 'string'
            ? item.trim()
            : item,
        )
      : value,
  )
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(10)
  @ArrayUnique()
  @IsString({ each: true })
  @MinLength(2, { each: true })
  @MaxLength(80, { each: true })
  especialidades!: string[];

  @ApiPropertyOptional({
    example: 'Advogado com atuacao em Direito Civil.',
  })
  @ValidateIf((_obj, value) => value !== undefined)
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.trim()
      : value,
  )
  @IsString()
  @MaxLength(1000)
  descricao?: string;
}