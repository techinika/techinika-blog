import { NextRequest, NextResponse } from "next/server";
import { getOneForumTopic, getForumTopicBySlug } from "@/supabase/crud/GET/forum";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ topicId: string }> },
) {
  try {
    const { topicId } = await params;
    let topic = await getOneForumTopic(topicId);
    if (!topic) {
      topic = await getForumTopicBySlug(topicId);
    }

    if (!topic) {
      return NextResponse.json(
        { error: "Topic not found" },
        { status: 404 },
      );
    }

    return NextResponse.json({ topic });
  } catch (error) {
    console.error("Error fetching forum topic:", error);
    return NextResponse.json(
      { error: "Failed to fetch topic" },
      { status: 500 },
    );
  }
}
