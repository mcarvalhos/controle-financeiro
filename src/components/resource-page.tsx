"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Table, Td, Th } from "@/components/ui/table";
import { formatCents, parseBrazilianCurrencyToCents } from "@/lib/utils";
import type { Cartao, Categoria, Conta, Lancamento, Parcela } from "@/lib/validations";

type Resource = "lancamentos" | "categorias" | "contas" | "cartoes" | "parcelas";

export function ResourcePage({ resource, title, fixedTipo, mode }: { resource: Resource; title: string; fixedTipo?: "Receita" | "Despesa"; mode?: "pagar" | "receber" }) {
  const [rows, setRows] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    fetch(`/api/${resource}${fixedTipo ? `?tipo=${fixedTipo}` : ""}`)
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.error ?? "Falha ao carregar");
        setRows(body);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, [resource, fixedTipo]);

  const filtered = useMemo(() => rows.filter((row) => {
    if (mode === "pagar" && !(row.tipo === "Despesa" && ["Pendente", "Atrasado"].includes(row.status))) return false;
    if (mode === "receber" && !(row.tipo === "Receita" && ["A receber", "Atrasado"].includes(row.status))) return false;
    return JSON.stringify(row).toLowerCase().includes(query.toLowerCase());
  }), [rows, query, mode]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">{title}</h1>
        <p className="text-sm text-muted-foreground">Busca, filtros simples e cadastro conectado aos endpoints internos.</p>
      </div>
      {error && <div className="rounded-md border border-destructive bg-white p-3 text-sm text-destructive">{error}</div>}
      <Card>
        <CardHeader><CardTitle>Novo registro</CardTitle></CardHeader>
        <CardContent><ResourceForm resource={resource} fixedTipo={fixedTipo} onSaved={load} /></CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Listagem</CardTitle>
          <Input placeholder="Buscar por descricao, status, categoria..." value={query} onChange={(event) => setQuery(event.target.value)} />
        </CardHeader>
        <CardContent className="overflow-x-auto">
          {loading ? <div className="text-sm text-muted-foreground">Carregando...</div> : <ResourceTable resource={resource} rows={filtered} onChanged={load} />}
        </CardContent>
      </Card>
    </div>
  );
}

