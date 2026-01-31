'use client'

import { useState, useEffect } from 'react'
import {
    Building2,
    Search,
    Filter,
    MapPin,
    Users,
    Check,
    X,
    Calendar,
    Clock,
    AlertCircle,
    CheckCircle,
} from 'lucide-react'

interface Resource {
    id: string
    name: string
    resourceType: string
    category?: string
    description?: string
    location?: string
    capacity?: number
    amenities?: string
    isAvailable: boolean
    requiresApproval: boolean
    imageUrl?: string
    _count: { bookings: number }
}

interface BookingModalProps {
    resource: Resource
    onClose: () => void
    onBook: (data: any) => Promise<void>
}

function BookingModal({ resource, onClose, onBook }: BookingModalProps) {
    const [startDate, setStartDate] = useState('')
    const [startTime, setStartTime] = useState('')
    const [endTime, setEndTime] = useState('')
    const [purpose, setPurpose] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        try {
            const startDateTime = new Date(`${startDate}T${startTime}`)
            const endDateTime = new Date(`${startDate}T${endTime}`)

            if (endDateTime <= startDateTime) {
                setError('End time must be after start time')
                setLoading(false)
                return
            }

            await onBook({
                startTime: startDateTime.toISOString(),
                endTime: endDateTime.toISOString(),
                purpose,
            })
        } catch (err: any) {
            setError(err.message || 'Booking failed')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
            <div className="relative glass rounded-2xl w-full max-w-md p-6 animate-scale-in">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-white">Book {resource.name}</h2>
                    <button onClick={onClose} className="p-2 hover:bg-dark-700/50 rounded-lg transition-colors">
                        <X className="w-5 h-5 text-dark-400" />
                    </button>
                </div>

                {error && (
                    <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-sm text-red-400">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-dark-300 mb-2">Date</label>
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            min={new Date().toISOString().split('T')[0]}
                            className="input-field"
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-dark-300 mb-2">Start Time</label>
                            <input
                                type="time"
                                value={startTime}
                                onChange={(e) => setStartTime(e.target.value)}
                                className="input-field"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-dark-300 mb-2">End Time</label>
                            <input
                                type="time"
                                value={endTime}
                                onChange={(e) => setEndTime(e.target.value)}
                                className="input-field"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-dark-300 mb-2">Purpose</label>
                        <textarea
                            value={purpose}
                            onChange={(e) => setPurpose(e.target.value)}
                            className="input-field min-h-24 resize-none"
                            placeholder="Describe the purpose of your booking..."
                            required
                        />
                    </div>

                    {resource.requiresApproval && (
                        <p className="text-sm text-yellow-400 flex items-center gap-2">
                            <AlertCircle className="w-4 h-4" />
                            This booking requires admin approval
                        </p>
                    )}

                    <div className="flex gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-3 px-4 rounded-xl bg-dark-700 text-dark-300 hover:bg-dark-600 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 btn-primary flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : (
                                <>
                                    <Calendar className="w-5 h-5" />
                                    Book Now
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default function ResourcesPage() {
    const [resources, setResources] = useState<Resource[]>([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState('')
    const [filterType, setFilterType] = useState('')
    const [selectedResource, setSelectedResource] = useState<Resource | null>(null)
    const [success, setSuccess] = useState('')

    useEffect(() => {
        const fetchResources = async () => {
            setLoading(true)
            try {
                const params = new URLSearchParams()
                if (searchQuery) params.set('search', searchQuery)
                if (filterType) params.set('resourceType', filterType)

                const res = await fetch(`/api/resources?${params}`)
                const data = await res.json()
                setResources(data.resources || [])
            } catch (error) {
                console.error('Failed to fetch resources:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchResources()
    }, [searchQuery, filterType])

    const handleBook = async (data: any) => {
        const token = localStorage.getItem('token')
        if (!token || !selectedResource) return

        const res = await fetch(`/api/resources/${selectedResource.id}/bookings`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        })

        const result = await res.json()

        if (!res.ok) {
            throw new Error(result.error || 'Booking failed')
        }

        setSelectedResource(null)
        setSuccess(result.message)
        setTimeout(() => setSuccess(''), 5000)
    }

    const resourceTypes = [
        { value: '', label: 'All Types' },
        { value: 'room', label: 'Rooms' },
        { value: 'equipment', label: 'Equipment' },
        { value: 'vehicle', label: 'Vehicles' },
        { value: 'outdoor', label: 'Outdoor Spaces' },
    ]

    const resourceTypeIcons: Record<string, string> = {
        room: 'from-blue-500 to-blue-600',
        equipment: 'from-green-500 to-green-600',
        vehicle: 'from-orange-500 to-orange-600',
        outdoor: 'from-purple-500 to-purple-600',
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-white">Resources</h1>
                <p className="text-dark-400 mt-1">Book rooms, equipment, and facilities</p>
            </div>

            {/* Success message */}
            {success && (
                <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-xl flex items-center gap-3 text-green-400 animate-in">
                    <CheckCircle className="w-5 h-5 flex-shrink-0" />
                    {success}
                </div>
            )}

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
                    <input
                        type="text"
                        placeholder="Search resources..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="input-field pl-12"
                    />
                </div>
                <div className="relative">
                    <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
                    <select
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                        className="input-field pl-12 pr-10 appearance-none cursor-pointer min-w-40"
                    >
                        {resourceTypes.map(type => (
                            <option key={type.value} value={type.value}>{type.label}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Resources Grid */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3, 4, 5, 6].map(i => (
                        <div key={i} className="card animate-pulse">
                            <div className="h-40 bg-dark-700 rounded-xl mb-4" />
                            <div className="h-5 bg-dark-700 rounded w-3/4 mb-2" />
                            <div className="h-4 bg-dark-700 rounded w-1/2 mb-4" />
                            <div className="h-10 bg-dark-700 rounded" />
                        </div>
                    ))}
                </div>
            ) : resources.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {resources.map((resource, index) => {
                        const amenities = resource.amenities ? JSON.parse(resource.amenities) : []

                        return (
                            <div
                                key={resource.id}
                                className="card animate-in"
                                style={{ animationDelay: `${index * 0.05}s` }}
                            >
                                {/* Image */}
                                <div className="h-40 -mx-6 -mt-6 mb-4 rounded-t-2xl overflow-hidden bg-dark-700">
                                    {resource.imageUrl ? (
                                        <img
                                            src={resource.imageUrl}
                                            alt={resource.name}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className={`w-full h-full flex items-center justify-center bg-gradient-to-br ${resourceTypeIcons[resource.resourceType] || 'from-primary-500 to-secondary-500'
                                            }`}>
                                            <Building2 className="w-16 h-16 text-white/50" />
                                        </div>
                                    )}
                                </div>

                                {/* Info */}
                                <div className="flex items-start justify-between gap-2 mb-2">
                                    <h3 className="font-semibold text-white">{resource.name}</h3>
                                    <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${resource.isAvailable
                                            ? 'bg-green-500/20 text-green-400'
                                            : 'bg-red-500/20 text-red-400'
                                        }`}>
                                        {resource.isAvailable ? 'Available' : 'In Use'}
                                    </span>
                                </div>

                                <p className="text-sm text-dark-400 capitalize mb-3">
                                    {resource.resourceType} {resource.category && `• ${resource.category.replace('_', ' ')}`}
                                </p>

                                {resource.description && (
                                    <p className="text-sm text-dark-300 line-clamp-2 mb-4">{resource.description}</p>
                                )}

                                {/* Details */}
                                <div className="flex flex-wrap gap-3 mb-4">
                                    {resource.location && (
                                        <div className="flex items-center gap-1 text-sm text-dark-400">
                                            <MapPin className="w-4 h-4" />
                                            {resource.location}
                                        </div>
                                    )}
                                    {resource.capacity && (
                                        <div className="flex items-center gap-1 text-sm text-dark-400">
                                            <Users className="w-4 h-4" />
                                            {resource.capacity} capacity
                                        </div>
                                    )}
                                </div>

                                {/* Amenities */}
                                {amenities.length > 0 && (
                                    <div className="flex flex-wrap gap-2 mb-4">
                                        {amenities.slice(0, 4).map((amenity: string) => (
                                            <span
                                                key={amenity}
                                                className="flex items-center gap-1 px-2 py-1 text-xs bg-dark-700/50 text-dark-300 rounded-lg"
                                            >
                                                <Check className="w-3 h-3 text-green-400" />
                                                {amenity.replace('_', ' ')}
                                            </span>
                                        ))}
                                        {amenities.length > 4 && (
                                            <span className="px-2 py-1 text-xs bg-dark-700/50 text-dark-400 rounded-lg">
                                                +{amenities.length - 4} more
                                            </span>
                                        )}
                                    </div>
                                )}

                                {/* Book button */}
                                <button
                                    onClick={() => setSelectedResource(resource)}
                                    disabled={!resource.isAvailable}
                                    className={`w-full py-2.5 px-4 rounded-xl font-medium transition-all flex items-center justify-center gap-2 ${resource.isAvailable
                                            ? 'bg-primary-500/20 text-primary-400 hover:bg-primary-500/30'
                                            : 'bg-dark-700 text-dark-500 cursor-not-allowed'
                                        }`}
                                >
                                    <Calendar className="w-4 h-4" />
                                    {resource.isAvailable ? 'Book Now' : 'Not Available'}
                                </button>
                            </div>
                        )
                    })}
                </div>
            ) : (
                <div className="card text-center py-16">
                    <Building2 className="w-16 h-16 text-dark-500 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-white mb-2">No resources found</h3>
                    <p className="text-dark-400">
                        {searchQuery || filterType
                            ? 'Try adjusting your search or filters'
                            : 'No resources available at the moment'}
                    </p>
                </div>
            )}

            {/* Booking Modal */}
            {selectedResource && (
                <BookingModal
                    resource={selectedResource}
                    onClose={() => setSelectedResource(null)}
                    onBook={handleBook}
                />
            )}
        </div>
    )
}
