import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

export async function GET(request: NextRequest) {
    try {
        const authHeader = request.headers.get('authorization')

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const token = authHeader.split(' ')[1]
        const payload = verifyToken(token)

        if (!payload) {
            return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
        }

        // Only admin can access analytics
        if (payload.role !== 'admin') {
            return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
        }

        const now = new Date()
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

        // Get counts
        const [
            totalUsers,
            totalClubs,
            totalEvents,
            totalResources,
            activeEvents,
            pendingEvents,
            recentUsers,
            eventRegistrations,
            resourceBookings,
            upcomingEvents,
        ] = await Promise.all([
            prisma.user.count({ where: { isActive: true } }),
            prisma.club.count({ where: { isActive: true } }),
            prisma.event.count(),
            prisma.resource.count(),
            prisma.event.count({ where: { status: 'published' } }),
            prisma.event.count({ where: { status: 'pending' } }),
            prisma.user.count({
                where: { createdAt: { gte: thirtyDaysAgo } }
            }),
            prisma.eventRegistration.count({
                where: { registeredAt: { gte: thirtyDaysAgo } }
            }),
            prisma.resourceBooking.count({
                where: { createdAt: { gte: thirtyDaysAgo } }
            }),
            prisma.event.findMany({
                where: {
                    startDate: { gte: now },
                    status: 'published'
                },
                orderBy: { startDate: 'asc' },
                take: 5,
                select: {
                    id: true,
                    title: true,
                    startDate: true,
                    venue: true,
                    _count: { select: { registrations: true } }
                }
            })
        ])

        // Get events by status for chart
        const eventsByStatus = await prisma.event.groupBy({
            by: ['status'],
            _count: true
        })

        // Get clubs by type for chart
        const clubsByType = await prisma.club.groupBy({
            by: ['clubType'],
            _count: true,
            where: { clubType: { not: null } }
        })

        // Get recent activity
        const recentActivity = await prisma.activityLog.findMany({
            take: 10,
            orderBy: { createdAt: 'desc' },
            include: {
                user: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                    }
                }
            }
        })

        return NextResponse.json({
            stats: {
                totalUsers,
                totalClubs,
                totalEvents,
                totalResources,
                activeEvents,
                pendingEvents,
                recentUsers,
                eventRegistrations,
                resourceBookings,
            },
            charts: {
                eventsByStatus: eventsByStatus.map(e => ({
                    status: e.status,
                    count: e._count
                })),
                clubsByType: clubsByType.map(c => ({
                    type: c.clubType || 'Other',
                    count: c._count
                }))
            },
            upcomingEvents,
            recentActivity,
        })

    } catch (error) {
        console.error('Get analytics error:', error)
        return NextResponse.json(
            { error: 'Failed to fetch analytics' },
            { status: 500 }
        )
    }
}
