import type {
  Customer,
  Invoice,
  LineItem,
  PaymentStatus,
  Quotation,
  QuotationStatus,
} from '../types';

export interface TotalsSummary {
  subtotal: number;
  taxAmount: number;
  grandTotal: number;
}

export interface DashboardMetrics {
  totalQuotations: number;
  acceptedQuotations: number;
  pendingQuotations: number;
  rejectedQuotations: number;
  totalInvoiceValue: number;
  paidInvoiceValue: number;
  outstandingInvoiceValue: number;
  overdueInvoiceCount: number;
  acceptanceRate: number;
}

export function roundCurrency(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateLineTotal(quantity: number, unitPrice: number): number {
  const safeQty = Number.isFinite(quantity) && quantity > 0 ? quantity : 0;
  const safePrice = Number.isFinite(unitPrice) && unitPrice >= 0 ? unitPrice : 0;
  return roundCurrency(safeQty * safePrice);
}

export function calculateTotals(items: LineItem[], taxRate: number): TotalsSummary {
  const safeTaxRate = Number.isFinite(taxRate) && taxRate >= 0 ? taxRate : 0;
  const subtotal = roundCurrency(
    items.reduce((sum, item) => sum + calculateLineTotal(item.quantity, item.unitPrice), 0)
  );
  const taxAmount = roundCurrency(subtotal * (safeTaxRate / 100));
  const grandTotal = roundCurrency(subtotal + taxAmount);

  return { subtotal, taxAmount, grandTotal };
}

export function formatCurrency(amount: number, symbol = '$'): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(safe));
  return safe < 0 ? `-${symbol}${formatted}` : `${symbol}${formatted}`;
}

export function formatDateDisplay(isoDate: string): string {
  if (!isoDate) return '—';
  const parts = isoDate.split('T')[0].split('-');
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const month = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  const date = new Date(Date.UTC(year, month, day));
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function addDaysIso(baseIsoDate: string, days: number): string {
  const parts = baseIsoDate.split('T')[0].split('-');
  const date =
    parts.length === 3
      ? new Date(Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])))
      : new Date();
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function generateNextNumber(prefix: 'QT' | 'INV', existingNumbers: string[], year: number): string {
  const yearPrefix = `${prefix}-${year}-`;
  let maxSeq = 0;
  for (const num of existingNumbers) {
    if (num.startsWith(yearPrefix)) {
      const suffix = num.slice(yearPrefix.length);
      const parsed = Number.parseInt(suffix, 10);
      if (Number.isFinite(parsed) && parsed > maxSeq) {
        maxSeq = parsed;
      }
    }
  }
  const nextSeq = String(maxSeq + 1).padStart(3, '0');
  return `${yearPrefix}${nextSeq}`;
}

export function computeDashboardMetrics(
  quotations: Quotation[],
  invoices: Invoice[]
): DashboardMetrics {
  const totalQuotations = quotations.length;
  const acceptedQuotations = quotations.filter((q) => q.status === 'Accepted').length;
  const pendingQuotations = quotations.filter(
    (q) => q.status === 'Draft' || q.status === 'Sent'
  ).length;
  const rejectedQuotations = quotations.filter((q) => q.status === 'Rejected').length;

  const totalInvoiceValue = roundCurrency(
    invoices.reduce((sum, inv) => sum + inv.grandTotal, 0)
  );
  const paidInvoiceValue = roundCurrency(
    invoices
      .filter((inv) => inv.paymentStatus === 'Paid')
      .reduce((sum, inv) => sum + inv.grandTotal, 0)
  );
  const outstandingInvoiceValue = roundCurrency(
    invoices
      .filter((inv) => inv.paymentStatus !== 'Paid')
      .reduce((sum, inv) => sum + inv.grandTotal, 0)
  );
  const overdueInvoiceCount = invoices.filter((inv) => inv.paymentStatus === 'Overdue').length;

  const decidedCount = acceptedQuotations + rejectedQuotations;
  const acceptanceRate =
    decidedCount > 0 ? Math.round((acceptedQuotations / decidedCount) * 100) : 0;

  return {
    totalQuotations,
    acceptedQuotations,
    pendingQuotations,
    rejectedQuotations,
    totalInvoiceValue,
    paidInvoiceValue,
    outstandingInvoiceValue,
    overdueInvoiceCount,
    acceptanceRate,
  };
}

export function convertQuotationToInvoice(
  quotation: Quotation,
  existingInvoiceNumbers: string[],
  todayIso: string,
  dueDays = 14
): Invoice {
  const year = Number(todayIso.slice(0, 4)) || new Date().getFullYear();
  const invoiceNumber = generateNextNumber('INV', existingInvoiceNumbers, year);
  const nowIso = new Date().toISOString();

  return {
    id: `inv_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    invoiceNumber,
    quotationId: quotation.id,
    quoteNumber: quotation.quoteNumber,
    customerId: quotation.customerId,
    customerSnapshot: { ...quotation.customerSnapshot },
    issueDate: todayIso,
    dueDate: addDaysIso(todayIso, dueDays),
    items: quotation.items.map((item) => ({ ...item })),
    taxRate: quotation.taxRate,
    subtotal: quotation.subtotal,
    taxAmount: quotation.taxAmount,
    grandTotal: quotation.grandTotal,
    terms: quotation.terms,
    paymentStatus: 'Unpaid',
    isSample: false,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export function filterCustomers(customers: Customer[], query: string): Customer[] {
  const q = query.trim().toLowerCase();
  if (!q) return customers;
  return customers.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.company.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q)
  );
}

export function filterQuotations(
  quotations: Quotation[],
  query: string,
  statusFilter: QuotationStatus | 'All'
): Quotation[] {
  const q = query.trim().toLowerCase();
  return quotations.filter((quote) => {
    if (statusFilter !== 'All' && quote.status !== statusFilter) {
      return false;
    }
    if (!q) return true;
    return (
      quote.quoteNumber.toLowerCase().includes(q) ||
      quote.customerSnapshot.name.toLowerCase().includes(q) ||
      quote.customerSnapshot.company.toLowerCase().includes(q) ||
      quote.items.some((item) => item.description.toLowerCase().includes(q))
    );
  });
}

export function filterInvoices(
  invoices: Invoice[],
  query: string,
  statusFilter: PaymentStatus | 'All'
): Invoice[] {
  const q = query.trim().toLowerCase();
  return invoices.filter((inv) => {
    if (statusFilter !== 'All' && inv.paymentStatus !== statusFilter) {
      return false;
    }
    if (!q) return true;
    return (
      inv.invoiceNumber.toLowerCase().includes(q) ||
      (inv.quoteNumber && inv.quoteNumber.toLowerCase().includes(q)) ||
      inv.customerSnapshot.name.toLowerCase().includes(q) ||
      inv.customerSnapshot.company.toLowerCase().includes(q)
    );
  });
}
