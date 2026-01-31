'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Bell, Search, Plus, ChevronDown, User } from 'lucide-react'

interface HeaderProps {
    user: any
}

export default function Header({ user }: HeaderProps) {
    const [showNotifications, setShowNotifications] = useState(false)
    const [showUserMenu, setShowUserMenu] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')

    const notifications = [
        { id: 1, title: 'Event Approved', message: 'Your hackathon event has been approved', time: '5m ago', read: false },
        { id: 2, title: 'New Registration', message: '15 new registrations for Web Dev Workshop', time: '1h ago', read: false },
        { id: 3, title: 'Booking Confirmed', message: 'Seminar Hall 1 booked for tomorrow', time: '2h ago', read: true },
    ]

    const unreadCount = notifications.filter(n => !n.read).length

    return (
        <header className="sticky top-0 z-30 glass border-b border-white/10">
            <div className="flex items-center justify-between h-16 px-4 lg:px-8">
                {/* Search */}
                <div className="flex-1 max-w-xl">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
                        <input
                            type="text"
                            placeholder="Search events, clubs, resources..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-dark-800/50 border border-dark-600 rounded-xl text-white placeholder-dark-400 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 transition-all"
                        />
                    </div>
                </div>

                {/* Right side */}
                <div className="flex items-center gap-4 ml-4">
                    {/* Quick create button */}
                    {(user?.role === 'admin' || user?.role === 'organizer') && (
                        <Link
                            href="/dashboard/events/create"
                            className="hidden sm:flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 text-white text-sm font-medium rounded-xl shadow-lg shadow-primary-500/25 transition-all hover:shadow-primary-500/40"
                        >
                            <Plus className="w-4 h-4" />
                            Create Event
                        </Link>
                    )}

                    {/* Notifications */}
                    <div className="relative">
                        <button
                            onClick={() => {
                                setShowNotifications(!showNotifications)
                                setShowUserMenu(false)
                            }}
                            className="relative p-2.5 rounded-xl hover:bg-dark-700/50 transition-colors"
                        >
                            <Bell className="w-5 h-5 text-dark-300" />
                            {unreadCount > 0 && (
                                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                            )}
                        </button>

                        {/* Notifications dropdown */}
                        {showNotifications && (
                            <div className="absolute right-0 mt-2 w-80 glass rounded-2xl shadow-xl border border-white/10 overflow-hidden animate-slide-down">
                                <div className="p-4 border-b border-white/10">
                                    <div className="flex items-center justify-between">
                                        <h3 className="font-semibold text-white">Notifications</h3>
                                        {unreadCount > 0 && (
                                            <span className="px-2 py-0.5 text-xs font-medium bg-primary-500/20 text-primary-400 rounded-full">
                                                {unreadCount} new
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className="max-h-80 overflow-y-auto">
                                    {notifications.map((notification) => (
                                        <div
                                            key={notification.id}
                                            className={`p-4 border-b border-white/5 hover:bg-dark-700/50 cursor-pointer transition-colors ${!notification.read ? 'bg-primary-500/5' : ''
                                                }`}
                                        >
                                            <div className="flex items-start gap-3">
                                                <div className={`w-2 h-2 mt-2 rounded-full flex-shrink-0 ${!notification.read ? 'bg-primary-500' : 'bg-dark-500'
                                                    }`} />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium text-white">{notification.title}</p>
                                                    <p className="text-xs text-dark-400 mt-0.5">{notification.message}</p>
                                                    <p className="text-xs text-dark-500 mt-1">{notification.time}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <div className="p-3 border-t border-white/10">
                                    <Link
                                        href="/dashboard/notifications"
                                        className="block text-center text-sm text-primary-400 hover:text-primary-300 transition-colors"
                                    >
                                        View all notifications
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* User menu */}
                    <div className="relative">
                        <button
                            onClick={() => {
                                setShowUserMenu(!showUserMenu)
                                setShowNotifications(false)
                            }}
                            className="flex items-center gap-3 p-2 rounded-xl hover:bg-dark-700/50 transition-colors"
                        >
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
                                {user?.profilePictureUrl ? (
                                    <img
                                        src={user.profilePictureUrl}
                                        alt={user.firstName}
                                        className="w-full h-full rounded-full object-cover"
                                    />
                                ) : (
                                    <User className="w-4 h-4 text-white" />
                                )}
                            </div>
                            <ChevronDown className="w-4 h-4 text-dark-400 hidden sm:block" />
                        </button>

                        {/* User dropdown */}
                        {showUserMenu && (
                            <div className="absolute right-0 mt-2 w-56 glass rounded-2xl shadow-xl border border-white/10 overflow-hidden animate-slide-down">
                                <div className="p-4 border-b border-white/10">
                                    <p className="font-medium text-white">{user?.firstName} {user?.lastName}</p>
                                    <p className="text-sm text-dark-400">{user?.email}</p>
                                </div>
                                <div className="p-2">
                                    <Link
                                        href="/dashboard/profile"
                                        className="flex items-center gap-3 px-3 py-2 text-sm text-dark-300 hover:text-white hover:bg-dark-700/50 rounded-lg transition-colors"
                                    >
                                        <User className="w-4 h-4" />
                                        View Profile
                                    </Link>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </header>
    )
}
