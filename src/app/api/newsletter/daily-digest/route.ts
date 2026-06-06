// app/api/digest/daily/route.ts
import { NextResponse } from "next/server";
import { transporter } from "@/lib/email";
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

    for (const sub of subscribers) {
      try {
        const subscriberHtml = buildDailyDigestTemplate({
          articles: articles || [],
          opportunities: opportunities || [],
          events: events || [],
          subscriberEmail: sub.email,
        });

        await transporter.sendMail({
          from: `"Techinika" <updates@techinika.com>`,
          to: sub.email,
          subject:
            "Techinika Daily Digest - Latest Tech News, Opportunities & Events",
          html: subscriberHtml,
        });
      } catch (err: any) {
        console.error(`Failed to send to ${sub.email}:`, err);

        await getSupabaseAdmin()
          .from("subscribers")
          .update({ subscribed: false })
          .eq("email", sub.email);
      }
    }

    return NextResponse.json({
      success: true,
      sent: subscribers.length,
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
