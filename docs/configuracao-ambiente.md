
# Configuração do Ambiente

## 1. Pré-requisitos

Antes de iniciar, instale:

- Git
- Node.js LTS, compatível com o projeto
- NPM
- Visual Studio Code

## 2. Verificação das ferramentas

Execute no terminal:

    git --version
    node -v
    npm -v

## 3. Clonagem do repositório

    git clone https://github.com/bryanantonii/Projeto-JusAlcance.git
    cd Projeto-JusAlcance
    code .

## 4. Atualização do projeto

    git fetch origin
    git switch develop
    git pull --ff-only origin develop

## 5. Instalação do backend

    cd backend
    npm ci

O comando npm ci instala as dependências registradas
no arquivo package-lock.json.

## 6. Variáveis de ambiente

Copie o arquivo .env.example utilizando o PowerShell:

    Copy-Item .env.example .env

Configure as seguintes variáveis:

    PORT=3000
    MONGODB_URI=

A variável MONGODB_URI deverá receber a string de conexão
autorizada do MongoDB Atlas.

As credenciais devem ser obtidas por um canal seguro,
com o responsável pelo banco de dados.

Nunca envie o arquivo .env ao GitHub.

## 7. MongoDB Atlas

O desenvolvedor precisa possuir:

- Um usuário autorizado no banco de dados.
- Uma senha válida.
- Um endereço IP autorizado no Atlas.

Caso ocorram problemas de DNS SRV, verifique a configuração
com o responsável pelo ambiente de desenvolvimento.

O formato Legacy URI String foi testado com sucesso
no ambiente do SENAI.

## 8. Execução do backend

Dentro da pasta backend:

    npm run start:dev

Endereço da API:

http://localhost:3000

Documentação Swagger:

http://localhost:3000/docs

## 9. Verificação

Acesse a rota GET / pelo Swagger.

Resultado esperado:

- Código HTTP: 200
- Resposta: Hello World!

## 10. Frontend

A configuração do frontend será documentada
após sua incorporação ao repositório.

## 11. Segurança

- Não compartilhar credenciais publicamente.
- Não versionar arquivos .env.
- Não versionar a pasta node_modules.
- Utilizar dados fictícios durante o desenvolvimento.
