# FinTrack API

API REST de controle financeiro pessoal construida com NestJS, Prisma e MongoDB.

## Visao geral

- Framework: NestJS 11
- Banco de dados: MongoDB
- ORM: Prisma 6
- Autenticacao: JWT access e refresh tokens
- Documentacao: Swagger/OpenAPI
- Validacao: class-validator e class-transformer
- Prefixo global: `/api`
- Swagger UI: `http://localhost:3000/docs`
- OpenAPI JSON: `http://localhost:3000/docs-json`
- CORS: habilitado
- Porta padrao: `3000`

## Funcionalidades

- Cadastro, login, refresh e encerramento de sessoes
- Consulta e atualizacao do usuario autenticado
- Alteracao segura de senha
- Exclusao da conta
- Categorias com nome, cor, icone e meta de gastos
- Transacoes de receita e despesa
- Resumo financeiro por usuario
- Configuracoes pessoais de tema e tipo de transacao padrao

## Tecnologias

| Area | Tecnologias |
| --- | --- |
| API | NestJS 11, TypeScript |
| Banco | MongoDB, Prisma 6 |
| Segurança | JWT, bcrypt |
| Validacao | class-validator, class-transformer |
| Documentacao | Nest Swagger |
| Testes | Jest, Supertest, ts-jest |

## Requisitos

- Node.js 20 ou superior
- pnpm
- MongoDB acessivel localmente ou por URI remota

## Instalacao

```bash
pnpm install
```

O comando `postinstall` gera o Prisma Client automaticamente.

## Configuracao

Crie um arquivo `.env` na raiz do projeto:

```dotenv
DATABASE_URL="mongodb://localhost:27017/fintrack"
JWT_ACCESS_SECRET="alterar-em-desenvolvimento"
JWT_REFRESH_SECRET="alterar-em-desenvolvimento"
PORT=3000
```

| Variavel | Obrigatoria | Descricao |
| --- | ---: | --- |
| `DATABASE_URL` | Sim | URI de conexao MongoDB usada pelo Prisma |
| `JWT_ACCESS_SECRET` | Sim | Segredo usado para assinar e validar access tokens |
| `JWT_REFRESH_SECRET` | Sim | Segredo usado para assinar e validar refresh tokens |
| `PORT` | Nao | Porta HTTP; padrao `3000` |

Use segredos diferentes e aleatorios em producao.

## Executar

```bash
# Desenvolvimento com watch
pnpm run start:dev

# Desenvolvimento
pnpm run start

# Build
pnpm run build

# Producao
pnpm run start:prod
```

A API ficara disponivel em `http://localhost:3000/api`.

## Prisma

```bash
# Validar o schema
pnpm exec prisma validate

# Gerar o Prisma Client
pnpm exec prisma generate

# Abrir o Prisma Studio
pnpm exec prisma studio
```

## Testes

```bash
# Testes unitarios
pnpm run test

# Cobertura
pnpm run test:cov

# Testes e2e
pnpm run test:e2e

# Lint
pnpm run lint
```

## Autenticacao

Envie o access token nas rotas protegidas:

```http
Authorization: Bearer <accessToken>
```

- Access token: valido por 20 minutos
- Refresh token: valido por 20 dias
- Refresh tokens sao associados a uma sessao UUID
- Logout revoga o refresh token atual
- Logout de todas as sessoes revoga os tokens ativos do usuario

## Formato das respostas

Respostas de sucesso utilizam o interceptor global:

```json
{
  "success": true,
  "message": "Operacao realizada",
  "data": {}
}
```

Quando o handler nao informa `message`, o campo pode ser omitido pela serializacao.

Erros HTTP sao padronizados pelo filtro global:

```json
{
  "success": false,
  "statusCode": 400,
  "message": "Detalhe do erro"
}
```

O ValidationPipe rejeita propriedades nao declaradas nos DTOs.

## Endpoints

Todos os caminhos abaixo ja incluem o prefixo `/api`.

### Aplicacao

| Metodo | Rota | Autenticacao | Descricao |
| --- | --- | --- | --- |
| `GET` | `/api` | Nao | Verifica se a API esta funcionando |

Resposta:

```json
{
  "success": true,
  "message": "API funcionando!",
  "data": {}
}
```

### Auth

| Metodo | Rota | Autenticacao | Descricao |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Nao | Cadastra um usuario e cria uma sessao |
| `POST` | `/api/auth/sign-in` | Nao | Autentica e cria uma sessao |
| `POST` | `/api/auth/refresh` | Nao | Gera um novo access token |
| `POST` | `/api/auth/logout` | Sim | Revoga o refresh token informado |
| `POST` | `/api/auth/logout-all` | Sim | Revoga todas as sessoes do usuario |

#### Cadastro

```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "Ana Silva",
  "email": "ana@example.com",
  "password": "senha123"
}
```

#### Login

```http
POST /api/auth/sign-in
Content-Type: application/json

{
  "email": "ana@example.com",
  "password": "senha123"
}
```

Cadastro e login retornam `accessToken`, `refreshToken` e os dados publicos do usuario.

#### Renovar access token

```http
POST /api/auth/refresh
Content-Type: application/json

{
  "refreshToken": "<refresh-jwt>"
}
```

Retorna apenas `accessToken`. O refresh token nao e rotacionado neste endpoint.

#### Logout

