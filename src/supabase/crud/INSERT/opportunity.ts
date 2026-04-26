import supabase from "@/supabase/supabase";
import { ApplicationPayload } from "@/types/opportunity";

export async function sendApplication(data: ApplicationPayload) {
  const { error } = await supabase.from("applications").insert({
    opportunity_id: data.opportunity_id,
    name: data.name ?? null,
    email: data.email ?? null,
    phone: data.phone ?? null,
    location: data.location ?? null,
    portfolio_links: data.portfolios ?? null,
    cover_letter: data.cover_letter ?? null,
    company_name: data.company_name ?? null,
    tender_email: data.tender_email ?? null,
  });

  if (error) throw error;
  return { success: true };
}