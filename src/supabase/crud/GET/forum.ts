import supabase from "@/supabase/supabase";
import { ForumTopic, ForumComment } from "@/types/forum";

const TOPIC_SELECT = `
  id,
  title,
  description,
  type,
  author_name,
  created_at,
  updated_at
`;

export const getForumTopics = async (
  page: number = 1,
  pageSize: number = 12,
  type?: string,
): Promise<{ topics: ForumTopic[]; total: number }> => {
  try {
    let countQuery = supabase
      .from("forum_topics")
      .select("*", { count: "exact", head: true });

    if (type && type !== "all") {
      countQuery = countQuery.eq("type", type);
    }

    const { count } = await countQuery;

    let query = supabase
      .from("forum_topics")
      .select(TOPIC_SELECT)
      .order("created_at", { ascending: false })
      .range((page - 1) * pageSize, page * pageSize - 1);

    if (type && type !== "all") {
      query = query.eq("type", type);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Error fetching forum topics:", error);
      return { topics: [], total: 0 };
    }

    const topics = (data ?? []) as ForumTopic[];

    const topicsWithCount = await Promise.all(
      topics.map(async (topic) => {
        const { count: commentCount } = await supabase
          .from("forum_topic_comments")
          .select("*", { count: "exact", head: true })
          .eq("topic_id", topic.id);
        return { ...topic, comment_count: commentCount ?? 0 };
      }),
    );

    return { topics: topicsWithCount, total: count ?? 0 };
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return { topics: [], total: 0 };
  }
};

export const getOneForumTopic = async (id: string): Promise<ForumTopic | null> => {
  try {
    const { data, error } = await supabase
      .from("forum_topics")
      .select(TOPIC_SELECT)
      .eq("id", id)
      .single();

    if (error) return null;

    const { count } = await supabase
      .from("forum_topic_comments")
      .select("*", { count: "exact", head: true })
      .eq("topic_id", id);

    return { ...(data as ForumTopic), comment_count: count ?? 0 };
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return null;
  }
};

export const getTopicComments = async (
  topicId: string,
  page: number = 1,
  pageSize: number = 20,
): Promise<{ comments: ForumComment[]; total: number }> => {
  try {
    const { count } = await supabase
      .from("forum_topic_comments")
      .select("*", { count: "exact", head: true })
      .eq("topic_id", topicId);

    const { data, error } = await supabase
      .from("forum_topic_comments")
      .select("*")
      .eq("topic_id", topicId)
      .order("created_at", { ascending: false })
      .range((page - 1) * pageSize, page * pageSize - 1);

    if (error) {
      console.error("Error fetching comments:", error);
      return { comments: [], total: 0 };
    }

    return { comments: (data ?? []) as ForumComment[], total: count ?? 0 };
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return { comments: [], total: 0 };
  }
};
