"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, Td, Th } from "@/components/ui/table";
import { formatCents } from "@/lib/utils";

export function SimpleReportClient() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/relatorios")
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.error ?? "Falha ao carregar relatorios");
        setData(body);
      })
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <div className="rounded-md border border-destructive bg-white p-3 text-sm text-destructive">{error}</div>;
  if (!data) return <div className="text-sm text-muted-foreground">Carregando relatorios...</div>;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">Relatorios</h1>
        <p className="text-sm text-muted-foreground">Fluxo de caixa, saldo mensal, contas vencidas e categorias.</p>
      </div>
      <Card>
        <CardHeader><CardTitle>Gastos por categoria</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <thead><tr><Th>Categoria</Th><Th className="text-right">Total</Th></tr></thead>
            <tbody>{data.gastosPorCategoria.map((row: any) => <tr key={row.categoria}><Td>{row.categoria}</Td><Td className="text-right">{formatCents(row.total_centavos)}</Td></tr>)}</tbody>
          </Table>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Fluxo de caixa</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <thead><tr><Th>Data</Th><Th className="text-right">Saldo</Th></tr></thead>
            <tbody>{data.fluxoCaixa.map((row: any, index: number) => <tr key={`${row.data}-${index}`}><Td>{row.data}</Td><Td className="text-right">{formatCents(row.saldo_centavos)}</Td></tr>)}</tbody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
