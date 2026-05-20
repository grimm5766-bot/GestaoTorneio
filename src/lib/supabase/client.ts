import { createBrowserClient } from "@supabase/ssr";

import type { Database } from "@/types/database";

const fallbackUrl = "https://example.supabase.co";
const fallbackKey = "public-anon-key-placeholder";

export function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || fallbackUrl;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || fallbackKey;

  return createBrowserClient<Database>(supabaseUrl, supabaseAnonKey);
}
