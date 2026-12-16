import { Module } from '@nestjs/common';

import { UsuariosService } from './usuarios.service.js';
import { UsuariosController } from './usuarios.controller.js';

import { SchemasModule } from '../schemas/schema.modules.js';

@Module({
  imports: [SchemasModule],
  controllers: [UsuariosController],
  providers: [UsuariosService],
  exports: [UsuariosService],
})
export class UsuariosModule {}