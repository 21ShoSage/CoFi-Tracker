"use client"

import { useState, useEffect } from 'react'
import Link from 'next/link'

export default function ResetPasswordPage() {
  const [token, setToken] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    // read token from URL client-side to avoid SSR warnings
    try {
      const params = new URLSearchParams(window.location.search)
      setToken(params.get('token') || '')
    } catch {
      setToken('')
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    try {
      const res = await fetch('/api/resetPass', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      })
      const data = await res.json()

      if (data.success) {
        setSubmitted(true)
      } else {
        setError(data.message)
      }
    } catch {
      setError('Something went wrong. Please try again.')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[color:var(--background)]">
      <div
        className="p-8 rounded-xl shadow-lg w-full max-w-md border-t-4"
        style={{
          background: 'var(--card)',
          borderTopColor: 'var(--destructive)',
          borderColor: 'var(--border)',
        }}
      >
        <h2 className="text-2xl font-bold mb-6 text-center text-[color:var(--primary)]">
          Reset Password
        </h2>

        {submitted ? (
          <div className="text-center">
            <div
              className="mb-4 p-4 rounded-lg"
              style={{
                backgroundColor: 'rgba(72, 187, 120, 0.1)',
                borderColor: 'rgba(72, 187, 120, 0.3)',
                borderStyle: 'solid',
                borderWidth: '1px',
              }}
            >
              <p style={{ color: '#48bb78' }}>Password reset successfully!</p>
            </div>
            <Link href="/login">
              <button className="text-[color:var(--primary)] hover:text-[color:var(--destructive)] underline">
                Back to Login
              </button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {error && (
              <div
                className="mb-4 p-2 rounded text-sm"
                style={{
                  backgroundColor: 'rgba(248, 113, 113, 0.1)',
                  borderColor: 'rgba(248, 113, 113, 0.3)',
                  borderStyle: 'solid',
                  borderWidth: '1px',
                  color: '#f87171',
                }}
              >
                {error}
              </div>
            )}

            <div className="mb-4">
              <label className="block text-[color:var(--primary)] font-medium mb-1">
                New Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2"
                style={{ borderColor: 'var(--border)' }}
              />
            </div>

            <div className="mb-4">
              <label className="block text-[color:var(--primary)] font-medium mb-1">
                Confirm Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2"
                style={{ borderColor: 'var(--border)' }}
              />
            </div>

            <button
              type="submit"
              className="w-full text-white py-2 rounded-lg transition-all"
              style={{ background: 'var(--destructive)' }}
            >
              Reset Password
            </button>

            <div className="mt-4 text-center">
              <Link href="/login">
                <button className="text-[color:var(--primary)] hover:text-[color:var(--destructive)] underline">
                  Back to Login
                </button>
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
