import { describe, expect, it } from "vitest";
import { formatCents, parseBrazilianCurrencyToCents } from "@/lib/utils";
import {
    calcularContasAtrasadas,
    calcularFaturaCartao,
    calcularSaldoAtual,
    calcularSaldoPrevisto,
    gerarParcelas,
} from "@/services/financeiro.service";
import { parseCsv } from "@/services/importacao.service";
import type { Cartao, Conta, Lancamento } from "@/lib/validations";

const contas: Conta[] = [
    {
        id: "c1",
        nome: "Conta",
        tipo: "Conta corrente",
        saldo_inicial: 10000,
        ativo: true,
        created_at: "x",
        updated_at: "x",
    },
];
const lancamentos: Lancamento[] = [
    {
        id: "1",
        tipo: "Receita",
        descricao: "Salario",
        valor: 500000,
        data: "2026-06-01",
        data_vencimento: "2026-06-01",
        data_pagamento: "2026-06-01",
        categoria_id: "",
        conta_id: "c1",
        cartao_id: "",
        parcela_id: "",
        forma_pagamento: "Pix",
        status: "Recebido",
        observacao: "",
        created_at: "x",
        updated_at: "x",
        deleted_at: "",
    },
    {
        id: "2",
        tipo: "Despesa",
        descricao: "Aluguel",
        valor: 150000,
        data: "2026-06-02",
        data_vencimento: "2026-06-10",
        data_pagamento: "",
        categoria_id: "",
        conta_id: "c1",
        cartao_id: "card",
        parcela_id: "",
        forma_pagamento: "Cartao",
        status: "Pendente",
        observacao: "",
        created_at: "x",
        updated_at: "x",
        deleted_at: "",
    },
    {
        id: "3",
        tipo: "Despesa",
        descricao: "Mercado",
        valor: 50000,
        data: "2026-06-02",
        data_vencimento: "2026-06-02",
        data_pagamento: "2026-06-02",
        categoria_id: "",
        conta_id: "c1",
        cartao_id: "",
        parcela_id: "",
        forma_pagamento: "Pix",
        status: "Pago",
        observacao: "",
        created_at: "x",
        updated_at: "x",
        deleted_at: "",
    },
];

describe("financeiro", () => {
    it("converte moeda brasileira para centavos", () => {
        expect(parseBrazilianCurrencyToCents("R$ 1.234,56")).toBe(123456);
        expect(formatCents(123456)).toContain("1.234,56");
    });

    it("calcula saldo atual e previsto sem float", () => {
        expect(calcularSaldoAtual(lancamentos, contas)).toBe(460000);
        expect(calcularSaldoPrevisto(lancamentos, contas)).toBe(310000);
    });

    it("detecta lancamentos atrasados", () => {
        expect(
            calcularContasAtrasadas(lancamentos).map((item) => item.id),
        ).toContain("2");
    });

    it("gera parcelas mensais", () => {
        const parcelas = gerarParcelas({
            compra_id: "compra",
            descricao: "Notebook",
            valor_total: 300000,
            valor_parcela: 100000,
            quantidade_parcelas: 3,
            numero_parcela: 1,
            cartao_id: "card",
            categoria_id: "",
            data_compra: "2026-06-13",
            data_vencimento: "2026-06-13",
            status: "Pendente",
        });
        expect(parcelas).toHaveLength(3);
        expect(parcelas[2].numero_parcela).toBe(3);
    });

    it("calcula fatura de cartao", () => {
        const cartao: Cartao = {
            id: "card",
            nome: "Cartao",
            limite: 1000000,
            dia_fechamento: 20,
            dia_vencimento: 10,
            conta_pagamento_id: "",
            ativo: true,
            created_at: "x",
            updated_at: "x",
        };
        expect(calcularFaturaCartao(lancamentos, cartao, 6, 2026)).toBe(150000);
    });

    it("converte csv em linhas de importacao", () => {
        const rows = parseCsv(
            "tipo;descricao;valor;data\nReceita;Servico;100,00;2026-06-01",
        );
        expect(rows[0].descricao).toBe("Servico");
    });
});
