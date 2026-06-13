import { handleApiError, ok } from "@/lib/api";
import { importarCsv } from "@/services/importacao.service";

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get("content-type") ?? "";
    const text = contentType.includes("application/json") ? (await request.json()).csv : await request.text();
    return ok(await importarCsv(text));
  } catch (error) {
    return handleApiError(error);
  }
}
