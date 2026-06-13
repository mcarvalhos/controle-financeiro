import { handleApiError, ok } from "@/lib/api";
import { loadDashboardData } from "@/app-data";

export async function GET() {
  try {
    return ok(await loadDashboardData());
  } catch (error) {
    return handleApiError(error);
  }
}
