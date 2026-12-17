import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import {
  browserLocalPersistence, browserSessionPersistence, sendEmailVerification,
  setPersistence, signInWithEmailAndPassword, signOut,
} from 'firebase/auth'
import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { auth, db } from '../firebase'
import { useAuth } from '../AuthContext'
import Field from '../components/Field'
import { authError } from '../lib/errors'

const MAX_ATTEMPTS = 5
const LOCK_MS = 60 * 1000

export default function Login() {
  const { signedIn } = useAuth()
  const nav = useNavigate()
  const [params] = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (signedIn) return <Navigate to="/dashboard" replace />

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    // Ограничаване на опитите за вход
    const lock = JSON.parse(localStorage.getItem('loginLock') || '{"count":0,"until":0}')
    if (Date.now() < lock.until) {
      setError(`Твърде много неуспешни опита. Опитай пак след ${Math.ceil((lock.until - Date.now()) / 1000)} сек.`)
      return
    }
    setBusy(true)
    let user
    try {
      // „Запомни ме“: local = остава след затваряне на браузъра, session = до затваряне
      await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence)
      ;({ user } = await signInWithEmailAndPassword(auth, email.trim(), password))
    } catch (err) {
      const count = lock.count + 1
      localStorage.setItem('loginLock', JSON.stringify(
        count >= MAX_ATTEMPTS ? { count: 0, until: Date.now() + LOCK_MS } : { count, until: 0 }
      ))
      setError(authError(err.code))
      setBusy(false)
      return
    }
    localStorage.removeItem('loginLock')

    if (!user.emailVerified) {
      await sendEmailVerification(user, { url: `${window.location.origin}/login` }).catch(() => {})
      await signOut(auth)
      setError('Имейлът още не е потвърден. Изпратихме ти нов линк.')
      setBusy(false)
      return
    }
    await addDoc(collection(db, 'users', user.uid, 'logins'), {
      userAgent: navigator.userAgent, createdAt: serverTimestamp(),
    }).catch(() => {})
    nav('/dashboard')
  }

  return (
    <section className="panel">
      <h1>Вход</h1>
      {params.get('reset') && <p className="notice">Паролата е сменена. Влез с новата.</p>}
      {params.get('verified') && <p className="notice">Имейлът е потвърден. Вече можеш да влезеш.</p>}
      <form onSubmit={onSubmit}>
        <Field label="Имейл">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
        </Field>
        <Field label="Парола">
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        </Field>
        <label className="check">
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
          Запомни ме на това устройство
        </label>
        {error && <p className="error">{error}</p>}
        <button disabled={busy}>{busy ? 'Влизане…' : 'Влез'}</button>
      </form>
      <p className="alt"><Link to="/forgot-password">Забравена парола?</Link></p>
      <p className="alt">Нямаш акаунт? <Link to="/register">Регистрирай се</Link></p>
    </section>
  )
}
