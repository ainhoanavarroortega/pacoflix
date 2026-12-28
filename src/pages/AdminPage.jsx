import { GiftEnvelopeInbox } from '../components/GiftEnvelopeInbox.jsx'
import { GiftEnvelopeForm } from '../components/GiftEnvelopeForm.jsx'
import { giftEnvelopesEnabled } from '../services/giftEnvelopes.js'
import { useEffect, useState } from 'react'
import { catalog } from '../services/catalog.js'

export var ADMIN_DEFAULT_IMAGE = `img/portada-hawaii.png`, EMPTY_SEASON_FORM = { number: ``, title: ``, description: ``, image_url: ADMIN_DEFAULT_IMAGE, status: `pendiente`, badge: `360p` }, EMPTY_EPISODE_FORM = { season_id: ``, episode_number: ``, title: ``, synopsis: ``, video_url: ``, quality: `360p` };
export function AdminPage() {
    const [giftRevision, setGiftRevision] = useState(0)
    let [e, t] = useState(`seasons`), [n, r] = useState([]), [i, a] = useState([]), [o, s] = useState(!0), [c, l] = useState(``), [u, d] = useState(EMPTY_SEASON_FORM), [f, p] = useState(EMPTY_EPISODE_FORM), [m, h] = useState(null), [g, v] = useState(null), [y, b] = useState(``), [x, S] = useState(`360p`), [C, w] = useState(``);
    async function T() { let { data: e, error: t } = await catalog.listSeasons(); if (t) {
        console.error(`Error cargando temporadas:`, t), l(`❌ Error cargando temporadas.`);
        return;
    } let n = e || []; r(n), p(e => ({ ...e, season_id: e.season_id || n[0]?.id || `` })), b(e => e || n[0]?.id || ``); }
    async function E() { let { data: e, error: t } = await catalog.listAllEpisodes(); if (t) {
        console.error(`Error cargando capítulos:`, t), l(`❌ Error cargando capítulos.`);
        return;
    } a(e || []); }
    async function ee() { s(!0), await Promise.all([T(), E()]), s(!1); }
    useEffect(() => { ee(); }, []);
    function D(e) { let t = n.find(t => t.id === e); return t ? `T${t.number} · ${t.title}` : e; }
    function te() { d(EMPTY_SEASON_FORM), h(null); }
    function ne() { p(e => ({ ...EMPTY_EPISODE_FORM, season_id: e.season_id || n[0]?.id || `` })), v(null); }
    function O(e) { t(`seasons`), h(e.id), d({ number: String(e.number || ``), title: e.title || ``, description: e.description || ``, image_url: e.image_url || ADMIN_DEFAULT_IMAGE, status: e.status || `pendiente`, badge: e.badge || `` }), window.scrollTo(0, 0); }
    function re(e) { t(`episodes`), v(e.id), p({ season_id: e.season_id || n[0]?.id || ``, episode_number: String(e.episode_number || ``), title: e.title || ``, synopsis: e.synopsis || ``, video_url: e.video_url || ``, quality: e.quality || `360p` }), window.scrollTo(0, 0); }
    async function ie(e) { e.preventDefault(), l(``); let t = Number(u.number), n = u.title.trim(); if (!Number.isInteger(t) || t < 1) {
        l(`❌ El número de temporada no es válido.`);
        return;
    } if (!n) {
        l(`❌ La temporada necesita título.`);
        return;
    } let r = m || `temporada${t}`, { error: i } = await catalog.saveSeason({ id: r, number: t, title: n, description: u.description.trim(), image_url: u.image_url.trim() || ADMIN_DEFAULT_IMAGE, status: u.status, badge: u.badge.trim() }, Boolean(m)); if (i) {
        console.error(`Error guardando temporada:`, i), l(`❌ No se ha podido guardar la temporada.`);
        return;
    } l(m ? `✅ Temporada ${t} modificada correctamente.` : `✅ Temporada ${t} creada correctamente.`), te(), await ee(); }
    async function ae(e) { if (!window.confirm(`¿Seguro que quieres eliminar "${e.title}"? También se borrarán sus capítulos.`))
        return; let { error: t } = await catalog.deleteSeason(e.id); if (t) {
        console.error(`Error eliminando temporada:`, t), l(`❌ No se ha podido eliminar la temporada.`);
        return;
    } m === e.id && te(), l(`✅ "${e.title}" eliminada correctamente.`), await ee(); }
    async function k(e) { e.preventDefault(), l(``); let t = Number(f.episode_number), n = f.title.trim(); if (!f.season_id) {
        l(`❌ Selecciona una temporada.`);
        return;
    } if (!Number.isInteger(t) || t < 1) {
        l(`❌ El número de capítulo no es válido.`);
        return;
    } if (!n) {
        l(`❌ El capítulo necesita título.`);
        return;
    } let r = { season_id: f.season_id, episode_number: t, title: n, synopsis: f.synopsis.trim(), video_url: f.video_url.trim(), quality: f.quality }, { error: i } = await catalog.saveEpisode(r, g); if (i) {
        console.error(`Error guardando capítulo:`, i), l(`❌ No se ha podido guardar el capítulo.`);
        return;
    } l(g ? `✅ Capítulo ${t} modificado correctamente.` : `✅ Capítulo ${t} creado correctamente.`), ne(), await E(); }
    async function A(e) { if (!window.confirm(`¿Seguro que quieres eliminar "${e.title}"?`))
        return; let { error: t } = await catalog.deleteEpisode(e.id); if (t) {
        console.error(`Error eliminando capítulo:`, t), l(`❌ No se ha podido eliminar el capítulo.`);
        return;
    } g === e.id && ne(), l(`✅ "${e.title}" eliminado correctamente.`), await E(); }
    function j(e) { let t = e.trim(), n = t.match(/e\s*(\d+)/i), r = t.match(/\d+/); return Number(n?.[1] || r?.[0]); }
    async function oe(e) {
        if (e.preventDefault(), l(``), !y) {
            l(`❌ Selecciona una temporada para importar capítulos.`);
            return;
        }
        let t = C.split(`
`).map(e => e.trim()).filter(Boolean);
        if (!t.length) {
            l(`❌ Pega al menos un capítulo en el modo script.`);
            return;
        }
        let n = [];
        for (let [e, r] of t.entries()) {
            let t = r.split(`|`).map(e => e.trim());
            if (t.length < 2) {
                l(`❌ Línea ${e + 1}: usa el formato número | título | sinopsis | url`);
                return;
            }
            let i = j(t[0]), a = t[1];
            if (!Number.isInteger(i) || i < 1 || !a) {
                l(`❌ Línea ${e + 1}: número o título no válido.`);
                return;
            }
            n.push({ season_id: y, episode_number: i, title: a, synopsis: t[2] || ``, video_url: t[3] || ``, quality: x });
        }
        let { error: r } = await catalog.importEpisodes(n);
        if (r) {
            console.error(`Error importando capítulos:`, r), l(`❌ No se han podido importar los capítulos.`);
            return;
        }
        l(`✅ ${n.length} capítulo(s) importado(s) correctamente.`), w(``), await E();
    }
    let se = f.season_id ? i.filter(e => e.season_id === f.season_id) : i, ce = f.season_id ? D(f.season_id) : `todas las temporadas`;
    return <main className={`pf-admin-page`}>{giftEnvelopesEnabled && <><GiftEnvelopeForm onSent={() => setGiftRevision(value => value + 1)}/><GiftEnvelopeInbox revision={giftRevision}/></>}<div className={`container-fluid px-4 px-md-5 py-5`}><div className={`pf-admin-header`}><div><p className={`pf-label mb-2`}>{`PANEL SECRETO`}</p><h1 className={`pf-section-title`}>{`Admin Pacoflix`}</h1><p className={`text-secondary mb-0`}>{`Gestiona temporadas, capítulos y futuras funciones del Pacoverso.`}</p></div><a href={`#/`} className={`btn pf-main-btn`}>{`Volver al inicio`}</a></div>{c && <div className={`pf-admin-message`}>{c}</div>}<div className={`pf-admin-layout`}><aside className={`pf-admin-sidebar`}><button type={`button`} className={e === `seasons` ? `active` : ``} onClick={() => t(`seasons`)}><span>{`🎬`}</span>{`Temporadas`}</button><button type={`button`} className={e === `episodes` ? `active` : ``} onClick={() => t(`episodes`)}><span>{`▶️`}</span>{`Capítulos`}</button><button type={`button`} className={e === `script` ? `active` : ``} onClick={() => t(`script`)}><span>{`🧾`}</span>{`Modo script`}</button><button type={`button`} className={e === `achievements` ? `active` : ``} onClick={() => t(`achievements`)}><span>{`🏆`}</span>{`Logros`}</button><button type={`button`} className={e === `cards` ? `active` : ``} onClick={() => t(`cards`)}><span>{`💎`}</span>{`Cromos`}</button></aside><section className={`pf-admin-content`}>{e === `seasons` && <><section className={`pf-admin-card`}><div className={`pf-admin-card-title`}><div><h2>{m ? `Modificar temporada` : `Añadir temporada`}</h2><p className={`text-secondary mb-0`}>{m ? `Edita la temporada seleccionada.` : `Crea una nueva temporada.`}</p></div>{m && <button type={`button`} className={`pf-admin-small-btn`} onClick={te}>{`Cancelar edición`}</button>}</div><form onSubmit={ie} className={`pf-admin-form`}><div className={`pf-admin-grid-2`}><label><span>{`Número`}</span><input type={`number`} min={`1`} placeholder={`3`} value={u.number} onChange={e => d({ ...u, number: e.target.value })} required={!0}/></label><label><span>{`Badge`}</span><input type={`text`} placeholder={`360p`} value={u.badge} onChange={e => d({ ...u, badge: e.target.value })}/></label></div><label><span>{`Título`}</span><input type={`text`} placeholder={`Temporada 3`} value={u.title} onChange={e => d({ ...u, title: e.target.value })} required={!0}/></label><label><span>{`Descripción`}</span><textarea rows={`4`} placeholder={`Descripción de la temporada...`} value={u.description} onChange={e => d({ ...u, description: e.target.value })}/></label><div className={`pf-admin-grid-2`}><label><span>{`Imagen`}</span><input type={`text`} value={u.image_url} onChange={e => d({ ...u, image_url: e.target.value })}/></label><label><span>{`Estado`}</span><select value={u.status} onChange={e => d({ ...u, status: e.target.value })}><option value={`pendiente`}>{`Pendiente`}</option><option value={`completada`}>{`Completada`}</option></select></label></div><button type={`submit`}>{m ? `Guardar cambios` : `Guardar temporada`}</button></form></section><section className={`pf-admin-card`}><h2>{`Temporadas existentes`}</h2>{o ? <p className={`text-secondary mb-0`}>{`Cargando temporadas...`}</p> : <div className={`pf-admin-table-wrap`}><table className={`pf-admin-table`}><thead><tr><th>{`ID`}</th><th>{`Número`}</th><th>{`Título`}</th><th>{`Estado`}</th><th>{`Badge`}</th><th>{`Acciones`}</th></tr></thead><tbody>{n.map(e => <tr key={e.id}><td>{e.id}</td><td>{e.number}</td><td>{e.title}</td><td>{e.status}</td><td>{e.badge}</td><td><div className={`pf-admin-actions`}><button type={`button`} onClick={() => O(e)}>{`Editar`}</button><button type={`button`} className={`danger`} onClick={() => ae(e)}>{`Borrar`}</button></div></td></tr>)}</tbody></table></div>}</section></>}{e === `episodes` && <><section className={`pf-admin-card`}><div className={`pf-admin-card-title`}><div><h2>{g ? `Modificar capítulo` : `Añadir capítulo`}</h2><p className={`text-secondary mb-0`}>{g ? `Edita el capítulo seleccionado.` : `Añade capítulos uno a uno.`}</p></div>{g && <button type={`button`} className={`pf-admin-small-btn`} onClick={ne}>{`Cancelar edición`}</button>}</div><form onSubmit={k} className={`pf-admin-form`}><div className={`pf-admin-grid-2`}><label><span>{`Temporada`}</span><select value={f.season_id} onChange={e => p({ ...f, season_id: e.target.value })}>{n.map(e => <option value={e.id} key={e.id}>{`T`}{e.number}{` · `}{e.title}</option>)}</select></label><label><span>{`Número capítulo`}</span><input type={`number`} min={`1`} placeholder={`1`} value={f.episode_number} onChange={e => p({ ...f, episode_number: e.target.value })} required={!0}/></label></div><label><span>{`Título`}</span><input type={`text`} placeholder={`T3 E1: Nombre del capítulo`} value={f.title} onChange={e => p({ ...f, title: e.target.value })} required={!0}/></label><label><span>{`Sinopsis`}</span><textarea rows={`5`} placeholder={`Sinopsis del capítulo...`} value={f.synopsis} onChange={e => p({ ...f, synopsis: e.target.value })}/></label><label><span>{`URL de vídeo / Drive preview`}</span><input type={`text`} placeholder={`https://drive.google.com/file/d/.../preview`} value={f.video_url} onChange={e => p({ ...f, video_url: e.target.value })}/></label><label><span>{`Calidad`}</span><select value={f.quality} onChange={e => p({ ...f, quality: e.target.value })}><option value={`360p`}>{`360p`}</option><option value={`720p`}>{`720p`}</option><option value={`1080p`}>{`1080p`}</option></select></label><button type={`submit`}>{g ? `Guardar cambios` : `Guardar capítulo`}</button></form></section><section className={`pf-admin-card`}><h2>{`Capítulos existentes`}</h2><p className={`text-secondary`}>{`Mostrando capítulos de: `}<strong>{ce}</strong></p>{se.length === 0 ? <p className={`text-secondary mb-0`}>{`Todavía no hay capítulos guardados para esta temporada.`}</p> : <div className={`pf-admin-table-wrap`}><table className={`pf-admin-table`}><thead><tr><th>{`Temporada`}</th><th>{`Número`}</th><th>{`Título`}</th><th>{`Calidad`}</th><th>{`Acciones`}</th></tr></thead><tbody>{se.map(e => <tr key={e.id}><td>{D(e.season_id)}</td><td>{e.episode_number}</td><td>{e.title}</td><td>{e.quality}</td><td><div className={`pf-admin-actions`}><button type={`button`} onClick={() => re(e)}>{`Editar`}</button><button type={`button`} className={`danger`} onClick={() => A(e)}>{`Borrar`}</button></div></td></tr>)}</tbody></table></div>}</section></>}{e === `script` && <section className={`pf-admin-card`}><h2>{`Modo script`}</h2><p className={`text-secondary`}>{`Pega varios capítulos de golpe. Cada línea será un capítulo.`}</p><div className={`pf-admin-script-example`}><strong>{`Formato:`}</strong><code>{`Número | Título | Sinopsis | URL vídeo`}</code><code>{`1 | T3 E1: Nombre | Sinopsis del capítulo | https://drive.google.com/...`}</code><code>{`2 | T3 E2: Nombre | Otra sinopsis | https://drive.google.com/...`}</code></div><form onSubmit={oe} className={`pf-admin-form mt-4`}><div className={`pf-admin-grid-2`}><label><span>{`Temporada destino`}</span><select value={y} onChange={e => b(e.target.value)}>{n.map(e => <option value={e.id} key={e.id}>{`T`}{e.number}{` · `}{e.title}</option>)}</select></label><label><span>{`Calidad`}</span><select value={x} onChange={e => S(e.target.value)}><option value={`360p`}>{`360p`}</option><option value={`720p`}>{`720p`}</option><option value={`1080p`}>{`1080p`}</option></select></label></div><label><span>{`Script de capítulos`}</span><textarea rows={`12`} placeholder={`1 | T3 E1: Nombre del capítulo | Sinopsis | https://drive.google.com/file/d/.../preview
2 | T3 E2: Otro capítulo | Sinopsis | https://drive.google.com/file/d/.../preview`} value={C} onChange={e => w(e.target.value)}/></label><button type={`submit`}>{`Importar capítulos`}</button></form></section>}{e === `achievements` && <section className={`pf-admin-card`}><h2>{`Logros`}</h2><p className={`text-secondary mb-0`}>{`Próximamente: crear logros, activar recompensas y registrar momentos míticos.`}</p></section>}{e === `cards` && <section className={`pf-admin-card`}><h2>{`Cromos`}</h2><p className={`text-secondary mb-0`}>{`Próximamente: añadir cromos, rarezas, sobres y colección del Pacoverso.`}</p></section>}</section></div></div></main>;
}
