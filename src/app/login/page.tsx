'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Eye, EyeOff, Mail, Lock, Building2, ArrowRight } from 'lucide-react'

export default function LoginPage() {
    const router = useRouter()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            })

            const data = await res.json()

            if (!res.ok) {
                setError(data.error || 'Login failed')
                return
            }

            localStorage.setItem('token', data.token)
            router.push('/dashboard')
        } catch (err) {
            setError('An error occurred. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex">
            {/* Left side - Form */}
            <div className="flex-1 flex items-center justify-center p-8">
                <div className="w-full max-w-md">
                    {/* Logo */}
                    <div className="flex items-center gap-3 mb-8">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center shadow-lg shadow-primary-500/30">
                            <Building2 className="w-7 h-7 text-white" />
                        </div>
                        <span className="text-2xl font-bold gradient-text">Campus Hub</span>
                    </div>

                    <h1 className="text-3xl font-bold text-white mb-2">Welcome back</h1>
                    <p className="text-dark-400 mb-8">Sign in to access your dashboard</p>

                    {error && (
                        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-sm font-medium text-dark-300 mb-2">Email</label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="input-field pl-12"
                                    placeholder="you@campus.edu"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-dark-300 mb-2">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="input-field pl-12 pr-12"
                                    placeholder="••••••••"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-dark-400 hover:text-white transition-colors"
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        <div className="flex items-center justify-between">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    className="w-4 h-4 rounded border-dark-600 bg-dark-800 text-primary-500 focus:ring-primary-500/50"
                                />
                                <span className="text-sm text-dark-400">Remember me</span>
                            </label>
                            <Link href="/forgot-password" className="text-sm text-primary-400 hover:text-primary-300 transition-colors">
                                Forgot password?
                            </Link>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : (
                                <>
                                    Sign In
                                    <ArrowRight className="w-5 h-5" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-dark-400">
                            Don't have an account?{' '}
                            <Link href="/register" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
                                Sign up
                            </Link>
                        </p>
                    </div>

                    {/* Demo accounts */}
                    <div className="mt-8 p-4 glass-light rounded-xl">
                        <p className="text-xs font-semibold text-dark-400 uppercase tracking-wider mb-3">Demo Accounts</p>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between text-dark-300">
                                <span>Admin:</span>
                                <span className="font-mono text-primary-400">admin@campus.edu / admin123</span>
                            </div>
                            <div className="flex justify-between text-dark-300">
                                <span>Organizer:</span>
                                <span className="font-mono text-primary-400">john.doe@campus.edu / organizer123</span>
                            </div>
                            <div className="flex justify-between text-dark-300">
                                <span>Student:</span>
                                <span className="font-mono text-primary-400">student1@campus.edu / user123</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right side - Image/Branding */}
            <div className="hidden lg:flex flex-1 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-primary-600/20 to-secondary-600/20" />
                <div className="absolute inset-0" style={{
                    backgroundImage: 'url(https://images.unsplash.com/photo-1562774053-701939374585?w=1200)',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    opacity: 0.3
                }} />
                <div className="relative z-10 flex flex-col justify-center p-12 text-white">
                    <h2 className="text-4xl font-bold mb-4">
                        Unified Campus<br />
                        <span className="gradient-text">Management System</span>
                    </h2>
                    <p className="text-lg text-dark-200 max-w-md">
                        Streamline your campus life with integrated event management, resource booking, and club activities all in one place.
                    </p>

                    <div className="mt-12 grid grid-cols-2 gap-6">
                        <div className="glass-light rounded-xl p-4">
                            <p className="text-3xl font-bold gradient-text">500+</p>
                            <p className="text-sm text-dark-300">Events Hosted</p>
                        </div>
                        <div className="glass-light rounded-xl p-4">
                            <p className="text-3xl font-bold gradient-text">50+</p>
                            <p className="text-sm text-dark-300">Active Clubs</p>
                        </div>
                        <div className="glass-light rounded-xl p-4">
                            <p className="text-3xl font-bold gradient-text">5000+</p>
                            <p className="text-sm text-dark-300">Students</p>
                        </div>
                        <div className="glass-light rounded-xl p-4">
                            <p className="text-3xl font-bold gradient-text">100+</p>
                            <p className="text-sm text-dark-300">Resources</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
