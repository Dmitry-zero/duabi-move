import apiClient from './client';

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export interface DashboardData {
  totalOrders: number;
  activeCustomers: number;
  activeDrivers: number;
  openTickets: number;
  totalRevenue: number;
  completionRate: number;
}

export async function fetchDashboardStats(): Promise<DashboardData> {
  const { data } = await apiClient.get<ApiResponse<DashboardData>>('/admin/dashboard');
  return data.data;
}
