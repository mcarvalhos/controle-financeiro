import { describe, expect, it } from "vitest";
import { SheetsRepository } from "@/repositories/sheets-repository";
import { lancamentoSchema } from "@/lib/validations";

describe("SheetsRepository", () => {
    it("converte linha do Google Sheets para objeto", () => {
        const repo = new SheetsRepository("Lancamentos", (record) =>
            lancamentoSchema.parse({ ...record, valor: Number(record.valor) }),
        );
        const record = repo.rowToRecord(
            ["id", "tipo", "descricao"],
            ["1", "Receita", "Teste"],
        );
        expect(record).toEqual({
            id: "1",
            tipo: "Receita",
            descricao: "Teste",
        });
    });

    it("converte objeto para linha", () => {
        const repo = new SheetsRepository("Lancamentos", (record) =>
            lancamentoSchema.parse({ ...record, valor: Number(record.valor) }),
        );
        const row = repo.recordToRow({
            id: "1",
            tipo: "Receita",
            descricao: "Teste",
            valor: 100,
            data: "2026-06-01",
            data_vencimento: "",
            data_pagamento: "",
            categoria_id: "",
            conta_id: "",
            cartao_id: "",
            parcela_id: "",
            forma_pagamento: "",
            status: "Recebido",
            observacao: "",
            created_at: "x",
            updated_at: "x",
            deleted_at: "",
        });
        expect(row[0]).toBe("1");
        expect(row[2]).toBe("Teste");
    });
});
