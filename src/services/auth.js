import { supabase } from '../lib/supabaseClient.js'
export const auth = {
  getSession: () => supabase.auth.getSession(),
  subscribe: callback => supabase.auth.onAuthStateChange(callback),
  signIn: (email,password) => supabase.auth.signInWithPassword({email: email.trim(), password}),
  signOut: () => supabase.auth.signOut(),
  getProfile: id => supabase.from('profiles').select('id, username, role').eq('id', id).maybeSingle(),
}
