import { createClient } from "@supabase/supabase-js";

// Create a single supabase client for interacting with your database
const supabase = createClient(
  process.env.NEXT_PUBLIC_PROJECT_URL || "",
  process.env.NEXT_PUBLIC_API_KEY || ""
);

export default supabase;
