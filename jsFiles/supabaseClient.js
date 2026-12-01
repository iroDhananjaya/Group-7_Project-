import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js/+esm';

const supabaseUrl = 'https://xewfrarpunfulqldtbwt.supabase.co';
const supabasePublishableKey = 'sb_publishable_xZyC0fLSfLwK2VpRHPugVw_7w8nDKLY';

export const supabase = createClient(supabaseUrl, supabasePublishableKey);
