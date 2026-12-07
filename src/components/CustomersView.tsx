import { useState } from 'react';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import type { Customer } from '../types';
import { filterCustomers } from '../utils/finance';
import {
  type CustomerInput,
  type ValidationErrors,
  hasErrors,
  validateCustomerInput,
} from '../utils/validation';
import { ConfirmDialog } from './ConfirmDialog';

interface CustomersViewProps {
  customers: Customer[];
  quotationCountsByCustomer: Record<string, number>;
  onAddCustomer: (input: CustomerInput) => void;
  onUpdateCustomer: (id: string, input: CustomerInput) => void;
  onDeleteCustomer: (id: string) => void;
}

const EMPTY_FORM: CustomerInput = {
  name: '',
  company: '',
  email: '',
  phone: '',
  address: '',
  notes: '',
};

export function CustomersView({
  customers,
  quotationCountsByCustomer,
  onAddCustomer,
  onUpdateCustomer,
  onDeleteCustomer,
}: CustomersViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [form, setForm] = useState<CustomerInput>(EMPTY_FORM);
  const [errors, setErrors] = useState<
    ValidationErrors<'name' | 'company' | 'email' | 'phone' | 'address'>
  >({});
  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null);

  const filtered = filterCustomers(customers, searchQuery);

  const openAddModal = () => {
    setEditingCustomer(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (customer: Customer) => {
    setEditingCustomer(customer);
    setForm({
      name: customer.name,
      company: customer.company,
      email: customer.email,
      phone: customer.phone,
      address: customer.address,
      notes: customer.notes ?? '',
    });
    setErrors({});
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateCustomerInput(form);
    setErrors(validation);
    if (hasErrors(validation)) return;

    const cleaned: CustomerInput = {
      name: form.name.trim(),
      company: form.company.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      notes: form.notes?.trim() || undefined,
    };

    if (editingCustomer) {
      onUpdateCustomer(editingCustomer.id, cleaned);
    } else {
      onAddCustomer(cleaned);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by contact, company, email, or phone..."
            aria-label="Search customers"
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
          />
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Customer</span>
        </button>
      </div>

      {/* Customer Directory Table */}
      <div className="rounded-xl border border-slate-200 bg-white">
        {filtered.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm font-semibold text-slate-900">
              {customers.length === 0 ? 'No customers added yet' : 'No matching customers'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {customers.length === 0
                ? 'Add your first client so you can select them quickly when building quotations.'
                : 'Try adjusting your search keywords or clear the filter.'}
            </p>
            {customers.length === 0 ? (
              <button
                type="button"
                onClick={openAddModal}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-teal-800"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add First Customer</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="mt-4 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Clear search
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-3 pl-5 pr-3">Company &amp; Contact</th>
                  <th className="py-3 px-3">Email &amp; Phone</th>
                  <th className="py-3 px-3">Billing Address</th>
                  <th className="py-3 px-3 text-right">Quotes</th>
                  <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((customer) => (
                  <tr key={customer.id} className="transition-colors hover:bg-slate-50/70">
                    <td className="py-3.5 pl-5 pr-3">
                      <div className="font-medium text-slate-900">{customer.company}</div>
                      <div className="text-xs text-slate-500">
                        {customer.name}
                        {customer.isSample ? ' · Sample' : ''}
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="text-slate-800">{customer.email}</div>
                      <div className="font-mono text-xs text-slate-500">{customer.phone}</div>
                    </td>
                    <td className="py-3.5 px-3 max-w-xs">
                      <div className="text-xs leading-relaxed text-slate-600">
                        {customer.address}
                      </div>
                      {customer.notes && (
                        <div className="mt-0.5 text-xs text-slate-400 truncate">
                          {customer.notes}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-xs tabular-nums text-slate-700">
                      {quotationCountsByCustomer[customer.id] || 0}
                    </td>
                    <td className="py-3.5 pl-3 pr-5 text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(customer)}
                          aria-label={`Edit customer ${customer.company}`}
                          className="rounded-md p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(customer)}
                          aria-label={`Delete customer ${customer.company}`}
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

      {/* Add / Edit Customer Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="customer-modal-title"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <h2 id="customer-modal-title" className="text-base font-semibold text-slate-900">
                {editingCustomer ? 'Edit Customer' : 'Add Customer'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close customer form"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4 px-6 py-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="cust-company"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Company Name *
                  </label>
                  <input
                    id="cust-company"
                    type="text"
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
                    placeholder="Northwind Bakery"
                  />
                  {errors.company && (
                    <p className="mt-1 text-xs text-rose-600" role="alert">
                      {errors.company}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="cust-name" className="block text-xs font-medium text-slate-700">
                    Contact Name *
                  </label>
                  <input
                    id="cust-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
                    placeholder="Clara Jensen"
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-rose-600" role="alert">
                      {errors.name}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="cust-email" className="block text-xs font-medium text-slate-700">
                    Email Address *
                  </label>
                  <input
                    id="cust-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
                    placeholder="clara@northwind.example"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-rose-600" role="alert">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="cust-phone" className="block text-xs font-medium text-slate-700">
                    Phone Number *
                  </label>
                  <input
                    id="cust-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
                    placeholder="+1 (503) 555-0194"
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs text-rose-600" role="alert">
                      {errors.phone}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="cust-address" className="block text-xs font-medium text-slate-700">
                  Billing Address *
                </label>
                <input
                  id="cust-address"
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
                  placeholder="418 Pine St, Portland, OR 97204"
                />
                {errors.address && (
                  <p className="mt-1 text-xs text-rose-600" role="alert">
                    {errors.address}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="cust-notes" className="block text-xs font-medium text-slate-700">
                  Internal Notes (Optional)
                </label>
                <textarea
                  id="cust-notes"
                  rows={2}
                  value={form.notes ?? ''}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
                  placeholder="Preferred billing contact, PO requirements, etc."
                />
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 whitespace-nowrap"
                >
                  {editingCustomer ? 'Save Changes' : 'Save Customer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete customer?"
        description={
          deleteTarget
            ? `Remove ${deleteTarget.company} (${deleteTarget.name}) from your customer directory? Existing quotations and invoices will retain their saved billing snapshot.`
            : ''
        }
        confirmLabel="Delete Customer"
        destructive
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            onDeleteCustomer(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
      />
    </div>
  );
}
