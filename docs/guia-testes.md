
# Guia de Testes

## 1. Objetivo

Garantir a qualidade e o funcionamento das
funcionalidades do JusAlcance.

## 2. Ferramentas

- Swagger: testes manuais da API.
- Jest: testes automatizados.
- Supertest: testes de requisições HTTP.

## 3. Testes manuais

Inicie o backend:

    npm run start:dev

Acesse:

http://localhost:3000/docs

Selecione a rota desejada e utilize as opções
Try it out e Execute.

## 4. Testes automatizados

Executar testes unitários:

    npm run test

Executar testes de integração HTTP, quando configurados:

    npm run test:e2e

Verificar cobertura de testes:

    npm run test:cov

Os testes que utilizarem banco de dados deverão utilizar
um ambiente isolado de testes.

## 5. Casos de teste

Cada funcionalidade deverá considerar:

- Dados válidos.
- Dados inválidos.
- Campos obrigatórios ausentes.
- Recursos inexistentes.
- Usuários não autenticados.
- Usuários sem permissão.

## 6. Registro de testes

| ID | Funcionalidade | Resultado esperado | Status |
| --- | --- | --- | --- |
| CT001 | GET / | HTTP 200 e Hello World! | Aprovado |
| CT002 | Cadastro de usuário | Usuário criado | Planejado |
| CT003 | Login válido | Token retornado | Planejado |
| CT004 | Login inválido | Acesso rejeitado | Planejado |
| CT005 | Consulta não autorizada | Acesso negado | Planejado |

## 7. Boas práticas

- Não utilizar dados pessoais reais.
- Não executar testes destrutivos no banco compartilhado.
- Registrar falhas encontradas.
- Corrigir os erros antes da integração.
- Revisar os testes antes de realizar Pull Requests.


## Testes da camada de dados

### Objetivo

Garantir que os schemas, validações, índices,
relacionamentos e operações de persistência do
JusAlcance funcionem conforme a modelagem definida.

### Tecnologias utilizadas

- Jest.
- ts-jest.
- TypeScript.
- Mongoose.
- MongoDB Atlas.

### Estrutura dos arquivos

    backend/
    ├── src/
    │   └── schemas/
    ├── test/
    │   ├── database.spec.ts
    │   └── database.e2e-spec.ts
    ├── jest.config.cjs
    ├── tsconfig.jest.json
    └── .env.test.example

### Testes unitários

Arquivo: backend/test/database.spec.ts

Os testes unitários são executados em memória,
sem estabelecer conexão com o MongoDB Atlas.

São responsáveis por verificar:

- Campos obrigatórios.
- Valores padrão.
- Tipos de dados.
- Formatos de campos.
- Valores permitidos pelos enums.
- Validações personalizadas.
- Normalização de textos.

#### Distribuição dos testes unitários

| Schema | Testes | Aprovados |
| --- | --- | --- |
| Usuários | 7 | 7 |
| Advogados | 6 | 6 |
| Processos | 5 | 5 |
| Movimentações | 3 | 3 |
| Explicações | 3 | 3 |
| Total | 24 | 24 |

### Testes de integração

Arquivo: backend/test/database.e2e-spec.ts

Os testes de integração estabelecem uma conexão
real com o MongoDB Atlas, utilizando um banco
temporário e isolado.

#### Cenários testados

| Cenário | Resultado |
| --- | --- |
| Conexão com o banco isolado | Aprovado |
| Gravação e recuperação de usuários | Aprovado |
| Restrição de e-mails duplicados | Aprovado |
| Validação de cadastros incompletos | Aprovado |
| Proteção do hash nas consultas comuns | Aprovado |
| Restrição de perfis profissionais duplicados | Aprovado |
| Unicidade da combinação OAB e UF | Aprovado |
| Persistência e relacionamento das cinco coleções | Aprovado |
| Restrição de números de processos duplicados | Aprovado |

### Isolamento do banco de testes

Cada execução utiliza um banco temporário com
o prefixo jusalcance_test_ seguido de um
identificador aleatório de 16 caracteres.

Exemplo:

    jusalcance_test_64d8cb118c564073

O identificador reduz a possibilidade de conflitos
entre testes executados por diferentes integrantes.

O nome do banco foi limitado a 31 bytes para
respeitar a restrição observada no MongoDB Atlas.

Os testes utilizam exclusivamente dados fictícios.

Após a execução normal dos testes, o banco temporário
é removido e sua conexão é encerrada.

O banco de desenvolvimento jusalcance não deverá
ser utilizado para operações automatizadas de teste.

### Configuração das variáveis de ambiente

