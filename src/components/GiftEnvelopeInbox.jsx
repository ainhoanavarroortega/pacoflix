import { useCallback, useEffect, useState } from 'react'
import { giftEnvelopes } from '../services/giftEnvelopes.js'

export function GiftEnvelopeInbox({ revision }) {
  const [envelopes, setEnvelopes] = useState([])
  const [messages, setMessages] = useState({})
  const [loading, setLoading] = useState(true)
  const [openingId, setOpeningId] = useState(null)
  const [error, setError] = useState('')

  const refresh = useCallback(async (signal) => {
    setLoading(true)
    setError('')
    const { data, error } = await giftEnvelopes.inbox().abortSignal(signal)
    if (signal.aborted) return
    if (error) setError('No se pudieron cargar los sobres.')
    else setEnvelopes(data)
    setLoading(false)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    refresh(controller.signal)
    return () => controller.abort()
  }, [refresh, revision])

  async function open(id) {
    if (openingId) return
    setOpeningId(id)
    setError('')
    const { data, error } = await giftEnvelopes.open(id).single()
    setOpeningId(null)
    if (error) {
      setError('No se pudo recuperar el mensaje. Puedes reintentarlo.')
      return
    }
    setMessages(current => ({ ...current, [id]: data.message }))
    setEnvelopes(current => current.map(envelope => envelope.id === id
      ? { ...envelope, opened_at: data.opened_at }
      : envelope))
  }

  return <section className="container py-4" aria-labelledby="gift-inbox-title">
    <div className="d-flex flex-wrap gap-2 align-items-center justify-content-between mb-3">
      <h2 id="gift-inbox-title" className="mb-0">Mis sobres</h2>
      <button className="btn btn-outline-light" disabled={loading || !!openingId} onClick={() => refresh(new AbortController().signal)}>Actualizar</button>
    </div>
    {loading && <p role="status">Cargando sobres…</p>}
    {error && <p role="alert">{error}</p>}
    {!loading && !error && !envelopes.length && <p>Todavía no tienes sobres.</p>}
    <ul className="list-unstyled d-grid gap-3">
      {envelopes.map(envelope => <li key={envelope.id} className="border rounded p-3">
        <p>Sobre recibido el {new Date(envelope.created_at).toLocaleDateString('es-ES')}</p>
        {messages[envelope.id] ? <p className="mb-0 text-break" style={{ whiteSpace: 'pre-wrap' }}>{messages[envelope.id]}</p>
          : <button className="btn btn-danger" disabled={loading || !!openingId} onClick={() => open(envelope.id)}>
            {openingId === envelope.id ? 'Cargando…' : envelope.opened_at ? 'Ver mensaje' : 'Abrir sobre'}
          </button>}
      </li>)}
    </ul>
  </section>
}
