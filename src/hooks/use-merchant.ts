import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { handleApiError } from "@/lib/error-handler";
import { merchantService } from "@/services/merchant.service";
import type { ListParams, MerchantSettings, SaveErpConfigPayload } from "@/types";

export const merchantKeys = {
  all: ["merchant"] as const,
  stats: () => [...merchantKeys.all, "stats"] as const,
  prescription: () => [...merchantKeys.all, "prescription"] as const,
  prescriptions: (params: ListParams) => [...merchantKeys.all, "prescriptions", params] as const,
  orders: (params: ListParams) => [...merchantKeys.all, "orders", params] as const,
  inventory: (params: ListParams) => [...merchantKeys.all, "inventory", params] as const,
  margStatus: () => [...merchantKeys.all, "marg-status"] as const,
  syncLogs: () => [...merchantKeys.all, "sync-logs"] as const,
  deliveries: (params: ListParams) => [...merchantKeys.all, "deliveries", params] as const,
  analytics: () => [...merchantKeys.all, "analytics"] as const,
  settings: () => [...merchantKeys.all, "settings"] as const,
};

export function useMerchantStats() {
  return useQuery({ queryKey: merchantKeys.stats(), queryFn: () => merchantService.getDashboardStats() });
}

export function useLatestPrescription() {
  return useQuery({ queryKey: merchantKeys.prescription(), queryFn: () => merchantService.getLatestPrescription() });
}

export function useMerchantOrders(params: ListParams = {}) {
  return useQuery({ queryKey: merchantKeys.orders(params), queryFn: () => merchantService.getOrders(params) });
}

export function useInventory(params: ListParams = {}) {
  return useQuery({ queryKey: merchantKeys.inventory(params), queryFn: () => merchantService.getInventory(params) });
}

export function useMerchantPrescriptions(params: ListParams = {}) {
  return useQuery({ queryKey: merchantKeys.prescriptions(params), queryFn: () => merchantService.getPrescriptions(params) });
}

export function useSyncLogs() {
  return useQuery({ queryKey: merchantKeys.syncLogs(), queryFn: () => merchantService.getSyncLogs() });
}

export function useTriggerSync() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => merchantService.triggerSync(),
    onSuccess: (res) => {
      toast.success(res?.message || "Software sync completed");
      queryClient.invalidateQueries({ queryKey: merchantKeys.all });
    },
    onError: (error) => handleApiError(error, "Sync failed"),
  });
}

export function useSaveErpConfig() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SaveErpConfigPayload) => merchantService.saveErpConfig(payload),
    onSuccess: () => {
      toast.success("Software sync credentials saved");
      queryClient.invalidateQueries({ queryKey: merchantKeys.all });
    },
    onError: (error) => handleApiError(error, "Failed to save sync configuration"),
  });
}

export function useDeliveries(params: ListParams = {}) {
  return useQuery({ queryKey: merchantKeys.deliveries(params), queryFn: () => merchantService.getDeliveries(params) });
}

export function useMerchantDeliveryAgents() {
  return useQuery({
    queryKey: [...merchantKeys.all, "delivery-agents"],
    queryFn: () => merchantService.getDeliveryAgents(),
  });
}

export function useCreateMerchantDeliveryAgent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Parameters<typeof merchantService.createDeliveryAgent>[0]) =>
      merchantService.createDeliveryAgent(payload),
    onSuccess: () => {
      toast.success("Delivery boy added successfully");
      queryClient.invalidateQueries({ queryKey: merchantKeys.all });
    },
    onError: (error) => handleApiError(error, "Failed to add delivery boy"),
  });
}

export function useDispatchDelivery() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Parameters<typeof merchantService.dispatchDelivery>[0]) =>
      merchantService.dispatchDelivery(payload),
    onSuccess: (res: any) => {
      toast.success(res?.message || "Order assigned to delivery boy");
      queryClient.invalidateQueries({ queryKey: merchantKeys.all });
    },
    onError: (error) => handleApiError(error, "Failed to assign delivery boy"),
  });
}

