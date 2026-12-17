import { api } from "../../../lib/axios";

import type {
  DashboardData,
  DashboardResponse,
} from "../types/dashboard.type";

export async function getDashboard(): Promise<DashboardData> {
  const response = await api.get<DashboardResponse>("/api/v1/admin/dashboard");

  return response.data.dashboard;
}
