'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { format } from 'date-fns'
import {
    Calendar,
    Search,
    Filter,
    Plus,
    Clock,
    MapPin,
    Users,
    ChevronRight,
    Grid3X3,
    List,
} from 'lucide-react'

interface Event {
    id: string
    title: string
    slug: string
    description: string
    startDate: string
    endDate: string
    venue: string
    eventType: string
    status: string
    capacity?: number
    posterUrl?: string
    _count: { registrations: number }
    eventClubs: Array<{ club: { id: string; name: string; logoUrl?: string } }>
    createdBy: { firstName: string; lastName: string }
}

export default function EventsPage() {
    const [events, setEvents] = useState<Event[]>([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState('')
    const [filterType, setFilterType] = useState('')
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')

    useEffect(() => {
        const fetchEvents = async () => {
            setLoading(true)
            try {
                const params = new URLSearchParams()
                if (searchQuery) params.set('search', searchQuery)
                if (filterType) params.set('eventType', filterType)
                params.set('limit', '20')

                const res = await fetch(`/api/events?${params}`)
                const data = await res.json()
                setEvents(data.events || [])
            } catch (error) {
                console.error('Failed to fetch events:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchEvents()
    }, [searchQuery, filterType])

    const eventTypes = [
        { value: '', label: 'All Types' },
        { value: 'workshop', label: 'Workshop' },
        { value: 'seminar', label: 'Seminar' },
        { value: 'competition', label: 'Competition' },
        { value: 'social', label: 'Social' },
        { value: 'conference', label: 'Conference' },
    ]

    const eventTypeColors: Record<string, string> = {
        workshop: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
        seminar: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
        competition: 'bg-red-500/20 text-red-400 border-red-500/30',
        social: 'bg-green-500/20 text-green-400 border-green-500/30',
        conference: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
    }

    const statusColors: Record<string, string> = {
        draft: 'bg-dark-600 text-dark-300',
        pending: 'bg-yellow-500/20 text-yellow-400',
        published: 'bg-green-500/20 text-green-400',
        completed: 'bg-blue-500/20 text-blue-400',
        cancelled: 'bg-red-500/20 text-red-400',
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white">Events</h1>
                    <p className="text-dark-400 mt-1">Discover and register for campus events</p>
                </div>
                <Link
                    href="/dashboard/events/create"
                    className="btn-primary inline-flex items-center gap-2 w-fit"
                >
                    <Plus className="w-5 h-5" />
                    Create Event
                </Link>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
                    <input
                        type="text"
                        placeholder="Search events..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="input-field pl-12"
                    />
                </div>
                <div className="flex gap-3">
                    <div className="relative">
                        <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
                        <select
                            value={filterType}
                            onChange={(e) => setFilterType(e.target.value)}
                            className="input-field pl-12 pr-10 appearance-none cursor-pointer min-w-40"
                        >
                            {eventTypes.map(type => (
                                <option key={type.value} value={type.value}>{type.label}</option>
                            ))}
                        </select>
                    </div>
                    <div className="flex rounded-xl overflow-hidden border border-dark-600">
                        <button
                            onClick={() => setViewMode('grid')}
                            className={`p-3 transition-colors ${viewMode === 'grid' ? 'bg-primary-500/20 text-primary-400' : 'bg-dark-800/50 text-dark-400 hover:text-white'
                                }`}
                        >
                            <Grid3X3 className="w-5 h-5" />
                        </button>
                        <button
                            onClick={() => setViewMode('list')}
                            className={`p-3 transition-colors ${viewMode === 'list' ? 'bg-primary-500/20 text-primary-400' : 'bg-dark-800/50 text-dark-400 hover:text-white'
                                }`}
                        >
                            <List className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Events Grid/List */}
            {loading ? (
                <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
                    {[1, 2, 3, 4, 5, 6].map(i => (
                        <div key={i} className="card animate-pulse">
                            <div className={viewMode === 'grid' ? 'h-48 bg-dark-700 rounded-xl mb-4' : 'flex gap-4'}>
                                {viewMode === 'list' && <div className="w-32 h-24 bg-dark-700 rounded-xl flex-shrink-0" />}
                                <div className="flex-1 space-y-3">
                                    {viewMode === 'grid' && <div className="h-48 bg-dark-700 rounded-xl mb-4" />}
                                    <div className="h-5 bg-dark-700 rounded w-3/4" />
                                    <div className="h-4 bg-dark-700 rounded w-1/2" />
                                    <div className="h-4 bg-dark-700 rounded w-1/4" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : events.length > 0 ? (
                <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
                    {events.map((event, index) => (
                        <Link
                            key={event.id}
                            href={`/dashboard/events/${event.id}`}
                            className={`card group animate-in ${viewMode === 'list' ? 'flex gap-6' : ''}`}
                            style={{ animationDelay: `${index * 0.05}s` }}
                        >
                            {/* Image */}
                            <div className={`overflow-hidden rounded-xl bg-dark-700 flex-shrink-0 ${viewMode === 'grid' ? 'h-48 mb-4' : 'w-40 h-28'
                                }`}>
                                {event.posterUrl ? (
                                    <img
                                        src={event.posterUrl}
                                        alt={event.title}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                        <Calendar className="w-12 h-12 text-dark-500" />
                                    </div>
                                )}
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2 mb-2">
                                    <span className={`px-2 py-0.5 text-xs font-medium rounded-full border ${eventTypeColors[event.eventType] || 'bg-dark-600 text-dark-300 border-dark-500'
                                        }`}>
                                        {event.eventType || 'Event'}
                                    </span>
                                    <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${statusColors[event.status] || statusColors.draft
                                        }`}>
                                        {event.status}
                                    </span>
                                </div>

                                <h3 className="text-lg font-semibold text-white group-hover:text-primary-400 transition-colors line-clamp-2">
                                    {event.title}
                                </h3>

                                {viewMode === 'grid' && event.description && (
                                    <p className="text-sm text-dark-400 mt-2 line-clamp-2">{event.description}</p>
                                )}

                                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3 text-sm text-dark-400">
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

                                <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/5">
                                    {event.eventClubs?.[0]?.club && (
                                        <div className="flex items-center gap-2">
                                            <div className="w-6 h-6 rounded-full bg-dark-600 overflow-hidden">
                                                {event.eventClubs[0].club.logoUrl ? (
                                                    <img src={event.eventClubs[0].club.logoUrl} alt="" className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center">
                                                        <Users className="w-3 h-3 text-dark-400" />
                                                    </div>
                                                )}
                                            </div>
                                            <span className="text-xs text-dark-400">{event.eventClubs[0].club.name}</span>
                                        </div>
                                    )}
                                    <div className="flex items-center gap-1 text-xs text-dark-400">
                                        <Users className="w-4 h-4" />
                                        {event._count?.registrations || 0}
                                        {event.capacity && ` / ${event.capacity}`}
                                    </div>
                                </div>
                            </div>

                            {viewMode === 'list' && (
                                <div className="flex items-center">
                                    <ChevronRight className="w-5 h-5 text-dark-500 group-hover:text-primary-400 transition-colors" />
                                </div>
                            )}
                        </Link>
                    ))}
                </div>
            ) : (
                <div className="card text-center py-16">
                    <Calendar className="w-16 h-16 text-dark-500 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-white mb-2">No events found</h3>
                    <p className="text-dark-400 mb-6">
                        {searchQuery || filterType
                            ? 'Try adjusting your search or filters'
                            : 'Be the first to create an event!'}
                    </p>
                    <Link href="/dashboard/events/create" className="btn-primary inline-flex items-center gap-2">
                        <Plus className="w-5 h-5" />
                        Create Event
                    </Link>
                </div>
            )}
        </div>
    )
}
