import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchBranches,
  fetchDashboard,
  fetchNotifications,
  fetchOrderById,
  fetchOrders,
  fetchUserById,
  fetchUsers,
  updateOrderStatus
} from "../api/admin";
import type { OrderFilters, UserFilters } from "../api/admin";
import type {
  Branch,
  DashboardSummary,
  NotificationItem,
  OrderDetail,
  OrderStatus,
  OrderSummary,
  PaginatedResult,
  User
} from "../types";

export const queryKeys = {
  dashboard: (branchId?: string) => ['dashboard', branchId] as const,
  orders: (filters: OrderFilters) => ['orders', filters] as const,
  order: (id: string) => ['order', id] as const,
  users: (filters: UserFilters) => ['users', filters] as const,
  user: (id: string) => ['user', id] as const,
  branches: ['branches'] as const,
  notifications: ['notifications'] as const
};

export function useDashboard(branchId?: string) {
  return useQuery<DashboardSummary>({
    queryKey: queryKeys.dashboard(branchId),
    queryFn: () => fetchDashboard(branchId)
  });
}

export function useOrders(filters: OrderFilters) {
  return useQuery<PaginatedResult<OrderSummary>>({
    queryKey: queryKeys.orders(filters),
    queryFn: () => fetchOrders(filters),
    placeholderData: (previous) => previous,
    staleTime: 1000 * 15
  });
}

export function useOrder(orderId: string) {
  return useQuery<OrderDetail>({
    queryKey: queryKeys.order(orderId),
    queryFn: () => fetchOrderById(orderId),
    enabled: Boolean(orderId)
  });
}

export function useUsers(filters: UserFilters) {
  return useQuery<PaginatedResult<User>>({
    queryKey: queryKeys.users(filters),
    queryFn: () => fetchUsers(filters),
    placeholderData: (previous) => previous,
    staleTime: 1000 * 30
  });
}

export function useUser(userId: string) {
  return useQuery<User>({
    queryKey: queryKeys.user(userId),
    queryFn: () => fetchUserById(userId),
    enabled: Boolean(userId)
  });
}

export function useBranches() {
  return useQuery<Branch[]>({
    queryKey: queryKeys.branches,
    queryFn: fetchBranches
  });
}

export function useNotifications() {
  return useQuery<NotificationItem[]>({
    queryKey: queryKeys.notifications,
    queryFn: fetchNotifications,
    staleTime: 1000 * 60
  });
}

export function useUpdateOrderStatus(orderId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (status: OrderStatus) => updateOrderStatus(orderId, status),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.order(orderId) }),
        queryClient.invalidateQueries({ predicate: (query) => query.queryKey[0] === 'orders' }),
        queryClient.invalidateQueries({ predicate: (query) => query.queryKey[0] === 'dashboard' }),
        queryClient.invalidateQueries({ queryKey: queryKeys.notifications })
      ]);
    }
  });
}
