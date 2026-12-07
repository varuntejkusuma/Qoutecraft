import type { AppState } from '../types';
import { calculateTotals } from '../utils/finance';

export function createSampleData(): AppState {
  const q1Items = [
    {
      id: 'li_sample_1',
      description: 'Brand Identity & Visual Guidelines Package',
      quantity: 1,
      unitPrice: 2800,
    },
    {
      id: 'li_sample_2',
      description: 'Responsive Marketing Website (6 Pages)',
      quantity: 1,
      unitPrice: 4200,
    },
    {
      id: 'li_sample_3',
      description: 'SEO Technical Audit & Launch Setup',
      quantity: 4,
      unitPrice: 175,
    },
  ];
  const q1Totals = calculateTotals(q1Items, 8.5);

  const q2Items = [
    {
      id: 'li_sample_4',
      description: 'Quarterly Equipment Preventive Maintenance',
      quantity: 3,
      unitPrice: 480,
    },
    {
      id: 'li_sample_5',
      description: 'Replacement Sensor Kit (Model S-40)',
      quantity: 6,
      unitPrice: 115,
    },
  ];
  const q2Totals = calculateTotals(q2Items, 8.5);

  const q3Items = [
    {
      id: 'li_sample_6',
      description: 'Custom Packaging Structural Design',
      quantity: 2,
      unitPrice: 950,
    },
    {
      id: 'li_sample_7',
      description: 'Print-Ready Die-Line Preparation',
      quantity: 1,
      unitPrice: 450,
    },
  ];
  const q3Totals = calculateTotals(q3Items, 8.5);

  const q4Items = [
    {
      id: 'li_sample_8',
      description: 'On-Site Workflow Assessment (2 Days)',
      quantity: 2,
      unitPrice: 1100,
    },
    {
      id: 'li_sample_9',
      description: 'Staff Operations Training Workshop',
      quantity: 1,
      unitPrice: 850,
    },
  ];
  const q4Totals = calculateTotals(q4Items, 8.5);

  const q5Items = [
    {
      id: 'li_sample_10',
      description: 'Legacy Storefront Migration Consulting',
      quantity: 10,
      unitPrice: 140,
    },
  ];
  const q5Totals = calculateTotals(q5Items, 8.5);

  const customers = [
    {
      id: 'cust_sample_1',
      name: 'Hannah Lindholm',
      company: 'Harborline Roasters LLC',
      email: 'hannah@harborlineroasters.example',
      phone: '+1 (206) 555-0148',
      address: '842 Western Ave, Suite 300, Seattle, WA 98104',
      notes: 'Preferred billing contact for seasonal campaigns.',
      isSample: true,
      createdAt: '2026-10-12T09:00:00.000Z',
    },
    {
      id: 'cust_sample_2',
      name: 'Marcus Patel',
      company: 'Alder & Stone Builders',
      email: 'mpatel@alderstone.example',
      phone: '+1 (503) 555-0182',
      address: '1290 NW Flanders St, Portland, OR 97209',
      notes: 'Net-14 payment schedule on maintenance contracts.',
      isSample: true,
      createdAt: '2026-10-20T14:30:00.000Z',
    },
    {
      id: 'cust_sample_3',
      name: 'Sofia Morales',
      company: 'Verdant Botanicals Co.',
      email: 'sofia@verdantbotanicals.example',
      phone: '+1 (415) 555-0129',
      address: '510 Valencia St, San Francisco, CA 94110',
      notes: 'Requires PO reference on final invoices.',
      isSample: true,
      createdAt: '2026-11-02T11:15:00.000Z',
    },
    {
      id: 'cust_sample_4',
      name: 'David Okafor',
      company: 'Cascadia Logistics Group',
      email: 'd.okafor@cascadialogistics.example',
      phone: '+1 (253) 555-0176',
      address: '2140 Pacific Ave, Tacoma, WA 98402',
      notes: 'Quarterly consulting account.',
      isSample: true,
      createdAt: '2026-11-15T16:45:00.000Z',
    },
  ];

  const quotations = [
    {
      id: 'qt_sample_1',
      quoteNumber: 'QT-2026-001',
      customerId: customers[0].id,
      customerSnapshot: {
        name: customers[0].name,
        company: customers[0].company,
        email: customers[0].email,
        phone: customers[0].phone,
        address: customers[0].address,
      },
      issueDate: '2026-11-10',
      validUntil: '2026-12-10',
      items: q1Items,
      taxRate: 8.5,
      ...q1Totals,
      terms: '50% deposit upon acceptance; remaining balance due within 14 days of project delivery.',
      status: 'Accepted' as const,
      convertedInvoiceId: 'inv_sample_1',
      isSample: true,
      createdAt: '2026-11-10T10:00:00.000Z',
      updatedAt: '2026-11-14T15:20:00.000Z',
    },
    {
      id: 'qt_sample_2',
      quoteNumber: 'QT-2026-002',
      customerId: customers[1].id,
      customerSnapshot: {
        name: customers[1].name,
        company: customers[1].company,
        email: customers[1].email,
        phone: customers[1].phone,
        address: customers[1].address,
      },
      issueDate: '2026-11-18',
      validUntil: '2026-12-18',
      items: q2Items,
      taxRate: 8.5,
      ...q2Totals,
      terms: 'Payment due within 14 days of invoice date. Replacement parts carry a 12-month warranty.',
      status: 'Accepted' as const,
      convertedInvoiceId: 'inv_sample_2',
      isSample: true,
      createdAt: '2026-11-18T09:15:00.000Z',
      updatedAt: '2026-11-20T12:10:00.000Z',
    },
    {
      id: 'qt_sample_3',
      quoteNumber: 'QT-2026-003',
      customerId: customers[2].id,
      customerSnapshot: {
        name: customers[2].name,
        company: customers[2].company,
        email: customers[2].email,
        phone: customers[2].phone,
        address: customers[2].address,
      },
      issueDate: '2026-11-28',
      validUntil: '2026-12-28',
      items: q3Items,
      taxRate: 8.5,
      ...q3Totals,
      terms: 'Quotation valid for 30 days. Includes two rounds of print-file revisions.',
      status: 'Sent' as const,
      isSample: true,
      createdAt: '2026-11-28T13:40:00.000Z',
      updatedAt: '2026-11-29T08:00:00.000Z',
    },
    {
      id: 'qt_sample_4',
      quoteNumber: 'QT-2026-004',
      customerId: customers[3].id,
      customerSnapshot: {
        name: customers[3].name,
        company: customers[3].company,
        email: customers[3].email,
        phone: customers[3].phone,
        address: customers[3].address,
      },
      issueDate: '2026-12-04',
      validUntil: '2027-01-03',
      items: q4Items,
      taxRate: 8.5,
      ...q4Totals,
      terms: 'Travel within 50 miles included. Net 14 payment upon completion of workshop.',
      status: 'Draft' as const,
      isSample: true,
      createdAt: '2026-12-04T11:25:00.000Z',
      updatedAt: '2026-12-04T11:25:00.000Z',
    },
    {
      id: 'qt_sample_5',
      quoteNumber: 'QT-2026-005',
      customerId: customers[0].id,
      customerSnapshot: {
        name: customers[0].name,
        company: customers[0].company,
        email: customers[0].email,
        phone: customers[0].phone,
        address: customers[0].address,
      },
      issueDate: '2026-10-25',
      validUntil: '2026-11-15',
      items: q5Items,
      taxRate: 8.5,
      ...q5Totals,
      terms: 'Hourly consulting billed in 1-hour increments. Valid for 21 days.',
      status: 'Rejected' as const,
      isSample: true,
      createdAt: '2026-10-25T16:00:00.000Z',
      updatedAt: '2026-11-05T10:30:00.000Z',
    },
  ];

  const invoices = [
    {
      id: 'inv_sample_1',
      invoiceNumber: 'INV-2026-001',
      quotationId: 'qt_sample_1',
      quoteNumber: 'QT-2026-001',
      customerId: customers[0].id,
      customerSnapshot: { ...quotations[0].customerSnapshot },
      issueDate: '2026-11-14',
      dueDate: '2026-11-28',
      items: q1Items.map((i) => ({ ...i })),
      taxRate: 8.5,
      ...q1Totals,
      terms: quotations[0].terms,
      paymentStatus: 'Paid' as const,
      paidAt: '2026-11-25',
      paymentNote: 'Recorded bank transfer ref #ACH-4092',
      isSample: true,
      createdAt: '2026-11-14T15:25:00.000Z',
      updatedAt: '2026-11-25T11:00:00.000Z',
    },
    {
      id: 'inv_sample_2',
      invoiceNumber: 'INV-2026-002',
      quotationId: 'qt_sample_2',
      quoteNumber: 'QT-2026-002',
      customerId: customers[1].id,
      customerSnapshot: { ...quotations[1].customerSnapshot },
      issueDate: '2026-11-20',
      dueDate: '2026-12-04',
      items: q2Items.map((i) => ({ ...i })),
      taxRate: 8.5,
      ...q2Totals,
      terms: quotations[1].terms,
      paymentStatus: 'Overdue' as const,
      isSample: true,
      createdAt: '2026-11-20T12:15:00.000Z',
      updatedAt: '2026-12-05T09:00:00.000Z',
    },
    {
      id: 'inv_sample_3',
      invoiceNumber: 'INV-2026-003',
      customerId: customers[2].id,
      customerSnapshot: {
        name: customers[2].name,
        company: customers[2].company,
        email: customers[2].email,
        phone: customers[2].phone,
        address: customers[2].address,
      },
      issueDate: '2026-12-01',
      dueDate: '2026-12-15',
      items: [
        {
          id: 'li_sample_11',
          description: 'Monthly Creative Retainer — December',
          quantity: 1,
          unitPrice: 1850,
        },
      ],
      taxRate: 8.5,
      ...calculateTotals(
        [
          {
            id: 'li_sample_11',
            description: 'Monthly Creative Retainer — December',
            quantity: 1,
            unitPrice: 1850,
          },
        ],
        8.5
      ),
      terms: 'Net 14 days from invoice date.',
      paymentStatus: 'Unpaid' as const,
      isSample: true,
      createdAt: '2026-12-01T08:30:00.000Z',
      updatedAt: '2026-12-01T08:30:00.000Z',
    },
  ];

  return {
    business: {
      name: 'Cedar & North Studio (Sample Business)',
      email: 'billing@cedarandnorth.example',
      phone: '+1 (206) 555-0190',
      address: '412 First Ave S, Suite 210, Seattle, WA 98104',
      website: 'cedarandnorth.example',
      taxId: 'TAX-SAMPLE-4821',
      currencySymbol: '$',
      defaultTaxRate: 8.5,
      defaultTerms:
        'Quotation valid for 30 days. Payment due within 14 days of invoice issue date.',
    },
    customers,
    quotations,
    invoices,
  };
}
