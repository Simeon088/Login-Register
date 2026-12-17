import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  createUserWithEmailAndPassword, sendEmailVerification, signOut, updateProfile,
} from 'firebase/auth'
import { doc, serverTimestamp, setDoc } from 'firebase/firestore'
import { auth, db } from '../firebase'
import Field from '../components/Field'
import PasswordStrength from '../components/PasswordStrength'
import Turnstile from '../components/Turnstile'
import { isPwned } from '../lib/pwned'
import { isStrong } from '../lib/password'
import { authError } from '../lib/errors'

const empty = { name: '', email: '', password: '', confirm: '', terms: false, website: '' }

export default function Register() {
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [status, setStatus] = useState('idle') // idle | sending | sent
  const [token, setToken] = useState('')
  const [captchaKey, setCaptchaKey] = useState(0)
  const openedAt = useRef(Date.now())

  const set = (k) => (e) =>
    setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  function validate() {
    const e = {}
    const name = form.name.trim()
    if (name.length < 2 || name.length > 50) e.name = 'Името трябва да е между 2 и 50 символа.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = 'Въведи валиден имейл адрес.'
    if (!isStrong(form.password)) e.password = 'Паролата не покрива всички изисквания.'
    if (form.password !== form.confirm) e.confirm = 'Паролите не съвпадат.'
    if (!form.terms) e.terms = 'Приеми условията, за да продължиш.'
    return e
  }

  async function onSubmit(ev) {
    ev.preventDefault()
    setServerError('')
    // Защита от ботове: попълнено скрито поле или форма, попълнена за под 3 секунди
    if (form.website || Date.now() - openedAt.current < 3000) { setStatus('sent'); return }
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length) return
    if (!token) return setServerError('Потвърди, че не си робот.')

    setStatus('sending')
    try {
      if (await isPwned(form.password)) throw { code: 'password-pwned' }
      // Проверка на captcha-та през Worker-а
      const check = await fetch(import.meta.env.VITE_CAPTCHA_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      }).then((r) => r.json()).catch(() => ({ success: false }))
      if (!check.success) throw { code: 'captcha-failed' }

      const name = form.name.trim()
      const { user } = await createUserWithEmailAndPassword(auth, form.email.trim(), form.password)
      await updateProfile(user, { displayName: name })
      // Записване на профила в Firestore
      await setDoc(doc(db, 'users', user.uid), {
        name, email: user.email, role: 'user', createdAt: serverTimestamp(),
      })
      await sendEmailVerification(user, { url: `${window.location.origin}/login` })
      await signOut(auth) // влиза се чак след потвърждение на имейла
      setStatus('sent')
    } catch (err) {
      setServerError(authError(err.code))
      setStatus('idle')
      // всеки token важи само веднъж
      setToken('')
      setCaptchaKey((k) => k + 1)
    }
  }

  if (status === 'sent') {
    return (
      <section className="panel">
        <h1>Провери пощата си</h1>
        <p>Изпратихме линк за потвърждение на <b>{form.email}</b>. Отвори го, за да активираш акаунта.</p>
        <Link to="/login">Към входа</Link>
      </section>
    )
  }

  return (
    <section className="panel">
      <h1>Създай акаунт</h1>
      <form onSubmit={onSubmit} noValidate>
        <Field label="Име" error={errors.name}>
          <input value={form.name} onChange={set('name')} autoComplete="name" />
        </Field>
        <Field label="Имейл" error={errors.email}>
          <input type="email" value={form.email} onChange={set('email')} autoComplete="email" />
        </Field>
        <Field label="Парола" error={errors.password}>
          <input type="password" value={form.password} onChange={set('password')} autoComplete="new-password" />
        </Field>
        <PasswordStrength password={form.password} />
        <Field label="Повтори паролата" error={errors.confirm}>
          <input type="password" value={form.confirm} onChange={set('confirm')} autoComplete="new-password" />
        </Field>

        {/* Honeypot поле – скрито за хората */}
        <input className="hp" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} aria-hidden="true" />

        <label className="check">
          <input type="checkbox" checked={form.terms} onChange={set('terms')} />
          Приемам условията за ползване
        </label>
        {errors.terms && <small className="error">{errors.terms}</small>}

        {serverError && <p className="error">{serverError}</p>}
        <Turnstile key={captchaKey} onToken={setToken} />
        <button disabled={status === 'sending'}>
          {status === 'sending' ? 'Създаване…' : 'Създай акаунт'}
        </button>
        <small className="fine">Сайтът е защитен с Cloudflare Turnstile.</small>
      </form>
      <p className="alt">Имаш акаунт? <Link to="/login">Влез</Link></p>
    </section>
  )
}
