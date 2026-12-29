import { useEffect, useState } from 'react'
import { HomeHeader } from '../components/HomeHeader.jsx'
import { rewardStudio } from '../services/rewardStudio.js'
import '../styles/rewardStudio.css'

const imageTypes = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }
const emptyCard = { name: '', number: '', rarity_code: 'common', story: '' }

function ComicPreview({ collection, card, rarity, file }) {
  const [image, setImage] = useState('')
  const [error, setError] = useState(false)

  useEffect(() => {
    let active = true
    let url
    setImage('')
    setError(false)
    function show(blob) {
      if (!active) return
      url = URL.createObjectURL(blob)
      setImage(url)
    }
    if (file) show(file)
    else if (card.image_path) {
      rewardStudio.download(card.image_path).then(({ data, error }) => {
        if (!active) return
        if (error) setError(true)
        else show(data)
      })
    }
    return () => {
      active = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [file, card.image_path])

  return <figure className={`pf-comic-card pf-comic-card--${card.rarity_code}`}>
    <div className="pf-comic-top">
      <span>{collection?.name || 'Colección'}</span>
      <span>{card.number ? `#${card.number}` : '#—'}</span>
    </div>
    <div className="pf-comic-art">
      {image ? <img src={image} alt={card.name || 'Imagen del cromo'} /> : <span>{error ? 'Imagen no disponible' : 'Imagen del cromo'}</span>}
    </div>
    <figcaption>
      <span className="pf-comic-rarity">{rarity}</span>
      <strong>{card.name || 'Nombre del cromo'}</strong>
      {card.story && <p>{card.story}</p>}
    </figcaption>
  </figure>
}

export function RewardStudioPage({ profile }) {
  const [catalog, setCatalog] = useState(null)
  const [collectionId, setCollectionId] = useState('')
  const [card, setCard] = useState(emptyCard)
  const [file, setFile] = useState(null)
  const [uploadedPath, setUploadedPath] = useState('')
  const [fileVersion, setFileVersion] = useState(0)
  const [savedCard, setSavedCard] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    rewardStudio.catalog().abortSignal(controller.signal).then(({ data, error }) => {
      if (controller.signal.aborted) return
      if (error) setError('No se pudo cargar el Centro de recompensas.')
      else {
        setCatalog(data)
        setCollectionId(data.collections[0]?.id || '')
      }
    })
    return () => controller.abort()
  }, [])

  async function createCollection(event) {
    event.preventDefault()
    if (busy) return
    const form = event.currentTarget
    const fields = new FormData(form)
    const name = fields.get('name').trim()
    if (!name) return
    setBusy(true)
    setError('')
    setNotice('')
    const { data, error } = await rewardStudio.createCollection({ name, description: fields.get('description') })
    setBusy(false)
    if (error) return setError('No se pudo crear la colección.')
    setCatalog(current => ({ ...current, collections: [...current.collections, data] }))
    setCollectionId(data.id)
    setSavedCard(null)
    form.reset()
    setNotice('Colección guardada como borrador.')
  }

  function chooseFile(event) {
    const selected = event.target.files[0]
    setUploadedPath('')
    setSavedCard(null)
    setError('')
    if (selected && (!(selected.type in imageTypes) || selected.size > 10 * 1024 * 1024)) {
      event.target.value = ''
      setFile(null)
      setError('Elige una imagen JPG, PNG o WebP de hasta 10 MB.')
      return
    }
    setFile(selected || null)
  }

  function changeCard(event) {
    const { name, value } = event.target
    setSavedCard(null)
    setCard(current => ({ ...current, [name]: value }))
  }

  async function createCard(event) {
    event.preventDefault()
    if (busy || !file || !collectionId || !card.name.trim()) return
    setBusy(true)
    setError('')
    setNotice('')
    let path = uploadedPath
    if (!path) {
      path = `${profile.id}/${crypto.randomUUID()}.${imageTypes[file.type]}`
      const { error } = await rewardStudio.upload(path, file)
      if (error) {
        setBusy(false)
        return setError('No se pudo subir la imagen. Puedes reintentarlo.')
      }
      setUploadedPath(path)
    }
    const { data, error } = await rewardStudio.createCard({ ...card, collection_id: collectionId, image_path: path })
    setBusy(false)
    if (error) return setError(error.code === '23505' ? 'Ese número ya se usa en esta colección.' : 'No se pudo guardar el cromo.')
    setCatalog(current => ({ ...current, cards: [...current.cards, data] }))
    setSavedCard(data)
    setCard(emptyCard)
    setFile(null)
    setUploadedPath('')
    setFileVersion(version => version + 1)
    setNotice('Cromo guardado como borrador.')
  }

  const collection = catalog?.collections.find(item => item.id === collectionId)
  const previewCard = savedCard || card
  const rarity = catalog?.rarities.find(item => item.code === previewCard.rarity_code)?.label

  return <>
    <HomeHeader profile={profile} />
    <main className="pf-gifts-page" data-bs-theme="dark">
      <div className="pf-gifts-container pf-reward-studio">
        <h1>Centro de recompensas</h1>
        {error && <p className="mt-3" role="alert">{error}</p>}
        {notice && <p className="mt-3" role="status">{notice}</p>}
        {!catalog && !error && <p role="status">Cargando colecciones…</p>}
        {catalog && <>
          <form className="pf-studio-panel" onSubmit={createCollection}>
            <h2>Nueva colección</h2>
            <fieldset disabled={busy} className="d-grid gap-2">
              <label htmlFor="collection-name">Nombre</label>
              <input id="collection-name" name="name" className="form-control" placeholder="Recuerdos y fotos" maxLength={100} required />
              <label htmlFor="collection-description">Descripción</label>
              <textarea id="collection-description" name="description" className="form-control" maxLength={500} rows={2}/>
              <button className="btn btn-outline-light mt-2">Crear colección</button>
            </fieldset>
          </form>
          {!!catalog.collections.length && <div className="pf-studio-workspace">
            <form className="pf-studio-panel" onSubmit={createCard}>
              <h2>Nuevo cromo</h2>
              <fieldset disabled={busy} className="d-grid gap-2">
                <label htmlFor="studio-collection">Colección</label>
                <select id="studio-collection" className="form-select" value={collectionId} onChange={event => {
                  setCollectionId(event.target.value)
                  setSavedCard(null)
                }}>
                  {catalog.collections.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
                <label htmlFor="studio-card-name">Nombre del cromo</label>
                <input id="studio-card-name" name="name" className="form-control" value={card.name} onChange={changeCard} maxLength={100} required />
                <div className="pf-studio-card-fields">
                  <label>Número<input name="number" type="number" min="1" max="2147483647" className="form-control" value={card.number} onChange={changeCard} required /></label>
                  <label>Rareza<select name="rarity_code" className="form-select" value={card.rarity_code} onChange={changeCard}>
                    {catalog.rarities.map(item => <option key={item.code} value={item.code}>{item.label}</option>)}
                  </select></label>
                </div>
                <label htmlFor="studio-art">Foto o dibujo</label>
                <input key={fileVersion} id="studio-art" type="file" className="form-control" accept=".jpg,.jpeg,.png,.webp" onChange={chooseFile} required />
                <label htmlFor="studio-story">Historia del cromo</label>
                <textarea id="studio-story" name="story" className="form-control" value={card.story} onChange={changeCard} maxLength={500} rows={3}/>
                <button className="btn btn-danger mt-2" disabled={!file}>{busy ? 'Guardando…' : 'Guardar borrador'}</button>
              </fieldset>
            </form>
            <section className="pf-studio-panel" aria-label="Vista previa del cromo">
              <h2>Vista previa</h2>
              <ComicPreview collection={collection} card={previewCard} rarity={rarity} file={savedCard ? null : file} />
              {!!catalog.cards.some(item => item.collection_id === collectionId) && <label className="d-block mt-3">Ver un cromo guardado
                <select className="form-select" value={savedCard?.id || ''} onChange={event => setSavedCard(catalog.cards.find(item => item.id === event.target.value) || null)}>
                  <option value="">Vista del formulario</option>
                  {catalog.cards.filter(item => item.collection_id === collectionId).map(item =>
                    <option key={item.id} value={item.id}>#{item.number} · {item.name}</option>
                  )}
                </select>
              </label>}
            </section>
          </div>}
        </>}
      </div>
    </main>
  </>
}
