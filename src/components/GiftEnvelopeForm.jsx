import { useState } from 'react'
import { giftEnvelopes } from '../services/giftEnvelopes.js'

export function GiftEnvelopeForm({ onSent }) {
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function send(event) {
    event.preventDefault()
    if (sending || !message.trim()) return
    setSending(true)
    setError('')
    setNotice('')
    const { error } = await giftEnvelopes.send(message.trim())
    setSending(false)
    if (error) {
      setError('No se pudo confirmar el envío.')
      return
    }
    setMessage('')
    setNotice('Sobre enviado a tu bandeja.')
    onSent()
  }

  return <section className="container py-4" aria-labelledby="gift-send-title">
    <h2 id="gift-send-title">Enviarme un sobre</h2>
    <form className="d-grid gap-2" onSubmit={send}>
      <label htmlFor="gift-message">Mensaje personal</label>
      <textarea className="form-control" id="gift-message" rows={4} maxLength={500} value={message} onChange={event => setMessage(event.target.value)} disabled={sending} required />
      <button className="btn btn-danger" disabled={sending || !message.trim()}>
        {sending ? 'Enviando…' : 'Enviarme el sobre'}
      </button>
    </form>
    {error && <p className="mt-2" role="alert">{error}</p>}
    {notice && <p className="mt-2" role="status">{notice}</p>}
  </section>
}
