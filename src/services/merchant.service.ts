import { httpClient } from "@/lib/http-client";
import { triggerBlobDownload } from "@/lib/download";
import type {
  AnalyticsData,
  DeliveryAgentItem,
  DeliveryShipment,
  InventoryItem,
  ListParams,
  MargErpStatus,
  MerchantDashboardStats,
  MerchantOrder,
  MerchantPrescription,
  MerchantSettings,
  PaginatedResponse,
  PrescriptionReview,
  SaveErpConfigPayload,
  SyncLog,
} from "@/types";

export const merchantService = {
  async getDashboardStats(): Promise<MerchantDashboardStats> {
    const { data } = await httpClient.get<MerchantDashboardStats>("/merchant/dashboard/stats");
    return data;
  },

  async getLatestPrescription(): Promise<PrescriptionReview> {
    const { data } = await httpClient.get<PrescriptionReview>("/merchant/prescriptions/latest");
    return data;
  },

  async getOrders(params: ListParams = {}): Promise<PaginatedResponse<MerchantOrder>> {
    const { data } = await httpClient.get<PaginatedResponse<MerchantOrder>>("/merchant/orders", { params });
    return data;
  },

  async getInventory(params: ListParams = {}): Promise<PaginatedResponse<InventoryItem>> {
    const { data } = await httpClient.get<PaginatedResponse<InventoryItem>>("/merchant/inventory", { params });
    return data;
  },

  async addInventoryItem(payload: {
    name: string;
    category?: string;
    brandName?: string;
    compositionName?: string;
    form?: string;
    packingSize?: string;
    sku?: string;
    quantity: number;
    mrp: number;
    salePrice?: number;
    rackLocation?: string;
    batchNumber?: string;
    expiryDate?: string;
    imageUrl?: string;
    isPrescriptionRequired?: boolean;
  }) {
    const { data } = await httpClient.post("/merchant/inventory", payload);
    return data;
  },

  async updateInventoryItem(
    id: string,
    payload: {
      name?: string;
      category?: string;
      brandName?: string;
      compositionName?: string;
      form?: string;
      packingSize?: string;
      sku?: string;
      quantity?: number;
      mrp?: number;
      salePrice?: number;
      rackLocation?: string;
      batchNumber?: string;
      expiryDate?: string;
      imageUrl?: string;
      isPrescriptionRequired?: boolean;
      isActive?: boolean;
    },
  ) {
    const { data } = await httpClient.put(`/merchant/inventory/${id}`, payload);
    return data;
  },

  async addInventoryStock(
    id: string,
    payload: { addQuantity: number; batchNumber?: string; expiryDate?: string },
  ) {
    const { data } = await httpClient.post(`/merchant/inventory/${id}/add-stock`, payload);
    return data;
  },

  async toggleInventoryStatus(id: string, isActive?: boolean) {
    const { data } = await httpClient.put(`/merchant/inventory/${id}/status`, { isActive });
    return data;
  },

  async deleteInventoryItem(id: string) {
    const { data } = await httpClient.delete(`/merchant/inventory/${id}`);
    return data;
  },

  async downloadInventoryExcelTemplate() {
    const { data } = await httpClient.get("/merchant/inventory/excel-template", {
      responseType: "blob",
    });
    triggerBlobDownload(data, "inventory-import-template.xlsx");
  },

  async importInventoryExcel(file: File): Promise<{
    success: boolean;
    totalRows: number;
    created: number;
    updated: number;
    skipped: number;
    errors: { row: number; reason: string }[];
  }> {
    const formData = new FormData();
    formData.append("file", file);
    const { data } = await httpClient.post("/merchant/inventory/import-excel", formData);
    return data;
  },

  async getPrescriptions(params: ListParams = {}): Promise<PaginatedResponse<MerchantPrescription>> {
    const { data } = await httpClient.get<PaginatedResponse<MerchantPrescription>>("/merchant/prescriptions", { params });
    return data;
  },

  async getSyncLogs(): Promise<SyncLog[]> {
    const { data } = await httpClient.get<SyncLog[]>("/merchant/erp/logs");
    return data;
  },

  async triggerSync(): Promise<{
    success: boolean;
    softwareType?: string;
    message?: string;
    itemsSynced?: number;
    timestamp?: string;
  }> {
    const { data } = await httpClient.post("/merchant/erp/sync");
    return data;
  },

  async getDeliveries(params: ListParams = {}): Promise<PaginatedResponse<DeliveryShipment>> {
    const { data } = await httpClient.get<PaginatedResponse<DeliveryShipment>>("/merchant/delivery", { params });
    return data;
  },

  async getDeliveryAgents(): Promise<DeliveryAgentItem[]> {
    const { data } = await httpClient.get<DeliveryAgentItem[]>("/merchant/delivery/agents");
    return data;
  },

  async createDeliveryAgent(payload: {
    name: string;
    phone: string;
    email?: string;
    password?: string;
    vehicleType?: string;
    vehicleNumber?: string;
    drivingLicenseNumber?: string;
  }): Promise<DeliveryAgentItem> {
    const { data } = await httpClient.post<DeliveryAgentItem>("/merchant/delivery/agents", payload);
    return data;
  },

  async dispatchDelivery(payload: {
    orderId: string;
    agentId?: string;
    markOutForDelivery?: boolean;
  }) {
    const { data } = await httpClient.post("/merchant/delivery/dispatch", payload);
    return data;
  },

  async getAnalytics(): Promise<AnalyticsData> {
    const { data } = await httpClient.get<AnalyticsData>("/merchant/analytics");
    return data;
  },

  async getSettings(): Promise<MerchantSettings> {
    const { data } = await httpClient.get<MerchantSettings>("/merchant/settings");
    return data;
  },

  async updateSettings(settings: Partial<MerchantSettings>): Promise<MerchantSettings> {
    const { data } = await httpClient.put<MerchantSettings>("/merchant/settings", settings);
    return data;
  },

  async approvePrescription(id: string): Promise<void> {
    await httpClient.post(`/merchant/prescriptions/${id}/approve`);
  },

  async rejectPrescription(id: string): Promise<void> {
    await httpClient.post(`/merchant/prescriptions/${id}/reject`);
  },

  async getMargStatus(): Promise<MargErpStatus> {
    const { data } = await httpClient.get<MargErpStatus>("/merchant/erp/status");
    return data;
  },

  async saveErpConfig(payload: SaveErpConfigPayload): Promise<MargErpStatus> {
    const { data } = await httpClient.put<MargErpStatus>("/merchant/erp/config", payload);
    return data;
  },

  async prepareAndGenerateBill(orderId: string, payload?: { notes?: string; commissionPercent?: number }) {
    const { data } = await httpClient.post(`/merchant/orders/${orderId}/prepare-bill`, payload || {});
    return data;
  },

  async getCommissionBills() {
    const { data } = await httpClient.get<{
      defaultCommissionPercent: number;
      todayDate: string;
      todayBillsCount: number;
      todayOrderTotal: number;
      todayTotalSent: number;
      todayPaidByAdmin: number;
      allTimeTotalSent: number;
      allTimePending: number;
      bills: any[];
    }>("/merchant/commission-bills");
    return data;
  },

  async markCommissionBillPaidByAdmin(billId: string) {
    const { data } = await httpClient.put(`/merchant/commission-bills/${billId}/paid-by-admin`);
    return data;
  },

  async handoverOrder(orderId: string) {
    const { data } = await httpClient.put(`/merchant/orders/${orderId}/handover`);
    return data;
  },

  async getNotifications() {
    const { data } = await httpClient.get<{ data: any[]; unreadCount: number }>("/merchant/notifications");
    return data;
  },

  async markNotificationRead(id: string) {
    const { data } = await httpClient.put(`/merchant/notifications/${id}/read`);
    return data;
  },

  async markAllNotificationsRead() {
    const { data } = await httpClient.put("/merchant/notifications/read-all");
    return data;
  },
};
