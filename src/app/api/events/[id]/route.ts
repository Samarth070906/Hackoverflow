import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

// GET single event
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params

        const event = await prisma.event.findUnique({
            where: { id },
            include: {
                createdBy: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        profilePictureUrl: true,
                        email: true,
                    }
                },
                approvedBy: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                    }
                },
                eventClubs: {
                    include: {
                        club: {
                            select: {
                                id: true,
                                name: true,
                                slug: true,
                                logoUrl: true,
                                description: true,
                            }
                        }
                    }
                },
                registrations: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                firstName: true,
                                lastName: true,
                                profilePictureUrl: true,
                            }
                        }
                    }
                },
                attachments: true,
                _count: {
                    select: { registrations: true }
                }
            }
        })

        if (!event) {
            return NextResponse.json(
                { error: 'Event not found' },
                { status: 404 }
            )
        }

        return NextResponse.json({ event })

    } catch (error) {
        console.error('Get event error:', error)
        return NextResponse.json(
            { error: 'Failed to fetch event' },
            { status: 500 }
        )
    }
}

// PUT update event
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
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

        const { id } = await params
        const body = await request.json()

        const existingEvent = await prisma.event.findUnique({
            where: { id }
        })

        if (!existingEvent) {
            return NextResponse.json({ error: 'Event not found' }, { status: 404 })
        }

        // Check if user is creator or admin
        if (existingEvent.createdById !== payload.userId && payload.role !== 'admin') {
            return NextResponse.json({ error: 'Not authorized' }, { status: 403 })
        }

        const event = await prisma.event.update({
            where: { id },
            data: {
                title: body.title,
                description: body.description,
                eventType: body.eventType,
                startDate: body.startDate ? new Date(body.startDate) : undefined,
                endDate: body.endDate ? new Date(body.endDate) : undefined,
                venue: body.venue,
                capacity: body.capacity,
                visibility: body.visibility,
                isRegistrationRequired: body.isRegistrationRequired,
            },
            include: {
                createdBy: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                    }
                },
                eventClubs: {
                    include: { club: true }
                }
            }
        })

        return NextResponse.json({
            message: 'Event updated successfully',
            event,
        })

    } catch (error) {
        console.error('Update event error:', error)
        return NextResponse.json(
            { error: 'Failed to update event' },
            { status: 500 }
        )
    }
}

// DELETE event
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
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

        const { id } = await params

        const existingEvent = await prisma.event.findUnique({
            where: { id }
        })

        if (!existingEvent) {
            return NextResponse.json({ error: 'Event not found' }, { status: 404 })
        }

        // Check if user is creator or admin
        if (existingEvent.createdById !== payload.userId && payload.role !== 'admin') {
            return NextResponse.json({ error: 'Not authorized' }, { status: 403 })
        }

        await prisma.event.delete({
            where: { id }
        })

        return NextResponse.json({
            message: 'Event deleted successfully',
        })

    } catch (error) {
        console.error('Delete event error:', error)
        return NextResponse.json(
            { error: 'Failed to delete event' },
            { status: 500 }
        )
    }
}
