import { NextRequest, NextResponse } from "next/server";
import { transporter } from "@/lib/mailer";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    const opportunityId = formData.get("opportunity_id") as string;
    const opportunityTitleFromForm = formData.get("opportunity_title") as string;
    const companyNameFromForm = formData.get("company_name") as string;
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

    let contactEmail: string | null = null;
    let organizationName = "";

    if (supabase) {
      const { data: oppData, error: oppError } = await supabase
        .from("opportunities")
        .select("contact_email, organization")
        .eq("id", opportunityId)
        .single();

      if (oppError) {
        console.error("Error fetching opportunity:", oppError);
      }
      
      if (oppData) {
        const opp = oppData as unknown as {
          contact_email: string | null;
          organization: string | null;
        };
        contactEmail = opp?.contact_email;
        organizationName = opp?.organization || "";
      }
    }

    const displayTitle = opportunityTitleFromForm || "Unknown Opportunity";
    const displayCompany = companyNameFromForm || organizationName || "Techinika";

    const attachments: Array<{
      filename: string;
      content: Buffer;
      contentType: string;
    }> = [];

    if (resume && resume.size > 0) {
      const buffer = Buffer.from(await resume.arrayBuffer());
      attachments.push({
        filename: resume.name,
        content: buffer,
        contentType: resume.type,
      });
    }

    if (proposal && proposal.size > 0) {
      const buffer = Buffer.from(await proposal.arrayBuffer());
      attachments.push({
        filename: proposal.name,
        content: buffer,
        contentType: proposal.type,
      });
    }

    for (const file of supportingDocsFiles) {
      if (file && file.size > 0) {
        const buffer = Buffer.from(await file.arrayBuffer());
        attachments.push({
          filename: file.name,
          content: buffer,
          contentType: file.type,
        });
      }
    }

    const portfolios = portfoliosJson ? JSON.parse(portfoliosJson) : [];

    const emailHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #3182ce;">New Application Received</h2>
        
        <div style="background: #f7fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin-top: 0;">Opportunity: ${displayTitle}</h3>
          ${displayCompany ? `<p><strong>Company:</strong> ${displayCompany}</p>` : ""}
        </div>

        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;"><strong>Name:</strong></td>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;">${name || "N/A"}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;"><strong>Email:</strong></td>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;">${email}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;"><strong>Phone:</strong></td>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;">${phone || "N/A"}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;"><strong>Location:</strong></td>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;">${location || "N/A"}</td>
          </tr>
          ${
            companyName
              ? `
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;"><strong>Company Name:</strong></td>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;">${companyName}</td>
          </tr>
          `
              : ""
          }
          ${
            tenderEmail
              ? `
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;"><strong>Tender Email:</strong></td>
            <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;">${tenderEmail}</td>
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
          <div style="background: #f7fafc; padding: 15px; border-radius: 8px; white-space: pre-wrap;">${coverLetter}</div>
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
            ${portfolios.map((url: string) => `<li><a href="${url}">${url}</a></li>`).join("")}
          </ul>
        </div>
        `
            : ""
        }

        <p style="margin-top: 30px; color: #718096; font-size: 12px;">
          This application was submitted through Techinika.com
        </p>
      </div>
    `;

    const sendToEmail =
      contactEmail || process.env.EMAIL_TO || "editorial@techinika.com";

    const subject = `[New Application] for ${displayTitle} - ${displayCompany}`;

    await transporter.sendMail({
      from: `"Techinika Applications" <${process.env.EMAIL_USERNAME}>`,
      to: sendToEmail,
      subject: subject,
      html: emailHtml,
      attachments: attachments.length > 0 ? attachments : undefined,
    });

    if (supabase) {
      await supabase.from("applications").insert({
        opportunity_id: opportunityId,
        name: name || null,
        email: email,
        phone: phone || null,
        location: location || null,
        cover_letter: coverLetter || null,
        company_name: companyName || null,
        tender_email: tenderEmail || null,
        portfolio_links: portfolios || null,
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Application submission error:", error);
    return NextResponse.json(
      { error: "Failed to submit application" },
      { status: 500 },
    );
  }
}
