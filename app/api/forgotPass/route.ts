import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import crypto from 'crypto';
import nodemailer from 'nodemailer';

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    // 1. Check user
    const result = await pool.query(
      "SELECT id FROM users WHERE email = $1",
      [email]
    );

    const rows = result.rows;
    if (rows.length === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const userId = rows[0].id;

    // 2. Generate reset token
    const token = crypto.randomBytes(32).toString('hex');

    // 3. Store token in DB
    const expiresAt = new Date(Date.now() + 3600 * 1000); // 1 hour
    await pool.query(
      "INSERT INTO password_resets (user_id, token, expires_at) VALUES ($1, $2, $3)",
      [userId, token, expiresAt]
    );

    // 4. Configure transporter safely
    const port = Number(process.env.SMTP_PORT || 587);
    const secure = port === 465; // true for 465, false for others

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
      requireTLS: !secure, // use STARTTLS if not secure
    });

    // 5. Construct reset URL
    const resetUrl = `${process.env.NEXTAUTH_URL}/resetPassword?token=${token}`;

    // 6. Send email
    await transporter.sendMail({
      from: `"CoFi-Tracker" <${process.env.SMTP_USER}>`,
      to: email,
      subject: "Password Reset Request",
      html: `
        <p>You requested a password reset. Click the link below to reset your password:</p>
        <a href="${resetUrl}">${resetUrl}</a>
        <p>This link expires in 1 hour.</p>
      `,
    });

    return NextResponse.json({
      success: true,
      message: 'Password reset email sent',
    });

  } catch (error) {
    console.error('Forgot password error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
