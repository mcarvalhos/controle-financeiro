"use client";

import { useState } from "react";
import { Download, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const modelo = "tipo;descricao;valor;data;data_vencimento;data_pagamento;categoria;conta;forma_pagamento;status;observacao\nDespesa;Mercado;123,45;2026-06-13;2026-06-20;;Alimentacao;Conta Principal;Pix;Pendente;";

export function ImportExportClient() {
  const [csv, setCsv] = useState(modelo);
  const [result, setResult] = useState("");

  async function importar() {
    const response = await fetch("/api/importacao", { method: "POST", headers: { "content-type": "text/plain" }, body: csv });
    setResult(JSON.stringify(await response.json(), null, 2));
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">Importacao e exportacao</h1>
        <p className="text-sm text-muted-foreground">CSV com validacao por linha; XLSX fica disponivel pela dependencia SheetJS para evolucao.</p>
      </div>
      <Card>
        <CardHeader><CardTitle>Importar CSV</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <textarea className="min-h-64 w-full rounded-md border bg-white p-3 font-mono text-sm" value={csv} onChange={(event) => setCsv(event.target.value)} />
          <div className="flex flex-wrap gap-2">
            <Button onClick={importar}><Upload className="h-4 w-4" /> Importar</Button>
            <a className="inline-flex h-10 items-center gap-2 rounded-md border bg-white px-4 text-sm" href={`data:text/csv;charset=utf-8,${encodeURIComponent(modelo)}`} download="modelo-importacao.csv"><Download className="h-4 w-4" /> Modelo CSV</a>
            <a className="inline-flex h-10 items-center gap-2 rounded-md border bg-white px-4 text-sm" href="/api/exportacao"><Download className="h-4 w-4" /> Exportar CSV</a>
          </div>
          {result && <pre className="overflow-auto rounded-md bg-muted p-3 text-xs">{result}</pre>}
        </CardContent>
      </Card>
    </div>
  );
}
