import { useState } from 'react';
import { CheckCircle2, Download, Eye, Search, Trash2, X } from 'lucide-react';
import type { BusinessProfile, Invoice, PaymentStatus } from '../types';
import { filterInvoices, formatCurrency, formatDateDisplay } from '../utils/finance';
import { downloadInvoicePdf } from '../utils/pdfGenerator';
import { ConfirmDialog } from './ConfirmDialog';
import { PaymentStatusText } from './StatusText';

interface InvoicesViewProps {
  invoices: Invoice[];
  business: BusinessProfile;
  onUpdatePayment: (
    id: string,
    status: PaymentStatus,
    details?: { paidAt?: string; paymentNote?: string }
  ) => void;
  onPreview: (invoice: Invoice) => void;
  onDelete: (id: string) => void;
  onGoToQuotations: () => void;
  onNotify: (message: string) => void;
}

const FILTER_TABS: Array<PaymentStatus | 'All'> = ['All', 'Unpaid', 'Paid', 'Overdue'];
const PAYMENT_OPTIONS: PaymentStatus[] = ['Unpaid', 'Paid', 'Overdue'];

export function InvoicesView({
  invoices,
  business,
  onUpdatePayment,
  onPreview,
  onDelete,
  onGoToQuotations,
  onNotify,
}: InvoicesViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<PaymentStatus | 'All'>('All');
  const [deleteTarget, setDeleteTarget] = useState<Invoice | null>(null);
  const [paymentModalInvoice, setPaymentModalInvoice] = useState<Invoice | null>(null);
  const [paidDate, setPaidDate] = useState(new Date().toISOString().slice(0, 10));
  const [paymentNote, setPaymentNote] = useState('');

  const symbol = business.currencySymbol || '$';
  const filtered = filterInvoices(invoices, searchQuery, statusFilter).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );

  const openPaymentModal = (inv: Invoice) => {
    setPaymentModalInvoice(inv);
    setPaidDate(inv.paidAt ?? new Date().toISOString().slice(0, 10));
    setPaymentNote(inv.paymentNote ?? '');
  };

  const handleConfirmPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentModalInvoice) return;
    onUpdatePayment(paymentModalInvoice.id, 'Paid', {
      paidAt: paidDate || new Date().toISOString().slice(0, 10),
      paymentNote: paymentNote.trim() || undefined,
    });
    setPaymentModalInvoice(null);
  };

  const handleDirectDownload = (inv: Invoice) => {
    try {
      downloadInvoicePdf(inv, business);
      onNotify(`${inv.invoiceNumber}.pdf downloaded.`);
    } catch {
      onNotify('Could not generate PDF. Open Preview to print instead.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1"
          role="tablist"
          aria-label="Filter invoices by payment status"
        >
          {FILTER_TABS.map((tab) => {
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(tab)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search invoice #, quote #, or client..."
            aria-label="Search invoices"
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
          />
        </div>
      </div>

      {/* Manual Payment Tracking Note */}
      <p className="text-xs text-slate-500">
        Payment status is tracked manually for your records (bank transfer, cash, or check). QuoteCraft does not process online card payments or certify tax compliance across jurisdictions.
      </p>

      {/* Invoices Table */}
      <div className="rounded-xl border border-slate-200 bg-white">
        {filtered.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-semibold text-slate-900">
              {invoices.length === 0 ? 'No invoices yet' : 'No invoices match this filter'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {invoices.length === 0
                ? 'Convert any quotation into an invoice from the Quotations section.'
                : 'Try another payment status tab or clear your search keywords.'}
            </p>
            {invoices.length === 0 ? (
              <button
                type="button"
                onClick={onGoToQuotations}
                className="mt-4 rounded-lg bg-teal-700 px-4 py-2 text-xs font-medium text-white hover:bg-teal-800"
              >
                Go to Quotations
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('All');
                }}
                className="mt-4 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Reset filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-3 pl-5 pr-3">Invoice #</th>
                  <th className="py-3 px-3">Customer</th>
                  <th className="py-3 px-3">Due Date</th>
                  <th className="py-3 px-3">Payment Status</th>
                  <th className="py-3 px-3 text-right">Amount</th>
                  <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((inv) => (
                  <tr key={inv.id} className="transition-colors hover:bg-slate-50/70">
                    <td className="py-3.5 pl-5 pr-3">
                      <div className="font-mono text-xs font-semibold text-slate-900">
                        {inv.invoiceNumber}
                      </div>
                      <div className="text-xs text-slate-500">
                        {inv.quoteNumber ? `Ref ${inv.quoteNumber}` : 'Direct invoice'}
                        {inv.isSample ? ' · Sample' : ''}
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="font-medium text-slate-900">
                        {inv.customerSnapshot.company}
                      </div>
                      <div className="text-xs text-slate-500">{inv.customerSnapshot.name}</div>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="text-xs tabular-nums text-slate-700">
                        Due {formatDateDisplay(inv.dueDate)}
                      </div>
                      <div className="text-xs tabular-nums text-slate-400">
                        {inv.paymentStatus === 'Paid' && inv.paidAt
                          ? `Paid ${formatDateDisplay(inv.paidAt)}`
                          : `Issued ${formatDateDisplay(inv.issueDate)}`}
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex flex-col gap-1">
                        <PaymentStatusText status={inv.paymentStatus} />
                        <select
                          aria-label={`Change payment status for ${inv.invoiceNumber}`}
                          value={inv.paymentStatus}
                          onChange={(e) => {
                            const next = e.target.value as PaymentStatus;
                            if (next === 'Paid') {
                              openPaymentModal(inv);
                            } else {
                              onUpdatePayment(inv.id, next);
                            }
                          }}
                          className="w-28 rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 focus:border-teal-700 focus:outline-none"
                        >
                          {PAYMENT_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-right">
                      <div className="font-mono text-sm font-semibold tabular-nums text-slate-900 whitespace-nowrap">
                        {formatCurrency(inv.grandTotal, symbol)}
                      </div>
                      {inv.paymentNote && inv.paymentStatus === 'Paid' && (
                        <div className="text-xs text-slate-400 truncate max-w-[160px] ml-auto">
                          {inv.paymentNote}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 pl-3 pr-5 text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        {inv.paymentStatus !== 'Paid' && (
                          <button
                            type="button"
                            onClick={() => openPaymentModal(inv)}
                            aria-label={`Mark ${inv.invoiceNumber} as paid`}
                            className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-800 transition-colors hover:bg-emerald-100 whitespace-nowrap"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Mark Paid</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onPreview(inv)}
                          aria-label={`Preview invoice ${inv.invoiceNumber}`}
                          title="Preview Document"
                          className="rounded-md p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDirectDownload(inv)}
                          aria-label={`Download PDF for ${inv.invoiceNumber}`}
                          title="Download PDF"
                          className="rounded-md p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(inv)}
                          aria-label={`Delete invoice ${inv.invoiceNumber}`}
                          title="Delete Invoice"
                          className="rounded-md p-2 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Record Manual Payment Modal */}
      {paymentModalInvoice && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="record-payment-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2 id="record-payment-title" className="text-base font-semibold text-slate-900">
                Record Manual Payment
              </h2>
              <button
                type="button"
                onClick={() => setPaymentModalInvoice(null)}
                aria-label="Close payment modal"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleConfirmPayment} className="space-y-4 px-6 py-5">
              <p className="text-sm text-slate-600">
                Mark <span className="font-mono font-medium text-slate-900">{paymentModalInvoice.invoiceNumber}</span>{' '}
                ({formatCurrency(paymentModalInvoice.grandTotal, symbol)}) as paid.
              </p>

              <div>
                <label htmlFor="paid-date" className="block text-xs font-medium text-slate-700">
                  Payment Date
                </label>
                <input
                  id="paid-date"
                  type="date"
                  value={paidDate}
                  onChange={(e) => setPaidDate(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm tabular-nums text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
                />
              </div>

              <div>
                <label htmlFor="payment-note" className="block text-xs font-medium text-slate-700">
                  Reference Note (Optional)
                </label>
                <input
                  id="payment-note"
                  type="text"
                  value={paymentNote}
                  onChange={(e) => setPaymentNote(e.target.value)}
                  placeholder="e.g., Bank transfer #4812 or Check #204"
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
                />
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setPaymentModalInvoice(null)}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800"
                >
                  Confirm Paid
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete invoice?"
        description={
          deleteTarget
            ? `Permanently remove invoice ${deleteTarget.invoiceNumber} (${formatCurrency(
                deleteTarget.grandTotal,
                symbol
              )})?`
            : ''
        }
        confirmLabel="Delete Invoice"
        destructive
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            onDelete(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
}
