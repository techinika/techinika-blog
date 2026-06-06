import supabase from "@/supabase/supabase";

type CreateRegistrationParams = {
  eventId: string;
  userId: string;
  ticketId?: string | null;
  status: string;
  answers: string;
};

export async function createEventRegistration({
  eventId,
  userId,
  ticketId = null,
  status,
  answers,
}: CreateRegistrationParams) {
  try {
    const { data, error } = await supabase
      .from("event_registrations")
      .insert({
        event_id: eventId,
        user_id: userId,
        ticket_id: ticketId,
        status,
        answers,
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating registration:", error);
      return null;
    }

    return data;
  } catch (error) {
    console.error("Unexpected error creating registration:", error);
    return null;
  }
}

type CreateInvoiceParams = {
  registrationId: string;
  userId: string;
  amount: number;
  currency: string;
};

export async function createEventInvoice({
  registrationId,
  amount,
  currency,
}: Omit<CreateInvoiceParams, "userId">) {
  try {
    const { data, error } = await supabase
      .from("event_invoices")
      .insert({
        registration_id: registrationId,
        amount,
        currency,
        status: "pending",
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating invoice:", error);
      return null;
    }

    return data;
  } catch (error) {
    console.error("Unexpected error creating invoice:", error);
    return null;
  }
}
