import type { BusinessProfile, LineItem } from '../types';

export interface CustomerInput {
  name: string;
  company: string;
  email: string;
  phone: string;
  address: string;
  notes?: string;
}

export interface QuotationInput {
  customerId: string;
  issueDate: string;
  validUntil: string;
  taxRate: number;
  terms: string;
  items: LineItem[];
}

export type ValidationErrors<T extends string = string> = Partial<Record<T, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateCustomerInput(
  input: CustomerInput
): ValidationErrors<'name' | 'company' | 'email' | 'phone' | 'address'> {
  const errors: ValidationErrors<'name' | 'company' | 'email' | 'phone' | 'address'> = {};

  if (!input.name.trim()) {
    errors.name = 'Contact name is required.';
  } else if (input.name.trim().length < 2) {
    errors.name = 'Contact name must be at least 2 characters.';
  }

  if (!input.company.trim()) {
    errors.company = 'Company or business name is required.';
  }

  if (!input.email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_PATTERN.test(input.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }

  if (!input.phone.trim()) {
    errors.phone = 'Phone number is required.';
  }

  if (!input.address.trim()) {
    errors.address = 'Billing address is required.';
  }

  return errors;
}

export function validateQuotationInput(
  input: QuotationInput
): ValidationErrors<'customerId' | 'issueDate' | 'validUntil' | 'taxRate' | 'items' | 'terms'> {
  const errors: ValidationErrors<
    'customerId' | 'issueDate' | 'validUntil' | 'taxRate' | 'items' | 'terms'
  > = {};

  if (!input.customerId.trim()) {
    errors.customerId = 'Select a customer for this quotation.';
  }

  if (!input.issueDate.trim()) {
    errors.issueDate = 'Issue date is required.';
  }

  if (!input.validUntil.trim()) {
    errors.validUntil = 'Validity date is required.';
  } else if (input.issueDate && input.validUntil < input.issueDate) {
    errors.validUntil = 'Validity date must be on or after the issue date.';
  }

  if (!Number.isFinite(input.taxRate) || input.taxRate < 0 || input.taxRate > 100) {
    errors.taxRate = 'Tax rate must be between 0% and 100%.';
  }

  if (!input.items.length) {
    errors.items = 'Add at least one product or service line item.';
  } else {
    const invalidItem = input.items.find(
      (item) =>
        !item.description.trim() ||
        !Number.isFinite(item.quantity) ||
        item.quantity <= 0 ||
        !Number.isFinite(item.unitPrice) ||
        item.unitPrice < 0
    );
    if (invalidItem) {
      errors.items =
        'Every line item needs a description, quantity greater than 0, and a unit price of 0 or more.';
    }
  }

  if (!input.terms.trim()) {
    errors.terms = 'Enter payment or validity terms.';
  }

  return errors;
}

export function validateBusinessProfile(
  profile: BusinessProfile
): ValidationErrors<'name' | 'email' | 'phone' | 'address' | 'defaultTaxRate' | 'currencySymbol'> {
  const errors: ValidationErrors<
    'name' | 'email' | 'phone' | 'address' | 'defaultTaxRate' | 'currencySymbol'
  > = {};

  if (!profile.name.trim()) {
    errors.name = 'Business name is required.';
  }
  if (!profile.email.trim() || !EMAIL_PATTERN.test(profile.email.trim())) {
    errors.email = 'Enter a valid business email.';
  }
  if (!profile.phone.trim()) {
    errors.phone = 'Business phone number is required.';
  }
  if (!profile.address.trim()) {
    errors.address = 'Business address is required.';
  }
  if (
    !Number.isFinite(profile.defaultTaxRate) ||
    profile.defaultTaxRate < 0 ||
    profile.defaultTaxRate > 100
  ) {
    errors.defaultTaxRate = 'Default tax rate must be between 0% and 100%.';
  }
  if (!profile.currencySymbol.trim() || profile.currencySymbol.trim().length > 4) {
    errors.currencySymbol = 'Enter a currency symbol (1-4 characters).';
  }

  return errors;
}

export function hasErrors(errors: Record<string, string | undefined>): boolean {
  return Object.values(errors).some(Boolean);
}
