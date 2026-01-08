export interface Company {
    id: string;
    name: string;
    address: string;
    email: string;
    phone: string;
    taxId: string;
}

export interface Product {
    id: string;
    sku?: string;
    name: string;
    description: string;
    price: number;
    unit: string;
}

export interface LineItem {
    productId?: string;
    description: string;
    quantity: number;
    unitPrice: number;
    unit?: string;
    total: number;
}

export interface Quotation {
    id: string;
    number: string;
    companyId: string; // Foreign Key to Company
    companyName: string; // Denormalized for display convenience
    date: string; // ISO Date
    dueDate: string;
    items: LineItem[];
    totalAmount: number;
    discount?: number;
    vatEnabled?: boolean;
    status: 'Draft' | 'Sent' | 'Accepted' | 'Rejected' | 'Completed';
}

export interface PurchaseOrder {
    id: string;
    number: string;
    companyId: string; // Vendor
    companyName: string;
    date: string;
    deliveryDate: string;
    items: LineItem[];
    totalAmount: number;
    status: 'Pending' | 'Approved' | 'Completed' | 'Cancelled';
}

export interface DashboardStats {
    totalRevenue: number;
    totalExpenses: number;
    netProfit: number;
    pendingQuotes: number;
    pendingPOs: number;
}

export interface BusinessProfile {
    name: string;
    address: string;
    taxId: string;
    phone: string;
    email: string;
    logoUrl: string;
}
