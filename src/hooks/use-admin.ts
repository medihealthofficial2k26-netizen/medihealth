import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { handleApiError } from "@/lib/error-handler";
import { adminService, type PendingStoresParams } from "@/services/admin.service";
import type { ListParams, PlatformSettings } from "@/types";

export const adminKeys = {
  all: ["admin"] as const,
  stats: () => [...adminKeys.all, "stats"] as const,
  pendingStores: (params: PendingStoresParams) => [...adminKeys.all, "pending-stores", params] as const,
  stores: (params: ListParams) => [...adminKeys.all, "stores", params] as const,
  products: (params: ListParams) => [...adminKeys.all, "products", params] as const,
  orders: (params: ListParams) => [...adminKeys.all, "orders", params] as const,
  prescriptions: (params: ListParams) => [...adminKeys.all, "prescriptions", params] as const,
  payments: (params: ListParams) => [...adminKeys.all, "payments", params] as const,
  shipments: (params: ListParams) => [...adminKeys.all, "shipments", params] as const,
  users: (params: ListParams) => [...adminKeys.all, "users", params] as const,
  settings: () => [...adminKeys.all, "settings"] as const,
  systemStatus: () => [...adminKeys.all, "system-status"] as const,
};

export function useAdminStats() {
  return useQuery({ queryKey: adminKeys.stats(), queryFn: () => adminService.getDashboardStats() });
}

export function usePendingStores(params: PendingStoresParams = {}) {
  return useQuery({ queryKey: adminKeys.pendingStores(params), queryFn: () => adminService.getPendingStores(params) });
}

export function useStores(params: ListParams = {}) {
  return useQuery({ queryKey: adminKeys.stores(params), queryFn: () => adminService.getStores(params) });
}

export function useProducts(params: ListParams = {}) {
  return useQuery({ queryKey: adminKeys.products(params), queryFn: () => adminService.getProducts(params) });
}

export function useAdminOrders(params: ListParams = {}) {
  return useQuery({ queryKey: adminKeys.orders(params), queryFn: () => adminService.getOrders(params) });
}

export function useAdminPrescriptions(params: ListParams = {}) {
  return useQuery({ queryKey: adminKeys.prescriptions(params), queryFn: () => adminService.getPrescriptions(params) });
}

export function usePayments(params: ListParams = {}) {
  return useQuery({ queryKey: adminKeys.payments(params), queryFn: () => adminService.getPayments(params) });
}

export function useShipments(params: ListParams = {}) {
  return useQuery({ queryKey: adminKeys.shipments(params), queryFn: () => adminService.getShipments(params) });
}

export function usePlatformUsers(params: ListParams = {}) {
  return useQuery({ queryKey: adminKeys.users(params), queryFn: () => adminService.getUsers(params) });
}

export function usePlatformSettings() {
  return useQuery({ queryKey: adminKeys.settings(), queryFn: () => adminService.getSettings() });
}

export function useUpdatePlatformSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (settings: Partial<PlatformSettings>) => adminService.updateSettings(settings),
    onSuccess: () => {
      toast.success("Settings saved successfully");
      queryClient.invalidateQueries({ queryKey: adminKeys.settings() });
    },
    onError: (error) => handleApiError(error, "Failed to save settings"),
  });
}

export function useSystemStatus() {
  return useQuery({ queryKey: adminKeys.systemStatus(), queryFn: () => adminService.getSystemStatus() });
}

export function useApproveStore() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (storeId: string) => adminService.approveStore(storeId),
    onSuccess: () => { toast.success("Store approved successfully"); queryClient.invalidateQueries({ queryKey: adminKeys.all }); },
    onError: (error) => handleApiError(error, "Failed to approve store"),
  });
}

export function useRejectStore() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (storeId: string) => adminService.rejectStore(storeId),
    onSuccess: () => { toast.success("Store rejected"); queryClient.invalidateQueries({ queryKey: adminKeys.all }); },
    onError: (error) => handleApiError(error, "Failed to reject store"),
  });
}

export function useCreateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Parameters<typeof adminService.createProduct>[0]) =>
      adminService.createProduct(payload),
    onSuccess: (res: any) => {
      toast.success(res?.action === "updated" ? "Product updated in catalog" : "Product added to catalog");
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
    onError: (error) => handleApiError(error, "Failed to save product"),
  });
}

export function useImportCatalogExcel() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => adminService.importCatalogExcel(file),
    onSuccess: (res) => {
      toast.success(`Excel imported: ${res.created} created, ${res.updated} updated, ${res.skipped} skipped`);
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
    onError: (error) => handleApiError(error, "Failed to import catalog Excel"),
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Parameters<typeof adminService.createUser>[0]) =>
      adminService.createUser(payload),
    onSuccess: () => {
      toast.success("User created successfully");
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
    onError: (error) => handleApiError(error, "Failed to create user"),
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Parameters<typeof adminService.updateUser>[1] }) =>
      adminService.updateUser(id, payload),
    onSuccess: () => {
      toast.success("User updated successfully");
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
    onError: (error) => handleApiError(error, "Failed to update user"),
  });
}

export function useDeliveryAgents(params: { search?: string; status?: string } = {}) {
  return useQuery({
    queryKey: [...adminKeys.all, "delivery-agents", params],
    queryFn: () => adminService.getDeliveryAgents(params),
  });
}

export function useCreateDeliveryAgent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Parameters<typeof adminService.createDeliveryAgent>[0]) =>
      adminService.createDeliveryAgent(payload),
    onSuccess: () => {
      toast.success("Delivery boy added successfully");
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
    onError: (error) => handleApiError(error, "Failed to add delivery boy"),
  });
}

export function useUpdateDeliveryAgent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Parameters<typeof adminService.updateDeliveryAgent>[1] }) =>
      adminService.updateDeliveryAgent(id, payload),
    onSuccess: () => {
      toast.success("Delivery boy updated");
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
    onError: (error) => handleApiError(error, "Failed to update delivery boy"),
  });
}

export function useAssignDeliveryAgent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ orderId, agentId }: { orderId: string; agentId: string }) =>
      adminService.assignDeliveryAgent(orderId, agentId),
    onSuccess: (res: any) => {
      toast.success(`Assigned to ${res?.riderName || "delivery boy"}`);
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
    onError: (error) => handleApiError(error, "Failed to assign delivery boy"),
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Parameters<typeof adminService.updateProduct>[1] }) =>
      adminService.updateProduct(id, payload),
    onSuccess: () => {
      toast.success("Catalog product updated");
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
    onError: (error) => handleApiError(error, "Failed to update product"),
  });
}

export function useAddCatalogStock() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Parameters<typeof adminService.addCatalogStock>[1] }) =>
      adminService.addCatalogStock(id, payload),
    onSuccess: (res: any) => {
      toast.success(`Added ${res?.addedQuantity ?? 0} units across ${res?.storesUpdated ?? 1} store(s)`);
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
    onError: (error) => handleApiError(error, "Failed to add stock"),
  });
}

export function useToggleProductStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive?: boolean }) =>
      adminService.toggleProductStatus(id, { isActive }),
    onSuccess: (res: any) => {
      toast.success(res?.isActive ? "Product activated" : "Product marked inactive");
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
    onError: (error) => handleApiError(error, "Failed to update product status"),
  });
}

export function useDeleteProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminService.deleteProduct(id),
    onSuccess: () => {
      toast.success("Catalog product deleted");
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
    onError: (error) => handleApiError(error),
  });
}