export function useAnalytics() {
  return useQuery({ queryKey: merchantKeys.analytics(), queryFn: () => merchantService.getAnalytics() });
}

export function useMerchantSettings() {
  return useQuery({ queryKey: merchantKeys.settings(), queryFn: () => merchantService.getSettings() });
}

export function useUpdateMerchantSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (settings: Partial<MerchantSettings>) => merchantService.updateSettings(settings),
    onSuccess: () => {
      toast.success("Settings saved successfully");
      queryClient.invalidateQueries({ queryKey: merchantKeys.settings() });
    },
    onError: (error) => handleApiError(error, "Failed to save settings"),
  });
}

export function useMargStatus() {
  return useQuery({
    queryKey: merchantKeys.margStatus(),
    queryFn: () => merchantService.getMargStatus(),
    refetchInterval: 60_000,
  });
}

export function useApprovePrescription() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => merchantService.approvePrescription(id),
    onSuccess: () => { toast.success("Prescription approved"); queryClient.invalidateQueries({ queryKey: merchantKeys.all }); },
    onError: (error) => handleApiError(error, "Failed to approve prescription"),
  });
}

export function useRejectPrescription() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => merchantService.rejectPrescription(id),
    onSuccess: () => { toast.success("Prescription rejected"); queryClient.invalidateQueries({ queryKey: merchantKeys.all }); },
    onError: (error) => handleApiError(error, "Failed to reject prescription"),
  });
}

export function useAddInventoryItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Parameters<typeof merchantService.addInventoryItem>[0]) =>
      merchantService.addInventoryItem(payload),
    onSuccess: (res: any) => {
      toast.success(res?.action === "updated" ? "Inventory item updated" : "Item added to inventory");
      queryClient.invalidateQueries({ queryKey: merchantKeys.all });
    },
    onError: (error) => handleApiError(error, "Failed to save inventory item"),
  });
}

export function useImportInventoryExcel() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => merchantService.importInventoryExcel(file),
    onSuccess: (res) => {
      toast.success(`Excel imported: ${res.created} created, ${res.updated} updated, ${res.skipped} skipped`);
      queryClient.invalidateQueries({ queryKey: merchantKeys.all });
    },
    onError: (error) => handleApiError(error, "Failed to import inventory Excel"),
  });
}

export function useUpdateInventoryItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Parameters<typeof merchantService.updateInventoryItem>[1] }) =>
      merchantService.updateInventoryItem(id, payload),
    onSuccess: () => {
      toast.success("Inventory item updated");
      queryClient.invalidateQueries({ queryKey: merchantKeys.all });
    },
    onError: (error) => handleApiError(error, "Failed to update inventory item"),
  });
}

export function useAddInventoryStock() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Parameters<typeof merchantService.addInventoryStock>[1] }) =>
      merchantService.addInventoryStock(id, payload),
    onSuccess: (res: any) => {
      toast.success(`Stock updated (New qty: ${res?.stockQty ?? "updated"})`);
      queryClient.invalidateQueries({ queryKey: merchantKeys.all });
    },
    onError: (error) => handleApiError(error, "Failed to add stock"),
  });
}

export function useToggleInventoryStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive?: boolean }) =>
      merchantService.toggleInventoryStatus(id, isActive),
    onSuccess: (res: any) => {
      toast.success(res?.isActive ? "Item marked Active" : "Item marked Inactive");
      queryClient.invalidateQueries({ queryKey: merchantKeys.all });
    },
    onError: (error) => handleApiError(error, "Failed to update item status"),
  });
}

export function useDeleteInventoryItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => merchantService.deleteInventoryItem(id),
    onSuccess: () => {
      toast.success("Inventory item deleted");
      queryClient.invalidateQueries({ queryKey: merchantKeys.all });
    },
    onError: (error) => handleApiError(error),
  });
}