```http
POST /api/auth/logout
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "refreshToken": "<refresh-jwt>"
}
```

O refresh token informado e marcado como revogado.

#### Encerrar todas as sessoes

```http
POST /api/auth/logout-all
Authorization: Bearer <accessToken>
```

Retorna a quantidade de sessoes encerradas.

### Users

Todas as rotas deste grupo exigem access token.

| Metodo | Rota | Descricao |
| --- | --- | --- |
| `GET` | `/api/users/me` | Consulta o usuario autenticado |
| `PUT` | `/api/users/me` | Atualiza nome, e-mail e/ou senha |
| `PUT` | `/api/users/me/password` | Altera a senha com validacao da senha atual |
| `DELETE` | `/api/users/me` | Exclui a conta confirmando a senha |

#### Atualizar dados

```http
PUT /api/users/me
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "name": "Ana Souza"
}
```

#### Alterar senha

```http
PUT /api/users/me/password
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "currentPassword": "senha123",
  "newPassword": "novaSenha123"
}
```

#### Excluir conta

```http
DELETE /api/users/me
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "password": "senha123"
}
```

### User settings

Todas as rotas exigem access token.

| Metodo | Rota | Descricao |
| --- | --- | --- |
| `GET` | `/api/user-settings` | Consulta ou cria as configuracoes padrao |
| `PATCH` | `/api/user-settings` | Atualiza o tema e/ou o tipo padrao |

Valores aceitos para `theme`: `LIGHT`, `DARK`, `SYSTEM`.

Valores aceitos para `defaultTransactionType`: `INCOME`, `EXPENSE`.

```http
PATCH /api/user-settings
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "theme": "DARK",
  "defaultTransactionType": "EXPENSE"
}
```

### Categories

Todas as rotas exigem access token.

| Metodo | Rota | Descricao |
| --- | --- | --- |
| `POST` | `/api/categories` | Cria uma categoria |
| `GET` | `/api/categories` | Lista categorias do usuario |
| `PUT` | `/api/categories/:id` | Atualiza uma categoria |
| `DELETE` | `/api/categories/:id` | Exclui uma categoria |

#### Criar categoria

```http
POST /api/categories
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "name": "Lazer",
  "color": "#349BEB",
  "icon": "ticket-outline",
  "goal": 1000
}
```

`name`, `color` e `icon` sao obrigatorios na criacao. `goal` e opcional e padroniza para `0`.

Na listagem, cada categoria inclui:

- `transactionCount`
- `totalAmount`
- `progress.percentage`
- `progress.remaining`
- `progress.exceeded`

O percentual considera somente despesas. Quando `goal <= 0`, o progresso e zerado.

### Transactions

Todas as rotas exigem access token.

| Metodo | Rota | Descricao |
| --- | --- | --- |
| `POST` | `/api/transactions` | Cria uma transacao |
| `GET` | `/api/transactions` | Lista transacoes e resumo financeiro |
| `PUT` | `/api/transactions/:id` | Atualiza uma transacao |
| `DELETE` | `/api/transactions/:id` | Exclui uma transacao |

#### Criar transacao

```http
POST /api/transactions
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "title": "Salario",
  "amount": 5000,
  "categoryId": "68f123456789012345678901",
  "type": "INCOME"
}
```

`type` deve ser `INCOME` ou `EXPENSE`. `amount` deve ser um numero valido.

Resumo financeiro:

```json
{
  "success": true,
  "data": {
    "summary": {
      "income": 5000,
      "expense": 1200,
      "balance": 3800
    },
    "transactions": []
  }
}
```

## Modelo de dados

### User

- `id`
- `name`
- `email` unico
- `password`
- `createdAt`
- Relacionamentos: categorias, transacoes, refresh tokens e configuracoes

### Category

- `id`
- `name`
- `color`
- `icon`
- `goal`
- `userId`
- `createdAt`

### Transaction

- `id`
- `title`
- `amount`
- `type`: `INCOME` ou `EXPENSE`
- `categoryId`
- `userId`
- `createdAt`
- `updatedAt`

### RefreshToken

- `id`
- `token` unico
- `sessionId` unico
- `userId`
- `userAgent`
- `expiresAt`
- `revokedAt`
- `createdAt`

### UserSettings

- `id`
- `theme`: `LIGHT`, `DARK` ou `SYSTEM`
- `defaultTransactionType`: `INCOME` ou `EXPENSE`
- `userId` unico
- `createdAt`
- `updatedAt`

## Estrutura do projeto

```text
src/
├── common/
│   ├── decorators/
│   ├── dtos/
│   ├── exceptions/
│   ├── filters/
│   └── interceptors/
├── database/
├── lib/
└── modules/
    ├── auth/
    ├── categories/
    ├── transactions/
    ├── user-settings/
    └── users/
prisma/
└── schema.prisma
test/
└── app.e2e-spec.ts
```

## Observacoes de seguranca

Listagens de categorias, transacoes e configuracoes sao filtradas pelo usuario autenticado.

Atualmente, a implementacao de atualizacao e exclusao de categorias e transacoes busca o registro apenas pelo ID informado na rota, sem confirmar que ele pertence ao usuario autenticado. O mesmo ocorre na criacao de transacoes: a categoria informada nao e validada como pertencente ao usuario atual.

Essas verificacoes devem ser corrigidas antes de disponibilizar a API em producao.
