'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
    Home,
    Calendar,
    Users,
    Building2,
    BarChart3,
    MessageSquare,
    Bell,
    Settings,
    LogOut,
    Menu,
    X,
    ChevronLeft,
    User,
} from 'lucide-react'

interface SidebarProps {
    user: any
    onLogout: () => void
}

const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: Home },
    { name: 'Events', href: '/dashboard/events', icon: Calendar },
    { name: 'Clubs', href: '/dashboard/clubs', icon: Users },
    { name: 'Resources', href: '/dashboard/resources', icon: Building2 },
    { name: 'Messages', href: '/dashboard/messages', icon: MessageSquare },
]

const adminNavigation = [
    { name: 'Analytics', href: '/dashboard/admin', icon: BarChart3 },
]

export default function Sidebar({ user, onLogout }: SidebarProps) {
    const pathname = usePathname()
    const [collapsed, setCollapsed] = useState(false)
    const [mobileOpen, setMobileOpen] = useState(false)

    const isActive = (href: string) => {
        if (href === '/dashboard') {
            return pathname === '/dashboard'
        }
        return pathname.startsWith(href)
    }

    const NavLink = ({ item }: { item: typeof navigation[0] }) => (
        <Link
            href={item.href}
            onClick={() => setMobileOpen(false)}
            className={`sidebar-item ${isActive(item.href) ? 'active' : ''}`}
        >
            <item.icon className="w-5 h-5 flex-shrink-0" />
            {!collapsed && <span>{item.name}</span>}
        </Link>
    )

    return (
        <>
            {/* Mobile menu button */}
            <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg glass text-white"
            >
                <Menu className="w-6 h-6" />
            </button>

            {/* Mobile overlay */}
            {mobileOpen && (
                <div
                    className="lg:hidden fixed inset-0 bg-black/50 z-40"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`
          fixed top-0 left-0 h-full z-50
          ${collapsed ? 'w-20' : 'w-64'}
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          transition-all duration-300
          glass border-r border-white/10
        `}
            >
                <div className="flex flex-col h-full">
                    {/* Logo */}
                    <div className="flex items-center justify-between p-4 border-b border-white/10">
                        {!collapsed && (
                            <Link href="/dashboard" className="flex items-center gap-2">
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
                                    <Building2 className="w-6 h-6 text-white" />
                                </div>
                                <span className="text-xl font-bold gradient-text">Campus Hub</span>
                            </Link>
                        )}

                        {/* Collapse button (desktop) */}
                        <button
                            onClick={() => setCollapsed(!collapsed)}
                            className="hidden lg:flex p-2 rounded-lg hover:bg-dark-700/50 text-dark-400 hover:text-white transition-colors"
                        >
                            <ChevronLeft className={`w-5 h-5 transition-transform ${collapsed ? 'rotate-180' : ''}`} />
                        </button>

                        {/* Close button (mobile) */}
                        <button
                            onClick={() => setMobileOpen(false)}
                            className="lg:hidden p-2 rounded-lg hover:bg-dark-700/50 text-dark-400 hover:text-white"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Navigation */}
                    <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                        <div className="space-y-1">
                            {navigation.map((item) => (
                                <NavLink key={item.name} item={item} />
                            ))}
                        </div>

                        {/* Admin section */}
                        {user?.role === 'admin' && (
                            <div className="pt-4 mt-4 border-t border-white/10 space-y-1">
                                {!collapsed && (
                                    <p className="px-4 py-2 text-xs font-semibold text-dark-400 uppercase tracking-wider">
                                        Admin
                                    </p>
                                )}
                                {adminNavigation.map((item) => (
                                    <NavLink key={item.name} item={item} />
                                ))}
                            </div>
                        )}
                    </nav>

                    {/* User section */}
                    <div className="p-4 border-t border-white/10">
                        <div className={`flex items-center ${collapsed ? 'justify-center' : 'gap-3'}`}>
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center flex-shrink-0">
                                {user?.profilePictureUrl ? (
                                    <img
                                        src={user.profilePictureUrl}
                                        alt={user.firstName}
                                        className="w-full h-full rounded-full object-cover"
                                    />
                                ) : (
                                    <User className="w-5 h-5 text-white" />
                                )}
                            </div>
                            {!collapsed && (
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-white truncate">
                                        {user?.firstName} {user?.lastName}
                                    </p>
                                    <p className="text-xs text-dark-400 truncate capitalize">
                                        {user?.role}
                                    </p>
                                </div>
                            )}
                        </div>

                        {!collapsed && (
                            <div className="flex gap-2 mt-3">
                                <Link
                                    href="/dashboard/settings"
                                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm text-dark-400 hover:text-white hover:bg-dark-700/50 transition-colors"
                                >
                                    <Settings className="w-4 h-4" />
                                    Settings
                                </Link>
                                <button
                                    onClick={onLogout}
                                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
                                >
                                    <LogOut className="w-4 h-4" />
                                    Logout
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </aside>
        </>
    )
}
