<<<<<<< HEAD
import { NextResponse } from 'next/server'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import pool from '@/lib/db'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

export async function POST(request: Request) {
  try {

      const { email, password } = await request.json()
          if (!email || !password)
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
        const res = await pool.query(
    'SELECT id, name, email, password FROM users WHERE email = $1',
    [email]
    );
=======
// app/api/login/route.ts
import { NextResponse } from 'next/server';
//import pool from '@/lib/db';
import bcrypt from 'bcrypt';
import pool from '@/lib/db';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();
    if (!email || !password) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }

    const res = await pool.query('SELECT id, email, password_hash FROM users WHERE email = $1', [email]);
>>>>>>> parent of 97d167f (Login API Error Fix)
    const user = res.rows[0];

    if (!user) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })

<<<<<<< HEAD
    const valid = await bcrypt.compare(password, user.password)
    if (!valid) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })

    // create a JWT with basic info
    const token = jwt.sign(
    { id: user.id, name: user.name, email: user.email },
    JWT_SECRET,
    { expiresIn: '1d' }
    );
        // set cookie
    const response = NextResponse.json({
      success: true,
            message: 'Login successful',
    })

    response.cookies.set('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24, // 1 day
    })

    return response
=======
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    // TODO: set session cookie or issue JWT here
    return NextResponse.json({ success: true, user: { id: user.id, email: user.email } });
>>>>>>> parent of 97d167f (Login API Error Fix)
  } catch (err) {
        console.error(err)
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
