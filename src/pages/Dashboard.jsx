import { useEffect, useState } from 'react'
import { updateProfile } from 'firebase/auth'
import { collection, doc, getDocs, limit, orderBy, query, updateDoc } from 'firebase/firestore'
import { db } from '../firebase'
import { useAuth } from '../AuthContext'
import ChangePassword from '../components/ChangePassword'
import Field from '../components/Field'
import { authError } from '../lib/errors'

export default function Dashboard() {
  const { user, profile, setProfile } = useAuth()
  const [name, setName] = useState(profile?.name ?? '')
  const [msg, setMsg] = useState('')
  const [logs, setLogs] = useState([])

  useEffect(() => {
    const q = query(collection(db, 'users', user.uid, 'logins'), orderBy('createdAt', 'desc'), limit(5))
    getDocs(q).then((s) => setLogs(s.docs.map((d) => ({ id: d.id, ...d.data() })))).catch(() => {})
  }, [user.uid])

  async function saveName(e) {
    e.preventDefault()
    const n = name.trim()
    if (n.length < 2 || n.length > 50) return setMsg('Името трябва да е между 2 и 50 символа.')
    try {
      await updateDoc(doc(db, 'users', user.uid), { name: n })
      await updateProfile(user, { displayName: n })
      setProfile({ ...profile, name: n })
      setMsg('Името е запазено.')
    } catch (err) {
      setMsg(`Името не беше запазено: ${authError(err.code)}`)
    }
  }

  return (
    <section className="panel wide">
      <h1>Здравей, {profile?.name}</h1>
      <dl>
        <dt>Имейл</dt><dd>{user.email}</dd>
        <dt>Роля</dt><dd>{profile?.role}</dd>
        <dt>Регистриран</dt><dd>{profile?.createdAt?.toDate().toLocaleDateString('bg-BG')}</dd>
      </dl>

      <h2>Смяна на името</h2>
      <form onSubmit={saveName} className="row">
        <Field label="Име"><input value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <button>Запази</button>
      </form>
      {msg && <p className="notice">{msg}</p>}

      <ChangePassword user={user} />

      <h2>Последни входове</h2>
      {logs.length === 0 ? <p>Още няма записани входове.</p> : (
        <ul className="logs">
          {logs.map((l) => (
            <li key={l.id}>
              <b>{l.createdAt?.toDate().toLocaleString('bg-BG')}</b>
              <span>{l.userAgent}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
