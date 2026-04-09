import type { Order } from '../types';
import apiClient from './client';
import { mapBackendOrder } from './mappers';

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

interface PaginatedData {
  page: number;
  limit: number;
  data: unknown[];
}

export async function fetchOrders(params?: { page?: number; limit?: number; status?: string }): Promise<Order[]> {
  const { data } = await apiClient.get<ApiResponse<PaginatedData>>('/orders', { params });
  return (data.data.data).map((raw) => mapBackendOrder(raw as Parameters<typeof mapBackendOrder>[0]));
}

export async function fetchOrder(id: string): Promise<Order> {
  const { data } = await apiClient.get<ApiResponse<unknown>>(`/orders/${id}`);
  return mapBackendOrder(data.data as Parameters<typeof mapBackendOrder>[0]);
}

export async function updateOrderStatus(id: string, status: string, note?: string): Promise<Order> {
  const { data } = await apiClient.patch<ApiResponse<unknown>>(`/orders/${id}/status`, { status, note });
  return mapBackendOrder(data.data as Parameters<typeof mapBackendOrder>[0]);
}

export async function assignDriverToOrder(orderId: string, driverId: string): Promise<Order> {
  const { data } = await apiClient.post<ApiResponse<unknown>>(`/orders/${orderId}/assign-driver`, { driverId });
  return mapBackendOrder(data.data as Parameters<typeof mapBackendOrder>[0]);
}

export async function cancelOrder(orderId: string, reason: string): Promise<Order> {
  const { data } = await apiClient.post<ApiResponse<unknown>>(`/orders/${orderId}/cancel`, { reason });
  return mapBackendOrder(data.data as Parameters<typeof mapBackendOrder>[0]);
}
