import { NextRequest, NextResponse } from "next/server";
import { sendRegistrationEmail } from "@/lib/email";
import { buildCheckoutUrl, buildTicketUrl } from "@/lib/event-tokens";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  EMAIL_REGEX,
  formatEventDateLabel,
  getEventAdminClient,
  UUID_REGEX,
} from "@/lib/event-service";

async function upsertEventAttendee(
  supabase: NonNullable<ReturnType<typeof getEventAdminClient>>,
  email: string,
  fullName: string,
  phone: string | null,
): Promise<string | null> {
  const normalizedEmail = email.trim().toLowerCase();

  const { data: existing, error: selectErr } = await supabase
    .from("event_attendees")
    .select("id, full_name, phone")
    .ilike("email", normalizedEmail)
    .maybeSingle();

  if (selectErr) {
    console.warn("event_attendees lookup skipped:", selectErr.message);
    return null;
  }

  if (existing?.id) {
    if (
      existing.full_name !== fullName ||
      (phone && existing.phone !== phone)
    ) {
      await supabase
        .from("event_attendees")
        .update({
          full_name: fullName,
          ...(phone ? { phone } : {}),
          updated_at: new Date().toISOString(),
        })
        .eq("id", existing.id);
    }
    return existing.id;
  }

  const { data: inserted, error: insertErr } = await supabase
    .from("event_attendees")
    .insert({
      email: normalizedEmail,
      full_name: fullName,
      phone,
    })
    .select("id")
    .single();

  if (insertErr) {
    console.warn("Failed to insert event_attendees record:", insertErr.message);
    return null;
  }

  return inserted?.id ?? null;
}

