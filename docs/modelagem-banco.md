
# Modelagem do Banco de Dados

## 1. Tecnologia

O JusAlcance utiliza MongoDB Atlas como banco de dados
e Mongoose para integração com o NestJS.

Nome planejado do banco: jusalcance.

## 2. Coleções propostas

| Coleção | Responsabilidade |
| --- | --- |
| usuarios | Cadastro e perfis de acesso |
| advogados | Informações profissionais |
| processos | Acompanhamento processual |
| movimentacoes | Histórico dos processos |
| explicacoes | Simplificação de informações jurídicas |

## 3. Relacionamentos propostos

- Um usuário advogado pode possuir um perfil profissional.
- Um advogado pode acompanhar vários processos.
- Um cliente pode possuir vários processos vinculados.
- Um processo pode possuir várias movimentações.
- Uma movimentação pode possuir explicações jurídicas.

## 4. Segurança dos dados

- Senhas deverão ser armazenadas como hash.
- Dados pessoais deverão possuir acesso controlado.
- Processos deverão ser acessados apenas por usuários
  devidamente autorizados.
- O ambiente de desenvolvimento utilizará dados fictícios.

## 5. Status

Modelagem preliminar.

Os campos, tipos, índices, validações e relacionamentos
serão definidos antes da implementação dos schemas.
