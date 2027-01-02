import { httpClient } from "@/lib/http-client";
import { triggerBlobDownload } from "@/lib/download";
import type {
  AdminDashboardStats,
  DeliveryAgentItem,
  ListParams,
  PaginatedResponse,
  Payment,
  PendingStore,
  PlatformSettings,
  PlatformUser,
  Prescription,
  Product,
  Order,
  Shipment,
  Store,
  SystemStatus,
} from "@/types";

export interface PendingStoresParams {
  page?: number;
  pageSize?: number;
}

export const adminService = {
  async getDashboardStats(): Promise<AdminDashboardStats> {
    const { data } = await httpClient.get<AdminDashboardStats>("/admin/dashboard/stats");
    return data;
  },

  async getPendingStores(params: PendingStoresParams = {}): Promise<PaginatedResponse<PendingStore>> {
    const page = params.page ?? 1;
    const pageSize = params.pageSize ?? 5;
    const { data } = await httpClient.get<PaginatedResponse<PendingStore>>("/admin/stores/pending", { params: { page, pageSize } });
    return data;
  },

  async getStores(params: ListParams = {}): Promise<PaginatedResponse<Store>> {
    const { data } = await httpClient.get<PaginatedResponse<Store>>("/admin/stores", { params });
    return data;
  },

  async getProducts(params: ListParams = {}): Promise<PaginatedResponse<Product>> {
    const { data } = await httpClient.get<PaginatedResponse<Product>>("/admin/catalog", { params });
    return data;
  },

  async createProduct(payload: {
    name: string;
    category?: string;
    brandName?: string;
    compositionName?: string;
    form: string;
    packingSize: string;
    description?: string;
    imageUrl?: string;
    storeId?: string;
    sku?: string;
    quantity?: number;
    mrp?: number;
    salePrice?: number;
    isPrescriptionRequired?: boolean;
    isColdChainRequired?: boolean;
    storageCondition?: string;
    status?: string;
  }) {
    const { data } = await httpClient.post("/admin/catalog", payload);
    return data;
  },

  async updateProduct(
    id: string,
    payload: {
      name?: string;
      category?: string;
      brandName?: string;
      compositionName?: string;
      form?: string;
      packingSize?: string;
      description?: string;
      imageUrl?: string;
      storeId?: string;
      sku?: string;
      quantity?: number;
      mrp?: number;
      salePrice?: number;
      isPrescriptionRequired?: boolean;
      isColdChainRequired?: boolean;
      storageCondition?: string;
      status?: string;
    },
  ) {
    const { data } = await httpClient.put(`/admin/catalog/${id}`, payload);
    return data;
  },

  async addCatalogStock(
    id: string,
    payload: { addQuantity: number; storeId?: string; mrp?: number; salePrice?: number; sku?: string },
  ) {
    const { data } = await httpClient.post(`/admin/catalog/${id}/add-stock`, payload);
    return data;
  },

  async toggleProductStatus(id: string, payload: { isActive?: boolean; status?: string } = {}) {
    const { data } = await httpClient.put(`/admin/catalog/${id}/status`, payload);
    return data;
  },

  async deleteProduct(id: string) {
    const { data } = await httpClient.delete(`/admin/catalog/${id}`);
    return data;
  },

  async downloadCatalogExcelTemplate() {
    const { data } = await httpClient.get("/admin/catalog/excel-template", {
      responseType: "blob",
    });
    triggerBlobDownload(data, "catalog-import-template.xlsx");
  },

  async importCatalogExcel(file: File): Promise<{
    success: boolean;
    totalRows: number;
    created: number;
    updated: number;
    skipped: number;
    errors: { row: number; reason: string }[];
  }> {
    const formData = new FormData();
    formData.append("file", file);
    const { data } = await httpClient.post("/admin/catalog/import-excel", formData);
    return data;
  },

  async getOrders(params: ListParams = {}): Promise<PaginatedResponse<Order>> {
    const { data } = await httpClient.get<PaginatedResponse<Order>>("/admin/orders", { params });
    return data;
  },

  async getPrescriptions(params: ListParams = {}): Promise<PaginatedResponse<Prescription>> {
    const { data } = await httpClient.get<PaginatedResponse<Prescription>>("/admin/prescriptions", { params });
    return data;
  },

  async getPayments(params: ListParams = {}): Promise<PaginatedResponse<Payment>> {
    const { data } = await httpClient.get<PaginatedResponse<Payment>>("/admin/payments", { params });
    return data;
  },

  async getShipments(
    params: ListParams = {},
  ): Promise<
    PaginatedResponse<Shipment> & {
      summary?: {
        totalRiders: number;
        onlineRiders: number;
        unassignedOrders: number;
        activeDeliveries: number;
        deliveredCount: number;
      };
    }
  > {
    const { data } = await httpClient.get("/admin/logistics", { params });
    return data;
  },

  async getDeliveryAgents(params: { search?: string; status?: string } = {}): Promise<DeliveryAgentItem[]> {
    const { data } = await httpClient.get<DeliveryAgentItem[]>("/admin/logistics/agents", { params });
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
    const { data } = await httpClient.post<DeliveryAgentItem>("/admin/logistics/agents", payload);
    return data;
  },

  async updateDeliveryAgent(
    id: string,
    payload: {
      name?: string;
      phone?: string;
      email?: string;
      password?: string;
      vehicleType?: string;
      vehicleNumber?: string;
      drivingLicenseNumber?: string;
      status?: string;
      accountStatus?: string;
    },
  ): Promise<DeliveryAgentItem> {
    const { data } = await httpClient.put<DeliveryAgentItem>(`/admin/logistics/agents/${id}`, payload);
    return data;
  },

  async assignDeliveryAgent(orderId: string, agentId: string) {
    const { data } = await httpClient.post("/admin/logistics/assign", { orderId, agentId });
    return data;
  },

  async getUsers(params: ListParams = {}): Promise<PaginatedResponse<PlatformUser>> {
    const { data } = await httpClient.get<PaginatedResponse<PlatformUser>>("/admin/users", { params });
    return data;
  },

  async createUser(payload: {
    name: string;
    email?: string;
    phone: string;
    password?: string;
    role: string;
    status: string;
  }): Promise<PlatformUser> {
    const { data } = await httpClient.post<PlatformUser>("/admin/users", payload);
    return data;
  },

  async updateUser(
    id: string,
    payload: {
      name?: string;
      email?: string;
      phone?: string;
      password?: string;
      role?: string;
      status?: string;
    },
  ): Promise<PlatformUser> {
    const { data } = await httpClient.put<PlatformUser>(`/admin/users/${id}`, payload);
    return data;
  },

  async getSettings(): Promise<PlatformSettings> {
    const { data } = await httpClient.get<PlatformSettings>("/admin/settings");
    return data;
  },

  async updateSettings(settings: Partial<PlatformSettings>): Promise<PlatformSettings> {
    const { data } = await httpClient.put<PlatformSettings>("/admin/settings", settings);
    return data;
  },

  async getStoreDocuments(storeId: string) {
    const { data } = await httpClient.get<{ store: any; documents: any[] }>(`/admin/stores/${storeId}/documents`);
    return data;
  },

  async approveStore(storeId: string): Promise<void> {
    await httpClient.put(`/admin/stores/${storeId}/approve`);
  },

  async rejectStore(storeId: string): Promise<void> {
    await httpClient.put(`/admin/stores/${storeId}/reject`);
  },

  async getSystemStatus(): Promise<SystemStatus> {
    const { data } = await httpClient.get<SystemStatus>("/admin/system/status");
    return data;
  },

  async getNotifications() {
    const { data } = await httpClient.get<{ data: any[]; unreadCount: number }>("/admin/notifications");
    return data;
  },

  async markNotificationRead(id: string) {
    const { data } = await httpClient.put(`/admin/notifications/${id}/read`);
    return data;
  },

  async markAllNotificationsRead() {
    const { data } = await httpClient.put(`/admin/notifications/read-all`);
    return data;
  },

  async getNearbyPharmaciesForOrder(orderId: string) {
    const { data } = await httpClient.get<any[]>(`/admin/orders/${orderId}/nearby-pharmacies`);
    return data;
  },

  async forwardOrder(
    orderId: string,
    payload: {
      storeId: string;
      deliveryAgentId?: string;
      deliveryAgentName?: string;
      deliveryAgentPhone?: string;
    },
  ) {
    const { data } = await httpClient.put(`/admin/orders/${orderId}/forward`, payload);
    return data;
  },

  async getUnavailableRequests() {
    const { data } = await httpClient.get<any[]>(`/admin/unavailable-requests`);
    return data;
  },

  async updateUnavailableRequestStatus(id: string, status: string) {
    const { data } = await httpClient.put(`/admin/unavailable-requests/${id}/status`, { status });
    return data;
  },

  async getDoctors(approvalStatus = "ALL") {
    const { data } = await httpClient.get<any[]>(`/admin/doctors`, { params: { approvalStatus } });
    return data;
  },

  async approveDoctor(id: string) {
    const { data } = await httpClient.put(`/admin/doctors/${id}/approve`);
    return data;
  },

  async rejectDoctor(id: string, reason?: string) {
    const { data } = await httpClient.put(`/admin/doctors/${id}/reject`, { reason });
    return data;
  },

  async toggleDoctorStatus(id: string, isActive?: boolean) {
    const { data } = await httpClient.put(`/admin/doctors/${id}/status`, { isActive });
    return data;
  },

  async deleteDoctor(id: string) {
    const { data } = await httpClient.delete(`/admin/doctors/${id}`);
    return data;
  },

  async getAppointments() {
    const { data } = await httpClient.get<any[]>(`/admin/appointments`);
    return data;
  },

  async confirmAppointment(id: string, payload: { confirmedChamber: string; confirmedHours: string; serialNumber: string; adminNotes?: string }) {
    const { data } = await httpClient.put(`/admin/appointments/${id}/confirm`, payload);
    return data;
  },

  async getAmbulances() {
    const { data } = await httpClient.get<{ providers: any[]; requests: any[] }>(`/admin/ambulances`);
    return data;
  },

  async approveAmbulanceProvider(id: string) {
    const { data } = await httpClient.put(`/admin/ambulances/providers/${id}/approve`);
    return data;
  },

  async rejectAmbulanceProvider(id: string, reason?: string) {
    const { data } = await httpClient.put(`/admin/ambulances/providers/${id}/reject`, { reason });
    return data;
  },

  async dispatchAmbulance(requestId: string, providerId: string) {
    const { data } = await httpClient.put(`/admin/ambulances/requests/${requestId}/dispatch`, { providerId });
    return data;
  },

  async getBloodTests() {
    const { data } = await httpClient.get<{ labs: any[]; requests: any[] }>(`/admin/blood-tests`);
    return data;
  },

  async approveLab(id: string) {
    const { data } = await httpClient.put(`/admin/labs/${id}/approve`);
    return data;
  },

  async rejectLab(id: string, reason?: string) {
    const { data } = await httpClient.put(`/admin/labs/${id}/reject`, { reason });
    return data;
  },

  async setLabDiscount(id: string, discountPercent: number) {
    const { data } = await httpClient.put(`/admin/labs/${id}/discount`, { discountPercent });
    return data;
  },

  async dispatchBloodCollector(requestId: string, payload: { collectorName: string; collectorPhone: string; collectionDate?: string; collectionTimeSlot?: string }) {
    const { data } = await httpClient.put(`/admin/blood-tests/${requestId}/dispatch`, payload);
    return data;
  },

  async getDiagnostics() {
    const { data } = await httpClient.get<{ centers: any[]; tests: any[]; bookings: any[] }>(`/admin/diagnostics`);
    return data;
  },

  async approveDiagnosticCenter(id: string) {
    const { data } = await httpClient.put(`/admin/diagnostics/centers/${id}/approve`);
    return data;
  },

  async rejectDiagnosticCenter(id: string, reason?: string) {
    const { data } = await httpClient.put(`/admin/diagnostics/centers/${id}/reject`, { reason });
    return data;
  },

  async setDiagnosticCenterDiscount(id: string, discountPercent: number) {
    const { data } = await httpClient.put(`/admin/diagnostics/centers/${id}/discount`, { discountPercent });
    return data;
  },

  async getCareProviders() {
    const { data } = await httpClient.get<{ providers: any[]; bookings: any[] }>(`/admin/providers`);
    return data;
  },

  async approveCareProvider(id: string) {
    const { data } = await httpClient.put(`/admin/providers/${id}/approve`);
    return data;
  },

  async rejectCareProvider(id: string, reason?: string) {
    const { data } = await httpClient.put(`/admin/providers/${id}/reject`, { reason });
    return data;
  },

  async getMerchantCommissionBills() {
    const { data } = await httpClient.get<{
      todayDate: string;
      todayTotalSent: number;
      todayPaidByAdmin: number;
      bills: any[];
    }>(`/admin/merchant-bills`);
    return data;
  },

  async markMerchantBillPaid(id: string) {
    const { data } = await httpClient.put(`/admin/merchant-bills/${id}/mark-paid`);
    return data;
  },

  async updateCareProviderBookingStatus(id: string, status: string) {
    const { data } = await httpClient.put(`/admin/provider-bookings/${id}/status`, { status });
    return data;
  },
};
