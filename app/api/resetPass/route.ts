import { NextResponse } from 'next/server'
import pool from '@/lib/db'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'

const JWT_SECRET = process.env.JWT_SECRET

if (!JWT_SECRET) {
  console.error('Missing JWT_SECRET environment variable for resetPass route')
}

export async function POST(request: Request) {
  try {
    const { token, password } = await request.json()

    if (!token || !password)
      return NextResponse.json({ success: false, message: 'Invalid request' }, { status: 400 })

    // Verify token and payload
    let payload: any
    try {
      if (!JWT_SECRET) throw new Error('Server not configured with JWT_SECRET')
      payload = jwt.verify(token, JWT_SECRET)
    } catch (verifyErr) {
      console.error('Token verification failed:', verifyErr)
      return NextResponse.json({ success: false, message: 'Invalid or expired token' }, { status: 400 })
    }

    // Expect token payload to include userId
    const userIdFromToken = (payload && (payload as any).userId) || (payload && (payload as any).user_id)
    if (!userIdFromToken) {
      console.error('Token payload missing userId:', payload)
      return NextResponse.json({ success: false, message: 'Invalid token payload' }, { status: 400 })
    }

    // Find token in database and ensure it belongs to the same user
    const res = await pool.query(
      'SELECT * FROM password_resets WHERE token = $1 AND user_id = $2 AND expires_at > NOW()',
      [token, userIdFromToken]
    )

    if (res.rowCount === 0) {
      return NextResponse.json({ success: false, message: 'Token expired or invalid' }, { status: 400 })
    }

    const reset = res.rows[0]

  // Hash new password
  const hashedPassword = await bcrypt.hash(password, 10)

    // Update user password
    await pool.query(
      'UPDATE users SET password = $1 WHERE id = $2',
      [hashedPassword, reset.user_id]
    )

    // Delete the token so it cannot be reused
    await pool.query('DELETE FROM password_resets WHERE id = $1', [reset.id])

    return NextResponse.json({ success: true, message: 'Password reset successfully' })
  } catch (err) {
    console.error(err)
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 })
  }
}
