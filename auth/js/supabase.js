// ==========================================
// SUPABASE CLIENT CONFIGURATION
// ==========================================

const SUPABASE_URL = "https://wppidftaocqsqynogqkm.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_CIRbOg0w3AmoJgV7ziGQ6A_f764NirS";

if (!window.supabase) {
    console.error("Supabase CDN was not loaded properly or window.supabase is undefined.");
}

// Initialize Supabase Client
// Note: We use 'supabaseClient' to avoid naming collisions with the CDN global 'supabase' variable.
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// 11. Ensure supabaseClient is globally accessible
window.supabaseClient = supabaseClient;
