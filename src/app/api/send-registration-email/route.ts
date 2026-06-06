import { NextRequest, NextResponse } from "next/server";
import { sendRegistrationEmail } from "@/lib/email";

export async function POST(request: NextRequest) {
  try {
    const { to, fullName, eventTitle, registrationId, status, invoiceId } =
      await request.json();

    if (!to || !fullName || !eventTitle || !registrationId || !status) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    await sendRegistrationEmail({
      to,
      fullName,
      eventTitle,
      registrationId,
      status,
      invoiceId,
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Failed to send email:", error);
    return NextResponse.json(
      { error: error.message || "Failed to send email" },
      { status: 500 },
    );
  }
}
