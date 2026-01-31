'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Sidebar from '@/components/layout/Sidebar'
import Header from '@/components/layout/Header'

interface DashboardLayoutProps {
    children: React.ReactNode
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
    const router = useRouter()
    const [user, setUser] = useState<any>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const token = localStorage.getItem('token')
        if (!token) {
            router.push('/login')
            return
        }

        // Fetch current user
        fetch('/api/auth/me', {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        })
            .then(res => res.json())
            .then(data => {
                if (data.user) {
                    setUser(data.user)
                } else {
                    localStorage.removeItem('token')
                    router.push('/login')
                }
            })
            .catch(() => {
                localStorage.removeItem('token')
                router.push('/login')
            })
            .finally(() => setLoading(false))
    }, [router])

    const handleLogout = () => {
        localStorage.removeItem('token')
        router.push('/login')
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    <p className="text-dark-400">Loading...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen">
            <Sidebar user={user} onLogout={handleLogout} />

            <div className="lg:pl-64">
                <Header user={user} />

                <main className="p-4 lg:p-8">
                    {children}
                </main>
            </div>
        </div>
    )
}
