import { useEffect, useState } from 'react'
import { giftEnvelopes } from '../services/giftEnvelopes.js'

export function GiftEnvelopeForm() {
  const [recipients, setRecipients] = useState([])
  const [recipient, setRecipient] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let active = true
    giftEnvelopes.recipients().then(({ data, error }) => {
      if (!active) return
      if (error) setError('No se pudieron cargar los destinatarios. Recarga el panel para reintentar.')
      else setRecipients(data)
      setLoading(false)
    })
    return () => { active = false }
  }, [])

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
  }

  return <section className="container py-4" aria-labelledby="gift-send-title">
    <h2 id="gift-send-title">Enviar un sobre</h2>
    <form className="d-grid gap-2" onSubmit={send}>
      <label htmlFor="gift-recipient">Destinatario</label>
      <select className="form-select" id="gift-recipient" value={recipient} onChange={event => setRecipient(event.target.value)} disabled={loading || sending} required>
        <option value="">{loading ? 'Cargando…' : 'Elige un perfil'}</option>
        {recipients.map(profile => <option key={profile.id} value={profile.id}>{profile.username || profile.id}</option>)}
      </select>
      <label htmlFor="gift-message">Mensaje personal</label>
      <textarea className="form-control" id="gift-message" rows={4} maxLength={500} value={message} onChange={event => setMessage(event.target.value)} disabled={sending} required />
      <button className="btn btn-danger" disabled={sending || !recipient || !message.trim()}>
        {sending ? 'Enviando…' : 'Enviar sobre'}
      </button>
    </form>
    {error && <p className="mt-2" role="alert">{error}</p>}
    {notice && <p className="mt-2" role="status">{notice}</p>}
  </section>
}
