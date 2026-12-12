const SUPABASE_URL = "https://ecfruxdhebdshmuuptdf.supabase.co/rest/v1/";

const SUPABASE_KEY = "sb_publishable_Lptg3yO1fuAaTFp2ul3pRA_ubuNoXow";

const supabase = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

console.log("TodayMovies Supabase Connected!");