import { handleApiError, ok } from "@/lib/api";
import { lancamentoUpdateSchema } from "@/lib/validations";
import { lancamentosRepository } from "@/repositories/entities";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const input = lancamentoUpdateSchema.parse(await request.json());
    return ok(await lancamentosRepository.update(id, input));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    return ok(await lancamentosRepository.softDelete(id));
  } catch (error) {
    return handleApiError(error);
  }
}
