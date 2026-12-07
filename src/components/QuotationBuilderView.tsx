import { useState } from 'react';
import { ArrowLeft, Plus, Trash2, UserPlus } from 'lucide-react';
import type {
  BusinessProfile,
  Customer,
  LineItem,
  Quotation,
  QuotationStatus,
} from '../types';
import {
  addDaysIso,
  calculateLineTotal,
  calculateTotals,
  formatCurrency,
} from '../utils/finance';
import {
  type CustomerInput,
  type ValidationErrors,
  hasErrors,
  validateCustomerInput,
  validateQuotationInput,
} from '../utils/validation';

interface QuotationBuilderViewProps {
  business: BusinessProfile;
  customers: Customer[];
  editingQuotation: Quotation | null;
  nextQuoteNumber: string;
  onSave: (payload: {
    id?: string;
    customerId: string;
    issueDate: string;
    validUntil: string;
    items: LineItem[];
    taxRate: number;
    terms: string;
    status: QuotationStatus;
  }) => void;
  onQuickAddCustomer: (input: CustomerInput) => Customer;
  onCancel: () => void;
}

const STATUS_OPTIONS: QuotationStatus[] = ['Draft', 'Sent', 'Accepted', 'Rejected'];

function createBlankLineItem(): LineItem {
  return {
    id: `li_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    description: '',
    quantity: 1,
    unitPrice: 0,
  };
}

export function QuotationBuilderView({
  business,
  customers,
  editingQuotation,
  nextQuoteNumber,
  onSave,
  onQuickAddCustomer,
  onCancel,
}: QuotationBuilderViewProps) {
  const todayIso = new Date().toISOString().slice(0, 10);

  const [customerId, setCustomerId] = useState(
    editingQuotation?.customerId ?? customers[0]?.id ?? ''
  );
  const [issueDate, setIssueDate] = useState(editingQuotation?.issueDate ?? todayIso);
  const [validUntil, setValidUntil] = useState(
    editingQuotation?.validUntil ?? addDaysIso(todayIso, 30)
  );
  const [status, setStatus] = useState<QuotationStatus>(
    editingQuotation?.status ?? 'Draft'
  );
  const [taxRate, setTaxRate] = useState<number>(
    editingQuotation?.taxRate ?? business.defaultTaxRate
  );
  const [terms, setTerms] = useState(
    editingQuotation?.terms ?? business.defaultTerms
  );
  const [items, setItems] = useState<LineItem[]>(
    editingQuotation?.items.length
      ? editingQuotation.items.map((i) => ({ ...i }))
      : [createBlankLineItem()]
  );

  const [errors, setErrors] = useState<
    ValidationErrors<'customerId' | 'issueDate' | 'validUntil' | 'taxRate' | 'items' | 'terms'>
  >({});

  // Quick-add customer inline drawer
  const [showQuickCustomer, setShowQuickCustomer] = useState(false);
  const [quickCustomer, setQuickCustomer] = useState<CustomerInput>({
    name: '',
    company: '',
    email: '',
    phone: '',
    address: '',
  });
  const [quickErrors, setQuickErrors] = useState<
    ValidationErrors<'name' | 'company' | 'email' | 'phone' | 'address'>
  >({});

  const totals = calculateTotals(items, taxRate);
  const symbol = business.currencySymbol || '$';
  const selectedCustomer = customers.find((c) => c.id === customerId);

  const updateItem = (id: string, field: keyof Omit<LineItem, 'id'>, rawValue: string) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        if (field === 'description') {
          return { ...item, description: rawValue };
        }
        const parsed = rawValue === '' ? 0 : Number(rawValue);
        return { ...item, [field]: Number.isFinite(parsed) ? parsed : 0 };
      })
    );
  };

  const addLineItem = () => {
    setItems((prev) => [...prev, createBlankLineItem()]);
  };

  const removeLineItem = (id: string) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((item) => item.id !== id) : prev));
  };

  const handleQuickCreateCustomer = () => {
    const validation = validateCustomerInput(quickCustomer);
    setQuickErrors(validation);
    if (hasErrors(validation)) return;

    const created = onQuickAddCustomer({
      name: quickCustomer.name.trim(),
      company: quickCustomer.company.trim(),
      email: quickCustomer.email.trim(),
      phone: quickCustomer.phone.trim(),
      address: quickCustomer.address.trim(),
    });
    setCustomerId(created.id);
    setQuickCustomer({ name: '', company: '', email: '', phone: '', address: '' });
    setQuickErrors({});
    setShowQuickCustomer(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateQuotationInput({
      customerId,
      issueDate,
      validUntil,
      taxRate,
      terms,
      items,
    });
    setErrors(validation);
    if (hasErrors(validation)) return;

    onSave({
      id: editingQuotation?.id,
      customerId,
      issueDate,
      validUntil,
      items: items.map((item) => ({
        ...item,
        description: item.description.trim(),
      })),
      taxRate,
      terms: terms.trim(),
      status,
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Top Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 whitespace-nowrap"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Quotations</span>
        </button>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span>Document Reference:</span>
          <span className="font-mono font-medium text-slate-900">
            {editingQuotation ? editingQuotation.quoteNumber : nextQuoteNumber}
          </span>
        </div>
      </div>

      {/* Main Grid: Details + Line Items on Left, Summary Sidebar on Right */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          {/* Customer & Metadata */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-slate-900">
                Customer &amp; Schedule
              </h2>
              <button
                type="button"
                onClick={() => setShowQuickCustomer((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 hover:text-teal-900 whitespace-nowrap"
              >
                <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{showQuickCustomer ? 'Cancel New Customer' : 'Quick Add Customer'}</span>
              </button>
            </div>

            {showQuickCustomer && (
              <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3">
                <p className="text-xs font-semibold text-slate-700">New Customer Details</p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="quick-company" className="block text-xs text-slate-600">
                      Company *
                    </label>
                    <input
                      id="quick-company"
                      type="text"
                      value={quickCustomer.company}
                      onChange={(e) =>
                        setQuickCustomer({ ...quickCustomer, company: e.target.value })
                      }
                      className="mt-1 w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm"
                    />
                    {quickErrors.company && (
                      <p className="mt-1 text-xs text-rose-600">{quickErrors.company}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="quick-name" className="block text-xs text-slate-600">
                      Contact Name *
                    </label>
                    <input
                      id="quick-name"
                      type="text"
                      value={quickCustomer.name}
                      onChange={(e) =>
                        setQuickCustomer({ ...quickCustomer, name: e.target.value })
                      }
                      className="mt-1 w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm"
                    />
                    {quickErrors.name && (
                      <p className="mt-1 text-xs text-rose-600">{quickErrors.name}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="quick-email" className="block text-xs text-slate-600">
                      Email *
                    </label>
                    <input
                      id="quick-email"
                      type="email"
                      value={quickCustomer.email}
                      onChange={(e) =>
                        setQuickCustomer({ ...quickCustomer, email: e.target.value })
                      }
                      className="mt-1 w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm"
                    />
                    {quickErrors.email && (
                      <p className="mt-1 text-xs text-rose-600">{quickErrors.email}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="quick-phone" className="block text-xs text-slate-600">
                      Phone *
                    </label>
                    <input
                      id="quick-phone"
                      type="tel"
                      value={quickCustomer.phone}
                      onChange={(e) =>
                        setQuickCustomer({ ...quickCustomer, phone: e.target.value })
                      }
                      className="mt-1 w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm"
                    />
                    {quickErrors.phone && (
                      <p className="mt-1 text-xs text-rose-600">{quickErrors.phone}</p>
                    )}
                  </div>
                </div>
                <div>
                  <label htmlFor="quick-address" className="block text-xs text-slate-600">
                    Billing Address *
                  </label>
                  <input
                    id="quick-address"
                    type="text"
                    value={quickCustomer.address}
                    onChange={(e) =>
                      setQuickCustomer({ ...quickCustomer, address: e.target.value })
                    }
                    className="mt-1 w-full rounded-md border border-slate-200 bg-white px-3 py-1.5 text-sm"
                  />
                  {quickErrors.address && (
                    <p className="mt-1 text-xs text-rose-600">{quickErrors.address}</p>
                  )}
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleQuickCreateCustomer}
                    className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
                  >
                    Create &amp; Select Customer
                  </button>
                </div>
              </div>
            )}

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="quote-customer"
                  className="block text-xs font-medium text-slate-700"
                >
                  Select Customer *
                </label>
                <select
                  id="quote-customer"
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
                >
                  <option value="">Choose a customer...</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.company} — {c.name}
                    </option>
                  ))}
                </select>
                {errors.customerId && (
                  <p className="mt-1 text-xs text-rose-600" role="alert">
                    {errors.customerId}
                  </p>
                )}
                {selectedCustomer && (
                  <p className="mt-1.5 text-xs text-slate-500">
                    {selectedCustomer.address} · {selectedCustomer.email}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="quote-issue-date"
                  className="block text-xs font-medium text-slate-700"
                >
                  Issue Date *
                </label>
                <input
                  id="quote-issue-date"
                  type="date"
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm tabular-nums text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
                />
                {errors.issueDate && (
                  <p className="mt-1 text-xs text-rose-600" role="alert">
                    {errors.issueDate}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="quote-valid-until"
                  className="block text-xs font-medium text-slate-700"
                >
                  Valid Until *
                </label>
                <input
                  id="quote-valid-until"
                  type="date"
                  value={validUntil}
                  onChange={(e) => setValidUntil(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm tabular-nums text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
                />
                {errors.validUntil && (
                  <p className="mt-1 text-xs text-rose-600" role="alert">
                    {errors.validUntil}
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Line Items */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Products &amp; Services
                </h2>
                <p className="text-xs text-slate-500">
                  Enter quantities and unit prices; totals calculate automatically.
                </p>
              </div>
              <button
                type="button"
                onClick={addLineItem}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Line Item</span>
              </button>
            </div>

            {errors.items && (
              <p className="mt-3 text-xs font-medium text-rose-600" role="alert">
                {errors.items}
              </p>
            )}

            <div className="mt-4 space-y-3">
              {/* Desktop Column Headers */}
              <div className="hidden sm:grid sm:grid-cols-12 sm:gap-3 border-b border-slate-100 pb-2 text-xs font-medium text-slate-500">
                <div className="col-span-6">Description</div>
                <div className="col-span-2 text-right">Qty</div>
                <div className="col-span-2 text-right">Unit Price</div>
                <div className="col-span-2 pr-8 text-right">Total</div>
              </div>

              {items.map((item, index) => {
                const lineTotal = calculateLineTotal(item.quantity, item.unitPrice);
                return (
                  <div
                    key={item.id}
                    className="grid grid-cols-1 gap-3 border-b border-slate-100 pb-3 sm:grid-cols-12 sm:items-center"
                  >
                    <div className="sm:col-span-6">
                      <label htmlFor={`item-desc-${index}`} className="sr-only">
                        Item {index + 1} description
                      </label>
                      <input
                        id={`item-desc-${index}`}
                        type="text"
                        value={item.description}
                        onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                        placeholder="Product or service description"
                        className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:col-span-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor={`item-qty-${index}`}
                          className="mb-1 block text-xs text-slate-500 sm:sr-only"
                        >
                          Quantity
                        </label>
                        <input
                          id={`item-qty-${index}`}
                          type="number"
                          min="0.01"
                          step="any"
                          value={item.quantity === 0 ? '' : item.quantity}
                          onChange={(e) => updateItem(item.id, 'quantity', e.target.value)}
                          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-right font-mono text-sm tabular-nums text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor={`item-price-${index}`}
                          className="mb-1 block text-xs text-slate-500 sm:sr-only"
                        >
                          Unit Price
                        </label>
                        <input
                          id={`item-price-${index}`}
                          type="number"
                          min="0"
                          step="0.01"
                          value={item.unitPrice === 0 ? '' : item.unitPrice}
                          onChange={(e) => updateItem(item.id, 'unitPrice', e.target.value)}
                          placeholder="0.00"
                          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-right font-mono text-sm tabular-nums text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 sm:col-span-2 sm:justify-end">
                      <span className="font-mono text-sm font-medium tabular-nums text-slate-900">
                        {formatCurrency(lineTotal, symbol)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeLineItem(item.id)}
                        disabled={items.length === 1}
                        aria-label={`Remove line item ${index + 1}`}
                        className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-700 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Terms */}
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <label htmlFor="quote-terms" className="block text-sm font-semibold text-slate-900">
              Terms &amp; Validity Conditions *
            </label>
            <textarea
              id="quote-terms"
              rows={3}
              value={terms}
              onChange={(e) => setTerms(e.target.value)}
              className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
              placeholder="Payment schedule, deposit requirements, and offer validity terms..."
            />
            {errors.terms && (
              <p className="mt-1 text-xs text-rose-600" role="alert">
                {errors.terms}
              </p>
            )}
          </section>
        </div>

        {/* Right Summary Column */}
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-semibold text-slate-900">Summary &amp; Tax</h2>

            <div className="mt-4 space-y-4">
              <div>
                <label htmlFor="quote-status" className="block text-xs font-medium text-slate-700">
                  Quotation Status
                </label>
                <select
                  id="quote-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as QuotationStatus)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
                >
                  {STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="quote-tax" className="block text-xs font-medium text-slate-700">
                  Tax Rate (%)
                </label>
                <input
                  id="quote-tax"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={taxRate}
                  onChange={(e) => {
                    const parsed = e.target.value === '' ? 0 : Number(e.target.value);
                    setTaxRate(Number.isFinite(parsed) ? parsed : 0);
                  }}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
                />
                {errors.taxRate && (
                  <p className="mt-1 text-xs text-rose-600" role="alert">
                    {errors.taxRate}
                  </p>
                )}
              </div>

              <dl className="space-y-2.5 border-t border-slate-200 pt-4 text-sm">
                <div className="flex items-center justify-between text-slate-600">
                  <dt>Subtotal</dt>
                  <dd
                    className="font-mono tabular-nums text-slate-900"
                    data-testid="builder-subtotal"
                  >
                    {formatCurrency(totals.subtotal, symbol)}
                  </dd>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <dt>Tax ({taxRate}%)</dt>
                  <dd className="font-mono tabular-nums text-slate-900" data-testid="builder-tax">
                    {formatCurrency(totals.taxAmount, symbol)}
                  </dd>
                </div>
                <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-base font-semibold text-slate-900">
                  <dt>Grand Total</dt>
                  <dd
                    className="font-mono tabular-nums text-teal-800"
                    data-testid="builder-grand-total"
                  >
                    {formatCurrency(totals.grandTotal, symbol)}
                  </dd>
                </div>
              </dl>

              <button
                type="submit"
                className="w-full rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-teal-800"
              >
                {editingQuotation ? 'Update Quotation' : 'Save Quotation'}
              </button>
            </div>
          </section>
        </div>
      </div>
    </form>
  );
}
