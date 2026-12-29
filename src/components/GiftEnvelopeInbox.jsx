import { useCallback, useEffect, useRef, useState } from 'react'
import { giftEnvelopes } from '../services/giftEnvelopes.js'

const cards = {
  orbita: { name: 'Órbita', icon: 'globe2' },
  marea: { name: 'Marea', icon: 'water' },
  relampago: { name: 'Relámpago', icon: 'lightning-charge-fill' },
  eclipse: { name: 'Eclipse', icon: 'moon-stars-fill' },
}

function EnvelopeReceipt({ receipt, onClose }) {
  const card = cards[receipt.card_code]
  const reveal = useRef(null)

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    reveal.current?.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth', block: 'nearest' })
  }, [])

  return <section ref={reveal} className={receipt.animate ? 'pf-gift-reveal is-new' : 'pf-gift-reveal'} aria-labelledby="gift-receipt-title">
    <button type="button" className="btn btn-outline-light pf-gift-close" onClick={onClose}>Cerrar</button>
    {receipt.animate && card && <span className="pf-gift-tear" aria-hidden="true"><i className="bi bi-envelope-paper-fill" /></span>}
    {card && <div className={`pf-gift-card pf-gift-card--${receipt.card_code}`}>
      <span className="pf-gift-card-series">PACOFLIX</span>
      <i className={`bi bi-${card.icon}`} aria-hidden="true" />
      <h2 id="gift-receipt-title">{card.name}</h2>
    </div>}
    <div className="pf-gift-message">
      {card ? <h3>Mensaje personal</h3> : <h2 id="gift-receipt-title">Mensaje personal</h2>}
      <p>{receipt.message}</p>
    </div>
  </section>
}

export function GiftEnvelopeInbox() {
  const [envelopes, setEnvelopes] = useState([])
  const [receipt, setReceipt] = useState(null)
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
  }, [refresh])

  async function open(envelope) {
    if (openingId) return
    setOpeningId(envelope.id)
    setError('')
    const { data, error } = await giftEnvelopes.open(envelope.id).single()
    setOpeningId(null)
    if (error) {
      setError('No se pudo recuperar el sobre. Puedes reintentarlo.')
      return
    }
    setReceipt({ ...data, id: envelope.id, animate: !envelope.opened_at })
    setEnvelopes(current => current.map(item => item.id === envelope.id
      ? { ...item, opened_at: data.opened_at }
      : item))
  }

  const pending = envelopes.filter(envelope => !envelope.opened_at)
  const opened = envelopes.filter(envelope => envelope.opened_at)

  function list(items, title) {
    return <section className="pf-gift-list">
      <h2>{title}</h2>
      <ul className="list-unstyled mb-0">
        {items.map(envelope => <li key={envelope.id}>
          <div className="pf-gift-list-details">
            <i className={envelope.opened_at ? 'bi bi-envelope-open' : 'bi bi-envelope-fill'} aria-hidden="true" />
            <span>Recibido el {new Date(envelope.created_at).toLocaleDateString('es-ES')}</span>
          </div>
          <button className={envelope.opened_at ? 'btn btn-outline-light' : 'btn btn-danger'} disabled={loading || !!openingId} onClick={() => receipt?.id === envelope.id ? setReceipt(null) : open(envelope)}>
            {openingId === envelope.id ? 'Cargando…' : receipt?.id === envelope.id ? 'Ocultar contenido' : envelope.opened_at ? 'Ver contenido' : 'Abrir sobre'}
          </button>
        </li>)}
      </ul>
    </section>
  }

  return <>
    <div className="pf-gifts-heading">
      <div>
        <h1>Mis sobres</h1>
        {!loading && !error && <p>{pending.length === 1 ? '1 sobre por abrir' : `${pending.length} sobres por abrir`}</p>}
      </div>
      <div className="d-flex flex-wrap gap-2"><a className="btn btn-outline-light" href="#/recompensas">Centro de recompensas</a><a className="btn btn-danger" href="#/sobres/enviar"><i className="bi bi-send me-2" aria-hidden="true" />Enviar sobre</a></div>
    </div>
    {loading && <p role="status">Cargando sobres…</p>}
    {error && <div className="d-flex flex-wrap gap-2 align-items-center mb-3">
      <span role="alert">{error}</span>
      <button className="btn btn-outline-light" onClick={() => refresh(new AbortController().signal)}>Actualizar bandeja</button>
    </div>}
    <div aria-live="polite">
      {receipt && <EnvelopeReceipt key={`${receipt.id}:${receipt.animate}`} receipt={receipt} onClose={() => setReceipt(null)} />}
    </div>
    {!loading && !error && !pending.length && <p className="pf-gift-empty">No tienes sobres pendientes.</p>}
    {!!pending.length && list(pending, 'Por abrir')}
    {!!opened.length && list(opened, 'Ya abiertos')}
  </>
}
