import { NextResponse } from 'next/server'
import pool from '@/lib/db'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcrypt'

const JWT_SECRET = process.env.JWT_SECRET!

export async function POST(request: Request) {
  try {
    const { token, password } = await request.json()

    if (!token || !password)
      return NextResponse.json({ success: false, message: 'Invalid request' }, { status: 400 })

    // Verify token
    let payload: any
    try {
      payload = jwt.verify(token, JWT_SECRET)
    } catch {
      return NextResponse.json({ success: false, message: 'Invalid or expired token' }, { status: 400 })
    }

    // Find token in database
    const res = await pool.query(
      'SELECT * FROM password_resets WHERE token = $1 AND expires_at > NOW()',
      [token]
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
