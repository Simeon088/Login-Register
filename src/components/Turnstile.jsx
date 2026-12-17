import { useEffect, useRef } from 'react'

const SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

export default function Turnstile({ onToken }) {
  const box = useRef(null)

  useEffect(() => {
    let id
    let script = document.querySelector(`script[src="${SRC}"]`)
    if (!script) {
      script = document.createElement('script')
      script.src = SRC
      document.head.appendChild(script)
    }
    const render = () => {
      id = window.turnstile.render(box.current, {
        sitekey: import.meta.env.VITE_TURNSTILE_SITE_KEY,
        callback: onToken,
        'expired-callback': () => onToken(''),
      })
    }
    if (window.turnstile) render()
    else script.addEventListener('load', render)
    return () => {
      script.removeEventListener('load', render)
      if (id) window.turnstile.remove(id)
    }
  }, [onToken])

  return <div ref={box} />
}
