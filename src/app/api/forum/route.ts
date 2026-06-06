import { NextRequest, NextResponse } from "next/server";
import { getForumTopics } from "@/supabase/crud/GET/forum";
import { createForumTopic } from "@/supabase/crud/INSERT/forum";
import { TOPIC_TYPES } from "@/types/forum";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1", 10);
    const type = searchParams.get("type") || undefined;
    const pageSize = 12;

    const { topics, total } = await getForumTopics(page, pageSize, type);

    return NextResponse.json({
      topics,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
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
    const body = await request.json();
    const { title, description, type, author_name } = body;

    if (!title || !description || !type || !author_name) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 },
      );
    }

    if (title.length > 200) {
      return NextResponse.json(
        { error: "Title must be 200 characters or less" },
        { status: 400 },
      );
    }

    if (description.length > 5000) {
      return NextResponse.json(
        { error: "Description must be 5000 characters or less" },
        { status: 400 },
      );
    }

    if (!TOPIC_TYPES.includes(type)) {
      return NextResponse.json(
        { error: "Type must be 'problem' or 'solution'" },
        { status: 400 },
      );
    }

    const result = await createForumTopic({ title, description, type, author_name });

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
