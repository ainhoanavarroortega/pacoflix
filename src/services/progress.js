export function parseSeen(raw) {
  try {const data=JSON.parse(raw || '[]'); return Array.isArray(data) ? data.filter(v=>typeof v==='string'||typeof v==='number') : []} catch {return []}
}
export function filterSeenEpisodes(episodes, seen) {
  const ids = new Set(seen.map(String)); return episodes.filter(ep=>ids.has(String(ep.id))).map(ep=>ep.id)
}
export function getInitialEpisodeId(episodes, savedId) {
  return episodes.find(ep=>String(ep.id)===String(savedId))?.id ?? episodes[0]?.id ?? null
}
export function readProgress(seasonId, episodes, storage=localStorage) {
  try {return {selected:getInitialEpisodeId(episodes, storage.getItem(`ultimo_cap_visto_${seasonId}`)), seen:filterSeenEpisodes(episodes, parseSeen(storage.getItem(`caps_vistos_historial_${seasonId}`)))}}
  catch {return {selected:getInitialEpisodeId(episodes,null),seen:[]}}
}
export function saveProgress(seasonId, selected, seen, storage=localStorage) {
  try {storage.setItem(`ultimo_cap_visto_${seasonId}`,String(selected));storage.setItem(`caps_vistos_historial_${seasonId}`,JSON.stringify(seen))} catch { /* Viewing remains possible if browser storage is unavailable. */ }
}
