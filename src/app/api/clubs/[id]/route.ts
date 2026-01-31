import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

// GET single club
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params

        const club = await prisma.club.findUnique({
            where: { id },
            include: {
                createdBy: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        profilePictureUrl: true,
                    }
                },
                members: {
                    where: { isActive: true },
                    include: {
                        user: {
                            select: {
                                id: true,
                                firstName: true,
                                lastName: true,
                                profilePictureUrl: true,
                                department: true,
                            }
                        }
                    },
                    orderBy: { joinedAt: 'asc' }
                },
                eventClubs: {
                    include: {
                        event: {
                            select: {
                                id: true,
                                title: true,
                                slug: true,
                                startDate: true,
                                status: true,
                                posterUrl: true,
                            }
                        }
                    },
                    orderBy: { event: { startDate: 'desc' } },
                    take: 10
                },
                _count: {
                    select: {
                        members: { where: { isActive: true } },
                        eventClubs: true
                    }
                }
            }
        })

        if (!club) {
            return NextResponse.json(
                { error: 'Club not found' },
                { status: 404 }
            )
        }

        return NextResponse.json({ club })

    } catch (error) {
        console.error('Get club error:', error)
        return NextResponse.json(
            { error: 'Failed to fetch club' },
            { status: 500 }
        )
    }
}

// PUT update club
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

        // Check if user is admin or club organizer
        const club = await prisma.club.findUnique({
            where: { id },
            include: {
                members: {
                    where: {
                        userId: payload.userId,
                        isActive: true,
                        role: { in: ['president', 'vice-president'] }
                    }
                }
            }
        })

        if (!club) {
            return NextResponse.json({ error: 'Club not found' }, { status: 404 })
        }

        if (payload.role !== 'admin' && club.members.length === 0) {
            return NextResponse.json({ error: 'Not authorized' }, { status: 403 })
        }

        const updatedClub = await prisma.club.update({
            where: { id },
            data: {
                name: body.name,
                description: body.description,
                clubType: body.clubType,
                websiteUrl: body.websiteUrl,
                socialLinks: body.socialLinks ? JSON.stringify(body.socialLinks) : undefined,
                logoUrl: body.logoUrl,
                bannerUrl: body.bannerUrl,
            },
            include: {
                createdBy: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                    }
                }
            }
        })

        return NextResponse.json({
            message: 'Club updated successfully',
            club: updatedClub,
        })

    } catch (error) {
        console.error('Update club error:', error)
        return NextResponse.json(
            { error: 'Failed to update club' },
            { status: 500 }
        )
    }
}
