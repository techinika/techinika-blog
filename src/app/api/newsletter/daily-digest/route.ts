// app/api/digest/daily/route.ts
import { NextResponse } from "next/server";
import { sendBatchEmail } from "@/lib/email";
import { getSupabaseAdmin } from "@/supabase/supabase";
import { buildDailyDigestTemplate } from "@/lib/template/dailyDigestTemplate";

export async function POST() {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const { data: subscribers } = await getSupabaseAdmin()
      .from("subscribers")
      .select("email")
      .eq("subscribed", true);

    if (!subscribers?.length) {
      return NextResponse.json({ message: "No subscribers" });
    }

    const [{ data: articles }, { data: opportunities }, { data: events }] =
      await Promise.all([
        getSupabaseAdmin()
          .from("articles")
          .select("title, summary, slug, image")
          .gte("created_at", today.toISOString())
          .eq("status", "published")
          .order("created_at", { ascending: false })
          .limit(5),

        getSupabaseAdmin()
          .from("opportunities")
          .select("title, seo_description, slug")
          .gte("created_at", today.toISOString())
          .eq("status", "published")
          .order("created_at", { ascending: false })
          .limit(5),

        getSupabaseAdmin()
          .from("events")
          .select("title, slug, created_at, start_date")
          .gte("created_at", today.toISOString())
          .order("created_at", { ascending: true })
          .eq("publish_status", "published")
          .limit(5),
      ]);

    const emails = subscribers.map((sub) => sub.email);

    const subscriberHtml = buildDailyDigestTemplate({
      articles: articles || [],
      opportunities: opportunities || [],
      events: events || [],
      subscriberEmail: emails[0],
    });

    await sendBatchEmail({
      toList: emails,
      from: `"Techinika" <no-reply@techinika.com>`,
      subject:
        "Techinika Daily Digest - Latest Tech News, Opportunities & Events",
      html: subscriberHtml,
    });

    return NextResponse.json({
      success: true,
      sent: emails.length,
      subscribers,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to send digest" },
      { status: 500 }
    );
  }
}
