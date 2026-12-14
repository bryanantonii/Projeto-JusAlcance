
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
