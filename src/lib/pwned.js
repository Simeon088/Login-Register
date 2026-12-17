// Проверка в Have I Been Pwned: изпращат се само първите 5 знака от хеша, не паролата
export async function isPwned(password) {
  try {
    const bytes = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(password))
    const hash = [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('').toUpperCase()
    const res = await fetch(`https://api.pwnedpasswords.com/range/${hash.slice(0, 5)}`)
    const text = await res.text()
    return text.split('\n').some((line) => line.startsWith(hash.slice(5) + ':'))
  } catch {
    return false // ако услугата не отговаря, не спираме потребителя
  }
}
