'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
    Users,
    Search,
    Filter,
    Calendar,
    ChevronRight,
    ExternalLink,
} from 'lucide-react'

interface Club {
    id: string
    name: string
    slug: string
    description: string
    clubType: string
    logoUrl?: string
    bannerUrl?: string
    websiteUrl?: string
    _count: { members: number; eventClubs: number }
    createdBy: { firstName: string; lastName: string }
}

export default function ClubsPage() {
    const [clubs, setClubs] = useState<Club[]>([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState('')
    const [filterType, setFilterType] = useState('')

    useEffect(() => {
        const fetchClubs = async () => {
            setLoading(true)
            try {
                const params = new URLSearchParams()
                if (searchQuery) params.set('search', searchQuery)
                if (filterType) params.set('clubType', filterType)

                const res = await fetch(`/api/clubs?${params}`)
                const data = await res.json()
                setClubs(data.clubs || [])
            } catch (error) {
                console.error('Failed to fetch clubs:', error)
            } finally {
                setLoading(false)
            }
        }

        fetchClubs()
    }, [searchQuery, filterType])

    const clubTypes = [
        { value: '', label: 'All Types' },
        { value: 'technical', label: 'Technical' },
        { value: 'cultural', label: 'Cultural' },
        { value: 'sports', label: 'Sports' },
        { value: 'social', label: 'Social' },
        { value: 'academic', label: 'Academic' },
    ]

    const clubTypeColors: Record<string, string> = {
        technical: 'from-blue-500 to-blue-600',
        cultural: 'from-purple-500 to-purple-600',
        sports: 'from-green-500 to-green-600',
        social: 'from-orange-500 to-orange-600',
        academic: 'from-pink-500 to-pink-600',
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-white">Clubs</h1>
                <p className="text-dark-400 mt-1">Explore and join campus clubs</p>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
                    <input
                        type="text"
                        placeholder="Search clubs..."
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
                        {clubTypes.map(type => (
                            <option key={type.value} value={type.value}>{type.label}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Clubs Grid */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3, 4, 5, 6].map(i => (
                        <div key={i} className="card animate-pulse">
                            <div className="h-32 bg-dark-700 rounded-xl mb-4" />
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-16 h-16 bg-dark-700 rounded-xl" />
                                <div className="flex-1 space-y-2">
                                    <div className="h-5 bg-dark-700 rounded w-3/4" />
                                    <div className="h-4 bg-dark-700 rounded w-1/2" />
                                </div>
                            </div>
                            <div className="h-16 bg-dark-700 rounded" />
                        </div>
                    ))}
                </div>
            ) : clubs.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {clubs.map((club, index) => (
                        <Link
                            key={club.id}
                            href={`/dashboard/clubs/${club.id}`}
                            className="card group animate-in overflow-hidden"
                            style={{ animationDelay: `${index * 0.05}s` }}
                        >
                            {/* Banner */}
                            <div className={`h-24 -mx-6 -mt-6 mb-4 bg-gradient-to-br ${clubTypeColors[club.clubType] || 'from-primary-500 to-secondary-500'
                                } relative overflow-hidden`}>
                                {club.bannerUrl && (
                                    <img
                                        src={club.bannerUrl}
                                        alt=""
                                        className="w-full h-full object-cover opacity-50"
                                    />
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-dark-900/80 to-transparent" />
                            </div>

                            {/* Logo & Info */}
                            <div className="flex items-start gap-4 -mt-12 relative z-10">
                                <div className="w-16 h-16 rounded-xl bg-dark-700 border-4 border-dark-800 overflow-hidden flex-shrink-0 shadow-lg">
                                    {club.logoUrl ? (
                                        <img
                                            src={club.logoUrl}
                                            alt={club.name}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center">
                                            <Users className="w-8 h-8 text-dark-500" />
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0 pt-8">
                                    <h3 className="font-semibold text-white group-hover:text-primary-400 transition-colors truncate">
                                        {club.name}
                                    </h3>
                                    <p className="text-sm text-dark-400 capitalize">{club.clubType || 'Club'}</p>
                                </div>
                            </div>

                            {/* Description */}
                            {club.description && (
                                <p className="text-sm text-dark-300 mt-4 line-clamp-2">
                                    {club.description}
                                </p>
                            )}

                            {/* Stats */}
                            <div className="flex items-center gap-6 mt-4 pt-4 border-t border-white/5">
                                <div className="flex items-center gap-2 text-sm text-dark-400">
                                    <Users className="w-4 h-4" />
                                    {club._count?.members || 0} members
                                </div>
                                <div className="flex items-center gap-2 text-sm text-dark-400">
                                    <Calendar className="w-4 h-4" />
                                    {club._count?.eventClubs || 0} events
                                </div>
                            </div>

                            {club.websiteUrl && (
                                <div className="flex items-center gap-1 mt-3 text-sm text-primary-400">
                                    <ExternalLink className="w-4 h-4" />
                                    Visit website
                                </div>
                            )}
                        </Link>
                    ))}
                </div>
            ) : (
                <div className="card text-center py-16">
                    <Users className="w-16 h-16 text-dark-500 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-white mb-2">No clubs found</h3>
                    <p className="text-dark-400">
                        {searchQuery || filterType
                            ? 'Try adjusting your search or filters'
                            : 'No clubs available at the moment'}
                    </p>
                </div>
            )}
        </div>
    )
}
