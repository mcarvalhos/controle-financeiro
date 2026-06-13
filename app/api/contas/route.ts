import { handleApiError, ok } from "@/lib/api";
import { contaInputSchema } from "@/lib/validations";
import { contasRepository } from "@/repositories/entities";
import { bootstrapSheets } from "@/services/bootstrap.service";

export async function GET() {
  try {
    await bootstrapSheets();
    return ok(await contasRepository.list());
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await bootstrapSheets();
    return ok(await contasRepository.create(contaInputSchema.parse(await request.json())), { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
