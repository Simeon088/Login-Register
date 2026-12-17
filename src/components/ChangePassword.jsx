import { useState } from 'react'
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from 'firebase/auth'
import Field from './Field'
import PasswordStrength from './PasswordStrength'
import { isStrong } from '../lib/password'
import { isPwned } from '../lib/pwned'
import { authError } from '../lib/errors'

export default function ChangePassword({ user }) {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [msg, setMsg] = useState('')

  async function onSubmit(e) {
    e.preventDefault()
    if (!isStrong(next)) return setMsg('Новата парола не покрива всички изисквания.')
    if (await isPwned(next)) return setMsg(authError('password-pwned'))
    try {
      await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, current))
      await updatePassword(user, next)
      setCurrent('')
      setNext('')
      setMsg('Паролата е сменена.')
    } catch (err) {
      setMsg(authError(err.code))
    }
  }

  return (
    <>
      <h2>Смяна на паролата</h2>
      <form onSubmit={onSubmit}>
        <Field label="Текуща парола">
          <input type="password" value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" required />
        </Field>
        <Field label="Нова парола">
          <input type="password" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" required />
        </Field>
        <PasswordStrength password={next} />
        <button>Смени паролата</button>
      </form>
      {msg && <p className="notice">{msg}</p>}
    </>
  )
}
