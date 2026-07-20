import { isPastDate } from "@/lib/utils";
import type {
    Cartao,
    Categoria,
    Conta,
    Lancamento,
    Parcela,
} from "@/lib/validations";

export function statusEfetivo(lancamento: Lancamento) {
    if (lancamento.status === "Cancelado") return lancamento.status;
    if (
        lancamento.tipo === "Despesa" &&
        lancamento.status === "Pendente" &&
        isPastDate(lancamento.data_vencimento)
    ) {
        return "Atrasado";
    }
    if (
        lancamento.tipo === "Receita" &&
        lancamento.status === "A receber" &&
        isPastDate(lancamento.data_vencimento)
    ) {
        return "Atrasado";
    }
    return lancamento.status;
}

export function calcularSaldoAtual(lancamentos: Lancamento[], contas: Conta[]) {
    const saldoInicial = contas.reduce(
        (total, conta) => total + conta.saldo_inicial,
        0,
    );
    return lancamentos.reduce((saldo, lancamento) => {
        if (lancamento.status === "Recebido") return saldo + lancamento.valor;
        if (lancamento.status === "Pago") return saldo - lancamento.valor;
        return saldo;
    }, saldoInicial);
}

export function calcularSaldoPrevisto(
    lancamentos: Lancamento[],
    contas: Conta[],
) {
    const atual = calcularSaldoAtual(lancamentos, contas);
    return lancamentos.reduce((saldo, lancamento) => {
        if (lancamento.status === "A receber") return saldo + lancamento.valor;
        if (lancamento.status === "Pendente") return saldo - lancamento.valor;
        return saldo;
    }, atual);
}

export function calcularReceitasDoMes(
    lancamentos: Lancamento[],
    mes: number,
    ano: number,
) {
    return totalDoMes(lancamentos, mes, ano, "Receita");
}

export function calcularDespesasDoMes(
    lancamentos: Lancamento[],
    mes: number,
    ano: number,
) {
    return totalDoMes(lancamentos, mes, ano, "Despesa");
}

function totalDoMes(
    lancamentos: Lancamento[],
    mes: number,
    ano: number,
    tipo: "Receita" | "Despesa",
) {
    const prefix = `${ano}-${String(mes).padStart(2, "0")}`;
    return lancamentos
        .filter(
            (lancamento) =>
                lancamento.tipo === tipo &&
                lancamento.status !== "Cancelado" &&
                lancamento.data.startsWith(prefix),
        )
        .reduce((total, lancamento) => total + lancamento.valor, 0);
}

export function calcularContasPendentes(lancamentos: Lancamento[]) {
    return lancamentos.filter((lancamento) =>
        ["Pendente", "A receber"].includes(lancamento.status),
    );
}

export function calcularContasAtrasadas(lancamentos: Lancamento[]) {
    return lancamentos.filter(
        (lancamento) => statusEfetivo(lancamento) === "Atrasado",
    );
}

export function calcularGastosPorCategoria(
    lancamentos: Lancamento[],
    categorias: Categoria[],
) {
    return categorias
        .map((categoria) => ({
            categoria: categoria.nome,
            total: lancamentos
                .filter(
                    (lancamento) =>
                        lancamento.tipo === "Despesa" &&
                        lancamento.categoria_id === categoria.id &&
                        lancamento.status !== "Cancelado",
                )
                .reduce((total, lancamento) => total + lancamento.valor, 0),
        }))
        .filter((item) => item.total > 0);
}

export function calcularEvolucaoSaldo(lancamentos: Lancamento[]) {
    const realizados = lancamentos
        .filter((lancamento) =>
            ["Recebido", "Pago"].includes(lancamento.status),
        )
        .sort((a, b) => a.data.localeCompare(b.data));
    let saldo = 0;
    return realizados.map((lancamento) => {
        saldo +=
            lancamento.tipo === "Receita"
                ? lancamento.valor
                : -lancamento.valor;
        return { data: lancamento.data, saldo: saldo };
    });
}

export function calcularFaturaCartao(
    lancamentos: Lancamento[],
    cartao: Cartao,
    mes: number,
    ano: number,
) {
    const prefix = `${ano}-${String(mes).padStart(2, "0")}`;
    return lancamentos
        .filter(
            (lancamento) =>
                lancamento.cartao_id === cartao.id &&
                lancamento.tipo === "Despesa" &&
                lancamento.data_vencimento.startsWith(prefix),
        )
        .reduce((total, lancamento) => total + lancamento.valor, 0);
}

export function gerarParcelas(
    compraParcelada: Omit<
        Parcela,
        "id" | "created_at" | "updated_at" | "lancamento_id"
    >,
    cartao?: Cartao,
) {
    const compraId = compraParcelada.compra_id || crypto.randomUUID();
    const primeiraData = new Date(`${compraParcelada.data_compra}T00:00:00`);
    return Array.from(
        { length: compraParcelada.quantidade_parcelas },
        (_, index) => {
            const vencimento = new Date(primeiraData);
            vencimento.setMonth(vencimento.getMonth() + index);
            if (cartao) vencimento.setDate(cartao.dia_vencimento);
            return {
                ...compraParcelada,
                id: crypto.randomUUID(),
                compra_id: compraId,
                numero_parcela: index + 1,
                data_vencimento: vencimento.toISOString().slice(0, 10),
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
                lancamento_id: "",
            } satisfies Parcela;
        },
    );
}
