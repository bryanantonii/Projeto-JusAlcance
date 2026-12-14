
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
