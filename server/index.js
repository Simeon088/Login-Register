import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { cert, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore } from 'firebase-admin/firestore'

initializeApp({ credential: cert(JSON.parse(readFileSync('serviceAccountKey.json', 'utf8'))) })
const auth = getAuth()
const db = getFirestore()

createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', 'http://localhost:5173')
  res.setHeader('Access-Control-Allow-Headers', 'Authorization')
  res.setHeader('Access-Control-Allow-Methods', 'DELETE')
  const send = (status) => { res.statusCode = status; res.end() }
  if (req.method === 'OPTIONS') return send(204)

  const uid = req.url.match(/^\/users\/([A-Za-z0-9]+)$/)?.[1]
  if (req.method !== 'DELETE' || !uid) return send(404)

  try {
    // Кой пита? Проверяваме token-а и ролята му
    const token = (req.headers.authorization ?? '').replace('Bearer ', '')
    const caller = await auth.verifyIdToken(token, true)
    const profile = await db.doc(`users/${caller.uid}`).get()
    if (!caller.email_verified || profile.data()?.role !== 'admin') return send(403)
    if (uid === caller.uid) return send(400) // админът не трие себе си

    await auth.deleteUser(uid).catch((e) => { if (e.code !== 'auth/user-not-found') throw e })
    await db.recursiveDelete(db.doc(`users/${uid}`))
    send(204)
  } catch (e) {
    console.error(e)
    send(500)
  }
}).listen(8788, '127.0.0.1', () => console.log('Admin сървър: http://localhost:8788'))