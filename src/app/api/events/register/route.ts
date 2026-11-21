import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { sendRegistrationEmail } from "@/lib/email";
import { getEnv } from "@/lib/env";

const supabaseUrl = getEnv("NEXT_PUBLIC_PROJECT_URL");
const supabaseKey = getEnv("SUPABASE_SERVICE_ROLE_KEY");
const supabase =
  supabaseUrl && supabaseKey
    ? createClient(supabaseUrl, supabaseKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      })
    : null;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function findAuthUserIdByEmail(normalizedEmail: string): Promise<string | null> {
  if (!supabase) return null;
  let page = 1;
  const perPage = 200;
  while (page <= 10) {
    const { data, error } = await supabase.auth.admin.listUsers({
      page,
      perPage,
    });
    if (error || !data?.users?.length) break;
    const match = data.users.find(
      (u) => u.email?.trim().toLowerCase() === normalizedEmail,
    );
    if (match?.id) return match.id;
    if (data.users.length < perPage) break;
    page += 1;
  }
  return null;
}

async function getOrCreateAttendeeId(email: string, fullName: string): Promise<string> {
  if (!supabase) throw new Error("Database not configured");

  const normalizedEmail = email.trim().toLowerCase();

  const { data: existingAuthor } = await supabase
    .from("authors")
    .select("id")
    .ilike("email", normalizedEmail)
    .maybeSingle();

  if (existingAuthor?.id) return existingAuthor.id;

  const randomPassword = `${crypto.randomUUID()}A1!`;
  const { data: newUser, error: createError } =
    await supabase.auth.admin.createUser({
      email: normalizedEmail,
      password: randomPassword,
      email_confirm: true,
      user_metadata: { full_name: fullName },
    });

  if (createError || !newUser?.user) {
    const existingAuthId = await findAuthUserIdByEmail(normalizedEmail);
    if (existingAuthId) {
      await supabase.from("authors").insert({
        id: existingAuthId,
        name: fullName,
        email: normalizedEmail,
        role: "undecided",
      });
      return existingAuthId;
    }
    throw new Error("Failed to create event attendee record");
  }

  const { error: authorError } = await supabase.from("authors").insert({
    id: newUser.user.id,
    name: fullName,
    email: normalizedEmail,
    role: "undecided",
  });
  if (authorError) {
    console.error("Failed to create author record:", authorError);
  }

  return newUser.user.id;
}

