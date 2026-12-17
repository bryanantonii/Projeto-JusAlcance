# Autenticação e autorização — JusAlcance

## 1. Objetivo

O módulo de autenticação é responsável por identificar os usuários do JusAlcance, validar suas credenciais e controlar o acesso aos recursos protegidos da aplicação.

## 2. Tecnologias utilizadas

- NestJS
- TypeScript
- Passport
- Passport JWT
- JSON Web Token (JWT)
- bcrypt
- MongoDB e Mongoose
- Class Validator
- Swagger
- Jest
- Supertest

## 3. Funcionalidades implementadas

- Autenticação por e-mail e senha.
- Verificação de senhas com bcrypt.
- Geração de tokens JWT.
- Validação da assinatura e expiração dos tokens.
- Verificação da existência e situação da conta.
- Proteção de rotas com JwtAuthGuard.
- Controle de permissões com RolesGuard.
- Identificação do usuário autenticado com o decorator UsuarioAtual.
- Documentação da autenticação no Swagger.

## 4. Endpoints

| Método | Rota | Autenticação | Finalidade |
|---|---|---|---|
| POST | /usuarios | Não | Cadastro de clientes |
| POST | /auth/login | Não | Autenticação e geração de token |
| GET | /auth/me | Sim | Consulta do usuário autenticado |

## 5. Perfis de usuário

O sistema possui três perfis:

- Cliente: acesso aos recursos destinados aos clientes.
- Advogado: acesso aos recursos profissionais autorizados.
- Administrador: acesso aos recursos administrativos autorizados.

O cadastro público cria exclusivamente usuários com o perfil cliente.

As permissões específicas de cada módulo serão implementadas conforme suas regras de negócio, incluindo a verificação de vínculos com processos judiciais.

## 6. Fluxo de autenticação

1. O usuário informa seu e-mail e senha.
2. O LoginDto valida os dados recebidos.
3. O AuthService consulta o usuário no banco.
4. O bcrypt verifica a senha.
5. O sistema verifica se a conta está ativa.
6. O JwtService gera um token de acesso.
7. O usuário utiliza o token para acessar rotas protegidas.
8. A JwtStrategy valida o token e consulta a situação atual do usuário.
9. O RolesGuard verifica as permissões quando exigidas pela rota.

## 7. Variáveis de ambiente

| Variável | Finalidade |
|---|---|
| JWT_SECRET | Chave secreta de assinatura dos tokens |
| JWT_EXPIRES_IN | Validade do token em segundos |
| MONGODB_URI | Conexão com o banco de desenvolvimento |
| MONGODB_TEST_URI | Conexão utilizada nos testes de integração |

A validade inicial do token é de 3600 segundos, equivalente a uma hora.

As credenciais reais não devem ser versionadas no Git.

## 8. Respostas HTTP

| Código | Significado |
|---|---|
| 200 | Operação realizada com sucesso |
| 400 | Dados de entrada inválidos |
| 401 | Credenciais inválidas ou ausência de autenticação válida |
| 403 | Usuário autenticado sem a permissão necessária |

## 9. Testes automatizados

| Componente | Testes aprovados |
|---|---:|
| RolesGuard | 8 |
| LoginDto | 11 |
| AuthService | 14 |
| AuthController | 11 |
| JWT Strategy | 10 |
| Autenticação E2E | 20 |
| Total | 74 |

Os testes de integração utilizam um banco temporário isolado, usuários fictícios e uma chave JWT exclusiva para cada execução.

Os cenários incluem credenciais inválidas, contas inativas, tokens expirados, assinaturas incorretas e controle de acesso por perfil.

## 10. Segurança

- As senhas são armazenadas como hashes.
- Informações sensíveis não são retornadas nas respostas de autenticação.
- Tokens inválidos ou expirados são rejeitados.
- Contas desativadas ou excluídas não podem acessar rotas protegidas.
- O perfil atual é consultado no banco durante a autenticação das requisições protegidas.
- A rota administrativa utilizada nos testes não deve integrar a API normal.
- Os arquivos de ambiente devem permanecer fora do versionamento.

## 11. Situação do módulo

Implementação funcional e testes planejados aprovados em 17/12/2026.

A entrega definitiva depende da revisão de segurança, regressão completa, revisão de código e integração à branch backend.