import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getEnv } from "@/lib/env";
import { sendRegistrationEmail } from "@/lib/email";
import { buildCheckoutUrl, buildTicketUrl } from "@/lib/event-tokens";
import { formatTime, parseSafeDate, safeFormatDate } from "@/lib/utils";

export { timingSafeEqualStrings } from "@/lib/payment-providers";

export const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function getEventAdminClient(): SupabaseClient | null {
  const supabaseUrl = getEnv("NEXT_PUBLIC_PROJECT_URL");
  const supabaseKey = getEnv("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !supabaseKey) return null;

  return createClient(supabaseUrl, supabaseKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export function formatEventDateLabel(
  startDate?: string | null,
  endDate?: string | null,
): string | null {
  const start = parseSafeDate(startDate);
  if (!start) return null;
  const end = parseSafeDate(endDate);
  if (!end) {
    return `${safeFormatDate(start)} at ${formatTime(start)}`;
  }
  return `${safeFormatDate(start)} – ${safeFormatDate(end)}`;
}

export function extractAttendeeInfo(reg: {
  attendee_name?: string | null;
  attendee_email?: string | null;
  answers?: string | Record<string, unknown> | null;
  attendee?: { full_name?: string | null; email?: string | null } | null;
}): { fullName: string; email: string } {
  let parsedAnswers: Record<string, unknown> = {};
  if (typeof reg.answers === "string" && reg.answers.trim()) {
    try {
      const parsed = JSON.parse(reg.answers);
      if (parsed && typeof parsed === "object") {
        parsedAnswers = parsed as Record<string, unknown>;
      }
    } catch {
      parsedAnswers = {};
    }
  } else if (reg.answers && typeof reg.answers === "object") {
    parsedAnswers = reg.answers;
  }

  const email = (
    reg.attendee?.email ||
    reg.attendee_email ||
    (typeof parsedAnswers.email === "string" ? parsedAnswers.email : "") ||
    ""
  )
    .trim()
    .toLowerCase();

  const fullName = (
    reg.attendee?.full_name ||
    reg.attendee_name ||
    (typeof parsedAnswers.full_name === "string"
      ? parsedAnswers.full_name
      : "") ||
    "Guest"
  ).trim();

  return { fullName, email };
}

export async function confirmInvoiceAndRegistration(
  supabase: SupabaseClient,
  params: {
    invoiceId: string;
    provider?: string;
    paymentMethod?: string;
    providerTxId?: string;
    providerTxRef?: string;
    originHint?: string | null;
  },
): Promise<{ confirmed: boolean; alreadyPaid: boolean; emailSent: boolean }> {
  const { data: invoice, error: invError } = await supabase
    .from("event_invoices")
    .select("id, registration_id, amount, currency, status, paid_at")
    .eq("id", params.invoiceId)
    .maybeSingle();

  if (invError || !invoice) {
    throw new Error("Invoice not found");
  }

  const alreadyPaid = invoice.status === "paid";

  if (!alreadyPaid) {
    const nowIso = new Date().toISOString();
    const { error: updateInvError } = await supabase
      .from("event_invoices")
      .update({
        status: "paid",
        paid_at: invoice.paid_at || nowIso,
        updated_at: nowIso,
        ...(params.provider ? { provider: params.provider } : {}),
        ...(params.paymentMethod ? { payment_method: params.paymentMethod } : {}),
        ...(params.providerTxId ? { provider_tx_id: params.providerTxId } : {}),
        ...(params.providerTxRef ? { provider_tx_ref: params.providerTxRef } : {}),
      })
      .eq("id", invoice.id);

    if (updateInvError) {
      throw new Error("Failed to mark invoice as paid");
    }
  }

  const { data: reg, error: regFetchError } = await supabase
    .from("event_registrations")
    .select(
      `
      id,
      event_id,
      status,
      attendee_email,
      attendee_name,
      ticket_name,
      unit_price,
      currency,
      answers,
      confirmation_email_sent_at,
      attendee:event_attendees(email, full_name)
    `,
    )
    .eq("id", invoice.registration_id)
    .maybeSingle();

  if (regFetchError || !reg) {
    throw new Error("Registration not found for invoice");
  }

  if (reg.status === "pending_payment") {
    await supabase
      .from("event_registrations")
      .update({ status: "confirmed", updated_at: new Date().toISOString() })
      .eq("id", reg.id)
      .eq("status", "pending_payment");

    await supabase
      .from("user_events")
      .update({ status: "attending" })
      .eq("registration_id", reg.id);
  }

  let emailSent = Boolean(reg.confirmation_email_sent_at);

  if (!reg.confirmation_email_sent_at) {
    const attendeeRecord = Array.isArray(reg.attendee)
      ? reg.attendee[0]
      : reg.attendee;
    const { fullName, email } = extractAttendeeInfo({
      attendee_name: reg.attendee_name,
      attendee_email: reg.attendee_email,
      answers: reg.answers,
      attendee: attendeeRecord,
    });

    if (email) {
      const claimTimestamp = new Date().toISOString();
      const { data: claimed } = await supabase
        .from("event_registrations")
        .update({ confirmation_email_sent_at: claimTimestamp })
        .eq("id", reg.id)
        .is("confirmation_email_sent_at", null)
        .select("id")
        .maybeSingle();

      if (claimed?.id) {
        try {
          const { data: eventRow } = await supabase
            .from("events")
            .select("id, title, slug, start_date, end_date, location")
            .eq("id", reg.event_id)
            .maybeSingle();

          const [ticketUrlObj, checkoutUrlObj] = await Promise.all([
            buildTicketUrl(reg.id, params.originHint),
            buildCheckoutUrl(invoice.id, params.originHint),
          ]);
          await sendRegistrationEmail({
            to: email,
            fullName,
            eventTitle: eventRow?.title || "Techinika Event",
            registrationId: reg.id,
            status: "confirmed",
            eventDate: formatEventDateLabel(
              eventRow?.start_date,
              eventRow?.end_date,
            ),
            eventLocation: eventRow?.location || null,
            ticketName: reg.ticket_name || null,
            amount: Number(invoice.amount) || 0,
            currency: invoice.currency || "RWF",
            checkoutUrl: checkoutUrlObj.fullUrl,
            ticketUrl: ticketUrlObj.fullUrl,
            invoiceId: invoice.id,
          });

          emailSent = true;
        } catch (emailErr) {
          console.error(
            "Failed to send post-payment confirmation email:",
            emailErr,
          );
          emailSent = false;
          await supabase
            .from("event_registrations")
            .update({ confirmation_email_sent_at: null })
            .eq("id", reg.id)
            .eq("confirmation_email_sent_at", claimTimestamp);
        }
      } else {
        emailSent = true;
      }
    }
  }

  return { confirmed: true, alreadyPaid, emailSent };
}
