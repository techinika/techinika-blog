import supabase from "@/supabase/supabase";
import { getCookie, setCookie } from "cookies-next";

export async function addArticleComment(
  article_id: string,
  message: string,
  nickname: string
) {
  try {
    let userId = (await getCookie("crtempuser")) ?? "";
    if (!userId || userId === "") {
      const newId = crypto.randomUUID();
      await supabase.from("users").insert({
        id: newId,
        nickname: nickname ?? "Anonymous",
      });
      setCookie("crtempuser", newId);
      userId = newId;
    }

    const { data, error } = await supabase.from("comments").insert({
      article_id: article_id,
      user_id: userId,
      message,
      status: "published",
    });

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
