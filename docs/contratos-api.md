
# Contratos da API

## 1. Informações gerais

Base URL: http://localhost:3000

Documentação Swagger: http://localhost:3000/docs

Formato principal de comunicação: JSON.

## 2. Rotas implementadas

| Método | Rota | Descrição | Status |
| --- | --- | --- | --- |
| GET | / | Verificar disponibilidade da API | 200 |

Resposta atual da rota GET /:

    Hello World!

## 3. Rotas planejadas

| Método | Rota | Descrição |
| --- | --- | --- |
| POST | /usuarios | Cadastrar usuário |
| POST | /auth/login | Autenticar usuário |
| GET | /usuarios/me | Consultar perfil |
| GET | /advogados | Listar advogados |
| POST | /processos | Cadastrar processo |
| GET | /processos | Listar processos autorizados |
| GET | /processos/:id | Consultar processo |
| POST | /processos/:id/movimentacoes | Criar movimentação |
| GET | /processos/:id/movimentacoes | Consultar histórico |
| POST | /tradutor-juridico | Simplificar informação jurídica |

## 4. Códigos HTTP previstos

- 200: requisição processada com sucesso.
- 201: recurso criado.
- 400: dados inválidos.
- 401: autenticação necessária ou inválida.
- 403: acesso não autorizado.
- 404: recurso não encontrado.
- 409: conflito de dados.
- 500: erro interno do servidor.

## 5. Autenticação

As rotas protegidas deverão utilizar autenticação JWT.

O token deverá ser enviado no cabeçalho:

    Authorization: Bearer TOKEN

## 6. Status

As rotas de negócio ainda estão em planejamento.

Os contratos completos de entrada, saída, validação
e permissões serão definidos com a equipe.

## Cadastro de usuários

### POST /usuarios

Responsável pelo cadastro de novas contas de clientes.

Autenticação: não exigida.

### Corpo da requisição

| Campo | Tipo | Obrigatório |
| --- | --- | --- |
| nome | string | Sim |
| email | string | Sim |
| senha | string | Sim |

### Exemplo de requisição

```json
{
  "nome": "Cliente Teste",
  "email": "cliente@example.com",
  "senha": "SenhaFicticia123"
}
```

### Exemplo de resposta

HTTP 201 Created

```json
{
  "id": "identificador-do-usuario",
  "nome": "Cliente Teste",
  "email": "cliente@example.com",
  "perfil": "cliente",
  "ativo": true
}
```

### Status HTTP

| Código | Descrição |
| --- | --- |
| 201 | Usuário cadastrado com sucesso |
| 400 | Dados inválidos ou campos não permitidos |
| 409 | E-mail já cadastrado |
| 500 | Erro interno inesperado |

### Segurança

A senha original não é armazenada.
O campo senhaHash não é retornado pela API.
O perfil cliente é definido automaticamente.
O cadastro público não permite atribuir privilégios
administrativos.
