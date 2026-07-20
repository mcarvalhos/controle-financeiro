import { ensureRequiredSheets } from "@/lib/google-sheets";
import {
    categoriasRepository,
    contasRepository,
} from "@/repositories/entities";

const receitas = ["Salario", "Vendas", "Servicos", "Investimentos", "Outros"];
const despesas = [
    "Alimentacao",
    "Moradia",
    "Transporte",
    "Saude",
    "Educacao",
    "Lazer",
    "Assinaturas",
    "Impostos",
    "Outros",
];

export async function bootstrapSheets() {
    await ensureRequiredSheets();
    const [categorias, contas] = await Promise.all([
        categoriasRepository.list(),
        contasRepository.list(),
    ]);

    if (!categorias.length) {
        await categoriasRepository.createMany([
            ...receitas.map((nome) => ({
                nome,
                tipo: "Receita" as const,
                ativo: true,
            })),
            ...despesas.map((nome) => ({
                nome,
                tipo: "Despesa" as const,
                ativo: true,
            })),
        ]);
    }

    if (!contas.length) {
        await contasRepository.create({
            nome: "Conta Principal",
            tipo: "Conta corrente",
            saldo_inicial: 0,
            ativo: true,
        });
    }
}
