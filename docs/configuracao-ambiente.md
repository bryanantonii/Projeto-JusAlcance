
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


## Configuração do MongoDB Compass

O MongoDB Compass permite visualizar e gerenciar
os documentos armazenados no MongoDB Atlas.

### Procedimento de conexão

1. Instalar o MongoDB Compass.
2. Obter a string de conexão autorizada no Atlas.
3. Abrir uma nova conexão no Compass.
4. Informar a URI de conexão.
5. Conectar ao cluster JusAlcance-Cluster.
6. Acessar o banco jusalcance.

### Coleções disponíveis

- usuarios
- advogados
- processos
- movimentacoes
- explicacoes

### Configuração do backend

A variável MONGODB_URI deverá especificar o banco
jusalcance na string de conexão.

Formato ilustrativo:

    mongodb://USUARIO:SENHA@SERVIDORES/jusalcance?PARAMETROS

Os parâmetros de conexão fornecidos pelo Atlas
deverão ser preservados.

### Problemas de DNS

Durante a configuração no ambiente do SENAI,
foram identificados problemas de resolução DNS SRV.

A utilização da Legacy URI String do MongoDB Atlas
permitiu estabelecer a conexão com o banco.

### Segurança

- Não compartilhar a URI com credenciais publicamente.
- Não versionar o arquivo .env.
- Não armazenar dados pessoais reais durante os testes.
- Utilizar apenas credenciais e acessos autorizados.


## Configuração do ambiente de testes

### Dependências

O backend utiliza Jest como ferramenta de
testes automatizados.

As principais dependências de testes são:

- jest
- ts-jest
- @types/jest

Para instalar as dependências registradas
no projeto, executar na pasta backend:

    npm ci

### Arquivos de configuração

- jest.config.cjs
- tsconfig.jest.json

Esses arquivos permitem executar testes escritos
em TypeScript utilizando a configuração ESM
adotada pelo projeto.

### Variáveis de ambiente

O projeto utiliza arquivos separados para
desenvolvimento e testes.

| Arquivo | Finalidade | Versionado |
| --- | --- | --- |
| .env | Desenvolvimento | Não |
| .env.example | Exemplo de configuração | Sim |
| .env.test | Testes de integração | Não |
| .env.test.example | Exemplo para testes | Sim |

### Configurar os testes de integração

1. Acessar a pasta backend.
2. Criar uma cópia do arquivo .env.test.example.
3. Renomear a cópia para .env.test.
4. Preencher a variável MONGODB_TEST_URI
   com uma URI autorizada.
5. Confirmar que o arquivo está no .gitignore.
6. Executar os testes.

Comando:

    npm run test:database

### Banco de desenvolvimento

Nome:

    jusalcance

Utilizado durante o desenvolvimento da aplicação.

### Banco de testes

Formato:

    jusalcance_test_<identificador>

Criado automaticamente durante os testes
de integração.

O identificador possui 16 caracteres e permite
isolar diferentes execuções.

O banco é removido após a conclusão normal
dos testes.

### Segurança

- Não versionar arquivos com credenciais.
- Não compartilhar senhas do MongoDB.
- Utilizar acessos autorizados.
- Utilizar dados fictícios durante os testes.
- Não executar operações de limpeza no banco
  de desenvolvimento.
- Preferir credenciais específicas para testes.

### Solução de problemas

#### MONGODB_TEST_URI não configurada

Verificar se o arquivo .env.test existe e se
a variável está preenchida corretamente.

#### Cannot use import statement outside a module

Verificar se o Jest está sendo executado
com a opção --experimental-vm-modules.

#### Database name is too long

Verificar o tamanho do nome do banco temporário.

Durante a implementação foi identificado um limite
de 38 bytes para o nome do banco no ambiente Atlas.

A utilização de um identificador de 16 caracteres
resolveu o problema, mantendo o nome em 31 bytes.

#### ExperimentalWarning: VM Modules

Aviso relacionado à utilização de módulos ESM
durante a execução do Jest.

Esse aviso, isoladamente, não representa
uma falha nos testes.
