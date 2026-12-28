import { createClient } from '@supabase/supabase-js'
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY
if (!url || !key) throw new Error('Configura VITE_SUPABASE_URL y la clave publicable en .env.local.')
if (key.startsWith('sb_secret_')) throw new Error('No utilices una clave secreta en el frontend.')
export const supabase = createClient(url, key)
