import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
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
    if (!supabase) {
      return NextResponse.json({ error: "Database not configured" }, { status: 500 });
    }

    const { registrationId } = await request.json();

    if (!registrationId || typeof registrationId !== "string") {
      return NextResponse.json({ error: "Registration ID is required" }, { status: 400 });
    }

    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(registrationId)) {
      return NextResponse.json({ error: "Invalid registration ID" }, { status: 400 });
    }

    const { data: invoice, error: invoiceError } = await supabase
      .from("event_invoices")
      .select("status")
      .eq("registration_id", registrationId)
      .single();

    if (invoiceError) {
      console.error("Error fetching invoice:", invoiceError);
      return NextResponse.json({ error: "Failed to check payment" }, { status: 500 });
    }

    const isPaid = invoice?.status === "paid";

    if (isPaid) {
      const { error: updateError } = await supabase
        .from("event_registrations")
        .update({ status: "confirmed" })
        .eq("id", registrationId);

      if (updateError) {
        console.error("Error updating registration:", updateError);
        return NextResponse.json({ error: "Failed to confirm registration" }, { status: 500 });
      }

      return NextResponse.json({ status: "confirmed" });
    }

    return NextResponse.json({ status: invoice?.status || "pending" });
  } catch (error) {
    console.error("Check payment error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
