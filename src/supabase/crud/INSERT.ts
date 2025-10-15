import supabase from "../supabase";
import { getCookie, setCookie } from "cookies-next";

export async function addSubscriber(email: string) {
  try {
    const { data, error } = await supabase
      .from("subscribers")
      .insert({ email });

    // Handle specific error cases, such as a duplicate email.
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
    await supabase.from("users").insert({ id: newId, nickname: nickname });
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
  subject: string,
) {
  try {
    const { data, error } = await supabase.from("querries").insert({
      message,
      email,
      name,
      subject
    });

    return { data, error: null };
  } catch (err) {
    console.error("An unexpected error occurred:", err);
    return { data: null, error: err };
  }
}
