import { jsPDF } from 'jspdf';
import type { BusinessProfile, Invoice, Quotation } from '../types';
import { calculateLineTotal, formatCurrency, formatDateDisplay } from './finance';

export const JURISDICTION_DISCLAIMER =
  'Notice: Generated for commercial record-keeping. Verify local tax, VAT/GST, and invoicing requirements in your jurisdiction before issuing final legal documents.';

function drawDocumentPdf(
  kind: 'QUOTATION' | 'INVOICE',
  docNumber: string,
  statusLabel: string,
  issueDate: string,
  secondaryDateLabel: string,
  secondaryDate: string,
  referenceQuote: string | undefined,
  business: BusinessProfile,
  customer: Quotation['customerSnapshot'],
  items: Quotation['items'],
  taxRate: number,
  subtotal: number,
  taxAmount: number,
  grandTotal: number,
  terms: string,
  paymentNote?: string
): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48;
  const contentWidth = pageWidth - margin * 2;
  let y = 52;

  // Top crisp accent hairline
  doc.setFillColor(15, 118, 110); // teal-700
  doc.rect(margin, y - 16, contentWidth, 3, 'F');

  // Business Name (Left) & Document Kind (Right)
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(15, 23, 42);
  doc.text(business.name || 'Your Business', margin, y + 8);

  doc.setFontSize(18);
  doc.setTextColor(15, 118, 110);
  doc.text(kind, pageWidth - margin, y + 8, { align: 'right' });

  y += 24;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);

  const bizLines = [
    business.address,
    [business.email, business.phone].filter(Boolean).join('  |  '),
    [business.website, business.taxId ? `Tax ID: ${business.taxId}` : '']
      .filter(Boolean)
      .join('  |  '),
  ].filter(Boolean);

  let bizY = y;
  for (const line of bizLines) {
    const wrapped = doc.splitTextToSize(line, contentWidth * 0.56);
    doc.text(wrapped, margin, bizY);
    bizY += wrapped.length * 13;
  }

  // Right-side metadata block
  let metaY = y;
  const metaRows: Array<[string, string]> = [
    [kind === 'QUOTATION' ? 'Quote #' : 'Invoice #', docNumber],
    ['Status', statusLabel],
    ['Issue Date', formatDateDisplay(issueDate)],
    [secondaryDateLabel, formatDateDisplay(secondaryDate)],
  ];
  if (referenceQuote) {
    metaRows.push(['Ref. Quote', referenceQuote]);
  }

  for (const [label, value] of metaRows) {
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(`${label}:`, pageWidth - margin - 135, metaY);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(value, pageWidth - margin, metaY, { align: 'right' });
    metaY += 14;
  }

  y = Math.max(bizY, metaY) + 18;

  // Hairline divider
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.75);
  doc.line(margin, y, pageWidth - margin, y);
  y += 22;

  // Customer Block
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text(kind === 'QUOTATION' ? 'PREPARED FOR' : 'BILL TO', margin, y);
  y += 15;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11.5);
  doc.setTextColor(15, 23, 42);
  doc.text(customer.company || customer.name, margin, y);
  y += 14;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  const custLines = [
    customer.company ? `Attn: ${customer.name}` : '',
    customer.address,
    [customer.email, customer.phone].filter(Boolean).join('  |  '),
  ].filter(Boolean);

  for (const line of custLines) {
    const wrapped = doc.splitTextToSize(line, contentWidth * 0.65);
    doc.text(wrapped, margin, y);
    y += wrapped.length * 13;
  }

  y += 18;

  // Table Header
  const colDescX = margin + 8;
  const colQtyX = pageWidth - margin - 185;
  const colPriceX = pageWidth - margin - 100;
  const colTotalX = pageWidth - margin - 8;

  const drawTableHeader = (headerY: number) => {
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.rect(margin, headerY, contentWidth, 24, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    doc.text('Description', colDescX, headerY + 15);
    doc.text('Qty', colQtyX, headerY + 15, { align: 'right' });
    doc.text('Unit Price', colPriceX, headerY + 15, { align: 'right' });
    doc.text('Line Total', colTotalX, headerY + 15, { align: 'right' });
  };

  drawTableHeader(y);
  y += 24;

  // Table Rows
  const symbol = business.currencySymbol || '$';
  doc.setFontSize(9.5);

  for (const item of items) {
    const descWidth = colQtyX - colDescX - 24;
    const descLines = doc.splitTextToSize(item.description, descWidth);
    const rowHeight = Math.max(26, descLines.length * 13 + 12);

    if (y + rowHeight > pageHeight - 165) {
      doc.addPage();
      y = 52;
      drawTableHeader(y);
      y += 24;
    }

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(15, 23, 42);
    doc.text(descLines, colDescX, y + 16);
    doc.text(String(item.quantity), colQtyX, y + 16, { align: 'right' });
    doc.text(formatCurrency(item.unitPrice, symbol), colPriceX, y + 16, { align: 'right' });
    doc.setFont('helvetica', 'bold');
    doc.text(
      formatCurrency(calculateLineTotal(item.quantity, item.unitPrice), symbol),
      colTotalX,
      y + 16,
      { align: 'right' }
    );

    y += rowHeight;
    doc.setDrawColor(241, 245, 249);
    doc.line(margin, y, pageWidth - margin, y);
  }

  y += 18;

  // Totals Block (Right-aligned)
  const totalsLabelX = pageWidth - margin - 180;
  const totalsValX = pageWidth - margin - 8;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Subtotal', totalsLabelX, y);
  doc.setTextColor(15, 23, 42);
  doc.text(formatCurrency(subtotal, symbol), totalsValX, y, { align: 'right' });
  y += 16;

  doc.setTextColor(71, 85, 105);
  doc.text(`Tax (${taxRate}%)`, totalsLabelX, y);
  doc.setTextColor(15, 23, 42);
  doc.text(formatCurrency(taxAmount, symbol), totalsValX, y, { align: 'right' });
  y += 12;

  doc.setDrawColor(203, 213, 225);
  doc.line(totalsLabelX, y, pageWidth - margin, y);
  y += 18;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('Grand Total', totalsLabelX, y);
  doc.setTextColor(15, 118, 110);
  doc.text(formatCurrency(grandTotal, symbol), totalsValX, y, { align: 'right' });

  y += 30;

  // Terms & Notes
  if (y > pageHeight - 120) {
    doc.addPage();
    y = 52;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(100, 116, 139);
  doc.text('TERMS & CONDITIONS', margin, y);
  y += 14;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  const termsLines = doc.splitTextToSize(terms || 'Standard commercial terms apply.', contentWidth);
  doc.text(termsLines, margin, y);
  y += termsLines.length * 13 + 10;

  if (paymentNote) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(22, 163, 74);
    doc.text(`Payment Record: ${paymentNote}`, margin, y);
  }

  // Footer Disclaimer
  const footerY = pageHeight - 40;
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, footerY - 12, pageWidth - margin, footerY - 12);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  const disclaimerLines = doc.splitTextToSize(JURISDICTION_DISCLAIMER, contentWidth);
  doc.text(disclaimerLines, margin, footerY);

  doc.save(`${docNumber}.pdf`);
}

