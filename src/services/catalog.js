import { supabase } from '../lib/supabaseClient.js'

export const catalog = {
  listSeasons: () => supabase.from('seasons').select('*').order('number'),
  getSeason: id => supabase.from('seasons').select('*').eq('id', id).maybeSingle(),
  listEpisodes: seasonId => supabase.from('episodes').select('*').eq('season_id', seasonId).order('episode_number'),
  listAllEpisodes: () => supabase.from('episodes').select('*').order('season_id').order('episode_number'),
  saveSeason: (row, editing) => editing ? supabase.from('seasons').update(row).eq('id', row.id).select('id').single() : supabase.from('seasons').insert(row),
  deleteSeason: id => supabase.from('seasons').delete().eq('id', id).select('id').single(),
  saveEpisode: (row, id) => id ? supabase.from('episodes').update(row).eq('id', id).select('id').single() : supabase.from('episodes').insert(row),
  deleteEpisode: id => supabase.from('episodes').delete().eq('id', id).select('id').single(),
  importEpisodes: rows => supabase.from('episodes').upsert(rows, { onConflict: 'season_id,episode_number' }),
}
