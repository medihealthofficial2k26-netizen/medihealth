export type UserRole = "super_admin" | "merchant" | "support" | "logistics";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  pharmacyName?: string;
  pharmacyLocation?: string;
  pharmacyStatus?: "online" | "offline";
  storeId?: string;
  storeStatus?: string;
}

export interface ApiError {
  message: string;
  statusCode: number;
  errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export interface ListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
}

export interface TrendStat {
  label: string;
  value: string | number;
  changePercent: number;
  changeLabel: string;
  sparkline: number[];
  variant: "teal" | "blue" | "orange" | "purple" | "green" | "red";
  href?: string;
  linkLabel?: string;
}

export interface AdminDashboardStats {
  totalOrders: TrendStat;
  activeStores: TrendStat;
  pendingPrescriptions: TrendStat;
  revenue: TrendStat;
}

export type StoreApprovalStatus = "pending" | "approved" | "rejected";
export type StoreStatus = "active" | "pending" | "suspended" | "rejected";

export interface PendingStore {
  id: string;
  name: string;
  license: string;
  city: string;
  state: string;
  status: StoreApprovalStatus;
  logoColor: string;
  logoInitials: string;
}

export interface Store extends PendingStore {
  ownerName: string;
  phone: string;
  email: string;
  ordersCount: number;
  revenue: number;
  joinedAt: string;
  storeStatus: StoreStatus;
}

export type ProductStatus = "active" | "inactive" | "out_of_stock";

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  form?: string;
  packingSize?: string;
  brandName?: string;
  composition?: string;
  compositionName?: string;
  description?: string;
  storageCondition?: string;
  isPrescriptionRequired?: boolean;
  isColdChainRequired?: boolean;
  isActive?: boolean;
  rawStatus?: string;
  price: number;
  mrp?: number;
  stock: number;
  status: ProductStatus;
  manufacturer: string;
  storeCount: number;
  imageUrl?: string;
}

export type OrderStatus =
  | "pending"
  | "processing"
  | "ready"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  storeName: string;
  itemsCount: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
  paymentMethod: string;
}

export type RxStatus = "pending" | "under_review" | "approved" | "rejected";

export interface Prescription {
  id: string;
  prescriptionNumber: string;
  patientName: string;
  storeName: string;
  status: RxStatus;
  submittedAt: string;
  medicinesCount: number;
  doctorName: string;
}

export type PaymentStatus = "completed" | "pending" | "failed" | "processing";
export type PaymentType = "payout" | "refund" | "commission" | "settlement";

export interface Payment {
  id: string;
  transactionId: string;
  storeName: string;
  amount: number;
  type: PaymentType;
  status: PaymentStatus;
  date: string;
  method: string;
}

export type ShipmentStatus =
  | "unassigned"
  | "assigned"
  | "picked_up"
  | "in_transit"
  | "delivered"
  | "failed";

export interface Shipment {
  id: string;
  deliveryId?: string | null;
  orderId?: string;
  trackingId: string;
  orderNumber: string;
  partner: string;
  from: string;
  to: string;
  status: ShipmentStatus;
  rawStatus?: string;
  estimatedDelivery: string;
  driverId?: string | null;
  driverName?: string;
  driverPhone?: string;
  vehicleNumber?: string;
  amount?: number;
  paymentStatus?: string;
}

export interface DeliveryAgentItem {
  id: string;
  userId?: string | null;
  name: string;
  phone: string;
  email?: string;
  vehicleType: string;
  vehicleNumber?: string;
  drivingLicenseNumber?: string;
  status: string;
  accountStatus?: string;
  rating: number;
  activeDeliveries?: number;
  completedDeliveries?: number;
}

export type PlatformUserStatus = "active" | "inactive" | "suspended";

export interface PlatformUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: PlatformUserStatus;
  lastActive: string;
  storesCount?: number;
  phone?: string;
}

export interface SystemService {
  name: string;
  status: "operational" | "degraded" | "down";
  uptime: string;
}

