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

async function getOrCreateUser(email: string, fullName: string): Promise<string> {
  if (!supabase) throw new Error("Database not configured");

  const { data: existingUser } = await supabase
    .from("authors")
    .select("id")
    .eq("email", email)
    .maybeSingle();

  if (existingUser?.id) return existingUser.id;

  const userResponse = await fetch(
    `${getEnv("NEXT_PUBLIC_BASE_URL") || "https://techinika.com"}/api/auth/create-user`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, fullName }),
    }
  );

  if (!userResponse.ok) {
    const errorData = await userResponse.json();
    throw new Error(errorData.error || "Failed to create user account");
  }

  const { userId } = await userResponse.json();
  return userId;
}

export async function POST(request: NextRequest) {
  try {
    if (!supabase) {
      return NextResponse.json({ error: "Database not configured" }, { status: 500 });
    }

    const { event, eventDetails, eventTickets, selectedTicket, formAnswers } =
      await request.json();

    const eventId = event?.id;
    if (!eventId || typeof eventId !== "string") {
      return NextResponse.json({ error: "Event ID is required" }, { status: 400 });
    }

    const email = formAnswers?.["email"];
    const fullName = formAnswers?.["full_name"];

    if (!email || !fullName) {
      return NextResponse.json({ error: "Email and full name are required" }, { status: 400 });
    }

    const [{ data: eventRow }, { data: meta }] = await Promise.all([
      supabase.from("events").select("id, title, publish_status").eq("id", eventId).maybeSingle(),
      supabase.from("event_meta_details").select("*").eq("event_id", eventId).maybeSingle(),
    ]);

    if (!eventRow || eventRow.publish_status !== "published") {
      return NextResponse.json({ error: "Event not found or not published" }, { status: 404 });
    }

    if (meta?.registration_open === false) {
      return NextResponse.json({ error: "Registration is closed" }, { status: 409 });
    }

    let serverTicket: { id: string; price: number; currency: string } | null = null;

    if (selectedTicket) {
      const ticketId = selectedTicket?.id;
      if (typeof ticketId !== "string") {
        return NextResponse.json({ error: "Invalid ticket selection" }, { status: 400 });
      }

      const { data: ticketRow } = await supabase
        .from("event_tickets")
        .select("id, price, currency, is_active")
        .eq("id", ticketId)
        .eq("event_id", eventId)
        .maybeSingle();

      if (!ticketRow || !ticketRow.is_active) {
        return NextResponse.json({ error: "Selected ticket is not available" }, { status: 400 });
      }

      serverTicket = { id: ticketRow.id, price: ticketRow.price, currency: ticketRow.currency };
    }

    const isFree = serverTicket ? serverTicket.price === 0 : !!(meta?.is_free ?? true);
    const requiresApproval = !!(meta?.requires_approval ?? false);

    const userId = await getOrCreateUser(email, fullName);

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
        registration: existingReg,
        alreadyRegistered: true,
      });
    }

    let registrationStatus: "confirmed" | "pending_payment" | "pending_approval";

    if (requiresApproval) {
      registrationStatus = "pending_approval";
    } else if (isFree) {
      registrationStatus = "confirmed";
    } else {
      registrationStatus = "pending_payment";
    }

    const { data: registration, error: regError } = await supabase
      .from("event_registrations")
      .insert({
        event_id: eventId,
        user_id: userId,
        ticket_id: serverTicket?.id ?? null,
        status: registrationStatus,
        answers: JSON.stringify(formAnswers),
      })
      .select()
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
        .select()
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
      { onConflict: "user_id,event_id" }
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
      registration: { ...registration, status: registrationStatus },
    });
  } catch (error: any) {
    console.error("Registration failed:", error);
    return NextResponse.json(
      { error: error.message || "Registration failed" },
      { status: 500 }
    );
  }
}
