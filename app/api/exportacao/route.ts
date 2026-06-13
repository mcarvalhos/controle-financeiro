import { handleApiError } from "@/lib/api";
import { toCsv } from "@/lib/utils";
import { loadBaseData } from "@/app-data";

export async function GET() {
  try {
    const { lancamentos } = await loadBaseData();
    return new Response(toCsv(lancamentos), {
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": "attachment; filename=lancamentos.csv"
      }
    });
  } catch (error) {
    return handleApiError(error);
  }
}
