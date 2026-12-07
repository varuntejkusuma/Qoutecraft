import { useState } from 'react';
import { RotateCcw, Save, Trash2 } from 'lucide-react';
import type { BusinessProfile } from '../types';
import { JURISDICTION_DISCLAIMER } from '../utils/pdfGenerator';
import {
  type ValidationErrors,
  hasErrors,
  validateBusinessProfile,
} from '../utils/validation';

interface SettingsViewProps {
  business: BusinessProfile;
  sampleCount: number;
  onSaveBusiness: (profile: BusinessProfile) => void;
  onClearSampleData: () => void;
  onResetSampleData: () => void;
}

export function SettingsView({
  business,
  sampleCount,
  onSaveBusiness,
  onClearSampleData,
  onResetSampleData,
}: SettingsViewProps) {
  const [form, setForm] = useState<BusinessProfile>(business);
  const [errors, setErrors] = useState<
    ValidationErrors<
      'name' | 'email' | 'phone' | 'address' | 'defaultTaxRate' | 'currencySymbol'
    >
  >({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateBusinessProfile(form);
    setErrors(validation);
    if (hasErrors(validation)) return;

    onSaveBusiness({
      ...form,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      website: form.website.trim(),
      taxId: form.taxId.trim(),
      currencySymbol: form.currencySymbol.trim(),
      defaultTerms: form.defaultTerms.trim(),
    });
  };

  return (
    <div className="max-w-3xl space-y-6">
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-xl border border-slate-200 bg-white p-6 space-y-5"
      >
        <div>
          <h2 className="text-base font-semibold text-slate-900">Business Identity &amp; PDF Header</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            These details appear at the top of every quotation and invoice PDF you export.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="biz-name" className="block text-xs font-medium text-slate-700">
              Business Name *
            </label>
            <input
              id="biz-name"
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-rose-600" role="alert">
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="biz-email" className="block text-xs font-medium text-slate-700">
              Business Email *
            </label>
            <input
              id="biz-email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-rose-600" role="alert">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="biz-phone" className="block text-xs font-medium text-slate-700">
              Phone Number *
            </label>
            <input
              id="biz-phone"
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
            />
            {errors.phone && (
              <p className="mt-1 text-xs text-rose-600" role="alert">
                {errors.phone}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="biz-address" className="block text-xs font-medium text-slate-700">
              Business Address *
            </label>
            <input
              id="biz-address"
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
            />
            {errors.address && (
              <p className="mt-1 text-xs text-rose-600" role="alert">
                {errors.address}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="biz-website" className="block text-xs font-medium text-slate-700">
              Website (Optional)
            </label>
            <input
              id="biz-website"
              type="text"
              value={form.website}
              onChange={(e) => setForm({ ...form, website: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
            />
          </div>

          <div>
            <label htmlFor="biz-tax-id" className="block text-xs font-medium text-slate-700">
              Tax / Registration ID (Optional)
            </label>
            <input
              id="biz-tax-id"
              type="text"
              value={form.taxId}
              onChange={(e) => setForm({ ...form, taxId: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
            />
          </div>

          <div>
            <label htmlFor="biz-currency" className="block text-xs font-medium text-slate-700">
              Currency Symbol *
            </label>
            <input
              id="biz-currency"
              type="text"
              maxLength={4}
              value={form.currencySymbol}
              onChange={(e) => setForm({ ...form, currencySymbol: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
            />
            {errors.currencySymbol && (
              <p className="mt-1 text-xs text-rose-600" role="alert">
                {errors.currencySymbol}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="biz-tax-rate" className="block text-xs font-medium text-slate-700">
              Default Tax Rate (%) *
            </label>
            <input
              id="biz-tax-rate"
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={form.defaultTaxRate}
              onChange={(e) => {
                const parsed = e.target.value === '' ? 0 : Number(e.target.value);
                setForm({ ...form, defaultTaxRate: Number.isFinite(parsed) ? parsed : 0 });
              }}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
            />
            {errors.defaultTaxRate && (
              <p className="mt-1 text-xs text-rose-600" role="alert">
                {errors.defaultTaxRate}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="biz-terms" className="block text-xs font-medium text-slate-700">
              Default Quotation &amp; Invoice Terms
            </label>
            <textarea
              id="biz-terms"
              rows={2}
              value={form.defaultTerms}
              onChange={(e) => setForm({ ...form, defaultTerms: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-700/15"
            />
          </div>
        </div>

        <div className="flex justify-end border-t border-slate-100 pt-4">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-teal-800 whitespace-nowrap"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>Save Business Profile</span>
          </button>
        </div>
      </form>

      {/* Local Storage & Sample Data Controls */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Demonstration Data &amp; Browser Storage
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            QuoteCraft stores your data locally in your browser&apos;s <span className="font-mono">localStorage</span>. Currently{' '}
            <span className="font-mono font-medium text-slate-900">{sampleCount}</span> preloaded sample records are present.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {sampleCount > 0 && (
            <button
              type="button"
              onClick={onClearSampleData}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-100 whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear Sample Records</span>
            </button>
          )}
          <button
            type="button"
            onClick={onResetSampleData}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset to Fresh Sample Data</span>
          </button>
        </div>

        <p className="border-t border-slate-100 pt-4 text-xs leading-relaxed text-slate-500">
          {JURISDICTION_DISCLAIMER}
        </p>
      </section>
    </div>
  );
}
