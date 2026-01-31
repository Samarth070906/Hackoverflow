'use client'

import { useState } from 'react'
import {
    Bell,
    Moon,
    Shield,
    Smartphone,
    Check,
} from 'lucide-react'

export default function SettingsPage() {
    const [preferences, setPreferences] = useState({
        emailNotifs: true,
        pushNotifs: false,
        theme: 'dark',
        twoFactor: false,
    })

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-white">Settings</h1>
                <p className="text-dark-400 mt-1">Manage your application preferences</p>
            </div>

            {/* Notifications */}
            <div className="card space-y-6">
                <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                    <Bell className="w-5 h-5 text-primary-400" />
                    Notifications
                </h2>

                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="font-medium text-white">Email Notifications</p>
                            <p className="text-sm text-dark-400">Receive updates about your activities via email</p>
                        </div>
                        <button
                            onClick={() => setPreferences(p => ({ ...p, emailNotifs: !p.emailNotifs }))}
                            className={`w-12 h-6 rounded-full transition-colors relative ${preferences.emailNotifs ? 'bg-primary-600' : 'bg-dark-600'
                                }`}
                        >
                            <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${preferences.emailNotifs ? 'translate-x-6' : 'translate-x-0'
                                }`} />
                        </button>
                    </div>

                    <div className="flex items-center justify-between">
                        <div>
                            <p className="font-medium text-white">Push Notifications</p>
                            <p className="text-sm text-dark-400">Get real-time alerts on your device</p>
                        </div>
                        <button
                            onClick={() => setPreferences(p => ({ ...p, pushNotifs: !p.pushNotifs }))}
                            className={`w-12 h-6 rounded-full transition-colors relative ${preferences.pushNotifs ? 'bg-primary-600' : 'bg-dark-600'
                                }`}
                        >
                            <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${preferences.pushNotifs ? 'translate-x-6' : 'translate-x-0'
                                }`} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Appearance */}
            <div className="card space-y-6">
                <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                    <Moon className="w-5 h-5 text-secondary-400" />
                    Appearance
                </h2>

                <div className="grid grid-cols-3 gap-4">
                    <button
                        onClick={() => setPreferences(p => ({ ...p, theme: 'light' }))}
                        className={`p-4 rounded-xl border-2 transition-all ${preferences.theme === 'light'
                                ? 'border-primary-500 bg-primary-500/10'
                                : 'border-dark-700 hover:border-dark-600'
                            }`}
                    >
                        <div className="h-20 bg-white rounded-lg mb-2 shadow-sm" />
                        <p className="text-sm font-medium text-white">Light</p>
                    </button>
                    <button
                        onClick={() => setPreferences(p => ({ ...p, theme: 'dark' }))}
                        className={`p-4 rounded-xl border-2 transition-all ${preferences.theme === 'dark'
                                ? 'border-primary-500 bg-primary-500/10'
                                : 'border-dark-700 hover:border-dark-600'
                            }`}
                    >
                        <div className="h-20 bg-dark-900 rounded-lg mb-2" />
                        <p className="text-sm font-medium text-white">Dark</p>
                    </button>
                    <button
                        onClick={() => setPreferences(p => ({ ...p, theme: 'system' }))}
                        className={`p-4 rounded-xl border-2 transition-all ${preferences.theme === 'system'
                                ? 'border-primary-500 bg-primary-500/10'
                                : 'border-dark-700 hover:border-dark-600'
                            }`}
                    >
                        <div className="h-20 bg-gradient-to-br from-white to-dark-900 rounded-lg mb-2" />
                        <p className="text-sm font-medium text-white">System</p>
                    </button>
                </div>
            </div>

            {/* Security */}
            <div className="card space-y-6">
                <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                    <Shield className="w-5 h-5 text-green-400" />
                    Security
                </h2>

                <div className="flex items-center justify-between">
                    <div>
                        <p className="font-medium text-white">Two-Factor Authentication</p>
                        <p className="text-sm text-dark-400">Add an extra layer of security to your account</p>
                    </div>
                    <button
                        onClick={() => setPreferences(p => ({ ...p, twoFactor: !p.twoFactor }))}
                        className={`w-12 h-6 rounded-full transition-colors relative ${preferences.twoFactor ? 'bg-primary-600' : 'bg-dark-600'
                            }`}
                    >
                        <div className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${preferences.twoFactor ? 'translate-x-6' : 'translate-x-0'
                            }`} />
                    </button>
                </div>
            </div>
        </div>
    )
}
