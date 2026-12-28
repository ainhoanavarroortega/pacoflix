export const DEFAULT_SEASON_IMAGE = '/pacoflix/img/portada-hawaii.png'
export const SEASON_PAGE_DEFAULT_IMAGE = DEFAULT_SEASON_IMAGE
export function resolveSeasonImage(value) {
  if (!value) return DEFAULT_SEASON_IMAGE
  if (/^https?:\/\//i.test(value) || value.startsWith('/')) return value
  return `/pacoflix/${value}`
}
export function mapSeasonForModal(row) {
  return {id:row.id, number:row.number, title:row.title, description:row.description || '', image:resolveSeasonImage(row.image_url), badge:row.badge || '', status:row.status || 'pendiente'}
}
