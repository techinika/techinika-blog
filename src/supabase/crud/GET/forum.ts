import supabase from "@/supabase/supabase";
import { ForumTopic, ForumComment } from "@/types/forum";

const TOPIC_SELECT = `
  id,
  slug,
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

    if (topics.length === 0) {
      return { topics: [], total: count ?? 0 };
    }

    const topicIds = topics.map((t) => t.id);
    const { data: commentCounts } = await supabase
      .from("forum_topic_comments")
      .select("topic_id")
      .in("topic_id", topicIds);

    const countMap: Record<string, number> = {};
    if (commentCounts) {
      for (const row of commentCounts) {
        countMap[row.topic_id] = (countMap[row.topic_id] ?? 0) + 1;
      }
    }

    const topicsWithCount = topics.map((topic) => ({
      ...topic,
      comment_count: countMap[topic.id] ?? 0,
    }));

    return { topics: topicsWithCount, total: count ?? 0 };
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return { topics: [], total: 0 };
  }
};

export const getForumTopicBySlug = async (slug: string): Promise<ForumTopic | null> => {
  console.log(`[getForumTopicBySlug] Attempting to fetch by slug: ${slug}`);
  try {
    const { data, error } = await supabase
      .from("forum_topics")
      .select(TOPIC_SELECT)
      .eq("slug", slug)
      .single();

    if (error) {
      console.error(`[getForumTopicBySlug] Supabase error for slug '${slug}':`, error);
      return null;
    }
    console.log(`[getForumTopicBySlug] Found topic by slug '${slug}': ${data ? data.title : 'Not Found'}`);


    if (error) return null;

    const { count } = await supabase
      .from("forum_topic_comments")
      .select("*", { count: "exact", head: true })
      .eq("topic_id", data.id);

    return { ...(data as ForumTopic), comment_count: count ?? 0 };
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return null;
  }
};

export const getOneForumTopic = async (id: string): Promise<ForumTopic | null> => {
  console.log(`[getOneForumTopic] Attempting to fetch by ID: ${id}`);
  try {
    const { data, error } = await supabase
      .from("forum_topics")
      .select(TOPIC_SELECT)
      .eq("id", id)
      .single();

    if (error) {
      console.error(`[getOneForumTopic] Supabase error for ID '${id}':`, error);
      return null;
    }
    console.log(`[getOneForumTopic] Found topic by ID '${id}': ${data ? data.title : 'Not Found'}`);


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

export const getAllForumTopics = async (): Promise<Pick<ForumTopic, "id" | "slug" | "title" | "updated_at">[]> => {
  try {
    const { data, error } = await supabase
      .from("forum_topics")
      .select("id, slug, title, updated_at")
      .order("updated_at", { ascending: false });

    if (error) {
      console.error("Error fetching all forum topics:", error);
      return [];
    }

    return (data ?? []) as Pick<ForumTopic, "id" | "slug" | "title" | "updated_at">[];
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return [];
  }
};
