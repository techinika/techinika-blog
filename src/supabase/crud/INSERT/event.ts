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
    const { data } = await supabase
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

    return data;
  } catch (error) {
    console.error(error);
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
  userId,
  amount,
  currency,
}: CreateInvoiceParams) {
  const paymentLink = `${process.env.NEXT_PUBLIC_PAYMENT_URL}/${userId}`;

  const { data, error } = await supabase
    .from("event_invoices")
    .insert({
      registration_id: registrationId,
      amount,
      currency,
      status: "pending",
      payment_link: paymentLink,
    })
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
}
