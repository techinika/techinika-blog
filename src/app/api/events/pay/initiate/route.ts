import { NextRequest, NextResponse } from "next/server";
import { buildCheckoutUrl, verifyEventAccessToken } from "@/lib/event-tokens";
import {
  extractAttendeeInfo,
  getEventAdminClient,
  UUID_REGEX,
} from "@/lib/event-service";
import {
  detectMobileNetwork,
  initiatePaypackCashin,
  initiatePesapalOrder,
  isPaypackConfigured,
  isPesapalConfigured,
  normalizeRwandaPhone,
} from "@/lib/payment-providers";

const ALLOWED_METHODS = new Set(["mobile_money", "card"]);

export async function POST(request: NextRequest) {
  try {
    const supabase = getEventAdminClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Database not configured" },
        { status: 500 },
      );
    }

    const body = await request.json().catch(() => null);
    const invoiceId =
      typeof body?.invoiceId === "string" ? body.invoiceId.trim() : "";
    const token = typeof body?.token === "string" ? body.token.trim() : "";
    const emailChallenge =
      typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const rawMethod =
      typeof body?.method === "string" ? body.method.trim() : "";
    const rawPhone =
      typeof body?.phone === "string" ? body.phone.trim() : "";

    if (!ALLOWED_METHODS.has(rawMethod)) {
      return NextResponse.json(
        { error: "Please select Mobile Money or Card payment" },
        { status: 400 },
      );
    }

    if (!invoiceId || !UUID_REGEX.test(invoiceId)) {
      return NextResponse.json(
        { error: "Valid invoice ID is required" },
        { status: 400 },
      );
    }

    const { data: invoice, error: invError } = await supabase
      .from("event_invoices")
      .select("id, registration_id, event_id, amount, currency, status")
      .eq("id", invoiceId)
      .maybeSingle();

    if (invError || !invoice) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }

    if (invoice.status === "paid") {
      return NextResponse.json(
        { error: "This invoice has already been paid" },
        { status: 409 },
      );
    }

    const { data: reg } = await supabase
      .from("event_registrations")
      .select(
        "id, event_id, status, ticket_name, attendee_email, attendee_name, answers, attendee:event_attendees(email, full_name, phone)",
      )
      .eq("id", invoice.registration_id)
      .maybeSingle();

    if (!reg) {
      return NextResponse.json(
        { error: "Registration not found" },
        { status: 404 },
      );
    }

    if (reg.status === "pending_approval") {
      return NextResponse.json(
        { error: "This registration is still awaiting organizer approval" },
        { status: 409 },
      );
    }

    if (reg.status === "cancelled") {
      return NextResponse.json(
        { error: "This registration has been cancelled" },
        { status: 409 },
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
        { error: "Authorization required to initiate payment" },
        { status: 403 },
      );
    }

    const amount = Number(invoice.amount) || 0;
    const currency = (invoice.currency || "RWF").toUpperCase();
    if (amount <= 0) {
      return NextResponse.json(
        { error: "Invoice amount must be greater than zero" },
        { status: 400 },
      );
    }

    const { data: eventRow } = await supabase
      .from("events")
      .select("title")
      .eq("id", invoice.event_id || reg.event_id)
      .maybeSingle();

    if (rawMethod === "mobile_money") {
      if (!isPaypackConfigured()) {
        return NextResponse.json(
          {
            error:
              "Instant Mobile Money checkout (Paypack) is not configured yet. Please use manual MoMo transfer or pay by card.",
          },
          { status: 503 },
        );
      }

      if (currency !== "RWF") {
        return NextResponse.json(
          {
            error:
              "MTN MoMo & Airtel Money only support RWF invoices. Please pay with Card instead.",
          },
          { status: 400 },
        );
      }

      const normalizedPhone = normalizeRwandaPhone(
        rawPhone || attendeeRec?.phone || "",
      );
      if (!normalizedPhone) {
        return NextResponse.json(
          {
            error:
              "Please enter a valid Rwandan MTN MoMo (078/079) or Airtel Money (072/073) phone number.",
          },
          { status: 400 },
        );
      }

      const network = detectMobileNetwork(normalizedPhone);
      const cashin = await initiatePaypackCashin({
        amount,
        phone: normalizedPhone,
      });

      await supabase
        .from("event_invoices")
        .update({
          provider: "paypack",
          payment_method: network,
          provider_tx_ref: cashin.ref,
          provider_tx_id: cashin.ref,
          payer_phone: normalizedPhone,
          updated_at: new Date().toISOString(),
        })
        .eq("id", invoice.id);

      return NextResponse.json({
        success: true,
        mode: "push",
        provider: "paypack",
        network,
        phone: normalizedPhone,
        ref: cashin.ref,
        status: cashin.status,
      });
    }

    if (!isPesapalConfigured()) {
      return NextResponse.json(
        {
          error:
            "Card checkout (Pesapal) is not configured yet. Please use Mobile Money or contact support@techinika.com.",
        },
        { status: 503 },
      );
    }

    const merchantRef = `TECH-${invoice.id.slice(0, 8)}-${Date.now()}`;
    const checkoutUrlObj = await buildCheckoutUrl(
      invoice.id,
      request.nextUrl.origin,
    );

    const description = eventRow?.title
      ? `${eventRow.title} - ${reg.ticket_name || "Ticket"}`
      : `Techinika Event - ${reg.ticket_name || "Ticket"}`;

    const order = await initiatePesapalOrder({
      merchantReference: merchantRef,
      amount,
      currency,
      description,
      callbackUrl: checkoutUrlObj.fullUrl,
      originUrl: request.nextUrl.origin,
      email: email || "guest@techinika.com",
      fullName: fullName || "Techinika Attendee",
      phone: rawPhone || attendeeRec?.phone || null,
    });

    await supabase
      .from("event_invoices")
      .update({
        provider: "pesapal",
        payment_method: "card",
        provider_tx_ref: order.merchantReference,
        provider_tx_id: order.orderTrackingId,
        updated_at: new Date().toISOString(),
      })
      .eq("id", invoice.id);

    return NextResponse.json({
      success: true,
      mode: "redirect",
      provider: "pesapal",
      checkoutUrl: order.redirectUrl,
      orderTrackingId: order.orderTrackingId,
      merchantReference: order.merchantReference,
    });
  } catch (error) {
    console.error("Payment initiation error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to initiate payment",
      },
      { status: 500 },
    );
  }
}
