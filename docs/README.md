# Documentação JusAlcance

Pasta destinada à documentação técnica do projeto.

- Requisitos funcionais.
- Requisitos não funcionais.
- Modelagem do banco de dados.
- Documentação da API.
- Diagramas do sistema.


# Documentação Técnica — JusAlcance

## Introdução

Esta documentação reúne as informações técnicas necessárias
para o desenvolvimento, configuração, manutenção e integração
do projeto JusAlcance.

Seu objetivo é padronizar o desenvolvimento e facilitar a
colaboração entre os integrantes da equipe.

## Índice

- [Arquitetura do sistema](./arquitetura.md)
- [Configuração do ambiente](./configuracao-ambiente.md)
- [Fluxo de trabalho com Git](./fluxo-git.md)
- [Modelagem do banco de dados](./modelagem-banco.md)
- [Contratos da API](./contratos-api.md)
- [Regras de negócio](./regras-de-negocio.md)
- [Guia de testes](./guia-testes.md)
- [Módulo de Advogados](advogados.md)

## Tecnologias

- Angular — Frontend planejado
- Node.js — Ambiente de execução
- NestJS — Backend
- TypeScript — Linguagem de programação
- MongoDB Atlas — Banco de dados
- Mongoose — Integração com o banco
- Swagger — Documentação da API
- Jest e Supertest — Testes automatizados
- Git e GitHub — Versionamento

## Status do projeto

O projeto encontra-se em fase inicial de desenvolvimento.

A infraestrutura do backend, a conexão com o MongoDB Atlas
e a documentação Swagger estão configuradas.

As funcionalidades de negócio estão em planejamento.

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