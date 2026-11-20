import { NextRequest, NextResponse } from "next/server";
import { sendEmail, escapeHtml } from "@/lib/email";
import { createClient } from "@supabase/supabase-js";
import { sendApplication } from "@/supabase/crud/INSERT/opportunity";
import { ApplicationPayload } from "@/types/opportunity";
import { getEnv } from "@/lib/env";

const supabaseUrl = getEnv("NEXT_PUBLIC_PROJECT_URL");
const supabaseKey = getEnv("SUPABASE_SERVICE_ROLE_KEY");
const supabase =
  supabaseUrl && supabaseKey
    ? createClient(supabaseUrl, supabaseKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      })
    : null;

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    const opportunityId = formData.get("opportunity_id") as string;
    const opportunityTitleFromForm = formData.get("opportunity_title") as string;
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const phone = formData.get("phone") as string;
    const location = formData.get("location") as string;
    const coverLetter = formData.get("cover_letter") as string;
    const companyName = formData.get("company_name") as string;
    const tenderEmail = formData.get("tender_email") as string;
    const portfoliosJson = formData.get("portfolios") as string;

    const resume = formData.get("resume") as File | null;
    const proposal = formData.get("proposal") as File | null;
    const supportingDocsFiles = formData.getAll("supportingDocs") as File[];

    if (!opportunityId || !email) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Invalid email format" },
        { status: 400 },
      );
    }

    const ALLOWED_MIME_TYPES = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    const MAX_FILE_SIZE = 5 * 1024 * 1024;

    function validateFile(file: File, label: string): string | null {
      if (!ALLOWED_MIME_TYPES.includes(file.type)) {
        return `${label}: Invalid file type "${file.type}". Only PDF and DOCX are allowed.`;
      }
      if (file.size > MAX_FILE_SIZE) {
        return `${label}: File exceeds 5MB limit.`;
      }
      return null;
    }

    function sanitizeFilename(name: string): string {
      return name.replace(/[^a-zA-Z0-9._-]/g, "_");
    }

    if (resume && resume.size > 0) {
      const err = validateFile(resume, "Resume");
      if (err) {
        return NextResponse.json({ error: err }, { status: 400 });
      }
    }

    if (proposal && proposal.size > 0) {
      const err = validateFile(proposal, "Proposal");
      if (err) {
        return NextResponse.json({ error: err }, { status: 400 });
      }
    }

    if (supportingDocsFiles.length > 5) {
      return NextResponse.json(
        { error: "Maximum 5 supporting documents allowed." },
        { status: 400 },
      );
    }
    for (let i = 0; i < supportingDocsFiles.length; i++) {
      const file = supportingDocsFiles[i];
      if (file && file.size > 0) {
        const err = validateFile(file, `Supporting document ${i + 1}`);
        if (err) {
          return NextResponse.json({ error: err }, { status: 400 });
        }
      }
    }

    let opportunityContactEmail: string | null = null;
    let companyEmail: string | null = null;
    let opportunityTitle: string | null = null;
    let applicationMethod: "dashboard" | "email" = "dashboard";

    if (supabase) {
      const { data: oppData } = await supabase
        .from("opportunities")
        .select("title, contact_email, application_method, company:featured_startups(email)")
        .eq("id", opportunityId)
        .single();

      if (oppData) {
        const opp = oppData as {
          title?: string | null;
          contact_email: string | null;
          application_method?: string | null;
          company?: { email?: string | null } | null;
        };
        opportunityTitle = opp.title ?? null;
        opportunityContactEmail = opp.contact_email ?? null;
        companyEmail = opp.company?.email ?? null;
        if (opp.application_method === "email") applicationMethod = "email";
        else if (opp.application_method === "dashboard") applicationMethod = "dashboard";
      }
    }

    let portfolios: string[] = [];
    if (portfoliosJson) {
      try {
        const parsed = JSON.parse(portfoliosJson);
        if (Array.isArray(parsed)) {
          portfolios = parsed.filter((item): item is string => typeof item === "string");
        }
      } catch {
        return NextResponse.json(
          { error: "Invalid portfolios payload" },
          { status: 400 },
        );
      }
    }

    const attachments: Array<{
      filename: string;
      content: Buffer;
      contentType: string;
    }> = [];

    if (resume && resume.size > 0) {
      const buffer = Buffer.from(await resume.arrayBuffer());
      attachments.push({
        filename: sanitizeFilename(resume.name),
        content: buffer,
        contentType: resume.type,
      });
    }

    if (proposal && proposal.size > 0) {
      const buffer = Buffer.from(await proposal.arrayBuffer());
      attachments.push({
        filename: sanitizeFilename(proposal.name),
        content: buffer,
        contentType: proposal.type,
      });
    }

    for (const file of supportingDocsFiles) {
      if (file && file.size > 0) {
        const buffer = Buffer.from(await file.arrayBuffer());
        attachments.push({
          filename: sanitizeFilename(file.name),
          content: buffer,
          contentType: file.type,
        });
      }
    }

    const resolvedTitle = opportunityTitle || opportunityTitleFromForm || "Unknown";
    const safeTitle = escapeHtml(resolvedTitle);
    const safeCompany = escapeHtml(companyName || "");
    const safeName = escapeHtml(name || "N/A");
    const safeEmail = escapeHtml(email);
    const safePhone = escapeHtml(phone || "N/A");
    const safeLocation = escapeHtml(location || "N/A");
    const safeTenderEmail = escapeHtml(tenderEmail || "");
    const safeCoverLetter = escapeHtml(coverLetter || "");

    // The opportunity creator chooses how applications are delivered:
    // - "dashboard" -> stored in the `applications` table for org-cms review
    // - "email"     -> emailed (with attachments) to the opportunity's contact
    //   email, falling back to the company profile email, then EMAIL_TO
    if (applicationMethod === "dashboard") {
      const applicationPayload: ApplicationPayload = {
        opportunity_id: opportunityId,
        name: name || undefined,
        email: email,
        phone: phone || undefined,
        location: location || undefined,
        cover_letter: coverLetter || undefined,
        company_name: companyName || undefined,
        tender_email: tenderEmail || undefined,
        portfolios: portfolios,
      };

      await sendApplication(applicationPayload);

      return NextResponse.json({ success: true });
    }

    const sendToEmail =
      opportunityContactEmail || companyEmail || getEnv("EMAIL_TO");

    if (!sendToEmail) {
      console.error("No recipient email configured for email-mode application");
      return NextResponse.json(
        { error: "Email delivery not configured" },
        { status: 500 },
      );
    }

    const emailHtml = `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #3182ce;">New Application Received</h2>

        <div style="background: #f7fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin-top: 0;">Opportunity: ${safeTitle}</h3>
          ${companyName ? `<p><strong>Company:</strong> ${safeCompany}</p>` : ""}
        </div>

        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;"><strong>Name:</strong></td>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;">${safeName}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;"><strong>Email:</strong></td>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;">${safeEmail}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;"><strong>Phone:</strong></td>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;">${safePhone}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;"><strong>Location:</strong></td>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;">${safeLocation}</td>
          </tr>
          ${
            companyName
              ? `
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;"><strong>Company Name:</strong></td>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;">${safeCompany}</td>
          </tr>
          `
              : ""
          }
          ${
            tenderEmail
              ? `
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;"><strong>Tender Email:</strong></td>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;">${safeTenderEmail}</td>
          </tr>
          `
              : ""
          }
        </table>

        ${
          coverLetter
            ? `
        <div style="margin-top: 20px;">
          <h4 style="margin-bottom: 10px;">Cover Letter:</h4>
          <div style="background: #f7fafc; padding: 15px; border-radius: 8px; white-space: pre-wrap;">${safeCoverLetter}</div>
        </div>
        `
            : ""
        }

        ${
          portfolios && portfolios.length > 0
            ? `
        <div style="margin-top: 20px;">
          <h4 style="margin-bottom: 10px;">Portfolio Links:</h4>
          <ul>
            ${portfolios.map((url: string) => `<li><a href="${escapeHtml(url)}">${escapeHtml(url)}</a></li>`).join("")}
          </ul>
        </div>
        `
            : ""
        }

        <p style="margin-top: 30px; color: #718096; font-size: 12px;">
          This application was submitted through Techinika.com
        </p>
      </div>`;

    const subject = `[New Application] for ${resolvedTitle}`;

    await sendEmail({
      to: sendToEmail,
      from: `"Techinika Applications" <no-reply@techinika.com>`,
      subject: subject,
      html: emailHtml,
      attachments: attachments.map((a) => ({
        filename: a.filename,
        contentType: a.contentType,
        content: a.content.toString("base64"),
      })),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Application submission error:", error);
    return NextResponse.json(
      { error: "Failed to submit application" },
      { status: 500 },
    );
  }
}
