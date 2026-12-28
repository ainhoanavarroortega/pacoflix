import { supabase } from '../lib/supabaseClient.js'

export const giftEnvelopesEnabled = import.meta.env.DEV
  && import.meta.env.VITE_ENABLE_GIFT_ENVELOPES === 'true'

export const giftEnvelopes = {
  send: message => supabase.rpc('send_gift_envelope', {
    personal_message: message,
  }),
  inbox: () => supabase.rpc('gift_envelope_inbox'),
  open: envelopeId => supabase.rpc('open_gift_envelope', { envelope_id: envelopeId }),
}
