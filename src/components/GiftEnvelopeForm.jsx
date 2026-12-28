import { useEffect, useState } from 'react'
import { giftEnvelopes } from '../services/giftEnvelopes.js'

export function GiftEnvelopeForm({ onSent }) {
  const [recipients, setRecipients] = useState([])
  const [recipient, setRecipient] = useState('')
  const [search, setSearch] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [recipientError, setRecipientError] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    giftEnvelopes.recipients().abortSignal(controller.signal).then(({ data, error }) => {
      if (controller.signal.aborted) return
      if (error) setRecipientError('No se pudieron cargar los destinatarios. Recarga el panel para reintentar.')
      else setRecipients(data)
      setLoading(false)
    })
    return () => controller.abort()
  }, [])

  const query = search.trim().toLocaleLowerCase('es')
  const visibleRecipients = recipients.filter(profile =>
    (profile.username || profile.id).toLocaleLowerCase('es').includes(query)
  )

  async function send(event) {
    event.preventDefault()
    if (sending || !recipient || !message.trim()) return
    setSending(true)
    setError('')
    setNotice('')
    const { error } = await giftEnvelopes.send(recipient, message.trim())
    setSending(false)
    if (error) {
      setError('No se pudo confirmar el envío.')
      return
    }
    setMessage('')
    setNotice('Sobre enviado.')
    onSent()
  }

  return <section className="container py-4" aria-labelledby="gift-send-title">
    <h2 id="gift-send-title">Enviar sobre</h2>
    <form className="d-grid gap-2" onSubmit={send}>
      <label htmlFor="gift-search">Buscar destinatario</label>
      <input className="form-control" id="gift-search" type="search" value={search} disabled={loading || sending || !!recipientError} onChange={event => {
        setSearch(event.target.value)
        setRecipient('')
      }} />
      <label htmlFor="gift-recipient">Destinatario</label>
      <select className="form-select" id="gift-recipient" value={recipient} onChange={event => setRecipient(event.target.value)} disabled={loading || sending || !visibleRecipients.length} required>
        <option value="">{loading ? 'Cargando…' : visibleRecipients.length ? 'Elige un perfil' : 'No hay resultados'}</option>
        {visibleRecipients.map(profile => <option key={profile.id} value={profile.id}>
          {profile.username || profile.id}{profile.is_self ? ' (tú)' : ''}
        </option>)}
      </select>
      <label htmlFor="gift-message">Mensaje personal</label>
      <textarea className="form-control" id="gift-message" rows={4} maxLength={500} value={message} onChange={event => setMessage(event.target.value)} disabled={sending} required />
      <button className="btn btn-danger" disabled={sending || !recipient || !message.trim()}>
        {sending ? 'Enviando…' : 'Enviar sobre'}
      </button>
    </form>
    {recipientError && <p className="mt-2" role="alert">{recipientError}</p>}
    {error && <p className="mt-2" role="alert">{error}</p>}
    {notice && <p className="mt-2" role="status">{notice}</p>}
  </section>
}
