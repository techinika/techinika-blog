import { NextRequest, NextResponse } from "next/server";
import { verifyEventAccessToken } from "@/lib/event-tokens";
import {
  confirmInvoiceAndRegistration,
  extractAttendeeInfo,
  getEventAdminClient,
  UUID_REGEX,
} from "@/lib/event-service";
import {
  verifyPaypackTransaction,
  verifyPesapalTransaction,
} from "@/lib/payment-providers";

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
    const registrationId =
      typeof body?.registrationId === "string"
        ? body.registrationId.trim()
        : "";
    const token = typeof body?.token === "string" ? body.token.trim() : "";
    const invoiceToken =
      typeof body?.invoiceToken === "string" ? body.invoiceToken.trim() : "";
    const emailChallenge =
      typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const orderTrackingId =
      typeof body?.orderTrackingId === "string"
        ? body.orderTrackingId.trim()
        : "";

    if (!registrationId || !UUID_REGEX.test(registrationId)) {
      return NextResponse.json(
        { error: "Valid registration ID is required" },
        { status: 400 },
      );
    }

    const { data: reg, error: regError } = await supabase
      .from("event_registrations")
      .select(
        "id, status, attendee_email, attendee_name, answers, attendee:event_attendees(email, full_name)",
      )
      .eq("id", registrationId)
      .maybeSingle();

    if (regError || !reg) {
      return NextResponse.json(
        { error: "Registration not found" },
        { status: 404 },
      );
    }

    const { data: invoice, error: invoiceError } = await supabase
      .from("event_invoices")
      .select(
        "id, status, amount, currency, provider, payment_method, provider_tx_ref, provider_tx_id, payment_reference, paid_at",
      )
      .eq("registration_id", registrationId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (invoiceError) {
      console.error("Error fetching invoice:", invoiceError);
      return NextResponse.json(
        { error: "Failed to check payment" },
        { status: 500 },
      );
    }

    const attendeeRec = Array.isArray(reg.attendee)
      ? reg.attendee[0]
      : reg.attendee;
    const { email: regEmail } = extractAttendeeInfo({
      attendee_email: reg.attendee_email,
      attendee_name: reg.attendee_name,
      answers: reg.answers,
      attendee: attendeeRec,
    });

    const hasRegToken = await verifyEventAccessToken(
      "registration",
      registrationId,
      token,
    );
    const hasInvoiceToken = invoice?.id
      ? await verifyEventAccessToken("invoice", invoice.id, invoiceToken || token)
      : false;
    const hasMatchingEmail = Boolean(
      emailChallenge && regEmail && emailChallenge === regEmail,
    );

    if (!hasRegToken && !hasInvoiceToken && !hasMatchingEmail) {
      return NextResponse.json(
        { error: "Authorization required to check payment status" },
        { status: 403 },
      );
    }

    if (!invoice) {
      return NextResponse.json({
        status: reg.status || "confirmed",
        invoiceStatus: null,
      });
    }

    const currentInvoiceStatus = invoice.status || "pending";

    if (currentInvoiceStatus === "paid") {
      const result = await confirmInvoiceAndRegistration(supabase, {
        invoiceId: invoice.id,
        originHint: request.nextUrl.origin,
      });

      return NextResponse.json({
        status: "confirmed",
        invoiceStatus: "paid",
        confirmed: result.confirmed,
        emailSent: result.emailSent,
      });
    }

    // Verify Pesapal card payment (via callback param or stored tracking id)
    const pesapalTrackingId =
      orderTrackingId ||
      (invoice.provider === "pesapal" ? invoice.provider_tx_id || "" : "");

    if (pesapalTrackingId) {
      const verification = await verifyPesapalTransaction(
        pesapalTrackingId,
        invoice.provider_tx_ref,
        Number(invoice.amount) || 0,
        invoice.currency || "RWF",
      );

      if (verification.verified) {
        const result = await confirmInvoiceAndRegistration(supabase, {
          invoiceId: invoice.id,
          provider: "pesapal",
          paymentMethod: verification.paymentMethod || "card",
          providerTxId: verification.orderTrackingId,
          providerTxRef:
            verification.merchantReference || invoice.provider_tx_ref,
          originHint: request.nextUrl.origin,
        });

        return NextResponse.json({
          status: "confirmed",
          invoiceStatus: "paid",
          confirmed: result.confirmed,
          emailSent: result.emailSent,
        });
      }

      if (verification.status === "failed") {
        return NextResponse.json({
          status: reg.status,
          invoiceStatus: currentInvoiceStatus,
          providerStatus: "failed",
          providerReason: verification.reason || "Card payment was declined or failed.",
        });
      }
    }

    // Verify Paypack Mobile Money cash-in transaction
    if (invoice.provider === "paypack" && invoice.provider_tx_ref) {
      const verification = await verifyPaypackTransaction(
        invoice.provider_tx_ref,
        Number(invoice.amount) || 0,
        invoice.currency || "RWF",
      );

      if (verification.verified) {
        const result = await confirmInvoiceAndRegistration(supabase, {
          invoiceId: invoice.id,
          provider: "paypack",
          paymentMethod: invoice.payment_method || "mobile_money",
          providerTxId: verification.ref,
          providerTxRef: verification.ref,
          originHint: request.nextUrl.origin,
        });

        return NextResponse.json({
          status: "confirmed",
          invoiceStatus: "paid",
          confirmed: result.confirmed,
          emailSent: result.emailSent,
        });
      }

      if (verification.status === "failed") {
        return NextResponse.json({
          status: reg.status,
          invoiceStatus: currentInvoiceStatus,
          providerStatus: "failed",
          providerReason:
            verification.reason || "Mobile Money transaction failed or was cancelled.",
        });
      }
    }

    return NextResponse.json({
      status:
        currentInvoiceStatus === "pending_verification"
          ? "pending_verification"
          : reg.status,
      invoiceStatus: currentInvoiceStatus,
      provider: invoice.provider || null,
      paymentReference: invoice.payment_reference || null,
    });
  } catch (error) {
    console.error("Check payment error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
