import { jsPDF } from "jspdf";
import QRCode from "qrcode";

export interface TicketPdfInput {
  registration: {
    id: string;
    status: string;
    ticketName: string;
    amount: number;
    currency: string;
    attendeeName: string;
    attendeeEmail: string;
    createdAt?: string | null;
  };
  event: {
    title: string;
    slug?: string | null;
    location?: string | null;
    format?: string | null;
    dateLabel?: string | null;
  } | null;
  invoice?: {
    id: string;
    amount: number;
    currency: string;
    status: string;
    paymentMethod?: string | null;
    paymentReference?: string | null;
    paidAt?: string | null;
  } | null;
  qrPayload: string;
}

function toPdfSafeText(value: string | null | undefined, fallback = ""): string {
  const raw = (value || fallback).trim();
  if (!raw) return fallback;
  return raw
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function formatDateDisplay(value?: string | null): string {
  if (!value) return "N/A";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "N/A";
  return parsed.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatPaymentMethod(method?: string | null): string {
  if (!method) return "Online Payment";
  switch (method.toLowerCase()) {
    case "mtn_momo":
      return "MTN Mobile Money (Paypack)";
    case "airtel_money":
      return "Airtel Money (Paypack)";
    case "mobile_money":
      return "Mobile Money (Paypack)";
    case "card":
      return "Card Payment (Pesapal)";
    case "visa":
      return "Visa Card (Pesapal)";
    case "mastercard":
      return "Mastercard (Pesapal)";
    case "momo_manual":
      return "Manual Mobile Money Transfer";
    case "bank_transfer":
      return "Bank Transfer";
    default:
      return toPdfSafeText(method.replace(/_/g, " "));
  }
}

async function buildTicketReceiptPdfDoc(
  input: TicketPdfInput,
): Promise<{ doc: jsPDF; filename: string }> {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;

  const { registration, event, invoice, qrPayload } = input;
  const amount = Number(invoice?.amount ?? registration.amount ?? 0);
  const currency = toPdfSafeText(invoice?.currency || registration.currency || "RWF", "RWF");
  const isPaidTicket = amount > 0;

  // Branded Top Header Band
  doc.setFillColor(15, 23, 42); // slate-950
  doc.rect(0, 0, pageWidth, 44, "F");

  // Brand Accent Strip
  doc.setFillColor(37, 99, 235); // primary blue
  doc.rect(0, 44, pageWidth, 2, "F");

  // Eyebrow
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(147, 197, 253); // blue-300
  doc.text("TECHINIKA EVENTS", margin, 16);

  // Header Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(19);
  doc.setTextColor(255, 255, 255);
  doc.text(
    isPaidTicket ? "Official Event Ticket & Receipt" : "Official Event Ticket Pass",
    margin,
    27,
  );

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(203, 213, 225); // slate-300
  doc.text(
    `Issued ${formatDateDisplay(invoice?.paidAt || registration.createdAt || new Date().toISOString())}`,
    margin,
    35,
  );

  // Confirmed Badge on right side of header
  const badgeW = 34;
  const badgeH = 9;
  const badgeX = pageWidth - margin - badgeW;
  const badgeY = 18;
  doc.setFillColor(16, 185, 129); // emerald-500
  doc.roundedRect(badgeX, badgeY, badgeW, badgeH, 2, 2, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255);
  doc.text("CONFIRMED", badgeX + badgeW / 2, badgeY + 6, { align: "center" });

  // Event Summary Block
  let y = 58;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(37, 99, 235);
  doc.text("EVENT DETAILS", margin, y);

  y += 6.5;
  const eventTitle = toPdfSafeText(event?.title, "Techinika Event");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42);
  const titleLines = doc.splitTextToSize(eventTitle, contentWidth) as string[];
  doc.text(titleLines, margin, y);
  y += titleLines.length * 6.5 + 2;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(71, 85, 105);

  if (event?.dateLabel) {
    const dateLines = doc.splitTextToSize(
      `Date & Time: ${toPdfSafeText(event.dateLabel)}`,
      contentWidth,
    ) as string[];
    doc.text(dateLines, margin, y);
    y += dateLines.length * 5;
  }

  if (event?.location) {
    const locLines = doc.splitTextToSize(
      `Location: ${toPdfSafeText(event.location)}`,
      contentWidth,
    ) as string[];
    doc.text(locLines, margin, y);
    y += locLines.length * 5;
  }

  if (event?.format) {
    doc.text(`Format: ${toPdfSafeText(event.format)}`, margin, y);
    y += 5;
  }

  y += 4;
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, pageWidth - margin, y);
  y += 8;

  // Ticket Pass + QR Code Container
  const qrDataUrl = await QRCode.toDataURL(qrPayload, {
    width: 420,
    margin: 1,
    errorCorrectionLevel: "M",
    color: {
      dark: "#0f172a",
      light: "#ffffff",
    },
  });

  const cardY = y;
  const qrSize = 46;
  const cardPadding = 6;
  const cardHeight = qrSize + cardPadding * 2 + 8;

  doc.setFillColor(248, 250, 252); // slate-50
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, cardY, contentWidth, cardHeight, 3, 3, "FD");

  // QR Box on Right
  const qrBoxX = pageWidth - margin - cardPadding - qrSize;
  const qrBoxY = cardY + cardPadding;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(qrBoxX - 1.5, qrBoxY - 1.5, qrSize + 3, qrSize + 3, 2, 2, "FD");
  doc.addImage(qrDataUrl, "PNG", qrBoxX, qrBoxY, qrSize, qrSize);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text("SCAN AT CHECK-IN", qrBoxX + qrSize / 2, qrBoxY + qrSize + 6.5, {
    align: "center",
  });

  // Attendee & Pass Details on Left
  const infoX = margin + cardPadding;
  const infoMaxW = contentWidth - qrSize - cardPadding * 3 - 6;
  let infoY = cardY + cardPadding + 3;

  const drawField = (label: string, val: string, boldVal = true) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(label.toUpperCase(), infoX, infoY);
    infoY += 4.2;

    doc.setFont("helvetica", boldVal ? "bold" : "normal");
    doc.setFontSize(10.5);
    doc.setTextColor(15, 23, 42);
    const lines = doc.splitTextToSize(toPdfSafeText(val, "-"), infoMaxW) as string[];
    doc.text(lines.slice(0, 2), infoX, infoY);
    infoY += Math.min(lines.length, 2) * 4.8 + 3.2;
  };

  drawField("Attendee", registration.attendeeName);
  drawField("Email", registration.attendeeEmail, false);
  drawField("Ticket Tier", registration.ticketName);
  drawField("Registration ID", registration.id, false);

  y = cardY + cardHeight + 12;

  // Payment Receipt Table
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(37, 99, 235);
  doc.text("PAYMENT RECEIPT SUMMARY", margin, y);
  y += 5;

  const rows: Array<[string, string]> = [
    [
      "Payment Status",
      isPaidTicket
        ? invoice?.status === "paid"
          ? "Paid & Confirmed"
          : "Confirmed"
        : "Free Registration (Confirmed)",
    ],
    [
      "Ticket Amount",
      isPaidTicket ? `${amount.toLocaleString()} ${currency}` : "FREE (0 RWF)",
    ],
  ];

  if (isPaidTicket) {
    rows.push(["Payment Method", formatPaymentMethod(invoice?.paymentMethod)]);
    if (invoice?.id) {
      rows.push(["Invoice ID", invoice.id]);
    }
    if (invoice?.paymentReference) {
      rows.push(["Transaction Reference", invoice.paymentReference]);
    }
    if (invoice?.paidAt) {
      rows.push(["Paid On", formatDateDisplay(invoice.paidAt)]);
    }
  }

  const rowHeight = 9.5;
  const tableHeight = rows.length * rowHeight;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, contentWidth, tableHeight, 2.5, 2.5, "FD");

  rows.forEach(([label, val], idx) => {
    const rowTop = y + idx * rowHeight;
    if (idx > 0) {
      doc.setDrawColor(241, 245, 249);
      doc.line(margin, rowTop, pageWidth - margin, rowTop);
    }

    const baselineY = rowTop + 6.2;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(100, 116, 139);
    doc.text(label, margin + 5, baselineY);

    doc.setFont("helvetica", idx === 1 ? "bold" : "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text(toPdfSafeText(val), pageWidth - margin - 5, baselineY, {
      align: "right",
    });
  });

  // Footer
  const footerY = pageHeight - 24;
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, footerY, pageWidth - margin, footerY);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    "Please present this ticket pass (digital or printed) at event check-in. Each pass is valid for one entry.",
    margin,
    footerY + 6.5,
  );
  doc.text(
    "Techinika Events  |  support@techinika.com  |  https://techinika.com",
    margin,
    footerY + 12,
  );

  const safeSlug = toPdfSafeText(event?.slug || event?.title || "event")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);

  const filename = `techinika-ticket-${safeSlug || "event"}-${registration.id.slice(0, 8)}.pdf`;
  return { doc, filename };
}

export async function generateTicketReceiptPdf(
  input: TicketPdfInput,
): Promise<void> {
  const { doc, filename } = await buildTicketReceiptPdfDoc(input);
  doc.save(filename);
}

export async function createTicketReceiptPdfFile(
  input: TicketPdfInput,
): Promise<File> {
  const { doc, filename } = await buildTicketReceiptPdfDoc(input);
  const pdfBlob = doc.output("blob");
  return new File([pdfBlob], filename, { type: "application/pdf" });
}
