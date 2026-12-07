import { CheckCircle2, Clock, FileEdit, Send, XCircle, AlertTriangle } from 'lucide-react';
import type { PaymentStatus, QuotationStatus } from '../types';

interface QuotationStatusTextProps {
  status: QuotationStatus;
}

export function QuotationStatusText({ status }: QuotationStatusTextProps) {
  switch (status) {
    case 'Accepted':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 whitespace-nowrap">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Accepted</span>
        </span>
      );
    case 'Sent':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 whitespace-nowrap">
          <Send className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Sent</span>
        </span>
      );
    case 'Rejected':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-700 whitespace-nowrap">
          <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Rejected</span>
        </span>
      );
    case 'Draft':
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 whitespace-nowrap">
          <FileEdit className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Draft</span>
        </span>
      );
  }
}

interface PaymentStatusTextProps {
  status: PaymentStatus;
}

export function PaymentStatusText({ status }: PaymentStatusTextProps) {
  switch (status) {
    case 'Paid':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 whitespace-nowrap">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Paid</span>
        </span>
      );
    case 'Overdue':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-700 whitespace-nowrap">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Overdue</span>
        </span>
      );
    case 'Unpaid':
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 whitespace-nowrap">
          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Unpaid</span>
        </span>
      );
  }
}
