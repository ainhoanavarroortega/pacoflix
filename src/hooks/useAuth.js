import { useEffect, useState } from 'react'
import { auth } from '../services/auth.js'

export function useAuth() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [access, setAccess] = useState({ id: null, profile: null, loading: false, error: '' })
  const userId = session?.user?.id ?? null
  useEffect(() => {
    let live = true
    const { data: { subscription } } = auth.subscribe((_event, nextSession) => {
      if (live) { setSession(nextSession); setLoading(false) }
    })
    // Supabase emits INITIAL_SESSION, then subsequent auth changes.
    return () => { live = false; subscription.unsubscribe() }
  }, [])
  useEffect(() => {
    let live = true
    if (!userId) { setAccess({id: null, profile: null, loading: false, error: ''}); return }
    setAccess({id:userId, profile:null, loading:true, error:''})
    async function load() {
      try {
        const { data, error } = await auth.getProfile(userId)
        if (error) throw error
        if (live) setAccess({id:userId, profile:data, loading:false, error: data && ['admin','user'].includes(data.role) ? '' : 'Tu cuenta no tiene acceso autorizado al Pacoverso.'})
      } catch { if (live) setAccess({id:userId, profile:null, loading:false, error:'No se ha podido comprobar tu perfil. Vuelve a intentarlo.'}) }
    }
    load()
    return () => { live = false }
  }, [userId])
  return { session, loading: loading || (!!userId && (access.id !== userId || access.loading)), profile: access.id === userId ? access.profile : null, error: access.id === userId ? access.error : '' }
}
