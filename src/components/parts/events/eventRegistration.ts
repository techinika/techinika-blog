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

    const response = await fetch("/api/events/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event,
        eventDetails,
        eventTickets,
        selectedTicket,
        formAnswers,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Registration failed");
    }

    if (data.alreadyRegistered) {
      setSubmitError(
        `You are already registered for this event. Your registration status is: ${data.registration.status}. We've resent the email to ${email}. Please check your inbox/spam.`,
      );
      setRegistrationResult(data.registration);
      setStep(4);
      return;
    }

    setRegistrationResult(data.registration);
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
