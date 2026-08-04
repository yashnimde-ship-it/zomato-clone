// ==========================================
// SUPABASE CLIENT CONFIGURATION
// ==========================================

const SUPABASE_URL = "https://wppidftaocqsqynogqkm.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_CIRbOg0w3AmoJgV7ziGQ6A_f764NirS";

// 6. Temporary console logs before createClient()
console.log("SUPABASE_URL:", SUPABASE_URL);
console.log("SUPABASE_KEY:", SUPABASE_ANON_KEY);
console.log("window.supabase:", window.supabase);

// 7. Verify that window.supabase exists before calling createClient()
if (!window.supabase) {
    console.error("Supabase CDN was not loaded properly or window.supabase is undefined.");
} else {
    console.log("Supabase library successfully loaded and available in global scope.");
}

// Initialize Supabase Client
// Note: We use 'supabaseClient' to avoid naming collisions with the CDN global 'supabase' variable.
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// 11. Ensure supabaseClient is globally accessible
window.supabaseClient = supabaseClient;
