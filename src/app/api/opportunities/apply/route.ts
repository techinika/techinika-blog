import { NextRequest, NextResponse } from "next/server";
import { sendEmail, escapeHtml } from "@/lib/email";
import { createClient } from "@supabase/supabase-js";
import { sendApplication } from "@/supabase/crud/INSERT/opportunity";
import { ApplicationPayload } from "@/types/opportunity";
import { getEnv } from "@/lib/env";
import { checkRateLimit } from "@/lib/rate-limit";
import { normalizeHttpUrl } from "@/lib/utils";

const supabaseUrl = getEnv("NEXT_PUBLIC_PROJECT_URL");
const supabaseKey = getEnv("SUPABASE_SERVICE_ROLE_KEY");
const supabase =
  supabaseUrl && supabaseKey
    ? createClient(supabaseUrl, supabaseKey, {
        auth: { autoRefreshToken: false, persistSession: false },
      })
    : null;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
const ALLOWED_EXTENSIONS = [".pdf", ".doc", ".docx"];
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_TOTAL_UPLOAD_SIZE = 20 * 1024 * 1024;

function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120) || "document";
}

async function validateUploadedFile(
  file: File,
  label: string,
): Promise<{ error: string | null; buffer?: Buffer }> {
  const lowerName = (file.name || "").toLowerCase();
  const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  if (!ALLOWED_MIME_TYPES.includes(file.type) || !hasValidExt) {
    return {
      error: `${label}: Invalid file type. Only PDF, DOC, and DOCX files are allowed.`,
    };
  }
  if (file.size <= 0 || file.size > MAX_FILE_SIZE) {
    return {
      error: `${label}: File must be under 5MB.`,
    };
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (file.type === "application/pdf" || lowerName.endsWith(".pdf")) {
    const header = buffer.subarray(0, 5).toString("ascii");
    if (header !== "%PDF-") {
      return {
        error: `${label}: File content does not match a valid PDF document.`,
      };
    }
  }

  return { error: null, buffer };
}

function getTrimmedString(value: FormDataEntryValue | null, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

async function uploadAttachmentToWorker(
  file: { filename: string; content: Buffer; contentType: string },
  opportunityId: string,
): Promise<string | null> {
  const uploadsUrl = (getEnv("NEXT_PUBLIC_UPLOADS_WORKER_URL") || "").replace(
    /\/+$/,
    "",
  );
  const apiKey = getEnv("WORKER_API_KEY") || "";
  if (!uploadsUrl || !apiKey) return null;

  try {
    const form = new FormData();
    const blob = new Blob([new Uint8Array(file.content)], {
      type: file.contentType || "application/octet-stream",
    });
    form.append("file", blob, file.filename);
    form.append("folder", `applications/${opportunityId}`);

    const res = await fetch(`${uploadsUrl}/api/upload`, {
      method: "POST",
      headers: {
        "X-API-Key": apiKey,
      },
      body: form,
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) return null;
    const data = await res.json().catch(() => null);
    const rawUrl =
      typeof data?.url === "string"
        ? data.url
        : typeof data?.data?.url === "string"
          ? data.data.url
          : "";
    return normalizeHttpUrl(rawUrl);
  } catch {
    return null;
  }
}

export async function POST(request: NextRequest) {
  try {
    const rate = checkRateLimit(request, {
      bucket: "opportunity_apply",
      limit: 10,
      windowMs: 10 * 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many application submissions. Please wait a few minutes." },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        },
      );
    }

    const formData = await request.formData();

    const opportunityId = getTrimmedString(formData.get("opportunity_id"), 100);
    const name = getTrimmedString(formData.get("name"), 150);
    const email = getTrimmedString(formData.get("email"), 254).toLowerCase();
    const phone = getTrimmedString(formData.get("phone"), 40);
    const location = getTrimmedString(formData.get("location"), 150);
    const coverLetter = getTrimmedString(formData.get("cover_letter"), 10000);
    const companyName = getTrimmedString(formData.get("company_name"), 150);
    const tenderEmail = getTrimmedString(formData.get("tender_email"), 254).toLowerCase();
    const portfoliosJson = getTrimmedString(formData.get("portfolios"), 4000);

    const applicantEmail = email || tenderEmail;

    if (!opportunityId || !applicantEmail) {
      return NextResponse.json(
        { error: "Opportunity ID and contact email are required" },
        { status: 400 },
      );
    }

    if (!EMAIL_REGEX.test(applicantEmail)) {
      return NextResponse.json(
        { error: "Please enter a valid email address" },
        { status: 400 },
      );
    }

    if (!name && !companyName) {
      return NextResponse.json(
        { error: "Applicant name or organization name is required" },
        { status: 400 },
      );
    }

    if (!supabase) {
      return NextResponse.json(
        { error: "Application service is not configured" },
        { status: 500 },
      );
    }

    const { data: oppData, error: oppError } = await supabase
      .from("opportunities")
      .select(
        "id, title, status, expires_at, contact_email, application_method, organization, company:featured_startups(name, email)",
      )
      .eq("id", opportunityId)
      .maybeSingle();

    if (oppError || !oppData || oppData.status !== "published") {
      return NextResponse.json(
        { error: "Opportunity not found or no longer active" },
        { status: 404 },
      );
    }

    if (oppData.expires_at && new Date(oppData.expires_at).getTime() < Date.now()) {
      return NextResponse.json(
        { error: "The application deadline for this opportunity has passed" },
        { status: 409 },
      );
    }

    const opp = oppData as {
      id: string;
      title?: string | null;
      contact_email?: string | null;
      application_method?: string | null;
      organization?: string | null;
      company?: { name?: string | null; email?: string | null } | null;
    };

    const opportunityTitle = opp.title ?? "Opportunity";
    const opportunityOrgName = opp.company?.name || opp.organization || null;
    const opportunityContactEmail = opp.contact_email ?? null;
    const companyEmail = opp.company?.email ?? null;
    const applicationMethod: "dashboard" | "email" =
      opp.application_method === "email" ? "email" : "dashboard";

    const resume = formData.get("resume") as File | null;
    const proposal = formData.get("proposal") as File | null;
    const supportingDocsFiles = formData
      .getAll("supportingDocs")
      .filter((entry): entry is File => entry instanceof File && entry.size > 0);

    if (supportingDocsFiles.length > 5) {
      return NextResponse.json(
        { error: "Maximum 5 supporting documents allowed." },
        { status: 400 },
      );
    }

    const totalSize =
      (resume?.size || 0) +
      (proposal?.size || 0) +
      supportingDocsFiles.reduce((acc, f) => acc + f.size, 0);

    if (totalSize > MAX_TOTAL_UPLOAD_SIZE) {
      return NextResponse.json(
        { error: "Total uploaded file size cannot exceed 20MB." },
        { status: 400 },
      );
    }

    const attachments: Array<{
      role: "resume" | "proposal" | "supporting";
      filename: string;
      content: Buffer;
      contentType: string;
    }> = [];

    if (resume && resume.size > 0) {
      const { error, buffer } = await validateUploadedFile(resume, "Resume");
      if (error || !buffer) {
        return NextResponse.json({ error: error || "Invalid resume file" }, { status: 400 });
      }
      attachments.push({
        role: "resume",
        filename: sanitizeFilename(resume.name),
        content: buffer,
        contentType: resume.type,
      });
    }

    if (proposal && proposal.size > 0) {
      const { error, buffer } = await validateUploadedFile(proposal, "Proposal");
      if (error || !buffer) {
        return NextResponse.json({ error: error || "Invalid proposal file" }, { status: 400 });
      }
      attachments.push({
        role: "proposal",
        filename: sanitizeFilename(proposal.name),
        content: buffer,
        contentType: proposal.type,
      });
    }

    for (let i = 0; i < supportingDocsFiles.length; i++) {
      const file = supportingDocsFiles[i];
      const { error, buffer } = await validateUploadedFile(
        file,
        `Supporting document ${i + 1}`,
      );
      if (error || !buffer) {
        return NextResponse.json({ error: error || "Invalid document" }, { status: 400 });
      }
      attachments.push({
        role: "supporting",
        filename: sanitizeFilename(file.name),
        content: buffer,
        contentType: file.type,
      });
    }

    // Best-effort upload of attachments to uploads worker for dashboard persistence
    const uploadedAttachments = await Promise.all(
      attachments.map(async (item) => ({
        role: item.role,
        filename: item.filename,
        url: await uploadAttachmentToWorker(item, opportunityId),
      })),
    );
    const resumeUrl =
      uploadedAttachments.find((a) => a.role === "resume")?.url ?? null;
    const proposalUrl =
      uploadedAttachments.find((a) => a.role === "proposal")?.url ?? null;
    const supportingDocUrls = uploadedAttachments
      .filter((a): a is { role: "supporting"; filename: string; url: string } =>
        a.role === "supporting" && Boolean(a.url),
      )
      .map((a) => ({ name: a.filename, url: a.url }));
    const uploadedLinksForEmail = uploadedAttachments.filter(
      (a): a is { role: "resume" | "proposal" | "supporting"; filename: string; url: string } =>
        Boolean(a.url),
    );

    let portfolios: string[] = [];
    if (portfoliosJson) {
      try {
        const parsed = JSON.parse(portfoliosJson);
        if (Array.isArray(parsed)) {
          portfolios = parsed
            .filter((item): item is string => typeof item === "string")
            .map((item) => normalizeHttpUrl(item))
            .filter((url): url is string => Boolean(url))
            .slice(0, 5);
        }
      } catch {
        return NextResponse.json(
          { error: "Invalid portfolios payload" },
          { status: 400 },
        );
      }
    }

    const applicationPayload: ApplicationPayload = {
      opportunity_id: opportunityId,
      name: name || undefined,
      email: applicantEmail,
      phone: phone || undefined,
      location: location || undefined,
      cover_letter: coverLetter || undefined,
      company_name: companyName || undefined,
      tender_email: tenderEmail || undefined,
      portfolios,
    };

    const baseRow = {
      opportunity_id: applicationPayload.opportunity_id,
      name: applicationPayload.name ?? null,
      email: applicationPayload.email ?? null,
      phone: applicationPayload.phone ?? null,
      location: applicationPayload.location ?? null,
      portfolio_links: applicationPayload.portfolios ?? null,
      cover_letter: applicationPayload.cover_letter ?? null,
      company_name: applicationPayload.company_name ?? null,
      tender_email: applicationPayload.tender_email ?? null,
    };

    const rowWithAttachments =
      resumeUrl || proposalUrl || supportingDocUrls.length > 0
        ? {
            ...baseRow,
            ...(resumeUrl ? { resume_url: resumeUrl } : {}),
            ...(proposalUrl ? { proposal_url: proposalUrl } : {}),
            ...(supportingDocUrls.length > 0
              ? { supporting_docs: supportingDocUrls }
              : {}),
          }
        : baseRow;

    // Save application in database for dashboard mode (and best-effort for email mode)
    let { error: insertError } = await supabase
      .from("applications")
      .insert(rowWithAttachments);

    // Fallback if applications attachment URL columns are not migrated yet
    if (insertError?.code === "42703" && rowWithAttachments !== baseRow) {
      const fallbackInsert = await supabase
        .from("applications")
        .insert(baseRow);
      insertError = fallbackInsert.error;
    }

    if (insertError) {
      if (applicationMethod === "dashboard") {
        await sendApplication(applicationPayload);
      } else {
        console.warn(
          "Could not mirror email-mode application to database:",
          insertError.message || insertError,
        );
      }
    }

    const rawRecipientEmail =
      opportunityContactEmail || companyEmail || getEnv("EMAIL_TO") || "";
    const sendToEmail = rawRecipientEmail.trim().toLowerCase();
    const hasValidRecipient = Boolean(sendToEmail && EMAIL_REGEX.test(sendToEmail));

    const sendApplicantConfirmationEmail = async (): Promise<boolean> => {
      try {
        const safeOrg = opportunityOrgName ? escapeHtml(opportunityOrgName) : null;
        const safeApplicant = escapeHtml(name || companyName || "Applicant");
        const safeOppTitle = escapeHtml(opportunityTitle);
        await sendEmail({
          to: applicantEmail,
          from:
            getEnv("SMTP_FROM") ||
            `"Techinika Opportunities" <no-reply@techinika.com>`,
          replyTo: hasValidRecipient ? sendToEmail : "support@techinika.com",
          subject: `Application Received: ${opportunityTitle}`,
          html: `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1e293b; line-height: 1.6;">
            <h2 style="color: #0f172a;">Application Received</h2>
            <p>Hi ${safeApplicant},</p>
            <p>Your application for <strong>${safeOppTitle}</strong>${safeOrg ? ` at <strong>${safeOrg}</strong>` : ""} has been received.</p>
            <p>We have recorded your submission${hasValidRecipient ? " and notified the hiring organization" : ""}.</p>
            <hr style="margin: 24px 0; border: none; border-top: 1px solid #e2e8f0;" />
            <p style="font-size: 12px; color: #64748b;">Submitted via Techinika.com</p>
          </div>`,
          text: `Hi ${name || companyName || "Applicant"}, your application for ${opportunityTitle}${opportunityOrgName ? ` at ${opportunityOrgName}` : ""} has been received.`,
        });
        return true;
      } catch (confirmErr) {
        console.warn(
          "Failed to send applicant confirmation email:",
          confirmErr,
        );
        return false;
      }
    };

    if (!hasValidRecipient) {
      if (applicationMethod === "email") {
        console.error("No valid recipient email configured for email-mode application");
        return NextResponse.json(
          { error: "Email delivery not configured for this opportunity" },
          { status: 500 },
        );
      }
      const applicantConfirmed = await sendApplicantConfirmationEmail();
      return NextResponse.json({
        success: true,
        emailNotified: false,
        applicantConfirmed,
      });
    }

    const safeTitle = escapeHtml(opportunityTitle);
    const safeCompany = escapeHtml(companyName || "");
    const safeName = escapeHtml(name || "N/A");
    const safeEmail = escapeHtml(applicantEmail);
    const safePhone = escapeHtml(phone || "N/A");
    const safeLocation = escapeHtml(location || "N/A");
    const safeTenderEmail = escapeHtml(tenderEmail || "");
    const safeCoverLetter = escapeHtml(coverLetter || "");

    const emailHtml = `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #3182ce;">New Application Received</h2>

        <div style="background: #f7fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin-top: 0;">Opportunity: ${safeTitle}</h3>
          ${companyName ? `<p><strong>Organization / Firm:</strong> ${safeCompany}</p>` : ""}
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
              ? `<tr>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;"><strong>Company Name:</strong></td>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;">${safeCompany}</td>
          </tr>`
              : ""
          }
          ${
            tenderEmail
              ? `<tr>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;"><strong>Tender Email:</strong></td>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;">${safeTenderEmail}</td>
          </tr>`
              : ""
          }
        </table>

        ${
          coverLetter
            ? `<div style="margin-top: 20px;">
          <h4 style="margin-bottom: 10px;">Cover Letter:</h4>
          <div style="background: #f7fafc; padding: 15px; border-radius: 8px; white-space: pre-wrap;">${safeCoverLetter}</div>
        </div>`
            : ""
        }

        ${
          portfolios.length > 0
            ? `<div style="margin-top: 20px;">
          <h4 style="margin-bottom: 10px;">Portfolio Links:</h4>
          <ul>
            ${portfolios.map((url) => `<li><a href="${escapeHtml(url)}">${escapeHtml(url)}</a></li>`).join("")}
          </ul>
        </div>`
            : ""
        }

        ${
          uploadedLinksForEmail.length > 0
            ? `<div style="margin-top: 20px;">
          <h4 style="margin-bottom: 10px;">Uploaded Documents:</h4>
          <ul>
            ${uploadedLinksForEmail.map((doc) => `<li><a href="${escapeHtml(doc.url)}">${escapeHtml(doc.filename)}</a></li>`).join("")}
          </ul>
        </div>`
            : ""
        }

        <p style="margin-top: 30px; color: #718096; font-size: 12px;">
          This application was submitted through Techinika.com
        </p>
      </div>`;

    const plainText = [
      `New Application Received: ${opportunityTitle}`,
      companyName ? `Organization / Firm: ${companyName}` : null,
      `Name: ${name || "N/A"}`,
      `Email: ${applicantEmail}`,
      phone ? `Phone: ${phone}` : null,
      location ? `Location: ${location}` : null,
      coverLetter ? `\nCover Letter:\n${coverLetter}` : null,
      portfolios.length > 0
        ? `\nPortfolio Links:\n${portfolios.join("\n")}`
        : null,
      uploadedLinksForEmail.length > 0
        ? `\nUploaded Documents:\n${uploadedLinksForEmail.map((d) => `${d.filename}: ${d.url}`).join("\n")}`
        : null,
    ]
      .filter(Boolean)
      .join("\n");

    let emailNotified = false;
    try {
      await sendEmail({
        to: sendToEmail,
        from:
          getEnv("SMTP_FROM") ||
          `"Techinika Applications" <no-reply@techinika.com>`,
        replyTo: applicantEmail,
        subject: `[New Application] for ${opportunityTitle}`,
        html: emailHtml,
        text: plainText,
        attachments: attachments.map((a) => ({
          filename: a.filename,
          contentType: a.contentType,
          content: a.content.toString("base64"),
        })),
      });
      emailNotified = true;
    } catch (emailErr) {
      if (applicationMethod === "email") {
        throw emailErr;
      }
      console.error(
        "Application saved to database, but company email notification failed:",
        emailErr,
      );
    }

    const applicantConfirmed = await sendApplicantConfirmationEmail();

    return NextResponse.json({
      success: true,
      emailNotified,
      applicantConfirmed,
    });
  } catch (error) {
    console.error("Application submission error:", error);
    return NextResponse.json(
      { error: "Failed to submit application" },
      { status: 500 },
    );
  }
}
