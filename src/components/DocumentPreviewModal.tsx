import { useEffect } from 'react';
import { Download, Printer, X, FileCheck2 } from 'lucide-react';
import type { BusinessProfile, Invoice, Quotation } from '../types';
import { calculateLineTotal, formatCurrency, formatDateDisplay } from '../utils/finance';
import {
  JURISDICTION_DISCLAIMER,
  downloadInvoicePdf,
  downloadQuotationPdf,
} from '../utils/pdfGenerator';

type PreviewDocument =
  | { kind: 'quotation'; data: Quotation }
  | { kind: 'invoice'; data: Invoice };

interface DocumentPreviewModalProps {
  document: PreviewDocument | null;
  business: BusinessProfile;
  onClose: () => void;
  onConvertToInvoice?: (quotation: Quotation) => void;
  onPdfDownloaded?: (label: string) => void;
}

export function DocumentPreviewModal({
  document: previewDoc,
  business,
  onClose,
  onConvertToInvoice,
  onPdfDownloaded,
}: DocumentPreviewModalProps) {
  useEffect(() => {
    if (!previewDoc) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [previewDoc, onClose]);

  if (!previewDoc) return null;

  const isQuotation = previewDoc.kind === 'quotation';
  const docNumber = isQuotation
    ? previewDoc.data.quoteNumber
    : previewDoc.data.invoiceNumber;
  const statusLabel = isQuotation
    ? previewDoc.data.status
    : previewDoc.data.paymentStatus;
  const secondaryDateLabel = isQuotation ? 'Valid Until' : 'Due Date';
  const secondaryDate = isQuotation ? previewDoc.data.validUntil : previewDoc.data.dueDate;
  const symbol = business.currencySymbol || '$';

  const handleDownloadPdf = () => {
    try {
      if (previewDoc.kind === 'quotation') {
        downloadQuotationPdf(previewDoc.data, business);
      } else {
        downloadInvoicePdf(previewDoc.data, business);
      }
      onPdfDownloaded?.(`${docNumber}.pdf downloaded.`);
    } catch {
      onPdfDownloaded?.('Unable to generate PDF file. Try using Print instead.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-modal-title"
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-slate-100 shadow-2xl">
        {/* Modal Action Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-3.5">
          <div className="min-w-0">
            <h2
              id="preview-modal-title"
              className="truncate text-base font-semibold text-slate-900"
            >
              {isQuotation ? 'Quotation Preview' : 'Invoice Preview'} ·{' '}
              <span className="font-mono">{docNumber}</span>
            </h2>
            {previewDoc.data.isSample && (
              <p className="text-xs text-slate-500">Sample demonstration record</p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {isQuotation &&
              !previewDoc.data.convertedInvoiceId &&
              previewDoc.data.status !== 'Rejected' &&
              onConvertToInvoice && (
                <button
                  type="button"
                  onClick={() => onConvertToInvoice(previewDoc.data)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50 px-3.5 py-2 text-xs font-medium text-teal-800 transition-colors hover:bg-teal-100 whitespace-nowrap shrink-0"
                >
                  <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Convert to Invoice</span>
                </button>
              )}
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Print</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close document preview"
              className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable Document Sheet */}
        <div className="overflow-y-auto p-4 sm:p-8">
          <div
            id="quotecraft-print-sheet"
            className="mx-auto max-w-3xl rounded-lg border border-slate-200 bg-white p-6 sm:p-10 shadow-sm"
          >
            <div className="h-1 w-full bg-teal-700 mb-7" />

            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-start">
              <div className="space-y-1">
                <h3 className="text-xl font-bold tracking-tight text-slate-900">
                  {business.name}
                </h3>
                <p className="text-sm text-slate-600">{business.address}</p>
                <p className="text-xs text-slate-500">
                  {[business.email, business.phone].filter(Boolean).join(' · ')}
                </p>
                {(business.website || business.taxId) && (
                  <p className="text-xs text-slate-500">
                    {[
                      business.website,
                      business.taxId ? `Tax ID: ${business.taxId}` : '',
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                )}
              </div>

              <div className="sm:text-right">
                <p className="font-display text-xl font-bold tracking-wide text-teal-700">
                  {isQuotation ? 'QUOTATION' : 'INVOICE'}
                </p>
                <dl className="mt-3 space-y-1 text-xs">
                  <div className="flex justify-between gap-6 sm:justify-end">
                    <dt className="text-slate-500">
                      {isQuotation ? 'Quote #' : 'Invoice #'}:
                    </dt>
                    <dd className="font-mono font-semibold text-slate-900">{docNumber}</dd>
                  </div>
                  <div className="flex justify-between gap-6 sm:justify-end">
                    <dt className="text-slate-500">Status:</dt>
                    <dd className="font-medium text-slate-900">{statusLabel}</dd>
                  </div>
                  <div className="flex justify-between gap-6 sm:justify-end">
                    <dt className="text-slate-500">Issue Date:</dt>
                    <dd className="tabular-nums text-slate-900">
                      {formatDateDisplay(previewDoc.data.issueDate)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-6 sm:justify-end">
                    <dt className="text-slate-500">{secondaryDateLabel}:</dt>
                    <dd className="tabular-nums text-slate-900">
                      {formatDateDisplay(secondaryDate)}
                    </dd>
                  </div>
                  {!isQuotation && previewDoc.data.quoteNumber && (
                    <div className="flex justify-between gap-6 sm:justify-end">
                      <dt className="text-slate-500">Ref. Quote:</dt>
                      <dd className="font-mono text-slate-900">
                        {previewDoc.data.quoteNumber}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            </div>

            <div className="my-7 border-t border-slate-200 pt-6">
              <p className="text-xs font-semibold text-slate-500">
                {isQuotation ? 'Prepared For' : 'Bill To'}
              </p>
              <p className="mt-1.5 text-base font-semibold text-slate-900">
                {previewDoc.data.customerSnapshot.company}
              </p>
              <p className="text-sm text-slate-700">
                Attn: {previewDoc.data.customerSnapshot.name}
              </p>
              <p className="mt-0.5 text-sm text-slate-600">
                {previewDoc.data.customerSnapshot.address}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                {previewDoc.data.customerSnapshot.email} ·{' '}
                {previewDoc.data.customerSnapshot.phone}
              </p>
            </div>

            {/* Itemized Pricing Table */}
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-y border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="py-2.5 px-3">Description</th>
                    <th className="py-2.5 px-3 text-right">Qty</th>
                    <th className="py-2.5 px-3 text-right">Unit Price</th>
                    <th className="py-2.5 px-3 text-right">Line Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {previewDoc.data.items.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3 px-3 text-slate-900">{item.description}</td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                        {item.quantity}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700">
                        {formatCurrency(item.unitPrice, symbol)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-medium tabular-nums text-slate-900">
                        {formatCurrency(
                          calculateLineTotal(item.quantity, item.unitPrice),
                          symbol
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals Summary */}
            <div className="mt-6 flex justify-end">
              <dl className="w-full max-w-xs space-y-2 text-sm">
                <div className="flex items-center justify-between text-slate-600">
                  <dt>Subtotal</dt>
                  <dd className="font-mono tabular-nums text-slate-900">
                    {formatCurrency(previewDoc.data.subtotal, symbol)}
                  </dd>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <dt>Tax ({previewDoc.data.taxRate}%)</dt>
                  <dd className="font-mono tabular-nums text-slate-900">
                    {formatCurrency(previewDoc.data.taxAmount, symbol)}
                  </dd>
                </div>
                <div className="flex items-center justify-between border-t border-slate-200 pt-2.5 text-base font-semibold text-slate-900">
                  <dt>Grand Total</dt>
                  <dd className="font-mono tabular-nums text-teal-800">
                    {formatCurrency(previewDoc.data.grandTotal, symbol)}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Terms */}
            <div className="mt-8 border-t border-slate-200 pt-5">
              <p className="text-xs font-semibold text-slate-500">Terms &amp; Conditions</p>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                {previewDoc.data.terms}
              </p>
              {!isQuotation && previewDoc.data.paymentStatus === 'Paid' && (
                <p className="mt-3 text-xs font-medium text-emerald-700">
                  Payment recorded
                  {previewDoc.data.paidAt
                    ? ` on ${formatDateDisplay(previewDoc.data.paidAt)}`
                    : ''}
                  {previewDoc.data.paymentNote ? ` · ${previewDoc.data.paymentNote}` : ''}
                </p>
              )}
            </div>

            {/* Transparent Non-Compliance Disclaimer */}
            <p className="mt-8 border-t border-slate-100 pt-4 text-xs leading-relaxed text-slate-500">
              {JURISDICTION_DISCLAIMER}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
