import supabase from "@/supabase/supabase";
import { getCookie, setCookie } from "cookies-next";

export async function addCompanyRating(
  companyId: string,
  rating: number,
  comment: string,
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

    const { data, error } = await supabase.from("company_ratings").insert({
      company_id: companyId,
      user_id: userId,
      rating,
      comment,
    });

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
