import { ArrowRight, Eye, FileCheck2, FilePlus2, RotateCcw, Trash2 } from 'lucide-react';
import type { BusinessProfile, Invoice, NavView, Quotation } from '../types';
import {
  computeDashboardMetrics,
  formatCurrency,
  formatDateDisplay,
} from '../utils/finance';
import { PaymentStatusText, QuotationStatusText } from './StatusText';

interface DashboardViewProps {
  business: BusinessProfile;
  quotations: Quotation[];
  invoices: Invoice[];
  sampleCount: number;
  onNavigate: (view: NavView) => void;
  onCreateQuotation: () => void;
  onPreviewQuotation: (quotation: Quotation) => void;
  onPreviewInvoice: (invoice: Invoice) => void;
  onConvertToInvoice: (quotation: Quotation) => void;
  onClearSampleData: () => void;
  onResetSampleData: () => void;
}

export function DashboardView({
  business,
  quotations,
  invoices,
  sampleCount,
  onNavigate,
  onCreateQuotation,
  onPreviewQuotation,
  onPreviewInvoice,
  onConvertToInvoice,
  onClearSampleData,
  onResetSampleData,
}: DashboardViewProps) {
  const metrics = computeDashboardMetrics(quotations, invoices);
  const symbol = business.currencySymbol || '$';

  const recentQuotations = [...quotations]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 5);
  const recentInvoices = [...invoices]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Sample Demonstration Data Notice (Clean, unboxed structural banner) */}
      {sampleCount > 0 && (
        <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-slate-600">
            <span className="font-medium text-slate-900">Sample demonstration data active</span>
            <span className="mx-2 text-slate-300" aria-hidden="true">
              ·
            </span>
            <span>
              {sampleCount} preloaded sample records are marked as{' '}
              <span className="font-medium text-slate-700">Sample</span> and saved locally in your browser.
            </span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onClearSampleData}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 transition-colors hover:text-rose-700 whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear sample data</span>
            </button>
          </div>
        </div>
      )}

      {sampleCount === 0 && quotations.length === 0 && invoices.length === 0 && (
        <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-600">
            Your workspace is empty. Create a customer and quotation, or reload sample demonstration data anytime.
          </p>
          <button
            type="button"
            onClick={onResetSampleData}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-700 transition-colors hover:text-teal-900 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Load sample data</span>
          </button>
        </div>
      )}

      {/* Primary KPI Grid */}
      <section aria-label="Key business metrics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div
            className="rounded-xl border border-slate-200 bg-white p-5"
            data-testid="kpi-total-quotations"
          >
            <p className="text-xs font-medium text-slate-500">Total Quotations</p>
            <p className="mt-2 font-mono text-3xl font-semibold tracking-tight tabular-nums text-slate-900">
              {metrics.totalQuotations}
            </p>
            <p className="mt-2 text-xs text-slate-500">
              {metrics.rejectedQuotations} rejected
              <span className="mx-1.5" aria-hidden="true">
                ·
              </span>
              {metrics.acceptanceRate}% decision win rate
            </p>
          </div>

          <div
            className="rounded-xl border border-slate-200 bg-white p-5"
            data-testid="kpi-accepted-quotations"
          >
            <p className="text-xs font-medium text-slate-500">Accepted Quotations</p>
            <p className="mt-2 font-mono text-3xl font-semibold tracking-tight tabular-nums text-emerald-700">
              {metrics.acceptedQuotations}
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Approved by client &amp; ready for invoicing
            </p>
          </div>

          <div
            className="rounded-xl border border-slate-200 bg-white p-5"
            data-testid="kpi-pending-quotations"
          >
            <p className="text-xs font-medium text-slate-500">Pending Quotations</p>
            <p className="mt-2 font-mono text-3xl font-semibold tracking-tight tabular-nums text-amber-700">
              {metrics.pendingQuotations}
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Includes Draft and Sent proposals
            </p>
          </div>

          <div
            className="rounded-xl border border-slate-200 bg-white p-5"
            data-testid="kpi-total-invoice-value"
          >
            <p className="text-xs font-medium text-slate-500">Total Invoice Value</p>
            <p className="mt-2 font-mono text-3xl font-semibold tracking-tight tabular-nums text-slate-900">
              {formatCurrency(metrics.totalInvoiceValue, symbol)}
            </p>
            <p className="mt-2 font-mono text-xs tabular-nums text-slate-500">
              {formatCurrency(metrics.paidInvoiceValue, symbol)} paid
              <span className="mx-1.5 font-sans" aria-hidden="true">
                ·
              </span>
              {formatCurrency(metrics.outstandingInvoiceValue, symbol)} open
            </p>
          </div>
        </div>
      </section>

      {/* Recent Activity Tables */}
      <div className="space-y-6">
        {/* Recent Quotations */}
        <section className="rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Recent Quotations</h2>
              <p className="text-xs text-slate-500">Latest proposals and client approvals</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('quotations')}
              className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 transition-colors hover:text-teal-900 whitespace-nowrap shrink-0"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {recentQuotations.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <p className="text-sm font-medium text-slate-900">No quotations yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Build an itemized quotation and export it as a PDF for your client.
              </p>
              <button
                type="button"
                onClick={onCreateQuotation}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-teal-800"
              >
                <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Create First Quotation</span>
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-medium text-slate-500">
                    <th className="py-2.5 pl-5 pr-3">Quote</th>
                    <th className="py-2.5 px-3">Customer</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Total</th>
                    <th className="py-2.5 pl-3 pr-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentQuotations.map((quote) => (
                    <tr key={quote.id} className="transition-colors hover:bg-slate-50/80">
                      <td className="py-3 pl-5 pr-3 whitespace-nowrap">
                        <div className="font-mono text-xs font-medium text-slate-900">
                          {quote.quoteNumber}
                        </div>
                        <div className="text-xs text-slate-500">
                          Valid {formatDateDisplay(quote.validUntil)}
                          {quote.isSample ? ' · Sample' : ''}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-medium text-slate-900">
                          {quote.customerSnapshot.company}
                        </div>
                        <div className="text-xs text-slate-500">
                          {quote.customerSnapshot.name}
                        </div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <QuotationStatusText status={quote.status} />
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-xs font-medium tabular-nums text-slate-900 whitespace-nowrap">
                        {formatCurrency(quote.grandTotal, symbol)}
                      </td>
                      <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onPreviewQuotation(quote)}
                            aria-label={`Preview quotation ${quote.quoteNumber}`}
                            title="Preview PDF"
                            className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          {!quote.convertedInvoiceId && quote.status !== 'Rejected' && (
                            <button
                              type="button"
                              onClick={() => onConvertToInvoice(quote)}
                              aria-label={`Convert ${quote.quoteNumber} to invoice`}
                              title="Convert to Invoice"
                              className="inline-flex items-center gap-1 rounded-md border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-800 transition-colors hover:bg-teal-100"
                            >
                              <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Convert</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Recent Invoices */}
        <section className="rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Recent Invoices</h2>
              <p className="text-xs text-slate-500">
                Manual payment tracking · {metrics.overdueInvoiceCount} overdue
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('invoices')}
              className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 transition-colors hover:text-teal-900 whitespace-nowrap shrink-0"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {recentInvoices.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <p className="text-sm font-medium text-slate-900">No invoices issued yet</p>
              <p className="mt-1 text-xs text-slate-500">
                Convert any accepted quotation into an invoice with one click.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('quotations')}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                <span>Open Quotations</span>
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-medium text-slate-500">
                    <th className="py-2.5 pl-5 pr-3">Invoice</th>
                    <th className="py-2.5 px-3">Customer</th>
                    <th className="py-2.5 px-3">Payment</th>
                    <th className="py-2.5 px-3 text-right">Amount</th>
                    <th className="py-2.5 pl-3 pr-5 text-right">Preview</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentInvoices.map((inv) => (
                    <tr key={inv.id} className="transition-colors hover:bg-slate-50/80">
                      <td className="py-3 pl-5 pr-3 whitespace-nowrap">
                        <div className="font-mono text-xs font-medium text-slate-900">
                          {inv.invoiceNumber}
                        </div>
                        <div className="text-xs text-slate-500">
                          Due {formatDateDisplay(inv.dueDate)}
                          {inv.isSample ? ' · Sample' : ''}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-medium text-slate-900">
                          {inv.customerSnapshot.company}
                        </div>
                        <div className="text-xs text-slate-500">
                          {inv.quoteNumber ? `From ${inv.quoteNumber}` : inv.customerSnapshot.name}
                        </div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <PaymentStatusText status={inv.paymentStatus} />
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-xs font-medium tabular-nums text-slate-900 whitespace-nowrap">
                        {formatCurrency(inv.grandTotal, symbol)}
                      </td>
                      <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onPreviewInvoice(inv)}
                          aria-label={`Preview invoice ${inv.invoiceNumber}`}
                          title="Preview PDF"
                          className="rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
