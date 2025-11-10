import { NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

export async function GET(request: Request) {
  try {
    const cookieHeader = request.headers.get('cookie');
    const token = cookieHeader
      ?.split('; ')
      .find(c => c.startsWith('token='))
      ?.split('=')[1];

    if (!token)
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const decoded = jwt.verify(token, JWT_SECRET) as {
      id: number;
      name: string;
      email: string;
    };

    return NextResponse.json({ user: decoded });
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
}



