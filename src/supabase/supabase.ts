import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_PROJECT_URL;
const supabasePublishableKey = process.env.NEXT_PUBLIC_API_KEY;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

function createMockQueryBuilder() {
  let isSingle = false;
  let isMaybeSingle = false;

  const getResult = () => {
    if (isSingle) {
      return {
        data: null,
        error: { message: "Supabase not configured (mock)", code: "PGRST116" },
        count: 0,
      };
    }
    if (isMaybeSingle) {
      return { data: null, error: null, count: 0 };
    }
    return { data: [], error: null, count: 0 };
  };

  const builder: Record<string, unknown> = new Proxy(
    {},
    {
      get(_target, prop) {
        if (prop === "then") {
          return (
            onFulfilled?: (value: ReturnType<typeof getResult>) => unknown,
            onRejected?: (reason: unknown) => unknown,
          ) => Promise.resolve(getResult()).then(onFulfilled, onRejected);
        }
        if (prop === "catch") {
          return (onRejected?: (reason: unknown) => unknown) =>
            Promise.resolve(getResult()).catch(onRejected);
        }
        if (prop === "finally") {
          return (onFinally?: (() => void) | null) =>
            Promise.resolve(getResult()).finally(onFinally);
        }
        if (prop === "single") {
          return () => {
            isSingle = true;
            return builder;
          };
        }
        if (prop === "maybeSingle") {
          return () => {
            isMaybeSingle = true;
            return builder;
          };
        }
        return () => builder;
      },
    },
  );

  return builder;
}

function createMockSupabaseClient(): SupabaseClient {
  return {
    from: () => createMockQueryBuilder(),
    rpc: () => createMockQueryBuilder(),
    auth: {
      getUser: async () => ({ data: { user: null }, error: null }),
      getSession: async () => ({ data: { session: null }, error: null }),
      signInWithOtp: async () => ({
        data: { user: null, session: null },
        error: { message: "Supabase is not configured" },
      }),
      signOut: async () => ({ error: null }),
      onAuthStateChange: () => ({
        data: { subscription: { unsubscribe: () => {} } },
      }),
      admin: {
        listUsers: async () => ({ data: { users: [] }, error: null }),
        createUser: async () => ({
          data: { user: null },
          error: { message: "Supabase is not configured" },
        }),
      },
    },
    storage: {
      from: () => ({
        upload: async () => ({
          data: null,
          error: { message: "Supabase is not configured" },
        }),
        getPublicUrl: () => ({ data: { publicUrl: "" } }),
      }),
    },
  } as unknown as SupabaseClient;
}

let supabase: SupabaseClient;

if (!supabaseUrl || !supabasePublishableKey) {
  console.warn(
    "[AI Studio] Supabase environment variables are not set — using mock client",
  );
  supabase = createMockSupabaseClient();
} else {
  supabase = createClient(supabaseUrl, supabasePublishableKey);
}

let _supabaseAdmin: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient {
  if (!_supabaseAdmin) {
    if (!supabaseUrl || !supabaseServiceRoleKey) {
      console.warn(
        "[AI Studio] SUPABASE_SERVICE_ROLE_KEY is not set — using mock admin client",
      );
      _supabaseAdmin = createMockSupabaseClient();
    } else {
      _supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey, {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      });
    }
  }
  return _supabaseAdmin;
}

export default supabase;
