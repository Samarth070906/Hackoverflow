'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { format } from 'date-fns'
import {
    Calendar,
    Clock,
    MapPin,
    QrCode,
    ExternalLink,
} from 'lucide-react'

interface Event {
    id: string
    title: string
    description: string
    startDate: string
    endDate: string
    venue: string
    eventType: string
    status: string
    posterUrl?: string
    eventClubs: Array<{ club: { name: string; logoUrl?: string } }>
}

export default function MyEventsPage() {
    const [events, setEvents] = useState<Event[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchEvents = async () => {
            const token = localStorage.getItem('token')
            if (!token) return

            try {
                const res = await fetch('/api/events/my', {
                    headers: { Authorization: `Bearer ${token}` }
                })
                const data = await res.json()
                setEvents(data.events || [])
            } catch (error) {
                console.error('Failed to fetch events:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchEvents()
    }, [])

    const upcomingEvents = events.filter(e => new Date(e.endDate) >= new Date())
    const pastEvents = events.filter(e => new Date(e.endDate) < new Date())

    const eventTypeColors: Record<string, string> = {
        workshop: 'bg-blue-500/20 text-blue-400',
        seminar: 'bg-purple-500/20 text-purple-400',
        competition: 'bg-red-500/20 text-red-400',
        social: 'bg-green-500/20 text-green-400',
    }

    const EventCard = ({ event, isPast = false }: { event: Event; isPast?: boolean }) => (
        <div className={`card flex flex-col md:flex-row gap-6 ${isPast ? 'opacity-75' : ''}`}>
            {/* Date Box */}
            <div className="flex-shrink-0 flex md:flex-col items-center justify-center w-full md:w-24 h-24 rounded-2xl bg-dark-700 border border-dark-600">
                <span className="text-xl font-bold text-primary-400">
                    {format(new Date(event.startDate), 'MMM')}
                </span>
                <span className="text-3xl font-bold text-white">
                    {format(new Date(event.startDate), 'd')}
                </span>
            </div>

            <div className="flex-1 min-w-0 space-y-3">
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${eventTypeColors[event.eventType] || 'bg-gray-500/20 text-gray-400'
                                }`}>
                                {event.eventType}
                            </span>
                            <span className="text-xs text-dark-400">
                                {event.eventClubs?.[0]?.club?.name}
                            </span>
                        </div>
                        <h3 className="text-xl font-bold text-white truncate">{event.title}</h3>
                    </div>
                    {!isPast && (
                        <button className="p-2 bg-white text-dark-950 rounded-xl hover:bg-gray-200 transition-colors">
                            <QrCode className="w-6 h-6" />
                        </button>
                    )}
                </div>

                <div className="flex flex-wrap text-sm text-dark-300 gap-x-6 gap-y-2">
                    <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-dark-400" />
                        {format(new Date(event.startDate), 'h:mm a')} - {format(new Date(event.endDate), 'h:mm a')}
                    </div>
                    {event.venue && (
                        <div className="flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-dark-400" />
                            {event.venue}
                        </div>
                    )}
                </div>

                <div className="pt-2">
                    <Link
                        href={`/dashboard/events/${event.id}`}
                        className="inline-flex items-center gap-1 text-sm text-primary-400 hover:text-primary-300 font-medium"
                    >
                        View Details
                        <ExternalLink className="w-4 h-4" />
                    </Link>
                </div>
            </div>
        </div>
    )

    if (loading) {
        return (
            <div className="space-y-6 animate-pulse">
                <div className="h-40 bg-dark-700 rounded-2xl" />
                <div className="h-40 bg-dark-700 rounded-2xl" />
            </div>
        )
    }

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-white">My Registrations</h1>
                <p className="text-dark-400 mt-1">Manage your upcoming and past events</p>
            </div>

            {upcomingEvents.length > 0 && (
                <div className="space-y-4">
                    <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-primary-400" />
                        Upcoming Events
                    </h2>
                    {upcomingEvents.map(event => (
                        <EventCard key={event.id} event={event} />
                    ))}
                </div>
            )}

            {pastEvents.length > 0 && (
                <div className="space-y-4">
                    <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                        <Clock className="w-5 h-5 text-dark-400" />
                        Past Events
                    </h2>
                    {pastEvents.map(event => (
                        <EventCard key={event.id} event={event} isPast />
                    ))}
                </div>
            )}

            {events.length === 0 && (
                <div className="card text-center py-16">
                    <Calendar className="w-16 h-16 text-dark-500 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-white mb-2">No registrations yet</h3>
                    <p className="text-dark-400 mb-6">
                        You haven't registered for any events yet.
                    </p>
                    <Link href="/dashboard/events" className="btn-primary inline-flex items-center gap-2">
                        Explore Events
                    </Link>
                </div>
            )}
        </div>
    )
}
