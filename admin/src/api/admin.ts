import { apiClient } from "./client";
import type {
  AdminUser,
  ApiResponse,
  Branch,
  DashboardSummary,
  NotificationItem,
  OrderDetail,
  OrderStatus,
  OrderSummary,
  PaginatedResult,
  Source,
  User
} from "../types";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  profile: AdminUser;
}

type PaginatedOrders = PaginatedResult<OrderSummary>;
type PaginatedUsers = PaginatedResult<User>;

export interface OrderFilters {
  page?: number;
  pageSize?: number;
  status?: OrderStatus;
  branchId?: string;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
  source?: Source;
}

export interface UserFilters {
  page?: number;
  pageSize?: number;
  role?: User['role'];
  branchId?: string;
  search?: string;
  source?: Source;
}

export async function login(payload: LoginPayload) {
  const response = await apiClient.post<ApiResponse<LoginResponse>>('/auth/login', payload);
  return response.data.data;
}

export async function fetchMe() {
  const response = await apiClient.get<ApiResponse<AdminUser>>('/auth/me');
  return response.data.data;
}

export async function fetchDashboard(branchId?: string) {
  const response = await apiClient.get<ApiResponse<DashboardSummary>>('/orders/dashboard/summary', {
    params: branchId ? { branchId } : undefined
  });
  return response.data.data;
}

export async function fetchNotifications() {
  const response = await apiClient.get<ApiResponse<NotificationItem[]>>('/orders/notifications/latest');
  return response.data.data;
}

export async function fetchOrders(filters: OrderFilters = {}) {
  const response = await apiClient.get<ApiResponse<PaginatedOrders>>('/orders', {
    params: filters
  });
  return response.data.data;
}

export async function fetchOrderById(id: string) {
  const response = await apiClient.get<ApiResponse<OrderDetail>>(`/orders/${id}`);
  return response.data.data;
}

export async function updateOrderStatus(id: string, status: OrderStatus) {
  const response = await apiClient.patch<ApiResponse<OrderSummary>>(`/orders/${id}/status`, { status });
  return response.data.data;
}

export async function fetchUsers(filters: UserFilters = {}) {
  const response = await apiClient.get<ApiResponse<PaginatedUsers>>('/users', {
    params: filters
  });
  return response.data.data;
}

export async function fetchUserById(id: string) {
  const response = await apiClient.get<ApiResponse<User>>(`/users/${id}`);
  return response.data.data;
}

export async function fetchBranches() {
  const response = await apiClient.get<ApiResponse<Branch[]>>('/branches');
  return response.data.data;
}
