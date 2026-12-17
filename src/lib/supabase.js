import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// The anon/publishable key is safe for browser use when RLS is enabled.
// Never place the Supabase service_role key in this file or any VITE_ variable.
export const supabase = url && anonKey
  ? createClient(url, anonKey)
  : null;

  console.log("Supabase Diagnostic:", {
  urlConfigured: Boolean(url),
  keyConfigured: Boolean(anonKey),
  clientInitialized: Boolean(supabase),
});