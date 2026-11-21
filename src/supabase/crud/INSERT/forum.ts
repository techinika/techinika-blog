import supabase from "@/supabase/supabase";
import { CreateTopicPayload, CreateCommentPayload } from "@/types/forum";
import { generateSlug } from "@/lib/utils";

function generateForumSlug(title: string, description: string): string {
  const raw =
    title.trim() || description.trim().split(/\s+/).slice(0, 5).join(" ");
  const base = generateSlug(raw).slice(0, 80) || "idea";
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base}-${suffix}`;
}

export async function createForumTopic(data: CreateTopicPayload) {
  try {
    const slug = generateForumSlug(data.title, data.description);
    const { data: result, error } = await supabase
      .from("forum_topics")
      .insert({
        title: data.title,
        description: data.description,
        type: data.type,
        author_name: data.author_name,
        slug,
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating forum topic:", error);
      return null;
    }

    return result;
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return null;
  }
}

export async function createTopicComment(data: CreateCommentPayload) {
  try {
    const { data: result, error } = await supabase
      .from("forum_topic_comments")
      .insert({
        topic_id: data.topic_id,
        content: data.content,
        author_name: data.author_name,
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating comment:", error);
      return null;
    }

    return result;
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return null;
  }
}
