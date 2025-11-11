// app/(auth)/login/page.tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  try {
    const res = await fetch('/api/login', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.error || 'Login failed');
      return;
    }

    router.push('/budget');
  } catch (err) {
    console.error(err);
    alert('Something went wrong. Please try again.');
  }
};


  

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
          Login
        </h2>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          {/* Email */}
          <div className="mb-4">
            <label className="block text-[#671E1E] font-medium mb-1">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2"
              style={{ borderColor: 'var(--border)' }}
              required
            />
          </div>

          {/* Password */}
          <div className="mb-4">
            <label className="block text-[#671E1E] font-medium mb-1">Password</label>
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              value={formData.password}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2"
              style={{ borderColor: 'var(--border)' }}
              required
            />
          </div>

          {/* Show Password */}
          <div className="mb-4 flex items-center">
            <input
              type="checkbox"
              id="showPassword"
              checked={showPassword}
              onChange={() => setShowPassword(!showPassword)}
              className="mr-2"
              style={{ accentColor: 'var(--destructive)' }}
            />
            <label htmlFor="showPassword" className="text-[#671E1E]">
              Show Password
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full text-white py-2 rounded-lg transition-all"
            style={{ background: 'var(--destructive)' }}
          >
            Login
          </button>
        </form>

        {/* Mode Switch */}
        <div className="mt-4 text-center space-y-2">
          <Link href="/forgotPassword">
            <button className="text-[#671E1E] hover:text-[#8B0000] underline block w-full">
              Forgot Password?
            </button>
          </Link>
          <Link href="/register">
            <button className="text-[#671E1E] hover:text-[#8B0000] underline block w-full">
              Don't have an account? Register
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}