import supabase from "@/supabase/supabase";
import { getCookie, setCookie } from "cookies-next";

const COOKIE_OPTIONS = {
  path: "/",
  maxAge: 60 * 60 * 24 * 365,
  sameSite: "lax" as const,
};

export async function addNewRating(
  comment: string,
  ratings: {
    Practicability: number;
    Innovation: number;
    Usefulness: number;
    Adaptability: number;
    Difficulty: number;
  },
  tech: string,
  nickname: string,
) {
  try {
    const cleanNickname = nickname.trim().slice(0, 60) || "Anonymous";
    let userId = String(
      (await getCookie("trtempuser")) ?? (await getCookie("crtempuser")) ?? "",
    ).trim();

    if (!userId) {
      userId = crypto.randomUUID();
      const { error: userError } = await supabase
        .from("users")
        .insert({ id: userId, nickname: cleanNickname });
      if (userError) {
        console.error("Error creating reviewer user:", userError);
        return { data: null, error: userError };
      }
      setCookie("trtempuser", userId, COOKIE_OPTIONS);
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

    const { data, error } = await supabase.from("ratings").insert({
      comment: comment.trim(),
      practicability: ratings.Practicability,
      innovation: ratings.Innovation,
      usefulness: ratings.Usefulness,
      adaptability: ratings.Adaptability,
      difficulty: ratings.Difficulty,
      user_id: userId,
      tech_id: tech,
    });

    if (error) {
      console.error("Error inserting tech rating:", error);
      return { data: null, error };
    }

    return { data, error: null };
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return { data: null, error: err };
  }
}
