import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'
import { z } from 'zod'

const bookResourceSchema = z.object({
    startTime: z.string(),
    endTime: z.string(),
    purpose: z.string().min(10, 'Purpose must be at least 10 characters'),
    eventId: z.string().optional(),
    clubId: z.string().optional(),
})

// GET resource bookings
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params
        const { searchParams } = new URL(request.url)
        const from = searchParams.get('from')
        const to = searchParams.get('to')

        const where: any = {
            resourceId: id,
            status: { in: ['pending', 'approved'] }
        }

        if (from) {
            where.startTime = { gte: new Date(from) }
        }

        if (to) {
            where.endTime = { lte: new Date(to) }
        }

        const bookings = await prisma.resourceBooking.findMany({
            where,
            include: {
                user: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                    }
                },
                event: {
                    select: {
                        id: true,
                        title: true,
                    }
                },
                club: {
                    select: {
                        id: true,
                        name: true,
                    }
                }
            },
            orderBy: { startTime: 'asc' }
        })

        return NextResponse.json({ bookings })

    } catch (error) {
        console.error('Get resource bookings error:', error)
        return NextResponse.json(
            { error: 'Failed to fetch bookings' },
            { status: 500 }
        )
    }
}

// POST book resource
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

        const { id: resourceId } = await params
        const body = await request.json()
        const validatedData = bookResourceSchema.parse(body)

        const startTime = new Date(validatedData.startTime)
        const endTime = new Date(validatedData.endTime)

        // Check if resource exists
        const resource = await prisma.resource.findUnique({
            where: { id: resourceId }
        })

        if (!resource) {
            return NextResponse.json({ error: 'Resource not found' }, { status: 404 })
        }

        if (!resource.isAvailable) {
            return NextResponse.json({ error: 'Resource is not available' }, { status: 400 })
        }

        // Check for conflicts
        const conflictingBooking = await prisma.resourceBooking.findFirst({
            where: {
                resourceId,
                status: { in: ['pending', 'approved'] },
                OR: [
                    {
                        AND: [
                            { startTime: { lte: startTime } },
                            { endTime: { gt: startTime } }
                        ]
                    },
                    {
                        AND: [
                            { startTime: { lt: endTime } },
                            { endTime: { gte: endTime } }
                        ]
                    },
                    {
                        AND: [
                            { startTime: { gte: startTime } },
                            { endTime: { lte: endTime } }
                        ]
                    }
                ]
            }
        })

        if (conflictingBooking) {
            return NextResponse.json(
                { error: 'Time slot conflicts with existing booking' },
                { status: 400 }
            )
        }

        // Create booking
        const booking = await prisma.resourceBooking.create({
            data: {
                resourceId,
                userId: payload.userId,
                startTime,
                endTime,
                purpose: validatedData.purpose,
                eventId: validatedData.eventId,
                clubId: validatedData.clubId,
                status: resource.requiresApproval ? 'pending' : 'approved',
                approvedAt: resource.requiresApproval ? null : new Date(),
            },
            include: {
                resource: true,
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
            message: resource.requiresApproval
                ? 'Booking submitted for approval'
                : 'Booking confirmed',
            booking,
        }, { status: 201 })

    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { error: 'Validation failed', details: error.errors },
                { status: 400 }
            )
        }
        console.error('Book resource error:', error)
        return NextResponse.json(
            { error: 'Failed to book resource' },
            { status: 500 }
        )
    }
}
