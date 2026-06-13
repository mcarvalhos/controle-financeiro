import { handleApiError, ok } from "@/lib/api";
import { lancamentoInputSchema } from "@/lib/validations";
import { lancamentosRepository } from "@/repositories/entities";
import { bootstrapSheets } from "@/services/bootstrap.service";

export async function GET(request: Request) {
  try {
    await bootstrapSheets();
    const url = new URL(request.url);
    const tipo = url.searchParams.get("tipo");
    const texto = url.searchParams.get("texto")?.toLowerCase();
    const status = url.searchParams.get("status");
    const rows = await lancamentosRepository.list();
    return ok(rows.filter((row) =>
      (!tipo || row.tipo === tipo) &&
      (!status || row.status === status) &&
      (!texto || row.descricao.toLowerCase().includes(texto))
    ));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await bootstrapSheets();
    const input = lancamentoInputSchema.parse(await request.json());
    return ok(await lancamentosRepository.create(input), { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
