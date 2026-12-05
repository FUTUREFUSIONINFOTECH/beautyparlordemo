export type PortalRole = 'customer' | 'seller' | 'delivery' | 'admin';
export type DeviceMode = 'mobile' | 'desktop';

export type OrderStatus =
  | 'Order Placed'
  | 'Order Confirmed'
  | 'Processing'
  | 'Packed'
  | 'Ready for Pickup'
  | 'Delivery Partner Assigned'
  | 'Picked Up'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled'
  | 'Returned';

export const ORDER_TRACKING_STEPS: OrderStatus[] = [
  'Order Placed',
  'Order Confirmed',
  'Processing',
  'Packed',
  'Ready for Pickup',
  'Delivery Partner Assigned',
  'Picked Up',
  'Out for Delivery',
  'Delivered',
];

export type PaymentMethod =
  | 'UPI'
  | 'Google Pay'
  | 'PhonePe'
  | 'Credit Card'
  | 'Debit Card'
  | 'Net Banking'
  | 'Cash on Delivery';

export type PaymentStatus = 'Paid' | 'Pending COD' | 'Collected' | 'Failed' | 'Refunded';

export type PartnerType =
  | 'Local Delivery Partner'
  | 'Swiggy Delivery Partner'
  | 'Professional Courier Service'
  | 'Independent Delivery Agent'
  | 'Express Salon Fleet';

export interface Category {
  id: string;
  name: string;
  subcategories: string[];
  enabled: boolean;
  productCount?: number;
}

export interface Seller {
  id: string;
  parlourName: string;
  ownerName: string;
  mobile: string;
  email: string;
  address: string;
  city: string;
  gstNumber: string;
  registrationCode: string;
  commissionRate: number; // percentage
  status: 'approved' | 'pending' | 'deactivated';
  joinedAt: string;
  rating: number;
  logoUrl: string;
}

export interface ProductReview {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Product {
  id: string;
  sellerId: string;
  sellerName: string;
  name: string;
  brand: string;
  category: string;
  subcategory: string;
  sku: string;
  price: number;
  discountPrice: number;
  stock: number;
  lowStockThreshold: number;
  description: string;
  specifications: Record<string, string>;
  variants?: string[];
  imageUrl: string;
  galleryImages?: string[];
  featured: boolean;
  trending: boolean;
  popular: boolean;
  latest?: boolean;
  approvalStatus: 'approved' | 'pending' | 'rejected';
  active: boolean;
  rating: number;
  reviews: ProductReview[];
  createdAt: string;
}

export interface InventoryTransaction {
  id: string;
  productId: string;
  productName: string;
  sellerId: string;
  type: 'stock_in' | 'stock_out' | 'order_deduction' | 'return_restock';
  quantityChange: number;
  previousStock: number;
  newStock: number;
  note: string;
  timestamp: string;
}

export interface Address {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  line1: string;
  city: string;
  postalCode: string;
  isDefault: boolean;
}

export interface Customer {
  id: string;
  name: string;
  mobile: string;
  email: string;
  verifiedOtp: boolean;
  status: 'active' | 'blocked';
  joinedAt: string;
  addresses: Address[];
}

export interface DeliveryPartner {
  id: string;
  fullName: string;
  mobile: string;
  email: string;
  address: string;
  serviceName: string;
  partnerType: PartnerType;
  vehicleDetails: string;
  idProofRef: string;
  status: 'approved' | 'pending' | 'deactivated';
  available: boolean;
  completedDeliveries: number;
  totalEarnings: number;
  availableBalance: number;
  withdrawnAmount: number;
  payoutAccount?: string;
  rating: number;
}

export interface DeliveryPayoutRequest {
  id: string;
  partnerId: string;
  partnerName: string;
  amount: number;
  method: 'UPI' | 'Bank Transfer';
  accountDetails: string;
  status: 'Pending' | 'Paid' | 'Rejected';
  referenceId: string;
  requestedAt: string;
  processedAt?: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  brand: string;
  sellerId: string;
  sellerName: string;
  imageUrl: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderTimelineEntry {
  status: OrderStatus;
  timestamp: string;
  actor: string;
  note?: string;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  deliveryAddress: Address;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  couponCode?: string;
  deliveryCharge: number;
  totalAmount: number;
  platformCommission: number;
  sellerEarnings: number;
  deliveryFee: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  transactionId: string;
  status: OrderStatus;
  deliveryPartnerId?: string;
  deliveryPartnerName?: string;
  deliveryPartnerPhone?: string;
  deliveryPartnerType?: PartnerType;
  deliveryOtp: string;
  proofOfDeliveryNote?: string;
  createdAt: string;
  updatedAt: string;
  timeline: OrderTimelineEntry[];
}

export interface ReturnRequest {
  id: string;
  orderId: string;
  customerId: string;
  customerName: string;
  sellerId: string;
  productId: string;
  productName: string;
  requestType: 'Return' | 'Exchange';
  reason: string;
  proofImageUrl: string;
  status: 'Pending Review' | 'Approved' | 'Pickup Assigned' | 'Collected & Inspected' | 'Refunded' | 'Exchanged' | 'Rejected';
  refundAmount: number;
  refundStatus: 'Not Initiated' | 'Processing' | 'Completed';
  pickupPartnerId?: string;
  pickupPartnerName?: string;
  createdAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  minOrderValue: number;
  expiryDate: string;
  usageLimit: number;
  usedCount: number;
  active: boolean;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  imageUrl: string;
  active: boolean;
  displayPeriod: string;
}

export interface AppNotification {
  id: string;
  recipientRole: PortalRole;
  recipientId?: string;
  title: string;
  message: string;
  type: 'order' | 'payment' | 'delivery' | 'return' | 'promo' | 'account';
  read: boolean;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  customerId: string;
  customerName: string;
  subject: string;
  message: string;
  orderId?: string;
  status: 'Open' | 'In Review' | 'Resolved';
  createdAt: string;
}

export interface AuditLog {
  id: string;
  actor: string;
  role: PortalRole;
  action: string;
  details: string;
  timestamp: string;
}

export interface WebsiteSettings {
  siteName: string;
  supportEmail: string;
  supportPhone: string;
  defaultCommissionRate: number;
  freeDeliveryThreshold: number;
  standardDeliveryFee: number;
  taxPercent: number;
  paymentGatewayName: string;
  codEnabled: boolean;
}

export interface EcosystemState {
  categories: Category[];
  sellers: Seller[];
  products: Product[];
  inventoryTransactions: InventoryTransaction[];
  customers: Customer[];
  deliveryPartners: DeliveryPartner[];
  deliveryPayouts: DeliveryPayoutRequest[];
  orders: Order[];
  returns: ReturnRequest[];
  coupons: Coupon[];
  banners: Banner[];
  notifications: AppNotification[];
  supportTickets: SupportTicket[];
  auditLogs: AuditLog[];
  settings: WebsiteSettings;
}
