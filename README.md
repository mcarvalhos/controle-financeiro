# Financeiro Sheets

Sistema simples de controle financeiro com Next.js, TypeScript, Tailwind CSS, componentes no estilo shadcn/ui, Zod, Recharts e Google Sheets como persistencia principal.

## Tecnologias

- Next.js App Router
- TypeScript
- Tailwind CSS
- Zod
- Recharts
- Google Sheets API com `googleapis`
- SheetJS (`xlsx`) reservado para evoluir importacao/exportacao XLSX
- Vitest

## Como executar

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000`.

## Testes

```bash
npm run test
npm run build
```

## Variaveis de ambiente

Crie `.env.local` a partir de `.env.example`:

```bash
GOOGLE_SHEETS_SPREADSHEET_ID=
GOOGLE_SERVICE_ACCOUNT_EMAIL=
GOOGLE_PRIVATE_KEY=
GOOGLE_PROJECT_ID=
GOOGLE_CLIENT_EMAIL=
GOOGLE_CLIENT_ID=
```

`GOOGLE_CLIENT_EMAIL` pode ser usado como alias opcional para o e-mail da service account. A `GOOGLE_PRIVATE_KEY` pode vir com `\n`; a aplicacao converte para quebras de linha reais no backend.

## Configuracao do Google Cloud

1. Crie um projeto no Google Cloud.
2. Ative a Google Sheets API.
3. Crie uma service account.
4. Gere uma chave JSON para a service account.
5. Copie `client_email` para `GOOGLE_SERVICE_ACCOUNT_EMAIL`.
6. Copie `private_key` para `GOOGLE_PRIVATE_KEY`.
7. Crie uma planilha no Google Sheets.
8. Compartilhe a planilha com o e-mail da service account com permissao de editor.
9. Copie o ID da planilha para `GOOGLE_SHEETS_SPREADSHEET_ID`.

As credenciais nunca sao enviadas ao frontend. Todas as leituras e escritas acontecem nos Route Handlers em `/app/api`.

## Estrutura da planilha

O sistema valida e cria automaticamente as abas obrigatorias quando possivel. A primeira linha deve conter exatamente estes cabecalhos:

- `Lancamentos`: `id`, `tipo`, `descricao`, `valor_centavos`, `data`, `data_vencimento`, `data_pagamento`, `categoria_id`, `conta_id`, `cartao_id`, `parcela_id`, `forma_pagamento`, `status`, `observacao`, `created_at`, `updated_at`, `deleted_at`
- `Categorias`: `id`, `nome`, `tipo`, `ativo`, `created_at`, `updated_at`
- `Contas`: `id`, `nome`, `tipo`, `saldo_inicial_centavos`, `ativo`, `created_at`, `updated_at`
- `Cartoes`: `id`, `nome`, `limite_centavos`, `dia_fechamento`, `dia_vencimento`, `conta_pagamento_id`, `ativo`, `created_at`, `updated_at`
- `Parcelas`: `id`, `compra_id`, `descricao`, `valor_total_centavos`, `valor_parcela_centavos`, `quantidade_parcelas`, `numero_parcela`, `cartao_id`, `categoria_id`, `data_compra`, `data_vencimento`, `status`, `lancamento_id`, `created_at`, `updated_at`
- `Configuracoes`: `chave`, `valor`
- `Logs`: `id`, `acao`, `entidade`, `entidade_id`, `dados_anteriores`, `dados_novos`, `created_at`

Linhas vazias sao ignoradas. Listagens principais ignoram registros com `deleted_at` preenchido. Exclusoes usam soft delete.

## Importacao e exportacao

A tela de importacao aceita CSV com separador `;` ou `,` e as colunas:

`tipo`, `descricao`, `valor`, `data`, `data_vencimento`, `data_pagamento`, `categoria`, `conta`, `forma_pagamento`, `status`, `observacao`

Valores monetarios sao normalizados para centavos. O sistema valida tipo, status, datas, valor positivo, descricao obrigatoria e duplicidade por `tipo + descricao + valor_centavos + data + conta`.

Exportacao CSV esta disponivel em `/api/exportacao`.

## Limitacoes

Google Sheets nao e um banco transacional. Pode haver conflito com edicoes simultaneas, ha limite de requisicoes da API e o modelo nao e adequado para alto volume. Esta arquitetura e indicada para MVP, uso pessoal ou controle financeiro simples.

## Endpoints

- `GET /api/dashboard`
- `GET/POST /api/lancamentos`
- `PUT/DELETE /api/lancamentos/[id]`
- `GET/POST /api/categorias`
- `GET/POST /api/contas`
- `GET/POST /api/cartoes`
- `GET/POST /api/parcelas`
- `GET /api/relatorios`
- `POST /api/importacao`
- `GET /api/exportacao`
