import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_PROJECT_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_API_KEY;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Supabase environment variables are not set.");
}

const supabase = createClient(supabaseUrl || "", supabaseAnonKey || "");

let _supabaseAdmin: typeof supabase | null = null;

export function getSupabaseAdmin(): typeof supabase {
  if (!_supabaseAdmin) {
    if (!supabaseServiceRoleKey) {
      throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set.");
    }
    _supabaseAdmin = createClient(supabaseUrl || "", supabaseServiceRoleKey || "");
  }
  return _supabaseAdmin;
}

export default supabase;
