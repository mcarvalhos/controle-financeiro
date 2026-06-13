import { handleApiError, ok } from "@/lib/api";
import { categoriaInputSchema } from "@/lib/validations";
import { categoriasRepository } from "@/repositories/entities";
import { bootstrapSheets } from "@/services/bootstrap.service";

export async function GET() {
  try {
    await bootstrapSheets();
    return ok(await categoriasRepository.list());
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await bootstrapSheets();
    return ok(await categoriasRepository.create(categoriaInputSchema.parse(await request.json())), { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
