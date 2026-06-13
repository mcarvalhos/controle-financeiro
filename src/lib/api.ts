import { NextResponse } from "next/server";
import { ZodError } from "zod";

export function ok(data: unknown, init?: ResponseInit) {
  return NextResponse.json(data, init);
}

export function handleApiError(error: unknown) {
  if (error instanceof ZodError) {
    return NextResponse.json({ error: "Dados invalidos", details: error.flatten() }, { status: 400 });
  }
  const message = error instanceof Error ? error.message : "Erro inesperado";
  const status =
    /nao configurado|credenciais|permissao|planilha|cabecalho/i.test(message) ? 503 :
    /nao encontrada|nao encontrado/i.test(message) ? 404 :
    /limite/i.test(message) ? 429 :
    500;
  return NextResponse.json({ error: message }, { status });
}