export interface PlatformSettings {
  platformName: string;
  supportEmail: string;
  commissionRate: number;
  autoApproveStores: boolean;
  maintenanceMode: boolean;
  bankAccountHolder?: string;
  bankName?: string;
  bankAccountNumber?: string;
  ifscCode?: string;
  upiId?: string;
  notifications: {
    emailAlerts: boolean;
    smsAlerts: boolean;
    orderAlerts: boolean;
  };
  services: SystemService[];
}

export interface MerchantDashboardStats {
  todaysOrders: TrendStat;
  revenue: TrendStat;
  pendingRx: TrendStat;
  lowStock: TrendStat;
}

export interface PrescriptionOrderItem {
  id: string;
  name: string;
  imageUrl?: string;
  dosage: string;
  quantity: number;
  price: number;
}

export interface PrescriptionReview {
  id: string;
  prescriptionNumber: string;
  patientName: string;
  time: string;
  isNew: boolean;
  imageUrl?: string;
  items: PrescriptionOrderItem[];
  totalAmount: number;
}

export type StockStatus = "in_stock" | "low_stock" | "out_of_stock";

export interface InventoryItem {
  id: string;
  medicineId?: string;
  name: string;
  sku: string;
  category: string;
  brandName?: string;
  compositionName?: string;
  form?: string;
  packingSize?: string;
  manufacturer?: string;
  isPrescriptionRequired?: boolean;
  isActive?: boolean;
  quantity: number;
  reorderLevel: number;
  price: number;
  mrp?: number;
  rackLocation?: string;
  imageUrl?: string;
  status: StockStatus;
  lastRestocked: string;
  expiryDate: string;
}

export interface MerchantOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  itemsCount: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
  hasPrescription: boolean;
}

export interface MerchantPrescription {
  id: string;
  prescriptionNumber: string;
  patientName: string;
  doctorName: string;
  status: RxStatus;
  submittedAt: string;
  medicinesCount: number;
  totalAmount: number;
}

export interface SyncLog {
  id: string;
  action: string;
  syncType?: string;
  status: "success" | "failed" | "partial";
  rawStatus?: string;
  recordsAffected: number;
  timestamp: string;
  message: string;
}

export interface MargErpStatus {
  connected: boolean;
  agentStatus?: string;
  storeId?: string;
  softwareType?: string;
  softwareLabel?: string;
  clientUser?: string;
  hasToken?: boolean;
  tokenPreview?: string | null;
  erpSyncEndpoint?: string;
  lastSync: string | null;
  lastHeartbeat?: string;
  version: string;
  syncIntervalMinutes?: number;
  autoSyncEnabled?: boolean;
  totalSkus?: number;
  pendingRecords?: number;
  pendingQueueSize?: number;
  lastError?: string | null;
}

export interface SaveErpConfigPayload {
  softwareType?: string;
  clientUser?: string;
  apiToken?: string;
  syncIntervalMinutes?: number;
  autoSyncEnabled?: boolean;
}

export interface DeliveryShipment {
  id: string;
  deliveryId?: string | null;
  orderId?: string;
  orderNumber: string;
  customerName: string;
  address: string;
  amount?: number;
  paymentStatus?: string;
  status: ShipmentStatus;
  rawStatus?: string;
  partner: string;
  driverId?: string | null;
  driverName: string;
  driverPhone: string;
  vehicleNumber?: string;
  estimatedDelivery: string;
}

export interface AnalyticsData {
  summary: TrendStat[];
  monthlyRevenue: { month: string; revenue: number }[];
  topProducts: { name: string; sold: number; revenue: number }[];
  ordersByStatus: { status: string; count: number; color: string }[];
}

export interface MerchantSettings {
  pharmacyName: string;
  ownerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  license: string;
  gstNumber: string;
  isOnline: boolean;
  openingHours: string;
  deliveryRadius: number;
  notifications: {
    newOrders: boolean;
    lowStock: boolean;
    prescriptions: boolean;
    margSync: boolean;
  };
}

export interface SystemStatus {
  operational: boolean;
  message: string;
}
