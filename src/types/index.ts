export type QuotationStatus = 'Draft' | 'Sent' | 'Accepted' | 'Rejected';

export type PaymentStatus = 'Unpaid' | 'Paid' | 'Overdue';

export type NavView =
  | 'dashboard'
  | 'quotations'
  | 'quotation-builder'
  | 'invoices'
  | 'customers'
  | 'settings';

export interface BusinessProfile {
  name: string;
  email: string;
  phone: string;
  address: string;
  website: string;
  taxId: string;
  currencySymbol: string;
  defaultTaxRate: number;
  defaultTerms: string;
}

export interface Customer {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  address: string;
  notes?: string;
  isSample?: boolean;
  createdAt: string;
}

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface Quotation {
  id: string;
  quoteNumber: string;
  customerId: string;
  customerSnapshot: {
    name: string;
    company: string;
    email: string;
    phone: string;
    address: string;
  };
  issueDate: string;
  validUntil: string;
  items: LineItem[];
  taxRate: number;
  subtotal: number;
  taxAmount: number;
  grandTotal: number;
  terms: string;
  notes?: string;
  status: QuotationStatus;
  convertedInvoiceId?: string;
  isSample?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  quotationId?: string;
  quoteNumber?: string;
  customerId: string;
  customerSnapshot: {
    name: string;
    company: string;
    email: string;
    phone: string;
    address: string;
  };
  issueDate: string;
  dueDate: string;
  items: LineItem[];
  taxRate: number;
  subtotal: number;
  taxAmount: number;
  grandTotal: number;
  terms: string;
  paymentStatus: PaymentStatus;
  paidAt?: string;
  paymentNote?: string;
  isSample?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AppState {
  business: BusinessProfile;
  customers: Customer[];
  quotations: Quotation[];
  invoices: Invoice[];
}
