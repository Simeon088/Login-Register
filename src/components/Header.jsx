import { Link, useNavigate } from 'react-router-dom'
import { signOut } from 'firebase/auth'
import { auth } from '../firebase'
import { useAuth } from '../AuthContext'

export default function Header() {
  const { signedIn, profile } = useAuth()
  const nav = useNavigate()
  async function logout() {
    await signOut(auth)
    nav('/login')
  }
  return (
    <header className="topbar">
      <Link to="/" className="brand">Ключ</Link>
      {signedIn && (
        <nav>
          <Link to="/dashboard">Профил</Link>
          {profile?.role === 'admin' && <Link to="/admin">Админ</Link>}
          <button className="link" onClick={logout}>Изход</button>
        </nav>
      )}
    </header>
  )
}
