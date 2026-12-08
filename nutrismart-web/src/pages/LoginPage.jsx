import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { authAPI } from '../services/api'
import toast from 'react-hot-toast'
import { Leaf, Eye, EyeOff, ArrowRight, Mail, Lock, User, Phone } from 'lucide-react'

function AuthLayout({ children, title, subtitle, image }) {
  return (
    <div className="min-h-screen flex">
      {/* Left panel - decorative */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-900 via-primary-800 to-emerald-900 relative overflow-hidden items-center justify-center p-12">
        <div className="absolute inset-0">
          <div className="absolute top-20 right-20 w-64 h-64 bg-primary-600/30 rounded-full blur-3xl" />
          <div className="absolute bottom-20 left-20 w-64 h-64 bg-emerald-600/30 rounded-full blur-3xl" />
        </div>
        <div className="relative text-center text-white max-w-md">
          <div className="text-8xl mb-8">{image}</div>
          <h2 className="text-3xl font-black mb-4 leading-tight">{title}</h2>
          <p className="text-primary-200 text-lg leading-relaxed">{subtitle}</p>
          <div className="flex justify-center gap-8 mt-12">
            {[
              { num: '500+', label: 'Recipes' },
              { num: 'AI', label: 'Powered' },
              { num: '10+', label: 'Conditions' },
            ].map((s, i) => (
              <div key={i} className="text-center">
                <div className="text-2xl font-black">{s.num}</div>
                <div className="text-xs text-primary-300">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* Right panel - form */}
      <div className="flex-1 flex items-center justify-center px-4 py-12 bg-gray-50">
        {children}
      </div>
    </div>
  )
}

export function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [showPw, setShowPw] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.email || !form.password) { toast.error('Please fill all fields'); return }
    setLoading(true)
    try {
      const res = await authAPI.login(form)
      const { token, ...userData } = res.data.data
      login(userData, token)
      toast.success(`Welcome back, ${userData.name}! 👋`)
      navigate(userData.hasProfile ? '/dashboard' : '/profile-setup')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid email or password')
    } finally { setLoading(false) }
  }

  return (
    <AuthLayout
      image="🥗"
      title="Welcome back to NutriSmart"
      subtitle="Your AI-powered nutrition companion is ready with personalized recipes and meal plans.">
      <div className="w-full max-w-md">
        {/* Logo for mobile */}
        <div className="lg:hidden flex items-center gap-2.5 mb-8 justify-center">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-emerald-600 rounded-xl flex items-center justify-center">
            <Leaf className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold">Nutri<span className="text-primary-600">Smart</span></span>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-black text-gray-900 mb-2">Sign in</h1>
          <p className="text-gray-500">Continue your health journey</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="label">Email address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input type="email" required className="input pl-10"
                placeholder="you@email.com" value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })} />
            </div>
          </div>

          <div>
            <label className="label">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input type={showPw ? 'text' : 'password'} required className="input pl-10 pr-12"
                placeholder="••••••••" value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })} />
              <button type="button" onClick={() => setShowPw(!showPw)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading}
            className="btn-primary w-full justify-center py-3.5 text-base">
            {loading ? (
              <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Signing in...</>
            ) : (
              <>Sign In <ArrowRight className="h-4 w-4" /></>
            )}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Don't have an account?{' '}
          <Link to="/register" className="text-primary-600 font-semibold hover:text-primary-700">
            Create one free →
          </Link>
        </p>

        {/* Demo credentials hint */}
        <div className="mt-6 p-4 bg-primary-50 rounded-xl border border-primary-100">
          <p className="text-xs text-primary-700 font-medium text-center">
            🚀 New here? <Link to="/register" className="underline font-bold">Register first</Link> — it's completely free!
          </p>
        </div>
      </div>
    </AuthLayout>
  )
}

export function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' })
  const [loading, setLoading] = useState(false)
  const [showPw, setShowPw] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return }
    setLoading(true)
    try {
      const res = await authAPI.register(form)
      const { token, ...userData } = res.data.data
      login(userData, token)
      toast.success('Account created! Let\'s personalize your experience 🎉')
      navigate('/profile-setup')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally { setLoading(false) }
  }

  return (
    <AuthLayout
      image="🌱"
      title="Start your health journey today"
      subtitle="Get personalized recipes, AI meal planning, and nutrition tracking — all in one platform.">
      <div className="w-full max-w-md">
        <div className="lg:hidden flex items-center gap-2.5 mb-8 justify-center">
          <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-emerald-600 rounded-xl flex items-center justify-center">
            <Leaf className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold">Nutri<span className="text-primary-600">Smart</span></span>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-black text-gray-900 mb-2">Create account</h1>
          <p className="text-gray-500">Free forever, no credit card needed</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Full Name</label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input type="text" required className="input pl-10"
                placeholder="Your full name" value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })} />
            </div>
          </div>

          <div>
            <label className="label">Email address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input type="email" required className="input pl-10"
                placeholder="you@email.com" value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })} />
            </div>
          </div>

          <div>
            <label className="label">Phone <span className="text-gray-400 font-normal">(optional)</span></label>
            <div className="relative">
              <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input type="tel" className="input pl-10"
                placeholder="9876543210" value={form.phone}
                onChange={e => setForm({ ...form, phone: e.target.value })} />
            </div>
          </div>

          <div>
            <label className="label">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input type={showPw ? 'text' : 'password'} required minLength={6}
                className="input pl-10 pr-12"
                placeholder="Min 6 characters" value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })} />
              <button type="button" onClick={() => setShowPw(!showPw)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Password strength indicator */}
          {form.password && (
            <div className="flex gap-1.5">
              {[...Array(4)].map((_, i) => (
                <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${
                  form.password.length >= (i + 1) * 3
                    ? i < 2 ? 'bg-red-400' : i < 3 ? 'bg-amber-400' : 'bg-green-500'
                    : 'bg-gray-200'
                }`} />
              ))}
            </div>
          )}

          <button type="submit" disabled={loading}
            className="btn-primary w-full justify-center py-3.5 text-base mt-2">
            {loading ? (
              <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Creating account...</>
            ) : (
              <>Create Free Account <ArrowRight className="h-4 w-4" /></>
            )}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-primary-600 font-semibold hover:text-primary-700">
            Sign in →
          </Link>
        </p>
      </div>
    </AuthLayout>
  )
}

export default LoginPage