export async function POST(request: NextRequest) {
  try {
    const rate = checkRateLimit(request, {
      bucket: "event_register",
      limit: 15,
      windowMs: 10 * 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many registration attempts. Please try again in a few minutes." },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        },
      );
    }

    const supabase = getEventAdminClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Database not configured" },
        { status: 500 },
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid request payload" },
        { status: 400 },
      );
    }

    const { event, selectedTicket, formAnswers } = body as {
      event?: { id?: unknown };
      selectedTicket?: { id?: unknown } | null;
      formAnswers?: Record<string, unknown>;
    };

    const eventId = event?.id;
    if (
      !eventId ||
      typeof eventId !== "string" ||
      !UUID_REGEX.test(eventId.trim())
    ) {
      return NextResponse.json(
        { error: "Valid Event ID is required" },
        { status: 400 },
      );
    }

    if (
      !formAnswers ||
      typeof formAnswers !== "object" ||
      Array.isArray(formAnswers)
    ) {
      return NextResponse.json(
        { error: "Registration answers are required" },
        { status: 400 },
      );
    }

    const rawEmail = formAnswers["email"];
    const rawFullName = formAnswers["full_name"];

    if (typeof rawEmail !== "string" || typeof rawFullName !== "string") {
      return NextResponse.json(
        { error: "Email and full name are required" },
        { status: 400 },
      );
    }

    const email = rawEmail.trim().toLowerCase();
    const fullName = rawFullName.trim();
    const rawPhone =
      typeof formAnswers["phone"] === "string"
        ? formAnswers["phone"].trim().slice(0, 40)
        : typeof formAnswers["phone_number"] === "string"
          ? formAnswers["phone_number"].trim().slice(0, 40)
          : null;

    if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address" },
        { status: 400 },
      );
    }

    if (!fullName || fullName.length > 150) {
      return NextResponse.json(
        { error: "Full name must be between 1 and 150 characters" },
        { status: 400 },
      );
    }

    const sanitizedAnswers: Record<string, unknown> = {
      ...formAnswers,
      email,
      full_name: fullName,
    };
    const serializedAnswers = JSON.stringify(sanitizedAnswers);
    if (
      Object.keys(sanitizedAnswers).length > 50 ||
      serializedAnswers.length > 50000
    ) {
      return NextResponse.json(
        { error: "Registration submission is too large" },
        { status: 400 },
      );
    }

    const [{ data: eventRow }, { data: meta }, { data: activeTickets }, { data: formFields }] =
      await Promise.all([
        supabase
          .from("events")
          .select("id, title, slug, publish_status, status, start_date, end_date, location")
          .eq("id", eventId)
          .maybeSingle(),
        supabase
          .from("event_meta_details")
          .select("*")
          .eq("event_id", eventId)
          .maybeSingle(),
        supabase
          .from("event_tickets")
          .select("*")
          .eq("event_id", eventId)
          .eq("is_active", true),
        supabase
          .from("event_form_fields")
          .select("id, label, is_required, is_active")
          .eq("event_id", eventId)
          .eq("is_active", true),
      ]);

    if (!eventRow || eventRow.publish_status !== "published") {
      return NextResponse.json(
        { error: "Event not found or not published" },
        { status: 404 },
      );
    }

    if (eventRow.status === "Past" || meta?.registration_open === false) {
      return NextResponse.json(
        { error: "Registration is closed for this event" },
        { status: 409 },
      );
    }

    for (const field of formFields ?? []) {
      if (!field.is_required) continue;
      const val = sanitizedAnswers[field.id];
      const strVal = typeof val === "string" ? val.trim() : String(val ?? "").trim();
      if (!strVal) {
        return NextResponse.json(
          { error: `${field.label || "Required field"} is required` },
          { status: 400 },
        );
      }
    }

    const capacity = Number(meta?.capacity || 0);
    if (capacity > 0) {
      const { count: currentRegistrations } = await supabase
        .from("event_registrations")
        .select("id", { count: "exact", head: true })
        .eq("event_id", eventId)
        .neq("status", "cancelled");

      if ((currentRegistrations ?? 0) >= capacity) {
        return NextResponse.json(
          { error: "This event has reached full capacity" },
          { status: 409 },
        );
      }
    }

    const availableTickets = activeTickets ?? [];
    let serverTicket: {
      id: string;
      name: string;
      price: number;
      currency: string;
    } | null = null;

    if (availableTickets.length > 0) {
      const ticketId = selectedTicket?.id;
      if (typeof ticketId !== "string" || !UUID_REGEX.test(ticketId)) {
        return NextResponse.json(
          { error: "Please select a ticket option to continue" },
          { status: 400 },
        );
      }

      const matchedTicket = availableTickets.find((t) => t.id === ticketId);
      if (!matchedTicket) {
        return NextResponse.json(
          { error: "Selected ticket is not available" },
          { status: 400 },
        );
      }

      const nowMs = Date.now();
      if (
        matchedTicket.sales_start &&
        Date.parse(matchedTicket.sales_start) > nowMs
      ) {
        return NextResponse.json(
          { error: "Ticket sales for this tier have not started yet" },
          { status: 409 },
        );
      }
      if (
        matchedTicket.sales_end &&
        Date.parse(matchedTicket.sales_end) < nowMs
      ) {
        return NextResponse.json(
          { error: "Ticket sales for this tier have ended" },
          { status: 409 },
        );
      }

      const ticketLimit = Number(
        matchedTicket.quantity ?? matchedTicket.max_quantity ?? 0,
      );
      if (ticketLimit > 0) {
        const { count: ticketSoldCount } = await supabase
          .from("event_registrations")
          .select("id", { count: "exact", head: true })
          .eq("event_id", eventId)
          .eq("ticket_id", matchedTicket.id)
          .neq("status", "cancelled");

        if ((ticketSoldCount ?? 0) >= ticketLimit) {
          return NextResponse.json(
            { error: `${matchedTicket.name || "This ticket tier"} is sold out` },
            { status: 409 },
          );
        }
      }

      serverTicket = {
        id: matchedTicket.id,
        name: matchedTicket.name || "Standard Ticket",
        price: Number(matchedTicket.price) || 0,
        currency: matchedTicket.currency || "RWF",
      };
      (serverTicket as { id: string; name: string; price: number; currency: string; limit?: number }).limit = ticketLimit;
    } else if (meta?.is_free === false) {
      return NextResponse.json(
        { error: "Tickets are not available for this event yet" },
        { status: 409 },
      );
    }

    const ticketPrice = serverTicket ? serverTicket.price : 0;
    const isFree = ticketPrice === 0;
    const requiresApproval = !!(meta?.requires_approval ?? false);

    const attendeeId = await upsertEventAttendee(supabase, email, fullName, rawPhone);

    let existingReg: {
      id: string;
      status: string;
      ticket_name?: string | null;
      unit_price?: number | null;
      currency?: string | null;
    } | null = null;

    if (attendeeId) {
      const { data } = await supabase
        .from("event_registrations")
        .select("id, status, ticket_name, unit_price, currency")
        .eq("event_id", eventId)
        .eq("attendee_id", attendeeId)
        .neq("status", "cancelled")
        .limit(1)
        .maybeSingle();
      existingReg = data ?? null;
    }

    if (!existingReg) {
      const { data } = await supabase
        .from("event_registrations")
        .select("id, status, ticket_name, unit_price, currency")
        .eq("event_id", eventId)
        .ilike("attendee_email", email)
        .neq("status", "cancelled")
        .limit(1)
        .maybeSingle();
      existingReg = data ?? null;
    }

    const originHint = request.nextUrl.origin;

    if (existingReg) {
      const { data: existingInvoice } = await supabase
        .from("event_invoices")
        .select("id, amount, currency, status")
        .eq("registration_id", existingReg.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      const ticketUrlObj = await buildTicketUrl(existingReg.id, originHint);
      const checkoutUrlObj =
        existingReg.status === "pending_payment" &&
        existingInvoice?.id &&
        existingInvoice.status !== "paid"
          ? await buildCheckoutUrl(existingInvoice.id, originHint)
          : null;

      return NextResponse.json({
        success: true,
        alreadyRegistered: true,
        emailSent: false,
        canResendEmail: true,
        registration: {
          id: existingReg.id,
          status: existingReg.status,
          ticketName: existingReg.ticket_name || serverTicket?.name || "Free Entry",
          amount: Number(existingInvoice?.amount ?? existingReg.unit_price ?? 0),
          currency: existingInvoice?.currency ?? existingReg.currency ?? "RWF",
          token: ticketUrlObj.token,
        },
        invoiceId: existingInvoice?.id ?? null,
        checkoutUrl: checkoutUrlObj?.path ?? null,
        checkoutToken: checkoutUrlObj?.token ?? null,
        ticketUrl: ticketUrlObj.path,
      });
    }

    const registrationStatus:
      | "confirmed"
      | "pending_payment"
      | "pending_approval" = requiresApproval
      ? "pending_approval"
      : isFree
        ? "confirmed"
        : "pending_payment";

    const { data: registration, error: regError } = await supabase
      .from("event_registrations")
      .insert({
        event_id: eventId,
        user_id: null,
        attendee_id: attendeeId,
        attendee_email: email,
        attendee_name: fullName,
        ticket_id: serverTicket?.id ?? null,
        ticket_name: serverTicket?.name ?? (isFree ? "Free Entry" : "Standard Ticket"),
        unit_price: ticketPrice,
        currency: serverTicket?.currency ?? "RWF",
        status: registrationStatus,
        answers: serializedAnswers,
      })
      .select("id, status, created_at")
      .single();

    if (regError || !registration) {
      console.error("Error creating registration:", regError);
      return NextResponse.json(
        { error: "Failed to create registration" },
        { status: 500 },
      );
    }

    // Re-check capacity and ticket limits after insert to prevent concurrent overselling
    if (capacity > 0) {
      const { count: postInsertCount } = await supabase
        .from("event_registrations")
        .select("id", { count: "exact", head: true })
        .eq("event_id", eventId)
        .neq("status", "cancelled");

      if ((postInsertCount ?? 0) > capacity) {
        await supabase
          .from("event_registrations")
          .delete()
          .eq("id", registration.id);
        return NextResponse.json(
          { error: "This event has reached full capacity" },
          { status: 409 },
        );
      }
    }

    const serverTicketLimit =
      (serverTicket as { limit?: number } | null)?.limit ?? 0;
    if (serverTicket && serverTicketLimit > 0) {
      const { count: postTicketCount } = await supabase
        .from("event_registrations")
        .select("id", { count: "exact", head: true })
        .eq("event_id", eventId)
        .eq("ticket_id", serverTicket.id)
        .neq("status", "cancelled");

      if ((postTicketCount ?? 0) > serverTicketLimit) {
        await supabase
          .from("event_registrations")
          .delete()
          .eq("id", registration.id);
        return NextResponse.json(
          { error: `${serverTicket.name || "This ticket tier"} is sold out` },
          { status: 409 },
        );
      }
    }

    let invoiceId: string | null = null;

    if (serverTicket && serverTicket.price > 0) {
      const { data: invoice, error: invError } = await supabase
        .from("event_invoices")
        .insert({
          registration_id: registration.id,
          event_id: eventId,
          attendee_id: attendeeId,
          amount: serverTicket.price,
          currency: serverTicket.currency,
          status: "pending",
        })
        .select("id")
        .single();

      if (invError) {
        console.error("Error creating invoice:", invError);
      } else {
        invoiceId = invoice?.id ?? null;
      }
    }

    const ticketUrlObj = await buildTicketUrl(registration.id, originHint);
    const checkoutUrlObj = invoiceId
      ? await buildCheckoutUrl(invoiceId, originHint)
      : null;

    let emailSent = false;
    try {
      await sendRegistrationEmail({
        to: email,
        fullName,
        eventTitle: eventRow.title || "Event",
        registrationId: registration.id,
        status: registrationStatus,
        eventDate: formatEventDateLabel(eventRow.start_date, eventRow.end_date),
        eventLocation: eventRow.location || null,
        ticketName: serverTicket?.name ?? "Free Entry",
        amount: ticketPrice,
        currency: serverTicket?.currency ?? "RWF",
        checkoutUrl: checkoutUrlObj?.fullUrl ?? null,
        ticketUrl: ticketUrlObj.fullUrl,
        invoiceId: invoiceId ?? undefined,
      });
      emailSent = true;

      if (registrationStatus === "confirmed") {
        await supabase
          .from("event_registrations")
          .update({ confirmation_email_sent_at: new Date().toISOString() })
          .eq("id", registration.id);
      }
    } catch (emailError) {
      console.error("Failed to send registration email:", emailError);
      emailSent = false;
    }

    return NextResponse.json({
      success: true,
      emailSent,
      registration: {
        id: registration.id,
        status: registrationStatus,
        ticketName: serverTicket?.name ?? "Free Entry",
        amount: ticketPrice,
        currency: serverTicket?.currency ?? "RWF",
        token: ticketUrlObj.token,
      },
      invoiceId,
      checkoutUrl:
        registrationStatus === "pending_payment" && checkoutUrlObj
          ? checkoutUrlObj.path
          : null,
      checkoutToken: checkoutUrlObj?.token ?? null,
      ticketUrl: ticketUrlObj.path,
    });
  } catch (error) {
    console.error("Registration failed:", error);
    return NextResponse.json(
      { error: "Registration failed. Please try again later." },
      { status: 500 },
    );
  }
}
