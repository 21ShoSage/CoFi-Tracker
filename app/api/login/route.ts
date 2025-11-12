import { NextResponse } from 'next/server'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import pool from '@/lib/db'

export async function POST(request: Request) {
  try {
    // Quick guard: make sure the database URL is configured
    if (!process.env.DATABASE_URL) {
      console.error('DATABASE_URL is not set')
      return NextResponse.json({ error: 'Server misconfiguration: DATABASE_URL not set' }, { status: 500 })
    }

    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }

    // Look for the user in the database
    const res = await pool.query('SELECT id, email, password FROM users WHERE email = $1', [email]);
    const user = res.rows[0];

    if (!user) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    // Compare plain text password with hashed one
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    // Success — you can add a JWT or session cookie here
    return NextResponse.json({
      success: true,
      user: { id: user.id, email: user.email },
    });
  } catch (err: any) {
    // Log full error to server console for diagnosis
    console.error('Login handler error:', err && (err.stack || err.message || err));

    // In development return a bit more detail to help debugging
    const devDetail = process.env.NODE_ENV === 'development' ? (err && (err.message || String(err))) : undefined

    return NextResponse.json(
      { error: 'Server error', detail: devDetail },
      { status: 500 }
    );
  }
}