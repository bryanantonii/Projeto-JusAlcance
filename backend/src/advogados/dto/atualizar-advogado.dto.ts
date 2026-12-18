import { ApiPropertyOptional } from '@nestjs/swagger';

import {
  IsString,
  IsArray,
  MinLength,
  MaxLength,
  ArrayMinSize,
  ArrayMaxSize,
  ArrayUnique,
  ValidateIf,
} from 'class-validator';

import { Transform } from 'class-transformer';

export class AtualizarAdvogadoDto {
  @ApiPropertyOptional({
    example: [
      'Direito Civil',
      'Direito de Familia',
    ],
    type: [String],
  })
  @ValidateIf((_obj, value) => value !== undefined)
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
  especialidades?: string[];

  @ApiPropertyOptional({
    example: 'Especialista em Direito Civil e de Familia.',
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