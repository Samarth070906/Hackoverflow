import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

// POST register for event
export async function POST(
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

        const { id: eventId } = await params

        // Check if event exists and is open for registration
        const event = await prisma.event.findUnique({
            where: { id: eventId },
            include: {
                _count: { select: { registrations: true } }
            }
        })

        if (!event) {
            return NextResponse.json({ error: 'Event not found' }, { status: 404 })
        }

        if (event.status !== 'published') {
            return NextResponse.json({ error: 'Event is not open for registration' }, { status: 400 })
        }

        if (event.capacity && event._count.registrations >= event.capacity) {
            return NextResponse.json({ error: 'Event is at full capacity' }, { status: 400 })
        }

        if (event.registrationDeadline && new Date() > event.registrationDeadline) {
            return NextResponse.json({ error: 'Registration deadline has passed' }, { status: 400 })
        }

        // Check if already registered
        const existingReg = await prisma.eventRegistration.findUnique({
            where: {
                eventId_userId: {
                    eventId,
                    userId: payload.userId
                }
            }
        })

        if (existingReg) {
            return NextResponse.json({ error: 'Already registered for this event' }, { status: 400 })
        }

        // Create registration
        const registration = await prisma.eventRegistration.create({
            data: {
                eventId,
                userId: payload.userId,
                status: 'registered',
            },
            include: {
                event: {
                    select: {
                        id: true,
                        title: true,
                        startDate: true,
                        venue: true,
                    }
                },
                user: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                    }
                }
            }
        })

        return NextResponse.json({
            message: 'Successfully registered for event',
            registration,
        }, { status: 201 })

    } catch (error) {
        console.error('Event registration error:', error)
        return NextResponse.json(
            { error: 'Failed to register for event' },
            { status: 500 }
        )
    }
}

// DELETE cancel registration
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

        const { id: eventId } = await params

        const registration = await prisma.eventRegistration.findUnique({
            where: {
                eventId_userId: {
                    eventId,
                    userId: payload.userId
                }
            }
        })

        if (!registration) {
            return NextResponse.json({ error: 'Registration not found' }, { status: 404 })
        }

        await prisma.eventRegistration.update({
            where: { id: registration.id },
            data: { status: 'cancelled' }
        })

        return NextResponse.json({
            message: 'Registration cancelled successfully',
        })

    } catch (error) {
        console.error('Cancel registration error:', error)
        return NextResponse.json(
            { error: 'Failed to cancel registration' },
            { status: 500 }
        )
    }
}
