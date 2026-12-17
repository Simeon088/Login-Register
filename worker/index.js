export default {
  async fetch(request, env) {
    const headers = {
      'Access-Control-Allow-Origin': env.ORIGIN,
      'Access-Control-Allow-Headers': 'Content-Type',
    }
    if (request.method === 'OPTIONS') return new Response(null, { headers })
    if (request.method !== 'POST') return new Response(null, { status: 405, headers })

    const { token } = await request.json().catch(() => ({}))
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret: env.TURNSTILE_SECRET, response: token }),
    })
    const data = await res.json()
    return Response.json({ success: data.success === true }, { headers })
  },
}
