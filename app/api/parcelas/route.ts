import { handleApiError, ok } from "@/lib/api";
import { parcelaInputSchema } from "@/lib/validations";
import { cartoesRepository, parcelasRepository } from "@/repositories/entities";
import { gerarParcelas } from "@/services/financeiro.service";
import { bootstrapSheets } from "@/services/bootstrap.service";

export async function GET() {
  try {
    await bootstrapSheets();
    return ok(await parcelasRepository.list());
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await bootstrapSheets();
    const input = parcelaInputSchema.parse(await request.json());
    const cartao = input.cartao_id ? await cartoesRepository.findById(input.cartao_id) : undefined;
    const parcelas = gerarParcelas({ ...input, compra_id: input.compra_id || crypto.randomUUID() }, cartao);
    await parcelasRepository.createMany(parcelas);
    return ok(parcelas, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
