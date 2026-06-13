# AGENTS.md

## Comandos

- Instalar dependencias: `npm install`
- Rodar localmente: `npm run dev`
- Rodar testes: `npm run test`
- Compilar: `npm run build`

## Padroes

- Usar TypeScript estrito.
- Manter regras financeiras fora da interface, preferencialmente em `src/services`.
- Usar schemas Zod em `src/lib/validations.ts`.
- Usar componentes reutilizaveis em `src/components`.
- Nao usar banco SQL, Prisma, SQLite, PostgreSQL ou MySQL neste MVP.

## Regras financeiras

- Nunca usar float para persistir valores monetarios.
- Salvar valores em centavos como inteiro.
- Converter entradas brasileiras como `R$ 1.234,56` antes de salvar.
- Receita `Recebido` aumenta saldo realizado.
- Despesa `Pago` reduz saldo realizado.
- Receita `A receber` e despesa `Pendente` entram no saldo previsto.
- `Cancelado` nao entra nos saldos.
- Despesa pendente vencida e receita a receber vencida devem ser tratadas como atrasadas na exibicao/calculo.

## Google Sheets

- Toda chamada ao Google Sheets deve acontecer no backend.
- Nunca expor `GOOGLE_PRIVATE_KEY` ou credenciais no frontend.
- Usar `src/lib/google-sheets.ts` como servico central.
- Validar abas e cabecalhos antes de operar.
- Ignorar linhas vazias.
- Usar soft delete com `deleted_at`.
- Preferir batch read/write quando a operacao envolver varias abas ou muitas linhas.
- Evitar uma chamada de API por linha importada.

## Planilha

Abas obrigatorias: `Lancamentos`, `Categorias`, `Contas`, `Cartoes`, `Parcelas`, `Configuracoes`, `Logs`.

Se novas colunas forem adicionadas, atualizar `SHEET_HEADERS`, schemas Zod, repository e README juntos.
