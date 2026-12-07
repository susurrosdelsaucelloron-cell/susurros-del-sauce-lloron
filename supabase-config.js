// Copia los valores de Project Settings > API en tu proyecto de Supabase.
// La clave publicable se puede usar en el navegador cuando las políticas RLS están activas.
export const SUPABASE_URL = "TU_SUPABASE_URL";
export const SUPABASE_PUBLISHABLE_KEY = "TU_SUPABASE_PUBLISHABLE_KEY";

export const isSupabaseConfigured =
  SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_URL.includes("TU_SUPABASE") &&
  !SUPABASE_PUBLISHABLE_KEY.includes("TU_SUPABASE");
