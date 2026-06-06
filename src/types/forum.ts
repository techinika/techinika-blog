export type TopicType = "problem" | "solution";

export interface ForumTopic {
  id: string;
  slug?: string;
  title: string;
  description: string;
  type: TopicType;
  author_name: string;
  created_at: string;
  updated_at: string;
  comment_count?: number;
}

export interface ForumComment {
  id: string;
  topic_id: string;
  content: string;
  author_name: string;
  created_at: string;
}

export const TOPIC_TYPES: TopicType[] = ["problem", "solution"];

export interface CreateTopicPayload {
  title: string;
  description: string;
  type: TopicType;
  author_name: string;
}

export interface CreateCommentPayload {
  topic_id: string;
  content: string;
  author_name: string;
}
