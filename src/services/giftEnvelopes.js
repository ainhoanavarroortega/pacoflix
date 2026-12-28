import { supabase } from '../lib/supabaseClient.js'

export const giftEnvelopes = {
  recipients: () => supabase.rpc('gift_envelope_recipients'),
  send: (recipientId, message) => supabase.rpc('send_gift_envelope', {
    recipient_id: recipientId,
    personal_message: message,
  }),
  inbox: () => supabase.rpc('gift_envelope_inbox'),
  open: envelopeId => supabase.rpc('open_gift_envelope_with_card', { envelope_id: envelopeId }),
}
