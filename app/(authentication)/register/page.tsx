// app/(auth)/register/page.tsx
'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || 'Something went wrong');
        return;
      }

      alert('Registration successful!');
      router.push('/login');
    } catch (err) {
      console.error(err);
      alert('Server error');
    }
  };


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
        <div className="mb-4 text-center">
          <Link href="/">
            <button className="text-[color:var(--primary)] hover:underline text-sm">
              ← Back to Home
            </button>
          </Link>
        </div>

        <h2 className="text-2xl font-bold mb-6 text-center text-[color:var(--primary)]">
          Register
        </h2>

        <form onSubmit={handleSubmit}>
          {/* Name Field */}
          <div className="mb-4">
            <label className="block text-[color:var(--primary)] font-medium mb-1">
              Full Name
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2"
              style={{ borderColor: 'var(--border)' }}
              placeholder="Enter your name"
              required
            />
          </div>

          {/* Email */}
          <div className="mb-4">
            <label className="block text-[color:var(--primary)] font-medium mb-1">
              Email
            </label>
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
            <label className="block text-[color:var(--primary)] font-medium mb-1">
              Password
            </label>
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

          {/* Confirm Password */}
          <div className="mb-4">
            <label className="block text-[color:var(--primary)] font-medium mb-1">
              Confirm Password
            </label>
            <input
              type={showPassword ? 'text' : 'password'}
              name="confirmPassword"
              value={formData.confirmPassword}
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
            <label htmlFor="showPassword" className="text-[color:var(--primary)]">
              Show Password
            </label>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full text-white py-2 rounded-lg transition-all"
            style={{ background: 'var(--destructive)' }}
          >
            Register
          </button>
        </form>

        <div className="mt-4 text-center">
          <Link href="/login">
            <button className="text-[color:var(--primary)] hover:underline">
              Already have an account? Login
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
