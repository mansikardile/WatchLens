import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://nrwarmkdrnubiqneemqw.supabase.co';
const supabaseKey = 'sb_publishable_oTRc1WWXaqgYebjhjPSSLw_j3C8lJSF';

export const supabase = createClient(supabaseUrl, supabaseKey);
