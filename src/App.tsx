import { useCallback, useEffect, useMemo, useState } from 'react';
import { FilePlus2, Menu, X } from 'lucide-react';
import { ConfirmDialog } from './components/ConfirmDialog';
import { CustomersView } from './components/CustomersView';
import { DashboardView } from './components/DashboardView';
import { DocumentPreviewModal } from './components/DocumentPreviewModal';
import { InvoicesView } from './components/InvoicesView';
import { QuotationBuilderView } from './components/QuotationBuilderView';
import { QuotationsView } from './components/QuotationsView';
import { SettingsView } from './components/SettingsView';
import { Sidebar } from './components/Sidebar';
import { createSampleData } from './data/sampleData';
import type {
  AppState,
  BusinessProfile,
  Customer,
  Invoice,
  LineItem,
  NavView,
  PaymentStatus,
  Quotation,
  QuotationStatus,
} from './types';
import {
  calculateTotals,
  convertQuotationToInvoice,
  generateNextNumber,
} from './utils/finance';
import {
  countSampleRecords,
  loadAppState,
  removeSampleRecords,
  saveAppState,
} from './utils/storage';
import type { CustomerInput } from './utils/validation';

const VIEW_TITLES: Record<NavView, string> = {
  dashboard: 'Dashboard',
  quotations: 'Quotations',
  'quotation-builder': 'Quotation Builder',
  invoices: 'Invoices',
  customers: 'Customers',
  settings: 'Business Settings',
};

