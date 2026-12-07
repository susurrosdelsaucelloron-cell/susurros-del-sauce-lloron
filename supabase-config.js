// URL raíz del proyecto. No añadas /rest/v1/; el cliente genera las rutas necesarias.
// La clave publicable se puede usar en el navegador cuando las políticas RLS están activas.
export const SUPABASE_URL = "https://ivpgxdfluhdbexxxkmcz.supabase.co";
export const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_skE54NCIele1NxYBV1Nhnw_WWpfrI65";

export const isSupabaseConfigured =
  SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_URL.includes("TU_SUPABASE") &&
  !SUPABASE_PUBLISHABLE_KEY.includes("TU_SUPABASE");
