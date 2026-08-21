import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabasePublicKey = process.env.SUPABASE_PUBLIC_KEY;

if (!supabaseUrl || !supabaseServiceRoleKey || !supabasePublicKey) {
  throw new Error("Supabase environment variables are missing");
}

// Used for normal authentication operations.
export const supabaseAuth = createClient(supabaseUrl, supabasePublicKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

// Used only for trusted backend operations.
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});
