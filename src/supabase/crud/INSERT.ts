import supabase from "../supabase";
import { getCookie, setCookie } from "cookies-next";

export async function addSubscriber(email: string) {
  try {
    const { data, error } = await supabase
      .from("subscribers")
      .insert({ email });
    if (error) {
      if (error.code === "23505") {
        console.error("This email is already subscribed!");
      } else {
        console.error("Supabase insertion error:", error.message);
      }
      return { data: null, error };
    }

    return { data, error: null };
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return { data: null, error: err };
  }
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
  nickname: string
) {
  let userId = "";
  userId = (await getCookie("trtempuser")) ?? "";
  if (!userId || userId === "") {
    const newId = crypto.randomUUID();
    await supabase
      .from("users")
      .insert({ id: newId, nickname: nickname ?? userId });
    setCookie("trtempuser", newId);
    userId = newId;
  }
  try {
    const { data, error } = await supabase.from("ratings").insert({
      comment,
      practicability: ratings.Practicability,
      innovation: ratings.Innovation,
      usefulness: ratings.Usefulness,
      adaptability: ratings.Adaptability,
      difficulty: ratings.Difficulty,
      user_id: userId,
      tech_id: tech,
    });

    return { data, error: null };
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return { data: null, error: err };
  }
}

export async function sendMessage(
  message: string,
  email: string,
  name: string,
  subject: string
) {
  try {
    const { data, error } = await supabase.from("querries").insert({
      message,
      email,
      name,
      subject,
    });

    return { data, error: null };
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return { data: null, error: err };
  }
}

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
