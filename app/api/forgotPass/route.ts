import { NextResponse } from 'next/server'
import pool from '@/lib/db'
import jwt from 'jsonwebtoken'
import nodemailer from 'nodemailer'

const JWT_SECRET = process.env.JWT_SECRET!

export async function POST(request: Request) {
  try {
    const { email } = await request.json()

    // Validate email
    if (!email || !email.includes('@')) {
      return NextResponse.json(
        { success: false, message: 'Invalid email address.' },
        { status: 400 }
      )
    }

    // Check environment variables
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      console.error('Missing EMAIL_USER or EMAIL_PASS environment variables')
      return NextResponse.json(
        { success: false, message: 'Email service not configured.' },
        { status: 500 }
      )
    }

    if (!process.env.JWT_SECRET) {
      console.error('Missing JWT_SECRET environment variable')
      return NextResponse.json(
        { success: false, message: 'Server configuration error.' },
        { status: 500 }
      )
    }

    // Find user
    const res = await pool.query('SELECT id, name FROM users WHERE email = $1', [email])
    if (res.rowCount === 0) {
      return NextResponse.json(
        { success: false, message: 'Email not found.' },
        { status: 404 }
      )
    }

    const user = res.rows[0]

    // Generate token
    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '15m' })

    // Save token in DB
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000)
    await pool.query(
      'INSERT INTO password_resets (user_id, token, expires_at) VALUES ($1, $2, $3)',
      [user.id, token, expiresAt]
    )

    // Configure nodemailer with Gmail
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false, // Use TLS
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS, // This must be an App Password, not your regular Gmail password
      },
    })

    // Verify transporter configuration
    try {
      await transporter.verify()
      console.log('Email transporter verified successfully')
    } catch (error) {
      console.error('Email transporter verification failed:', error)
      return NextResponse.json(
        { success: false, message: 'Email service unavailable. Please try again later.' },
        { status: 500 }
      )
    }

    const resetLink = `${process.env.NEXT_PUBLIC_BASE_URL}/resetPassword?token=${token}`

    // Send email
    await transporter.sendMail({
      from: `"Your App" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Password Reset Request',
      html: `
        <p>Hello ${user.name || 'User'},</p>
        <p>You requested to reset your password. Click below to reset it:</p>
        <p><a href="${resetLink}" target="_blank">${resetLink}</a></p>
        <p>This link will expire in 15 minutes.</p>
        <p>If you didn't request this, please ignore this email.</p>
      `,
    })

    // In development/testing, optionally return the token in the response so the flow
    // can be tested without sending/receiving email. Set SHOW_RESET_TOKEN=true in env to enable.
    if (process.env.SHOW_RESET_TOKEN === 'true') {
      return NextResponse.json({ success: true, message: 'Reset link sent!', token })
    }

    return NextResponse.json({ success: true, message: 'Reset link sent!' })
  } catch (err) {
    console.error('Forgot password error:', err)
    
    // More specific error messages
    if (err instanceof Error) {
      console.error('Error message:', err.message)
      console.error('Error stack:', err.stack)
    }
    
    return NextResponse.json(
      { success: false, message: 'Something went wrong. Please try again later.' },
      { status: 500 }
    )
  }
}