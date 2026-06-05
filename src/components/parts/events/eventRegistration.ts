import supabase from "@/supabase/supabase";
import {
  createEventRegistration,
  createEventInvoice,
} from "@/supabase/crud/INSERT/event";

export const DEFAULT_FORM_FIELDS = [
  {
    id: "full_name",
    label: "Full Name",
    field_type: "text",
    is_required: true,
    is_system: true,
  },
  {
    id: "email",
    label: "Email Address",
    field_type: "email",
    is_required: true,
    is_system: true,
  },
];

export function validateRequiredFields(
  fields: any[],
  formAnswers: Record<string, any>,
): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  for (const field of fields) {
    if (!field.is_required) continue;

    const value = formAnswers[field.id];

    if (
      value === undefined ||
      value === null ||
      (typeof value === "string" && value.trim() === "")
    ) {
      errors[field.id] = `${field.label} is required`;
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

interface SubmitParams {
  event: any;
  eventDetails: any;
  eventTickets: any[];
  selectedTicket: any;
  formAnswers: Record<string, any>;
}

interface SubmitCallbacks {
  setSubmitError: (error: string | null) => void;
  setStep: (step: number | ((prev: number) => number)) => void;
  setRegistrationResult: (result: any) => void;
  setIsSubmitting: (value: boolean) => void;
}

export async function handleEventRegistration(
  params: SubmitParams,
  callbacks: SubmitCallbacks,
) {
  const { event, eventDetails, eventTickets, selectedTicket, formAnswers } =
    params;
  const { setSubmitError, setStep, setRegistrationResult, setIsSubmitting } =
    callbacks;

  try {
    setIsSubmitting(true);
    setSubmitError(null);

    if (!event?.id) {
      throw new Error("Event ID is required");
    }

    const email = formAnswers["email"];
    const fullName = formAnswers["full_name"];

    if (!email || !fullName) {
      throw new Error("Email and full name are required");
    }

    const userResponse = await fetch("/api/auth/create-user", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, fullName }),
    });

    if (!userResponse.ok) {
      const errorData = await userResponse.json();
      throw new Error(errorData.error || "Failed to create user account");
    }

    const { userId } = await userResponse.json();

    const hasTicket = !!selectedTicket;
    const hasPaidTickets = eventTickets.some((t: any) => t.price > 0);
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
        await fetch("/api/send-registration-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            to: email,
            fullName: fullName,
            eventTitle: event?.title || "Event",
            registrationId: existingReg.id,
            status: existingReg.status,
            isFree: isFree,
            invoiceId: existingInvoice?.[0]?.id,
          }),
        });
      } catch (emailError) {
        console.error("Failed to resend email:", emailError);
      }
      setSubmitError(
        `You are already registered for this event. Your registration status is: ${existingReg.status}. We've resent the email to ${email}. Please check your inbox/spam.`,
      );
      setRegistrationResult(existingReg);
      setStep(4);
      return;
    }

    const { data: existingUserEvents } = await supabase
      .from("user_events")
      .select("id, status, registration_id")
      .eq("event_id", event.id)
      .eq("user_id", userId)
      .limit(1);

    if (existingUserEvents && existingUserEvents.length > 0) {
      const existingUserEvent = existingUserEvents[0];

      let existingInvoiceId: string | undefined = undefined;
      if (existingUserEvent.registration_id) {
        const { data: existingInvoice } = await supabase
          .from("event_invoices")
          .select("id")
          .eq("registration_id", existingUserEvent.registration_id)
          .limit(1);
        existingInvoiceId = existingInvoice?.[0]?.id;
      }

      try {
        await fetch("/api/send-registration-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            to: email,
            fullName: fullName,
            eventTitle: event?.title || "Event",
            registrationId: existingUserEvent.id,
            status: existingUserEvent.status,
            isFree: isFree,
            invoiceId: existingInvoiceId,
          }),
        });
      } catch (emailError) {
        console.error("Failed to resend email:", emailError);
      }
      setSubmitError(
        `You are already registered for this event. Your status is: ${existingUserEvent.status}. We've resent the email to ${email}. Please check your inbox/spam.`,
      );
      setRegistrationResult({
        id: existingUserEvent.id,
        status: existingUserEvent.status,
      });
      setStep(4);
      return;
    }

    const requiresApproval = eventDetails?.requires_approval ?? false;

    let registrationStatus:
      | "confirmed"
      | "pending_payment"
      | "pending_approval";

    if (requiresApproval) {
      registrationStatus = "pending_approval";
    } else if (isFree) {
      registrationStatus = "confirmed";
    } else {
      registrationStatus = "pending_payment";
    }

    const registration = await createEventRegistration({
      eventId: event.id,
      userId,
      ticketId: hasTicket ? selectedTicket!.id : null,
      status: registrationStatus,
      answers: JSON.stringify(formAnswers),
    });

    let invoiceId: string | undefined = undefined;

    if (
      registrationStatus === "pending_payment" &&
      hasTicket &&
      selectedTicket
    ) {
      const invoice = await createEventInvoice({
        registrationId: registration.id,
        userId,
        amount: selectedTicket.price,
        currency: selectedTicket.currency,
      });
      invoiceId = invoice?.id;
    }

    const { error: userEventError } = await supabase
      .from("user_events")
      .upsert(
        {
          user_id: userId,
          event_id: event.id,
          registration_id: registration.id,
          invoice_id: invoiceId || null,
          status:
            registrationStatus === "confirmed" ? "attending" : "registered",
        },
        {
          onConflict: "user_id,event_id",
        },
      );

    if (userEventError) {
      console.error("Failed to create user_events record:", userEventError);
    }

    try {
      await fetch("/api/send-registration-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: email,
          fullName: fullName,
          eventTitle: event?.title || "Event",
          registrationId: registration.id,
          status: registrationStatus,
          isFree: isFree,
          invoiceId: invoiceId,
        }),
      });
    } catch (emailError) {
      console.error("Failed to send email:", emailError);
    }

    setRegistrationResult({
      ...registration,
      status: registrationStatus,
    });
    setStep(4);
  } catch (error: any) {
    console.error("Registration failed:", error);
    setSubmitError(
      error.message || "Registration failed. Please try again.",
    );
  } finally {
    setIsSubmitting(false);
  }
}
