
# Arquitetura do Sistema

## 1. Visão geral

O JusAlcance é uma aplicação web destinada a facilitar
o acompanhamento de processos e a compreensão de
informações jurídicas.

O sistema utiliza uma arquitetura cliente-servidor,
separada em frontend, backend e banco de dados.

## 2. Frontend

Tecnologia planejada: Angular.

Responsabilidades:

- Apresentar a interface do sistema.
- Receber informações dos usuários.
- Exibir processos e movimentações.
- Enviar requisições HTTP ao backend.

Porta prevista para desenvolvimento: 4200.

## 3. Backend

Tecnologias:

- Node.js
- NestJS
- TypeScript

Responsabilidades:

- Receber requisições HTTP.
- Validar dados.
- Executar regras de negócio.
- Gerenciar autenticação e autorização.
- Comunicar-se com o banco de dados.

Porta padrão: 3000.

## 4. Banco de dados

Tecnologias:

- MongoDB Atlas
- Mongoose

O banco de dados será responsável pelo armazenamento
das informações da aplicação.

A comunicação com o MongoDB ocorre exclusivamente
através do backend.

## 5. Organização do backend

- Modules: organizam as funcionalidades.
- Controllers: recebem requisições HTTP.
- Services: executam regras de negócio.
- DTOs: definem e validam os dados recebidos.
- Schemas: definem a estrutura dos documentos no MongoDB.

## 6. Comunicação

O frontend e o backend se comunicarão através de
requisições HTTP, seguindo o padrão de uma API REST.

Os dados serão transmitidos principalmente no formato JSON.

## 7. Segurança

- Credenciais armazenadas em variáveis de ambiente.
- Validação global dos dados recebidos.
- CORS configurado para o frontend local.
- Autenticação JWT planejada.
- Armazenamento de senhas com hash planejado.
- Controle de acesso por perfil planejado.

## 8. Documentação da API

A documentação interativa utiliza Swagger.

Endereço local:

http://localhost:3000/docs

## 9. Status

Implementado:

- Estrutura inicial do NestJS.
- Conexão com MongoDB Atlas.
- Configuração de variáveis de ambiente.
- CORS.
- ValidationPipe global.
- Swagger.

Em planejamento:

- Frontend.
- Módulos de negócio.
- Autenticação e autorização.
- Integração completa do sistema.


## Camada de acesso aos dados

A camada de dados do JusAlcance utiliza MongoDB Atlas
em conjunto com o Mongoose e o NestJS.

Os schemas foram centralizados em uma estrutura
compartilhada para padronizar os modelos utilizados
pelos módulos de negócio.

### Estrutura

    backend/src/
    ├── schemas/
    │   ├── usuario.schema.ts
    │   ├── advogado.schema.ts
    │   ├── processo.schema.ts
    │   ├── movimentacao.schema.ts
    │   ├── explicacao.schema.ts
    │   └── schemas.module.ts
    ├── app.module.ts
    └── main.ts

### Responsabilidades

| Arquivo | Responsabilidade |
| --- | --- |
| usuario.schema.ts | Estrutura das contas de usuários |
| advogado.schema.ts | Estrutura dos perfis profissionais |
| processo.schema.ts | Estrutura dos processos |
| movimentacao.schema.ts | Histórico processual |
| explicacao.schema.ts | Explicações jurídicas simplificadas |
| schemas.module.ts | Registro e disponibilização dos modelos |

### SchemasModule

O SchemasModule é responsável pelo registro
centralizado dos cinco modelos através do
MongooseModule.forFeature().

O módulo exporta o MongooseModule, permitindo
que os futuros módulos de negócio tenham acesso
aos modelos registrados.

### Conexão com o banco

A conexão principal é estabelecida no AppModule
através do MongooseModule.forRootAsync().

As credenciais são recuperadas pelo ConfigService
a partir das variáveis de ambiente.

### Fluxo da arquitetura

    Aplicação NestJS
          |
       AppModule
          |
      SchemasModule
          |
        Mongoose
          |
      MongoDB Atlas

### Relacionamentos

Os relacionamentos são definidos através de ObjectId
e referências entre os modelos.

As verificações de existência dos documentos
referenciados serão implementadas nos services
dos módulos de negócio.

### Estratégia de testes

A camada de dados possui testes unitários e
testes de integração utilizando Jest.

Foram aprovados:

- 24 testes unitários.
- 9 testes de integração.
- 33 testes automatizados no total.

Os testes de integração utilizam um banco
temporário separado do banco de desenvolvimento.

## Módulo de usuários

O UsuariosModule representa o primeiro módulo
de negócio implementado no JusAlcance.

### Componentes

- UsuariosModule: organização das dependências.
- UsuariosController: recebimento das requisições HTTP.
- UsuariosService: execução das regras de negócio.
- CriarUsuarioDto: validação dos dados de cadastro.
- SchemasModule: disponibilização dos modelos do banco.
- UsuarioSchema: estrutura e validação dos documentos.

### Estrutura

backend/src/usuarios/
├── dto/
│   ├── criar-usuario.dto.ts
│   └── criar-usuario.dto.spec.ts
├── usuarios.module.ts
├── usuarios.controller.ts
├── usuarios.controller.spec.ts
├── usuarios.service.ts
└── usuarios.service.spec.ts

### Fluxo de cadastro

1. Recebimento da requisição POST /usuarios.
2. Validação dos dados pelo ValidationPipe e DTO.
3. Encaminhamento ao UsuariosController.
4. Execução das regras pelo UsuariosService.
5. Geração do hash da senha com bcrypt.
6. Persistência através do Mongoose.
7. Retorno da resposta HTTP sem dados sensíveis.

### Integração com outros módulos

O UsuariosService é exportado pelo UsuariosModule,
permitindo sua utilização por outros módulos.

A próxima integração planejada será com o AuthModule,
responsável pela autenticação dos usuários.