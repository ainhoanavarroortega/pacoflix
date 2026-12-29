import { GiftEnvelopeForm } from '../components/GiftEnvelopeForm.jsx'
import { GiftEnvelopeInbox } from '../components/GiftEnvelopeInbox.jsx'
import { HomeHeader } from '../components/HomeHeader.jsx'
import '../styles/giftEnvelopes.css'

export function GiftEnvelopesPage({ profile, sending }) {
  return <>
    <HomeHeader profile={profile} />
    <main className="pf-gifts-page" data-bs-theme="dark">
      <div className={sending ? "pf-gifts-container pf-gifts-container--send" : "pf-gifts-container"}>
        {sending ? <>
          <a href="#/sobres" className="pf-gifts-back"><i className="bi bi-arrow-left" aria-hidden="true" /> Mis sobres</a>
          <GiftEnvelopeForm />
        </> : <GiftEnvelopeInbox />}
      </div>
    </main>
  </>
}
