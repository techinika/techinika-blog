import supabase from "@/supabase/supabase";
import { getCookie, setCookie } from "cookies-next";

const COOKIE_OPTIONS = {
  path: "/",
  maxAge: 60 * 60 * 24 * 365,
  sameSite: "lax" as const,
};

export async function addCompanyRating(
  companyId: string,
  rating: number,
  comment: string,
  nickname: string,
) {
  try {
    const cleanComment = comment.trim();
    if (!cleanComment) {
      return { data: null, error: { message: "Review comment cannot be empty." } };
    }

    const cleanNickname = nickname.trim().slice(0, 60) || "Anonymous";
    let userId = String((await getCookie("crtempuser")) ?? "").trim();

    if (!userId) {
      userId = crypto.randomUUID();
      const { error: userError } = await supabase.from("users").insert({
        id: userId,
        nickname: cleanNickname,
      });
      if (userError) {
        console.error("Error creating reviewer profile:", userError);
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
      .from("company_ratings")
      .insert({
        company_id: companyId,
        user_id: userId,
        rating,
        comment: cleanComment,
      })
      .select()
      .single();

    if (error) {
      console.error("Error adding company rating:", error);
      return { data: null, error };
    }

    return { data, error: null };
  } catch (err) {
    console.error("Unexpected error saving company rating:", err);
    return { data: null, error: err };
  }
}
