import { NextResponse } from 'next/server'
import pool from '@/lib/db'
import { getUserIdFromRequest } from '@/lib/auth'

export async function GET(request: Request) {
  try {
    const userId = getUserIdFromRequest(request)
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const res = await pool.query('SELECT id, name, email FROM users WHERE id = $1', [userId])
    if (res.rowCount === 0) return NextResponse.json({ error: 'User not found' }, { status: 404 })

    const user = res.rows[0]
    return NextResponse.json({ user })
  } catch (err) {
    console.error('Error in /api/me:', err)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
}



