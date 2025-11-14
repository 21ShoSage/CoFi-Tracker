import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import bcrypt from 'bcrypt';

export async function POST(req: Request) {
  const { token, password } = await req.json();

  // 1. Validate token
  const result = await pool.query(
    "SELECT * FROM password_resets WHERE token = $1 AND expires_at > NOW()",
    [token]
  );

  if (result.rows.length === 0) {
    return NextResponse.json(
      { error: "Invalid or expired token" },
      { status: 400 }
    );
  }

  const userId = result.rows[0].user_id;

  // 2. Hash new password
  const hashed = await bcrypt.hash(password, 10);

  // 3. Update user password
  await pool.query(
    "UPDATE users SET password = $1 WHERE id = $2",
    [hashed, userId]
  );

  // 4. Delete token after reset
  await pool.query("DELETE FROM password_resets WHERE token = $1", [token]);

  return NextResponse.json({
    success: true,
    message: "Password updated successfully"
  });
}
