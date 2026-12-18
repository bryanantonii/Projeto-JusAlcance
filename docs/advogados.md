# Módulo de Advogados

## 1. Objetivo

Permitir o cadastro, gerenciamento, verificação e busca
de perfis profissionais de advogados no JusAlcance.

O módulo facilita a localização de profissionais e
centraliza informações sobre suas áreas de atuação.

## 2. Tecnologias utilizadas

- NestJS
- TypeScript
- MongoDB
- Mongoose
- JWT
- Class Validator
- Class Transformer
- Swagger
- Jest
- Supertest

## 3. Estrutura do módulo

- AdvogadosModule: organização das dependências.
- AdvogadosController: disponibilização das rotas HTTP.
- AdvogadosService: implementação das regras de negócio.
- CriarAdvogadoDto: validação do cadastro profissional.
- AtualizarAdvogadoDto: validação das atualizações.
- FiltrarAdvogadosDto: validação dos filtros de consulta.
- Arquivos spec.ts: testes unitários.
- advogados.e2e-spec.ts: testes de integração.

## 4. Funcionalidades

- Solicitação de cadastro profissional.
- Vinculação do advogado ao usuário autenticado.
- Validação do formato de OAB e UF.
- Cadastro de especialidades.
- Atualização do perfil profissional.
- Listagem de advogados verificados.
- Filtragem por UF e especialidade.
- Consulta individual de advogado.
- Listagem administrativa de cadastros pendentes.
- Aprovação administrativa de perfis profissionais.

## 5. Rotas da API

| Método | Rota | Permissão |
|---|---|---|
| POST | /advogados | Cliente autenticado |
| GET | /advogados | Público |
| GET | /advogados/pendentes | Administrador |
| GET | /advogados/me | Cliente ou advogado |
| GET | /advogados/:id | Público |
| PATCH | /advogados/me | Cliente ou advogado |
| PATCH | /advogados/:id/verificar | Administrador |

## 6. Regras de negócio

- Cada usuário pode possuir somente um perfil profissional.
- A combinação de OAB e UF deve ser única.
- O cadastro exige pelo menos uma especialidade.
- Todo perfil profissional começa como não verificado.
- O usuário não pode aprovar seu próprio cadastro.
- Apenas administradores podem realizar a aprovação.
- Perfis pendentes não aparecem nas buscas públicas.
- Usuários inativos não aparecem nas buscas públicas.
- A OAB e a UF não podem ser alteradas pela rota de
  atualização do próprio perfil.
- O usuário pode atualizar suas especialidades e descrição.
- Informações sensíveis não são retornadas nas consultas
  públicas.

## 7. Processo de verificação

1. O usuário realiza o cadastro como cliente.
2. Solicita a criação de um perfil profissional.
3. O perfil permanece aguardando verificação.
4. O administrador analisa o cadastro.
5. Após a aprovação, o perfil do usuário passa para advogado.
6. O cadastro profissional recebe verificado igual a true.
7. O advogado passa a aparecer nas consultas públicas.

A aprovação implementada corresponde ao fluxo acadêmico
do MVP. Não existe integração de verificação automática
com a base oficial da OAB.

## 8. Consistência dos dados

A aprovação administrativa utiliza uma transação MongoDB.

A alteração do perfil do usuário e a verificação do
cadastro profissional devem ocorrer conjuntamente.

Em caso de falha, a transação é revertida para preservar
a consistência entre as coleções usuarios e advogados.

O comportamento de rollback foi validado por teste E2E.

## 9. Testes realizados

| Categoria | Testes aprovados |
|---|---:|
| DTOs | 29 |
| Service | 25 |
| Controller | 14 |
| Integração E2E | 24 |
| Total automatizado | 92 |
| Validação manual | 26 |

## 10. Executar os testes

Testes unitários:

    npm run test:advogados

Testes de integração:

    npm run test:advogados:e2e

Validação geral:

    npm run test:validacao

Compilação:

    npm run build

## 11. Melhorias futuras

- Paginação da busca de advogados.
- Procedimento de verificação profissional real.
- Revogação administrativa de verificações.
- Registro de auditoria das aprovações.
- Integração com o frontend Angular.

## 12. Status

Módulo implementado e validado por testes manuais,
unitários e de integração.