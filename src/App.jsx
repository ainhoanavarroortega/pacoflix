import { useEffect, useState } from 'react'
import { useAuth } from './hooks/useAuth.js'
import { auth } from './services/auth.js'
import { LoginScreen } from './components/LoginScreen.jsx'
import { HomePage } from './pages/HomePage.jsx'
import { SeasonPage } from './pages/SeasonPage.jsx'
import { AdminPage } from './pages/AdminPage.jsx'
import { RewardStudioPage } from './pages/RewardStudioPage.jsx'
import { GiftEnvelopesPage } from './pages/GiftEnvelopesPage.jsx'

export function getRouteFromHash() {
  const hash = window.location.hash || '#/'
  if (hash.startsWith('#/temporada/')) return {page:'season', seasonId:hash.slice('#/temporada/'.length)}
  if (hash === '#/recompensas') return {page:'reward-studio', seasonId:null}
  if (hash === '#/sobres') return {page:'gifts', seasonId:null}
  if (hash === '#/sobres/enviar') return {page:'send-gift', seasonId:null}
  return {page:hash === '#/admin' ? 'admin' : 'home', seasonId:null}
}
function AccessMessage({children}) {
  return <main className="login-screen pf-login-screen"><section className="pf-login-card"><div className="pf-login-brand"><img src="/pacoflix/img/favicon.png" alt="PACOFLIX"/><span>PACOFLIX</span></div>{children}</section></main>
}
export function App() {
  const [route,setRoute] = useState(getRouteFromHash)
  const [logoutError,setLogoutError] = useState('')
  const {session, profile, loading, error} = useAuth()
  useEffect(() => {
    const onHashChange = () => {setRoute(getRouteFromHash()); if (window.location.hash !== '#catalogo') window.scrollTo(0,0)}
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])
  useEffect(() => {
    if (window.location.hash === '#catalogo') document.getElementById('catalogo')?.scrollIntoView()
  }, [route, profile])
  useEffect(() => {document.title = route.page === 'season' ? `PACOFLIX - ${route.seasonId}` : route.page === 'admin' ? 'PACOFLIX - Admin' : route.page === 'gifts' || route.page === 'send-gift' ? 'PACOFLIX - Sobres' : 'PACOFLIX - Inicio'},[route])
  async function logout() {
    try {const {error} = await auth.signOut(); if(error) throw error; setLogoutError(''); window.location.hash='#/'}
    catch {setLogoutError('No se pudo cerrar sesión. Inténtalo de nuevo.')}
  }
  if (loading) return <AccessMessage><p role="status">Comprobando acceso seguro…</p></AccessMessage>
  if (!session) return <LoginScreen/>
  if (error || !profile || !['admin','user'].includes(profile.role)) return <AccessMessage><p role="alert">{error || 'Acceso no autorizado.'}</p><button className="btn btn-danger me-2" onClick={logout}>Cerrar sesión</button><button className="btn btn-outline-light" onClick={()=>window.location.reload()}>Reintentar</button>{logoutError && <p role="alert">{logoutError}</p>}</AccessMessage>
  return <>
    {route.page === 'season' ? <SeasonPage key={`${profile.id}:${route.seasonId}`} seasonId={route.seasonId}/> : route.page === 'admin' && profile.role === 'admin' ? <AdminPage/> : profile.role === 'admin' && ['gifts', 'send-gift'].includes(route.page) ? <GiftEnvelopesPage key={profile.id} profile={profile} sending={route.page === 'send-gift'}/> : route.page === 'reward-studio' && profile.role === 'admin' ? <RewardStudioPage key={profile.id} profile={profile}/> : <HomePage profile={profile}/>}
    <div className="pf-auth-badge"><span>{profile.username || session.user.email}{profile.role === 'admin' && <strong>admin</strong>}</span><button type="button" onClick={logout}>Salir</button>{logoutError && <span role="alert">{logoutError}</span>}</div>
  </>
}
