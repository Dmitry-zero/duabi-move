import type { Driver } from '../types';
import apiClient from './client';
import { mapBackendDriver } from './mappers';

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export async function fetchDrivers(): Promise<Driver[]> {
  const { data } = await apiClient.get<ApiResponse<unknown[]>>('/drivers');
  return data.data.map((raw) => mapBackendDriver(raw as Parameters<typeof mapBackendDriver>[0]));
}

export async function fetchDriver(id: string): Promise<Driver> {
  const { data } = await apiClient.get<ApiResponse<unknown>>(`/drivers/${id}`);
  return mapBackendDriver(data.data as Parameters<typeof mapBackendDriver>[0]);
}

export async function updateDriverStatus(id: string, status: string): Promise<Driver> {
  const { data } = await apiClient.patch<ApiResponse<unknown>>(`/drivers/${id}`, { status });
  return mapBackendDriver(data.data as Parameters<typeof mapBackendDriver>[0]);
}
