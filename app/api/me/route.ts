import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET!;

export async function GET(request: Request) {
  try {
    if (!JWT_SECRET) throw new Error('Missing JWT_SECRET');

    // Check Authorization header first
    const authHeader = request.headers.get('authorization') || '';
    let token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    // Fallback to cookie
    if (!token) {
      const cookie = request.headers.get('cookie') || '';
      token = cookie.split('; ').find(c => c.startsWith('token='))?.split('=')[1] || null;
    }

    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const payload = jwt.verify(token, JWT_SECRET) as any;
    return NextResponse.json({ success: true, user: payload });
  } catch (err: any) {
    console.error('Auth verification failed:', err);
    return NextResponse.json({ error: 'Unauthorized', detail: process.env.NODE_ENV === 'development' ? (err.message || String(err)) : undefined }, { status: 401 });
  }
}