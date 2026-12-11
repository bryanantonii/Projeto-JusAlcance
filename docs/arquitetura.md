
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
