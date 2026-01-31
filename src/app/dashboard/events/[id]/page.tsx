'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { format } from 'date-fns'
import {
    Calendar,
    Clock,
    MapPin,
    Users,
    ArrowLeft,
    Share2,
    Heart,
    ExternalLink,
    Edit,
    Trash2,
    CheckCircle,
    AlertCircle,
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
    visibility: string
    isRegistrationRequired: boolean
    registrationDeadline?: string
    _count: { registrations: number }
    eventClubs: Array<{
        club: { id: string; name: string; logoUrl?: string; description?: string }
        isPrimaryOrganizer: boolean
    }>
    createdBy: { id: string; firstName: string; lastName: string; email: string; profilePictureUrl?: string }
    registrations: Array<{ user: { id: string; firstName: string; lastName: string; profilePictureUrl?: string } }>
}

export default function EventDetailPage() {
    const params = useParams()
    const router = useRouter()
    const [event, setEvent] = useState<Event | null>(null)
    const [loading, setLoading] = useState(true)
    const [registering, setRegistering] = useState(false)
    const [isRegistered, setIsRegistered] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    useEffect(() => {
        const fetchEvent = async () => {
            try {
                const res = await fetch(`/api/events/${params.id}`)
                const data = await res.json()

                if (!res.ok) {
                    setError(data.error || 'Event not found')
                    return
                }

                setEvent(data.event)

                // Check if current user is registered
                const token = localStorage.getItem('token')
                if (token) {
                    const userRes = await fetch('/api/auth/me', {
                        headers: { Authorization: `Bearer ${token}` }
                    })
                    const userData = await userRes.json()
                    if (userData.user) {
                        const registered = data.event.registrations?.some(
                            (r: any) => r.user.id === userData.user.id
                        )
                        setIsRegistered(registered)
                    }
                }
            } catch (err) {
                setError('Failed to load event')
            } finally {
                setLoading(false)
            }
        }

        if (params.id) {
            fetchEvent()
        }
    }, [params.id])

    const handleRegister = async () => {
        const token = localStorage.getItem('token')
        if (!token) {
            router.push('/login')
            return
        }

        setRegistering(true)
        setError('')
        setSuccess('')

        try {
            const res = await fetch(`/api/events/${params.id}/register`, {
                method: isRegistered ? 'DELETE' : 'POST',
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            })

            const data = await res.json()

            if (!res.ok) {
                setError(data.error || 'Action failed')
                return
            }

            setIsRegistered(!isRegistered)
            setSuccess(isRegistered ? 'Registration cancelled' : 'Successfully registered!')

            // Refresh event data
            const eventRes = await fetch(`/api/events/${params.id}`)
            const eventData = await eventRes.json()
            setEvent(eventData.event)

        } catch (err) {
            setError('An error occurred')
        } finally {
            setRegistering(false)
        }
    }

    const eventTypeColors: Record<string, string> = {
        workshop: 'bg-blue-500/20 text-blue-400',
        seminar: 'bg-purple-500/20 text-purple-400',
        competition: 'bg-red-500/20 text-red-400',
        social: 'bg-green-500/20 text-green-400',
        conference: 'bg-orange-500/20 text-orange-400',
    }

    if (loading) {
        return (
            <div className="animate-pulse space-y-6">
                <div className="h-8 bg-dark-700 rounded w-32" />
                <div className="h-64 bg-dark-700 rounded-2xl" />
                <div className="h-8 bg-dark-700 rounded w-3/4" />
                <div className="h-4 bg-dark-700 rounded w-1/2" />
                <div className="h-32 bg-dark-700 rounded-xl" />
            </div>
        )
    }

    if (error && !event) {
        return (
            <div className="text-center py-16">
                <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                <h2 className="text-xl font-bold text-white mb-2">Event Not Found</h2>
                <p className="text-dark-400 mb-6">{error}</p>
                <Link href="/dashboard/events" className="btn-primary inline-flex items-center gap-2">
                    <ArrowLeft className="w-5 h-5" />
                    Back to Events
                </Link>
            </div>
        )
    }

    if (!event) return null

    const isFull = event.capacity && event._count.registrations >= event.capacity
    const isPast = new Date(event.endDate) < new Date()
    const canRegister = event.status === 'published' && !isPast && event.isRegistrationRequired

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            {/* Back button */}
            <Link
                href="/dashboard/events"
                className="inline-flex items-center gap-2 text-dark-400 hover:text-white transition-colors"
            >
                <ArrowLeft className="w-5 h-5" />
                Back to Events
            </Link>

            {/* Hero */}
            <div className="relative rounded-2xl overflow-hidden">
                <div className="aspect-[21/9] bg-dark-800">
                    {event.posterUrl ? (
                        <img
                            src={event.posterUrl}
                            alt={event.title}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-600/20 to-secondary-600/20">
                            <Calendar className="w-24 h-24 text-dark-500" />
                        </div>
                    )}
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-dark-900 via-dark-900/50 to-transparent" />

                <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
                    <div className="flex flex-wrap items-center gap-3 mb-3">
                        <span className={`px-3 py-1 text-sm font-medium rounded-full ${eventTypeColors[event.eventType] || eventTypeColors.social
                            }`}>
                            {event.eventType || 'Event'}
                        </span>
                        {isPast ? (
                            <span className="px-3 py-1 text-sm font-medium rounded-full bg-dark-600 text-dark-300">
                                Past Event
                            </span>
                        ) : event.status === 'published' && (
                            <span className="px-3 py-1 text-sm font-medium rounded-full bg-green-500/20 text-green-400">
                                Live
                            </span>
                        )}
                    </div>
                    <h1 className="text-3xl md:text-4xl font-bold text-white">{event.title}</h1>
                </div>
            </div>

            {/* Alerts */}
            {success && (
                <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-xl flex items-center gap-3 text-green-400">
                    <CheckCircle className="w-5 h-5 flex-shrink-0" />
                    {success}
                </div>
            )}
            {error && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400">
                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                    {error}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main content */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Details */}
                    <div className="card">
                        <h2 className="text-lg font-semibold text-white mb-4">About this Event</h2>
                        <p className="text-dark-300 whitespace-pre-wrap">
                            {event.description || 'No description provided.'}
                        </p>
                    </div>

                    {/* Organizers */}
                    {event.eventClubs && event.eventClubs.length > 0 && (
                        <div className="card">
                            <h2 className="text-lg font-semibold text-white mb-4">Organized by</h2>
                            <div className="space-y-3">
                                {event.eventClubs.map(({ club, isPrimaryOrganizer }) => (
                                    <Link
                                        key={club.id}
                                        href={`/dashboard/clubs/${club.id}`}
                                        className="flex items-center gap-4 p-3 rounded-xl bg-dark-700/50 hover:bg-dark-700 transition-colors"
                                    >
                                        <div className="w-12 h-12 rounded-xl bg-dark-600 overflow-hidden flex-shrink-0">
                                            {club.logoUrl ? (
                                                <img src={club.logoUrl} alt={club.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center">
                                                    <Users className="w-6 h-6 text-dark-400" />
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-medium text-white">{club.name}</h3>
                                                {isPrimaryOrganizer && (
                                                    <span className="px-2 py-0.5 text-xs bg-primary-500/20 text-primary-400 rounded-full">
                                                        Primary
                                                    </span>
                                                )}
                                            </div>
                                            {club.description && (
                                                <p className="text-sm text-dark-400 line-clamp-1">{club.description}</p>
                                            )}
                                        </div>
                                        <ExternalLink className="w-5 h-5 text-dark-500" />
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Registrations */}
                    {event.registrations && event.registrations.length > 0 && (
                        <div className="card">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-lg font-semibold text-white">
                                    Attendees ({event._count.registrations})
                                </h2>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {event.registrations.slice(0, 20).map(({ user }) => (
                                    <div
                                        key={user.id}
                                        className="w-10 h-10 rounded-full bg-dark-600 overflow-hidden border-2 border-dark-800"
                                        title={`${user.firstName} ${user.lastName}`}
                                    >
                                        {user.profilePictureUrl ? (
                                            <img src={user.profilePictureUrl} alt="" className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-sm font-medium text-dark-400">
                                                {user.firstName[0]}
                                            </div>
                                        )}
                                    </div>
                                ))}
                                {event._count.registrations > 20 && (
                                    <div className="w-10 h-10 rounded-full bg-dark-600 flex items-center justify-center text-sm font-medium text-dark-400">
                                        +{event._count.registrations - 20}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    {/* Event info card */}
                    <div className="card sticky top-24">
                        <div className="space-y-4 mb-6">
                            <div className="flex items-start gap-3">
                                <div className="w-10 h-10 rounded-xl bg-primary-500/20 flex items-center justify-center flex-shrink-0">
                                    <Calendar className="w-5 h-5 text-primary-400" />
                                </div>
                                <div>
                                    <p className="text-sm text-dark-400">Date</p>
                                    <p className="font-medium text-white">
                                        {format(new Date(event.startDate), 'EEEE, MMMM d, yyyy')}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <div className="w-10 h-10 rounded-xl bg-secondary-500/20 flex items-center justify-center flex-shrink-0">
                                    <Clock className="w-5 h-5 text-secondary-400" />
                                </div>
                                <div>
                                    <p className="text-sm text-dark-400">Time</p>
                                    <p className="font-medium text-white">
                                        {format(new Date(event.startDate), 'h:mm a')} - {format(new Date(event.endDate), 'h:mm a')}
                                    </p>
                                </div>
                            </div>

                            {event.venue && (
                                <div className="flex items-start gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-green-500/20 flex items-center justify-center flex-shrink-0">
                                        <MapPin className="w-5 h-5 text-green-400" />
                                    </div>
                                    <div>
                                        <p className="text-sm text-dark-400">Venue</p>
                                        <p className="font-medium text-white">{event.venue}</p>
                                    </div>
                                </div>
                            )}

                            <div className="flex items-start gap-3">
                                <div className="w-10 h-10 rounded-xl bg-orange-500/20 flex items-center justify-center flex-shrink-0">
                                    <Users className="w-5 h-5 text-orange-400" />
                                </div>
                                <div>
                                    <p className="text-sm text-dark-400">Capacity</p>
                                    <p className="font-medium text-white">
                                        {event._count.registrations}{event.capacity && ` / ${event.capacity}`} registered
                                    </p>
                                    {event.capacity && (
                                        <div className="mt-2 h-2 bg-dark-700 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full transition-all"
                                                style={{ width: `${Math.min((event._count.registrations / event.capacity) * 100, 100)}%` }}
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        {canRegister && (
                            <button
                                onClick={handleRegister}
                                disabled={registering || (isFull && !isRegistered)}
                                className={`w-full py-3 px-6 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 ${isRegistered
                                        ? 'bg-dark-700 text-dark-300 hover:bg-red-500/20 hover:text-red-400'
                                        : isFull
                                            ? 'bg-dark-700 text-dark-500 cursor-not-allowed'
                                            : 'btn-primary'
                                    }`}
                            >
                                {registering ? (
                                    <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                                ) : isRegistered ? (
                                    <>
                                        <CheckCircle className="w-5 h-5" />
                                        Registered - Click to Cancel
                                    </>
                                ) : isFull ? (
                                    'Event Full'
                                ) : (
                                    'Register Now'
                                )}
                            </button>
                        )}

                        {!event.isRegistrationRequired && !isPast && (
                            <p className="text-sm text-center text-dark-400 mt-4">
                                No registration required. Just show up!
                            </p>
                        )}

                        <div className="flex gap-3 mt-4">
                            <button className="flex-1 py-2.5 px-4 rounded-xl bg-dark-700/50 hover:bg-dark-700 text-dark-300 hover:text-white transition-colors flex items-center justify-center gap-2">
                                <Share2 className="w-4 h-4" />
                                Share
                            </button>
                            <button className="flex-1 py-2.5 px-4 rounded-xl bg-dark-700/50 hover:bg-dark-700 text-dark-300 hover:text-white transition-colors flex items-center justify-center gap-2">
                                <Heart className="w-4 h-4" />
                                Save
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
