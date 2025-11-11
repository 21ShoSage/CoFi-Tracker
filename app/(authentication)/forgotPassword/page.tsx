'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault()
  try {
    const res = await fetch('/api/forgotPass', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    })

    const data = await res.json()
    if (data.success) {
      setSubmitted(true)
    } else {
      alert(data.message)
    }
  } catch {
    alert('Something went wrong. Please try again.')
  }
}


  return (
    <div className="min-h-screen flex items-center justify-center bg-[color:var(--background)]">
      <div className="p-8 rounded-xl shadow-lg w-full max-w-md border-t-4" style={{ background: 'var(--card)', borderTopColor: 'var(--destructive)', borderColor: 'var(--border)' }}>
        {/* Back to Home */}
        <div className="mb-4 text-center">
          <Link href="/">
            <button className="text-[#671E1E] hover:underline text-sm">
              ← Back to Home
            </button>
          </Link>
        </div>

        {/* Title */}
        <h2 className="text-2xl font-bold mb-6 text-center text-[color:var(--primary)]">
          Forgot Password
        </h2>

        {submitted ? (
          <div className="text-center">
            <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-green-800">
                Reset link sent! Check your email.
              </p>
            </div>
            <Link href="/login">
              <button className="text-[#671E1E] hover:text-[#8B0000] underline">
                Back to Login
              </button>
            </Link>
          </div>
        ) : (
          <>
            {/* Form */}
            <form onSubmit={handleSubmit}>
              <div className="mb-4">
                <label className="block text-[#671E1E] font-medium mb-1">
                  Enter your email
                </label>
                <input
                  type="email"
                  name="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2"
                  style={{ borderColor: 'var(--border)' }}
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full text-white py-2 rounded-lg transition-all"
                style={{ background: 'var(--destructive)' }}
              >
                Send Reset Link
              </button>
            </form>

            {/* Mode Switch */}
            <div className="mt-4 text-center">
              <Link href="/login">
                <button className="text-[#671E1E] hover:text-[#8B0000] underline">
                  Back to Login
                </button>
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}