import { NextRequest, NextResponse } from "next/server";
import {
  buildCheckoutUrl,
  buildTicketUrl,
  verifyEventAccessToken,
} from "@/lib/event-tokens";
import {
  extractAttendeeInfo,
  formatEventDateLabel,
  getEventAdminClient,
  UUID_REGEX,
} from "@/lib/event-service";
import { isPaypackConfigured, isPesapalConfigured } from "@/lib/payment-providers";

async function handleFetchInvoice(
  request: NextRequest,
  invoiceId: string,
  token: string,
  emailChallenge: string,
) {
  if (!invoiceId || !UUID_REGEX.test(invoiceId)) {
    return NextResponse.json(
      { error: "Valid invoice ID is required" },
      { status: 400 },
    );
  }

  const supabase = getEventAdminClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Database not configured" },
      { status: 500 },
    );
  }

  const { data: invoice, error: invError } = await supabase
    .from("event_invoices")
    .select(
      "id, registration_id, event_id, amount, currency, status, provider, payment_method, provider_tx_ref, provider_tx_id, payment_reference, payer_phone, paid_at, created_at",
    )
    .eq("id", invoiceId)
    .maybeSingle();

  if (invError || !invoice) {
    return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
  }

  const { data: reg } = await supabase
    .from("event_registrations")
    .select(
      `
      id,
      event_id,
      status,
      ticket_name,
      attendee_name,
      attendee_email,
      answers,
      attendee:event_attendees(email, full_name, phone)
    `,
    )
    .eq("id", invoice.registration_id)
    .maybeSingle();

  if (!reg) {
    return NextResponse.json(
      { error: "Associated registration not found" },
      { status: 404 },
    );
  }

  const attendeeRec = Array.isArray(reg.attendee)
    ? reg.attendee[0]
    : reg.attendee;
  const { fullName, email } = extractAttendeeInfo({
    attendee_name: reg.attendee_name,
    attendee_email: reg.attendee_email,
    answers: reg.answers,
    attendee: attendeeRec,
  });

  const hasValidToken = await verifyEventAccessToken("invoice", invoiceId, token);
  const hasMatchingEmail = Boolean(
    emailChallenge && email && emailChallenge === email,
  );

  if (!hasValidToken && !hasMatchingEmail) {
    return NextResponse.json(
      {
        error: "Verification required to access this invoice",
        requiresVerification: true,
      },
      { status: 403 },
    );
  }

  const targetEventId = invoice.event_id || reg.event_id;
  const { data: eventRow } = await supabase
    .from("events")
    .select("id, title, slug, location, format, start_date, end_date, organizer_id")
    .eq("id", targetEventId)
    .maybeSingle();

  let momoCode: string | null = null;
  let momoName = "Event Organizer";

  if (eventRow?.organizer_id) {
    const { data: companyWithMomo, error: momoErr } = await supabase
      .from("featured_startups")
      .select("id, name, momo_pay_code, momo_pay_name")
      .eq("id", eventRow.organizer_id)
      .maybeSingle();

    if (!momoErr && companyWithMomo) {
      momoCode = companyWithMomo.momo_pay_code?.trim() || null;
      momoName =
        companyWithMomo.momo_pay_name?.trim() ||
        companyWithMomo.name?.trim() ||
        "Event Organizer";
    } else {
      const { data: companyBasic } = await supabase
        .from("featured_startups")
        .select("id, name")
        .eq("id", eventRow.organizer_id)
        .maybeSingle();
      if (companyBasic?.name) {
        momoName = companyBasic.name.trim();
      }
    }
  }

  const originHint = request.nextUrl.origin;
  const [checkoutUrlObj, ticketUrlObj] = await Promise.all([
    buildCheckoutUrl(invoice.id, originHint),
    buildTicketUrl(reg.id, originHint),
  ]);

  const currency = (invoice.currency || "RWF").toUpperCase();

  return NextResponse.json({
    invoice: {
      id: invoice.id,
      amount: Number(invoice.amount) || 0,
      currency,
      status: invoice.status || "pending",
      provider: invoice.provider || null,
      paymentMethod: invoice.payment_method || null,
      providerTxRef: invoice.provider_tx_ref || null,
      paymentReference: invoice.payment_reference || null,
      payerPhone: invoice.payer_phone || null,
      paidAt: invoice.paid_at || null,
      createdAt: invoice.created_at,
      token: checkoutUrlObj.token,
    },
    registration: {
      id: reg.id,
      status: reg.status,
      ticketName: reg.ticket_name || "Event Ticket",
      attendeeName: fullName,
      attendeeEmail: email,
      attendeePhone: attendeeRec?.phone || invoice.payer_phone || "",
      ticketUrl: ticketUrlObj.path,
      token: ticketUrlObj.token,
    },
    event: eventRow
      ? {
          id: eventRow.id,
          title: eventRow.title,
          slug: eventRow.slug,
          location: eventRow.location,
          format: eventRow.format,
          dateLabel: formatEventDateLabel(eventRow.start_date, eventRow.end_date),
        }
      : null,
    paymentOptions: {
      paypackConfigured: isPaypackConfigured(),
      paypackSupported: currency === "RWF",
      pesapalConfigured: isPesapalConfigured(),
      momoCode,
      momoName,
    },
  });
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ invoiceId: string }> },
) {
  const { invoiceId } = await params;
  const token = request.nextUrl.searchParams.get("token") || "";
  return handleFetchInvoice(request, invoiceId, token, "");
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ invoiceId: string }> },
) {
  const { invoiceId } = await params;
  const body = await request.json().catch(() => null);
  const token = typeof body?.token === "string" ? body.token.trim() : "";
  const email =
    typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  return handleFetchInvoice(request, invoiceId, token, email);
}
