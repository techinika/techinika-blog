import supabase from "@/supabase/supabase";
import { getCookie, setCookie } from "cookies-next";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const COOKIE_OPTIONS = {
  path: "/",
  maxAge: 60 * 60 * 24 * 365,
  sameSite: "lax" as const,
};

function clampScore(value: number): number | null {
  const num = Number(value);
  if (!Number.isInteger(num) || num < 1 || num > 5) return null;
  return num;
}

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
    if (!tech || !UUID_REGEX.test(tech)) {
      return { data: null, error: { message: "Invalid technology identifier." } };
    }

    const cleanComment = typeof comment === "string" ? comment.trim() : "";
    if (!cleanComment) {
      return { data: null, error: { message: "Please provide a review comment." } };
    }
    if (cleanComment.length > 2000) {
      return {
        data: null,
        error: { message: "Review comment must be 2000 characters or less." },
      };
    }

    const practicability = clampScore(ratings.Practicability);
    const innovation = clampScore(ratings.Innovation);
    const usefulness = clampScore(ratings.Usefulness);
    const adaptability = clampScore(ratings.Adaptability);
    const difficulty = clampScore(ratings.Difficulty);

    if (
      practicability === null ||
      innovation === null ||
      usefulness === null ||
      adaptability === null ||
      difficulty === null
    ) {
      return {
        data: null,
        error: { message: "All rating scores must be whole numbers between 1 and 5." },
      };
    }

    const cleanNickname =
      (typeof nickname === "string" ? nickname.trim().slice(0, 60) : "") ||
      "Anonymous";
    const rawUserId = String(
      (await getCookie("trtempuser")) ?? (await getCookie("crtempuser")) ?? "",
    ).trim();
    let userId = UUID_REGEX.test(rawUserId) ? rawUserId : "";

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
      comment: cleanComment,
      practicability,
      innovation,
      usefulness,
      adaptability,
      difficulty,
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