function ResourceForm({ resource, fixedTipo, onSaved }: { resource: Resource; fixedTipo?: "Receita" | "Despesa"; onSaved: () => void }) {
  const [form, setForm] = useState<Record<string, string>>({});
  const set = (key: string, value: string) => setForm((current) => ({ ...current, [key]: value }));

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const body = buildPayload(resource, form, fixedTipo);
    const response = await fetch(`/api/${resource}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    if (response.ok) {
      setForm({});
      onSaved();
    } else {
      alert((await response.json()).error ?? "Falha ao salvar");
    }
  }

  if (resource === "lancamentos") {
    return (
      <form onSubmit={submit} className="grid gap-3 md:grid-cols-6">
        {!fixedTipo && <Select value={form.tipo ?? "Despesa"} onChange={(e) => set("tipo", e.target.value)}><option>Despesa</option><option>Receita</option></Select>}
        <Input required placeholder="Descricao" value={form.descricao ?? ""} onChange={(e) => set("descricao", e.target.value)} className="md:col-span-2" />
        <Input required placeholder="Valor. Ex: R$ 1.234,56" value={form.valor ?? ""} onChange={(e) => set("valor", e.target.value)} />
        <Input required type="date" value={form.data ?? ""} onChange={(e) => set("data", e.target.value)} />
        <Input type="date" value={form.data_vencimento ?? ""} onChange={(e) => set("data_vencimento", e.target.value)} />
        <Select value={form.status ?? defaultStatus(fixedTipo ?? (form.tipo as "Receita" | "Despesa") ?? "Despesa")} onChange={(e) => set("status", e.target.value)}>
          {(fixedTipo ?? form.tipo) === "Receita" ? <><option>A receber</option><option>Recebido</option><option>Cancelado</option></> : <><option>Pendente</option><option>Pago</option><option>Cancelado</option></>}
        </Select>
        <Button type="submit" className="md:col-span-6"><Plus className="h-4 w-4" /> Salvar lancamento</Button>
      </form>
    );
  }

  const common = "grid gap-3 md:grid-cols-4";
  if (resource === "categorias") return <form onSubmit={submit} className={common}><Input required placeholder="Nome" value={form.nome ?? ""} onChange={(e) => set("nome", e.target.value)} /><Select value={form.tipo ?? "Despesa"} onChange={(e) => set("tipo", e.target.value)}><option>Despesa</option><option>Receita</option></Select><Button type="submit"><Plus className="h-4 w-4" /> Salvar</Button></form>;
  if (resource === "contas") return <form onSubmit={submit} className={common}><Input required placeholder="Nome" value={form.nome ?? ""} onChange={(e) => set("nome", e.target.value)} /><Select value={form.tipo ?? "Conta corrente"} onChange={(e) => set("tipo", e.target.value)}><option>Conta corrente</option><option>Conta poupanca</option><option>Dinheiro fisico</option><option>Carteira digital</option><option>Pix</option><option>Investimento</option></Select><Input placeholder="Saldo inicial" value={form.saldo ?? ""} onChange={(e) => set("saldo", e.target.value)} /><Button type="submit"><Plus className="h-4 w-4" /> Salvar</Button></form>;
  if (resource === "cartoes") return <form onSubmit={submit} className={common}><Input required placeholder="Nome" value={form.nome ?? ""} onChange={(e) => set("nome", e.target.value)} /><Input placeholder="Limite" value={form.limite ?? ""} onChange={(e) => set("limite", e.target.value)} /><Input type="number" placeholder="Fechamento" value={form.dia_fechamento ?? ""} onChange={(e) => set("dia_fechamento", e.target.value)} /><Input type="number" placeholder="Vencimento" value={form.dia_vencimento ?? ""} onChange={(e) => set("dia_vencimento", e.target.value)} /><Button type="submit"><Plus className="h-4 w-4" /> Salvar</Button></form>;
  return <form onSubmit={submit} className={common}><Input required placeholder="Descricao" value={form.descricao ?? ""} onChange={(e) => set("descricao", e.target.value)} /><Input required placeholder="Total" value={form.valor ?? ""} onChange={(e) => set("valor", e.target.value)} /><Input required type="number" placeholder="Parcelas" value={form.quantidade ?? ""} onChange={(e) => set("quantidade", e.target.value)} /><Input required type="date" value={form.data_compra ?? ""} onChange={(e) => set("data_compra", e.target.value)} /><Button type="submit"><Plus className="h-4 w-4" /> Gerar parcelas</Button></form>;
}

function buildPayload(resource: Resource, form: Record<string, string>, fixedTipo?: "Receita" | "Despesa") {
  if (resource === "lancamentos") {
    const tipo = fixedTipo ?? (form.tipo as "Receita" | "Despesa") ?? "Despesa";
    return {
      tipo,
      descricao: form.descricao,
      valor_centavos: parseBrazilianCurrencyToCents(form.valor ?? "0"),
      data: form.data,
      data_vencimento: form.data_vencimento ?? "",
      data_pagamento: "",
      categoria_id: "",
      conta_id: "",
      cartao_id: "",
      parcela_id: "",
      forma_pagamento: "",
      status: form.status ?? defaultStatus(tipo),
      observacao: ""
    };
  }
  if (resource === "categorias") return { nome: form.nome, tipo: form.tipo ?? "Despesa", ativo: true };
  if (resource === "contas") return { nome: form.nome, tipo: form.tipo ?? "Conta corrente", saldo_inicial_centavos: parseBrazilianCurrencyToCents(form.saldo ?? "0"), ativo: true };
  if (resource === "cartoes") return { nome: form.nome, limite_centavos: parseBrazilianCurrencyToCents(form.limite ?? "0"), dia_fechamento: Number(form.dia_fechamento || 1), dia_vencimento: Number(form.dia_vencimento || 1), conta_pagamento_id: "", ativo: true };
  const total = parseBrazilianCurrencyToCents(form.valor ?? "0");
  const quantidade = Number(form.quantidade || 1);
  return { compra_id: "", descricao: form.descricao, valor_total_centavos: total, valor_parcela_centavos: Math.round(total / quantidade), quantidade_parcelas: quantidade, numero_parcela: 1, cartao_id: "", categoria_id: "", data_compra: form.data_compra, data_vencimento: form.data_compra, status: "Pendente" };
}

function defaultStatus(tipo: "Receita" | "Despesa") {
  return tipo === "Receita" ? "A receber" : "Pendente";
}

function ResourceTable({ resource, rows, onChanged }: { resource: Resource; rows: Array<Lancamento | Categoria | Conta | Cartao | Parcela>; onChanged: () => void }) {
  async function remove(id: string) {
    if (!confirm("Confirmar exclusao? O registro sera marcado como removido.")) return;
    await fetch(`/api/lancamentos/${id}`, { method: "DELETE" });
    onChanged();
  }

  if (!rows.length) return <div className="text-sm text-muted-foreground">Nenhum registro encontrado.</div>;
  const headers = Object.keys(rows[0]).slice(0, 8);
  return (
    <Table>
      <thead><tr>{headers.map((header) => <Th key={header}>{header}</Th>)}{resource === "lancamentos" && <Th />}</tr></thead>
      <tbody>
        {rows.map((row: any) => (
          <tr key={row.id}>
            {headers.map((header) => <Td key={header}>{header.includes("centavos") ? formatCents(Number(row[header])) : String(row[header])}</Td>)}
            {resource === "lancamentos" && <Td><Button className="h-8 bg-destructive px-2" onClick={() => remove(row.id)}><Trash2 className="h-4 w-4" /></Button></Td>}
          </tr>
        ))}
      </tbody>
    </Table>
  );
}
