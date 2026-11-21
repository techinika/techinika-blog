import supabase from "@/supabase/supabase";
import { getCookie, setCookie } from "cookies-next";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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
    if (!companyId || !UUID_REGEX.test(companyId)) {
      return { data: null, error: { message: "Invalid company identifier." } };
    }

    const numericRating = Number(rating);
    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      return {
        data: null,
        error: { message: "Rating must be between 1 and 5 stars." },
      };
    }

    const cleanComment = typeof comment === "string" ? comment.trim() : "";
    if (!cleanComment) {
      return { data: null, error: { message: "Review comment cannot be empty." } };
    }
    if (cleanComment.length > 2000) {
      return {
        data: null,
        error: { message: "Review comment must be 2000 characters or less." },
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
        rating: numericRating,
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
