from supabase import create_client, Client
import os

SUPABASE_URL = "https://nrwarmkdrnubiqneemqw.supabase.co"
SUPABASE_KEY = "sb_publishable_oTRc1WWXaqgYebjhjPSSLw_j3C8lJSF"

# In production, use service_role key for backend operations
# but we will use the provided key for now.
supabase_client: Client = create_client(SUPABASE_URL, SUPABASE_KEY)
