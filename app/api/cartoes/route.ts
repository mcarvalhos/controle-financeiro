import { handleApiError, ok } from "@/lib/api";
import { cartaoInputSchema } from "@/lib/validations";
import { cartoesRepository } from "@/repositories/entities";
import { bootstrapSheets } from "@/services/bootstrap.service";

export async function GET() {
  try {
    await bootstrapSheets();
    return ok(await cartoesRepository.list());
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await bootstrapSheets();
    return ok(await cartoesRepository.create(cartaoInputSchema.parse(await request.json())), { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
