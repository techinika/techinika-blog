import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import webpush from "web-push";
import { authenticateRequest } from "@/lib/supabase-server";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY;

const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

if (supabase && vapidPublicKey && vapidPrivateKey) {
  webpush.setVapidDetails(
    "mailto:editorial@techinika.com",
    vapidPublicKey,
    vapidPrivateKey
  );
}

export async function POST(request: NextRequest) {
  const auth = await authenticateRequest();
  if ("error" in auth) {
    return auth.error;
  }

  if (!supabase) {
    return NextResponse.json({ error: "Server not configured" }, { status: 500 });
  }

  if (!vapidPublicKey || !vapidPrivateKey) {
    return NextResponse.json({ error: "Push notifications not configured" }, { status: 500 });
  }

  try {
    const body = await request.json();
    const { title, message, url, articleId } = body;

    if (!title || !message) {
      return NextResponse.json(
        { error: "Title and message are required" },
        { status: 400 }
      );
    }

    const { data: subscriptions, error: fetchError } = await supabase
      .from("push_subscriptions")
      .select("*");

    if (fetchError) {
      console.error("Error fetching subscriptions:", fetchError);
      return NextResponse.json({ error: fetchError.message }, { status: 500 });
    }

    const notificationPayload = {
      title: title || "New Article Published!",
      body: message,
      icon: "/icons/techinika-1.png",
      badge: "/icons/techinika-1.png",
      tag: "new-article",
      data: {
        url: url || "/",
        articleId: articleId || null,
      },
    };

    let successCount = 0;
    let failureCount = 0;

    const sendPromises = subscriptions?.map(async (sub) => {
      try {
        await webpush.sendNotification(
          sub,
          JSON.stringify(notificationPayload)
        );
        successCount++;
      } catch (err: unknown) {
        const error = err as { statusCode?: number };
        if (error.statusCode === 410) {
          await supabase
            .from("push_subscriptions")
            .delete()
            .eq("endpoint", sub.endpoint);
        }
        failureCount++;
      }
    });

    await Promise.all(sendPromises || []);

    return NextResponse.json({
      success: true,
      sent: successCount,
      failed: failureCount,
    });
  } catch (error) {
    console.error("Send notification error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}