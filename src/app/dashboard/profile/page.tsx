'use client'

import { useState, useEffect } from 'react'
import {
    User,
    Mail,
    Phone,
    BookOpen,
    GraduationCap,
    Save,
    Camera,
    Loader2,
    CheckCircle,
    AlertCircle,
} from 'lucide-react'

interface UserProfile {
    id: string
    firstName: string
    lastName: string
    email: string
    department?: string
    yearOfStudy?: number
    profilePictureUrl?: string
    phone?: string
    bio?: string
    role: string
}

export default function ProfilePage() {
    const [profile, setProfile] = useState<UserProfile | null>(null)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

    useEffect(() => {
        fetchProfile()
    }, [])

    const fetchProfile = async () => {
        const token = localStorage.getItem('token')
        if (!token) return

        try {
            const res = await fetch('/api/auth/me', {
                headers: { Authorization: `Bearer ${token}` }
            })
            const data = await res.json()
            if (res.ok) {
                setProfile(data.user)
            }
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!profile) return

        setSaving(true)
        setMessage(null)

        const token = localStorage.getItem('token')
        try {
            const res = await fetch('/api/auth/me', {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    firstName: profile.firstName,
                    lastName: profile.lastName,
                    phone: profile.phone,
                    bio: profile.bio,
                    department: profile.department,
                    yearOfStudy: profile.yearOfStudy,
                })
            })

            const data = await res.json()

            if (res.ok) {
                setProfile(data.user)
                setMessage({ type: 'success', text: 'Profile updated successfully' })
            } else {
                setMessage({ type: 'error', text: data.error || 'Failed to update profile' })
            }
        } catch (err) {
            setMessage({ type: 'error', text: 'An error occurred' })
        } finally {
            setSaving(false)
        }
    }

    if (loading) {
        return (
            <div className="max-w-4xl mx-auto p-6 space-y-8 animate-pulse">
                <div className="h-48 bg-dark-700 rounded-2xl" />
                <div className="space-y-4">
                    <div className="h-12 bg-dark-700 rounded w-full" />
                    <div className="h-12 bg-dark-700 rounded w-full" />
                    <div className="h-24 bg-dark-700 rounded w-full" />
                </div>
            </div>
        )
    }

    if (!profile) return null

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-white">My Profile</h1>
                <p className="text-dark-400 mt-1">Manage your personal information</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Profile Header */}
                <div className="card text-center relative overflow-visible mt-16 pt-16">
                    <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-r from-primary-600 to-secondary-600 rounded-t-2xl -mt-16" />

                    <div className="absolute top-16 left-1/2 -translate-x-1/2 -translate-y-1/2">
                        <div className="relative group">
                            <div className="w-32 h-32 rounded-full border-4 border-dark-900 bg-dark-800 overflow-hidden shadow-xl">
                                {profile.profilePictureUrl ? (
                                    <img src={profile.profilePictureUrl} alt="" className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-4xl font-bold text-dark-500">
                                        {profile.firstName[0]}
                                    </div>
                                )}
                            </div>
                            <button
                                type="button"
                                className="absolute bottom-0 right-0 p-2 bg-primary-500 text-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-1/4 translate-y-1/4"
                            >
                                <Camera className="w-5 h-5" />
                            </button>
                        </div>
                    </div>

                    <h2 className="text-2xl font-bold text-white mb-1">
                        {profile.firstName} {profile.lastName}
                    </h2>
                    <p className="text-dark-400 capitalize">{profile.role}</p>

                    <div className="flex items-center justify-center gap-4 mt-6">
                        <div className="px-4 py-2 rounded-xl bg-dark-700/50">
                            <span className="block text-2xl font-bold text-white">0</span>
                            <span className="text-xs text-dark-400">Events</span>
                        </div>
                        <div className="px-4 py-2 rounded-xl bg-dark-700/50">
                            <span className="block text-2xl font-bold text-white">0</span>
                            <span className="text-xs text-dark-400">Clubs</span>
                        </div>
                    </div>
                </div>

                {/* Message Alert */}
                {message && (
                    <div className={`p-4 rounded-xl flex items-center gap-3 animate-in ${message.type === 'success' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                        }`}>
                        {message.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                        {message.text}
                    </div>
                )}

                {/* Edit Form */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="card space-y-6">
                        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                            <User className="w-5 h-5 text-primary-400" />
                            Personal Info
                        </h3>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-dark-300">First Name</label>
                                <input
                                    type="text"
                                    value={profile.firstName}
                                    onChange={e => setProfile({ ...profile, firstName: e.target.value })}
                                    className="input-field"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-dark-300">Last Name</label>
                                <input
                                    type="text"
                                    value={profile.lastName}
                                    onChange={e => setProfile({ ...profile, lastName: e.target.value })}
                                    className="input-field"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-dark-300">Email</label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
                                <input
                                    type="email"
                                    value={profile.email}
                                    disabled
                                    className="input-field pl-12 opacity-50 cursor-not-allowed"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-dark-300">Phone</label>
                            <div className="relative">
                                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
                                <input
                                    type="tel"
                                    value={profile.phone || ''}
                                    onChange={e => setProfile({ ...profile, phone: e.target.value })}
                                    placeholder="+1 234 567 8900"
                                    className="input-field pl-12"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-dark-300">Bio</label>
                            <textarea
                                value={profile.bio || ''}
                                onChange={e => setProfile({ ...profile, bio: e.target.value })}
                                placeholder="Tell us about yourself..."
                                className="input-field min-h-32 resize-none"
                            />
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="card space-y-6">
                            <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                                <GraduationCap className="w-5 h-5 text-secondary-400" />
                                Academic Info
                            </h3>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-dark-300">Department</label>
                                <div className="relative">
                                    <BookOpen className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
                                    <input
                                        type="text"
                                        value={profile.department || ''}
                                        onChange={e => setProfile({ ...profile, department: e.target.value })}
                                        placeholder="e.g. Computer Science"
                                        className="input-field pl-12"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-dark-300">Year of Study</label>
                                <select
                                    value={profile.yearOfStudy || ''}
                                    onChange={e => setProfile({ ...profile, yearOfStudy: parseInt(e.target.value) })}
                                    className="input-field appearance-none cursor-pointer"
                                >
                                    <option value="">Select Year</option>
                                    {[1, 2, 3, 4, 5].map(year => (
                                        <option key={year} value={year}>Year {year}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="flex justify-end pt-4">
                            <button
                                type="submit"
                                disabled={saving}
                                className="btn-primary w-full md:w-auto flex items-center justify-center gap-2"
                            >
                                {saving ? (
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                ) : (
                                    <Save className="w-5 h-5" />
                                )}
                                Save Changes
                            </button>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    )
}
