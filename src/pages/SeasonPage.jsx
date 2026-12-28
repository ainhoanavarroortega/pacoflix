import { useEffect, useState } from 'react'
import { catalog } from '../services/catalog.js'
import { SEASON_PAGE_DEFAULT_IMAGE } from '../data/seasons.js'
import { readProgress, saveProgress } from '../services/progress.js'
import { SeasonHeader } from '../components/SeasonHeader.jsx'
import { VideoPanel } from '../components/VideoPanel.jsx'
import { EpisodeList } from '../components/EpisodeList.jsx'
import { HackerModal } from '../components/HackerModal.jsx'

export function getSeasonNumber(e, t) { if (t?.number)
    return t.number; let n = e?.match(/\d+/); return n ? Number(n[0]) : 1; }
export function resolveSeasonPageImage(e) { return e ? e.startsWith(`http://`) || e.startsWith(`https://`) || e.startsWith(`/`) ? e : `/pacoflix/${e}` : SEASON_PAGE_DEFAULT_IMAGE; }
export function mapSeason(e) { return { id: e.id, number: e.number, title: e.title, description: e.description || ``, image: resolveSeasonPageImage(e.image_url), badge: e.badge || ``, badgeClass: e.status === `pendiente` ? `bg-warning text-dark fw-bold` : `bg-secondary`, status: e.status || `pendiente` }; }
export function mapEpisode(e) { let t = e.synopsis || ``, n = e.video_url || ``, r = e.quality || `360p`; return { id: e.id, numero: e.episode_number, episodeNumber: e.episode_number, episode_number: e.episode_number, titulo: e.title, title: e.title, descripcion: t, sinopsis: t, synopsis: t, video: n, url: n, videoUrl: n, video_url: n, driveUrl: n, embedUrl: n, iframeUrl: n, calidad: r, quality: r }; }
export function SeasonPage({ seasonId: e }) {
  const [t,n]=useState(null), [r,i]=useState([]), [a,o]=useState(null), [s,c]=useState([]), [l,u]=useState(true), [d,f]=useState('');
  useEffect(() => {
    let cancelled=false;
    async function load() {
      u(true); f(''); n(null); i([]); o(null); c([]);
      try {
        const [seasonResult, episodeResult]=await Promise.all([catalog.getSeason(e),catalog.listEpisodes(e)]);
        if (cancelled) return;
        if (seasonResult.error || episodeResult.error) throw new Error('No se ha podido consultar el catálogo privado.');
        const episodes=seasonResult.data ? (episodeResult.data || []).map(mapEpisode) : [];
        n(seasonResult.data ? mapSeason(seasonResult.data) : null); i(episodes);
        const progress=readProgress(e,episodes); o(progress.selected); c(progress.seen);
      } catch (error) {if(!cancelled) f(error.message || 'Error al cargar el catálogo.');}
      finally {if(!cancelled) u(false);}
    }
    load(); return () => {cancelled=true;};
  },[e]);
  const h=r.find(ep=>String(ep.id)===String(a)) || r[0], g=s.length, v=r.length, y=v?Math.round(g/v*100):0, b=getSeasonNumber(e,t), x=t?.status || 'pendiente';
  function S(id, mark=true) {const seen=mark && !s.some(item=>String(item)===String(id)) ? [...s,id] : s; o(id); c(seen); saveProgress(e,id,seen);}
return l ? <><SeasonHeader seasonNumber={b}/><main className={`pf-season-page`}><section className={`container py-5 text-center`}><h2 className={`text-warning fw-bold`}>{`Cargando temporada...`}</h2><p className={`text-secondary`}>{`Estamos consultando el contenido del Pacoverso.`}</p></section></main></> : r.length === 0 ? <><SeasonHeader seasonNumber={b}/><main className={`pf-season-page`}><section className={`container py-5 text-center`}><h2 className={`text-warning fw-bold`}>{d ? `No se ha podido cargar la temporada` : `Temporada sin capítulos`}</h2><p className={`text-secondary`}>{d || `Vuelve al inicio y elige una temporada disponible.`}</p><a href={`#/`} className={`btn btn-danger fw-bold`}>{`← Volver al inicio`}</a></section></main></> : <><SeasonHeader seasonNumber={b}/><main className={`pf-season-page`} style={{ "--season-bg": `url(${t?.image || SEASON_PAGE_DEFAULT_IMAGE})` }}><section className={`pf-season-hero`}><div className={`container-fluid px-4 px-md-5`}><div className={`row align-items-end g-4`}><div className={`col-xl-7`}><p className={`pf-label mb-2`}>{`PACOFLIX ORIGINAL`}</p><h1 className={`pf-season-title`}>{t?.title || `Temporada ${b}`}</h1><p className={`pf-season-description`}>{t?.description}</p>{d && <p className={`text-warning fw-bold`}>{d}</p>}<div className={`pf-season-stats`}><span>{v}{` capítulos`}</span><span>{g}{` vistos`}</span><span>{y}{`% completado`}</span><span className={x === `pendiente` ? `is-warning` : ``}>{x === `pendiente` ? `En cola de renderizado` : `Disponible`}</span></div></div><div className={`col-xl-5`}><div className={`pf-progress-card`}><div className={`d-flex justify-content-between align-items-center mb-2`}><span>{`Progreso de Paco`}</span><strong>{y}{`%`}</strong></div><div className={`pf-progress-track`}><div className={`pf-progress-fill`} style={{ width: `${y}%` }}/></div><p className={`mb-0 mt-3`}>{`Último seleccionado:`}{` `}<strong>{h?.titulo || `Ninguno`}</strong></p></div></div></div></div></section><section className={`container-fluid px-4 px-md-5 pb-5`}><div className={`row g-4`}><div className={`col-xl-8`}><VideoPanel episode={h} episodes={r} seasonId={e} seasonStatus={x} onSelectEpisode={S}/></div><aside className={`col-xl-4`}><div className={`pf-episodes-panel`}><div className={`d-flex align-items-center justify-content-between gap-3 mb-3`}><div><p className={`pf-label mb-1`}>{`LISTA`}</p><h2>{`Capítulos`}</h2></div><span className={`pf-small-pill`}>{v}</span></div><EpisodeList episodes={r} currentEpisodeId={h?.id} seenEpisodeIds={s} seasonStatus={x} onSelectEpisode={S}/></div></aside></div></section></main><HackerModal /></>; }
