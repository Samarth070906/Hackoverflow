'use client'

import { useState, useEffect } from 'react'
import {
    Bell,
    Check,
    Calendar,
    MessageSquare,
    Info,
    AlertCircle,
} from 'lucide-react'
import { format } from 'date-fns'

interface Notification {
    id: string
    title: string
    message: string
    type: string
    isRead: boolean
    createdAt: string
    link?: string
}

export default function NotificationsPage() {
    const [notifications, setNotifications] = useState<Notification[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchNotifications()
    }, [])

    const fetchNotifications = async () => {
        const token = localStorage.getItem('token')
        if (!token) return

        try {
            const res = await fetch('/api/notifications', {
                headers: { Authorization: `Bearer ${token}` }
            })
            const data = await res.json()
            setNotifications(data.notifications || [])
        } catch (error) {
            console.error('Failed to fetch notifications:', error)
        } finally {
            setLoading(false)
        }
    }

    const markAllAsRead = async () => {
        const token = localStorage.getItem('token')
        if (!token) return

        try {
            await fetch('/api/notifications', {
                method: 'PUT',
                headers: { Authorization: `Bearer ${token}` }
            })

            setNotifications(prev => prev.map(n => ({ ...n, isRead: true })))
        } catch (error) {
            console.error('Failed to mark all as read:', error)
        }
    }

    const getIcon = (type: string) => {
        switch (type) {
            case 'event': return <Calendar className="w-5 h-5 text-primary-400" />
            case 'message': return <MessageSquare className="w-5 h-5 text-blue-400" />
            case 'alert': return <AlertCircle className="w-5 h-5 text-red-400" />
            default: return <Info className="w-5 h-5 text-dark-400" />
        }
    }

    if (loading) {
        return (
            <div className="max-w-3xl mx-auto space-y-4 animate-pulse">
                {[1, 2, 3, 4].map(i => (
                    <div key={i} className="h-24 bg-dark-700 rounded-2xl" />
                ))}
            </div>
        )
    }

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white">Notifications</h1>
                    <p className="text-dark-400 mt-1">Stay updated with your activities</p>
                </div>
                {notifications.some(n => !n.isRead) && (
                    <button
                        onClick={markAllAsRead}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-dark-700 text-dark-300 hover:bg-dark-600 hover:text-white transition-colors"
                    >
                        <Check className="w-4 h-4" />
                        Mark all read
                    </button>
                )}
            </div>

            <div className="space-y-4">
                {notifications.length > 0 ? (
                    notifications.map(notification => (
                        <div
                            key={notification.id}
                            className={`card flex gap-4 transition-colors ${!notification.isRead ? 'bg-dark-700/50 border-l-4 border-l-primary-500' : ''
                                }`}
                        >
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${!notification.isRead ? 'bg-dark-700' : 'bg-dark-800'
                                }`}>
                                {getIcon(notification.type)}
                            </div>

                            <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-4">
                                    <h3 className={`font-medium ${!notification.isRead ? 'text-white' : 'text-dark-300'}`}>
                                        {notification.title}
                                    </h3>
                                    <span className="text-xs text-dark-500 whitespace-nowrap">
                                        {format(new Date(notification.createdAt), 'MMM d, h:mm a')}
                                    </span>
                                </div>
                                <p className="text-dark-400 mt-1 text-sm">{notification.message}</p>
                                {notification.link && (
                                    <div className="mt-2">
                                        <a href={notification.link} className="text-sm text-primary-400 hover:underline">
                                            View details
                                        </a>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="card text-center py-16">
                        <Bell className="w-16 h-16 text-dark-500 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-white mb-2">No notifications</h3>
                        <p className="text-dark-400">
                            You're all caught up!
                        </p>
                    </div>
                )}
            </div>
        </div>
    )
}
