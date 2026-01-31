'use client'

import { useState, useEffect } from 'react'
import {
    Users,
    Calendar,
    Building2,
    TrendingUp,
    Clock,
    CheckCircle,
    XCircle,
    AlertCircle,
    BarChart3,
    PieChart,
} from 'lucide-react'
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart as RechartPieChart,
    Pie,
    Cell,
} from 'recharts'

interface Analytics {
    stats: {
        totalUsers: number
        totalClubs: number
        totalEvents: number
        totalResources: number
        activeEvents: number
        pendingEvents: number
        recentUsers: number
        eventRegistrations: number
        resourceBookings: number
    }
    charts: {
        eventsByStatus: Array<{ status: string; count: number }>
        clubsByType: Array<{ type: string; count: number }>
    }
    upcomingEvents: Array<{
        id: string
        title: string
        startDate: string
        venue: string
        _count: { registrations: number }
    }>
    recentActivity: Array<{
        id: string
        action: string
        entityType: string
        details?: string
        createdAt: string
        user: { firstName: string; lastName: string }
    }>
}

export default function AdminPage() {
    const [analytics, setAnalytics] = useState<Analytics | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const fetchAnalytics = async () => {
            const token = localStorage.getItem('token')
            if (!token) return

            try {
                const res = await fetch('/api/analytics', {
                    headers: { Authorization: `Bearer ${token}` }
                })

                if (!res.ok) {
                    const data = await res.json()
                    setError(data.error || 'Failed to load analytics')
                    return
                }

                const data = await res.json()
                setAnalytics(data)
            } catch (err) {
                setError('Failed to load analytics')
            } finally {
                setLoading(false)
            }
        }

        fetchAnalytics()
    }, [])

    const COLORS = ['#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444']

    const statusColors: Record<string, string> = {
        draft: '#64748b',
        pending: '#f59e0b',
        published: '#10b981',
        completed: '#06b6d4',
        cancelled: '#ef4444',
    }

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="h-8 bg-dark-700 rounded w-48 animate-pulse" />
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="card animate-pulse">
                            <div className="h-20 bg-dark-700 rounded" />
                        </div>
                    ))}
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {[1, 2].map(i => (
                        <div key={i} className="card animate-pulse">
                            <div className="h-64 bg-dark-700 rounded" />
                        </div>
                    ))}
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="card text-center py-16">
                <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                <h2 className="text-xl font-bold text-white mb-2">Access Denied</h2>
                <p className="text-dark-400">{error}</p>
            </div>
        )
    }

    if (!analytics) return null

    const stats = [
        {
            name: 'Total Users',
            value: analytics.stats.totalUsers,
            change: `+${analytics.stats.recentUsers} this month`,
            icon: Users,
            color: 'from-primary-500 to-primary-600',
        },
        {
            name: 'Total Events',
            value: analytics.stats.totalEvents,
            change: `${analytics.stats.activeEvents} active`,
            icon: Calendar,
            color: 'from-secondary-500 to-secondary-600',
        },
        {
            name: 'Active Clubs',
            value: analytics.stats.totalClubs,
            icon: Users,
            color: 'from-green-500 to-green-600',
        },
        {
            name: 'Resources',
            value: analytics.stats.totalResources,
            change: `${analytics.stats.resourceBookings} bookings`,
            icon: Building2,
            color: 'from-orange-500 to-orange-600',
        },
    ]

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
                <p className="text-dark-400 mt-1">Overview of campus management system</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat, index) => (
                    <div key={stat.name} className="card animate-in" style={{ animationDelay: `${index * 0.05}s` }}>
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-sm text-dark-400">{stat.name}</p>
                                <p className="text-3xl font-bold text-white mt-1">{stat.value}</p>
                                {stat.change && (
                                    <p className="text-sm text-green-400 mt-1 flex items-center gap-1">
                                        <TrendingUp className="w-4 h-4" />
                                        {stat.change}
                                    </p>
                                )}
                            </div>
                            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                                <stat.icon className="w-6 h-6 text-white" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Events by Status */}
                <div className="card">
                    <div className="flex items-center gap-2 mb-6">
                        <BarChart3 className="w-5 h-5 text-primary-400" />
                        <h2 className="text-lg font-semibold text-white">Events by Status</h2>
                    </div>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={analytics.charts.eventsByStatus}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                <XAxis
                                    dataKey="status"
                                    stroke="#64748b"
                                    tick={{ fill: '#94a3b8' }}
                                    axisLine={{ stroke: '#334155' }}
                                />
                                <YAxis
                                    stroke="#64748b"
                                    tick={{ fill: '#94a3b8' }}
                                    axisLine={{ stroke: '#334155' }}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#1e293b',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        borderRadius: '12px',
                                    }}
                                    labelStyle={{ color: '#fff' }}
                                />
                                <Bar
                                    dataKey="count"
                                    fill="#8b5cf6"
                                    radius={[4, 4, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Clubs by Type */}
                <div className="card">
                    <div className="flex items-center gap-2 mb-6">
                        <PieChart className="w-5 h-5 text-secondary-400" />
                        <h2 className="text-lg font-semibold text-white">Clubs by Type</h2>
                    </div>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <RechartPieChart>
                                <Pie
                                    data={analytics.charts.clubsByType}
                                    dataKey="count"
                                    nameKey="type"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={80}
                                    label={({ type, percent }) => `${type} ${(percent * 100).toFixed(0)}%`}
                                    labelLine={{ stroke: '#64748b' }}
                                >
                                    {analytics.charts.clubsByType.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#1e293b',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        borderRadius: '12px',
                                    }}
                                    labelStyle={{ color: '#fff' }}
                                />
                            </RechartPieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Bottom Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Upcoming Events */}
                <div className="card">
                    <h2 className="text-lg font-semibold text-white mb-4">Upcoming Events</h2>
                    <div className="space-y-3">
                        {analytics.upcomingEvents.length > 0 ? (
                            analytics.upcomingEvents.map((event) => (
                                <div
                                    key={event.id}
                                    className="flex items-center gap-4 p-3 rounded-xl bg-dark-700/50 hover:bg-dark-700 transition-colors"
                                >
                                    <div className="w-10 h-10 rounded-xl bg-primary-500/20 flex items-center justify-center flex-shrink-0">
                                        <Calendar className="w-5 h-5 text-primary-400" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-medium text-white truncate">{event.title}</h3>
                                        <p className="text-sm text-dark-400">
                                            {new Date(event.startDate).toLocaleDateString()} • {event.venue}
                                        </p>
                                    </div>
                                    <div className="text-sm text-dark-400">
                                        {event._count.registrations} registered
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="text-dark-400 text-center py-4">No upcoming events</p>
                        )}
                    </div>
                </div>

                {/* Pending Approvals */}
                <div className="card">
                    <h2 className="text-lg font-semibold text-white mb-4">Quick Stats</h2>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
                            <div className="flex items-center gap-3">
                                <Clock className="w-5 h-5 text-yellow-400" />
                                <span className="text-dark-300">Pending Events</span>
                            </div>
                            <span className="text-2xl font-bold text-yellow-400">{analytics.stats.pendingEvents}</span>
                        </div>
                        <div className="flex items-center justify-between p-4 rounded-xl bg-green-500/10 border border-green-500/20">
                            <div className="flex items-center gap-3">
                                <CheckCircle className="w-5 h-5 text-green-400" />
                                <span className="text-dark-300">Active Events</span>
                            </div>
                            <span className="text-2xl font-bold text-green-400">{analytics.stats.activeEvents}</span>
                        </div>
                        <div className="flex items-center justify-between p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
                            <div className="flex items-center gap-3">
                                <Users className="w-5 h-5 text-blue-400" />
                                <span className="text-dark-300">Event Registrations (30d)</span>
                            </div>
                            <span className="text-2xl font-bold text-blue-400">{analytics.stats.eventRegistrations}</span>
                        </div>
                        <div className="flex items-center justify-between p-4 rounded-xl bg-purple-500/10 border border-purple-500/20">
                            <div className="flex items-center gap-3">
                                <Building2 className="w-5 h-5 text-purple-400" />
                                <span className="text-dark-300">Resource Bookings (30d)</span>
                            </div>
                            <span className="text-2xl font-bold text-purple-400">{analytics.stats.resourceBookings}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
