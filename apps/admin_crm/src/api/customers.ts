import type { Customer } from '../types';
import apiClient from './client';
import { mapBackendCustomer } from './mappers';

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

interface PaginatedData {
  page: number;
  limit: number;
  data: unknown[];
}

export async function fetchCustomers(params?: { page?: number; limit?: number; search?: string }): Promise<Customer[]> {
  const { data } = await apiClient.get<ApiResponse<PaginatedData>>('/admin/customers', { params });
  return (data.data.data).map((raw) => mapBackendCustomer(raw as Parameters<typeof mapBackendCustomer>[0]));
}

export async function fetchCustomer(id: string): Promise<Customer> {
  const { data } = await apiClient.get<ApiResponse<{ customer: unknown; orders: unknown[]; tickets: unknown[] }>>(`/admin/customers/${id}`);
  type RawCustomer = Parameters<typeof mapBackendCustomer>[0];
  return mapBackendCustomer(data.data.customer as RawCustomer, data.data.orders);
}
