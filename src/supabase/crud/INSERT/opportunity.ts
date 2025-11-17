import supabase from "@/supabase/supabase";

export type ApplicationPayload = {
  opportunity_id: string;

  name?: string;
  email?: string;
  phone?: string;
  location?: string;

  resume?: File | null;
  supportingDocs?: (File | null)[];
  portfolios?: string[];
  coverLetter?: string;

  company_name?: string;
  tender_email?: string;
  proposal?: File | null;
};

export async function sendApplication(data: ApplicationPayload) {
  const uploadedSupportingDocs: string[] = [];

  let resume_url = null;
  if (data.resume) {
    const filePath = `resumes/${crypto.randomUUID()}-${data.resume.name}`;
    const { error: uploadErr } = await supabase.storage
      .from("applications")
      .upload(filePath, data.resume);

    if (uploadErr) throw uploadErr;
    resume_url = supabase.storage.from("applications").getPublicUrl(filePath)
      .data.publicUrl;
  }

  if (data.supportingDocs) {
    for (const file of data.supportingDocs) {
      if (!file) continue;
      const filePath = `supporting/${crypto.randomUUID()}-${file.name}`;
      const { error: uploadErr } = await supabase.storage
        .from("applications")
        .upload(filePath, file);

      if (uploadErr) throw uploadErr;
      uploadedSupportingDocs.push(
        supabase.storage.from("applications").getPublicUrl(filePath).data
          .publicUrl
      );
    }
  }

  let proposal_url = null;
  if (data.proposal) {
    const filePath = `tenders/${crypto.randomUUID()}-${data.proposal.name}`;
    const { error: uploadErr } = await supabase.storage
      .from("applications")
      .upload(filePath, data.proposal);

    if (uploadErr) throw uploadErr;
    proposal_url = supabase.storage.from("applications").getPublicUrl(filePath)
      .data.publicUrl;
  }

  const { error } = await supabase.from("applications").insert({
    opportunity_id: data.opportunity_id,

    name: data.name ?? null,
    email: data.email ?? null,
    phone: data.phone ?? null,
    location: data.location ?? null,

    resume_url,
    supporting_docs: uploadedSupportingDocs.length
      ? uploadedSupportingDocs
      : [],

    portfolio_links: data.portfolios ?? null,
    cover_letter: data.coverLetter ?? null,

    company_name: data.company_name ?? null,
    tender_email: data.tender_email ?? null,
    proposal_url,
  });

  if (error) throw error;

  return { success: true };
}
