import { useState } from 'react';
import {
  Download,
  Eye,
  FileCheck2,
  FilePlus2,
  Pencil,
  Search,
  Trash2,
} from 'lucide-react';
import type { BusinessProfile, Quotation, QuotationStatus } from '../types';
import { filterQuotations, formatCurrency, formatDateDisplay } from '../utils/finance';
import { downloadQuotationPdf } from '../utils/pdfGenerator';
import { ConfirmDialog } from './ConfirmDialog';
import { QuotationStatusText } from './StatusText';

interface QuotationsViewProps {
  quotations: Quotation[];
  business: BusinessProfile;
  onCreateNew: () => void;
  onEdit: (quotation: Quotation) => void;
  onStatusChange: (id: string, status: QuotationStatus) => void;
  onPreview: (quotation: Quotation) => void;
  onConvertToInvoice: (quotation: Quotation) => void;
  onDelete: (id: string) => void;
  onNotify: (message: string) => void;
}

const STATUS_TABS: Array<QuotationStatus | 'All'> = [
  'All',
  'Draft',
  'Sent',
  'Accepted',
  'Rejected',
];

const STATUS_OPTIONS: QuotationStatus[] = ['Draft', 'Sent', 'Accepted', 'Rejected'];

export function QuotationsView({
  quotations,
  business,
  onCreateNew,
  onEdit,
  onStatusChange,
  onPreview,
  onConvertToInvoice,
  onDelete,
  onNotify,
}: QuotationsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<QuotationStatus | 'All'>('All');
  const [deleteTarget, setDeleteTarget] = useState<Quotation | null>(null);

  const symbol = business.currencySymbol || '$';
  const filtered = filterQuotations(quotations, searchQuery, statusFilter).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );

  const handleDirectDownload = (quote: Quotation) => {
    try {
      downloadQuotationPdf(quote, business);
      onNotify(`${quote.quoteNumber}.pdf downloaded.`);
    } catch {
      onNotify('Could not generate PDF. Open Preview to print instead.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Filter & Search Bar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1" role="tablist" aria-label="Filter quotations by status">
          {STATUS_TABS.map((tab) => {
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
            placeholder="Search quote #, client, or item..."
            aria-label="Search quotations"
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
          />
        </div>
      </div>

      {/* Quotations Table */}
      <div className="rounded-xl border border-slate-200 bg-white">
        {filtered.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-semibold text-slate-900">
              {quotations.length === 0
                ? 'No quotations created yet'
                : 'No quotations match this filter'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {quotations.length === 0
                ? 'Create an itemized quotation with automatic tax calculation and PDF export.'
                : 'Try switching status tabs or clearing your search query.'}
            </p>
            {quotations.length === 0 ? (
              <button
                type="button"
                onClick={onCreateNew}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-medium text-white hover:bg-teal-800"
              >
                <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Create First Quotation</span>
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
                  <th className="py-3 pl-5 pr-3">Quote #</th>
                  <th className="py-3 px-3">Customer</th>
                  <th className="py-3 px-3">Validity</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-3 text-right">Grand Total</th>
                  <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((quote) => (
                  <tr key={quote.id} className="transition-colors hover:bg-slate-50/70">
                    <td className="py-3.5 pl-5 pr-3">
                      <div className="font-mono text-xs font-semibold text-slate-900">
                        {quote.quoteNumber}
                      </div>
                      <div className="text-xs text-slate-500">
                        {quote.items.length} {quote.items.length === 1 ? 'item' : 'items'}
                        {quote.isSample ? ' · Sample' : ''}
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="font-medium text-slate-900">
                        {quote.customerSnapshot.company}
                      </div>
                      <div className="text-xs text-slate-500">
                        {quote.customerSnapshot.name}
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="text-xs tabular-nums text-slate-700">
                        Until {formatDateDisplay(quote.validUntil)}
                      </div>
                      <div className="text-xs tabular-nums text-slate-400">
                        Issued {formatDateDisplay(quote.issueDate)}
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex flex-col gap-1">
                        <QuotationStatusText status={quote.status} />
                        <select
                          aria-label={`Change status for ${quote.quoteNumber}`}
                          value={quote.status}
                          onChange={(e) =>
                            onStatusChange(quote.id, e.target.value as QuotationStatus)
                          }
                          className="w-28 rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 focus:border-teal-700 focus:outline-none"
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-right">
                      <div className="font-mono text-sm font-semibold tabular-nums text-slate-900 whitespace-nowrap">
                        {formatCurrency(quote.grandTotal, symbol)}
                      </div>
                      <div className="font-mono text-xs tabular-nums text-slate-400 whitespace-nowrap">
                        Sub {formatCurrency(quote.subtotal, symbol)}
                      </div>
                    </td>
                    <td className="py-3.5 pl-3 pr-5 text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        {quote.convertedInvoiceId ? (
                          <span className="mr-1.5 text-xs font-medium text-emerald-700 whitespace-nowrap">
                            Invoiced
                          </span>
                        ) : quote.status !== 'Rejected' ? (
                          <button
                            type="button"
                            onClick={() => onConvertToInvoice(quote)}
                            aria-label={`Convert ${quote.quoteNumber} to invoice`}
                            title="Convert to Invoice"
                            className="inline-flex items-center gap-1 rounded-md border border-teal-200 bg-teal-50 px-2.5 py-1.5 text-xs font-medium text-teal-800 transition-colors hover:bg-teal-100 whitespace-nowrap"
                          >
                            <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Invoice</span>
                          </button>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => onPreview(quote)}
                          aria-label={`Preview ${quote.quoteNumber}`}
                          title="Preview Document"
                          className="rounded-md p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDirectDownload(quote)}
                          aria-label={`Download PDF for ${quote.quoteNumber}`}
                          title="Download PDF"
                          className="rounded-md p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEdit(quote)}
                          aria-label={`Edit ${quote.quoteNumber}`}
                          title="Edit Quotation"
                          className="rounded-md p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(quote)}
                          aria-label={`Delete ${quote.quoteNumber}`}
                          title="Delete Quotation"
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

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete quotation?"
        description={
          deleteTarget
            ? `Permanently delete quotation ${deleteTarget.quoteNumber} for ${deleteTarget.customerSnapshot.company}?`
            : ''
        }
        confirmLabel="Delete Quotation"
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
