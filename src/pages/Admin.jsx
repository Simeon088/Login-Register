import { useEffect, useState } from 'react'
import { collection, getDocs, orderBy, query } from 'firebase/firestore'
import { auth, db } from '../firebase'

export default function Admin() {
  const [users, setUsers] = useState([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState('')

  useEffect(() => {
    getDocs(query(collection(db, 'users'), orderBy('createdAt', 'desc')))
      .then((s) => setUsers(s.docs.map((d) => ({ id: d.id, ...d.data() }))))
      .catch(() => setError('Потребителите не можаха да се заредят.'))
  }, [])

  async function remove(u) {
    if (!window.confirm(`Да изтрия ли акаунта ${u.email}?`)) return
    setError('')
    setBusy(u.id)
    try {
      const token = await auth.currentUser.getIdToken()
      const res = await fetch(`http://localhost:8788/users/${u.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) throw new Error()
      setUsers((list) => list.filter((x) => x.id !== u.id))
    } catch {
      setError('Изтриването не успя. Провери дали админ сървърът върви.')
    }
    setBusy('')
  }

  return (
    <section className="panel wide">
      <h1>Потребители ({users.length})</h1>
      {error && <p className="error">{error}</p>}
      <div className="scroll">
        <table>
          <thead><tr><th>Име</th><th>Имейл</th><th>Роля</th><th>Регистриран</th><th></th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td><td>{u.email}</td><td>{u.role}</td>
                <td>{u.createdAt?.toDate().toLocaleDateString('bg-BG')}</td>
                <td>
                  {u.id !== auth.currentUser.uid && (
                    <button disabled={busy === u.id} onClick={() => remove(u)}>Изтрий</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}