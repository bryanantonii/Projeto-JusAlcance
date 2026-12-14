
# Fluxo de Trabalho com Git

## 1. Objetivo

Padronizar o versionamento do JusAlcance e evitar
conflitos durante o desenvolvimento em equipe.

## 2. Branches principais

- develop: integração geral do projeto.
- backend: integração das funcionalidades do backend.
- frontend: integração das funcionalidades do frontend.
- main: futura versão estável do projeto.

## 3. Branches de funcionalidades do backend

- feature/autenticacao
- feature/usuarios
- feature/processos
- feature/movimentacoes
- feature/tradutor-juridico
- feature/documentacao-api
- feature/testes

Cada integrante deverá trabalhar na branch relacionada
à sua responsabilidade.

## 4. Atualização antes de desenvolver

Exemplo para autenticação:

    git status
    git fetch origin
    git switch feature/autenticacao
    git pull --ff-only origin feature/autenticacao
    git merge origin/backend

Caso existam conflitos, resolva-os antes de continuar.

## 5. Registro das alterações

    git status
    git add <arquivo>
    git diff --cached
    git commit -m "feat: descreve a funcionalidade"
    git push origin feature/autenticacao

## 6. Padrão de commits

- feat: nova funcionalidade.
- fix: correção de erro.
- docs: alteração de documentação.
- chore: configuração ou manutenção.
- refactor: reorganização do código.
- test: criação ou alteração de testes.
- style: mudanças de formatação do código.

Exemplos:

    feat: implementa cadastro de usuarios
    fix: corrige validacao de email
    docs: atualiza documentacao tecnica
    chore: configura dependencias do backend
    test: adiciona testes de autenticacao

## 7. Pull Requests

As funcionalidades do backend devem ser integradas
através de Pull Requests para a branch backend.

As funcionalidades do frontend devem ser integradas
através de Pull Requests para a branch frontend.

Posteriormente, backend e frontend serão integradas
à branch develop.

## 8. Boas práticas

- Atualizar a branch antes de iniciar o trabalho.
- Realizar commits pequenos e objetivos.
- Testar o código antes de enviar.
- Revisar os arquivos alterados.
- Não enviar senhas ou arquivos .env.
- Não utilizar force push em branches compartilhadas.
- Não excluir branches compartilhadas.
- Evitar alterações diretas nas branches principais
  sem alinhamento com a equipe.

