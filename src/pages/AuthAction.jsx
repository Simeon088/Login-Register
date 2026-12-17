import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { applyActionCode, confirmPasswordReset, verifyPasswordResetCode } from 'firebase/auth'
import { auth } from '../firebase'
import Field from '../components/Field'
import PasswordStrength from '../components/PasswordStrength'
import { isStrong } from '../lib/password'
import { authError } from '../lib/errors'

// Обработва линковете от имейлите на Firebase (потвърждение и нова парола)
export default function AuthAction() {
  const [params] = useSearchParams()
  const mode = params.get('mode')
  const code = params.get('oobCode')
  if (mode === 'verifyEmail') return <VerifyEmail code={code} />
  if (mode === 'resetPassword') return <ResetPassword code={code} />
  return <Problem text="Линкът е невалиден." />
}

function Problem({ text }) {
  return (
    <section className="panel">
      <h1>Линкът не сработи</h1>
      <p>{text}</p>
      <Link to="/login">Към входа</Link>
    </section>
  )
}

function VerifyEmail({ code }) {
  const nav = useNavigate()
  const [error, setError] = useState('')
  const ran = useRef(false)
  useEffect(() => {
    if (ran.current) return // кодът е еднократен
    ran.current = true
    applyActionCode(auth, code)
      .then(() => nav('/login?verified=1', { replace: true }))
      .catch((e) => setError(authError(e.code)))
  }, [code, nav])
  return error ? <Problem text={error} /> : <p className="center">Потвърждаване…</p>
}

function ResetPassword({ code }) {
  const nav = useNavigate()
  const [email, setEmail] = useState(null)
  const [linkError, setLinkError] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    verifyPasswordResetCode(auth, code).then(setEmail).catch((e) => setLinkError(authError(e.code)))
  }, [code])

  if (linkError) return <Problem text={linkError} />
  if (!email) return <p className="center">Проверка на линка…</p>

  async function onSubmit(e) {
    e.preventDefault()
    if (!isStrong(password)) return setError('Паролата не покрива всички изисквания.')
    if (password !== confirm) return setError('Паролите не съвпадат.')
    try {
      await confirmPasswordReset(auth, code, password)
      nav('/login?reset=1', { replace: true })
    } catch (err) {
      setError(authError(err.code))
    }
  }

  return (
    <section className="panel">
      <h1>Нова парола</h1>
      <p>За акаунта <b>{email}</b></p>
      <form onSubmit={onSubmit}>
        <Field label="Нова парола">
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
        </Field>
        <PasswordStrength password={password} />
        <Field label="Повтори паролата">
          <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" />
        </Field>
        {error && <p className="error">{error}</p>}
        <button>Смени паролата</button>
      </form>
    </section>
  )
}
