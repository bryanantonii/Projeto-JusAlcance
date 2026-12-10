
import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AppService } from './app.service.js';

@ApiTags('Sistema')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiOperation({
    summary: 'Verificar disponibilidade da API',
  })
  @ApiResponse({
    status: 200,
    description: 'API funcionando corretamente.',
  })
  getHello(): string {
    return this.appService.getHello();
  }
}
