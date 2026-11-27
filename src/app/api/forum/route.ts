import { NextRequest, NextResponse } from "next/server";
import { getForumTopics } from "@/supabase/crud/GET/forum";
import { createForumTopic } from "@/supabase/crud/INSERT/forum";
import { checkRateLimit } from "@/lib/rate-limit";
import { TOPIC_TYPES } from "@/types/forum";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const parsedPage = Number.parseInt(searchParams.get("page") || "1", 10);
    const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
    const rawType = searchParams.get("type");
    const type =
      rawType && TOPIC_TYPES.includes(rawType as (typeof TOPIC_TYPES)[number])
        ? rawType
        : undefined;
    const pageSize = 12;

    const { topics, total } = await getForumTopics(page, pageSize, type);

    return NextResponse.json({
      topics,
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    });
  } catch (error) {
    console.error("Error fetching forum topics:", error);
    return NextResponse.json(
      { error: "Failed to fetch topics" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const rate = checkRateLimit(request, {
      bucket: "forum_create_topic",
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many posts submitted. Please wait before creating another topic." },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        },
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid request payload" },
        { status: 400 },
      );
    }

    const { title, description, type, author_name } = body as Record<
      string,
      unknown
    >;

    if (
      typeof title !== "string" ||
      typeof description !== "string" ||
      typeof type !== "string" ||
      (author_name !== undefined && typeof author_name !== "string")
    ) {
      return NextResponse.json(
        { error: "Invalid field types in submission" },
        { status: 400 },
      );
    }

    const cleanTitle = title.trim();
    const cleanDescription = description.trim();
    const cleanAuthor =
      typeof author_name === "string" && author_name.trim()
        ? author_name.trim()
        : "Anonymous";

    if (!cleanTitle || !cleanDescription) {
      return NextResponse.json(
        { error: "Title and description are required" },
        { status: 400 },
      );
    }

    if (cleanTitle.length > 200) {
      return NextResponse.json(
        { error: "Title must be 200 characters or less" },
        { status: 400 },
      );
    }

    if (cleanDescription.length > 5000) {
      return NextResponse.json(
        { error: "Description must be 5000 characters or less" },
        { status: 400 },
      );
    }

    if (cleanAuthor.length > 100) {
      return NextResponse.json(
        { error: "Author name must be 100 characters or less" },
        { status: 400 },
      );
    }

    if (!TOPIC_TYPES.includes(type as (typeof TOPIC_TYPES)[number])) {
      return NextResponse.json(
        { error: "Type must be 'problem' or 'solution'" },
        { status: 400 },
      );
    }

    const result = await createForumTopic({
      title: cleanTitle,
      description: cleanDescription,
      type: type as "problem" | "solution",
      author_name: cleanAuthor,
    });

    if (!result) {
      return NextResponse.json(
        { error: "Failed to create topic" },
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true, topic: result }, { status: 201 });
  } catch (error) {
    console.error("Error creating forum topic:", error);
    return NextResponse.json(
      { error: "Failed to create topic" },
      { status: 500 },
    );
  }
}
