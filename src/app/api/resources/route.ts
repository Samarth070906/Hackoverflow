import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'
import { z } from 'zod'

const createResourceSchema = z.object({
    name: z.string().min(3, 'Name must be at least 3 characters'),
    resourceType: z.string(),
    category: z.string().optional(),
    description: z.string().optional(),
    location: z.string().optional(),
    capacity: z.number().int().positive().optional(),
    amenities: z.array(z.string()).optional(),
    requiresApproval: z.boolean().default(true),
    imageUrl: z.string().url().optional().or(z.literal('')),
})

// GET all resources
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url)
        const resourceType = searchParams.get('resourceType')
        const category = searchParams.get('category')
        const available = searchParams.get('available')
        const search = searchParams.get('search')

        const where: any = {}

        if (resourceType) {
            where.resourceType = resourceType
        }

        if (category) {
            where.category = category
        }

        if (available === 'true') {
            where.isAvailable = true
        }

        if (search) {
            where.OR = [
                { name: { contains: search } },
                { description: { contains: search } },
                { location: { contains: search } },
            ]
        }

        const resources = await prisma.resource.findMany({
            where,
            include: {
                _count: {
                    select: {
                        bookings: {
                            where: {
                                status: { in: ['pending', 'approved'] },
                                endTime: { gte: new Date() }
                            }
                        }
                    }
                }
            },
            orderBy: { name: 'asc' },
        })

        return NextResponse.json({ resources })

    } catch (error) {
        console.error('Get resources error:', error)
        return NextResponse.json(
            { error: 'Failed to fetch resources' },
            { status: 500 }
        )
    }
}

// POST create resource (admin only)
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

        if (payload.role !== 'admin') {
            return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
        }

        const body = await request.json()
        const validatedData = createResourceSchema.parse(body)

        const resource = await prisma.resource.create({
            data: {
                name: validatedData.name,
                resourceType: validatedData.resourceType,
                category: validatedData.category,
                description: validatedData.description,
                location: validatedData.location,
                capacity: validatedData.capacity,
                amenities: validatedData.amenities ? JSON.stringify(validatedData.amenities) : null,
                requiresApproval: validatedData.requiresApproval,
                imageUrl: validatedData.imageUrl || null,
            },
        })

        return NextResponse.json({
            message: 'Resource created successfully',
            resource,
        }, { status: 201 })

    } catch (error) {
        if (error instanceof z.ZodError) {
            return NextResponse.json(
                { error: 'Validation failed', details: error.errors },
                { status: 400 }
            )
        }
        console.error('Create resource error:', error)
        return NextResponse.json(
            { error: 'Failed to create resource' },
            { status: 500 }
        )
    }
}
