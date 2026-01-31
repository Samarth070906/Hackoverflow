'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { format } from 'date-fns'
import {
    Calendar,
    Users,
    Building2,
    TrendingUp,
    ArrowRight,
    Clock,
    MapPin,
    ChevronRight,
} from 'lucide-react'

interface Event {
    id: string
    title: string
    slug: string
    startDate: string
    venue: string
    eventType: string
    posterUrl?: string
    _count: { registrations: number }
    eventClubs: Array<{ club: { name: string } }>
}

interface Club {
    id: string
    name: string
    slug: string
    logoUrl?: string
    clubType: string
    _count: { members: number }
}

export default function DashboardPage() {
    const [events, setEvents] = useState<Event[]>([])
    const [clubs, setClubs] = useState<Club[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [eventsRes, clubsRes] = await Promise.all([
                    fetch('/api/events?limit=5'),
                    fetch('/api/clubs?limit=6')
                ])

                const eventsData = await eventsRes.json()
                const clubsData = await clubsRes.json()

                setEvents(eventsData.events || [])
                setClubs(clubsData.clubs || [])
            } catch (error) {
                console.error('Failed to fetch data:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [])

    const stats = [
        {
            name: 'Upcoming Events',
            value: events.length,
            icon: Calendar,
            color: 'from-primary-500 to-primary-600',
            href: '/dashboard/events'
        },
        {
            name: 'Active Clubs',
            value: clubs.length,
            icon: Users,
            color: 'from-secondary-500 to-secondary-600',
            href: '/dashboard/clubs'
        },
        {
            name: 'Resources',
            value: 25,
            icon: Building2,
            color: 'from-green-500 to-green-600',
            href: '/dashboard/resources'
        },
        {
            name: 'My Registrations',
            value: 3,
            icon: TrendingUp,
            color: 'from-orange-500 to-orange-600',
            href: '/dashboard/my-events'
        },
    ]

    const eventTypeColors: Record<string, string> = {
        workshop: 'bg-blue-500/20 text-blue-400',
        seminar: 'bg-purple-500/20 text-purple-400',
        competition: 'bg-red-500/20 text-red-400',
        social: 'bg-green-500/20 text-green-400',
    }

    return (
        <div className="space-y-8">
            {/* Welcome Section */}
            <div className="glass rounded-2xl p-8 bg-gradient-to-r from-primary-600/20 to-secondary-600/20">
                <h1 className="text-3xl font-bold text-white mb-2">Welcome back! 👋</h1>
                <p className="text-dark-300 max-w-2xl">
                    Stay updated with the latest campus events, manage your club activities, and book resources all in one place.
                </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat, index) => (
                    <Link
                        key={stat.name}
                        href={stat.href}
                        className="card group"
                        style={{ animationDelay: `${index * 0.1}s` }}
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-dark-400">{stat.name}</p>
                                <p className="text-3xl font-bold text-white mt-1">{stat.value}</p>
                            </div>
                            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                                <stat.icon className="w-6 h-6 text-white" />
                            </div>
                        </div>
                        <div className="flex items-center gap-1 mt-4 text-sm text-primary-400 group-hover:text-primary-300 transition-colors">
                            View all
                            <ChevronRight className="w-4 h-4" />
                        </div>
                    </Link>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Upcoming Events */}
                <div className="lg:col-span-2">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold text-white">Upcoming Events</h2>
                        <Link
                            href="/dashboard/events"
                            className="flex items-center gap-1 text-sm text-primary-400 hover:text-primary-300 transition-colors"
                        >
                            View all
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>

                    {loading ? (
                        <div className="space-y-4">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="card animate-pulse">
                                    <div className="flex gap-4">
                                        <div className="w-24 h-24 bg-dark-700 rounded-xl" />
                                        <div className="flex-1 space-y-3">
                                            <div className="h-5 bg-dark-700 rounded w-3/4" />
                                            <div className="h-4 bg-dark-700 rounded w-1/2" />
                                            <div className="h-4 bg-dark-700 rounded w-1/4" />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : events.length > 0 ? (
                        <div className="space-y-4">
                            {events.map((event, index) => (
                                <Link
                                    key={event.id}
                                    href={`/dashboard/events/${event.id}`}
                                    className="card flex gap-4 animate-in"
                                    style={{ animationDelay: `${index * 0.1}s` }}
                                >
                                    <div className="w-24 h-24 rounded-xl bg-dark-700 overflow-hidden flex-shrink-0">
                                        {event.posterUrl ? (
                                            <img
                                                src={event.posterUrl}
                                                alt={event.title}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center">
                                                <Calendar className="w-8 h-8 text-dark-500" />
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-2">
                                            <h3 className="font-semibold text-white truncate">{event.title}</h3>
                                            <span className={`px-2 py-0.5 text-xs font-medium rounded-full flex-shrink-0 ${eventTypeColors[event.eventType || 'social'] || eventTypeColors.social
                                                }`}>
                                                {event.eventType || 'Event'}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-4 mt-2 text-sm text-dark-400">
                                            <div className="flex items-center gap-1">
                                                <Clock className="w-4 h-4" />
                                                {format(new Date(event.startDate), 'MMM d, h:mm a')}
                                            </div>
                                            {event.venue && (
                                                <div className="flex items-center gap-1">
                                                    <MapPin className="w-4 h-4" />
                                                    {event.venue}
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex items-center justify-between mt-2">
                                            <p className="text-xs text-dark-500">
                                                by {event.eventClubs?.[0]?.club?.name || 'Campus'}
                                            </p>
                                            <p className="text-xs text-dark-400">
                                                {event._count?.registrations || 0} registered
                                            </p>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="card text-center py-12">
                            <Calendar className="w-12 h-12 text-dark-500 mx-auto mb-4" />
                            <p className="text-dark-400">No upcoming events</p>
                            <Link
                                href="/dashboard/events/create"
                                className="inline-flex items-center gap-2 mt-4 text-sm text-primary-400 hover:text-primary-300"
                            >
                                Create an event
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                        </div>
                    )}
                </div>

                {/* Popular Clubs */}
                <div>
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-bold text-white">Popular Clubs</h2>
                        <Link
                            href="/dashboard/clubs"
                            className="flex items-center gap-1 text-sm text-primary-400 hover:text-primary-300 transition-colors"
                        >
                            View all
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>

                    {loading ? (
                        <div className="space-y-3">
                            {[1, 2, 3, 4].map(i => (
                                <div key={i} className="card animate-pulse">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 bg-dark-700 rounded-xl" />
                                        <div className="flex-1 space-y-2">
                                            <div className="h-4 bg-dark-700 rounded w-3/4" />
                                            <div className="h-3 bg-dark-700 rounded w-1/2" />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : clubs.length > 0 ? (
                        <div className="space-y-3">
                            {clubs.map((club, index) => (
                                <Link
                                    key={club.id}
                                    href={`/dashboard/clubs/${club.id}`}
                                    className="card flex items-center gap-3 animate-in"
                                    style={{ animationDelay: `${index * 0.1}s` }}
                                >
                                    <div className="w-12 h-12 rounded-xl bg-dark-700 overflow-hidden flex-shrink-0">
                                        {club.logoUrl ? (
                                            <img
                                                src={club.logoUrl}
                                                alt={club.name}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center">
                                                <Users className="w-5 h-5 text-dark-500" />
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-medium text-white truncate">{club.name}</h3>
                                        <p className="text-xs text-dark-400">
                                            {club._count?.members || 0} members • {club.clubType || 'Club'}
                                        </p>
                                    </div>
                                    <ChevronRight className="w-5 h-5 text-dark-500" />
                                </Link>
                            ))}
                        </div>
                    ) : (
                        <div className="card text-center py-8">
                            <Users className="w-10 h-10 text-dark-500 mx-auto mb-3" />
                            <p className="text-dark-400 text-sm">No clubs found</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Quick Actions */}
            <div className="glass rounded-2xl p-6">
                <h2 className="text-lg font-bold text-white mb-4">Quick Actions</h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <Link
                        href="/dashboard/events/create"
                        className="flex flex-col items-center gap-3 p-4 rounded-xl bg-dark-700/50 hover:bg-dark-700 transition-colors group"
                    >
                        <div className="w-12 h-12 rounded-xl bg-primary-500/20 flex items-center justify-center group-hover:bg-primary-500/30 transition-colors">
                            <Calendar className="w-6 h-6 text-primary-400" />
                        </div>
                        <span className="text-sm text-dark-300 group-hover:text-white transition-colors">Create Event</span>
                    </Link>
                    <Link
                        href="/dashboard/resources"
                        className="flex flex-col items-center gap-3 p-4 rounded-xl bg-dark-700/50 hover:bg-dark-700 transition-colors group"
                    >
                        <div className="w-12 h-12 rounded-xl bg-secondary-500/20 flex items-center justify-center group-hover:bg-secondary-500/30 transition-colors">
                            <Building2 className="w-6 h-6 text-secondary-400" />
                        </div>
                        <span className="text-sm text-dark-300 group-hover:text-white transition-colors">Book Resource</span>
                    </Link>
                    <Link
                        href="/dashboard/clubs"
                        className="flex flex-col items-center gap-3 p-4 rounded-xl bg-dark-700/50 hover:bg-dark-700 transition-colors group"
                    >
                        <div className="w-12 h-12 rounded-xl bg-green-500/20 flex items-center justify-center group-hover:bg-green-500/30 transition-colors">
                            <Users className="w-6 h-6 text-green-400" />
                        </div>
                        <span className="text-sm text-dark-300 group-hover:text-white transition-colors">Explore Clubs</span>
                    </Link>
                    <Link
                        href="/dashboard/messages"
                        className="flex flex-col items-center gap-3 p-4 rounded-xl bg-dark-700/50 hover:bg-dark-700 transition-colors group"
                    >
                        <div className="w-12 h-12 rounded-xl bg-orange-500/20 flex items-center justify-center group-hover:bg-orange-500/30 transition-colors">
                            <TrendingUp className="w-6 h-6 text-orange-400" />
                        </div>
                        <span className="text-sm text-dark-300 group-hover:text-white transition-colors">Messages</span>
                    </Link>
                </div>
            </div>
        </div>
    )
}
