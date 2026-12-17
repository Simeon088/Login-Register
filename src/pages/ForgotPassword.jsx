import { useState } from 'react'
import { Link } from 'react-router-dom'
import { sendPasswordResetEmail } from 'firebase/auth'
import { auth } from '../firebase'
import Field from '../components/Field'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)

  async function onSubmit(e) {
    e.preventDefault()
    setBusy(true)
    await sendPasswordResetEmail(auth, email.trim(), { url: `${window.location.origin}/login` }).catch(() => {})
    setBusy(false)
    setSent(true) // винаги едно и също съобщение, за да не се издава дали имейлът съществува
  }

  return (
    <section className="panel">
      <h1>Забравена парола</h1>
      {sent ? (
        <p>Ако има акаунт с <b>{email}</b>, ще получиш линк за нова парола.</p>
      ) : (
        <form onSubmit={onSubmit}>
          <Field label="Имейл">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </Field>
          <button disabled={busy}>{busy ? 'Изпращане…' : 'Изпрати линк'}</button>
        </form>
      )}
      <p className="alt"><Link to="/login">Обратно към входа</Link></p>
    </section>
  )
}
