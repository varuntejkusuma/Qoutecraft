import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateLineTotal,
  calculateTotals,
  computeDashboardMetrics,
  convertQuotationToInvoice,
  filterCustomers,
  filterInvoices,
  filterQuotations,
  formatCurrency,
  generateNextNumber,
} from './finance';
import {
  hasErrors,
  validateBusinessProfile,
  validateCustomerInput,
  validateQuotationInput,
} from './validation';
import { createSampleData } from '../data/sampleData';
import { countSampleRecords, removeSampleRecords } from './storage';

test('calculateLineTotal and calculateTotals handle decimals cleanly', () => {
  assert.equal(calculateLineTotal(3, 19.99), 59.97);
  const totals = calculateTotals(
    [
      { id: '1', description: 'Design', quantity: 2, unitPrice: 125.5 },
      { id: '2', description: 'Print', quantity: 3, unitPrice: 19.99 },
    ],
    8.5
  );
  assert.equal(totals.subtotal, 310.97);
  assert.equal(totals.taxAmount, 26.43);
  assert.equal(totals.grandTotal, 337.4);
});

test('generateNextNumber increments sequential numbers per year', () => {
  assert.equal(generateNextNumber('QT', ['QT-2026-001', 'QT-2026-005'], 2026), 'QT-2026-006');
  assert.equal(generateNextNumber('INV', ['INV-2025-099'], 2026), 'INV-2026-001');
});

test('computeDashboardMetrics aggregates sample data accurately', () => {
  const sample = createSampleData();
  const metrics = computeDashboardMetrics(sample.quotations, sample.invoices);
  assert.equal(metrics.totalQuotations, 5);
  assert.equal(metrics.acceptedQuotations, 2);
  assert.equal(metrics.pendingQuotations, 2); // 1 Draft + 1 Sent
  assert.equal(metrics.rejectedQuotations, 1);
  assert.equal(metrics.overdueInvoiceCount, 1);
  assert.equal(metrics.totalInvoiceValue, 12672.8);
  assert.equal(metrics.paidInvoiceValue, 8354.5);
  assert.equal(metrics.outstandingInvoiceValue, 4318.3);
});

test('convertQuotationToInvoice copies customer, items, and totals into an unpaid invoice', () => {
  const sample = createSampleData();
  const quote = sample.quotations[2]; // QT-2026-003
  const invoice = convertQuotationToInvoice(
    quote,
    sample.invoices.map((i) => i.invoiceNumber),
    '2026-12-07',
    14
  );
  assert.equal(invoice.invoiceNumber, 'INV-2026-004');
  assert.equal(invoice.quotationId, quote.id);
  assert.equal(invoice.quoteNumber, quote.quoteNumber);
  assert.equal(invoice.grandTotal, quote.grandTotal);
  assert.equal(invoice.paymentStatus, 'Unpaid');
  assert.equal(invoice.dueDate, '2026-12-21');
  assert.equal(invoice.isSample, false);
});

test('validation rejects incomplete customer, quotation, and business forms', () => {
  const custErr = validateCustomerInput({
    name: '',
    company: '',
    email: 'invalid-email',
    phone: '',
    address: '',
  });
  assert.equal(hasErrors(custErr), true);
  assert.ok(custErr.name);
  assert.ok(custErr.email);

  const validCust = validateCustomerInput({
    name: 'Clara Jensen',
    company: 'Northwind Bakery',
    email: 'clara@northwind.example',
    phone: '+1 503-555-0194',
    address: '418 Pine St, Portland, OR',
  });
  assert.equal(hasErrors(validCust), false);

  const quoteErr = validateQuotationInput({
    customerId: '',
    issueDate: '2026-12-10',
    validUntil: '2026-12-01',
    taxRate: -5,
    terms: '',
    items: [{ id: '1', description: '', quantity: 0, unitPrice: -10 }],
  });
  assert.equal(hasErrors(quoteErr), true);
  assert.ok(quoteErr.customerId);
  assert.ok(quoteErr.validUntil);
  assert.ok(quoteErr.taxRate);
  assert.ok(quoteErr.items);

  const bizErr = validateBusinessProfile({
    name: '',
    email: 'bad',
    phone: '',
    address: '',
    website: '',
    taxId: '',
    currencySymbol: '',
    defaultTaxRate: 150,
    defaultTerms: '',
  });
  assert.equal(hasErrors(bizErr), true);
});

test('search and filter helpers match expected records', () => {
  const sample = createSampleData();
  assert.equal(filterCustomers(sample.customers, 'harborline').length, 1);
  assert.equal(filterQuotations(sample.quotations, '', 'Accepted').length, 2);
  assert.equal(filterQuotations(sample.quotations, 'packaging', 'All').length, 1);
  assert.equal(filterInvoices(sample.invoices, '', 'Overdue').length, 1);
  assert.equal(filterInvoices(sample.invoices, 'INV-2026-001', 'All').length, 1);
});

test('sample record counting and cleanup remove only seeded records', () => {
  const sample = createSampleData();
  assert.equal(countSampleRecords(sample), 12);
  const withCustom = {
    ...sample,
    customers: [
      ...sample.customers,
      {
        id: 'cust_real_1',
        name: 'Real Client',
        company: 'Real Co',
        email: 'real@example.com',
        phone: '555-1234',
        address: '100 Main St',
        isSample: false,
        createdAt: '2026-12-07T00:00:00.000Z',
      },
    ],
  };
  const cleaned = removeSampleRecords(withCustom);
  assert.equal(cleaned.customers.length, 1);
  assert.equal(cleaned.quotations.length, 0);
  assert.equal(cleaned.invoices.length, 0);
  assert.equal(formatCurrency(1234.5, '$'), '$1,234.50');
});
