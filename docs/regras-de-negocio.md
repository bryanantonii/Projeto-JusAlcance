
# Regras de Negócio

## 1. Objetivo

Definir as regras de funcionamento do JusAlcance.

Todas as regras abaixo são propostas iniciais e deverão
ser validadas com a equipe.

## 2. Usuários

- RN01: Cada usuário deverá possuir um e-mail único.
- RN02: As senhas deverão ser armazenadas como hash.
- RN03: O usuário deverá possuir um perfil de acesso.
- RN04: O usuário poderá consultar seus próprios dados.

## 3. Advogados

- RN05: O perfil profissional deverá estar vinculado
  a um usuário.
- RN06: O advogado deverá informar seus dados profissionais.
- RN07: A verificação dos dados profissionais deverá
  possuir um procedimento definido pela equipe.

## 4. Processos

- RN08: Cada processo deverá possuir um identificador.
- RN09: O acesso ao processo deverá ser autorizado.
- RN10: Um cliente não poderá consultar processos
  privados de outros clientes sem autorização.

## 5. Movimentações

- RN11: Cada movimentação deverá estar vinculada
  a um processo.
- RN12: As movimentações deverão possuir uma data.
- RN13: O histórico deverá ser apresentado de forma
  cronológica.

## 6. Tradutor jurídico

- RN14: As informações deverão ser apresentadas
  em linguagem acessível.
- RN15: A simplificação deverá preservar o sentido
  da informação original.
- RN16: As explicações não substituem a orientação
  de um profissional jurídico.

## 7. Segurança e privacidade

- RN17: Credenciais não deverão ser expostas.
- RN18: Rotas protegidas deverão exigir autenticação.
- RN19: O backend deverá verificar as permissões
  de acesso aos recursos.
- RN20: O ambiente de desenvolvimento deverá utilizar
  dados fictícios.

## 8. Status

Regras preliminares aguardando validação e implementação.

## Regras de negócio — Cadastro de usuários

- O nome deve possuir entre 3 e 100 caracteres.
- O e-mail deve possuir formato válido.
- O e-mail deve possuir no máximo 254 caracteres.
- O e-mail deve ser único.
- O e-mail deve ser convertido para letras minúsculas.
- Espaços nas extremidades do nome devem ser removidos.
- A senha deve possuir pelo menos 8 caracteres.
- A senha não pode ultrapassar 72 bytes.
- A senha deve ser protegida utilizando bcrypt.
- O fator de custo do bcrypt é 12.
- Novos usuários recebem o perfil cliente.
- Novos usuários são cadastrados como ativos.
- O cadastro público não permite definir o perfil.
- O cadastro público não permite definir o status da conta.
- O envio direto de senhaHash deve ser rejeitado.
- A senha e seu hash não devem aparecer nas respostas.
- Cadastros duplicados devem retornar HTTP 409.
- Dados inválidos devem retornar HTTP 400.

### Status

Implementado e validado por testes manuais,
unitários e de integração HTTP.

## Regras de negócio — Advogados

- Cada usuário pode possuir apenas um perfil profissional.
- A combinação de OAB e UF deve ser única.
- O usuário deve informar pelo menos uma especialidade.
- O cadastro profissional começa como não verificado.
- Apenas administradores podem verificar profissionais.
- Usuários comuns não podem alterar seu status de verificação.
- A aprovação altera o perfil de cliente para advogado.
- A aprovação utiliza uma transação MongoDB.
- Perfis pendentes e usuários inativos não aparecem
  nas consultas públicas.
- Cada usuário pode consultar e atualizar seu próprio perfil.
- Campos de identificação profissional não podem ser
  alterados pela rota de atualização do próprio perfil.
- Dados inválidos retornam HTTP 400.
- Falta de autenticação retorna HTTP 401.
- Falta de permissão retorna HTTP 403.
- Recursos inexistentes retornam HTTP 404.
- Cadastros duplicados retornam HTTP 409.

### Status

Implementado e validado por testes manuais, unitários
e de integração.