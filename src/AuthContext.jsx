import { createContext, useContext, useEffect, useState } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { auth, db } from './firebase'

const AuthContext = createContext(null)
const IDLE_MS = 15 * 60 * 1000 // автоматичен изход след 15 мин. неактивност

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [prof, setProf] = useState({ id: null, data: null })

  // Запазване на сесията: Firebase възстановява потребителя сам
  useEffect(() => onAuthStateChanged(auth, (u) => { setUser(u); setLoading(false) }), [])

  // Само потвърдени потребители се считат за влезли
  const uid = user?.emailVerified ? user.uid : null

  // Профил от Firestore
  useEffect(() => {
    if (!uid) return
    let active = true
    async function loadProfile() {
      const ref = doc(db, 'users', uid)
      let snap = await getDoc(ref)
      if (!snap.exists()) {
        try { await auth.currentUser.getIdToken(true) } catch { await signOut(auth); return }
        // профилът липсва (прекъсната регистрация) - създаваме го
        const { displayName, email } = auth.currentUser
        const name = (displayName ?? '').slice(0, 50)
        await setDoc(ref, {
          name: name.length >= 2 ? name : 'Потребител',
          email, role: 'user', createdAt: serverTimestamp(),
        })
        snap = await getDoc(ref)
      }
      if (active) setProf({ id: uid, data: snap.data() })
    }
    loadProfile().catch(() => active && setProf({ id: uid, data: null }))
    return () => { active = false }
  }, [uid])

  // Изход при неактивност
  useEffect(() => {
    if (!uid) return
    let timer
    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart']
    const reset = () => {
      clearTimeout(timer)
      timer = setTimeout(() => signOut(auth), IDLE_MS)
    }
    events.forEach((e) => window.addEventListener(e, reset))
    reset()
    return () => {
      clearTimeout(timer)
      events.forEach((e) => window.removeEventListener(e, reset))
    }
  }, [uid])

  const value = {
    user,
    loading,
    signedIn: !!uid,
    profileLoading: !!uid && prof.id !== uid,
    profile: uid && prof.id === uid ? prof.data : null,
    setProfile: (data) => setProf({ id: uid, data }),
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
