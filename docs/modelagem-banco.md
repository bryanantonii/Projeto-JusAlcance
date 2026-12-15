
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


## Status da implementação do banco de dados

### Infraestrutura concluída

- [x] Configuração do MongoDB Atlas.
- [x] Configuração do MongoDB Compass.
- [x] Conexão com o NestJS.
- [x] Criação do banco de dados jusalcance.
- [x] Criação das cinco coleções.

### Modelagem implementada

Os schemas foram implementados utilizando Mongoose
e centralizados na pasta backend/src/schemas.

| Schema | Status |
| --- | --- |
| usuario.schema.ts | Implementado |
| advogado.schema.ts | Implementado |
| processo.schema.ts | Implementado |
| movimentacao.schema.ts | Implementado |
| explicacao.schema.ts | Implementado |
| schemas.module.ts | Implementado |

### Recursos implementados

- Validação de campos obrigatórios.
- Definição dos tipos de dados.
- Configuração de valores padrão.
- Normalização de campos.
- Validação de enums.
- Referências utilizando ObjectId.
- Índices simples e compostos.
- Restrições de unicidade.
- Gerenciamento automático de createdAt e updatedAt.
- Proteção do campo senhaHash nas consultas comuns.

### Testes automatizados

A camada de dados foi testada utilizando Jest,
Mongoose e MongoDB Atlas.

| Coleção | Testes unitários | Aprovados |
| --- | --- | --- |
| Usuários | 7 | 7 |
| Advogados | 6 | 6 |
| Processos | 5 | 5 |
| Movimentações | 3 | 3 |
| Explicações | 3 | 3 |
| Total | 24 | 24 |

### Resultado geral

| Categoria | Total | Aprovados |
| --- | --- | --- |
| Testes unitários | 24 | 24 |
| Testes de integração | 9 | 9 |
| Total | 33 | 33 |

Taxa de aprovação: 100%.

Os testes de integração foram realizados em um banco
temporário e isolado, utilizando dados fictícios.

Foram validadas operações de persistência, consultas,
restrições de unicidade e recuperação de documentos
relacionados.

### Próximas etapas

- [ ] Implementação dos DTOs.
- [ ] Desenvolvimento dos services.
- [ ] Desenvolvimento dos controllers.
- [ ] Geração de hashes utilizando bcrypt.
- [ ] Autenticação e autorização.
- [ ] Validação da existência dos documentos referenciados.
- [ ] Implementação das regras de negócio.
- [ ] Testes das rotas da API.

### Considerações finais

A estrutura inicial do banco de dados do JusAlcance
foi implementada e validada por testes automatizados.

Os módulos de negócio deverão utilizar os modelos
disponibilizados pelo SchemasModule.

A existência dos documentos referenciados e as
permissões de acesso deverão ser verificadas pelos
módulos de negócio.

Os testes realizados validam os cenários implementados,
mas não representam uma garantia completa de segurança
da aplicação.
