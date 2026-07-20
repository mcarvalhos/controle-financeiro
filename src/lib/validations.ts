import { z } from "zod";

export const tipoLancamentoSchema = z.enum(["Receita", "Despesa"]);
export const statusReceitaSchema = z.enum([
    "A receber",
    "Recebido",
    "Atrasado",
    "Cancelado",
]);
export const statusDespesaSchema = z.enum([
    "Pendente",
    "Pago",
    "Atrasado",
    "Cancelado",
]);
export const statusLancamentoSchema = z.union([
    statusReceitaSchema,
    statusDespesaSchema,
]);

const optionalText = z.string().optional().default("");
const isoDate = z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use data no formato AAAA-MM-DD");
const optionalIsoDate = z
    .string()
    .optional()
    .default("")
    .refine(
        (value) => !value || /^\d{4}-\d{2}-\d{2}$/.test(value),
        "Use data no formato AAAA-MM-DD",
    );

export const lancamentoSchema = z.object({
    id: z.string().min(1),
    tipo: tipoLancamentoSchema,
    descricao: z.string().min(1, "Informe a descricao"),
    valor: z.coerce.number().int().positive(),
    data: isoDate,
    data_vencimento: optionalIsoDate,
    data_pagamento: optionalIsoDate,
    categoria_id: optionalText,
    conta_id: optionalText,
    cartao_id: optionalText,
    parcela_id: optionalText,
    forma_pagamento: optionalText,
    status: statusLancamentoSchema,
    observacao: optionalText,
    created_at: z.string().min(1),
    updated_at: z.string().min(1),
    deleted_at: optionalText,
});

export const lancamentoInputSchema = lancamentoSchema
    .omit({ id: true, created_at: true, updated_at: true, deleted_at: true })
    .refine((data) => {
        if (data.tipo === "Receita")
            return statusReceitaSchema.safeParse(data.status).success;
        return statusDespesaSchema.safeParse(data.status).success;
    }, "Status incompativel com o tipo");

export const lancamentoUpdateSchema = lancamentoSchema
    .omit({ id: true, created_at: true, updated_at: true, deleted_at: true })
    .partial();

export const categoriaSchema = z.object({
    id: z.string().min(1),
    nome: z.string().min(1),
    tipo: tipoLancamentoSchema,
    ativo: z.coerce.boolean(),
    created_at: z.string().min(1),
    updated_at: z.string().min(1),
});

export const categoriaInputSchema = categoriaSchema.omit({
    id: true,
    created_at: true,
    updated_at: true,
});

export const contaSchema = z.object({
    id: z.string().min(1),
    nome: z.string().min(1),
    tipo: z.enum([
        "Conta corrente",
        "Conta poupanca",
        "Dinheiro fisico",
        "Carteira digital",
        "Pix",
        "Investimento",
    ]),
    saldo_inicial: z.coerce.number().int().default(0),
    ativo: z.coerce.boolean(),
    created_at: z.string().min(1),
    updated_at: z.string().min(1),
});

export const contaInputSchema = contaSchema.omit({
    id: true,
    created_at: true,
    updated_at: true,
});

export const cartaoSchema = z.object({
    id: z.string().min(1),
    nome: z.string().min(1),
    limite: z.coerce.number().int().nonnegative(),
    dia_fechamento: z.coerce.number().int().min(1).max(31),
    dia_vencimento: z.coerce.number().int().min(1).max(31),
    conta_pagamento_id: optionalText,
    ativo: z.coerce.boolean(),
    created_at: z.string().min(1),
    updated_at: z.string().min(1),
});

export const cartaoInputSchema = cartaoSchema.omit({
    id: true,
    created_at: true,
    updated_at: true,
});

export const parcelaSchema = z.object({
    id: z.string().min(1),
    compra_id: z.string().min(1),
    descricao: z.string().min(1),
    valor_total: z.coerce.number().int().positive(),
    valor_parcela: z.coerce.number().int().positive(),
    quantidade_parcelas: z.coerce.number().int().positive(),
    numero_parcela: z.coerce.number().int().positive(),
    cartao_id: optionalText,
    categoria_id: optionalText,
    data_compra: isoDate,
    data_vencimento: isoDate,
    status: statusDespesaSchema,
    lancamento_id: optionalText,
    created_at: z.string().min(1),
    updated_at: z.string().min(1),
});

export const parcelaInputSchema = parcelaSchema
    .omit({ id: true, created_at: true, updated_at: true, lancamento_id: true })
    .extend({
        compra_id: z.string().optional().default(""),
    });

export const configuracaoSchema = z.object({
    chave: z.string().min(1),
    valor: z.string(),
});

export const importacaoLinhaSchema = z.object({
    tipo: tipoLancamentoSchema,
    descricao: z.string().min(1),
    valor: z.union([z.string(), z.number()]),
    data: isoDate,
    data_vencimento: optionalIsoDate,
    data_pagamento: optionalIsoDate,
    categoria: optionalText,
    conta: optionalText,
    forma_pagamento: optionalText,
    status: statusLancamentoSchema,
    observacao: optionalText,
});

export type Lancamento = z.infer<typeof lancamentoSchema>;
export type LancamentoInput = z.infer<typeof lancamentoInputSchema>;
export type Categoria = z.infer<typeof categoriaSchema>;
export type Conta = z.infer<typeof contaSchema>;
export type Cartao = z.infer<typeof cartaoSchema>;
export type Parcela = z.infer<typeof parcelaSchema>;
export type ImportacaoLinha = z.infer<typeof importacaoLinhaSchema>;
