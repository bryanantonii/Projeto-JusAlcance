import { ApiPropertyOptional } from '@nestjs/swagger';

import {
  IsString,
  IsIn,
  MinLength,
  MaxLength,
  ValidateIf,
} from 'class-validator';

import { Transform } from 'class-transformer';

import { UFS_BRASIL } from './criar-advogado.dto.js';

export class FiltrarAdvogadosDto {
  @ApiPropertyOptional({
    example: 'RS',
    enum: UFS_BRASIL,
  })
  @ValidateIf((_obj, value) => value !== undefined)
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.trim().toUpperCase()
      : value,
  )
  @IsIn(UFS_BRASIL)
  uf?: string;

  @ApiPropertyOptional({
    example: 'Direito Civil',
  })
  @ValidateIf((_obj, value) => value !== undefined)
  @Transform(({ value }) =>
    typeof value === 'string'
      ? value.trim()
      : value,
  )
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  especialidade?: string;
}