Criar o arquivo backend/.env.test contendo:

    MONGODB_TEST_URI=

A variável deverá receber uma URI de conexão
autorizada para o ambiente de testes.

O arquivo .env.test não deverá ser versionado.

### Comandos disponíveis

#### Executar testes unitários

    npm test

#### Executar testes continuamente

    npm run test:watch

#### Gerar relatório de cobertura

    npm run test:cov

#### Depurar testes

    npm run test:debug

#### Executar testes de integração

    npm run test:e2e

#### Executar todos os testes do banco de dados

    npm run test:database

### Compatibilidade com ESM

O projeto utiliza TypeScript com o padrão NodeNext
e importações compatíveis com módulos ESM.

A execução do Jest utiliza a opção:

    --experimental-vm-modules

A configuração específica do TypeScript para testes
é mantida no arquivo tsconfig.jest.json.

### Resultados registrados

Data: 14/12/2026.

| Categoria | Aprovados | Reprovados |
| --- | --- | --- |
| Testes unitários | 24 | 0 |
| Testes de integração | 9 | 0 |
| Total | 33 | 0 |

Taxa de aprovação: 100%.

### Boas práticas

- Utilizar dados fictícios.
- Isolar o banco de testes.
- Não compartilhar credenciais.
- Testar cenários válidos e inválidos.
- Executar os testes antes de realizar merges.
- Atualizar os testes quando os schemas forem alterados.
- Não confundir taxa de aprovação com cobertura de código.

### Próximas etapas

- Testes dos services.
- Testes dos controllers.
- Testes de autenticação.
- Testes de autorização.
- Testes HTTP com Supertest.
- Testes das regras de negócio.
- Testes de integração com o frontend.

## Testes do módulo de usuários

O módulo de usuários utiliza Jest e Supertest
para validar o cadastro, as regras de negócio,
a segurança das senhas e a persistência dos dados.

### Arquivos de testes

| Arquivo | Categoria | Testes |
| --- | --- | --- |
| criar-usuario.dto.spec.ts | Unitário | 10 |
| usuarios.service.spec.ts | Unitário | 12 |
| usuarios.controller.spec.ts | Unitário | 7 |
| usuarios.e2e-spec.ts | Integração HTTP | 9 |
| Total | | 38 |

### Cenários validados

- Cadastro de usuários válidos.
- Validação dos campos obrigatórios.
- Validação de e-mails e senhas.
- Normalização de nome e e-mail.
- Proteção da senha com bcrypt.
- Prevenção de cadastros duplicados.
- Tratamento do erro 11000 do MongoDB.
- Atribuição automática do perfil cliente.
- Atribuição automática do status ativo.
- Rejeição de campos não autorizados.
- Proteção de informações sensíveis.
- Persistência no MongoDB.
- Respostas HTTP 201, 400 e 409.
- Propagação de exceções.

### Isolamento dos testes

Os testes unitários utilizam mocks para simular
as dependências.

Os testes HTTP utilizam Supertest, NestJS,
Mongoose, bcrypt e MongoDB Atlas.

O banco de integração é temporário e possui
um identificador exclusivo por execução.

### Comandos

npm run test:usuarios
npm run test:usuarios:e2e
npm run test:validacao

### Resultados acumulados

| Categoria | Aprovados |
| --- | --- |
| Testes unitários dos schemas | 24/24 |
| Integração do banco de dados | 9/9 |
| Testes unitários de usuários | 29/29 |
| Integração HTTP de usuários | 9/9 |
| Total automatizado | 71/71 |

Testes manuais de cadastro: 9/9 aprovados.

Os resultados representam os cenários testados
e não garantem a ausência de todas as falhas.

## Testes do módulo de Advogados

O módulo possui 92 testes automatizados distribuídos entre:

- 29 testes de DTOs.
- 25 testes do Service.
- 14 testes do Controller.
- 24 testes de integração E2E.

Também foram realizados 26 cenários de validação manual
utilizando o Swagger.

### Comandos

    npm run test:advogados
    npm run test:advogados:e2e
    npm run test:validacao

### Isolamento dos testes E2E

Os testes utilizam um banco temporário com nome iniciado
por jusalcance_test_.

O banco temporário é removido após a execução da suíte.

### Validação geral — 18/12/2026

- Suítes aprovadas: 16.
- Testes automatizados aprovados: 237.
- Testes reprovados: 0.
- Tempo de execução: 61,078 segundos.
- Build: aprovado.

O teste de rollback gera intencionalmente uma falha
durante a aprovação para verificar se a transação
reverte as alterações realizadas.