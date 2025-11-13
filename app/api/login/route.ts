import { NextResponse } from 'next/server';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '@/lib/db';

const JWT_SECRET = process.env.JWT_SECRET!;
const TOKEN_MAX_AGE = 7 * 24 * 60 * 60; // 7 days

export async function POST(request: Request) {
  try {
    if (!JWT_SECRET) throw new Error('Missing JWT_SECRET');

    const { email, password } = await request.json();
    if (!email || !password) return NextResponse.json({ error: 'Missing fields' }, { status: 400 });

    const dbRes = await pool.query('SELECT id, name, email, password FROM users WHERE email = $1', [email]);
    const user = dbRes.rows[0];
    if (!user) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });

    // bcrypt.compare expects hashed password in DB
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });

    // Create token payload (include minimal data)
    const token = jwt.sign({ id: user.id, name: user.name, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    // Set HttpOnly cookie
    const res = NextResponse.json({ success: true, user: { id: user.id, name: user.name, email: user.email } });
    res.cookies.set('token', token, {
      httpOnly: true,
      maxAge: TOKEN_MAX_AGE,
      path: '/',
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
    });

    return res;
  } catch (err: any) {
    console.error('Login handler error:', err);
    const detail = process.env.NODE_ENV === 'development' ? (err.message || String(err)) : undefined;
    return NextResponse.json({ error: 'Server error', detail }, { status: 500 });
  }
}