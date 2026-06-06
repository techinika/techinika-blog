import supabase from "@/supabase/supabase";
import { CreateTopicPayload, CreateCommentPayload } from "@/types/forum";

export async function createForumTopic(data: CreateTopicPayload) {
  try {
    const { data: result, error } = await supabase
      .from("forum_topics")
      .insert({
        title: data.title,
        description: data.description,
        type: data.type,
        author_name: data.author_name,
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
