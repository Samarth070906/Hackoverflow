import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyToken, generateSlug } from '@/lib/auth'
import { z } from 'zod'

const createClubSchema = z.object({
    name: z.string().min(3, 'Name must be at least 3 characters'),
    description: z.string().optional(),
    clubType: z.string().optional(),
    websiteUrl: z.string().url().optional().or(z.literal('')),
    socialLinks: z.record(z.string()).optional(),
})

// GET all clubs
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const clubType = searchParams.get('clubType')
        const search = searchParams.get('search')
        const limit = parseInt(searchParams.get('limit') || '20')
        const offset = parseInt(searchParams.get('offset') || '0')

        const where: any = { isActive: true }

        if (clubType) {
            where.clubType = clubType
        }

        if (search) {
            where.OR = [
                { name: { contains: search } },
                { description: { contains: search } },
            ]
        }

        const [clubs, total] = await Promise.all([
            prisma.club.findMany({
                where,
                include: {
                    createdBy: {
                        select: {
                            id: true,
                            firstName: true,
                            lastName: true,
                        }
                    },
                    _count: {
                        select: {
                            members: { where: { isActive: true } },
                            eventClubs: true
                        }
                    }
                },
                orderBy: { name: 'asc' },
                take: limit,
                skip: offset,
            }),
            prisma.club.count({ where })
        ])

        return NextResponse.json({
            clubs,
            total,
            limit,
            offset,
        })

    } catch (error) {
        console.error('Get clubs error:', error)
        return NextResponse.json(
            { error: 'Failed to fetch clubs' },
            { status: 500 }
        )
    }
}

// POST create club (admin only)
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

        // Only admin can create clubs
        if (payload.role !== 'admin' && payload.role !== 'organizer') {
            return NextResponse.json({ error: 'Not authorized' }, { status: 403 })
        }

        const body = await request.json()
        const validatedData = createClubSchema.parse(body)

        const club = await prisma.club.create({
            data: {
                name: validatedData.name,
                slug: generateSlug(validatedData.name),
                description: validatedData.description,
                clubType: validatedData.clubType,
                websiteUrl: validatedData.websiteUrl || null,
                socialLinks: validatedData.socialLinks ? JSON.stringify(validatedData.socialLinks) : null,
                createdById: payload.userId,
                // Add creator as president
                members: {
                    create: {
                        userId: payload.userId,
                        role: 'president',
                    }
                }
            },
            include: {
                createdBy: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                    }
                },
                members: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                firstName: true,
                                lastName: true,
                            }
                        }
                    }
                }
            }
        })

        return NextResponse.json({
            message: 'Club created successfully',
            club,
        }, { status: 201 })

    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { error: 'Validation failed', details: error.errors },
                { status: 400 }
            )
        }
        console.error('Create club error:', error)
        return NextResponse.json(
            { error: 'Failed to create club' },
            { status: 500 }
        )
    }
}
