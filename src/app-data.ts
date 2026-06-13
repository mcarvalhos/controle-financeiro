import { bootstrapSheets } from "@/services/bootstrap.service";
import { cartoesRepository, categoriasRepository, contasRepository, lancamentosRepository, parcelasRepository } from "@/repositories/entities";
import {
  calcularContasAtrasadas,
  calcularContasPendentes,
  calcularDespesasDoMes,
  calcularEvolucaoSaldo,
  calcularFaturaCartao,
  calcularGastosPorCategoria,
  calcularReceitasDoMes,
  calcularSaldoAtual,
  calcularSaldoPrevisto
} from "@/services/financeiro.service";

export async function loadBaseData() {
  await bootstrapSheets();
  const [lancamentos, categorias, contas, cartoes, parcelas] = await Promise.all([
    lancamentosRepository.list(),
    categoriasRepository.list(),
    contasRepository.list(),
    cartoesRepository.list(),
    parcelasRepository.list()
  ]);
  return { lancamentos, categorias, contas, cartoes, parcelas };
}

export async function loadDashboardData() {
  const data = await loadBaseData();
  const now = new Date();
  const mes = now.getMonth() + 1;
  const ano = now.getFullYear();
  const primeiroCartao = data.cartoes[0];
  return {
    ...data,
    resumo: {
      saldoAtual: calcularSaldoAtual(data.lancamentos, data.contas),
      saldoPrevisto: calcularSaldoPrevisto(data.lancamentos, data.contas),
      receitasDoMes: calcularReceitasDoMes(data.lancamentos, mes, ano),
      despesasDoMes: calcularDespesasDoMes(data.lancamentos, mes, ano),
      contasPendentes: calcularContasPendentes(data.lancamentos).length,
      contasAtrasadas: calcularContasAtrasadas(data.lancamentos).length,
      faturaAtualCartao: primeiroCartao ? calcularFaturaCartao(data.lancamentos, primeiroCartao, mes, ano) : 0
    },
    graficos: {
      gastosPorCategoria: calcularGastosPorCategoria(data.lancamentos, data.categorias),
      evolucaoSaldo: calcularEvolucaoSaldo(data.lancamentos)
    }
  };
}
