import supabase from "@/supabase/supabase";
import { getCookie, setCookie } from "cookies-next";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const COOKIE_OPTIONS = {
  path: "/",
  maxAge: 60 * 60 * 24 * 365,
  sameSite: "lax" as const,
};

export async function addArticleComment(
  article_id: string,
  message: string,
  nickname: string,
) {
  try {
    if (!article_id || !UUID_REGEX.test(article_id)) {
      return { data: null, error: { message: "Invalid article identifier." } };
    }

    const cleanMessage = typeof message === "string" ? message.trim() : "";
    if (!cleanMessage) {
      return { data: null, error: { message: "Comment cannot be empty." } };
    }
    if (cleanMessage.length > 2000) {
      return {
        data: null,
        error: { message: "Comment must be 2000 characters or less." },
      };
    }

    const cleanNickname =
      (typeof nickname === "string" ? nickname.trim().slice(0, 60) : "") ||
      "Anonymous";
    const rawUserId = String((await getCookie("crtempuser")) ?? "").trim();
    let userId = UUID_REGEX.test(rawUserId) ? rawUserId : "";

    if (!userId) {
      userId = crypto.randomUUID();
      const { error: userError } = await supabase.from("users").insert({
        id: userId,
        nickname: cleanNickname,
      });
      if (userError) {
        console.error("Error creating comment user:", userError);
        return { data: null, error: userError };
      }
      setCookie("crtempuser", userId, COOKIE_OPTIONS);
    } else {
      const savedName = String((await getCookie("crtempuser_name")) ?? "").trim();
      if (cleanNickname && cleanNickname !== savedName) {
        await supabase
          .from("users")
          .upsert({ id: userId, nickname: cleanNickname }, { onConflict: "id" });
      }
    }

    setCookie("crtempuser_name", cleanNickname, COOKIE_OPTIONS);

    const { data, error } = await supabase
      .from("comments")
      .insert({
        article_id,
        user_id: userId,
        message: cleanMessage,
        status: "published",
      })
      .select("*, user:users(id, nickname)")
      .single();

    if (error) {
      console.error("Error adding the comment", error);
      return { data: null, error };
    }

    return { data, error: null };
  } catch (err) {
    console.error("Unexpected error saving comment:", err);
    return { data: null, error: err };
  }
}
