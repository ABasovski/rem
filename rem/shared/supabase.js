import { createClient } from '@supabase/supabase-js';

// Publishable key only. Database policies enforce all administrative permissions.
export const supabase = createClient('https://exfrtmvdewxpznhnxxld.supabase.co', "sb_publishable_P4A1cFK8VLARDM6nrTlauA_-ldHpYxH", {
  auth: { storageKey: 'rem-website-auth', persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
});

export async function loadApartments() {
  const { data, error } = await supabase.from('website_apartments').select('*').eq('published', true).order('created_at');
  if (error) throw error;
  return data;
}
