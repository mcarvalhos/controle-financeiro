import { handleApiError, ok } from "@/lib/api";
import { loadDashboardData } from "@/app-data";

export async function GET() {
  try {
    const data = await loadDashboardData();
    return ok({
      receitasPorMes: data.lancamentos.filter((item) => item.tipo === "Receita"),
      despesasPorMes: data.lancamentos.filter((item) => item.tipo === "Despesa"),
      saldoMensal: data.graficos.evolucaoSaldo,
      gastosPorCategoria: data.graficos.gastosPorCategoria,
      contasVencidas: data.lancamentos.filter((item) => item.status === "Atrasado"),
      fluxoCaixa: data.graficos.evolucaoSaldo
    });
  } catch (error) {
    return handleApiError(error);
  }
}
