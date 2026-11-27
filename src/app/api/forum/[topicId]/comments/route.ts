import { NextRequest, NextResponse } from "next/server";
import {
  getForumTopicBySlug,
  getOneForumTopic,
  getTopicComments,
} from "@/supabase/crud/GET/forum";
import { createTopicComment } from "@/supabase/crud/INSERT/forum";
import { checkRateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

async function resolveForumTopic(topicIdOrSlug: string) {
  let topic = await getOneForumTopic(topicIdOrSlug);
  if (!topic) {
    topic = await getForumTopicBySlug(topicIdOrSlug);
  }
  return topic;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ topicId: string }> },
) {
  try {
    const { topicId } = await params;
    const existingTopic = await resolveForumTopic(topicId);
    if (!existingTopic) {
      return NextResponse.json(
        { error: "Forum topic not found" },
        { status: 404 },
      );
    }

    const { searchParams } = new URL(request.url);
    const parsedPage = Number.parseInt(searchParams.get("page") || "1", 10);
    const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
    const pageSize = 20;

    const { comments, total } = await getTopicComments(
      existingTopic.id,
      page,
      pageSize,
    );

    return NextResponse.json({
      comments,
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
    });
  } catch (error) {
    console.error("Error fetching comments:", error);
    return NextResponse.json(
      { error: "Failed to fetch comments" },
      { status: 500 },
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ topicId: string }> },
) {
  try {
    const rate = checkRateLimit(request, {
      bucket: "forum_create_comment",
      limit: 20,
      windowMs: 10 * 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many comments submitted. Please wait a moment." },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        },
      );
    }

    const { topicId } = await params;
    const existingTopic = await resolveForumTopic(topicId);
    if (!existingTopic) {
      return NextResponse.json(
        { error: "Forum topic not found" },
        { status: 404 },
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { error: "Invalid request payload" },
        { status: 400 },
      );
    }

    const { content, author_name } = body as Record<string, unknown>;

    if (
      typeof content !== "string" ||
      (author_name !== undefined && typeof author_name !== "string")
    ) {
      return NextResponse.json(
        { error: "Invalid field types in comment" },
        { status: 400 },
      );
    }

    const cleanContent = content.trim();
    const cleanAuthor =
      typeof author_name === "string" && author_name.trim()
        ? author_name.trim()
        : "Anonymous";

    if (!cleanContent) {
      return NextResponse.json(
        { error: "Comment content is required" },
        { status: 400 },
      );
    }

    if (cleanContent.length > 2000) {
      return NextResponse.json(
        { error: "Comment must be 2000 characters or less" },
        { status: 400 },
      );
    }

    if (cleanAuthor.length > 100) {
      return NextResponse.json(
        { error: "Author name must be 100 characters or less" },
        { status: 400 },
      );
    }

    const result = await createTopicComment({
      topic_id: existingTopic.id,
      content: cleanContent,
      author_name: cleanAuthor,
    });

    if (!result) {
      return NextResponse.json(
        { error: "Failed to add comment" },
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true, comment: result }, { status: 201 });
  } catch (error) {
    console.error("Error creating comment:", error);
    return NextResponse.json(
      { error: "Failed to add comment" },
      { status: 500 },
    );
  }
}
