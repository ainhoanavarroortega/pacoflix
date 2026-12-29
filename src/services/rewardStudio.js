import { supabase } from '../lib/supabaseClient.js'

const images = supabase.storage.from('pacoflix-reward-art')

export const rewardStudio = {
  catalog: () => supabase.rpc('reward_studio', { operation: 'catalog' }),
  createCollection: payload => supabase.rpc('reward_studio', { operation: 'create_collection', payload }),
  createCard: payload => supabase.rpc('reward_studio', { operation: 'create_card', payload }),
  upload: (path, file) => images.upload(path, file),
  download: path => images.download(path),
}