export async function POST(request: NextRequest) {
  try {
    if (!supabase) {
      return NextResponse.json({ error: "Database not configured" }, { status: 500 });
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }

    const { event, selectedTicket, formAnswers } = body as {
      event?: { id?: unknown };
      selectedTicket?: { id?: unknown } | null;
      formAnswers?: Record<string, unknown>;
    };

    const eventId = event?.id;
    if (!eventId || typeof eventId !== "string" || eventId.length > 100) {
      return NextResponse.json({ error: "Event ID is required" }, { status: 400 });
    }

    if (!formAnswers || typeof formAnswers !== "object" || Array.isArray(formAnswers)) {
      return NextResponse.json({ error: "Registration answers are required" }, { status: 400 });
    }

    const rawEmail = formAnswers["email"];
    const rawFullName = formAnswers["full_name"];

    if (typeof rawEmail !== "string" || typeof rawFullName !== "string") {
      return NextResponse.json({ error: "Email and full name are required" }, { status: 400 });
    }

    const email = rawEmail.trim().toLowerCase();
    const fullName = rawFullName.trim();

    if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address" }, { status: 400 });
    }

    if (!fullName || fullName.length > 150) {
      return NextResponse.json({ error: "Full name must be between 1 and 150 characters" }, { status: 400 });
    }

    const serializedAnswers = JSON.stringify(formAnswers);
    if (Object.keys(formAnswers).length > 50 || serializedAnswers.length > 50000) {
      return NextResponse.json({ error: "Registration submission is too large" }, { status: 400 });
    }

    const [{ data: eventRow }, { data: meta }, { data: activeTickets }] = await Promise.all([
      supabase.from("events").select("id, title, publish_status, status").eq("id", eventId).maybeSingle(),
      supabase.from("event_meta_details").select("*").eq("event_id", eventId).maybeSingle(),
      supabase
        .from("event_tickets")
        .select("id, price, currency, is_active")
        .eq("event_id", eventId)
        .eq("is_active", true),
    ]);

    if (!eventRow || eventRow.publish_status !== "published") {
      return NextResponse.json({ error: "Event not found or not published" }, { status: 404 });
    }

    if (eventRow.status === "Past" || meta?.registration_open === false) {
      return NextResponse.json({ error: "Registration is closed for this event" }, { status: 409 });
    }

    const capacity = Number(meta?.capacity || 0);
    if (capacity > 0) {
      const { count: currentRegistrations } = await supabase
        .from("event_registrations")
        .select("id", { count: "exact", head: true })
        .eq("event_id", eventId)
        .neq("status", "cancelled");

      if ((currentRegistrations ?? 0) >= capacity) {
        return NextResponse.json({ error: "This event has reached full capacity" }, { status: 409 });
      }
    }

    let serverTicket: { id: string; price: number; currency: string } | null = null;
    const paidTicketsExist = (activeTickets ?? []).some((t) => Number(t.price) > 0);

    if (selectedTicket) {
      const ticketId = selectedTicket?.id;
      if (typeof ticketId !== "string") {
        return NextResponse.json({ error: "Invalid ticket selection" }, { status: 400 });
      }

      const matchedTicket = (activeTickets ?? []).find((t) => t.id === ticketId);
      if (!matchedTicket) {
        return NextResponse.json({ error: "Selected ticket is not available" }, { status: 400 });
      }

      serverTicket = {
        id: matchedTicket.id,
        price: Number(matchedTicket.price) || 0,
        currency: matchedTicket.currency || "RWF",
      };
    } else if (paidTicketsExist && meta?.is_free === false) {
      return NextResponse.json({ error: "Please select a ticket to continue" }, { status: 400 });
    }

    const isFree = serverTicket ? serverTicket.price === 0 : !!(meta?.is_free ?? !paidTicketsExist);
    const requiresApproval = !!(meta?.requires_approval ?? false);

    const userId = await getOrCreateAttendeeId(email, fullName);

    const { data: existingRegs } = await supabase
      .from("event_registrations")
      .select("id, status")
      .eq("event_id", eventId)
      .eq("user_id", userId)
      .limit(1);

    if (existingRegs && existingRegs.length > 0) {
      const existingReg = existingRegs[0];

      const { data: existingInvoice } = await supabase
        .from("event_invoices")
        .select("id")
        .eq("registration_id", existingReg.id)
        .limit(1);

      try {
        await sendRegistrationEmail({
          to: email,
          fullName,
          eventTitle: eventRow.title || "Event",
          registrationId: existingReg.id,
          status: existingReg.status,
          invoiceId: existingInvoice?.[0]?.id,
        });
      } catch (emailError) {
        console.error("Failed to resend email:", emailError);
      }

      return NextResponse.json({
        error: `You are already registered for this event. Your registration status is: ${existingReg.status}.`,
        registration: { id: existingReg.id, status: existingReg.status },
        alreadyRegistered: true,
      });
    }

    const registrationStatus: "confirmed" | "pending_payment" | "pending_approval" = requiresApproval
      ? "pending_approval"
      : isFree
        ? "confirmed"
        : "pending_payment";

    const { data: registration, error: regError } = await supabase
      .from("event_registrations")
      .insert({
        event_id: eventId,
        user_id: userId,
        ticket_id: serverTicket?.id ?? null,
        status: registrationStatus,
        answers: serializedAnswers,
      })
      .select("id, status, created_at")
      .single();

    if (regError || !registration) {
      console.error("Error creating registration:", regError);
      return NextResponse.json({ error: "Failed to create registration" }, { status: 500 });
    }

    let invoiceId: string | undefined;

    if (registrationStatus === "pending_payment" && serverTicket && serverTicket.price > 0) {
      const { data: invoice, error: invError } = await supabase
        .from("event_invoices")
        .insert({
          registration_id: registration.id,
          amount: serverTicket.price,
          currency: serverTicket.currency,
          status: "pending",
        })
        .select("id")
        .single();

      if (invError) {
        console.error("Error creating invoice:", invError);
      } else {
        invoiceId = invoice?.id;
      }
    }

    const { error: userEventError } = await supabase.from("user_events").upsert(
      {
        user_id: userId,
        event_id: eventId,
        registration_id: registration.id,
        invoice_id: invoiceId || null,
        status: registrationStatus === "confirmed" ? "attending" : "registered",
      },
      { onConflict: "user_id,event_id" },
    );

    if (userEventError) {
      console.error("Failed to create user_events record:", userEventError);
    }

    try {
      await sendRegistrationEmail({
        to: email,
        fullName,
        eventTitle: eventRow.title || "Event",
        registrationId: registration.id,
        status: registrationStatus,
        invoiceId,
      });
    } catch (emailError) {
      console.error("Failed to send email:", emailError);
    }

    return NextResponse.json({
      success: true,
      registration: { id: registration.id, status: registrationStatus },
    });
  } catch (error) {
    console.error("Registration failed:", error);
    return NextResponse.json(
      { error: "Registration failed. Please try again later." },
      { status: 500 },
    );
  }
}
