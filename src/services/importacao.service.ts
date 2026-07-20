import { parseBrazilianCurrencyToCents } from "@/lib/utils";
import { importacaoLinhaSchema, type LancamentoInput } from "@/lib/validations";
import {
    categoriasRepository,
    contasRepository,
    lancamentosRepository,
} from "@/repositories/entities";

export type ImportResult = {
    imported: number;
    errors: Array<{ line: number; message: string }>;
};

export function parseCsv(text: string) {
    const lines = text.trim().split(/\r?\n/);
    if (!lines.length) return [];
    const separator = lines[0].includes(";") ? ";" : ",";
    const headers = lines[0].split(separator).map((header) => header.trim());
    return lines.slice(1).map((line) => {
        const values = line
            .split(separator)
            .map((value) => value.trim().replace(/^"|"$/g, ""));
        return headers.reduce<Record<string, string>>(
            (record, header, index) => {
                record[header] = values[index] ?? "";
                return record;
            },
            {},
        );
    });
}

export async function importarCsv(
    text: string,
    options = { criarCategoria: true, criarConta: true },
): Promise<ImportResult> {
    const rows = parseCsv(text);
    const [categorias, contas, lancamentos] = await Promise.all([
        categoriasRepository.list(),
        contasRepository.list(),
        lancamentosRepository.list(),
    ]);
    const errors: ImportResult["errors"] = [];
    const inputs: LancamentoInput[] = [];

    for (const [index, row] of rows.entries()) {
        const line = index + 2;
        const parsed = importacaoLinhaSchema.safeParse(row);
        if (!parsed.success) {
            errors.push({
                line,
                message: parsed.error.issues
                    .map((issue) => issue.message)
                    .join("; "),
            });
            continue;
        }

        const valor = parseBrazilianCurrencyToCents(parsed.data.valor);
        if (valor <= 0) {
            errors.push({
                line,
                message: "valor deve ser numerico e maior que zero",
            });
            continue;
        }

        let categoria = categorias.find(
            (item) =>
                item.nome.toLowerCase() ===
                    parsed.data.categoria.toLowerCase() &&
                item.tipo === parsed.data.tipo,
        );
        if (!categoria && parsed.data.categoria && options.criarCategoria) {
            categoria = await categoriasRepository.create({
                nome: parsed.data.categoria,
                tipo: parsed.data.tipo,
                ativo: true,
            });
        }

        let conta = contas.find(
            (item) =>
                item.nome.toLowerCase() === parsed.data.conta.toLowerCase(),
        );
        if (!conta && parsed.data.conta && options.criarConta) {
            conta = await contasRepository.create({
                nome: parsed.data.conta,
                tipo: "Conta corrente",
                saldo_inicial: 0,
                ativo: true,
            });
        }

        const duplicate = lancamentos.some(
            (lancamento) =>
                lancamento.tipo === parsed.data.tipo &&
                lancamento.descricao === parsed.data.descricao &&
                lancamento.valor === valor &&
                lancamento.data === parsed.data.data &&
                lancamento.conta_id === (conta?.id ?? ""),
        );
        if (duplicate) {
            errors.push({ line, message: "lancamento duplicado" });
            continue;
        }

        inputs.push({
            tipo: parsed.data.tipo,
            descricao: parsed.data.descricao,
            valor,
            data: parsed.data.data,
            data_vencimento: parsed.data.data_vencimento,
            data_pagamento: parsed.data.data_pagamento,
            categoria_id: categoria?.id ?? "",
            conta_id: conta?.id ?? "",
            cartao_id: "",
            parcela_id: "",
            forma_pagamento: parsed.data.forma_pagamento,
            status: parsed.data.status,
            observacao: parsed.data.observacao,
        });
    }

    if (inputs.length) await lancamentosRepository.createMany(inputs);
    return { imported: inputs.length, errors };
}
