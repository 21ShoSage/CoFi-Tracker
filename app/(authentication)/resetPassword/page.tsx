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
    // read token from URL client-side to avoid SSR hooks warnings
    try {
      const params = new URLSearchParams(window.location.search)
      setToken(params.get('token') || '')
    } catch (e) {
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
      <div className="p-8 rounded-xl shadow-lg w-full max-w-md border-t-4" style={{ background: 'var(--card)', borderTopColor: 'var(--destructive)', borderColor: 'var(--border)' }}>
        <h2 className="text-2xl font-bold mb-6 text-center text-[#671E1E]">
          Reset Password
        </h2>

        {submitted ? (
          <div className="text-center">
            <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-green-800">Password reset successfully!</p>
            </div>
            <Link href="/login">
              <button className="text-[#671E1E] hover:text-[#8B0000] underline">
                Back to Login
              </button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {error && (
              <div className="mb-4 p-2 bg-red-50 border border-red-200 rounded text-red-800 text-sm">
                {error}
              </div>
            )}

            <div className="mb-4">
              <label className="block text-[#671E1E] font-medium mb-1">
                New Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFD700]"
              />
            </div>

            <div className="mb-4">
              <label className="block text-[#671E1E] font-medium mb-1">
                Confirm Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FFD700]"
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
                <button className="text-[#671E1E] hover:text-[#8B0000] underline">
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