export default function App() {
  const initialLoad = useMemo(() => loadAppState(), []);
  const [appState, setAppState] = useState<AppState>(initialLoad.state);
  const [storageWarning, setStorageWarning] = useState<string | null>(initialLoad.error);
  const [activeView, setActiveView] = useState<NavView>('dashboard');
  const [editingQuotation, setEditingQuotation] = useState<Quotation | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [previewDoc, setPreviewDoc] = useState<
    { kind: 'quotation'; data: Quotation } | { kind: 'invoice'; data: Invoice } | null
  >(null);
  const [sampleActionConfirm, setSampleActionConfirm] = useState<'clear' | 'reset' | null>(null);

  useEffect(() => {
    const err = saveAppState(appState);
    if (err) {
      setStorageWarning(err);
    }
  }, [appState]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const sampleCount = useMemo(() => countSampleRecords(appState), [appState]);

  const quotationCountsByCustomer = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const q of appState.quotations) {
      counts[q.customerId] = (counts[q.customerId] || 0) + 1;
    }
    return counts;
  }, [appState.quotations]);

  const nextQuoteNumber = useMemo(() => {
    const year = new Date().getFullYear();
    return generateNextNumber(
      'QT',
      appState.quotations.map((q) => q.quoteNumber),
      year
    );
  }, [appState.quotations]);

  // Customer Handlers
  const handleAddCustomer = useCallback(
    (input: CustomerInput): Customer => {
      const created: Customer = {
        id: `cust_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: input.name,
        company: input.company,
        email: input.email,
        phone: input.phone,
        address: input.address,
        notes: input.notes,
        isSample: false,
        createdAt: new Date().toISOString(),
      };
      setAppState((prev) => ({
        ...prev,
        customers: [created, ...prev.customers],
      }));
      showToast(`Customer "${created.company}" added.`);
      return created;
    },
    [showToast]
  );

  const handleUpdateCustomer = useCallback(
    (id: string, input: CustomerInput) => {
      setAppState((prev) => ({
        ...prev,
        customers: prev.customers.map((c) =>
          c.id === id
            ? {
                ...c,
                name: input.name,
                company: input.company,
                email: input.email,
                phone: input.phone,
                address: input.address,
                notes: input.notes,
                isSample: false,
              }
            : c
        ),
      }));
      showToast(`Customer "${input.company}" updated.`);
    },
    [showToast]
  );

  const handleDeleteCustomer = useCallback(
    (id: string) => {
      setAppState((prev) => ({
        ...prev,
        customers: prev.customers.filter((c) => c.id !== id),
      }));
      showToast('Customer removed.');
    },
    [showToast]
  );

  // Quotation Handlers
  const openNewQuotation = useCallback(() => {
    setEditingQuotation(null);
    setActiveView('quotation-builder');
  }, []);

  const openEditQuotation = useCallback((quotation: Quotation) => {
    setEditingQuotation(quotation);
    setActiveView('quotation-builder');
  }, []);

  const handleSaveQuotation = useCallback(
    (payload: {
      id?: string;
      customerId: string;
      issueDate: string;
      validUntil: string;
      items: LineItem[];
      taxRate: number;
      terms: string;
      status: QuotationStatus;
    }) => {
      const customer = appState.customers.find((c) => c.id === payload.customerId);
      if (!customer) {
        showToast('Selected customer could not be found. Please choose a valid customer.');
        return;
      }

      const totals = calculateTotals(payload.items, payload.taxRate);
      const nowIso = new Date().toISOString();
      const snapshot = {
        name: customer.name,
        company: customer.company,
        email: customer.email,
        phone: customer.phone,
        address: customer.address,
      };

      if (payload.id) {
        setAppState((prev) => ({
          ...prev,
          quotations: prev.quotations.map((q) =>
            q.id === payload.id
              ? {
                  ...q,
                  customerId: customer.id,
                  customerSnapshot: snapshot,
                  issueDate: payload.issueDate,
                  validUntil: payload.validUntil,
                  items: payload.items,
                  taxRate: payload.taxRate,
                  ...totals,
                  terms: payload.terms,
                  status: payload.status,
                  isSample: false,
                  updatedAt: nowIso,
                }
              : q
          ),
        }));
        showToast('Quotation updated.');
      } else {
        const year = Number(payload.issueDate.slice(0, 4)) || new Date().getFullYear();
        const quoteNumber = generateNextNumber(
          'QT',
          appState.quotations.map((q) => q.quoteNumber),
          year
        );
        const created: Quotation = {
          id: `qt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          quoteNumber,
          customerId: customer.id,
          customerSnapshot: snapshot,
          issueDate: payload.issueDate,
          validUntil: payload.validUntil,
          items: payload.items,
          taxRate: payload.taxRate,
          ...totals,
          terms: payload.terms,
          status: payload.status,
          isSample: false,
          createdAt: nowIso,
          updatedAt: nowIso,
        };
        setAppState((prev) => ({
          ...prev,
          quotations: [created, ...prev.quotations],
        }));
        showToast(`Quotation ${quoteNumber} saved.`);
      }

      setEditingQuotation(null);
      setActiveView('quotations');
    },
    [appState.customers, appState.quotations, showToast]
  );

  const handleQuotationStatusChange = useCallback(
    (id: string, status: QuotationStatus) => {
      const nowIso = new Date().toISOString();
      setAppState((prev) => ({
        ...prev,
        quotations: prev.quotations.map((q) =>
          q.id === id ? { ...q, status, updatedAt: nowIso } : q
        ),
      }));
      showToast(`Quotation status changed to ${status}.`);
    },
    [showToast]
  );

  const handleDeleteQuotation = useCallback(
    (id: string) => {
      setAppState((prev) => ({
        ...prev,
        quotations: prev.quotations.filter((q) => q.id !== id),
      }));
      showToast('Quotation deleted.');
    },
    [showToast]
  );

  // Invoice Handlers
  const handleConvertToInvoice = useCallback(
    (quotation: Quotation) => {
      if (quotation.convertedInvoiceId) {
        showToast(`${quotation.quoteNumber} has already been converted to an invoice.`);
        return;
      }

      const todayIso = new Date().toISOString().slice(0, 10);
      const newInvoice = convertQuotationToInvoice(
        quotation,
        appState.invoices.map((i) => i.invoiceNumber),
        todayIso,
        14
      );
      const nowIso = new Date().toISOString();

      setAppState((prev) => ({
        ...prev,
        invoices: [newInvoice, ...prev.invoices],
        quotations: prev.quotations.map((q) =>
          q.id === quotation.id
            ? {
                ...q,
                status: q.status === 'Draft' || q.status === 'Sent' ? 'Accepted' : q.status,
                convertedInvoiceId: newInvoice.id,
                updatedAt: nowIso,
              }
            : q
        ),
      }));

      setPreviewDoc(null);
      setActiveView('invoices');
      showToast(
        `Converted ${quotation.quoteNumber} into invoice ${newInvoice.invoiceNumber}.`
      );
    },
    [appState.invoices, showToast]
  );

  const handleUpdateInvoicePayment = useCallback(
    (
      id: string,
      status: PaymentStatus,
      details?: { paidAt?: string; paymentNote?: string }
    ) => {
      const nowIso = new Date().toISOString();
      setAppState((prev) => ({
        ...prev,
        invoices: prev.invoices.map((inv) =>
          inv.id === id
            ? {
                ...inv,
                paymentStatus: status,
                paidAt: status === 'Paid' ? details?.paidAt ?? nowIso.slice(0, 10) : undefined,
                paymentNote: status === 'Paid' ? details?.paymentNote : undefined,
                updatedAt: nowIso,
              }
            : inv
        ),
      }));
      showToast(`Invoice marked as ${status}.`);
    },
    [showToast]
  );

  const handleDeleteInvoice = useCallback(
    (id: string) => {
      setAppState((prev) => {
        const target = prev.invoices.find((inv) => inv.id === id);
        return {
          ...prev,
          invoices: prev.invoices.filter((inv) => inv.id !== id),
          quotations: target?.quotationId
            ? prev.quotations.map((q) =>
                q.id === target.quotationId ? { ...q, convertedInvoiceId: undefined } : q
              )
            : prev.quotations,
        };
      });
      showToast('Invoice deleted.');
    },
    [showToast]
  );

  // Settings & Sample Data Handlers
  const handleSaveBusiness = useCallback(
    (profile: BusinessProfile) => {
      setAppState((prev) => ({ ...prev, business: profile }));
      showToast('Business profile saved.');
    },
    [showToast]
  );

  const handleConfirmSampleAction = () => {
    if (sampleActionConfirm === 'clear') {
      setAppState((prev) => removeSampleRecords(prev));
      showToast('Sample demonstration records removed.');
    } else if (sampleActionConfirm === 'reset') {
      setAppState(createSampleData());
      showToast('Sample demonstration data restored.');
    }
    setSampleActionConfirm(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        activeView={activeView}
        onNavigate={(view) => {
          if (view !== 'quotation-builder') setEditingQuotation(null);
          setActiveView(view);
        }}
        counts={{
          quotations: appState.quotations.length,
          invoices: appState.invoices.length,
          customers: appState.customers.length,
        }}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Content Area */}
      <div className="lg:pl-64 flex min-h-screen flex-col">
        {/* Top Bar Contract: Breadcrumb on Left, Single Primary Action on Right */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden text-slate-400 sm:inline whitespace-nowrap">
                QuoteCraft
              </span>
              <span className="hidden text-slate-300 sm:inline" aria-hidden="true">
                /
              </span>
              <h1 className="truncate font-display text-base font-semibold text-slate-900">
                {activeView === 'quotation-builder'
                  ? editingQuotation
                    ? `Edit ${editingQuotation.quoteNumber}`
                    : 'New Quotation'
                  : VIEW_TITLES[activeView]}
              </h1>
            </div>
          </div>

          {activeView !== 'quotation-builder' && (
            <button
              type="button"
              onClick={openNewQuotation}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0"
            >
              <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>New Quotation</span>
            </button>
          )}
        </header>

        {/* Storage Error Notice if Applicable */}
        {storageWarning && (
          <div
            role="alert"
            className="mx-4 mt-4 flex items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900 sm:mx-8"
          >
            <span>{storageWarning}</span>
            <button
              type="button"
              onClick={() => setStorageWarning(null)}
              aria-label="Dismiss storage notice"
              className="rounded p-1 text-amber-700 hover:bg-amber-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Active View Canvas */}
        <main className="flex-1 px-4 py-6 sm:px-8 sm:py-8">
          <div className="mx-auto max-w-6xl">
            {activeView === 'dashboard' && (
              <DashboardView
                business={appState.business}
                quotations={appState.quotations}
                invoices={appState.invoices}
                sampleCount={sampleCount}
                onNavigate={setActiveView}
                onCreateQuotation={openNewQuotation}
                onPreviewQuotation={(q) => setPreviewDoc({ kind: 'quotation', data: q })}
                onPreviewInvoice={(inv) => setPreviewDoc({ kind: 'invoice', data: inv })}
                onConvertToInvoice={handleConvertToInvoice}
                onClearSampleData={() => setSampleActionConfirm('clear')}
                onResetSampleData={() => setSampleActionConfirm('reset')}
              />
            )}

            {activeView === 'quotations' && (
              <QuotationsView
                quotations={appState.quotations}
                business={appState.business}
                onCreateNew={openNewQuotation}
                onEdit={openEditQuotation}
                onStatusChange={handleQuotationStatusChange}
                onPreview={(q) => setPreviewDoc({ kind: 'quotation', data: q })}
                onConvertToInvoice={handleConvertToInvoice}
                onDelete={handleDeleteQuotation}
                onNotify={showToast}
              />
            )}

            {activeView === 'quotation-builder' && (
              <QuotationBuilderView
                business={appState.business}
                customers={appState.customers}
                editingQuotation={editingQuotation}
                nextQuoteNumber={nextQuoteNumber}
                onSave={handleSaveQuotation}
                onQuickAddCustomer={handleAddCustomer}
                onCancel={() => {
                  setEditingQuotation(null);
                  setActiveView('quotations');
                }}
              />
            )}

            {activeView === 'invoices' && (
              <InvoicesView
                invoices={appState.invoices}
                business={appState.business}
                onUpdatePayment={handleUpdateInvoicePayment}
                onPreview={(inv) => setPreviewDoc({ kind: 'invoice', data: inv })}
                onDelete={handleDeleteInvoice}
                onGoToQuotations={() => setActiveView('quotations')}
                onNotify={showToast}
              />
            )}

            {activeView === 'customers' && (
              <CustomersView
                customers={appState.customers}
                quotationCountsByCustomer={quotationCountsByCustomer}
                onAddCustomer={handleAddCustomer}
                onUpdateCustomer={handleUpdateCustomer}
                onDeleteCustomer={handleDeleteCustomer}
              />
            )}

            {activeView === 'settings' && (
              <SettingsView
                business={appState.business}
                sampleCount={sampleCount}
                onSaveBusiness={handleSaveBusiness}
                onClearSampleData={() => setSampleActionConfirm('clear')}
                onResetSampleData={() => setSampleActionConfirm('reset')}
              />
            )}
          </div>
        </main>
      </div>

      {/* Document PDF Preview Modal */}
      <DocumentPreviewModal
        document={previewDoc}
        business={appState.business}
        onClose={() => setPreviewDoc(null)}
        onConvertToInvoice={handleConvertToInvoice}
        onPdfDownloaded={showToast}
      />

      {/* Sample Data Confirm Dialog */}
      <ConfirmDialog
        open={sampleActionConfirm !== null}
        title={
          sampleActionConfirm === 'clear'
            ? 'Clear sample demonstration records?'
            : 'Reset to fresh sample data?'
        }
        description={
          sampleActionConfirm === 'clear'
            ? 'This removes all preloaded sample customers, quotations, and invoices while keeping any records you created yourself.'
            : 'This replaces all current browser-stored records with the default QuoteCraft demonstration dataset.'
        }
        confirmLabel={
          sampleActionConfirm === 'clear' ? 'Clear Sample Data' : 'Reset Workspace'
        }
        destructive={sampleActionConfirm === 'reset'}
        onCancel={() => setSampleActionConfirm(null)}
        onConfirm={handleConfirmSampleAction}
      />

      {/* Action Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg"
        >
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Dismiss notification"
            className="rounded p-0.5 text-slate-400 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
