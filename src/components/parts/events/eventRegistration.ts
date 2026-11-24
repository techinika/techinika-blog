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

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRequiredFields(
  fields: any[],
  formAnswers: Record<string, any>,
): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  for (const field of fields) {
    const rawValue = formAnswers[field.id];
    const strValue =
      typeof rawValue === "boolean"
        ? rawValue
          ? "yes"
          : ""
        : typeof rawValue === "string"
          ? rawValue.trim()
          : rawValue === undefined || rawValue === null
            ? ""
            : String(rawValue);

    if (field.is_required && !strValue) {
      errors[field.id] = `${field.label} is required`;
      continue;
    }

    if (field.field_type === "email" && strValue && !EMAIL_REGEX.test(strValue)) {
      errors[field.id] = "Please enter a valid email address";
    }

    if (field.field_type === "url" && strValue) {
      try {
        const parsed = new URL(strValue);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          errors[field.id] = "Please enter a valid http or https URL";
        }
      } catch {
        errors[field.id] = "Please enter a valid URL";
      }
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface RegistrationSubmitResponse {
  success: boolean;
  alreadyRegistered?: boolean;
  emailSent?: boolean;
  canResendEmail?: boolean;
  registration: {
    id: string;
    status: string;
    ticketName?: string;
    amount?: number;
    currency?: string;
    token?: string;
  };
  invoiceId?: string | null;
  checkoutUrl?: string | null;
  checkoutToken?: string | null;
  ticketUrl?: string | null;
}

interface SubmitParams {
  event: any;
  selectedTicket: any;
  formAnswers: Record<string, any>;
}

interface SubmitCallbacks {
  setSubmitError: (error: string | null) => void;
  setStep: (step: number | ((prev: number) => number)) => void;
  setRegistrationResult: (result: RegistrationSubmitResponse | null) => void;
  setIsSubmitting: (value: boolean) => void;
}

export async function handleEventRegistration(
  params: SubmitParams,
  callbacks: SubmitCallbacks,
) {
  const { event, selectedTicket, formAnswers } = params;
  const { setSubmitError, setStep, setRegistrationResult, setIsSubmitting } =
    callbacks;

  try {
    setIsSubmitting(true);
    setSubmitError(null);

    if (!event?.id) {
      throw new Error("Event ID is required");
    }

    const email =
      typeof formAnswers["email"] === "string"
        ? formAnswers["email"].trim()
        : "";
    const fullName =
      typeof formAnswers["full_name"] === "string"
        ? formAnswers["full_name"].trim()
        : "";

    if (!email || !fullName) {
      throw new Error("Email and full name are required");
    }

    if (!EMAIL_REGEX.test(email)) {
      throw new Error("Please enter a valid email address");
    }

    const response = await fetch("/api/events/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: { id: event.id },
        selectedTicket: selectedTicket ? { id: selectedTicket.id } : null,
        formAnswers,
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.error || "Registration failed");
    }

    if (data.alreadyRegistered) {
      setSubmitError(
        `You already have a registration for this event (status: ${String(
          data.registration?.status || "confirmed",
        ).replace("_", " ")}).`,
      );
    } else if (data.emailSent === false) {
      setSubmitError(
        "Your registration is saved, but we could not deliver the email right now. Use the Resend Email button below or save your ticket link.",
      );
    }

    setRegistrationResult(data as RegistrationSubmitResponse);
    setStep(4);
  } catch (error: any) {
    console.error("Registration failed:", error);
    setSubmitError(
      error?.message || "Registration failed. Please try again.",
    );
  } finally {
    setIsSubmitting(false);
  }
}