export function downloadQuotationPdf(quotation: Quotation, business: BusinessProfile): void {
  drawDocumentPdf(
    'QUOTATION',
    quotation.quoteNumber,
    quotation.status,
    quotation.issueDate,
    'Valid Until',
    quotation.validUntil,
    undefined,
    business,
    quotation.customerSnapshot,
    quotation.items,
    quotation.taxRate,
    quotation.subtotal,
    quotation.taxAmount,
    quotation.grandTotal,
    quotation.terms
  );
}

export function downloadInvoicePdf(invoice: Invoice, business: BusinessProfile): void {
  drawDocumentPdf(
    'INVOICE',
    invoice.invoiceNumber,
    invoice.paymentStatus,
    invoice.issueDate,
    'Due Date',
    invoice.dueDate,
    invoice.quoteNumber,
    business,
    invoice.customerSnapshot,
    invoice.items,
    invoice.taxRate,
    invoice.subtotal,
    invoice.taxAmount,
    invoice.grandTotal,
    invoice.terms,
    invoice.paymentStatus === 'Paid'
      ? [invoice.paidAt ? `Paid on ${formatDateDisplay(invoice.paidAt)}` : 'Paid', invoice.paymentNote]
          .filter(Boolean)
          .join(' — ')
      : undefined
  );
}
