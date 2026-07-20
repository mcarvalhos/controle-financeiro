import { SheetsRepository } from "@/repositories/sheets-repository";
import {
    cartaoSchema,
    categoriaSchema,
    contaSchema,
    lancamentoSchema,
    parcelaSchema,
} from "@/lib/validations";

export const lancamentosRepository = new SheetsRepository(
    "Lancamentos",
    (record) =>
        lancamentoSchema.parse({
            ...record,
            valor: Number(record.valor),
        }),
);

export const categoriasRepository = new SheetsRepository(
    "Categorias",
    (record) =>
        categoriaSchema.parse({
            ...record,
            ativo: record.ativo === "true" || record.ativo === "TRUE",
        }),
);

export const contasRepository = new SheetsRepository("Contas", (record) =>
    contaSchema.parse({
        ...record,
        saldo_inicial: Number(record.saldo_inicial),
        ativo: record.ativo === "true" || record.ativo === "TRUE",
    }),
);

export const cartoesRepository = new SheetsRepository("Cartoes", (record) =>
    cartaoSchema.parse({
        ...record,
        limite: Number(record.limite),
        dia_fechamento: Number(record.dia_fechamento),
        dia_vencimento: Number(record.dia_vencimento),
        ativo: record.ativo === "true" || record.ativo === "TRUE",
    }),
);

export const parcelasRepository = new SheetsRepository("Parcelas", (record) =>
    parcelaSchema.parse({
        ...record,
        valor_total: Number(record.valor_total),
        valor_parcela: Number(record.valor_parcela),
        quantidade_parcelas: Number(record.quantidade_parcelas),
        numero_parcela: Number(record.numero_parcela),
    }),
);
