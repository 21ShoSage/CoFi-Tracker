import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || '22d274c7cab67279e386f9384a135b0ca31347da58dc70af9b134ac6470730be'

export function getUserIdFromRequest(request: Request): number | null {
  try {
    // Check Authorization header first
    const authHeader = request.headers.get('authorization')
    let token: string | null = null

    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1]
    } else {
      // Fallback to cookie token
      const cookieHeader = request.headers.get('cookie')
      token = cookieHeader
        ?.split('; ')
        .find((c) => c.startsWith('token='))
        ?.split('=')[1] || null
    }

    if (!token) return null

    const decoded = jwt.verify(token, JWT_SECRET) as any
    // token created in login uses `id` field
    const id = decoded?.id ?? decoded?.userId ?? null
    if (!id) return null
    return Number(id)
  } catch (err) {
    console.error('Auth verification failed:', err)
    return null
  }
}
