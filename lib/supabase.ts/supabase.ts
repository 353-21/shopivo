import { createBrowserClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    export function isSupabaseConfigured() {
      return Boolean(url && publishableKey);
      }

      export const supabase =
        url && publishableKey
            ? typeof window !== "undefined"
                  ? createBrowserClient(url, publishableKey)
                        : createClient(url, publishableKey)
                            : null; 