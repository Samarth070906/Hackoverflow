import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyToken, generateSlug } from '@/lib/auth'
import { z } from 'zod'

const createEventSchema = z.object({
    title: z.string().min(3, 'Title must be at least 3 characters'),
    description: z.string().optional(),
    eventType: z.string().optional(),
    startDate: z.string(),
    endDate: z.string(),
    venue: z.string().optional(),
    capacity: z.number().int().positive().optional(),
    visibility: z.enum(['public', 'private', 'members-only']).default('public'),
    isRegistrationRequired: z.boolean().default(false),
    clubIds: z.array(z.string()).optional(),
})

// GET all events
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const status = searchParams.get('status')
        const eventType = searchParams.get('eventType')
        const search = searchParams.get('search')
        const limit = parseInt(searchParams.get('limit') || '20')
        const offset = parseInt(searchParams.get('offset') || '0')

        const where: any = {}

        if (status) {
            where.status = status
        } else {
            // Default: show published events for public
            where.status = { in: ['published', 'completed'] }
        }

        if (eventType) {
            where.eventType = eventType
        }

        if (search) {
            where.OR = [
                { title: { contains: search } },
                { description: { contains: search } },
                { venue: { contains: search } },
            ]
        }

        const [events, total] = await Promise.all([
            prisma.event.findMany({
                where,
                include: {
                    createdBy: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                            profilePictureUrl: true,
                        }
                    },
                    eventClubs: {
                        include: {
                            club: {
                                select: {
                                    id: true,
                                    name: true,
                                    logoUrl: true,
                                }
                            }
                        }
                    },
                    _count: {
                        select: { registrations: true }
                    }
                },
                orderBy: { startDate: 'asc' },
                take: limit,
                skip: offset,
            }),
            prisma.event.count({ where })
        ])

        return NextResponse.json({
            events,
            total,
            limit,
            offset,
        })

    } catch (error) {
        console.error('Get events error:', error)
        return NextResponse.json(
            { error: 'Failed to fetch events' },
            { status: 500 }
        )
    }
}

// POST create event
export async function POST(request: NextRequest) {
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

        const body = await request.json()
        const validatedData = createEventSchema.parse(body)

        const event = await prisma.event.create({
            data: {
                title: validatedData.title,
                slug: generateSlug(validatedData.title),
                description: validatedData.description,
                eventType: validatedData.eventType,
                startDate: new Date(validatedData.startDate),
                endDate: new Date(validatedData.endDate),
                venue: validatedData.venue,
                capacity: validatedData.capacity,
                visibility: validatedData.visibility,
                isRegistrationRequired: validatedData.isRegistrationRequired,
                status: 'draft',
                createdById: payload.userId,
                eventClubs: validatedData.clubIds ? {
                    create: validatedData.clubIds.map((clubId, index) => ({
                        clubId,
                        isPrimaryOrganizer: index === 0,
                    }))
                } : undefined,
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
                    include: {
                        club: true
                    }
                }
            }
        })

        return NextResponse.json({
            message: 'Event created successfully',
            event,
        }, { status: 201 })

    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { error: 'Validation failed', details: error.errors },
                { status: 400 }
            )
        }
        console.error('Create event error:', error)
        return NextResponse.json(
            { error: 'Failed to create event' },
            { status: 500 }
        )
    }
}
