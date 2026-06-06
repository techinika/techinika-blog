import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { sendRegistrationEmail } from "@/lib/email";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

async function getOrCreateUser(email: string, fullName: string): Promise<string> {
  if (!supabase) throw new Error("Database not configured");

  const { data: existingUser } = await supabase
    .from("authors")
    .select("id")
    .eq("email", email)
    .maybeSingle();

  if (existingUser?.id) return existingUser.id;

  const userResponse = await fetch(
    `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/api/auth/create-user`,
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

    if (!event?.id) {
      return NextResponse.json({ error: "Event ID is required" }, { status: 400 });
    }

    const email = formAnswers?.["email"];
    const fullName = formAnswers?.["full_name"];

    if (!email || !fullName) {
      return NextResponse.json({ error: "Email and full name are required" }, { status: 400 });
    }

    const userId = await getOrCreateUser(email, fullName);

    const hasTicket = !!selectedTicket;
    const hasPaidTickets = (eventTickets || []).some((t: any) => t.price > 0);
    const isFree = hasTicket
      ? selectedTicket.price === 0
      : !hasPaidTickets && (eventDetails?.is_free ?? true);

    const { data: existingRegs } = await supabase
      .from("event_registrations")
      .select("id, status")
      .eq("event_id", event.id)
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
          eventTitle: event?.title || "Event",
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

    const requiresApproval = eventDetails?.requires_approval ?? false;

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
        event_id: event.id,
        user_id: userId,
        ticket_id: hasTicket ? selectedTicket?.id ?? null : null,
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

    if (registrationStatus === "pending_payment" && selectedTicket?.price) {
      const { data: invoice, error: invError } = await supabase
        .from("event_invoices")
        .insert({
          registration_id: registration.id,
          amount: selectedTicket.price,
          currency: selectedTicket.currency,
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
        event_id: event.id,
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
        eventTitle: event?.title || "Event",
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
