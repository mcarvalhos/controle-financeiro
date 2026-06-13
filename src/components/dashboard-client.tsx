"use client";

import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, Td, Th } from "@/components/ui/table";
import { formatCents } from "@/lib/utils";
import type { Lancamento } from "@/lib/validations";

type DashboardData = {
  resumo: Record<string, number>;
  lancamentos: Lancamento[];
  graficos: {
    gastosPorCategoria: Array<{ categoria: string; total_centavos: number }>;
    evolucaoSaldo: Array<{ data: string; saldo_centavos: number }>;
  };
};

export function DashboardClient() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/dashboard")
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.error ?? "Falha ao carregar dashboard");
        setData(body);
      })
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <ErrorState message={error} />;
  if (!data) return <div className="text-sm text-muted-foreground">Carregando dashboard...</div>;

  const cards = [
    ["Saldo atual", data.resumo.saldoAtual],
    ["Receitas do mes", data.resumo.receitasDoMes],
    ["Despesas do mes", data.resumo.despesasDoMes],
    ["Saldo previsto", data.resumo.saldoPrevisto],
    ["Fatura atual", data.resumo.faturaAtualCartao]
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Visao consolidada dos lancamentos, contas e cartoes.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map(([label, value]) => (
          <Card key={label}>
            <CardHeader>
              <CardTitle>{label}</CardTitle>
            </CardHeader>
            <CardContent className="text-2xl font-semibold">{formatCents(Number(value))}</CardContent>
          </Card>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Gastos por categoria</CardTitle></CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.graficos.gastosPorCategoria}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="categoria" />
                <YAxis />
                <Tooltip formatter={(value) => formatCents(Number(value))} />
                <Bar dataKey="total_centavos" fill="#0f766e" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Evolucao do saldo</CardTitle></CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.graficos.evolucaoSaldo}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="data" />
                <YAxis />
                <Tooltip formatter={(value) => formatCents(Number(value))} />
                <Line type="monotone" dataKey="saldo_centavos" stroke="#2563eb" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader><CardTitle>Ultimos lancamentos</CardTitle></CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <thead><tr><Th>Data</Th><Th>Descricao</Th><Th>Tipo</Th><Th>Status</Th><Th className="text-right">Valor</Th></tr></thead>
            <tbody>
              {data.lancamentos.slice(0, 8).map((item) => (
                <tr key={item.id}><Td>{item.data}</Td><Td>{item.descricao}</Td><Td>{item.tipo}</Td><Td>{item.status}</Td><Td className="text-right">{formatCents(item.valor_centavos)}</Td></tr>
              ))}
            </tbody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <Card className="border-destructive">
      <CardHeader><CardTitle>Google Sheets indisponivel</CardTitle></CardHeader>
      <CardContent className="text-sm text-muted-foreground">{message}</CardContent>
    </Card>
  );
}
